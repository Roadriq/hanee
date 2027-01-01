export const Kind = {
  NEEDLE: 0,
  TIP: 1,
  SILVER: 2,
  TRUNK: 3,
  RED: 4,
  GOLD: 5,
  SNOW: 6,
  ICY: 7,
  IVORY: 8,
  LIGHT: 9,
  GROUND: 10,
  REDGIFT: 11,
  STAR: 12,
  SNOWCAP: 13,
  GARLAND: 14,
  RIBBON: 15,
  BALL: 16,
} as const;

export const STRIDE = 12;

/** Point kinds stored in the interleaved buffer. */
export type PointKind = (typeof Kind)[keyof typeof Kind];

export interface Geometry {
  /** interleaved: x,y,z, nx,ny,nz, color, kind, reveal, phase, shine, tone */
  data: Float32Array;
  count: number;
  indices: Record<QualityKey, Uint32Array>;
}

export type QualityKey = 'low' | 'medium' | 'high';

export interface SnowState {
  particles: Float32Array;
  point: Float64Array;
}

export interface TimelineState {
  foliage: number;
  decor: number;
  lights: number;
  gifts: number;
  star: number;
  assembled: boolean;
}

export type Quality = QualityKey;

export interface RenderOptions {
  time: number;
  timeline: TimelineState;
  rotation: number;
  quality: Quality;
  snow: SnowState;
  snowOn: boolean;
  paused: boolean;
}

/* Legacy point-cloud types retained for type completeness (unused by new engine) */
export interface Vec3 { x: number; y: number; z: number }
export interface FoliagePoint extends Vec3 { glyph: string; shade: number; along: number; tier: number; size: number }
export interface Ornament extends Vec3 { size: number; red: boolean }
export interface GarlandPoint extends Vec3 { size: number; gold: boolean }
export interface LightPoint extends Vec3 { phase: number; size: number }
export type GiftFinish = 'red' | 'ivory' | 'green';
export interface Gift { x: number; z: number; w: number; h: number; d: number; finish: GiftFinish; seed: number }
export interface TreeGeometry { foliage: FoliagePoint[]; ornaments: Ornament[]; garland: GarlandPoint[]; lights: LightPoint[]; gifts: Gift[]; tiers: number }
export interface Snowflake { x: number; y: number; z: number; speed: number; drift: number; phase: number }
