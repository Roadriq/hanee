import { useSiteData } from '@/hooks/useSiteData';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

export default function Message() {
  const data = useSiteData();
  return (
    <section
      id="message"
      className="relative py-28 md:py-40 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute top-1/4 right-0 w-[300px] h-[300px] rounded-full opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(200,146,140,0.06) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-2xl relative z-10">
        <SectionHeading
          label={data.message.label}
          heading={data.message.heading}
          align="center"
        />

        <Reveal type="up" delay={1}>
          <div className="flex flex-col gap-5">
            {data.message.lines.map((line, i) => (
              <p
                key={i}
                className="text-body-lg text-[var(--fg-soft)] leading-loose text-center"
              >
                {line}
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal type="scale" delay={3} className="mt-12 relative">
          <span
            className="block h-px w-24 mx-auto mb-6 bg-gradient-to-l from-transparent via-[var(--accent)] to-transparent"
            aria-hidden="true"
          />
          <p className="ar-display text-display-sm text-gradient-rose text-center leading-relaxed px-4">
            {data.message.emphasis}
          </p>
          <span
            className="block h-px w-24 mx-auto mt-6 bg-gradient-to-l from-transparent via-[var(--accent)] to-transparent"
            aria-hidden="true"
          />
        </Reveal>
      </div>
    </section>
  );
}
