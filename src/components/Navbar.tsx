import { useEffect, useState, useMemo } from 'react';
import { Menu, X } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { useSiteData } from '@/hooks/useSiteData';
import { useActiveSection } from '@/hooks/useReveal';

interface NavbarProps {
  entered: boolean;
}

export default function Navbar({ entered }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const data = useSiteData();
  const navIds = useMemo(() => data.nav.map((n) => n.id), [data.nav]);
  const { active, scrollTo } = useActiveSection(navIds);

  useEffect(() => {
    if (!entered) return;
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [entered]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleNav = (id: string) => {
    scrollTo(id);
    setMenuOpen(false);
  };

  if (!entered) return null;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[var(--bg)]/80 backdrop-blur-xl border-b border-[var(--line)] shadow-[0_4px_24px_-12px_rgba(0,0,0,0.6)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <nav className="mx-auto max-w-7xl px-5 md:px-8 h-16 flex items-center justify-between">
          {/* Site name — right side in RTL */}
          <span
            className="ar-display text-xl text-gradient-warm cursor-pointer tracking-tight"
            onClick={() => handleNav('home')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleNav('home')}
          >
            {data.name}
          </span>

          {/* Desktop nav */}
          <ul className="hidden lg:flex items-center gap-7">
            {data.nav.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleNav(item.id)}
                  className={`nav-link text-sm font-sans-ar ${
                    active === item.id
                      ? 'active text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:text-[var(--fg-soft)]'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Theme toggle + mobile toggle */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              className="lg:hidden relative w-10 h-10 flex items-center justify-center text-[var(--fg-soft)]"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden animate-fade-in">
          <div
            className="absolute inset-0 bg-[var(--bg)]/95 backdrop-blur-lg"
            onClick={() => setMenuOpen(false)}
          />
          <ul className="relative flex flex-col items-center justify-center h-full gap-6 px-6">
            {data.nav.map((item, i) => (
              <li
                key={item.id}
                className="animate-fade-in"
                style={{ animationDelay: `${0.05 + i * 0.07}s` }}
              >
                <button
                  onClick={() => handleNav(item.id)}
                  className={`text-2xl ar-display transition-colors ${
                    active === item.id
                      ? 'text-gradient-warm'
                      : 'text-[var(--fg-soft)]'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="absolute bottom-8 inset-x-0 flex justify-center">
            <ThemeToggle variant="full" />
          </div>
        </div>
      )}
    </>
  );
}
