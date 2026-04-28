'use client';

import { WordData } from '@/data/lessons';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Volume2 } from "lucide-react";

interface WordPreviewProps {
  wordData: WordData;
  onClose: () => void;
  onStartQuiz: () => void;
  isReview?: boolean;
}

export default function WordPreview({ wordData, onClose, onStartQuiz, isReview }: WordPreviewProps) {
  const speak = () => {
    const utterance = new SpeechSynthesisUtterance(wordData.word);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] sm:max-w-md bg-background/95 backdrop-blur-2xl border-white/10 rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 shadow-2xl overflow-hidden">
        
        <DialogHeader className="items-center text-center space-y-4 sm:space-y-6">
          <div className="space-y-1 sm:space-y-2">
            <DialogTitle className="text-4xl sm:text-6xl font-black tracking-tighter leading-tight bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent break-words">
              {wordData.word}
            </DialogTitle>
            <DialogDescription className="text-primary/80 font-bold text-lg sm:text-xl tracking-wide">
              {wordData.phonetic}
            </DialogDescription>
          </div>
          
          <Button 
            onClick={speak} 
            size="icon"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 border-2 border-primary/30 hover:bg-primary/20 transition-all active:scale-95 shadow-[0_0_30px_rgba(139,92,246,0.2)]"
          >
            <Volume2 className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
          </Button>
        </DialogHeader>

        <div className="space-y-4 my-6 sm:my-10">
          <div className="glass p-5 sm:p-8 text-center bg-white/[0.03] border-white/5 rounded-[24px] sm:rounded-[32px]">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-2 sm:mb-3">คำแปลภาษาไทย</p>
            <p className="text-2xl sm:text-3xl font-bold tracking-tight">{wordData.thai}</p>
          </div>

          {wordData.example && (
            <div className="p-4 sm:p-6 bg-white/[0.02] border border-white/5 rounded-[24px] space-y-2">
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-primary/60">ตัวอย่างประโยค</p>
              <p className="text-base sm:text-lg font-medium leading-relaxed italic text-white/90">"{wordData.example}"</p>
              <p className="text-sm sm:text-base text-muted-foreground">{wordData.exampleThai}</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col gap-3">
          <Button 
            onClick={onStartQuiz} 
            className="w-full h-16 rounded-[24px] text-xl font-bold shadow-xl shadow-primary/30 active:scale-[0.98] transition-transform"
          >
            {isReview ? "เข้าใจแล้ว (ถัดไป)" : "เริ่มแบบทดสอบ"}
          </Button>
          {!isReview && (
            <Button 
              variant="ghost" 
              onClick={onClose}
              className="w-full h-12 text-muted-foreground font-semibold"
            >
              ข้ามไปก่อน
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
