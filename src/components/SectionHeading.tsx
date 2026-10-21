import { useReveal } from '@/hooks/useReveal';

interface SectionHeadingProps {
  label: string;
  heading: string;
  id?: string;
  align?: 'center' | 'start';
}

export default function SectionHeading({
  label,
  heading,
  id,
  align = 'center',
}: SectionHeadingProps) {
  const { ref, className } = useReveal<HTMLDivElement>('up');
  const alignClass =
    align === 'center' ? 'text-center items-center' : 'text-start items-start';

  return (
    <div
      ref={ref}
      className={`flex flex-col ${alignClass} gap-3 mb-12 md:mb-16 ${className}`}
      id={id}
    >
      <span className="text-xs tracking-[0.3em] text-[var(--fg-muted)] font-sans-ar">
        {label}
      </span>
      {heading && (
        <div className="flex items-center gap-4">
          <span
            className="block h-px w-10 bg-gradient-to-l from-transparent to-[var(--line-strong)]"
            aria-hidden="true"
          />
          <h2 className="ar-display text-3xl md:text-5xl text-gradient-warm">
            {heading}
          </h2>
          <span
            className="block h-px w-10 bg-gradient-to-r from-transparent to-[var(--line-strong)]"
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}
