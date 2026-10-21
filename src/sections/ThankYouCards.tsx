import { useState } from 'react';
import { Plus } from 'lucide-react';
import siteData from '@/data/siteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

export default function ThankYouCards() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const toggle = (i: number) => {
    setOpenIdx((prev) => (prev === i ? null : i));
  };

  return (
    <section
      id="thanks"
      className="relative py-28 md:py-40 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute top-0 left-1/3 w-[400px] h-[400px] rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(201,160,99,0.05) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-5xl relative z-10">
        <SectionHeading
          label={siteData.thankYou.label}
          heading={siteData.thankYou.heading}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {siteData.thankYou.cards.map((card, i) => {
            const isOpen = openIdx === i;
            return (
              <Reveal key={i} type="up" delay={(i % 2) + 1}>
                <article
                  className={`card-lift rounded-2xl border p-6 md:p-7 transition-colors ${
                    isOpen
                      ? 'border-[var(--accent)] bg-[var(--bg-warm)]'
                      : 'border-[var(--line)] bg-[var(--bg-card)]'
                  }`}
                  style={{ boxShadow: isOpen ? 'var(--shadow-card-hover)' : 'var(--shadow-card)' }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-sans-ar text-[var(--gold)] tracking-widest">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 className="ar-display text-2xl text-[var(--fg)] mt-1 mb-2">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
                        {card.short}
                      </p>
                    </div>
                    <button
                      onClick={() => toggle(i)}
                      aria-expanded={isOpen}
                      aria-controls={`thanks-body-${i}`}
                      aria-label={isOpen ? 'إغلاق' : 'فتح'}
                      className="shrink-0 w-10 h-10 rounded-full border border-[var(--line-strong)] flex items-center justify-center text-[var(--accent-soft)] transition-all hover:border-[var(--accent)] hover:bg-[var(--bg-warm)]"
                    >
                      <Plus
                        className={`w-4 h-4 transition-transform duration-500 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {isOpen && (
                    <div
                      id={`thanks-body-${i}`}
                      className="animate-card-content mt-5 pt-5 border-t border-[var(--line)]"
                    >
                      <p className="text-[var(--fg-soft)] leading-loose text-base">
                        {card.message}
                      </p>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
