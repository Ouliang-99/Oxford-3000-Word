'use client';

import { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Volume2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlashcardProps {
  word: string;
}

export default function Flashcard({ word }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [definition, setDefinition] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFlip = async () => {
    if (!isFlipped && !definition) {
      setLoading(true);
      try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        const data = await response.json();
        if (Array.isArray(data) && data[0]) {
          const firstDef = data[0].meanings[0]?.definitions[0]?.definition;
          setDefinition(firstDef || 'No definition found.');
        } else {
          setDefinition('Definition not found.');
        }
      } catch (error) {
        setDefinition('Error fetching definition.');
      } finally {
        setLoading(false);
      }
    }
    setIsFlipped(!isFlipped);
  };

  return (
    <div 
      className="perspective-1000 w-full max-w-[340px] h-[400px] cursor-pointer group"
      onClick={handleFlip}
    >
      <div className={cn(
        "relative w-full h-full transition-all duration-700 preserve-3d",
        isFlipped && "rotate-y-180"
      )}>
        {/* Front Face */}
        <Card className="absolute inset-0 backface-hidden glass border-none flex flex-col items-center justify-center p-8 overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-cyan-500" />
          <h2 className="text-5xl font-black tracking-tighter text-center bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
            {word}
          </h2>
          <div className="mt-12 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-colors">
            Tap to reveal
          </div>
        </Card>

        {/* Back Face */}
        <Card className="absolute inset-0 backface-hidden rotate-y-180 glass border-primary/20 flex flex-col items-center justify-center p-8 shadow-2xl bg-primary/5">
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <span className="text-sm font-bold uppercase tracking-widest opacity-40">Searching...</span>
            </div>
          ) : (
            <div className="w-full space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-2xl font-black text-primary">{word}</h3>
                <Volume2 className="w-6 h-6 text-primary/60" />
              </div>
              <p className="text-lg leading-relaxed font-medium text-white/90 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {definition}
              </p>
            </div>
          )}
        </Card>
      </div>

      <style jsx global>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
