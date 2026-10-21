import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';

interface MusicPlayerProps {
  active: boolean;
  autoplay?: boolean;
}

const MAX_VOLUME = 0.10;
const FADE_IN_MS = 6000;
const FADE_OUT_MS = 800;

export default function MusicPlayer({ active, autoplay = false }: MusicPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRafRef = useRef<number | null>(null);
  const fadeStartRef = useRef<number>(0);
  const fromVolRef = useRef<number>(0);
  const toVolRef = useRef<number>(0);
  const fadeDurRef = useRef<number>(0);

  const stopFade = () => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  };

  const runFade = (
    from: number,
    to: number,
    durationMs: number,
    onDone?: () => void
  ) => {
    stopFade();
    fromVolRef.current = from;
    toVolRef.current = to;
    fadeDurRef.current = durationMs;
    fadeStartRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - fadeStartRef.current;
      const progress = Math.min(elapsed / fadeDurRef.current, 1);
      const vol = fromVolRef.current + (toVolRef.current - fromVolRef.current) * progress;
      const audio = audioRef.current;
      if (audio) audio.volume = Math.max(0, Math.min(vol, MAX_VOLUME));

      if (progress < 1) {
        fadeRafRef.current = requestAnimationFrame(tick);
      } else {
        fadeRafRef.current = null;
        if (onDone) onDone();
      }
    };

    fadeRafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      setAvailable(false);
      return;
    }
    audio.volume = 0;

    const onError = () => setAvailable(false);
    const onLoaded = () => setAvailable(true);
    audio.addEventListener('error', onError);
    audio.addEventListener('loadeddata', onLoaded);
    audio.load();

    return () => {
      stopFade();
      audio.removeEventListener('error', onError);
      audio.removeEventListener('loadeddata', onLoaded);
      audio.pause();
    };
  }, []);

  // Autoplay triggered by user interaction (clicking "انزلي تحت")
  useEffect(() => {
    if (!active || !autoplay) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => {
        setPlaying(true);
        setAvailable(true);
        runFade(0, MAX_VOLUME, FADE_IN_MS);
      })
      .catch(() => {
        setAvailable(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, autoplay]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      runFade(audio.volume, 0, FADE_OUT_MS, () => {
        audio.pause();
        setPlaying(false);
      });
    } else {
      audio
        .play()
        .then(() => {
          setPlaying(true);
          setAvailable(true);
          runFade(audio.volume, MAX_VOLUME, FADE_IN_MS);
        })
        .catch(() => {
          setAvailable(false);
          setPlaying(false);
        });
    }
  };

  if (!active) return null;

  const showControls = available !== false;
  const label = !showControls
    ? 'لا يوجد صوت'
    : playing
    ? 'إيقاف'
    : 'استمع';

  return (
    <div className="fixed bottom-5 inset-x-0 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto">
        <audio ref={audioRef} src="/music.mp3" loop preload="metadata" />
        <button
          onClick={toggle}
          disabled={!showControls}
          aria-label={playing ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
          className="group flex items-center gap-3 rounded-full border border-[var(--line-strong)] bg-[var(--bg-soft)]/80 backdrop-blur-md px-4 py-2.5 shadow-lg transition-all hover:border-[var(--accent)] disabled:opacity-40"
        >
          <span className="flex items-end gap-[3px] h-4 w-5">
            {playing ? (
              <>
                <span className="eq-bar" />
                <span className="eq-bar" />
                <span className="eq-bar" />
              </>
            ) : (
              <Volume2 className="w-4 h-4 text-[var(--accent-soft)]" />
            )}
          </span>
          <span className="text-sm text-[var(--fg-soft)] font-sans-ar">
            {label}
          </span>
          {showControls &&
            (playing ? (
              <Pause className="w-4 h-4 text-[var(--accent)]" />
            ) : (
              <Play className="w-4 h-4 text-[var(--accent)]" />
            ))}
        </button>
      </div>
    </div>
  );
}
