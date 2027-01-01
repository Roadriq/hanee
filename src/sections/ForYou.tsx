import { useSiteData } from '@/hooks/useSiteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

export default function ForYou() {
  const data = useSiteData();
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
          label={data.forYou.label}
          heading={data.forYou.heading}
        />

        <Reveal type="up" delay={1}>
          <p className="text-center text-[var(--fg-muted)] text-body mb-10 leading-relaxed">
            {data.forYou.subheading}
          </p>
        </Reveal>

        <Reveal type="up" delay={2}>
          <div className="flex flex-col gap-5">
            {data.forYou.lines.map((line, i) => {
              const isLast = i === data.forYou.lines.length - 1;
              return (
                <p
                  key={i}
                  className={
                    isLast
                      ? 'ar-display text-display-md text-gradient-warm text-center leading-relaxed pt-6'
                      : 'text-body-lg text-[var(--fg-soft)] text-center leading-loose'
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
