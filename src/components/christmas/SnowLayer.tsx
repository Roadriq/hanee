import { useMemo } from 'react';

interface SnowLayerProps {
  count?: number;
}

export default function SnowLayer({ count = 40 }: SnowLayerProps) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 97.3) % 100,
        size: 2 + ((i * 7) % 4),
        duration: 9 + ((i * 13) % 10),
        delay: -((i * 3.7) % 14),
        opacity: 0.3 + ((i * 11) % 10) / 22,
      })),
    [count]
  );

  return (
    <div className="snow-layer" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake-dot"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
