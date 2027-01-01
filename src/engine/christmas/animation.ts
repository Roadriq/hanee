import { TIMELINE } from './config';
import { easeOutCubic, progressRange } from './math';
import type { TimelineState } from './types';

export function computeTimeline(time: number): TimelineState {
  const foliage = easeOutCubic(
    progressRange(time, TIMELINE.foliageStart, TIMELINE.foliageEnd)
  );
  const decor = easeOutCubic(progressRange(time, TIMELINE.decorStart, TIMELINE.decorEnd));
  const lights = easeOutCubic(
    progressRange(time, TIMELINE.lightsStart, TIMELINE.lightsEnd)
  );
  const gifts = easeOutCubic(progressRange(time, TIMELINE.giftsStart, TIMELINE.giftsEnd));
  const star = easeOutCubic(progressRange(time, TIMELINE.starStart, TIMELINE.starEnd));
  return {
    foliage,
    decor,
    lights,
    gifts,
    star,
    assembled: time >= TIMELINE.done,
  };
}
