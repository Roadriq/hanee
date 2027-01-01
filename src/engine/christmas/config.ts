import type { GiftFinish } from './types';

export const TREE_SEED = 20241225;

export const TIERS = 24;
export const ORNAMENT_COUNT = 48;
export const GARLAND_POINTS = 240;
export const GARLAND_ROTATIONS = 3.6;
export const LIGHT_COUNT = 170;
export const SNOW_COUNT_DESKTOP = 130;
export const SNOW_COUNT_MOBILE = 60;

export const BASE_RADIUS = 0.34;

export const TIMELINE = {
  foliageStart: 0.4,
  foliageEnd: 7,
  decorStart: 5,
  decorEnd: 8.8,
  lightsStart: 7,
  lightsEnd: 9.4,
  giftsStart: 8.55,
  giftsEnd: 9.4,
  starStart: 9.1,
  starEnd: 9.7,
  done: 10,
} as const;

export const GREEN_SHADES = [
  '#16351f',
  '#1f4a2d',
  '#2f6b41',
  '#4e8c5f',
  '#8cc49a',
];

export const GLYPHS = ['*', '+', '\u00b7'];

export const GARLAND_RED = '#c53c48';
export const GARLAND_GOLD = '#c7a15d';
export const ORNAMENT_RED = '#c53c48';
export const ORNAMENT_GOLD = '#d8b36a';
export const LIGHT_COLOR = '#ffe3a3';
export const STAR_COLOR = '#e0c78c';
export const SNOW_COLOR = '238, 242, 240';

export const GIFT_FINISHES: Record<GiftFinish, { body: string; ribbon: string }> = {
  red: { body: '#a72e3d', ribbon: '#c7a15d' },
  ivory: { body: '#f3ebdd', ribbon: '#a72e3d' },
  green: { body: '#2f5d46', ribbon: '#c7a15d' },
};
