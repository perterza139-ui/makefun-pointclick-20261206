// scene.js — paints the whole cliffside on canvas: night sky, moon, sea,
// the red-and-white lighthouse, the railing, the sea-chest and the gull.
// No image files anywhere; every brush stroke is a canvas path or
// gradient, so the game loads nothing over the network. Dawn is a single
// number (0 = deep night, 1 = full morning) that warms every colour.
//
// The painting is data-driven: tiny shape helpers (disc, poly, seg) do
// the canvas calls, and each part of the scene is a table of numbers the
// helpers walk over — so the picture is easy to adjust without touching
// the drawing code.
import { perchOf, spotsFor } from './hotspots.js';
import { renderInterior } from './interior.js';

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOOR_Y = 520;

// --- tiny shape helpers: the only places that touch canvas paths ---

function disc(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function oval(ctx, x, y, rx, ry, rot, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function seg(ctx, pts, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

// --- colour helpers ---

function blend(a, b, t) {
  return [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
}
function rgb(c, alpha) {
  return alpha === undefined
    ? `rgb(${c[0]},${c[1]},${c[2]})`
    : `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}

// --- the sky's furniture: stars and rain, placed by a golden-ratio walk
// so they land in the same place on every run without a random seed ---

const STARS = Array.from({ length: 110 }, (_, i) => ({
  x: ((i * 0.6180339887) % 1) * STAGE_W,
  y: ((i * 0.3819660113) % 1) * 330,
  r: 0.5 + (((i * 0.7548776662) % 1) * 1.4),
  ph: ((i * 0.5698402909) % 1) * Math.PI * 2,
}));
// Two sheets of rain: far drops, thin and slow, and near drops, thicker
// and faster, so the storm has depth instead of one flat curtain.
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

// The cliff's top edge, left to right.
const CLIFF_TOP = [
  [0, 500], [180, 500], [380, 488], [560, 502], [760, 486],
  [980, 500], [1080, 478], [1280, 470],
];

export function renderScene(ctx, s) {
  if (s.room === 'inside') {
    renderInterior(ctx, s);
    return;
  }
  const d = s.dawn;
  sky(ctx, s, d);
  moon(ctx, d);
  dawnSun(ctx, d);
  sea(ctx, s, d);
  cliff(ctx);
  tower(ctx, s);
  rail(ctx);
  trunk(ctx, s);
  gull(ctx, s);
  rain(ctx, s, d);
  shade(ctx);
}

// The sun, rising over the sea as dawn breaks.
function dawnSun(ctx, d) {
  if (d < 0.45) return;
  const t = (d - 0.45) / 0.55;
  const y = 428 - t * 70;
  const halo = ctx.createRadialGradient(1080, y, 4, 1080, y, 110);
  halo.addColorStop(0, 'rgba(255,196,110,0.75)');
  halo.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(960, y - 120, 240, 240);
  disc(ctx, 1080, y, 26, '#ffdf9e');
}

function sky(ctx, s, d) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, rgb(blend([9, 13, 42], [64, 48, 92], d)));
  g.addColorStop(0.62, rgb(blend([30, 24, 68], [196, 96, 64], d)));
  g.addColorStop(1, rgb(blend([58, 40, 92], [255, 176, 102], d)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, 400);
  if (d < 0.7) {
    const fade = 1 - d / 0.7;
    for (const st of STARS) {
      ctx.globalAlpha = fade * (0.35 + 0.55 * Math.abs(Math.sin(s.clock * 0.7 + st.ph)));
      disc(ctx, st.x, st.y, st.r, '#dfe6ff');
    }
    ctx.globalAlpha = 1;
  }
}

function moon(ctx, d) {
  ctx.save();
  ctx.globalAlpha = 1 - d;
  const halo = ctx.createRadialGradient(190, 96, 8, 190, 96, 70);
  halo.addColorStop(0, 'rgba(235,238,255,0.55)');
  halo.addColorStop(1, 'rgba(235,238,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(110, 16, 160, 160);
  disc(ctx, 190, 96, 30, '#e9ecff');
  disc(ctx, 180, 88, 7, 'rgba(180,190,220,0.5)');
  disc(ctx, 200, 104, 5, 'rgba(180,190,220,0.5)');
  ctx.restore();
}

function sea(ctx, s, d) {
  const g = ctx.createLinearGradient(0, 400, 0, 500);
  g.addColorStop(0, rgb(blend([24, 38, 74], [120, 90, 110], d)));
  g.addColorStop(1, rgb(blend([10, 18, 44], [70, 60, 100], d)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, STAGE_W, 100);
  ctx.save();
  ctx.strokeStyle = `rgba(150,180,230,${0.22 - d * 0.1})`;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 414 + row * 20;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + s.clock * 1.1 + row * 1.7) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(220,230,255,${0.35 - d * 0.15})`;
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 60 + Math.sin(s.clock * 0.8 + i * 2) * 8;
    const y = 478 + (i % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 6, x + 30, y);
    ctx.stroke();
  }
  if (s.lampLit) {
    // the lit lamp throws a shimmering path of gold across the water
    const shimmer = 0.5 + 0.3 * Math.sin(s.clock * 2.1);
    ctx.fillStyle = `rgba(255,214,130,${0.10 * shimmer})`;
    for (let i = 0; i < 6; i++) {
      const w = 60 + i * 22;
      const y = 412 + i * 14;
      ctx.fillRect(905 - w / 2, y, w, 5);
    }
  }
  ctx.restore();
}

function cliff(ctx) {
  const pts = [[0, 500], [0, 560], [STAGE_W, 560], [STAGE_W, 470]]
    .concat(CLIFF_TOP.slice().reverse().slice(1));
  poly(ctx, pts, '#1a1626');
  seg(ctx, CLIFF_TOP, 'rgba(150,140,190,0.35)', 2);
}

function tower(ctx, s) {
  const tx = 905;
  const tw = 96;
  const topY = 168;
  const botY = 500;
  const bands = ['#b8443a', '#e8e2d4', '#b8443a', '#e8e2d4'];
  for (let i = 0; i < 4; i++) {
    const y0 = topY + ((botY - topY) * i) / 4;
    const y1 = topY + ((botY - topY) * (i + 1)) / 4;
    const in0 = ((y0 - topY) / (botY - topY)) * 10;
    const in1 = ((y1 - topY) / (botY - topY)) * 10;
    poly(ctx, [
      [tx - tw / 2 + in0, y0], [tx + tw / 2 - in0, y0],
      [tx + tw / 2 - in1, y1], [tx - tw / 2 + in1, y1],
    ], bands[i]);
    // soft shading on the tower's right side
    poly(ctx, [
      [tx + tw / 2 - 16 - in0, y0], [tx + tw / 2 - in0, y0],
      [tx + tw / 2 - in1, y1], [tx + tw / 2 - 16 - in1, y1],
    ], 'rgba(0,0,0,0.18)');
  }
  // gallery deck and its little railing, under the lamp room
  box(ctx, tx - 62, topY - 14, 124, 14, '#2c2438');
  seg(ctx, [[tx - 58, topY - 34], [tx + 58, topY - 34]], '#3a3248', 3);
  for (let i = 0; i <= 6; i++) {
    const x = tx - 58 + i * 23;
    seg(ctx, [[x, topY - 14], [x, topY - 34]], '#3a3248', 3);
  }
  lampRoom(ctx, s, tx);
  if (!s.lampLit) return;
  // the beam: a slow sweeping cone of light, with a wider softer cone
  // behind it so the light feels like it fills the night
  const ang = -0.5 + 0.45 * Math.sin(s.clock * 0.35);
  ctx.save();
  ctx.translate(tx, 132);
  ctx.rotate(ang);
  const wide = ctx.createLinearGradient(0, 0, -700, 0);
  wide.addColorStop(0, 'rgba(255,240,180,0.22)');
  wide.addColorStop(1, 'rgba(255,240,180,0)');
  poly(ctx, [[0, -26], [-700, -150], [-700, 150], [0, 26]], wide);
  const beam = ctx.createLinearGradient(0, 0, -700, 0);
  beam.addColorStop(0, 'rgba(255,240,180,0.55)');
  beam.addColorStop(1, 'rgba(255,240,180,0)');
  poly(ctx, [[0, -14], [-700, -100], [-700, 100], [0, 14]], beam);
  ctx.restore();
}

function lampRoom(ctx, s, tx) {
  const lx = tx - 44;
  const ly = 96;
  const lw = 88;
  const lh = 72;
  box(ctx, lx - 4, ly - 8, lw + 8, lh + 12, '#8a6b32');
  const halo = ctx.createRadialGradient(tx, ly + lh / 2, 4, tx, ly + lh / 2, 90);
  if (s.lampLit) {
    halo.addColorStop(0, 'rgba(255,236,160,0.95)');
    halo.addColorStop(0.35, 'rgba(255,200,90,0.5)');
    halo.addColorStop(1, 'rgba(255,200,90,0)');
  } else {
    halo.addColorStop(0, 'rgba(120,130,170,0.25)');
    halo.addColorStop(1, 'rgba(120,130,170,0)');
  }
  ctx.save();
  ctx.fillStyle = halo;
  ctx.fillRect(tx - 110, ly - 70, 220, 220);
  ctx.restore();
  box(ctx, lx, ly, lw, lh, s.lampLit ? '#fff3c0' : '#232c4a');
  ctx.strokeStyle = '#8a6b32';
  ctx.lineWidth = 4;
  ctx.strokeRect(lx, ly, lw, lh);
  seg(ctx, [[tx, ly], [tx, ly + lh]], '#8a6b32', 4);
  seg(ctx, [[lx, ly + lh / 2], [lx + lw, ly + lh / 2]], '#8a6b32', 4);
  poly(ctx, [[lx - 8, ly - 8], [tx, ly - 30], [lx + lw + 8, ly - 8]], '#5d4a22');
}

function rail(ctx) {
  seg(ctx, [[300, 372], [720, 372]], '#4a3826', 6);
  seg(ctx, [[300, 396], [720, 396]], '#4a3826', 4);
  for (let i = 0; i <= 7; i++) {
    const x = 300 + i * 60;
    seg(ctx, [[x, 372], [x, 420]], '#4a3826', 4);
  }
}

function trunk(ctx, s) {
  const x = 118;
  const y = 448;
  const w = 150;
  const h = 74;
  box(ctx, x, y, w, h, '#5a3d24');
  box(ctx, x, y, w, 10, '#6d4a2c');
  for (let i = 1; i < 4; i++) {
    seg(ctx, [[x, y + (h * i) / 4], [x + w, y + (h * i) / 4]], 'rgba(0,0,0,0.35)', 2);
  }
  box(ctx, x + 18, y, 10, h, '#a8873c');
  box(ctx, x + w - 28, y, 10, h, '#a8873c');
  disc(ctx, x + w / 2, y + h / 2 + 4, 5, '#241a10');
  if (s.trunkOpen) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.9);
    box(ctx, 0, -16, w, 16, '#6d4a2c');
    box(ctx, 18, -16, 10, 16, '#a8873c');
    box(ctx, w - 28, -16, 10, 16, '#a8873c');
    ctx.restore();
    box(ctx, x + 8, y + 8, w - 16, h - 16, 'rgba(255,200,110,0.25)');
  } else {
    box(ctx, x, y - 16, w, 16, '#6d4a2c');
    box(ctx, x + 18, y - 16, 10, 16, '#a8873c');
    box(ctx, x + w - 28, y - 16, 10, 16, '#a8873c');
  }
}

function gull(ctx, s) {
  const p = perchOf(s);
  const bob = Math.sin(s.clock * 1.6) * 2;
  const tilt = Math.sin(s.clock * 0.9) * 0.12;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  poly(ctx, [[-16, 2], [-30, -6], [-28, 6]], '#cfd4dc'); // tail
  oval(ctx, 0, 0, 22, 13, -0.15, '#f4f6f8'); // body
  oval(ctx, -2, -2, 14, 7, -0.35, '#b9c0cc'); // folded wing
  ctx.save();
  ctx.translate(16, -12);
  ctx.rotate(tilt); // idle head tilt — it is always watching you
  disc(ctx, 0, 0, 9, '#f4f6f8'); // head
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
  ctx.strokeStyle = 'rgba(190,205,240,0.16)';
  ctx.lineWidth = 1;
  for (const r of DROPS_FAR) {
    const y = (r.y + s.clock * r.fall) % 560;
    ctx.beginPath();
    ctx.moveTo(r.x, y);
    ctx.lineTo(r.x - 4, y + r.len);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(190,205,240,0.32)';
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
  const v = ctx.createRadialGradient(
    STAGE_W / 2, STAGE_H / 2, 300,
    STAGE_W / 2, STAGE_H / 2, 780,
  );
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.35)');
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
