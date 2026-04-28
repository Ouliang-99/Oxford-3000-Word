'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getStats, saveStats } from '@/lib/storage';
import wordsList from '@/data/oxford3000.json';
import translationsRaw from '@/data/translations.json';
import { ArrowLeft, Trophy } from 'lucide-react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';

const translations = translationsRaw as Record<string, any>;

const GAME_TIME = 45;
const OPTIONS_COUNT = 4;

const DECORATIONS = [
  { id: 1, name: 'Pot', image: '/images/game/pot_anim.png', style: { top: '20%', right: '10%', width: '60px', height: '60px' }, animated: true },
  { id: 2, name: 'Sushi', image: '/images/game/sushi_anim.png', style: { top: '65%', left: '10%', width: '50px', height: '50px' }, animated: true },
  { id: 3, name: 'Pizza', image: '/images/game/pizza_anim.png', style: { top: '60%', left: '20%', width: '55px', height: '55px' }, animated: true },
  { id: 4, name: 'Steak', image: '/images/game/steak_anim.png', style: { top: '65%', right: '25%', width: '60px', height: '60px' }, animated: true },
  { id: 5, name: 'Ice Cream', image: '/images/game/Ice_cream_anim.png', style: { top: '35%', left: '15%', width: '50px', height: '50px' }, animated: true },
  { id: 6, name: 'Sushi', image: '/images/game/sushi_anim.png', style: { top: '55%', right: '12%', width: '50px', height: '50px' }, animated: true },
  { id: 7, name: 'Ice Cream', image: '/images/game/Ice_cream_anim.png', style: { top: '45%', left: '5%', width: '45px', height: '45px' }, animated: true },
];

export default function SpeedMatchPage() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [currentWord, setCurrentWord] = useState<string>('');
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [userName, setUserName] = useState('');
  const [feedback, setFeedback] = useState<{ id: number; text: string; x: number; y: number }[]>([]);
  const [isFever, setIsFever] = useState(false);
  const controls = useAnimation();
  const feedbackIdCounter = useRef(0);

  // Load fonts and name
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Itim&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    getStats().then(s => setUserName(s.name || 'คนเก่ง'));
  }, []);

  const generateQuestion = useCallback(() => {
    const randomWord = wordsList[Math.floor(Math.random() * wordsList.length)];
    const trans = translations[randomWord];
    
    if (!trans) return generateQuestion();

    const distractors: string[] = [];
    while (distractors.length < OPTIONS_COUNT - 1) {
      const dWord = wordsList[Math.floor(Math.random() * wordsList.length)];
      const dTrans = translations[dWord];
      if (dTrans && dWord !== randomWord && !distractors.includes(dTrans.thai.split(',')[0])) {
        distractors.push(dTrans.thai.split(',')[0].split('(')[0].trim());
      }
    }

    const correctTrans = trans.thai.split(',')[0].split('(')[0].trim();
    const allOptions = [...distractors, correctTrans].sort(() => Math.random() - 0.5);

    setCurrentWord(randomWord);
    setOptions(allOptions);
  }, []);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_TIME);
    setCombo(0);
    setCorrectCount(0);
    setIsFever(false);
    generateQuestion();
    setGameState('playing');
  };

  const addFeedback = (text: string, isCorrect: boolean) => {
    const id = feedbackIdCounter.current++;
    const x = Math.random() * 60 - 30;
    setFeedback(prev => [...prev, { id, text, x, y: -50 }]);
    setTimeout(() => {
      setFeedback(prev => prev.filter(f => f.id !== id));
    }, 1000);
  };

  const handleAnswer = (answer: string) => {
    if (gameState !== 'playing') return;

    const correctTrans = translations[currentWord].thai.split(',')[0].split('(')[0].trim();
    
    if (answer === correctTrans) {
      const points = 10 + (combo * 5) * (isFever ? 2 : 1);
      setScore(prev => prev + points);
      setCombo(prev => prev + 1);
      setCorrectCount(prev => prev + 1);
      if (combo > 5) setIsFever(true);
      
      addFeedback(`+${points}`, true);
      
      controls.start({
        scale: [1, 1.2, 1],
        rotate: [0, 10, -10, 0],
        transition: { duration: 0.3 }
      });

      generateQuestion();
    } else {
      setCombo(0);
      setIsFever(false);
      addFeedback('MISS!', false);
      
      controls.start({
        x: [-10, 10, -10, 10, 0],
        transition: { duration: 0.4 }
      });
    }
  };

  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameState('ended');
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState, score]);

  const finishGame = async () => {
    const stats = await getStats();
    stats.xp += score;
    await saveStats(stats);
  };

  // Determine which decorations to show based on correctCount
  const visibleDecorations = DECORATIONS.filter((_, i) => correctCount >= (i + 1) * 2);

  return (
    <div className={`h-[calc(100vh-80px)] ${isFever ? 'bg-[#ff9f43]' : 'bg-[#1a1a2e]'} text-white font-['Press_Start_2P',_cursive,'Itim'] text-[8px] relative overflow-hidden flex flex-col transition-colors duration-500`}>
      {/* Background */}
      <div className="absolute inset-0 z-0 opacity-40">
        <Image src="/images/game/kitchen_bg.png" alt="Kitchen" fill sizes="100vw" className="object-cover" priority />
      </div>

      {/* Decorations Layer - High Quality Animated Sprites */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <AnimatePresence>
          {visibleDecorations.map((dec, i) => (
            <motion.div
              key={`${dec.id}-${i}`}
              initial={{ opacity: 0, scale: 0, y: 50, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
              style={dec.style as any}
              className="absolute drop-shadow-xl"
            >
              <div className="w-full h-full relative overflow-hidden" style={{ mixBlendMode: 'multiply' as any }}>
                <div 
                  style={{
                    width: '100%',
                    height: '100%',
                    backgroundImage: `url(${dec.image})`,
                    backgroundSize: '300% 300%',
                    backgroundPosition: '0% 0%',
                    imageRendering: 'pixelated',
                  }}
                  className="sprite-anim"
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header UI - Smaller */}
      <header className="relative z-10 p-3 grid grid-cols-3 items-center bg-black/60 border-b-2 border-white/20">
        <Link href="/">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 h-8 w-8">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div className="text-center">
          <p className="text-[#ffd700] text-[6px] mb-0.5 uppercase">Score</p>
          <p className="text-xs">{score}</p>
        </div>
        <div className="text-right">
          <p className={`${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-white'} text-[6px] mb-0.5 uppercase`}>Time</p>
          <p className="text-xs">{timeLeft}s</p>
        </div>
      </header>

      {/* Fever Bar */}
      <div className="relative z-10 h-1 bg-black/40 w-full overflow-hidden">
        <motion.div 
          animate={{ width: `${(combo % 10) * 10}%`, backgroundColor: isFever ? '#ff4757' : '#2ed573' }}
          className="h-full"
        />
      </div>

      <main className="flex-1 relative z-10 p-4 flex flex-col justify-between">
        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -50 }}
              className="m-auto text-center space-y-6 bg-black/80 p-8 rounded-[30px] border-4 border-white/20 w-full max-w-[280px]"
            >
              <div className="relative w-32 h-32 mx-auto">
                <Image src="/images/game/chef.png" alt="Chef" fill sizes="128px" className="object-contain animate-bounce" priority />
              </div>
              <h1 className="text-base text-[18px] text-[#ffd700] leading-normal">เชฟโอเลี้ยงสุดหล่อต้องการความช่วยเหลือ!</h1>
              <p className="text-gray-400 text-[16px] leading-loose uppercase">หยิบตะหลิวกับหม้อมาช่วยเชฟโอเลี้ยงสุดหล่อทำอาหารเยยจั๊ฟ </p>
              <p className="text-red-400 text-[8px] leading-loose uppercase">*เกมแอบยากนา เอาไว้เล่นตอนจำคำศัพท์ได้แล้วนาจ๊ะ* </p>
              <Button 
                onClick={startGame}
                className="bg-[#2ecc71] hover:bg-[#27ae60] text-white text-[10px] px-8 py-6 rounded-xl border-b-4 border-[#219150] active:border-b-0 active:translate-y-1 transition-all w-full font-['Press_Start_2P',_cursive,'Itim']"
              >
                START!
              </Button>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div animate={controls} className="flex-1 flex flex-col">
              {/* Order Section - More Compact */}
              <div className="flex-1 flex flex-col items-center justify-center">
                <motion.div 
                  key={currentWord}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative mb-4 z-20"
                >
                  <div className="bg-white text-black px-4 py-3 rounded-2xl border-4 border-black relative min-w-[140px] text-center shadow-[4px_4px_0_rgba(0,0,0,0.2)]">
                    <p className="text-[6px] uppercase text-gray-400 mb-1">Order:</p>
                    <p className="text-[12px] font-bold leading-tight">{currentWord}</p>
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-white border-b-4 border-r-4 border-black rotate-45" />
                  </div>
                </motion.div>

                <motion.div animate={controls} className="relative w-24 h-24">
                  <Image src="/images/game/chef.png" alt="Chef" fill sizes="96px" className="object-contain" />
                  <AnimatePresence>
                    {feedback.map(f => (
                      <motion.div
                        key={f.id}
                        initial={{ opacity: 0, y: 0, x: f.x }}
                        animate={{ opacity: 1, y: -80, x: f.x }}
                        exit={{ opacity: 0 }}
                        className={`absolute top-0 left-1/2 font-bold text-base whitespace-nowrap ${f.text === 'MISS!' ? 'text-red-500' : 'text-[#ffd700]'}`}
                        style={{ textShadow: '2px 2px 0 #000' }}
                      >
                        {f.text}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Options Section - High Quality CSS Pixel Buttons */}
              <div className="grid grid-cols-2 gap-3 pb-4">
                {options.map((opt, i) => (
                  <motion.button
                    key={`${currentWord}-${i}`}
                    whileTap={{ y: 4 }}
                    onClick={() => handleAnswer(opt)}
                    className="pixel-button aspect-[2.2/1] text-[12px] leading-tight flex items-center justify-center p-3 text-center"
                  >
                    <span className="drop-shadow-md px-2 line-clamp-2">
                      {opt}
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* Combo - Smaller */}
              {combo > 1 && (
                <motion.div 
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute bottom-2 left-0 right-0 text-center"
                >
                  <div className="inline-block bg-[#ff4757] px-3 py-1.5 rounded-full border border-white shadow-lg">
                    <span className="text-[6px] italic">{combo} COMBO!</span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {gameState === 'ended' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="m-auto text-center space-y-6 bg-black/90 p-8 rounded-[30px] border-4 border-[#ffd700] w-full max-w-[280px]"
            >
              <Trophy className="w-12 h-12 mx-auto text-[#ffd700]" />
              <div className="space-y-4">
                <h2 className="text-sm">ยอดเยี่ยมมากครับเชฟ {userName}!</h2>
                <div className="bg-white/5 p-4 rounded-2xl">
                  <p className="text-gray-400 text-[6px] mb-1">TOTAL PROFIT</p>
                  <p className="text-2xl text-[#ffd700]">${score}</p>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Button 
                  onClick={startGame}
                  className="bg-[#2ecc71] hover:bg-[#27ae60] text-white py-6 rounded-xl border-b-4 border-[#219150] active:border-b-0 font-['Press_Start_2P',_cursive,'Itim'] text-[10px]"
                >
                  RETRY
                </Button>
                <Link href="/">
                  <Button variant="ghost" className="text-red-400 hover:text-red-300 hover:bg-red-900/20 text-[12px] font-['Press_Start_2P',_cursive,'Itim']">
                    QUIT GAME
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style jsx global>{`
        .pixel-button {
          background: #3498db;
          color: white;
          border: 4px solid black;
          box-shadow: 
            inset -4px -4px 0 0 #2980b9,
            4px 4px 0 0 rgba(0,0,0,0.2);
          position: relative;
          transition: all 0.1s;
        }
        .pixel-button:active {
          box-shadow: inset 4px 4px 0 0 #2980b9;
          transform: translateY(4px);
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;  
          overflow: hidden;
        }
        
        .sprite-anim {
          animation: sprite-3x3 1s steps(1) infinite;
        }
        
        @keyframes sprite-3x3 {
          0% { background-position: 0% 0%; }
          11.1% { background-position: 50% 0%; }
          22.2% { background-position: 100% 0%; }
          33.3% { background-position: 0% 50%; }
          44.4% { background-position: 50% 50%; }
          55.5% { background-position: 100% 50%; }
          66.6% { background-position: 0% 100%; }
          77.7% { background-position: 50% 100%; }
          88.8% { background-position: 100% 100%; }
        }
        
        .static-item {
          animation: floating 3s ease-in-out infinite;
        }
        
        @keyframes floating {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-10px) scale(1.1); }
        }
      `}</style>
    </div>
  );
}
