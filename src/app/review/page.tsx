'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { getAllWords, WordData } from '@/data/lessons';
import QuizCard from '@/components/QuizCard';
import WordPreview from '@/components/WordPreview';
import { getStats, markWordMastered } from '@/lib/storage';
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X, Trophy, ArrowRight, Calendar } from 'lucide-react';

export default function ReviewPage() {
  const router = useRouter();
  const allWords = useMemo(() => getAllWords(), []);
  
  const [reviewWords, setReviewWords] = useState<WordData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [choices, setChoices] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const init = async () => {
      const stats = await getStats();
      const today = new Date().toISOString().split('T')[0];
      
      // Filter words that are due
      const dueWordStrings = Object.entries(stats.srsData)
        .filter(([_, data]) => data.nextReviewDate <= today && data.level < 5)
        .map(([word]) => word);
      
      const wordsToReview = allWords.filter(w => dueWordStrings.includes(w.word));
      // Shuffle review words
      setReviewWords(wordsToReview.sort(() => 0.5 - Math.random()));
      setMounted(true);
    };
    init();
  }, [allWords]);

  const currentWord = reviewWords[currentIndex];

  useEffect(() => {
    if (currentWord) {
      // Pick 3 random distractors from all words
      const distractors: string[] = [];
      const seen = new Set([currentWord.thai]);
      
      while (distractors.length < 3) {
        const randomWord = allWords[Math.floor(Math.random() * allWords.length)];
        if (!seen.has(randomWord.thai)) {
          distractors.push(randomWord.thai);
          seen.add(randomWord.thai);
        }
      }

      const allChoices = [currentWord.thai, ...distractors].sort(() => 0.5 - Math.random());
      setChoices(allChoices);
    }
  }, [currentWord, allWords]);

  const nextWord = () => {
    if (currentIndex < reviewWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowPreview(false);
    } else {
      setFinished(true);
    }
  };

  const handleAnswer = async (isCorrect: boolean) => {
    await markWordMastered(currentWord.word, isCorrect);
    
    if (isCorrect) {
      setScore(s => s + 1);
      setTimeout(nextWord, 1000);
    } else {
      setTimeout(() => setShowPreview(true), 1000);
    }
  };

  if (!mounted) return null;

  if (reviewWords.length === 0) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
          <Calendar size={40} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black">ไม่มีคำศัพท์ที่ต้องทบทวน</h1>
          <p className="text-muted-foreground">คุณจัดการคำศัพท์ที่ถึงกำหนดหมดแล้ว! กลับมาใหม่พรุ่งนี้นะ</p>
        </div>
        <Button onClick={() => router.push('/')} className="rounded-full px-8">กลับหน้าหลัก</Button>
      </main>
    );
  }

  if (finished) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-8 animate-in fade-in duration-700">
        <div className="space-y-4">
          <div className="w-32 h-32 rounded-[40px] bg-primary/10 flex items-center justify-center text-primary mx-auto shadow-[0_0_50px_rgba(139,92,246,0.2)]">
            <Trophy size={64} />
          </div>
          <h1 className="text-4xl font-black tracking-tight">ทบทวนเรียบร้อย!</h1>
          <p className="text-muted-foreground text-lg">คุณทำคะแนนได้ {score}/{reviewWords.length}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
          <Button onClick={() => router.push('/')} variant="outline" className="h-14 rounded-2xl font-bold">
            กลับหน้าหลัก
          </Button>
          <Button onClick={() => window.location.reload()} className="h-14 rounded-2xl font-bold">
            ทบทวนอีกครั้ง
          </Button>
        </div>
      </main>
    );
  }

  const progress = ((currentIndex + 1) / reviewWords.length) * 100;

  return (
    <main className="min-h-screen flex flex-col p-6 space-y-8 max-w-md mx-auto">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="rounded-full bg-white/5">
          <X size={24} />
        </Button>
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Daily Review</p>
          <p className="font-bold text-sm">{currentIndex + 1} / {reviewWords.length}</p>
        </div>
        <div className="w-10" />
      </header>

      <Progress value={progress} className="h-2 bg-white/5" />

      <div className="flex-1 flex items-center justify-center">
        {currentWord && (
          <QuizCard 
            word={currentWord.word}
            phonetic={currentWord.phonetic}
            choices={choices}
            correctAnswer={currentWord.thai}
            onAnswer={handleAnswer}
          />
        )}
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
