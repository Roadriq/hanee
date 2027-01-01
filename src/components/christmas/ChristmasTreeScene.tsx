import { useEffect, useRef, useState, useCallback } from 'react';
import { Pause, Play, RotateCcw, Snowflake as SnowflakeIcon } from 'lucide-react';
import { AsciiRenderer, makeSnowState } from '@/engine/christmas/renderer';
import { getGeometry } from '@/engine/christmas/geometry';
import { CONFIG } from '@/engine/christmas/config';
import type { Quality } from '@/engine/christmas/config';

const TREE_LABEL =
  'شجرة كريسمس مرسومة برمجيًا بأحرف نصفية: نبات داكن بكثافة طبقات، زينة حمراء وذهبية، أضواء دافئة، شريط حلزوني، هدايا عند القاعدة، وثلج يتساقط بهدوء';

interface DevParams {
  time: number;
  paused: boolean;
  quality: Quality;
  snow: boolean;
}

function readDevParams(): DevParams | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  if (!params.has('tree')) return null;
  const raw = params.get('t');
  const parsed = raw === null ? NaN : Number(raw);
  const requested = params.get('quality');
  return {
    time: Number.isFinite(parsed) ? clamp(parsed, 0, 86400) : CONFIG.timeline.complete,
    paused: params.has('paused') ? params.get('paused') === '1' : true,
    quality: requested === 'low' || requested === 'high' ? requested : 'medium',
    snow: params.get('snow') !== '0',
  };
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

export default function ChristmasTreeScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<AsciiRenderer | null>(null);
  const clockRef = useRef({ time: 0, angle: 0, previous: null as number | null, paused: false });

  const [paused, setPaused] = useState(false);
  const [snowOn, setSnowOn] = useState(true);
  const [reducedRunning, setReducedRunning] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const dev = readDevParams();

  useEffect(() => {
    setReducedMotion(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  }, []);

  const pickQuality = useCallback((): Quality => {
    if (dev) return dev.quality;
    const w = window.innerWidth;
    const cores = navigator.hardwareConcurrency || 4;
    if (w < 640 || cores <= 2) return 'low';
    if (w < 1100 || cores <= 4) return 'medium';
    return 'high';
  }, [dev]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let renderer: AsciiRenderer;
    try {
      renderer = new AsciiRenderer(canvas, getGeometry());
    } catch {
      return;
    }
    rendererRef.current = renderer;
    renderer.setSnow(makeSnowState());
    renderer.resize(wrap.getBoundingClientRect().width, wrap.getBoundingClientRect().height, pickQuality());

    clockRef.current = {
      time: dev ? dev.time : reducedMotion ? CONFIG.timeline.complete : 0,
      angle: 0,
      previous: null,
      paused: dev ? dev.paused : reducedMotion,
    };

    const ro = new ResizeObserver(() => {
      const rect = wrap.getBoundingClientRect();
      renderer.resize(rect.width, rect.height, pickQuality());
    });
    ro.observe(wrap);

    let running = true;
    let raf = 0;

    const frame = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const clock = clockRef.current;
      if (document.hidden) {
        clock.previous = null;
        return;
      }
      const dt = clock.previous === null ? 0 : clamp((now - clock.previous) / 1000, 0, 0.05);
      clock.previous = now;

      const animating = dev
        ? !dev.paused
        : reducedMotion
          ? reducedRunningRef.current
          : !pausedRef.current;

      if (animating) {
        clock.time += dt;
        clock.angle += dt * CONFIG.rotation.speed;
      }

      renderer.render(clock.time, clock.angle, dev ? dev.snow : snowOnRef.current);
    };

    raf = requestAnimationFrame(frame);

    const onVisibility = () => {
      if (!document.hidden) clockRef.current.previous = null;
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [pickQuality, reducedMotion, dev]);

  const pausedRef = useRef(paused);
  const snowOnRef = useRef(snowOn);
  const reducedRunningRef = useRef(reducedRunning);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { snowOnRef.current = snowOn; }, [snowOn]);
  useEffect(() => { reducedRunningRef.current = reducedRunning; }, [reducedRunning]);

  const restart = () => {
    clockRef.current.time = 0;
    clockRef.current.angle = 0;
    clockRef.current.previous = null;
    setPaused(false);
  };

  const btn =
    'theme-btn rounded-full border border-[var(--line-strong)] bg-[var(--bg-soft)]/70 px-4 py-2 text-sm text-[var(--fg-soft)] transition-colors hover:border-[var(--accent)]';

  return (
    <div className="relative w-full" style={{ aspectRatio: '4 / 3' }}>
      <div ref={wrapRef} className="absolute inset-0" role="img" aria-label={TREE_LABEL}>
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {dev && (
        <div className="absolute top-2 start-2 text-[10px] font-mono text-[var(--gold-soft)] pointer-events-none">
          dev t={dev.time.toFixed(1)} paused={String(dev.paused)} q={dev.quality} snow={String(dev.snow)}
        </div>
      )}

      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-3">
        {reducedMotion ? (
          <>
            <button
              onClick={() => setReducedRunning((r) => !r)}
              aria-pressed={reducedRunning}
              aria-label={reducedRunning ? 'إيقاف الحركة' : 'تشغيل الحركة'}
              className={btn}
            >
              {reducedRunning ? <Pause className="inline w-4 h-4 me-1" /> : <Play className="inline w-4 h-4 me-1" />}
              {reducedRunning ? 'إيقاف' : 'تشغيل الحركة'}
            </button>
            <button onClick={restart} aria-label="إعادة تشكيل الشجرة" className={btn}>
              <RotateCcw className="inline w-4 h-4 me-1" />
              من جديد
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? 'استئناف الحركة' : 'إيقاف الحركة مؤقتًا'}
              className={btn}
            >
              {paused ? <Play className="inline w-4 h-4 me-1" /> : <Pause className="inline w-4 h-4 me-1" />}
              {paused ? 'استئناف' : 'إيقاف مؤقت'}
            </button>
            <button onClick={restart} aria-label="إعادة تشكيل الشجرة" className={btn}>
              <RotateCcw className="inline w-4 h-4 me-1" />
              من جديد
            </button>
            <button
              onClick={() => setSnowOn((s) => !s)}
              aria-pressed={snowOn}
              aria-label={snowOn ? 'إيقاف الثلج' : 'تشغيل الثلج'}
              className={btn}
            >
              <SnowflakeIcon className="inline w-4 h-4 me-1" />
              {snowOn ? 'الثلج يعمل' : 'الثلج متوقف'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
