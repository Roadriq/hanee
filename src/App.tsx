import { useState, useCallback, useEffect, useMemo } from 'react';
import Intro from '@/components/Intro';
import Navbar from '@/components/Navbar';
import ScrollProgress from '@/components/ScrollProgress';
import MusicPlayer from '@/components/MusicPlayer';
import TreeSection from '@/components/christmas/TreeSection';
import Hero from '@/sections/Hero';
import Message from '@/sections/Message';
import ThankYouCards from '@/sections/ThankYouCards';
import LittleThings from '@/sections/LittleThings';
import ForYou from '@/sections/ForYou';
import Appreciation from '@/sections/Appreciation';
import Letter from '@/sections/Letter';
import Surprise from '@/sections/Surprise';
import FinalMessage from '@/sections/FinalMessage';
import { ThemeProvider, useTheme } from '@/hooks/useTheme';
import { SiteDataProvider, resolveSiteData } from '@/hooks/useSiteData';

function Shell() {
  const [entered, setEntered] = useState(false);
  const { isChristmas } = useTheme();

  const handleEnter = useCallback(() => setEntered(true), []);

  const data = useMemo(() => resolveSiteData(isChristmas), [isChristmas]);

  useEffect(() => {
    document.body.style.overflow = entered ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [entered]);

  useEffect(() => {
    document.title = isChristmas
      ? 'حنين — هدية كريسمس من Roadri'
      : 'حنين — هدية من Roadri';
  }, [isChristmas]);

  return (
    <SiteDataProvider value={data}>
      <div className="relative min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        {!entered && <Intro onEnter={handleEnter} />}

        {entered && (
          <>
            <ScrollProgress />
            <Navbar entered={entered} />

            <main>
              <Hero />
              {isChristmas && <TreeSection />}
              <Message />
              <ThankYouCards />
              <LittleThings />
              <ForYou />
              <Appreciation />
              <Letter />
              <Surprise />
              <FinalMessage />
            </main>

            <MusicPlayer active={entered} autoplay={entered} />
          </>
        )}
      </div>
    </SiteDataProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  );
}
