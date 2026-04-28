'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getLessonById, WordData } from '@/data/lessons';
import QuizCard from '@/components/QuizCard';
import WordPreview from '@/components/WordPreview';
import { markWordMastered, markLessonCompleted, saveLessonProgress, getLessonProgress } from '@/lib/storage';
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X, Trophy, ArrowRight } from 'lucide-react';

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = Number(params.lessonId);
  const lessonWords = useMemo(() => getLessonById(lessonId), [lessonId]);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [choices, setChoices] = useState<string[]>([]);

  const currentWord = lessonWords[currentIndex];

  // Load progress
  useEffect(() => {
    const loadProgress = async () => {
      const savedIndex = await getLessonProgress(lessonId);
      if (savedIndex > 0 && savedIndex < lessonWords.length) {
        setCurrentIndex(savedIndex);
      }
    };
    loadProgress();
  }, [lessonId, lessonWords.length]);

  // Save progress
  useEffect(() => {
    if (currentIndex > 0 && !finished && !showPreview) {
      saveLessonProgress(lessonId, currentIndex);
    }
  }, [currentIndex, lessonId, finished, showPreview]);

  useEffect(() => {
    if (currentWord) {
      const otherWords = lessonWords.filter(w => w.word !== currentWord.word);
      const uniqueDistractors: string[] = [];
      const seen = new Set([currentWord.thai]);

      // Shuffle others to pick random distractors
      const shuffledOthers = [...otherWords].sort(() => 0.5 - Math.random());
      
      for (const w of shuffledOthers) {
        if (!seen.has(w.thai) && uniqueDistractors.length < 3) {
          uniqueDistractors.push(w.thai);
          seen.add(w.thai);
        }
      }

      // Fallback if we don't have enough unique distractors (shouldn't happen with unique fallback)
      while (uniqueDistractors.length < 3) {
        uniqueDistractors.push(`ตัวเลือกสำรอง ${uniqueDistractors.length + 1}`);
      }

      const allChoices = [currentWord.thai, ...uniqueDistractors].sort(() => 0.5 - Math.random());
      setChoices(allChoices);
    }
  }, [currentWord, lessonWords]);

  const nextWord = () => {
    if (currentIndex < lessonWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowPreview(false);
    } else {
      setFinished(true);
      markLessonCompleted(lessonId);
    }
  };

  const handleAnswer = async (isCorrect: boolean) => {
    // Pass isCorrect to markWordMastered to calculate XP and SRS
    await markWordMastered(currentWord.word, isCorrect);

    if (isCorrect) {
      setScore(s => s + 1);
      // If correct, wait a bit then go next
      setTimeout(nextWord, 1000);
    } else {
      // If wrong, show the preview as an "Answer Key"
      setTimeout(() => setShowPreview(true), 1000);
    }
  };

  if (finished) {
    return (
      <main className="px-6 sm:px-8 flex flex-col items-center justify-center min-h-screen text-center space-y-8 sm:space-y-12">
        <div className="space-y-4">
          <div className="w-24 h-24 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 mx-auto shadow-[0_0_50px_rgba(234,179,8,0.3)] border-2 border-yellow-500/50">
            <Trophy size={48} />
          </div>
          <h1 className="text-5xl font-black tracking-tight">บทเรียนสำเร็จ!</h1>
          <p className="text-xl text-muted-foreground font-medium max-w-[280px] mx-auto">
            คุณจำคำศัพท์ได้ <span className="text-white font-black">{score}</span> จาก <span className="text-white font-black">{lessonWords.length}</span> คำ
          </p>
        </div>

        <Button 
          onClick={() => router.push('/lessons')} 
          className="w-full h-16 rounded-[24px] text-xl font-bold gap-3 shadow-xl shadow-primary/20"
        >
          กลับไปหน้าบทเรียน
          <ArrowRight size={24} />
        </Button>
      </main>
    );
  }

  if (!currentWord) return <div className="flex items-center justify-center min-h-screen font-black text-2xl animate-pulse">Loading...</div>;

  return (
    <main className="px-4 sm:px-6 py-6 sm:py-8 flex flex-col items-center min-h-screen space-y-6 sm:space-y-12">
      <header className="w-full flex items-center gap-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.back()}
          className="rounded-full w-12 h-12 bg-white/5 border border-white/10 shrink-0"
        >
          <X size={20} />
        </Button>
        
        <div className="flex-1 space-y-2">
          <Progress 
            value={((currentIndex + 1) / lessonWords.length) * 100} 
            className="h-2.5 bg-white/5" 
          />
        </div>
        
        <div className="shrink-0 text-right">
          <p className="text-xs font-black text-primary uppercase tracking-widest leading-none mb-1">Step</p>
          <p className="text-lg font-black leading-none">{currentIndex + 1}<span className="text-xs opacity-20 ml-0.5">/{lessonWords.length}</span></p>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center w-full">
        <QuizCard 
          question={currentWord.word}
          choices={choices}
          correctAnswer={currentWord.thai}
          onAnswer={handleAnswer}
        />
      </div>

      {showPreview && (
        <WordPreview 
          wordData={currentWord} 
          onClose={nextWord}
          onStartQuiz={nextWord}
          isReview={true}
        />
      )}
    </main>
  );
}
