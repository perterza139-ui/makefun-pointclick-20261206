// depth.js — the layers that make the painted scene read as a
// place, not a picture on a wall: drifting mist, volumetric light,
// and pools of lamplight. The backgrounds are paintings now, so the
// old canvas reflections and foreground are gone — the picture
// already has its own sea, rocks, barrel and rope. Everything here
// is canvas-drawn, zero files, zero network.
//
// Depth order (outdoor): the backdrop image, fog, the gull, the
// beam once the lamp is lit, rain, grain, shade — then, in main.js,
// the keeper, the dialogue and the inventory. The interior follows
// the same order.
import { STAGE_W, PAL, poly, wash } from './palette.js';

// --- drifting mist: soft horizontal washes low over the sea and
// around the lighthouse base. They slide with the clock and thin out
// as dawn burns the mist off. Kept faint — the painting already has
// its own weather, and the mist is only here to move. ---

const MIST = [
  { x: 120, y: 430, rx: 220, ry: 16, drift: 7, a: 0.07 },
  { x: 480, y: 452, rx: 260, ry: 18, drift: 5, a: 0.06 },
  { x: 900, y: 442, rx: 240, ry: 15, drift: 6, a: 0.06 },
  { x: 1180, y: 468, rx: 200, ry: 14, drift: 8, a: 0.05 },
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
// dawn it softens but never vanishes. It starts at the lamp room in
// the painting (x, y are the room's centre in stage coordinates). ---

const MOTES = Array.from({ length: 22 }, (_, i) => ({
  along: 0.12 + ((i * 0.6180339887) % 1) * 0.8, // how far down the beam
  across: (((i * 0.3819660113) % 1) - 0.5) * 1.6, // across the beam, -0.8..0.8
  speed: 0.02 + ((i * 0.7548776662) % 1) * 0.05,
  r: 1 + ((i * 0.5698402909) % 1) * 1.8,
  ph: ((i * 0.839) % 1) * Math.PI * 2,
}));

export function beam(ctx, s, x, y) {
  const d = s.dawn;
  const ang = -0.5 + 0.45 * Math.sin(s.clock * 0.35);
  const soft = 1 - d * 0.5; // softer at dawn, still visible
  const len = 700;
  ctx.save();
  ctx.translate(x, y);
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
  wash(ctx, x, y, 120, [255, 210, 120], 0.30 * soft);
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
