import { useState, useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import { useSiteData } from '@/hooks/useSiteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

export default function Surprise() {
  const data = useSiteData();
  const [revealed, setRevealed] = useState(false);

  const reveal = useCallback(() => setRevealed(true), []);

  return (
    <section
      id="surprise"
      className="relative py-28 md:py-40 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(201,160,99,0.06) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-xl relative z-10">
        <SectionHeading
          label={data.surprise.label}
          heading=""
        />

        <Reveal type="scale" delay={1} className="mt-8">
          <div className="relative surface-paper p-8 md:p-10 overflow-hidden text-center">
            {/* corner accents */}
            <span className="absolute top-2 start-2 w-5 h-5 border-t border-s" style={{ borderColor: 'rgba(200, 146, 140, 0.3)' }} aria-hidden="true" />
            <span className="absolute top-2 end-2 w-5 h-5 border-t border-e" style={{ borderColor: 'rgba(200, 146, 140, 0.3)' }} aria-hidden="true" />
            <span className="absolute bottom-2 start-2 w-5 h-5 border-b border-s" style={{ borderColor: 'rgba(200, 146, 140, 0.3)' }} aria-hidden="true" />
            <span className="absolute bottom-2 end-2 w-5 h-5 border-b border-e" style={{ borderColor: 'rgba(200, 146, 140, 0.3)' }} aria-hidden="true" />

            {!revealed ? (
              <div className="flex flex-col items-center gap-6">
                <Sparkles className="w-6 h-6 text-[var(--gold)] animate-gentle-pulse" />
                <p className="text-[var(--fg-soft)] text-body leading-relaxed">
                  {data.surprise.buttonHint}
                </p>
                <button
                  onClick={reveal}
                  className="shimmer-btn rounded-full border border-[var(--accent)] bg-[var(--bg-soft)]/60 px-7 py-3 text-[var(--fg)] text-body font-sans-ar transition-all hover:border-[var(--accent-soft)] hover:bg-[var(--bg-warm)]/60"
                  aria-label="اكشف المفاجأة"
                >
                  {data.surprise.hint}
                </button>
              </div>
            ) : (
              <div className="animate-fade-in flex flex-col items-center gap-5">
                <h3 className="ar-display text-display-md text-gradient-warm">
                  {data.surprise.title}
                </h3>
                <span
                  className="block h-px w-20 bg-gradient-to-l from-transparent via-[var(--accent)] to-transparent"
                  aria-hidden="true"
                />
                <p className="text-[var(--fg-soft)] leading-loose text-body-lg max-w-md">
                  {data.surprise.message}
                </p>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
