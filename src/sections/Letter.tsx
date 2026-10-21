import siteData from '@/data/siteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

function CornerMark({ className }: { className: string }) {
  return (
    <span
      className={`absolute w-6 h-6 ${className}`}
      style={{ borderColor: 'rgba(200, 146, 140, 0.3)' }}
      aria-hidden="true"
    />
  );
}

export default function Letter() {
  return (
    <section
      id="letter"
      className="relative py-28 md:py-40 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(200,146,140,0.06) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-2xl relative z-10">
        <SectionHeading
          label={siteData.letter.label}
          heading={siteData.letter.heading}
        />

        <Reveal type="scale" delay={2}>
          <article
            className="relative rounded-2xl p-8 md:p-12 overflow-hidden"
            style={{
              background:
                'linear-gradient(160deg, var(--bg-soft) 0%, var(--bg-warm) 100%)',
              border: '1px solid var(--line-strong)',
              boxShadow:
                'inset 0 1px 0 rgba(245,237,227,0.03), 0 20px 60px -20px rgba(0,0,0,0.5), 0 0 80px -30px rgba(200,146,140,0.15)',
            }}
          >
            {/* paper grain */}
            <div
              className="absolute inset-0 opacity-[0.15] pointer-events-none"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")",
                mixBlendMode: 'overlay',
              }}
              aria-hidden="true"
            />

            {/* watermark — first letter of name */}
            <span
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ar-display text-[14rem] leading-none pointer-events-none select-none"
              style={{
                color: 'rgba(200,146,140,0.035)',
              }}
              aria-hidden="true"
            >
              ح
            </span>

            {/* corner marks */}
            <CornerMark className="top-3 start-3 border-t border-s rounded-tr-sm" />
            <CornerMark className="top-3 end-3 border-t border-e rounded-tl-sm" />
            <CornerMark className="bottom-3 start-3 border-b border-s rounded-br-sm" />
            <CornerMark className="bottom-3 end-3 border-b border-e rounded-bl-sm" />

            <div className="relative z-10">
              <p className="text-xs text-[var(--fg-muted)] mb-6 font-sans-ar tracking-wide">
                {siteData.letter.date}
              </p>

              <h3 className="ar-display text-2xl md:text-3xl text-[var(--fg)] mb-8">
                {siteData.letter.greeting}
              </h3>

              <div className="flex flex-col gap-6">
                {siteData.letter.body.map((para, i) => (
                  <p
                    key={i}
                    className="text-[var(--fg-soft)] leading-loose text-base md:text-lg font-sans-ar"
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-10 flex flex-col items-end gap-3">
                <span
                  className="block h-px w-32 bg-gradient-to-l from-transparent via-[var(--accent)] to-transparent"
                  aria-hidden="true"
                />
                <p className="text-[var(--fg-muted)] text-sm font-sans-ar">
                  {siteData.letter.closing}
                </p>
                <p className="ar-display text-2xl text-gradient-warm">
                  {siteData.letter.signature}
                </p>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
