import { useState, useCallback, useEffect } from 'react';
import Intro from '@/components/Intro';
import Navbar from '@/components/Navbar';
import ScrollProgress from '@/components/ScrollProgress';
import MusicPlayer from '@/components/MusicPlayer';
import Hero from '@/sections/Hero';
import Message from '@/sections/Message';
import ThankYouCards from '@/sections/ThankYouCards';
import LittleThings from '@/sections/LittleThings';
import ForYou from '@/sections/ForYou';
import Appreciation from '@/sections/Appreciation';
import Letter from '@/sections/Letter';
import Surprise from '@/sections/Surprise';
import FinalMessage from '@/sections/FinalMessage';

export default function App() {
  const [entered, setEntered] = useState(false);

  const handleEnter = useCallback(() => setEntered(true), []);

  useEffect(() => {
    document.body.style.overflow = entered ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [entered]);

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      {!entered && <Intro onEnter={handleEnter} />}

      {entered && (
        <>
          <ScrollProgress />
          <Navbar entered={entered} />

          <main>
            <Hero />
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
  );
}
