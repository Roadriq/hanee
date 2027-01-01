import type { GiftFinish } from './types';

export const CONFIG = {
  seed: 7,
  foliage: { y0: 0.42, y1: 2.55, tiers: 24, density: 1, snowCoverage: 0.06 },
  background: '#07130f',
  font: 'Consolas, "Liberation Mono", "Courier New", monospace',
  maxDpr: 2,
  camera: {
    distance: 5.8,
    targetY: 1.36,
    elevation: 0.12,
    verticalSpan: 3.26,
    horizontalSpan: 2.75,
  },
  rotation: { speed: 0.314159265, step: 0.078539816, max: 0.942477796 },
  lighting: { ambient: 0.64, directional: 0.7, light: [-0.42, 0.72, 0.55] },
  snow: { count: 430, seed: 179, width: 6.8, height: 4.5, depth: 4.6 },
  timeline: {
    foliageStart: 0.4,
    foliageEnd: 7,
    ornamentsStart: 5,
    ornamentsEnd: 8.8,
    lightsStart: 7,
    complete: 10,
    fade: 0.48,
    frontier: 0.6,
  },
  palette: [
    [55, 162, 102], // 0 pine
    [102, 200, 146], // 1 tips
    [131, 170, 151], // 2 silver-green
    [123, 77, 44], // 3 trunk
    [235, 43, 55], // 4 red
    [225, 169, 66], // 5 gold
    [234, 239, 222], // 6 snow/ivory
    [134, 178, 210], // 7 icy snow
    [233, 224, 207], // 8 warm ivory gift
    [255, 218, 130], // 9 light
    [110, 128, 142], // 10 ground
    [202, 47, 64], // 11 red gift
  ] as readonly (readonly number[])[],
  qualities: {
    low: { label: 'low', fontSize: 9, lineHeight: 8.6, sampleStride: 4, snowFraction: 0.6 },
    medium: { label: 'medium', fontSize: 6, lineHeight: 5.5, sampleStride: 2, snowFraction: 0.8 },
    high: { label: 'high', fontSize: 4.8, lineHeight: 4.5, sampleStride: 1, snowFraction: 1 },
  },
} as const;

export type Quality = keyof typeof CONFIG.qualities;

export const GIFT_FINISHES: Record<GiftFinish, { body: string; dark: string; ribbon: string }> = {
  red: { body: '#a72e3d', dark: '#6e1c28', ribbon: '#c7a15d' },
  ivory: { body: '#e9e0cf', dark: '#b3a68f', ribbon: '#a72e3d' },
  green: { body: '#2c613a', dark: '#16351f', ribbon: '#c7a15d' },
};

export const TREE_SEED = CONFIG.seed;
export const TIERS = CONFIG.foliage.tiers;
export const SNOW_COUNT_DESKTOP = CONFIG.snow.count;
export const SNOW_COUNT_MOBILE = Math.round(CONFIG.snow.count * 0.5);
