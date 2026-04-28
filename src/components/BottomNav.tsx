'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Library, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Lessons', path: '/lessons', icon: Library },
    { label: 'Stats', path: '/profile', icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-[70px] bg-background/80 backdrop-blur-lg border-t border-white/10 flex justify-around items-center z-50 pb-[env(safe-area-inset-bottom)]">
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        const Icon = item.icon;
        
        return (
          <Link 
            key={item.path} 
            href={item.path} 
            className={cn(
              "flex flex-col items-center gap-1 transition-all duration-300 relative",
              isActive ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon size={24} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
            {isActive && (
              <div className="absolute -top-[23px] w-8 h-[3px] bg-primary rounded-b-full shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
