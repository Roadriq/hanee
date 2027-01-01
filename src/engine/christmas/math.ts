export const TAU = Math.PI * 2;

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

export function progressRange(t: number, start: number, end: number): number {
  return clamp((t - start) / (end - start), 0, 1);
}

export interface Projected {
  sx: number;
  sy: number;
  /** focal / camera depth — multiply world sizes by this * unit for pixel size */
  scale: number;
  depth: number;
}

export interface Projector {
  (x: number, y: number, z: number): Projected;
}

/**
 * Consistent perspective projector.
 *
 * World units: tree height = 1 (y from 0 ground to 1 treetop), centered on
 * the Y axis, base radius ~0.34. Rotation about the Y axis, camera on the
 * +Z axis at distance `camDist`, looking at the tree mid-height.
 *
 * A single `unit` (pixels per world unit at depth = focal) scales BOTH
 * screen axes and all object sizes, so proportions are dimensionally
 * consistent: pixels = worldSize * (focal / depth) * unit.
 */
export function makeProjector(
  cx: number,
  cy: number,
  focal: number,
  camDist: number,
  unit: number,
  rotation: number
): Projector {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const yCam = 0.5; // camera looks at tree mid-height

  return (x: number, y: number, z: number): Projected => {
    const rx = x * cos - z * sin;
    const rz = x * sin + z * cos;
    const d = camDist - rz; // depth in front of camera, stays > 0 for |rz| < camDist
    const s = focal / d;
    return {
      sx: cx + rx * s * unit,
      sy: cy - (y - yCam) * s * unit,
      scale: s,
      depth: rz,
    };
  };
}
