import siteData from '@/data/siteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

export default function ForYou() {
  return (
    <section
      id="foryou"
      className="relative py-28 md:py-44 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(200,146,140,0.07) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-2xl relative z-10">
        <SectionHeading
          label={siteData.forYou.label}
          heading={siteData.forYou.heading}
        />

        <Reveal type="up" delay={1}>
          <p className="text-center text-[var(--fg-muted)] text-sm md:text-base mb-10 leading-relaxed">
            {siteData.forYou.subheading}
          </p>
        </Reveal>

        <Reveal type="up" delay={2}>
          <div className="flex flex-col gap-5">
            {siteData.forYou.lines.map((line, i) => {
              const isLast = i === siteData.forYou.lines.length - 1;
              return (
                <p
                  key={i}
                  className={
                    isLast
                      ? 'ar-display text-2xl md:text-3xl text-gradient-warm text-center leading-relaxed pt-6'
                      : 'text-lg md:text-xl text-[var(--fg-soft)] text-center leading-loose'
                  }
                >
                  {line.text}
                </p>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
