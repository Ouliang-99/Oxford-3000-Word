'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getLessonById, WordData } from '@/data/lessons';
import { getStats, UserStats } from '@/lib/storage';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, BookOpen, GraduationCap, Volume2, ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function LessonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = Number(params.lessonId);
  const words = getLessonById(lessonId);
  
  const [activeTab, setActiveTab] = useState<'study' | 'quiz'>('study');
  const [activeSet, setActiveSet] = useState(0); // 0-4 for sets of 20
  const [expandedWord, setExpandedWord] = useState<string | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const init = async () => {
      const s = await getStats();
      setStats(s);
      setMounted(true);
    };
    init();
  }, []);

  const setSize = 20;
  const currentSetWords = words.slice(activeSet * setSize, (activeSet + 1) * setSize);

  const speak = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  if (!mounted) return null;

  return (
    <main className="min-h-screen pb-24">
      {/* Header */}
      <header className="px-6 py-6 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-md z-30 border-b border-white/5">
        <Button variant="ghost" size="icon" onClick={() => router.push('/lessons')} className="rounded-full bg-white/5 border border-white/10">
          <ChevronLeft size={24} />
        </Button>
        <div>
          <h1 className="text-2xl font-black">บทเรียนที่ {lessonId}</h1>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{words.length} คำศัพท์</p>
        </div>
      </header>

      {/* Custom Tabs */}
      <div className="px-6 py-4">
        <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5">
          <button 
            onClick={() => setActiveTab('study')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'study' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-white/5'}`}
          >
            <BookOpen size={18} />
            เรียนรู้
          </button>
          <button 
            onClick={() => setActiveTab('quiz')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'quiz' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-white/5'}`}
          >
            <GraduationCap size={18} />
            แบบทดสอบ
          </button>
        </div>
      </div>

      <div className="px-6">
        {activeTab === 'study' ? (
          <div className="space-y-6">
            {/* Set Selector */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {[1, 2, 3, 4, 5].map((setNum, i) => (
                <button
                  key={setNum}
                  onClick={() => {
                    setActiveSet(i);
                    setExpandedWord(null);
                  }}
                  className={`shrink-0 px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest border transition-all ${activeSet === i ? 'bg-white text-black border-white' : 'bg-transparent text-muted-foreground border-white/10'}`}
                >
                  Set {setNum}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {currentSetWords.map((word, index) => {
                const isExpanded = expandedWord === word.word;
                const isMastered = stats?.masteredWords.includes(word.word);
                
                return (
                  <Card 
                    key={index} 
                    className={`glass border-none transition-all duration-300 overflow-hidden ${isExpanded ? 'bg-white/[0.05] ring-1 ring-white/10' : 'bg-white/[0.02]'}`}
                  >
                    <CardContent 
                      className="p-0"
                      onClick={() => setExpandedWord(isExpanded ? null : word.word)}
                    >
                      {/* Compact Header */}
                      <div className="p-4 flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-3">
                          {isMastered && <CheckCircle2 size={16} className="text-green-500 shrink-0" />}
                          <span className={`text-lg font-bold tracking-tight ${isExpanded ? 'text-primary' : 'text-white'}`}>{word.word}</span>
                        </div>
                        <span className="text-sm text-muted-foreground font-medium">{word.thai.split(' (')[0]}</span>
                      </div>

                      {/* Expanded Content */}
                      {isExpanded && (
                        <div className="px-4 pb-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                          <div className="flex justify-between items-center pt-2 border-t border-white/5">
                            <p className="text-xs font-black text-primary tracking-widest uppercase">{word.phonetic}</p>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={(e) => {
                                e.stopPropagation();
                                speak(word.word);
                              }}
                              className="rounded-full w-10 h-10 bg-primary/10 text-primary"
                            >
                              <Volume2 size={20} />
                            </Button>
                          </div>
                          
                          <div className="py-2">
                            <p className="text-base font-medium text-white/90">{word.thai}</p>
                          </div>

                          {word.example && (
                            <div className="p-4 bg-black/20 rounded-xl space-y-1">
                              <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">ตัวอย่าง</p>
                              <p className="text-sm italic text-white/70">"{word.example}"</p>
                              <p className="text-xs text-muted-foreground">{word.exampleThai}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="py-20 flex flex-col items-center text-center space-y-8">
            <div className="w-24 h-24 rounded-[32px] bg-primary/10 flex items-center justify-center text-primary shadow-[0_0_50px_rgba(139,92,246,0.2)] border border-primary/20">
              <GraduationCap size={48} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black">พร้อมทดสอบหรือยัง?</h2>
              <p className="text-muted-foreground font-medium px-10">ระบบจะสุ่มคำถามจาก 100 คำที่คุณเรียนไป โดยจะไม่มีการ Preview ให้ดูก่อน</p>
            </div>
            <Button 
              onClick={() => router.push(`/quiz/${lessonId}`)}
              className="w-full max-w-xs h-16 rounded-[24px] text-xl font-bold gap-3 shadow-xl shadow-primary/30"
            >
              เริ่มทำแบบทดสอบ
              <ArrowRight size={24} />
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
