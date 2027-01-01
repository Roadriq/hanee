export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface FoliagePoint extends Vec3 {
  glyph: string;
  shade: number;
  /** normalized position along its branch spray: 0 trunk side, 1 tip */
  along: number;
  tier: number;
  size: number;
}

export interface Ornament extends Vec3 {
  size: number;
  red: boolean;
}

export interface GarlandPoint extends Vec3 {
  size: number;
  gold: boolean;
}

export interface LightPoint extends Vec3 {
  phase: number;
  size: number;
}

export type GiftFinish = 'red' | 'ivory' | 'green';

export interface Gift {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  finish: GiftFinish;
  seed: number;
}

export interface TreeGeometry {
  foliage: FoliagePoint[];
  ornaments: Ornament[];
  garland: GarlandPoint[];
  lights: LightPoint[];
  gifts: Gift[];
  tiers: number;
}

export interface Snowflake {
  x: number;
  y: number;
  z: number;
  speed: number;
  drift: number;
  phase: number;
}

export interface TimelineState {
  foliage: number;
  decor: number;
  lights: number;
  gifts: number;
  star: number;
  assembled: boolean;
}

export type Quality = 'low' | 'medium' | 'high';

export interface RenderOptions {
  time: number;
  timeline: TimelineState;
  rotation: number;
  quality: Quality;
  snow: Snowflake[];
  snowOn: boolean;
  /** when true, snow positions are not advanced */
  paused: boolean;
}
