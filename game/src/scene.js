// scene.js — the cliffside, now a real watercolour painting.
//
// The background is a painted image (game/assets/bg-outdoor.jpg at
// night, bg-dawn.jpg as dawn breaks), not code-drawn shapes: the old
// canvas sky, sea, lighthouse, chest and railing looked stiff and
// formulaic, and a painting is what the eye reads first. The dawn is
// a crossfade: the night picture fades into the dawn picture as
// s.dawn goes 0 -> 1.
//
// What is still drawn in code, on top of the painting: the gull
// (perched on the railing in the picture — gull.js draws it in
// layered watercolour washes, so it sits in the painting instead of
// on it like a sticker), the rain, the drifting fog, the lamp's
// sweeping beam once it is lit, and the grain and warm vignette
// that make the picture read as paper. The dialogue bar and
// inventory strip still cover the bottom of the stage, so the
// picture is shifted up 30px (see backdrops.js) to keep the
// sea-chest's lock and the tower door clear of them.
import { perchOf, spotsFor } from './hotspots.js';
import { renderInterior } from './interior.js';
import { fog, beam } from './depth.js';
import { drawBackdrop } from './backdrops.js';
import { drawGull } from './gull.js';
import {
  STAGE_W, STAGE_H, FLOOR_Y, PAL,
  poly, grain,
} from './palette.js';

export { STAGE_W, STAGE_H, FLOOR_Y };

// Two sheets of rain: far drops, thin and slow, and near drops,
// thicker and faster, so the storm has depth instead of one flat
// curtain. The painting already has rain in it; this is the rain
// that moves.
const DROPS_FAR = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 173.3) % STAGE_W,
  y: (i * 97.1) % 560,
  len: 10 + (i % 4) * 3,
  fall: 200 + (i % 3) * 40,
}));
const DROPS_NEAR = Array.from({ length: 50 }, (_, i) => ({
  x: (i * 211.7) % STAGE_W,
  y: (i * 83.9) % 560,
  len: 18 + (i % 5) * 5,
  fall: 420 + (i % 4) * 70,
}));

// The lamp room in the painting, after the 30px upward shift — where
// the beam starts and the halo sits.
const LAMP_X = 1059;
const LAMP_Y = 77;

export function renderScene(ctx, s) {
  if (s.room === 'inside') {
    renderInterior(ctx, s);
    return;
  }
  const d = s.dawn;
  drawBackdrop(ctx, 'outdoor');
  if (d > 0) drawBackdrop(ctx, 'dawn', d);
  fog(ctx, s, d);
  // the gull, perched on the railing in the painting (gull.js draws
  // it in layered watercolour washes, so it sits in the picture)
  const p = perchOf(s);
  drawGull(ctx, p.x, p.y, s.clock);
  if (s.lampLit) beam(ctx, s, LAMP_X, LAMP_Y);
  rain(ctx, s, d);
  grain(ctx);
  shade(ctx);
}

function rain(ctx, s, d) {
  if (d > 0.85) return; // the rain stops as dawn breaks
  ctx.save();
  ctx.strokeStyle = 'rgba(255,225,170,0.13)';
  ctx.lineWidth = 1;
  for (const r of DROPS_FAR) {
    const y = (r.y + s.clock * r.fall) % 560;
    ctx.beginPath();
    ctx.moveTo(r.x, y);
    ctx.lineTo(r.x - 4, y + r.len);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,225,170,0.28)';
  ctx.lineWidth = 1.8;
  for (const r of DROPS_NEAR) {
    const y = (r.y + s.clock * r.fall) % 560;
    ctx.beginPath();
    ctx.moveTo(r.x, y);
    ctx.lineTo(r.x - 7, y + r.len);
    ctx.stroke();
  }
  ctx.restore();
}

function shade(ctx) {
  // a warm vignette, not a cold black one
  const v = ctx.createRadialGradient(
    STAGE_W / 2, STAGE_H / 2, 300,
    STAGE_W / 2, STAGE_H / 2, 780,
  );
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(24,10,4,0.32)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE_W, 560);
}

// A dashed gold frame around the hotspot under the mouse, plus a soft
// pulsing glint over every hotspot while playing, so the things you can
// click read as usable at a glance.
export function renderHoverFrame(ctx, s, hoverId) {
  if (s.screen !== 'play') return;
  const pulse = 0.45 + 0.3 * Math.sin(s.clock * 2.4);
  for (const spot of spotsFor(s)) {
    const r = spot.box(s);
    const cx = r.x + r.w / 2;
    const cy = r.y - 12;
    ctx.save();
    ctx.globalAlpha = pulse;
    poly(ctx, [[cx, cy - 7], [cx + 4, cy], [cx, cy + 7], [cx - 4, cy]], '#ffe9a0');
    ctx.restore();
  }
  if (!hoverId) return;
  const spot = spotsFor(s).find((h) => h.id === hoverId);
  if (!spot) return;
  const r = spot.box(s);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,230,150,0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.restore();
}
