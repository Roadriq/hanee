import {
  GARLAND_GOLD,
  GARLAND_RED,
  GLYPH_RAMP,
  GREEN_SHADES,
  GIFT_FINISHES,
  LIGHT_COLOR,
  ORNAMENT_GOLD,
  ORNAMENT_RED,
  SIZE,
  SNOW_RGB,
  SNOW_TIP,
  STAR_COLOR,
  TRUNK_COLOR,
} from './config';
import { clamp, makeProjector, TAU } from './math';
import type { Projector } from './math';
import type { RenderOptions, Snowflake, TreeGeometry } from './types';

type Ctx = CanvasRenderingContext2D;

/* ---------- glyph atlas ---------- */

let atlas: HTMLCanvasElement | null = null;
let atlasGlyphs: string[] = [];
const GLYPH_PX = 24;

function buildAtlas(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = GLYPH_PX * GLYPH_RAMP.length;
  c.height = GLYPH_PX;
  const g = c.getContext('2d')!;
  g.font = `${GLYPH_PX}px monospace`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  for (let i = 0; i < GLYPH_RAMP.length; i++) {
    g.fillText(GLYPH_RAMP[i], i * GLYPH_PX + GLYPH_PX / 2, GLYPH_PX / 2);
  }
  atlasGlyphs = [...GLYPH_RAMP];
  return c;
}

function getAtlas(color: string): HTMLCanvasElement {
  if (!atlas || atlasGlyphs.join('') !== GLYPH_RAMP) atlas = buildAtlas(color);
  return atlas;
}

/* ---------- helpers ---------- */

function shadeHex(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const mix = (c: number) =>
    amt < 0 ? Math.round(c * (1 + amt)) : Math.round(c + (255 - c) * amt);
  r = mix(r);
  g = mix(g);
  b = mix(b);
  return `rgb(${r},${g},${b})`;
}

/* ---------- scene pieces ---------- */

function drawBackground(ctx: Ctx, W: number, H: number) {
  const bg = ctx.createRadialGradient(
    W / 2,
    H * 0.45,
    0,
    W / 2,
    H * 0.45,
    Math.max(W, H) * 0.75
  );
  bg.addColorStop(0, 'rgba(28,68,41,0.5)');
  bg.addColorStop(0.55, 'rgba(12,30,23,0.35)');
  bg.addColorStop(1, 'rgba(7,19,15,0.85)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
}

function drawGround(ctx: Ctx, proj: Projector, unit: number) {
  // elliptical snow ground under the tree
  const cx = proj(0, 0, 0);
  const rFront = proj(0.5, 0, 0);
  const rx = Math.abs(rFront.sx - cx.sx);
  const grad = ctx.createRadialGradient(cx.sx, cx.sy, 0, cx.sx, cx.sy, rx * 1.6);
  grad.addColorStop(0, `rgba(${SNOW_RGB},0.2)`);
  grad.addColorStop(0.6, `rgba(${SNOW_RGB},0.07)`);
  grad.addColorStop(1, `rgba(${SNOW_RGB},0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx.sx, cx.sy, rx * 1.6, rx * 0.4, 0, 0, TAU);
  ctx.fill();
  void unit;
}

function drawTrunk(ctx: Ctx, proj: Projector) {
  const a = proj(-SIZE.trunkW / 2, 0, 0);
  const b = proj(SIZE.trunkW / 2, SIZE.trunkH, 0);
  ctx.fillStyle = TRUNK_COLOR;
  ctx.fillRect(b.sx, b.sy, a.sx - b.sx, a.sy - b.sy);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(a.sx - (a.sx - b.sx) * 0.35, b.sy, (a.sx - b.sx) * 0.35, a.sy - b.sy);
}

function drawFoliage(
  ctx: Ctx,
  geom: TreeGeometry,
  proj: Projector,
  grow: number,
  unit: number,
  quality: 'low' | 'medium' | 'high'
) {
  const atlasC = getAtlas(GREEN_SHADES[2]);
  const glyphW = GLYPH_PX;
  const visibleTiers = grow * geom.tiers;
  const step = quality === 'low' ? 2 : 1;

  ctx.save();
  for (let i = 0; i < geom.foliage.length; i += step) {
    const f = geom.foliage[i];
    if (f.tier >= visibleTiers) continue;
    const tierGrow = clamp(visibleTiers - f.tier, 0, 1);
    const p = proj(f.x, f.y, f.z);
    if (p.scale <= 0) continue;

    const worldSize = SIZE.glyphMax - (SIZE.glyphMax - SIZE.glyphMin) * f.along;
    const px = worldSize * p.scale * unit;
    if (px < 1.2) continue;

    ctx.globalAlpha = 0.28 + 0.5 * tierGrow * (0.6 + 0.4 * f.along);
    const gx = atlasGlyphs.indexOf(f.glyph) * glyphW;
    if (gx < 0) continue;
    ctx.drawImage(
      atlasC,
      gx,
      0,
      glyphW,
      GLYPH_PX,
      p.sx - px / 2,
      p.sy - px / 2,
      px,
      px
    );
  }
  ctx.restore();
}

function drawGarland(
  ctx: Ctx,
  geom: TreeGeometry,
  proj: Projector,
  appear: number,
  unit: number
) {
  if (appear <= 0.01) return;
  const n = Math.floor(geom.garland.length * appear);
  if (n < 2) return;

  ctx.save();
  ctx.lineCap = 'round';
  // pass 1: red ribbon, pass 2: gold accents
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass === 0 ? GARLAND_RED : GARLAND_GOLD;
    ctx.globalAlpha = pass === 0 ? 0.95 : 0.8;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i < n; i++) {
      const g = geom.garland[i];
      if ((pass === 1 && !g.gold) || (pass === 0 && g.gold)) {
        started = false;
        continue;
      }
      const p = proj(g.x, g.y, g.z);
      if (p.scale <= 0) {
        started = false;
        continue;
      }
      const width = Math.max(1, SIZE.garland * p.scale * unit);
      ctx.lineWidth = width;
      if (!started) {
        ctx.moveTo(p.sx, p.sy);
        started = true;
      } else {
        ctx.lineTo(p.sx, p.sy);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawOrnaments(
  ctx: Ctx,
  geom: TreeGeometry,
  proj: Projector,
  appear: number,
  unit: number
) {
  if (appear <= 0.01) return;
  ctx.save();
  for (let i = 0; i < geom.ornaments.length; i++) {
    if (i / geom.ornaments.length >= appear) break;
    const o = geom.ornaments[i];
    const p = proj(o.x, o.y, o.z);
    if (p.scale <= 0) continue;
    const r = o.size * p.scale * unit * 0.5;
    if (r < 1.5) continue;
    const base = o.red ? ORNAMENT_RED : ORNAMENT_GOLD;
    const grad = ctx.createRadialGradient(
      p.sx - r * 0.35,
      p.sy - r * 0.35,
      r * 0.12,
      p.sx,
      p.sy,
      r
    );
    grad.addColorStop(0, shadeHex(base, 0.4));
    grad.addColorStop(0.65, base);
    grad.addColorStop(1, shadeHex(base, -0.4));
    ctx.globalAlpha = 1;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(p.sx - r * 0.32, p.sy - r * 0.36, r * 0.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawLights(
  ctx: Ctx,
  geom: TreeGeometry,
  proj: Projector,
  appear: number,
  unit: number,
  time: number
) {
  if (appear <= 0.01) return;
  ctx.save();
  for (let i = 0; i < geom.lights.length; i++) {
    if (i / geom.lights.length >= appear) break;
    const l = geom.lights[i];
    const p = proj(l.x, l.y, l.z);
    if (p.scale <= 0) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 2.4 + l.phase);
    const r = SIZE.light * p.scale * unit * (0.8 + 0.25 * tw);
    if (r < 0.7) continue;
    ctx.globalAlpha = (0.55 + 0.45 * tw) * appear;
    ctx.fillStyle = `rgba(${LIGHT_COLOR},0.95)`;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, TAU);
    ctx.fill();
    if (r > 1.4) {
      ctx.globalAlpha = tw * appear * 0.22;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r * 2.4, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawStar(ctx: Ctx, proj: Projector, appear: number, unit: number, time: number) {
  if (appear <= 0.01) return;
  const p = proj(0, 1.1, 0);
  const r = SIZE.star * p.scale * unit * 0.5;
  if (r < 3) return;
  const breathe = 0.85 + 0.15 * Math.sin(time * 1.7);
  ctx.save();
  ctx.globalAlpha = appear;
  ctx.translate(p.sx, p.sy);

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3);
  glow.addColorStop(0, `rgba(224,199,140,${0.45 * breathe * appear})`);
  glow.addColorStop(1, 'rgba(224,199,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 3, 0, TAU);
  ctx.fill();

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

function drawGift(
  ctx: Ctx,
  gift: TreeGeometry['gifts'][number],
  proj: Projector,
  unit: number,
  appear: number,
  frontAfter: Projector | null
) {
  void frontAfter;
  if (appear <= 0.01) return;
  const pop = Math.min(1, appear * 1.4);

  // front bottom corners and top define the visible face
  const pBaseL = proj(gift.x - gift.w / 2, 0, gift.z + gift.d / 2);
  const pBaseR = proj(gift.x + gift.w / 2, 0, gift.z + gift.d / 2);
  const pTopL = proj(gift.x - gift.w / 2, gift.h, gift.z + gift.d / 2);
  const w = pBaseR.sx - pBaseL.sx;
  const h = pBaseL.sy - pTopL.sy;
  if (w < 2 || h < 2) return;
  const finish = GIFT_FINISHES[gift.finish];

  ctx.save();
  ctx.globalAlpha = pop;
  ctx.translate(0, (1 - pop) * 5);

  const grad = ctx.createLinearGradient(pBaseL.sx, pTopL.sy, pBaseR.sx, pBaseL.sy);
  grad.addColorStop(0, finish.body);
  grad.addColorStop(1, finish.dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(pBaseL.sx, pTopL.sy, w, h, Math.min(w, h) * 0.1);
  ctx.fill();

  // lid
  const lidH = Math.max(2.5, h * 0.16);
  ctx.fillStyle = shadeHex(finish.body, 0.18);
  ctx.fillRect(pBaseL.sx - w * 0.03, pTopL.sy, w * 1.06, lidH);

  // crossed ribbon
  ctx.fillStyle = finish.ribbon;
  const rw = Math.max(2, w * 0.13);
  ctx.fillRect(pBaseL.sx + w / 2 - rw / 2, pTopL.sy + lidH, rw, h - lidH);
  ctx.fillRect(pBaseL.sx, pTopL.sy + lidH + (h - lidH) * 0.38, w, Math.max(2, h * 0.1));

  // bow loops
  const bowY = pTopL.sy + lidH + (h - lidH) * 0.38 + Math.max(2, h * 0.1) / 2;
  const bowR = Math.max(2.5, rw * 1.5);
  ctx.beginPath();
  ctx.arc(pBaseL.sx + w / 2 - bowR * 0.8, bowY, bowR, 0, TAU);
  ctx.arc(pBaseL.sx + w / 2 + bowR * 0.8, bowY, bowR, 0, TAU);
  ctx.globalAlpha = pop * 0.9;
  ctx.fill();
  ctx.restore();
}

function drawSnow(
  ctx: Ctx,
  snow: Snowflake[],
  W: number,
  H: number,
  dt: number,
  time: number,
  update: boolean
) {
  ctx.save();
  ctx.fillStyle = `rgba(${SNOW_RGB},0.8)`;
  for (let i = 0; i < snow.length; i++) {
    const s = snow[i];
    if (update) {
      s.y += s.speed * dt;
      s.x += s.drift * dt + Math.sin(time * 0.8 + s.phase) * 0.0006;
      if (s.y > 1.1) {
        s.y = -0.1;
        s.x = Math.random() * 2 - 1;
      }
    }
    const sx = ((s.x + 1) / 2) * W;
    const sy = ((s.y + 0.1) / 1.2) * H;
    const depth = s.z > 0.3 ? 1.7 : s.z > -0.3 ? 1.2 : 0.8;
    ctx.globalAlpha = 0.3 + 0.25 * depth;
    ctx.beginPath();
    ctx.arc(sx, sy, depth, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawSnowCaps(
  ctx: Ctx,
  geom: TreeGeometry,
  proj: Projector,
  grow: number,
  unit: number
) {
  if (grow < 1) return;
  ctx.save();
  for (let i = 0; i < geom.foliage.length; i += 9) {
    const f = geom.foliage[i];
    if (f.along < 0.82) continue;
    const p = proj(f.x, f.y + 0.004, f.z);
    if (p.scale <= 0) continue;
    const px = SIZE.glyphMin * p.scale * unit;
    if (px < 1) continue;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = SNOW_TIP;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, px * 0.55, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* ---------- main entry ---------- */

export function renderScene(
  ctx: Ctx,
  geom: TreeGeometry,
  opts: RenderOptions,
  W: number,
  H: number,
  dt: number
) {
  const { time, timeline, rotation, quality, snow, snowOn } = opts;
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, W, H);

  // Composition: tree occupies ~78% of height, centered slightly below middle
  const unit = H * 0.78;
  const cx = W / 2;
  const cy = H * 0.5 + H * 0.1; // ground sits below center
  const focal = 1.55;
  const camDist = 2.4;
  const proj = makeProjector(cx, cy, focal, camDist, unit, rotation);

  drawGround(ctx, proj, unit);

  // back-to-front: gifts sorted by depth, drawn after ground, tree in front
  const sortedGifts = [...geom.gifts].sort((a, b) => b.z - a.z);
  for (const g of sortedGifts) {
    drawGift(ctx, g, proj, unit, timeline.gifts, null);
  }

  drawTrunk(ctx, proj);
  drawFoliage(ctx, geom, proj, timeline.foliage, unit, quality);
  drawSnowCaps(ctx, geom, proj, timeline.foliage, unit);
  drawGarland(ctx, geom, proj, timeline.decor, unit);
  drawOrnaments(ctx, geom, proj, timeline.decor, unit);
  drawLights(ctx, geom, proj, timeline.lights, unit, time);
  drawStar(ctx, proj, timeline.star, unit, time);

  if (snowOn) {
    const update = !opts.paused;
    drawSnow(ctx, snow, W, H, dt, time, update);
  }
}
