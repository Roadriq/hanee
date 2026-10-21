import { useScrollProgress } from '@/hooks/useReveal';

export default function ScrollProgress() {
  const progress = useScrollProgress();

  return (
    <div
      className="fixed top-0 inset-x-0 z-[60] h-px pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="progress-bar h-full"
        style={{
          transform: `scaleX(${progress})`,
          background:
            'linear-gradient(90deg, var(--rose), var(--accent), var(--gold))',
        }}
      />
    </div>
  );
}
