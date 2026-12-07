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
// (perched on the railing in the picture), the rain, the drifting
// fog, the lamp's sweeping beam once it is lit, and the grain and
// warm vignette that make the picture read as paper. The dialogue
// bar and inventory strip still cover the bottom of the stage, so
// the picture is shifted up 30px (see backdrops.js) to keep the
// sea-chest's lock and the tower door clear of them.
import { perchOf, spotsFor } from './hotspots.js';
import { renderInterior } from './interior.js';
import { fog, beam } from './depth.js';
import { drawBackdrop } from './backdrops.js';
import {
  STAGE_W, STAGE_H, FLOOR_Y, PAL,
  disc, oval, poly, seg, wash, grain,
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
  gull(ctx, s);
  if (s.lampLit) beam(ctx, s, LAMP_X, LAMP_Y);
  rain(ctx, s, d);
  grain(ctx);
  shade(ctx);
}

// The gull, perched on the railing in the painting. Soft cream
// feathers, a warm wash where the lantern light falls, an idle head
// tilt — and a soft contact shadow under its feet, so it sits on the
// rail instead of floating over the picture.
function gull(ctx, s) {
  const p = perchOf(s);
  const bob = Math.sin(s.clock * 1.6) * 2;
  const tilt = Math.sin(s.clock * 0.9) * 0.12;
  ctx.save();
  // contact shadow: a soft dark wash where its feet meet the rail
  wash(ctx, p.x, p.y + 20, 26, [20, 12, 6], 0.28);
  ctx.translate(p.x, p.y + bob);
  poly(ctx, [[-16, 2], [-30, -6], [-28, 6]], '#e8dcc0'); // tail
  // tail feather separations, so the tail is feathers, not a triangle
  ctx.strokeStyle = 'rgba(120,100,70,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-18, 1);
  ctx.lineTo(-28, -4);
  ctx.moveTo(-18, 3);
  ctx.lineTo(-27, 4);
  ctx.stroke();
  // body: a soft wash first, then the cream oval, so the edge is
  // feathered instead of a hard vector outline
  wash(ctx, 0, 0, 24, [255, 248, 232], 0.5);
  oval(ctx, 0, 0, 22, 13, -0.15, '#fff8e8'); // body, warm cream
  oval(ctx, -2, -2, 14, 7, -0.35, '#e0cfa8'); // folded wing
  // wing shading: two curved strokes following the wing's fold
  ctx.strokeStyle = 'rgba(120,100,70,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-2, -8, 10, -4);
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-1, -4, 11, 0);
  ctx.stroke();
  // a soft warm wash on the breast, where the lantern light falls
  wash(ctx, 8, 6, 12, [255, 200, 130], 0.25);
  ctx.save();
  ctx.translate(16, -12);
  ctx.rotate(tilt); // idle head tilt — it is always watching you
  disc(ctx, 0, 0, 9, '#fff8e8'); // head
  poly(ctx, [[8, -2], [20, 2], [8, 4]], '#e8912a'); // beak
  disc(ctx, 2, -1, 2.2, '#1c1c22'); // eye — it watches you
  ctx.restore();
  seg(ctx, [[-4, 12], [-4, 20]], '#e8912a', 2);
  seg(ctx, [[6, 12], [6, 20]], '#e8912a', 2);
  ctx.restore();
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
