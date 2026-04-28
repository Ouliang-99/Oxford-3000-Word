'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

interface QuizCardProps {
  question: string;
  choices: string[];
  correctAnswer: string;
  onAnswer: (isCorrect: boolean) => void;
}

export default function QuizCard({ question, choices, correctAnswer, onAnswer }: QuizCardProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (choice: string) => {
    if (selected) return;
    setSelected(choice);
    const correct = choice === correctAnswer;
    
    setTimeout(() => {
      onAnswer(correct);
      setSelected(null);
    }, 1000);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4 sm:space-y-6">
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
