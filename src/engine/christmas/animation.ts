import { CONFIG } from './config';
import { clamp, smoothstep } from './math';
import type { TimelineState } from './types';

/** Absolute-time timeline: jumping to ?t=14 matches playing from zero. */
export function computeTimeline(time: number): TimelineState {
  const t = CONFIG.timeline;
  const growth = clamp((time - t.foliageStart) / (t.foliageEnd - t.foliageStart), 0, 1);
  const foliage = smoothstep(growth);
  return {
    foliage,
    decor: foliage,
    lights: foliage,
    gifts: foliage,
    star: foliage,
    assembled: time >= t.complete,
  };
}
