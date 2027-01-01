import { useEffect, useRef, useState, useCallback } from 'react';
import { Pause, Play, RotateCcw, Snowflake as SnowflakeIcon } from 'lucide-react';
import { getTreeGeometry, initSnow } from '@/engine/christmas/geometry';
import { renderScene } from '@/engine/christmas/renderer';
import { computeTimeline } from '@/engine/christmas/animation';
import {
  SNOW_COUNT_DESKTOP,
  SNOW_COUNT_MOBILE,
  TIMELINE,
} from '@/engine/christmas/config';
import type { Quality, Snowflake } from '@/engine/christmas/types';

const TREE_LABEL =
  'شجرة كريسمس مرسومة برمجيًا: نبات داكن، زينة حمراء وذهبية، أضواء دافئة، هدايا عند القاعدة، وثلج يتساقط بهدوء';

/** Development-only deterministic preview: ?tree=t=3&paused=1&quality=high&snow=0 */
function readDevParams() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  if (!params.has('tree')) return null;
  const t = parseFloat(params.get('tree') ?? '');
  return {
    time: Number.isFinite(t) ? t : TIMELINE.done,
    paused: params.get('paused') !== '0',
    quality: (params.get('quality') as Quality) || 'high',
    snow: params.get('snow') !== '0',
  };
}

export default function ChristmasTreeScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const timeRef = useRef(0);
  const lastFrameRef = useRef(0);
  const rotRef = useRef(0);
  const snowRef = useRef<Snowflake[]>([]);

  const [paused, setPaused] = useState(false);
  const [snowOn, setSnowOn] = useState(true);
  const [running, setRunning] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // reduced motion: start fully assembled, animation only on explicit play
  const dev = readDevParams();
  const initialTime = dev ? dev.time : reducedMotion ? TIMELINE.done : 0;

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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const geom = getTreeGeometry();
    const isMobile = window.innerWidth < 640;
    snowRef.current = initSnow(isMobile ? SNOW_COUNT_MOBILE : SNOW_COUNT_DESKTOP);

    const quality = pickQuality();
    const devMode = dev !== null;

    let W = 0;
    let H = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const loopState = {
      time: initialTime,
      running: true,
      last: performance.now(),
      rot: 0,
    };

    const frame = (now: number) => {
      if (!loopState.running) return;
      rafRef.current = requestAnimationFrame(frame);
      if (document.hidden) {
        loopState.last = now;
        return;
      }
      const dt = Math.min((now - loopState.last) / 1000, 0.1);
      loopState.last = now;

      const animating = devMode
        ? !dev!.paused
        : reducedMotion
          ? runningRef.current
          : !pausedRef.current;

      if (animating) {
        loopState.time += dt;
        if (loopState.time > TIMELINE.done + 3600)
          loopState.time = TIMELINE.done; // avoid runaway clock
        loopState.rot += dt * 0.12;
        timeRef.current = loopState.time;
        rotRef.current = loopState.rot;
      }

      const timeline = computeTimeline(Math.min(loopState.time, TIMELINE.done));
      renderScene(
        ctx,
        geom,
        {
          time: loopState.time,
          timeline,
          rotation: loopState.rot,
          quality,
          snow: snowRef.current,
          snowOn: devMode ? dev!.snow : snowOnRef.current,
          paused: !animating,
        },
        W,
        H,
        dt
      );
    };

    const pausedRef = { current: paused };
    const snowOnRef = { current: snowOn };
    const runningRef = { current: running };

    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame(frame);

    const onVisibility = () => {
      if (!document.hidden) loopState.last = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      loopState.running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickQuality, reducedMotion, initialTime]);

  // keep render loop's pause/snow/running state readable without re-mounting
  const pausedRef = useRef(paused);
  const snowOnRef = useRef(snowOn);
  const runningRef = useRef(running);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    snowOnRef.current = snowOn;
  }, [snowOn]);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  const restart = () => {
    timeRef.current = 0;
    rotRef.current = 0;
    setPaused(false);
    // force loop clock reset via remount of time state
    lastFrameRef.current = performance.now();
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
          dev t={dev.time} paused={String(dev.paused)} q={dev.quality} snow={String(dev.snow)}
        </div>
      )}

      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-3">
        {reducedMotion ? (
          <>
            <button
              onClick={() => setRunning((r) => !r)}
              aria-pressed={running}
              aria-label={running ? 'إيقاف الحركة' : 'تشغيل الحركة'}
              className={btn}
            >
              {running ? (
                <Pause className="inline w-4 h-4 me-1" />
              ) : (
                <Play className="inline w-4 h-4 me-1" />
              )}
              {running ? 'إيقاف' : 'تشغيل الحركة'}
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
              {paused ? (
                <Play className="inline w-4 h-4 me-1" />
              ) : (
                <Pause className="inline w-4 h-4 me-1" />
              )}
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
