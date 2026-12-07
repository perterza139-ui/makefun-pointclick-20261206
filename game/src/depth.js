// depth.js — the layers that make the scene read as a place, not a
// backdrop: drifting mist, volumetric light, water reflections, and a
// foreground that sits in front of the keeper. Everything here is
// canvas-drawn, zero files, zero network. The heavy static shapes are
// few and cheap; the animated parts are a handful of washes and dots.
//
// Depth order (outdoor): sky, moon, sun, sea, fog, cliff, tower, rail,
// trunk, gull, rain, grain, shade — then, in main.js, the keeper, and
// finally the foreground from this file, so rocks and grass pass in
// front of his boots. The interior follows the same order.
import { STAGE_W, STAGE_H, FLOOR_Y, PAL, blend, rgb, disc, poly, wash, wpoly } from './palette.js';

// --- drifting mist: soft horizontal washes low over the sea and
// around the lighthouse base. They slide with the clock and thin out
// as dawn burns the mist off. Drawn after the sea, before the cliff,
// so the mist sits on the water, not on the land. ---

const MIST = [
  { x: 120, y: 430, rx: 220, ry: 16, drift: 7, a: 0.10 },
  { x: 480, y: 452, rx: 260, ry: 18, drift: 5, a: 0.08 },
  { x: 900, y: 442, rx: 240, ry: 15, drift: 6, a: 0.09 },
  { x: 1180, y: 468, rx: 200, ry: 14, drift: 8, a: 0.07 },
];

export function fog(ctx, s, d) {
  const thin = 1 - d * 0.7; // dawn burns the mist off
  if (thin <= 0.05) return;
  ctx.save();
  for (const m of MIST) {
    const mx = ((m.x + s.clock * m.drift) % (STAGE_W + 480)) - 240;
    // a soft horizontal pool: two overlapping washes, wide and flat
    wash(ctx, mx, m.y, m.rx, [214, 226, 216], m.a * thin);
    wash(ctx, mx + m.rx * 0.4, m.y + 6, m.rx * 0.6, [230, 220, 200], m.a * 0.7 * thin);
  }
  ctx.restore();
}

// --- volumetric beam: the lamp's light as a solid cone, not a flat
// triangle. A bright core, a wide soft halo cone behind it, and dust
// motes drifting inside the light. The cone sweeps slowly; at full
// dawn it softens but never vanishes. ---

const MOTES = Array.from({ length: 22 }, (_, i) => ({
  along: 0.12 + ((i * 0.6180339887) % 1) * 0.8, // how far down the beam
  across: (((i * 0.3819660113) % 1) - 0.5) * 1.6, // across the beam, -0.8..0.8
  speed: 0.02 + ((i * 0.7548776662) % 1) * 0.05,
  r: 1 + ((i * 0.5698402909) % 1) * 1.8,
  ph: ((i * 0.839) % 1) * Math.PI * 2,
}));

export function beam(ctx, s, tx) {
  const d = s.dawn;
  const ang = -0.5 + 0.45 * Math.sin(s.clock * 0.35);
  const soft = 1 - d * 0.5; // softer at dawn, still visible
  const len = 700;
  ctx.save();
  ctx.translate(tx, 132);
  ctx.rotate(ang);
  // wide halo cone behind the core: light filling the night
  const wide = ctx.createLinearGradient(0, 0, -len, 0);
  wide.addColorStop(0, `rgba(255,200,110,${0.26 * soft})`);
  wide.addColorStop(1, 'rgba(255,200,110,0)');
  poly(ctx, [[0, -26], [-len, -150], [-len, 150], [0, 26]], wide);
  // bright core, soft-edged across its width: a gradient that falls
  // off toward the top and bottom edges of the cone
  const core = ctx.createLinearGradient(0, -14, 0, 14);
  core.addColorStop(0, 'rgba(255,220,140,0)');
  core.addColorStop(0.5, `rgba(255,220,140,${0.62 * soft})`);
  core.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.save();
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(-len, -100);
  ctx.lineTo(-len, 100);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // dust motes drifting inside the light
  for (const m of MOTES) {
    const ax = -len * m.along;
    const spread = 14 + 86 * m.along; // the cone widens down its length
    const ay = m.across * spread + Math.sin(s.clock * 0.8 + m.ph) * 3;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(s.clock * 1.3 + m.ph));
    ctx.fillStyle = `rgba(255,236,170,${0.5 * tw * soft})`;
    ctx.beginPath();
    ctx.arc(ax, ay, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // warm halo hugging the lamp room itself
  wash(ctx, tx, 132, 120, [255, 210, 120], 0.30 * soft);
}

// --- a warm pool of light on the ground: a flat radial glow, so a
// lantern or a lamp actually lights the floor it stands on. ---

export function lightPool(ctx, x, y, rx, ry, colour, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
  g.addColorStop(0, `rgba(${colour[0]},${colour[1]},${colour[2]},${alpha})`);
  g.addColorStop(1, `rgba(${colour[0]},${colour[1]},${colour[2]},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- reflections on the water: a shimmering column of light under
// the moon and under the lighthouse. Each column is a stack of short
// horizontal streaks whose width wobbles with the clock, so the water
// moves. Warms with the dawn. ---

export function reflections(ctx, s, d) {
  ctx.save();
  // the moon's path is always there at night; the lamp's path only
  // appears once the lamp is lit. Both fade as dawn warms the water.
  const cols = [
    { x: 190, w: 70, warm: [255, 240, 200], a: 0.16 * (1 - d * 0.6), on: true },
    { x: 905, w: 110, warm: [255, 200, 120], a: 0.14, on: s.lampLit },
  ];
  for (const c of cols) {
    if (!c.on) continue;
    for (let i = 0; i < 7; i++) {
      const y = 408 + i * 13;
      const wob = Math.sin(s.clock * 1.6 + i * 1.9 + c.x) * 0.4 + 0.6;
      const w = c.w * (0.35 + i * 0.09) * wob;
      const warm = blend(c.warm, [255, 170, 130], d * 0.6);
      ctx.fillStyle = `rgba(${warm[0]},${warm[1]},${warm[2]},${c.a * (1 - i * 0.08) * (0.6 + 0.4 * Math.sin(s.clock * 2.1 + i))})`;
      ctx.fillRect(c.x - w / 2, y, w, 3.5);
    }
  }
  ctx.restore();
}

// --- dust motes in a lit room: tiny specks drifting in a shaft of
// lamplight, so the interior air has something in it. ---

export function dustMotes(ctx, cx, cy, r, s, n, colour) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const a = ((i * 0.6180339887) % 1) * Math.PI * 2;
    const rr = ((i * 0.3819660113) % 1) * r;
    const x = cx + Math.cos(a) * rr + Math.sin(s.clock * 0.5 + i) * 6;
    const y = cy + Math.sin(a) * rr * 0.7 + Math.cos(s.clock * 0.4 + i * 2) * 5;
    const tw = 0.3 + 0.5 * Math.abs(Math.sin(s.clock * 1.1 + i * 1.7));
    ctx.fillStyle = `rgba(${colour[0]},${colour[1]},${colour[2]},${0.45 * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + ((i * 0.5698402909) % 1) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- foreground: dark rocks and grass tufts along the bottom edge,
// drawn AFTER the keeper so he walks behind them. They frame the
// scene and lead the eye to the lighthouse. Kept low (y 535-560) so
// they only ever cover his boots — every hotspot box ends above 532.
// The interior gets a rope coil and a barrel instead, same idea. ---

const FG_ROCKS = [
  { x: 30, w: 120, h: 22, seed: 3 },
  { x: 180, w: 90, h: 16, seed: 5 },
  { x: 1180, w: 100, h: 20, seed: 7 },
  { x: 1020, w: 70, h: 14, seed: 9 },
];
const FG_GRASS = Array.from({ length: 16 }, (_, i) => ({
  x: 60 + ((i * 173 + 40) % 1160),
  h: 10 + ((i * 37) % 12),
  lean: ((i * 29) % 7) - 3,
}));

function fgRocks(ctx) {
  for (const r of FG_ROCKS) {
    const y = 560;
    wpoly(ctx, [
      [r.x, y], [r.x + 8, y - r.h], [r.x + r.w * 0.4, y - r.h - 6],
      [r.x + r.w * 0.75, y - r.h + 2], [r.x + r.w, y - 4], [r.x + r.w, y],
    ], '#1c130c', 2, r.seed);
    // a warm rim where the lamplight catches the rock's top edge
    ctx.strokeStyle = 'rgba(200,150,100,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, y - r.h);
    ctx.quadraticCurveTo(r.x + r.w * 0.4, y - r.h - 6, r.x + r.w * 0.75, y - r.h + 2);
    ctx.stroke();
  }
  // grass tufts swaying gently at the cliff's edge
  ctx.strokeStyle = 'rgba(150,120,70,0.75)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (const g of FG_GRASS) {
    const sway = Math.sin(1.2 + g.x * 0.01) * 2;
    ctx.beginPath();
    ctx.moveTo(g.x, 560);
    ctx.quadraticCurveTo(g.x + g.lean + sway, 560 - g.h * 0.6, g.x + g.lean * 2 + sway, 560 - g.h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(g.x + 4, 560);
    ctx.quadraticCurveTo(g.x + 4 - g.lean + sway, 560 - g.h * 0.5, g.x + 4 - g.lean * 2 + sway, 560 - g.h * 0.8);
    ctx.stroke();
  }
}

function fgInterior(ctx) {
  // a rope coil by the door, a barrel by the stair — the room's own
  // foreground, low enough to stay clear of every hotspot box
  ctx.save();
  // rope coil: concentric warm rings
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = i % 2 ? '#6b4a2a' : '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(1140, 548, 34 - i * 6, 10 - i * 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // barrel: staves, hoops, a warm top edge
  ctx.fillStyle = '#5a3a20';
  ctx.beginPath();
  ctx.ellipse(330, 552, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(296, 528, 68, 24);
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 2;
  for (const x of [312, 330, 348]) {
    ctx.beginPath();
    ctx.moveTo(x, 528);
    ctx.lineTo(x, 552);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6b32';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(296, 534);
  ctx.lineTo(364, 534);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(296, 548);
  ctx.lineTo(364, 548);
  ctx.stroke();
  ctx.restore();
}

export function renderForeground(ctx, s) {
  if (s.room === 'inside') fgInterior(ctx);
  else fgRocks(ctx);
}
