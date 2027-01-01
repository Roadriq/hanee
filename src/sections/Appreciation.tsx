import { useSiteData } from '@/hooks/useSiteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

export default function Appreciation() {
  const data = useSiteData();
  const messages = data.appreciation.messages;

  return (
    <section
      id="appreciation"
      className="relative py-28 md:py-40 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute top-1/3 right-1/4 w-[320px] h-[320px] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(201,160,99,0.05) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-2xl relative z-10">
        <SectionHeading
          label={data.appreciation.label}
          heading={data.appreciation.heading}
        />

        <div className="flex flex-col">
          {messages.map((msg, i) => {
            const isEnd = i === 0 || i === messages.length - 1;
            return (
              <Reveal key={i} type="blur" delay={(i % 3) + 1}>
                <div className="relative py-8 flex items-start gap-5">
                  {/* vertical separator */}
                  {i > 0 && (
                    <span
                      className="absolute top-0 bottom-0 start-[18px] w-px bg-gradient-to-b from-[var(--line)] via-[var(--line-strong)] to-[var(--line)]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 shrink-0 w-9 h-9 rounded-full border flex items-center justify-center text-label font-sans-ar ${
                      isEnd
                        ? 'border-[var(--accent)] text-[var(--accent-soft)] bg-[var(--bg-warm)]'
                        : 'border-[var(--line-strong)] text-[var(--fg-muted)]'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <p
                    className={`flex-1 leading-relaxed pt-1 ${
                      isEnd
                        ? 'ar-display text-display-sm text-[var(--fg)]'
                        : 'text-body-lg text-[var(--fg-soft)] font-sans-ar'
                    }`}
                  >
                    {msg.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
