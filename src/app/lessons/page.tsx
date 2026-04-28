'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getStats } from '@/lib/storage';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, CheckCircle2, Lock } from 'lucide-react';

export default function LessonsPage() {
  const [mounted, setMounted] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const totalLessons = 30;

  useEffect(() => {
    const fetchData = async () => {
      const stats = await getStats();
      setCompletedLessons(stats.completedLessons);
      setMounted(true);
    };
    fetchData();
  }, []);

  if (!mounted) {
    return <main className="px-6 py-10 space-y-10 min-h-screen opacity-0" />;
  }

  return (
    <main className="px-6 py-10 space-y-8">
      <header className="flex items-center gap-4">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full bg-white/5 border border-white/10">
            <ChevronLeft size={24} />
          </Button>
        </Link>
        <h1 className="text-3xl font-black tracking-tight">บทเรียน</h1>
      </header>

      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: totalLessons }).map((_, i) => {
          const lessonId = i + 1;
          const isCompleted = completedLessons.includes(lessonId);
          // Simplified unlocking logic: first lesson always open, others open if previous completed
          const isLocked = lessonId > 1 && !completedLessons.includes(lessonId - 1);
          
          return (
            <Link 
              key={lessonId} 
              href={isLocked ? "#" : `/lessons/${lessonId}`} 
              className={isLocked ? "cursor-not-allowed opacity-50" : ""}
            >
              <Card className={`glass border-none transition-all duration-300 ${isCompleted ? 'bg-green-500/10 ring-1 ring-green-500/20' : ''}`}>
                <CardContent className="p-6 text-center space-y-3 relative">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Lesson</p>
                  <p className="text-4xl font-black">{lessonId}</p>
                  
                  {isCompleted ? (
                    <CheckCircle2 className="absolute top-3 right-3 w-5 h-5 text-green-500" />
                  ) : isLocked ? (
                    <Lock className="absolute top-3 right-3 w-4 h-4 text-muted-foreground" />
                  ) : null}
                  
                  <div className="text-[9px] font-bold opacity-30 uppercase tracking-[0.15em] pt-2">
                    {i * 100 + 1}-{ (i + 1) * 100 } Words
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
      <div className="h-10" />
    </main>
  );
}
