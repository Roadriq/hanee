import { ChevronDown } from 'lucide-react';
import Particles from '@/components/Particles';
import SnowLayer from '@/components/christmas/SnowLayer';
import { useReveal } from '@/hooks/useReveal';
import { useTheme } from '@/hooks/useTheme';
import { useSiteData } from '@/hooks/useSiteData';

export default function Hero() {
  const data = useSiteData();
  const { isChristmas } = useTheme();
  const { ref: nameRef, className: nameClass } = useReveal<HTMLHeadingElement>(
    'blur',
    2
  );
  const { ref: labelRef, className: labelClass } = useReveal<HTMLSpanElement>(
    'up',
    0
  );
  const { ref: paraRef, className: paraClass } = useReveal<HTMLParagraphElement>(
    'up',
    4
  );

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-grain"
    >
      {/* Glows */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] md:w-[600px] md:h-[600px] rounded-full animate-glow-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(181,106,114,0.16) 0%, transparent 65%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute top-[10%] right-[8%] w-[220px] h-[220px] rounded-full animate-gentle-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(201,160,99,0.1) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute bottom-[8%] left-[10%] w-[200px] h-[200px] rounded-full animate-gentle-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(181,106,114,0.08) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <Particles density={36} color={[200, 146, 140]} />
      {isChristmas && <SnowLayer count={36} />}

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-3xl">
        <span
          ref={labelRef}
          className={`text-label tracking-[0.35em] text-[var(--fg-muted)] mb-6 ${labelClass}`}
        >
          {data.hero.label}
        </span>

        <h1
          ref={nameRef}
          className={`ar-display text-display-xl text-gradient-warm text-shadow-soft mb-8 ${nameClass}`}
        >
          {data.hero.line1}
        </h1>

        <p
          ref={paraRef}
          className={`text-body-lg text-[var(--fg-soft)] leading-relaxed max-w-xl ${paraClass}`}
        >
          {data.hero.line2}
        </p>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-label text-[var(--fg-muted)] font-sans-ar">
          {data.hero.scroll}
        </span>
        <ChevronDown
          className="w-5 h-5 text-[var(--accent-soft)] animate-scroll-hint"
          aria-hidden="true"
        />
      </div>

      {/* Gradient into next section */}
      <div
        className="absolute bottom-0 inset-x-0 h-40 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, var(--bg), transparent)',
        }}
        aria-hidden="true"
      />
    </section>
  );
}
