'use client';

import { useState, useEffect } from 'react';
import { getStats, UserStats } from '@/lib/storage';
import { Card, CardContent } from "@/components/ui/card";
import { Flame, Calendar, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const s = await getStats();
      setStats(s);
      setMounted(true);
    };
    fetchData();
  }, []);

  if (!mounted || !stats) {
    return <main className="px-6 py-10 space-y-10 min-h-screen opacity-0" />;
  }

  const dailyData = Object.entries(stats.dailyProgress)
    .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());

  return (
    <main className="px-6 py-10 space-y-10 min-h-screen">
      <header>
        <h1 className="text-3xl font-black tracking-tight">ความคืบหน้า</h1>
      </header>

      <Card className="glass border-none overflow-hidden relative">
        <CardContent className="p-8 space-y-8 relative z-10">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">สะสมทั้งหมด</p>
              <p className="text-4xl font-black">{stats.masteredWords.length} <span className="text-sm font-bold opacity-30">คำ</span></p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">บทเรียนที่จบ</p>
              <p className="text-4xl font-black">{stats.completedLessons.length} <span className="text-sm font-bold opacity-30">บท</span></p>
            </div>
          </div>
          
          <div className="p-5 bg-white/[0.03] rounded-[24px] border border-white/5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
              <Flame size={28} fill="currentColor" />
            </div>
            <div>
              <p className="text-lg font-black">{stats.streak} วันต่อเนื่อง</p>
              <p className="text-xs font-bold text-muted-foreground">รักษาวินัยแบบนี้ต่อไปนะ!</p>
            </div>
          </div>
        </CardContent>
        {/* Decorative pattern */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px] rounded-full" />
      </Card>

      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Calendar size={20} className="text-primary" />
          <h3 className="text-xl font-black tracking-tight">ประวัติรายวัน</h3>
        </div>
        
        <div className="space-y-3">
          {dailyData.length > 0 ? dailyData.map(([date, count]) => (
            <Card key={date} className="glass border-none bg-white/[0.02] hover:bg-white/[0.05] active:scale-[0.98] transition-all duration-200 cursor-pointer">
              <CardContent className="p-5 sm:p-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Calendar size={18} className="text-primary" />
                  </div>
                  <p className="font-bold text-sm sm:text-base">
                    {new Date(date).toLocaleDateString('th-TH', { 
                      day: 'numeric', 
                      month: 'short',
                    })} {(new Date(date).getFullYear() + 543)}
                  </p>
                </div>
                <div className="bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20">
                  <span className="text-sm sm:text-base font-black text-primary">+{count} <span className="text-[10px] opacity-60 ml-0.5">คำ</span></span>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="text-center py-20 space-y-4">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto text-muted-foreground/20">
                <CheckCircle size={40} />
              </div>
              <p className="text-muted-foreground font-medium">ยังไม่มีบันทึกการเรียนรู้</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="h-10" />
    </main>
  );
}
