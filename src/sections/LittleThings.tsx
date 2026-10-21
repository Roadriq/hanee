import siteData from '@/data/siteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

export default function LittleThings() {
  return (
    <section
      id="little"
      className="relative py-28 md:py-40 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute bottom-1/4 left-0 w-[350px] h-[350px] rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(181,106,114,0.05) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-3xl relative z-10">
        <SectionHeading
          label={siteData.littleThings.label}
          heading={siteData.littleThings.heading}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {siteData.littleThings.items.map((item, i) => (
            <Reveal key={i} type="up" delay={(i % 2) + 1}>
              <article className="card-lift rounded-2xl border border-[var(--line)] bg-[var(--bg-card)] p-6 md:p-7 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-sans-ar text-[var(--gold)] tracking-widest shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="ar-display text-xl text-[var(--fg)] leading-snug">
                    {item.label}
                  </h3>
                </div>
                <p className="text-[var(--fg-soft)] leading-loose text-base">
                  {item.message}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
