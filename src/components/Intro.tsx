import { useState, useCallback } from 'react';
import ThemeToggle from '@/components/ThemeToggle';
import SnowLayer from '@/components/christmas/SnowLayer';
import { useTheme } from '@/hooks/useTheme';
import { useSiteData } from '@/hooks/useSiteData';

interface IntroProps {
  onEnter: () => void;
}

export default function Intro({ onEnter }: IntroProps) {
  const [leaving, setLeaving] = useState(false);
  const { isChristmas } = useTheme();
  const data = useSiteData();

  const enter = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    // allow exit animation, then enter — always enter even if transition stalls
    setTimeout(() => onEnter(), 800);
  }, [leaving, onEnter]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      enter();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex h-[100dvh] min-h-screen w-screen flex-col items-center justify-center overflow-hidden bg-grain ${
        leaving ? 'animate-fade-out' : 'animate-fade-in'
      }`}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        minHeight: '100vh',
        background: isChristmas
          ? 'radial-gradient(ellipse at 50% 45%, var(--bg-warm) 0%, var(--bg) 70%)'
          : 'radial-gradient(ellipse at 50% 45%, var(--bg-warm) 0%, var(--bg) 70%)',
      }}
    >
      {isChristmas && <SnowLayer count={30} />}

      {/* Central glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full animate-glow-pulse"
        style={{
          background: isChristmas
            ? 'radial-gradient(circle, rgba(199,161,93,0.14) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(181,106,114,0.18) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />
      {/* Secondary glow upper-right */}
      <div
        className="absolute top-[12%] right-[15%] w-[200px] h-[200px] rounded-full animate-gentle-pulse"
        style={{
          background: isChristmas
            ? 'radial-gradient(circle, rgba(197,60,72,0.1) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(201,160,99,0.12) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      {/* Overlapping circles */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[380px] md:h-[380px] rounded-full border border-[var(--line-strong)]"
        aria-hidden="true"
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] md:w-[300px] md:h-[300px] rounded-full border border-[var(--line)]"
        aria-hidden="true"
      />

      {/* Theme toggle — top corner, outside the enter flow */}
      <div className="absolute top-5 end-5 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-8 px-6 text-center sm:gap-10">
        <h1 className="ar-display text-display-xl text-gradient-warm text-shadow-soft animate-fade-in d-2 winter-glow">
          {data.name}
        </h1>
        <p className="max-w-xl text-body-lg leading-relaxed text-[var(--fg-muted)] animate-fade-in d-4">
          {data.intro.subtitle}
        </p>
        <button
          onClick={enter}
          onKeyDown={onKey}
          className="shimmer-btn rounded-full border border-[var(--accent)] bg-[var(--bg-soft)]/60 px-10 py-4 text-body font-sans-ar text-[var(--fg)] transition-all hover:border-[var(--accent-soft)] hover:bg-[var(--bg-warm)]/60 animate-fade-in d-6 sm:px-12"
          aria-label={data.intro.buttonText}
        >
          {data.intro.buttonText}
        </button>
      </div>

      {/* Bottom gradient blend */}
      <div
        className="absolute bottom-0 inset-x-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, var(--bg), transparent)',
        }}
        aria-hidden="true"
      />
    </div>
  );
}
