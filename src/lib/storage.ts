'use client';

import { getItem, setItem } from './db';

export interface UserStats {
  masteredWords: string[];
  completedLessons: number[];
  streak: number;
  lastActiveDate: string | null;
  dailyProgress: Record<string, number>; // date -> count
  lessonProgress: Record<number, number>; // lessonId -> lastIndex
}

const STORAGE_KEY = 'oxford_3000_progress';

const getInitialStats = (): UserStats => ({
  masteredWords: [],
  completedLessons: [],
  streak: 0,
  lastActiveDate: null,
  dailyProgress: {},
  lessonProgress: {},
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

export const markWordMastered = async (word: string) => {
  const stats = await getStats();
  if (!stats.masteredWords.includes(word)) {
    stats.masteredWords.push(word);
    
    const today = new Date().toISOString().split('T')[0];
    stats.dailyProgress[today] = (stats.dailyProgress[today] || 0) + 1;
    
    updateStreak(stats);
    await saveStats(stats);
  }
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
export { getLessonProgress, saveLessonProgress };
