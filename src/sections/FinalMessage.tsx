import { useSiteData } from '@/hooks/useSiteData';
import Particles from '@/components/Particles';
import Reveal from '@/components/Reveal';

export default function FinalMessage() {
  const data = useSiteData();
  return (
    <section
      id="final"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-grain px-6"
    >
      {/* Gold particles */}
      <Particles density={28} color={[201, 160, 99]} />

      {/* Two background glows */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full animate-glow-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(201,160,99,0.12) 0%, transparent 65%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute bottom-[15%] right-[20%] w-[260px] h-[260px] rounded-full animate-gentle-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(181,106,114,0.1) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl gap-8">
        <Reveal type="blur" delay={1}>
          <span className="text-body text-[var(--fg-muted)] tracking-[0.3em] font-sans-ar">
            {data.final.preName}
          </span>
        </Reveal>

        <Reveal type="scale" delay={2}>
          <h2 className="ar-display text-display-lg text-gradient-warm text-shadow-soft">
            {data.final.name}
          </h2>
        </Reveal>

        <Reveal type="up" delay={4}>
          <div className="flex items-center gap-4">
            <span className="block h-px w-16 bg-gradient-to-l from-transparent to-[var(--accent)]" aria-hidden="true" />
            <span className="w-2 h-2 rounded-full bg-[var(--gold)] shadow-[0_0_12px_2px_rgba(201,160,99,0.3)]" aria-hidden="true" />
            <span className="block h-px w-16 bg-gradient-to-r from-transparent to-[var(--accent)]" aria-hidden="true" />
          </div>
        </Reveal>

        <Reveal type="up" delay={5}>
          <p className="text-body-lg text-[var(--fg-soft)] leading-loose max-w-xl">
            {data.final.message}
          </p>
        </Reveal>

        <Reveal type="fade" delay={7}>
          <p className="text-label text-[var(--fg-muted)] mt-8 font-sans-ar">
            {data.final.footer}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
