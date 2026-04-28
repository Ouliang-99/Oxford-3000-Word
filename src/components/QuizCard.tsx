'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

import { motion, AnimatePresence } from 'framer-motion';

interface QuizCardProps {
  question: string;
  choices: string[];
  correctAnswer: string;
  onAnswer: (isCorrect: boolean) => void;
}

const COMPLIMENTS = [
  "เก่งมากเจ้าตัวแสบ! 🌟",
  "สุดยอดไปเลยค้าบ! 🔥",
  "ถูกต้องนะคร้าบบบ! ✅",
  "สมกับเป็นคนเก่งของเค้า! 🐶",
  "เก่งขึ้นอีกแล้วนะจ๊ะ! ✨",
  "ยอดเยี่ยมกระเทียมเจียว! 🍳",
  "อัจฉริยะจริงๆ เลยเจ้าคนนี้! 🧠",
  "ปังมากแม่! ✨",
  "เกินปุยมุ้ยยยย! 😍",
  "ฉลาดล้ำโลกไปเลยเจ้า! 🌍",
  "หัวดีแบบนี้ เอาไปเลย 10 กะโหลก! 💀",
  "เฉียบคมเหมือนมีดเชฟ! 🔪",
  "ภาษาอังกฤษเข้าเส้นเลือดแล้ว! 💉",
  "แม่เจ้าโว้ยยย เก่งเกินไปแล้ว! 😱",
  "เก่งแบบนี้ น้องโอเลี้ยงยอมใจเลย 💖",
  "นี่มันอัจฉริยะชัดๆ! 🏆",
  "โอ้มายก๊อดดดดด! 😲",
  "เท่ระเบิดระเบ้อไปเลย! 💣",
  "แม่นเหมือนจับวาง! 🎯",
  "ออร่าคนเก่งพุ่งกระจายยย ✨",
  "เอาไปเลยรางวัลคนขยัน! 🏅",
  "เก่งจริงจริ๊งงงงงง! 🥰",
  "ฟาดมากแม่! 💅",
  "ยืนหนึ่งในปฐพี! 🏔️",
  "ความรู้แน่นปึ๊ก! 📚",
  "ไหวพริบดีเว่อร์! ⚡",
  "โหดเกินปุ้ย! 🔥",
  "ยอมแล้วจ้า! ยอมแล้ว! 🏆",
  "อัจฉริยะตัวท็อป! 🚀",
  "เริ่ดเกินต้าน! 💖",
  "เก่งไม่ไหววววว! 😭",
  "ทึ่งในความสามารถ! 🤩",
  "ยกให้เลยจ้า! 👑",
  "เฉียบขาดทุกคำตอบ! 💎",
  "โอ้โห! เจ๋งเป้ง! 😎",
  "ฟอร์มโหดมาก! 💥",
  "ความรู้แน่นปึ๊ก! 📚",
  "ยืนหนึ่งเรื่องความเก่ง! 🥇",
  "สุดยอดจนพูดไม่ออก! 🤐",
  "เก่งแบบนี้ต้องปรบมือให้รัวๆ! 👏",
  "แม่ก็คือแม่! เก่งตลอดกาล! 👑",
  "เริ่ดดดดดดดด! 💖"
];

export default function QuizCard({ question, choices, correctAnswer, onAnswer }: QuizCardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [compliment, setCompliment] = useState<string | null>(null);

  // Reset state when question changes - this ensures buttons stay disabled until the next word
  useEffect(() => {
    setSelected(null);
    setCompliment(null);
  }, [question]);

  const handleSelect = (choice: string) => {
    if (selected) return;
    setSelected(choice);
    const correct = choice === correctAnswer;
    
    if (correct) {
      setCompliment(COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)]);
    }

    setTimeout(() => {
      onAnswer(correct);
      // NOTE: We don't reset selected here anymore to prevent double-clicking
      // The useEffect above will handle it when the next question loads
    }, 800); 
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4 sm:space-y-6 relative">
      <AnimatePresence>
        {compliment && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.5 }}
            animate={{ opacity: 1, y: -20, scale: 1.2 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute -top-12 left-0 right-0 text-center z-50 pointer-events-none"
          >
            <span className="bg-primary text-white px-6 py-2 rounded-full font-black text-sm shadow-xl shadow-primary/40 border border-white/20">
              {compliment}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      <Card className="glass border-none py-6 sm:py-12">
        <CardHeader className="text-center p-0 px-4">
          <p className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mb-2 sm:mb-4">
            แปลคำนี้ว่าอะไร?
          </p>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent break-words">
            {question}
          </h2>
        </CardHeader>
      </Card>

      <div className="grid gap-3">
        {choices.map((choice, index) => {
          const isSelected = selected === choice;
          const isActuallyCorrect = choice === correctAnswer;
          
          let variant: "outline" | "default" | "secondary" = "outline";
          let className = "h-14 sm:h-16 text-base sm:text-lg font-medium justify-between px-4 sm:px-6 rounded-xl sm:rounded-2xl border-white/5 bg-white/5 hover:bg-white/10 transition-all duration-300";

          if (selected) {
            if (isActuallyCorrect) {
              className = "h-14 sm:h-16 text-base sm:text-lg font-medium justify-between px-4 sm:px-6 rounded-xl sm:rounded-2xl border-green-500 bg-green-500/20 text-green-400";
            } else if (isSelected) {
              className = "h-14 sm:h-16 text-base sm:text-lg font-medium justify-between px-4 sm:px-6 rounded-xl sm:rounded-2xl border-red-500 bg-red-500/20 text-red-400";
            }
          }

          return (
            <Button
              key={`${choice}-${index}`}
              variant={variant}
              className={className}
              onClick={() => handleSelect(choice)}
              disabled={!!selected}
            >
              {choice}
              {selected && isActuallyCorrect && <Check className="w-5 h-5" />}
              {selected && isSelected && !isActuallyCorrect && <X className="w-5 h-5" />}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
