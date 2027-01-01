import { useEffect, useRef, useState, useCallback } from 'react';
import { Pause, Play, RotateCcw, Snowflake as SnowflakeIcon } from 'lucide-react';
import { getTreeGeometry, initSnow } from '@/engine/christmas/geometry';
import { renderScene } from '@/engine/christmas/renderer';
import { computeTimeline } from '@/engine/christmas/animation';
import {
  SNOW_COUNT_DESKTOP,
  SNOW_COUNT_MOBILE,
} from '@/engine/christmas/config';
import type { Quality, Snowflake } from '@/engine/christmas/types';

const TREE_LABEL =
  'شجرة كريسمس مرسومة برمجيًا: نبات داكن، زينة حمراء وذهبية، أضواء دافئة، هدية عند القاعدة، وثلج يتساقط بهدوء';

export default function ChristmasTreeScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const snowRef = useRef<Snowflake[]>([]);
  const rotRef = useRef<number>(0);
  const pausedRef = useRef(false);
  const snowOnRef = useRef(true);
  const restartRef = useRef(false);

  const [paused, setPaused] = useState(false);
  const [snowOn, setSnowOn] = useState(true);
  const [canAnimate, setCanAnimate] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    setCanAnimate(!reducedMotion);
  }, [reducedMotion]);

  const pickQuality = useCallback((): Quality => {
    const w = window.innerWidth;
    const cores = navigator.hardwareConcurrency || 4;
    if (w < 640 || cores <= 2) return 'low';
    if (w < 1100 || cores <= 4) return 'medium';
    return 'high';
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const geom = getTreeGeometry();
    const isMobile = window.innerWidth < 640;
    snowRef.current = initSnow(isMobile ? SNOW_COUNT_MOBILE : SNOW_COUNT_DESKTOP);

    let running = true;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const quality = pickQuality();

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const drawFrame = (now: number) => {
      if (!running) return;
      rafRef.current = requestAnimationFrame(drawFrame);
      if (document.hidden) return;

      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.1);
      lastFrameRef.current = now;

      if (!pausedRef.current && !reducedMotion) {
        if (startRef.current === 0) startRef.current = now;
        if (restartRef.current) {
          startRef.current = now;
          restartRef.current = false;
        }
        rotRef.current += dt * 0.12;
      }

      const time = reducedMotion ? 99 : (now - startRef.current) / 1000;
      const timeline = computeTimeline(time);

      renderScene(ctx, geom, {
        time,
        timeline,
        rotation: rotRef.current,
        quality,
        snow: snowRef.current,
        snowOn: snowOnRef.current,
      }, W, H);
    };

    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame(drawFrame);

    const onVisibility = () => {
      if (!document.hidden) lastFrameRef.current = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [pickQuality, reducedMotion]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    snowOnRef.current = snowOn;
  }, [snowOn]);

  const restart = () => {
    startRef.current = 0;
    restartRef.current = true;
  };

  return (
    <div className="relative w-full" style={{ aspectRatio: '4 / 3' }}>
      <div ref={wrapRef} className="absolute inset-0" role="img" aria-label={TREE_LABEL}>
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {reducedMotion && !canAnimate && (
        <p className="absolute inset-x-0 bottom-16 text-center text-sm text-[var(--fg-soft)]">
          النسخة الثابتة من الشجرة معروضة. التشغيل متاح بعد تعطيل تقليل الحركة.
        </p>
      )}

      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-3">
        {reducedMotion ? (
          <button
            onClick={() => setCanAnimate(true)}
            className="theme-btn rounded-full border border-[var(--line-strong)] bg-[var(--bg-soft)]/70 px-4 py-2 text-sm text-[var(--fg-soft)] hover:border-[var(--accent)]"
          >
            <Play className="inline w-4 h-4 me-1" />
            تشغيل الحركة
          </button>
        ) : (
          <>
            <button
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? 'استئناف الحركة' : 'إيقاف الحركة مؤقتًا'}
              className="theme-btn rounded-full border border-[var(--line-strong)] bg-[var(--bg-soft)]/70 px-4 py-2 text-sm text-[var(--fg-soft)] transition-colors hover:border-[var(--accent)]"
            >
              {paused ? <Play className="inline w-4 h-4 me-1" /> : <Pause className="inline w-4 h-4 me-1" />}
              {paused ? 'استئناف' : 'إيقاف مؤقت'}
            </button>
            <button
              onClick={restart}
              aria-label="إعادة تشكيل الشجرة"
              className="theme-btn rounded-full border border-[var(--line-strong)] bg-[var(--bg-soft)]/70 px-4 py-2 text-sm text-[var(--fg-soft)] transition-colors hover:border-[var(--accent)]"
            >
              <RotateCcw className="inline w-4 h-4 me-1" />
              من جديد
            </button>
            <button
              onClick={() => setSnowOn((s) => !s)}
              aria-pressed={snowOn}
              aria-label={snowOn ? 'إيقاف الثلج' : 'تشغيل الثلج'}
              className="theme-btn rounded-full border border-[var(--line-strong)] bg-[var(--bg-soft)]/70 px-4 py-2 text-sm text-[var(--fg-soft)] transition-colors hover:border-[var(--accent)]"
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
