import type { GiftFinish } from './types';

export const TREE_SEED = 20241225;

export const TIERS = 24;
export const ORNAMENT_COUNT = 48;
export const GARLAND_POINTS = 200;
export const GARLAND_ROTATIONS = 3.6;
export const LIGHT_COUNT = 170;
export const SNOW_COUNT_DESKTOP = 120;
export const SNOW_COUNT_MOBILE = 55;

/** Tree base radius in world units (tree height = 1). */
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

/** ASCII density ramp — dark/inner foliage through bright needle tips. */
export const GLYPH_RAMP = '.,:;irsXA253hMHGS#9B&@';

/** World-space object sizes (tree height = 1). Converted to pixels via projector. */
export const SIZE = {
  glyphMin: 0.016,
  glyphMax: 0.03,
  ornamentMin: 0.02,
  ornamentMax: 0.042,
  light: 0.008,
  garland: 0.014,
  star: 0.085,
  trunkW: 0.06,
  trunkH: 0.09,
} as const;

export const GREEN_SHADES = ['#122b1a', '#1c4429', '#2c613a', '#47845a', '#79b389'];
export const SNOW_TIP = '#eef2f0';

export const GARLAND_RED = '#a72e3d';
export const GARLAND_GOLD = '#c7a15d';
export const ORNAMENT_RED = '#c53c48';
export const ORNAMENT_GOLD = '#d8b36a';
export const LIGHT_COLOR = '255, 227, 163';
export const STAR_COLOR = '#e0c78c';
export const SNOW_RGB = '238, 242, 240';
export const TRUNK_COLOR = '#71513b';

export const GIFT_FINISHES: Record<GiftFinish, { body: string; dark: string; ribbon: string }> = {
  red: { body: '#a72e3d', dark: '#6e1c28', ribbon: '#c7a15d' },
  ivory: { body: '#e9e0cf', dark: '#b3a68f', ribbon: '#a72e3d' },
  green: { body: '#2c613a', dark: '#16351f', ribbon: '#c7a15d' },
};
