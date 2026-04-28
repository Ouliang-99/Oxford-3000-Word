'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getStats, getTodayMastered, getTotalMastered, getXpLevel, getDueWordsCount, UserStats } from '@/lib/storage';
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Flame, Target, BookOpen, ChevronRight } from 'lucide-react';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [todayCount, setTodayCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [dueCount, setDueCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const [s, today, total, due] = await Promise.all([
        getStats(),
        getTodayMastered(),
        getTotalMastered(),
        getDueWordsCount()
      ]);
      setStats(s);
      setTodayCount(today);
      setTotalCount(total);
      setDueCount(due);
      setMounted(true);
    };
    fetchData();
  }, []);

  if (!mounted || !stats) {
    return <main className="px-6 py-10 space-y-10 min-h-screen opacity-0" />;
  }

  const progressValue = (totalCount / 3000) * 100;
  const xpInfo = getXpLevel(stats.xp);

  return (
    <main className="px-6 py-10 space-y-8 min-h-screen">
      <header className="flex justify-between items-start">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight">
            สวัสดี! 👋
          </h1>
          <p className="text-muted-foreground font-medium">พร้อมอัปเลเวลภาษาอังกฤษหรือยัง?</p>
        </div>
        <div className="flex flex-col items-end">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/30">
            {xpInfo.level}
          </div>
          <p className="text-[10px] font-black uppercase text-primary tracking-widest mt-1">Level</p>
        </div>
      </header>

      {/* XP Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <span>XP Progress</span>
          <span>{xpInfo.currentXp} / {xpInfo.nextXp} XP</span>
        </div>
        <Progress value={(xpInfo.currentXp / xpInfo.nextXp) * 100} className="h-1.5 bg-white/5" />
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="glass border-none">
          <CardContent className="flex flex-col items-center justify-center p-6 space-y-2">
            <div className="flex items-center gap-1.5 text-orange-500 font-black text-xs uppercase tracking-widest">
              <Flame size={14} fill="currentColor" />
              Streak
            </div>
            <p className="text-3xl font-black">{stats.streak} <span className="text-sm font-bold opacity-40">วัน</span></p>
          </CardContent>
        </Card>
        
        <Card className="glass border-none">
          <CardContent className="flex flex-col items-center justify-center p-6 space-y-2">
            <div className="flex items-center gap-1.5 text-primary font-black text-xs uppercase tracking-widest">
              <Target size={14} fill="currentColor" />
              วันนี้
            </div>
            <p className="text-3xl font-black">{todayCount} <span className="text-sm font-bold opacity-40">คำ</span></p>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card className="glass border-primary/20 bg-primary/5 p-8 relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <p className="text-xs font-black text-primary uppercase tracking-[0.2em]">ภาพรวมทั้งหมด</p>
              <h2 className="text-5xl font-black">{totalCount} <span className="text-xl opacity-20 font-bold">/ 3000</span></h2>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-primary">{Math.round(progressValue)}%</p>
            </div>
          </div>
          <Progress value={progressValue} className="h-3 bg-white/5" />
        </div>
        {/* Abstract background shape */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/10 blur-3xl rounded-full" />
      </Card>

      {/* SRS Notification */}
      {dueCount > 0 && (
        <Link href="/review" className="block">
          <Card className="glass border-orange-500/30 bg-orange-500/5 p-6 animate-pulse hover:animate-none transition-all">
            <CardContent className="p-0 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500">
                <Calendar size={24} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">ถึงเวลาทบทวนแล้ว!</p>
                <p className="text-xs text-muted-foreground">มี {dueCount} คำศัพท์ที่รอให้คุณทบทวนวันนี้</p>
              </div>
              <ChevronRight className="text-orange-500" />
            </CardContent>
          </Card>
        </Link>
      )}

      {/* Action Section */}
      <div className="space-y-6">
        <h3 className="text-xl font-black tracking-tight">กิจกรรมแนะนำ</h3>
        <Link href="/lessons" className="block group">
          <Card className="glass border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300">
            <CardContent className="p-6 flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30">
                <BookOpen size={28} />
              </div>
              <div className="flex-1 space-y-0.5">
                <p className="text-lg font-bold">เรียนตามบทเรียน</p>
                <p className="text-sm text-muted-foreground">แบ่งเป็น 100 คำต่อบทเรียน</p>
              </div>
              <ChevronRight className="text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
        </Link>
      </div>
      
      <div className="h-10" />
    </main>
  );
}
