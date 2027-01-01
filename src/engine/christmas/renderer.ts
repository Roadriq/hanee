import {
  GARLAND_GOLD,
  GARLAND_RED,
  GLYPHS,
  GREEN_SHADES,
  GIFT_FINISHES,
  LIGHT_COLOR,
  ORNAMENT_GOLD,
  ORNAMENT_RED,
  SNOW_COLOR,
  STAR_COLOR,
} from './config';
import { clamp, makeProjector, TAU } from './math';
import type { RenderOptions, Snowflake, TreeGeometry } from './types';
import type { Projected } from './math';

type ProjFn = (x: number, y: number, z: number, rot: number) => Projected;

let thinFoliageCache: TreeGeometry['foliage'] | null = null;
function getThinFoliage(geom: TreeGeometry): TreeGeometry['foliage'] {
  if (!thinFoliageCache) {
    thinFoliageCache = geom.foliage.filter((_, i) => i % 2 === 0);
  }
  return thinFoliageCache;
}

function shadeHex(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amt < 0) {
    r = Math.round(r * (1 + amt));
    g = Math.round(g * (1 + amt));
    b = Math.round(b * (1 + amt));
  } else {
    r = Math.round(r + (255 - r) * amt);
    g = Math.round(g + (255 - g) * amt);
    b = Math.round(b + (255 - b) * amt);
  }
  return `rgb(${r},${g},${b})`;
}

function drawGroundSnow(ctx: CanvasRenderingContext2D, cx: number, gy: number, r: number) {
  const g = ctx.createRadialGradient(cx, gy, 0, cx, gy, r);
  g.addColorStop(0, `rgba(${SNOW_COLOR},0.16)`);
  g.addColorStop(0.6, `rgba(${SNOW_COLOR},0.06)`);
  g.addColorStop(1, `rgba(${SNOW_COLOR},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, gy, r, r * 0.22, 0, 0, TAU);
  ctx.fill();
}

function drawTrunk(ctx: CanvasRenderingContext2D, p: Projected, s: number) {
  ctx.fillStyle = '#71513b';
  ctx.fillRect(p.sx - s * 0.032, p.sy, s * 0.064, s * 0.09);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(p.sx + s * 0.012, p.sy, s * 0.02, s * 0.09);
}

function drawGift(
  ctx: CanvasRenderingContext2D,
  gift: TreeGeometry['gifts'][number],
  proj: ProjFn,
  rotation: number,
  scale: number,
  appear: number
) {
  if (appear <= 0.01) return;
  const pBase = proj(gift.x, 0, gift.z, rotation);
  const pTop = proj(gift.x, gift.h, gift.z, rotation);
  const w =
    Math.abs(pBase.sx - proj(gift.x + gift.w / 2, 0, gift.z, rotation).sx) * 2;
  const h = pBase.sy - pTop.sy;
  if (w <= 1 || h <= 1) return;
  const finish = GIFT_FINISHES[gift.finish];
  const pop = Math.min(1, appear * 1.4);

  ctx.save();
  ctx.globalAlpha = pop;
  ctx.translate(0, (1 - pop) * 6);
  const grad = ctx.createLinearGradient(
    pBase.sx - w / 2,
    pTop.sy,
    pBase.sx + w / 2,
    pBase.sy
  );
  grad.addColorStop(0, finish.body);
  grad.addColorStop(1, shadeHex(finish.body, -0.35));
  ctx.fillStyle = grad;
  const x = pBase.sx - w / 2;
  const y = pTop.sy;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.12);
  ctx.fill();

  ctx.fillStyle = finish.ribbon;
  const rw = Math.max(2, w * 0.14);
  ctx.fillRect(pBase.sx - rw / 2, y, rw, h);
  const rh = Math.max(2, h * 0.14);
  ctx.fillRect(x, y + h * 0.42, w, rh);

  const bowY = y + h * 0.42;
  const bowR = Math.max(2.5, rw * 1.6);
  ctx.globalAlpha = pop * 0.9;
  ctx.beginPath();
  ctx.arc(pBase.sx - bowR * 0.7, bowY, bowR, 0, TAU);
  ctx.arc(pBase.sx + bowR * 0.7, bowY, bowR, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawFoliage(
  ctx: CanvasRenderingContext2D,
  geom: TreeGeometry,
  proj: ProjFn,
  rotation: number,
  scale: number,
  grow: number
) {
  const visibleTiers = grow * geom.tiers;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < geom.foliage.length; i++) {
    const f = geom.foliage[i];
    if (f.tier >= visibleTiers) continue;
    const tierGrow = clamp(visibleTiers - f.tier, 0, 1);
    const p = proj(f.x, f.y, f.z, rotation);
    if (p.scale <= 0) continue;
    const sz = f.size * p.scale * scale * 0.09;
    if (sz < 1) continue;
    ctx.globalAlpha = tierGrow * 0.85;
    ctx.fillStyle = GREEN_SHADES[f.shade];
    ctx.font = `${sz.toFixed(1)}px monospace`;
    ctx.fillText(f.glyph, p.sx, p.sy);
  }
  ctx.restore();
}

function drawGarland(
  ctx: CanvasRenderingContext2D,
  geom: TreeGeometry,
  proj: ProjFn,
  rotation: number,
  scale: number,
  appear: number
) {
  if (appear <= 0.01) return;
  ctx.save();
  const n = Math.floor(geom.garland.length * appear);
  for (let i = 0; i < n; i++) {
    const g = geom.garland[i];
    const p = proj(g.x, g.y, g.z, rotation);
    if (p.scale <= 0) continue;
    const sz = g.size * p.scale * scale * 0.09;
    if (sz < 0.8) continue;
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = g.gold ? GARLAND_GOLD : GARLAND_RED;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, sz / 2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawOrnaments(
  ctx: CanvasRenderingContext2D,
  geom: TreeGeometry,
  proj: ProjFn,
  rotation: number,
  scale: number,
  appear: number
) {
  if (appear <= 0.01) return;
  ctx.save();
  for (let i = 0; i < geom.ornaments.length; i++) {
    const o = geom.ornaments[i];
    const show = appear * geom.ornaments.length > i ? 1 : 0;
    if (!show) continue;
    const p = proj(o.x, o.y, o.z, rotation);
    if (p.scale <= 0) continue;
    const r = o.size * p.scale * scale * 0.5;
    if (r < 1) continue;
    const base = o.red ? ORNAMENT_RED : ORNAMENT_GOLD;
    const grad = ctx.createRadialGradient(
      p.sx - r * 0.35,
      p.sy - r * 0.35,
      r * 0.15,
      p.sx,
      p.sy,
      r
    );
    grad.addColorStop(0, shadeHex(base, 0.35));
    grad.addColorStop(1, shadeHex(base, -0.3));
    ctx.globalAlpha = 1;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(p.sx - r * 0.32, p.sy - r * 0.36, r * 0.22, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawLights(
  ctx: CanvasRenderingContext2D,
  geom: TreeGeometry,
  proj: ProjFn,
  rotation: number,
  scale: number,
  appear: number,
  time: number
) {
  if (appear <= 0.01) return;
  ctx.save();
  for (let i = 0; i < geom.lights.length; i++) {
    const l = geom.lights[i];
    const shown = i / geom.lights.length <= appear;
    if (!shown) continue;
    const p = proj(l.x, l.y, l.z, rotation);
    if (p.scale <= 0) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 2.2 + l.phase);
    const r = l.size * p.scale * scale * 0.09 * (0.8 + 0.2 * tw);
    if (r < 0.6) continue;
    ctx.globalAlpha = tw * appear;
    ctx.fillStyle = LIGHT_COLOR;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, TAU);
    ctx.fill();
    if (r > 1.6) {
      ctx.globalAlpha = tw * appear * 0.25;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r * 2.6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  geom: TreeGeometry,
  proj: ProjFn,
  rotation: number,
  scale: number,
  appear: number,
  time: number
) {
  if (appear <= 0.01) return;
  const topY = 1.06;
  const p = proj(0, topY, 0, rotation);
  const r = 0.055 * p.scale * scale * 0.5;
  if (r < 2) return;
  const breathe = 0.85 + 0.15 * Math.sin(time * 1.6);
  ctx.save();
  ctx.globalAlpha = appear;
  ctx.translate(p.sx, p.sy);
  // glow
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.2);
  g.addColorStop(0, `rgba(224,199,140,${0.5 * breathe * appear})`);
  g.addColorStop(1, 'rgba(224,199,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 3.2, 0, TAU);
  ctx.fill();
  // filled five-point star
  ctx.fillStyle = STAR_COLOR;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSnowfall(
  ctx: CanvasRenderingContext2D,
  snow: Snowflake[],
  W: number,
  H: number,
  dt: number,
  time: number
) {
  ctx.save();
  ctx.fillStyle = `rgba(${SNOW_COLOR},0.75)`;
  for (let i = 0; i < snow.length; i++) {
    const s = snow[i];
    s.y += s.speed * dt;
    s.x += s.drift * dt + Math.sin(time * 0.8 + s.phase) * 0.0006;
    if (s.y > 1.1) {
      s.y = -0.1;
      s.x = Math.random() * 2 - 1;
    }
    const sx = ((s.x + 1) / 2) * W;
    const sy = ((s.y + 0.1) / 1.2) * H;
    const depth = s.z > 0.3 ? 1.6 : s.z > -0.3 ? 1.1 : 0.7;
    ctx.globalAlpha = 0.35 + 0.3 * depth * 0.5;
    ctx.beginPath();
    ctx.arc(sx, sy, depth, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function renderScene(
  ctx: CanvasRenderingContext2D,
  geom: TreeGeometry,
  opts: RenderOptions,
  W: number,
  H: number
) {
  const { time, timeline, rotation, quality, snow, snowOn } = opts;
  ctx.clearRect(0, 0, W, H);

  // atmosphere
  const bg = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.7);
  bg.addColorStop(0, 'rgba(25,53,41,0.55)');
  bg.addColorStop(0.55, 'rgba(12,30,23,0.35)');
  bg.addColorStop(1, 'rgba(7,19,15,0.8)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const treeScale = Math.min(W, H) * 1.05;
  const cx = W / 2;
  const cy = H * 0.86;
  const focal = 1.6;
  const camDist = 2.2;
  const worldScale = treeScale * 0.62;
  const proj = makeProjector(cx, cy, focal, camDist, worldScale);

  drawGroundSnow(ctx, cx, cy + treeScale * 0.015, treeScale * 0.34);
  drawTrunk(ctx, proj(0, 0, 0, rotation), treeScale * 0.5);

  if (quality === 'low') {
    drawFoliage(ctx, { ...geom, foliage: getThinFoliage(geom) }, proj, rotation, treeScale * 0.5, timeline.foliage);
  } else {
    drawFoliage(ctx, geom, proj, rotation, treeScale * 0.5, timeline.foliage);
  }

  drawGarland(ctx, geom, proj, rotation, treeScale * 0.5, timeline.decor);
  drawOrnaments(ctx, geom, proj, rotation, treeScale * 0.5, timeline.decor);
  drawLights(ctx, geom, proj, rotation, treeScale * 0.5, timeline.lights, time);
  drawStar(ctx, geom, proj, rotation, treeScale * 0.5, timeline.star, time);

  for (let i = 0; i < geom.gifts.length; i++) {
    drawGift(ctx, geom.gifts[i], proj, rotation, treeScale * 0.5, timeline.gifts);
  }

  if (snowOn) {
    const dt = 1 / 60;
    drawSnowfall(ctx, snow, W, H, dt, time);
  }
}

export { GLYPHS };
