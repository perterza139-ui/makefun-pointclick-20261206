// interior.js — the lighthouse tower room: stone walls, a rain-streaked
// window where the gull perches, a spiral stair climbing into the dark,
// the brass clockwork that turns the lamp, a peg for the winding key,
// and the wooden door back out to the storm. No image files; every
// brush stroke is a canvas path or gradient, like the cliffside outside.
// The keeper walks the same floor line (y = 520), so his figure and
// the pocket hotspot need no special case in here.
import { STAGE_W, STAGE_H, FLOOR_Y } from './scene.js';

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
  g.addColorStop(0, '#241d33');
  g.addColorStop(0.6, '#2e2538');
  g.addColorStop(1, '#1c1626');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 60 + row * 66;
    seg(ctx, [[0, y], [STAGE_W, y]], 'rgba(0,0,0,0.35)', 2);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 173 + row * 89) % STAGE_W);
      seg(ctx, [[x, y], [x, y + 66]], 'rgba(0,0,0,0.25)', 2);
    }
  }
  // floor of worn slabs
  box(ctx, 0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y, '#191423');
  for (let i = 0; i < 10; i++) {
    const x = i * 140 + 40;
    seg(ctx, [[x, FLOOR_Y], [x, STAGE_H]], 'rgba(0,0,0,0.4)', 2);
  }
  seg(ctx, [[0, FLOOR_Y], [STAGE_W, FLOOR_Y]], 'rgba(200,180,140,0.25)', 2);
}

function windowAndGull(ctx, s) {
  // the window: night and rain outside, a warm sill inside
  box(ctx, 106, 116, 192, 204, '#101a30');
  const pane = ctx.createLinearGradient(118, 128, 118, 308);
  pane.addColorStop(0, '#1d2c52');
  pane.addColorStop(1, '#0e1628');
  ctx.fillStyle = pane;
  ctx.fillRect(118, 128, 168, 180);
  disc(ctx, 150, 156, 12, 'rgba(233,236,255,0.7)');
  ctx.save();
  ctx.strokeStyle = 'rgba(190,205,240,0.4)';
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
  // the gull, perched on the sill, watching in
  const bob = Math.sin(s.clock * 1.6) * 1.5;
  const tilt = Math.sin(s.clock * 0.9) * 0.1;
  ctx.save();
  ctx.translate(200, 296 + bob);
  ctx.rotate(tilt);
  poly(ctx, [[-18, 0], [-32, -8], [-30, 4]], '#cfd4dc');
  oval(ctx, 0, 0, 22, 13, -0.15, '#f4f6f8');
  oval(ctx, -2, -2, 14, 7, -0.35, '#b9c0cc');
  ctx.save();
  ctx.translate(16, -12);
  ctx.rotate(tilt * 2);
  disc(ctx, 0, 0, 9, '#f4f6f8');
  poly(ctx, [[8, -2], [20, 2], [8, 4]], '#e8912a');
  disc(ctx, 2, -1, 2.2, '#1c1c22');
  ctx.restore();
  seg(ctx, [[-4, 12], [-4, 20]], '#e8912a', 2);
  seg(ctx, [[6, 12], [6, 20]], '#e8912a', 2);
  ctx.restore();
}

function stair(ctx) {
  // the spiral stair, climbing into the dark at the back
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const y = 500 - i * 42;
    const x0 = 1000 + i * 14;
    const w = 190 - i * 14;
    box(ctx, x0, y, w, 14, i % 2 ? '#3a2f22' : '#463a28');
    seg(ctx, [[x0, y], [x0 + w, y]], 'rgba(255,220,150,0.18)', 2);
  }
  // a dark doorway at the top of the stair
  poly(ctx, [[1080, 96], [1180, 96], [1180, 210], [1080, 210]], '#0d0a14');
  poly(ctx, [[1080, 96], [1130, 66], [1180, 96]], '#0d0a14');
  ctx.strokeStyle = '#5d4a22';
  ctx.lineWidth = 5;
  ctx.strokeRect(1080, 96, 100, 114);
  ctx.restore();
}

function clockwork(ctx, s) {
  // the great brass clockwork that turns the lamp
  const spin = s.clockworkWound ? s.clock * 0.55 : 0;
  const spin2 = s.clockworkWound ? -s.clock * 0.8 : 0.3;
  // a shadowed alcove behind the gears
  poly(ctx, [[620, 280], [960, 280], [960, 520], [620, 520]], 'rgba(0,0,0,0.35)');
  gear(ctx, 730, 400, 66, 12, spin, '#a8873c');
  gear(ctx, 852, 348, 46, 10, spin2, '#c9a13a');
  gear(ctx, 852, 470, 34, 8, -spin, '#8a6b32');
  // the pendulum, still or swinging
  const swing = s.clockworkWound ? Math.sin(s.clock * 1.4) * 0.35 : 0;
  ctx.save();
  ctx.translate(790, 300);
  ctx.rotate(swing);
  seg(ctx, [[0, 0], [0, 120]], '#c9a13a', 4);
  disc(ctx, 0, 132, 16, '#a8873c');
  ctx.restore();
  // a warm lamp glow over the works
  const glow = ctx.createRadialGradient(790, 380, 10, 790, 380, 260);
  glow.addColorStop(0, s.clockworkWound ? 'rgba(255,214,130,0.16)' : 'rgba(255,214,130,0.07)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(520, 120, 540, 520);
}

function pegAndKey(ctx, s) {
  // the peg on the wall, and the winding key while it still hangs there
  disc(ctx, 528, 272, 6, '#3a2c16');
  seg(ctx, [[528, 272], [528, 258]], '#3a2c16', 5);
  if (s.hasWindingKey) return;
  ctx.save();
  ctx.translate(528, 292);
  ctx.strokeStyle = '#d8b45a';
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
}

function exitDoor(ctx) {
  poly(ctx, [[56, 520], [56, 400], [104, 372], [152, 400], [152, 520]], '#4a3420');
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 396, 88, 124);
  seg(ctx, [[104, 380], [104, 520]], '#2c1e10', 2);
  disc(ctx, 132, 452, 5, '#d8b45a');
  // a thin line of storm light under the door
  box(ctx, 60, 514, 88, 4, 'rgba(150,180,230,0.5)');
}

function lanternGlow(ctx) {
  const halo = ctx.createRadialGradient(640, 150, 4, 640, 150, 240);
  halo.addColorStop(0, 'rgba(255,214,130,0.28)');
  halo.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(380, 0, 520, 420);
  box(ctx, 632, 138, 16, 24, '#3a2c16');
  disc(ctx, 640, 150, 7, '#ffd97a');
}

export function renderInterior(ctx, s) {
  walls(ctx);
  windowAndGull(ctx, s);
  stair(ctx);
  clockwork(ctx, s);
  pegAndKey(ctx, s);
  exitDoor(ctx);
  lanternGlow(ctx);
  // vignette, like the cliffside
  const v = ctx.createRadialGradient(
    STAGE_W / 2, STAGE_H / 2, 300,
    STAGE_W / 2, STAGE_H / 2, 780,
  );
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}
