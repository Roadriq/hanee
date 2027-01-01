import { useTheme } from '@/hooks/useTheme';

interface ThemeToggleProps {
  variant?: 'compact' | 'full';
}

export default function ThemeToggle({ variant = 'compact' }: ThemeToggleProps) {
  const { isChristmas, toggle } = useTheme();

  const label = isChristmas
    ? 'العودة للمظهر الأصلي'
    : 'تشغيل وضع الكريسمس';

  return (
    <button
      onClick={toggle}
      aria-pressed={isChristmas}
      aria-label={label}
      title={label}
      className={`theme-toggle rounded-full border border-[var(--line-strong)] text-[var(--fg-soft)] transition-colors hover:border-[var(--accent)] hover:text-[var(--fg)] ${
        variant === 'compact'
          ? 'w-9 h-9 flex items-center justify-center'
          : 'px-4 py-2 text-sm font-sans-ar'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className={variant === 'compact' ? 'w-4 h-4' : 'w-4 h-4 me-2 inline'}
        aria-hidden="true"
      >
        {isChristmas ? (
          <>
            <path d="M12 3 L18 12 H15 L20 19 H4 L9 12 H6 Z" strokeLinejoin="round" />
            <path d="M12 19 v2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M12 3 L18 12 H15 L20 19 H4 L9 12 H6 Z" strokeLinejoin="round" />
            <path d="M12 19 v2.5" strokeLinecap="round" />
            <path d="M19 5 L21 3 M21 5 L19 3" strokeLinecap="round" />
          </>
        )}
      </svg>
      {variant === 'full' && (isChristmas ? 'إيقاف وضع الكريسمس' : 'وضع الكريسمس')}
    </button>
  );
}
