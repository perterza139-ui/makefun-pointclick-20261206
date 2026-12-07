// interior.js — the lighthouse tower room, repainted warm: amber-brown
// stone walls, a rain-streaked window where the gull perches, a spiral
// stair climbing into the dark, the brass clockwork that turns the lamp,
// a peg for the winding key, and the wooden door back out to the storm.
// No image files; every brush stroke is a canvas path or gradient, like
// the cliffside outside. The keeper walks the same floor line (y = 520),
// so his figure and the pocket hotspot need no special case in here.
import { STAGE_W, STAGE_H, FLOOR_Y, PAL, disc, oval, poly, seg, box, wpoly, wash, grain } from './palette.js';
import { lightPool, dustMotes } from './depth.js';

// A brass gear: a toothed wheel with spokes and a hub. It turns when
// the clockwork is wound (angle from the game clock), and stands still
// when it is not.
function gear(ctx, x, y, r, teeth, angle, brass) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    box(ctx, -3, -r - 8, 6, 12, brass);
    ctx.restore();
  }
  disc(ctx, 0, 0, r, brass);
  disc(ctx, 0, 0, r * 0.72, '#6d5222');
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    seg(ctx, [[0, 0], [Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68]], '#3a2c12', 7);
  }
  disc(ctx, 0, 0, r * 0.16, '#2c2110');
  ctx.restore();
}

function walls(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, PAL.wallTop);
  g.addColorStop(0.6, PAL.wallMid);
  g.addColorStop(1, PAL.wallBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // warm washes pooling on the stone, so the wall is never one flat fill
  wash(ctx, 300, 200, 300, [255, 180, 100], 0.07);
  wash(ctx, 1000, 400, 340, [255, 150, 80], 0.05);
  wash(ctx, 640, 100, 260, [255, 210, 140], 0.08);
  // stone courses, slightly uneven — hand-laid, not ruled
  ctx.strokeStyle = 'rgba(20,10,4,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 60 + row * 66 + (row % 2 ? 2 : -2);
    seg(ctx, [[0, y], [STAGE_W, y]], 'rgba(20,10,4,0.35)', 2);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 173 + row * 89) % STAGE_W);
      seg(ctx, [[x, y], [x, y + 66]], 'rgba(20,10,4,0.25)', 2);
    }
  }
  // warm mortar glinting between the stones
  ctx.strokeStyle = 'rgba(255,200,120,0.10)';
  ctx.lineWidth = 1;
  for (let row = 0; row < 7; row++) {
    const y = 62 + row * 66;
    seg(ctx, [[0, y], [STAGE_W, y]], 'rgba(255,200,120,0.10)', 1);
  }
  // a few stones catch the lamplight a little more than their
  // neighbours, so the wall is built of blocks, not one flat fill
  const lit = [
    [180, 140, 120, 56], [560, 200, 100, 56], [980, 140, 130, 56],
    [340, 330, 110, 56], [1120, 330, 100, 56], [700, 60, 120, 52],
  ];
  for (const [x, y, w, h] of lit) {
    ctx.fillStyle = 'rgba(255,200,120,0.05)';
    ctx.fillRect(x, y, w, h);
  }
  const dim = [
    [40, 200, 100, 56], [880, 60, 110, 56], [1200, 200, 80, 56],
    [480, 400, 110, 56], [60, 400, 90, 56],
  ];
  for (const [x, y, w, h] of dim) {
    ctx.fillStyle = 'rgba(10,5,2,0.12)';
    ctx.fillRect(x, y, w, h);
  }
  // floor of worn warm slabs
  box(ctx, 0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y, PAL.floor);
  for (let i = 0; i < 10; i++) {
    const x = i * 140 + 40;
    seg(ctx, [[x, FLOOR_Y], [x, STAGE_H]], 'rgba(20,10,4,0.4)', 2);
  }
  seg(ctx, [[0, FLOOR_Y], [STAGE_W, FLOOR_Y]], 'rgba(255,210,140,0.30)', 2);
}

function windowAndGull(ctx, s) {
  // the window: teal night and rain outside, a warm sill inside
  box(ctx, 106, 116, 192, 204, '#0d2432');
  const pane = ctx.createLinearGradient(118, 128, 118, 308);
  pane.addColorStop(0, '#1d4a5c');
  pane.addColorStop(1, '#0e2c3c');
  ctx.fillStyle = pane;
  ctx.fillRect(118, 128, 168, 180);
  // cream moon through the glass, and a warm wash of lamplight
  disc(ctx, 150, 156, 12, 'rgba(255,243,207,0.8)');
  wash(ctx, 260, 280, 120, [255, 200, 120], 0.10);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,225,170,0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    const x = 128 + ((i * 47) % 150);
    const y = 140 + ((i * 61 + Math.floor(s.clock * 260)) % 160);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 12);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6b32';
  ctx.lineWidth = 6;
  ctx.strokeRect(112, 122, 180, 192);
  seg(ctx, [[202, 122], [202, 314]], '#8a6b32', 5);
  seg(ctx, [[112, 218], [292, 218]], '#8a6b32', 5);
  box(ctx, 100, 314, 204, 14, '#5d4a22');
  // the gull, perched on the sill, watching in — warm cream feathers
  const bob = Math.sin(s.clock * 1.6) * 1.5;
  const tilt = Math.sin(s.clock * 0.9) * 0.1;
  ctx.save();
  ctx.translate(200, 296 + bob);
  ctx.rotate(tilt);
  poly(ctx, [[-18, 0], [-32, -8], [-30, 4]], '#e8dcc0');
  oval(ctx, 0, 0, 22, 13, -0.15, '#fff8e8');
  oval(ctx, -2, -2, 14, 7, -0.35, '#e0cfa8');
  ctx.save();
  ctx.translate(16, -12);
  ctx.rotate(tilt * 2);
  disc(ctx, 0, 0, 9, '#fff8e8');
  poly(ctx, [[8, -2], [20, 2], [8, 4]], '#e8912a');
  disc(ctx, 2, -1, 2.2, '#1c1c22');
  ctx.restore();
  seg(ctx, [[-4, 12], [-4, 20]], '#e8912a', 2);
  seg(ctx, [[6, 12], [6, 20]], '#e8912a', 2);
  ctx.restore();
}

function stair(ctx) {
  // the spiral stair, climbing into the dark at the back — warm wood,
  // each step a slightly different width, like a hand-built stair
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const y = 500 - i * 42;
    const x0 = 1000 + i * 14;
    const w = 190 - i * 14;
    box(ctx, x0, y, w, 14, i % 2 ? '#4a3520' : '#5a4028');
    seg(ctx, [[x0, y], [x0 + w, y]], 'rgba(255,220,150,0.22)', 2);
  }
  // a dark doorway at the top of the stair
  poly(ctx, [[1080, 96], [1180, 96], [1180, 210], [1080, 210]], '#140d06');
  poly(ctx, [[1080, 96], [1130, 66], [1180, 96]], '#140d06');
  ctx.strokeStyle = '#8a6b32';
  ctx.lineWidth = 5;
  ctx.strokeRect(1080, 96, 100, 114);
  ctx.restore();
}

function clockwork(ctx, s) {
  // the great brass clockwork that turns the lamp, glowing gold when
  // it is wound and the lamp can be lit
  const spin = s.clockworkWound ? s.clock * 0.55 : 0;
  const spin2 = s.clockworkWound ? -s.clock * 0.8 : 0.3;
  // a shadowed alcove behind the gears
  poly(ctx, [[620, 280], [960, 280], [960, 520], [620, 520]], 'rgba(20,8,2,0.35)');
  // golden glow behind the works when they turn
  if (s.clockworkWound) wash(ctx, 790, 400, 240, [255, 200, 100], 0.16);
  gear(ctx, 730, 400, 66, 12, spin, '#c9a13a');
  gear(ctx, 852, 348, 46, 10, spin2, '#d8b45a');
  gear(ctx, 852, 470, 34, 8, -spin, '#a8873c');
  // the pendulum, still or swinging
  const swing = s.clockworkWound ? Math.sin(s.clock * 1.4) * 0.35 : 0;
  ctx.save();
  ctx.translate(790, 300);
  ctx.rotate(swing);
  seg(ctx, [[0, 0], [0, 120]], '#d8b45a', 4);
  disc(ctx, 0, 132, 16, '#c9a13a');
  ctx.restore();
  // a warm lamp glow over the works
  const glow = ctx.createRadialGradient(790, 380, 10, 790, 380, 260);
  glow.addColorStop(0, s.clockworkWound ? 'rgba(255,214,130,0.20)' : 'rgba(255,214,130,0.09)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(520, 120, 540, 520);
  // a pool of light on the floor under the gears, and dust motes
  // drifting in the lamplight, so the room's air has something in it
  lightPool(ctx, 790, 528, 150, 22, [255, 200, 120], s.clockworkWound ? 0.28 : 0.12);
  dustMotes(ctx, 790, 380, 200, s, 14, [255, 220, 150]);
}

function pegAndKey(ctx, s) {
  // the peg on the wall, and the winding key while it still hangs there
  disc(ctx, 528, 272, 6, '#3a2c16');
  seg(ctx, [[528, 272], [528, 258]], '#3a2c16', 5);
  if (s.hasWindingKey) return;
  ctx.save();
  ctx.translate(528, 292);
  ctx.strokeStyle = '#e8c860';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -8, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 22);
  ctx.moveTo(-6, 14);
  ctx.lineTo(6, 14);
  ctx.stroke();
  ctx.restore();
  // a soft glint on the hanging key, so it reads as clickable
  wash(ctx, 528, 292, 40, [255, 220, 130], 0.18);
}

function exitDoor(ctx) {
  wpoly(ctx, [[56, 520], [56, 400], [104, 372], [152, 400], [152, 520]], '#6b4423', 2.5, 51);
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 396, 88, 124);
  seg(ctx, [[104, 380], [104, 520]], '#2c1e10', 2);
  disc(ctx, 132, 452, 5, '#e8c860');
  // warm storm light under the door
  box(ctx, 60, 514, 88, 4, 'rgba(255,210,130,0.6)');
}

function lanternGlow(ctx) {
  // a warm wash on the wall behind the lantern, so the light lives on
  // the stone, not just in the air
  wash(ctx, 640, 150, 200, [255, 200, 120], 0.12);
  const halo = ctx.createRadialGradient(640, 150, 4, 640, 150, 240);
  halo.addColorStop(0, 'rgba(255,214,130,0.32)');
  halo.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(380, 0, 520, 420);
  box(ctx, 632, 138, 16, 24, '#3a2c16');
  disc(ctx, 640, 150, 7, '#ffd97a');
  // a pool of light on the floor beneath the lantern
  lightPool(ctx, 640, 528, 110, 16, [255, 210, 130], 0.20);
}

export function renderInterior(ctx, s) {
  walls(ctx);
  windowAndGull(ctx, s);
  stair(ctx);
  clockwork(ctx, s);
  pegAndKey(ctx, s);
  exitDoor(ctx);
  lanternGlow(ctx);
  grain(ctx);
  // a warm vignette, like the cliffside
  const v = ctx.createRadialGradient(
    STAGE_W / 2, STAGE_H / 2, 300,
    STAGE_W / 2, STAGE_H / 2, 780,
  );
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(24,10,4,0.38)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}
