'use client';

import { getItem, setItem } from './db';

export interface UserStats {
  masteredWords: string[];
  completedLessons: number[];
  streak: number;
  lastActiveDate: string | null;
  dailyProgress: Record<string, number>; // date -> count
  lessonProgress: Record<number, number>; // lessonId -> lastIndex
  xp: number;
  achievements: string[];
  srsData: Record<string, { 
    level: number;       // 0-5
    nextReviewDate: string; 
    easeFactor: number;   // default 2.5
  }>;
  name?: string; // เพิ่มฟิลด์ชื่อ
}

const STORAGE_KEY = 'oxford_3000_progress';

const getInitialStats = (): UserStats => ({
  masteredWords: [],
  completedLessons: [],
  streak: 0,
  lastActiveDate: null,
  dailyProgress: {},
  lessonProgress: {},
  xp: 0,
  achievements: [],
  srsData: {},
  name: '', // ค่าเริ่มต้นเป็นค่าว่าง
});

export const getStats = async (): Promise<UserStats> => {
  if (typeof window === 'undefined') return getInitialStats();
  const saved = await getItem<UserStats>(STORAGE_KEY);
  return saved || getInitialStats();
};

export const saveStats = async (stats: UserStats) => {
  if (typeof window === 'undefined') return;
  await setItem(STORAGE_KEY, stats);
};

export const markWordMastered = async (word: string, isCorrect: boolean) => {
  const stats = await getStats();
  
  // 1. Update XP
  if (isCorrect) stats.xp += 10;
  
  // 2. Update SRS Data
  const srs = stats.srsData[word] || { level: 0, nextReviewDate: '', easeFactor: 2.5 };
  
  if (isCorrect) {
    srs.level = Math.min(srs.level + 1, 5);
  } else {
    srs.level = Math.max(srs.level - 1, 0);
  }

  // Simplified Spaced Repetition Interval (in days)
  // Level 1: 1 day, Level 2: 3 days, Level 3: 7 days, Level 4: 14 days, Level 5: 30 days
  const intervals = [0, 1, 3, 7, 14, 30];
  const daysToAdd = intervals[srs.level];
  
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + daysToAdd);
  srs.nextReviewDate = nextDate.toISOString().split('T')[0];
  
  stats.srsData[word] = srs;

  // 3. Mark as mastered if reached certain level or just completed
  if (srs.level >= 1 && !stats.masteredWords.includes(word)) {
    stats.masteredWords.push(word);
    const today = new Date().toISOString().split('T')[0];
    stats.dailyProgress[today] = (stats.dailyProgress[today] || 0) + 1;
  }

  // 4. Check Achievements
  checkAchievements(stats);
  
  updateStreak(stats);
  await saveStats(stats);
};

const checkAchievements = (stats: UserStats) => {
  const add = (id: string) => {
    if (!stats.achievements.includes(id)) stats.achievements.push(id);
  };

  if (stats.masteredWords.length >= 1) add('first_word');
  if (stats.masteredWords.length >= 100) add('centurion');
  if (stats.completedLessons.length >= 1) add('lesson_starter');
  if (stats.streak >= 7) add('seven_day_streak');
  if (stats.xp >= 1000) add('xp_novice');
};

export const getXpLevel = (xp: number) => {
  // Simple level formula: lvl 1 = 0, lvl 2 = 100, lvl 3 = 300, lvl 4 = 600...
  // Each level needs more XP: 100, 200, 300, 400...
  let level = 1;
  let remainingXp = xp;
  let xpForNext = 100;

  while (remainingXp >= xpForNext) {
    remainingXp -= xpForNext;
    level++;
    xpForNext += 100;
  }

  return { level, currentXp: remainingXp, nextXp: xpForNext };
};

export const getDueWordsCount = async () => {
  const stats = await getStats();
  const today = new Date().toISOString().split('T')[0];
  return Object.values(stats.srsData).filter(s => s.nextReviewDate <= today && s.level < 5).length;
};

export const markLessonCompleted = async (lessonId: number) => {
  const stats = await getStats();
  if (!stats.completedLessons.includes(lessonId)) {
    stats.completedLessons.push(lessonId);
    // Clear progress when completed
    delete stats.lessonProgress[lessonId];
    await saveStats(stats);
  }
};

export const saveLessonProgress = async (lessonId: number, index: number) => {
  const stats = await getStats();
  stats.lessonProgress[lessonId] = index;
  await saveStats(stats);
};

export const getLessonProgress = async (lessonId: number): Promise<number> => {
  const stats = await getStats();
  return stats.lessonProgress[lessonId] || 0;
};

const updateStreak = (stats: UserStats) => {
  const today = new Date().toISOString().split('T')[0];
  if (stats.lastActiveDate === today) return;

  const lastDate = stats.lastActiveDate ? new Date(stats.lastActiveDate) : null;
  const todayDate = new Date(today);
  
  if (lastDate) {
    const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      stats.streak += 1;
    } else if (diffDays > 1) {
      stats.streak = 1;
    }
  } else {
    stats.streak = 1;
  }
  
  stats.lastActiveDate = today;
};

export const getTotalMastered = async () => (await getStats()).masteredWords.length;

export const getTodayMastered = async () => {
  const today = new Date().toISOString().split('T')[0];
  const stats = await getStats();
  return stats.dailyProgress[today] || 0;
};

// Explicit exports to ensure HMR picks them up
// (Already exported above via 'export const')
