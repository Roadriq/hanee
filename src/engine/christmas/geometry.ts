import { mulberry32 } from './random';
import {
  BASE_RADIUS,
  GARLAND_POINTS,
  GARLAND_ROTATIONS,
  GLYPH_RAMP,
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

/**
 * Procedural branch-spray tree.
 *
 * Each of the 24 tiers is a ring of branch "sprays": a spray has a droop
 * angle, azimuth, and a set of needle points along its length, densest at
 * the tip. This produces irregular silhouettes and visible branch structure
 * rather than a uniform cone fill.
 */
export function getTreeGeometry(): TreeGeometry {
  if (cached) return cached;

  const rnd = mulberry32(TREE_SEED);
  const foliage: FoliagePoint[] = [];
  const ornaments: Ornament[] = [];
  const garland: GarlandPoint[] = [];
  const lights: LightPoint[] = [];
  const gifts: Gift[] = [];

  const height = 1;
  const tierH = height / TIERS;

  for (let tier = 0; tier < TIERS; tier++) {
    // tiers measured from the top so t=0 is the treetop
    const tierFromTop = TIERS - 1 - tier;
    const yTop = tier * tierH + tierH * 0.5;
    const t = tierFromTop / (TIERS - 1); // 0 at top, 1 at base
    const tierR = BASE_RADIUS * Math.pow(t, 0.92) + 0.012;

    const sprays = 7 + Math.floor(rnd() * 4);
    for (let s = 0; s < sprays; s++) {
      const az = (s / sprays) * Math.PI * 2 + rnd() * 0.5;
      const droop = 0.62 + rnd() * 0.3; // fraction of tier radius the spray reaches
      const sprayLen = tierR * droop;
      const needles = 14 + Math.floor(rnd() * 10);

      for (let n = 0; n < needles; n++) {
        const along = n / (needles - 1); // 0 at trunk, 1 at tip
        const jitter = (rnd() - 0.5) * 0.16;
        const r = sprayLen * along * (0.82 + rnd() * 0.36);
        const y = yTop + (rnd() - 0.35) * tierH * (0.4 + 0.6 * along);
        const ang = az + jitter * (1.2 - along * 0.6);
        const x = Math.cos(ang) * r;
        const z = Math.sin(ang) * r;

        // density/brightness: inner = dark and dense, tips = lighter
        const depthPick = rnd();
        let rampIdx: number;
        if (along > 0.78) rampIdx = 6 + Math.floor(rnd() * 6); // bright tips
        else if (along > 0.45) rampIdx = 3 + Math.floor(rnd() * 5);
        else rampIdx = Math.floor(rnd() * 4); // dark inner
        if (depthPick < 0.08) rampIdx = Math.max(0, rampIdx - 2);

        foliage.push({
          x,
          y: Math.min(Math.max(y, tier * tierH), (tier + 1) * tierH),
          z,
          glyph: GLYPH_RAMP[rampIdx] ?? '.',
          shade: Math.min(4, Math.floor(rampIdx / 4.2)),
          size: 1,
          tier,
          along,
        });
      }
    }
  }

  for (let i = 0; i < ORNAMENT_COUNT; i++) {
    const tTop = Math.pow(rnd(), 1.4); // bias toward lower/middle
    const tier = Math.min(TIERS - 1, Math.floor((1 - tTop) * TIERS));
    const tierFromTop = TIERS - 1 - tier;
    const r = (BASE_RADIUS * Math.pow(tierFromTop / (TIERS - 1), 0.92) + 0.012) * 1.04;
    const ang = rnd() * Math.PI * 2;
    ornaments.push({
      x: Math.cos(ang) * r,
      y: tier * (1 / TIERS) + 0.5 / TIERS,
      z: Math.sin(ang) * r,
      // larger at the base, smaller near the top
      size: 0.042 - 0.022 * tTop,
      red: rnd() < 0.7,
    });
  }

  for (let i = 0; i < GARLAND_POINTS; i++) {
    const t = i / (GARLAND_POINTS - 1);
    const y = 0.05 + t * 0.9;
    const tierFromTopFrac = 1 - y;
    const r =
      (BASE_RADIUS * Math.pow(Math.max(tierFromTopFrac, 0), 0.92) + 0.012) * 1.1 + 0.015;
    const ang = t * GARLAND_ROTATIONS * Math.PI * 2 + Math.sin(t * 9) * 0.04;
    garland.push({
      x: Math.cos(ang) * r,
      y,
      z: Math.sin(ang) * r,
      size: 1,
      gold: i % 14 < 2,
    });
  }

  for (let i = 0; i < LIGHT_COUNT; i++) {
    const tTop = Math.pow(rnd(), 1.3);
    const tierFromTop = tTop * (TIERS - 1);
    const r = (BASE_RADIUS * Math.pow(tierFromTop / (TIERS - 1), 0.92) + 0.012) * 0.98;
    const ang = rnd() * Math.PI * 2;
    lights.push({
      x: Math.cos(ang) * r,
      y: (1 - tTop) * 0.92 + 0.04,
      z: Math.sin(ang) * r,
      phase: rnd() * Math.PI * 2,
      size: 1,
    });
  }

  const giftSizes: Array<[number, number, number]> = [
    [0.16, 0.12, 0.14],
    [0.12, 0.09, 0.11],
    [0.1, 0.075, 0.09],
    [0.085, 0.065, 0.075],
    [0.07, 0.055, 0.06],
  ];
  const giftPos: Array<[number, number]> = [
    [0.2, 0.08],
    [-0.21, 0.1],
    [0.03, -0.22],
    [-0.13, -0.18],
    [0.15, -0.16],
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

// keep gift/finish types referenced for type completeness
export type { Gift, GiftFinish };
