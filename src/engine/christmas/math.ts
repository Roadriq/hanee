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

export function easeInOut(t: number): number {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
}

export function progressRange(t: number, start: number, end: number): number {
  return clamp((t - start) / (end - start), 0, 1);
}

export interface Projected {
  sx: number;
  sy: number;
  scale: number;
  depth: number;
}

export function makeProjector(
  cx: number,
  cy: number,
  focal: number,
  camDist: number,
  worldScale: number
) {
  return (x: number, y: number, z: number, rotation: number): Projected => {
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const rx = x * cos - z * sin;
    const rz = x * sin + z * cos;
    const denom = camDist - rz;
    const p = focal / denom;
    return {
      sx: cx + rx * p,
      sy: cy - (y - 0.42) * p * worldScale,
      scale: p,
      depth: rz,
    };
  };
}
