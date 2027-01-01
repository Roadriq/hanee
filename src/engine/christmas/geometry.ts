import { mulberry32 } from './random';
import {
  BASE_RADIUS,
  GARLAND_POINTS,
  GARLAND_ROTATIONS,
  GLYPHS,
  LIGHT_COUNT,
  ORNAMENT_COUNT,
  TIERS,
  TREE_SEED,
} from './config';
import type {
  FoliagePoint,
  Gift,
  GiftFinish,
  GarlandPoint,
  LightPoint,
  Ornament,
  Snowflake,
  TreeGeometry,
} from './types';

const FINISHES: GiftFinish[] = ['red', 'ivory', 'green', 'red', 'ivory'];

let cached: TreeGeometry | null = null;

export function getTreeGeometry(): TreeGeometry {
  if (cached) return cached;

  const rnd = mulberry32(TREE_SEED);
  const foliage: FoliagePoint[] = [];
  const ornaments: Ornament[] = [];
  const garland: GarlandPoint[] = [];
  const lights: LightPoint[] = [];
  const gifts: Gift[] = [];

  const tierH = 1 / TIERS;

  for (let tier = 0; tier < TIERS; tier++) {
    const t = tier / (TIERS - 1);
    const yBase = tier * tierH;
    const tierR = BASE_RADIUS * Math.pow(1 - t, 0.9) + 0.015;
    const isTop = tier >= TIERS - 4;

    const pointsInTier = isTop ? 40 : 70 + Math.floor(rnd() * 30);
    for (let i = 0; i < pointsInTier; i++) {
      const drop = 0.55 + rnd() * 0.45;
      const y = yBase + (1 - drop) * tierH;
      const ang = rnd() * Math.PI * 2;
      const rFrac = Math.sqrt(rnd());
      const r = tierR * drop * (0.55 + 0.45 * rFrac);
      const shade =
        rFrac < 0.35
          ? rnd() < 0.5
            ? 0
            : 1
          : rnd() < 0.22
            ? 4
            : Math.floor(rnd() * 3) + 1;
      foliage.push({
        x: Math.cos(ang) * r,
        y,
        z: Math.sin(ang) * r,
        glyph: GLYPHS[Math.floor(rnd() * GLYPHS.length)],
        shade,
        size: 7 + rnd() * 6,
        tier,
      });
    }
  }

  for (let i = 0; i < ORNAMENT_COUNT; i++) {
    const t = Math.pow(rnd(), 1.5);
    const y = 0.08 + t * 0.86;
    const r = (BASE_RADIUS * Math.pow(1 - t, 0.9) + 0.015) * 1.02;
    const ang = rnd() * Math.PI * 2;
    ornaments.push({
      x: Math.cos(ang) * r,
      y,
      z: Math.sin(ang) * r,
      size: (0.022 + rnd() * 0.016) * (0.55 + 0.45 * (1 - t)),
      red: rnd() < 0.72,
    });
  }

  for (let i = 0; i < GARLAND_POINTS; i++) {
    const t = i / (GARLAND_POINTS - 1);
    const y = 0.06 + t * 0.86;
    const r = (BASE_RADIUS * Math.pow(1 - t, 0.9) + 0.015) * 1.04 + 0.012;
    const ang = t * GARLAND_ROTATIONS * Math.PI * 2;
    garland.push({
      x: Math.cos(ang) * r,
      y,
      z: Math.sin(ang) * r,
      size: 5 + 3 * (1 - t),
      gold: i % 18 < 2,
    });
  }

  for (let i = 0; i < LIGHT_COUNT; i++) {
    const t = Math.pow(rnd(), 1.35);
    const y = 0.05 + t * 0.88;
    const r = (BASE_RADIUS * Math.pow(1 - t, 0.9) + 0.015) * 0.94;
    const ang = rnd() * Math.PI * 2;
    lights.push({
      x: Math.cos(ang) * r,
      y,
      z: Math.sin(ang) * r,
      phase: rnd() * Math.PI * 2,
      size: 2.2 + rnd() * 1.4,
    });
  }

  const giftSizes: Array<[number, number, number]> = [
    [0.14, 0.11, 0.13],
    [0.11, 0.085, 0.1],
    [0.085, 0.07, 0.08],
    [0.09, 0.06, 0.07],
    [0.065, 0.05, 0.055],
  ];
  const giftPos: Array<[number, number]> = [
    [0.19, 0.1],
    [-0.2, 0.12],
    [0.02, -0.2],
    [-0.12, -0.16],
    [0.13, -0.17],
  ];
  for (let i = 0; i < 5; i++) {
    const [w, h, d] = giftSizes[i];
    const [gx, gz] = giftPos[i];
    gifts.push({
      x: gx,
      z: gz,
      w,
      h,
      d,
      finish: FINISHES[i],
      seed: Math.floor(rnd() * 1e9),
    });
  }

  cached = { foliage, ornaments, garland, lights, gifts, tiers: TIERS };
  return cached;
}

export function initSnow(count: number): Snowflake[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 1.2 - 0.1,
    z: (Math.random() * 2 - 1) * 0.7,
    speed: 0.04 + Math.random() * 0.05,
    drift: (Math.random() - 0.5) * 0.02,
    phase: Math.random() * Math.PI * 2,
  }));
}
