'use client';

import { useState } from 'react';
import Flashcard from '@/components/Flashcard';
import oxfordData from '@/data/oxford3000.json';
import Link from 'next/link';

export default function LearnPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const words = oxfordData as string[];
  
  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % words.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  const handleRandom = () => {
    const randomIndex = Math.floor(Math.random() * words.length);
    setCurrentIndex(randomIndex);
  };

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '4rem 2rem',
      position: 'relative'
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: '800px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '4rem'
      }}>
        <Link href="/" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          color: 'rgba(255,255,255,0.6)',
          textDecoration: 'none',
          fontSize: '0.9rem',
          fontWeight: 500,
          transition: 'color 0.2s'
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6"/>
          </svg>
          Exit
        </Link>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Study Session</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, opacity: 0.8 }}>
            {currentIndex + 1} <span style={{ opacity: 0.4, color: 'white' }}>/ {words.length}</span>
          </span>
        </div>
        <div style={{ width: '60px' }}></div>
      </div>

      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        width: '100%' 
      }}>
        <Flashcard key={words[currentIndex]} word={words[currentIndex]} />
      </div>

      <div style={{ 
        marginTop: '4rem', 
        display: 'flex', 
        gap: '2rem',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <button onClick={handlePrev} className="glass" style={{ 
          width: '56px', 
          height: '56px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          cursor: 'pointer',
          borderRadius: '50%',
          color: 'white',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6"/>
          </svg>
        </button>

        <button onClick={handleRandom} className="premium-button" style={{ 
          padding: '12px 32px',
          background: 'rgba(255,255,255,0.03)',
          boxShadow: 'none',
          border: '1px solid var(--glass-border)',
          color: 'rgba(255,255,255,0.8)'
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
            <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/>
            <path d="m18 2 4 4-4 4"/>
            <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/>
            <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/>
            <path d="m18 14 4 4-4 4"/>
          </svg>
          Shuffle
        </button>

        <button onClick={handleNext} className="glass" style={{ 
          width: '56px', 
          height: '56px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          cursor: 'pointer',
          borderRadius: '50%',
          color: 'white',
          border: '1px solid var(--primary)',
          boxShadow: '0 0 20px var(--primary-glow)'
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </button>
      </div>

      {/* Progress Bar Container */}
      <div style={{ 
        width: '100%', 
        maxWidth: '400px',
        position: 'relative',
        marginTop: '2rem'
      }}>
        <div style={{ 
          width: '100%', 
          height: '6px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '10px',
          overflow: 'hidden'
        }}>
          <div style={{ 
            width: `${((currentIndex + 1) / words.length) * 100}%`,
            height: '100%',
            background: 'linear-gradient(to right, var(--primary), var(--secondary))',
            boxShadow: '0 0 10px var(--primary)',
            transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
          }}></div>
        </div>
        <p style={{ 
          textAlign: 'center', 
          fontSize: '0.75rem', 
          color: 'rgba(255,255,255,0.3)', 
          marginTop: '12px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Session Progress
        </p>
      </div>
    </main>
  );
}
