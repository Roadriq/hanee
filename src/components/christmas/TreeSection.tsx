import ChristmasTreeScene from './ChristmasTreeScene';
import SnowLayer from './SnowLayer';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';
import { useSiteData } from '@/hooks/useSiteData';

export default function TreeSection() {
  const data = useSiteData();
  const tree = data.tree;

  if (!tree) return null;

  return (
    <section
      id="tree"
      className="relative py-28 md:py-40 px-6 bg-grain overflow-hidden"
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(199,161,93,0.08) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />
      <SnowLayer count={28} />

      <div className="mx-auto max-w-4xl relative z-10">
        <SectionHeading label={tree.label} heading={tree.heading} />

        <Reveal type="up" delay={1}>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg-soft)]/40 overflow-hidden">
            <ChristmasTreeScene />
          </div>
        </Reveal>

        <Reveal type="fade" delay={2}>
          <p className="text-center text-[var(--fg-muted)] text-body mt-8 max-w-md mx-auto leading-relaxed">
            {tree.caption}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
