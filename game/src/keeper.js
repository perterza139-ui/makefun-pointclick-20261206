// keeper.js — the lighthouse keeper: a small oilskin figure who walks
// along the shore to whatever you clicked, then does the job.
// Walking is the game's pacing: a click is a walk first, an action
// second, so nothing answers before the keeper gets there.
//
// He is drawn to sit in the painting, not on top of it: his coat has
// wobbly hand-drawn edges (wpoly) and a soft watercolour wash, his
// collar and hat band are rounded, and the hand lantern pools warm
// light on the ground around his boots. No hard black outlines, no
// flat vector fill.
//
// The figure is drawn from a short table of body parts (each a shape
// with an offset from his boots), so his silhouette can be tuned by
// editing numbers, not paths.
import { FLOOR_Y } from './scene.js';
import { PAL, wpoly, wash } from './palette.js';
import { lightPool } from './depth.js';
import { sound } from './audio.js';

const PACE = 260; // pixels per second
let strideClock = 0;

export function stepKeeper(s, dt) {
  if (s.keeperTarget === null || s.keeperTarget === undefined) return;
  const gap = s.keeperTarget - s.keeperX;
  if (Math.abs(gap) < 4) {
    s.keeperX = s.keeperTarget;
    s.keeperTarget = null;
    return;
  }
  s.facing = gap > 0 ? 1 : -1;
  s.keeperX += Math.sign(gap) * Math.min(Math.abs(gap), PACE * dt);
  strideClock += dt;
  if (strideClock > 0.28) {
    strideClock = 0;
    sound.step();
  }
}

// Each part: [shape, ...args]. Shapes are drawn relative to the boots
// (0, 0), facing right; the whole figure is flipped by `facing` where
// a part cares about direction.
const PARTS = [
  ['lightpool', 0, 2],
  ['shadow', 0, 2, 26, 6],
  ['coat', 0, 0],
  ['collar', 0, -46],
  ['head', 0, -52],
  ['beard', 0, -45],
  ['hat', 0, -58],
];

function paintPart(ctx, s, part) {
  const [kind, dx, dy, ...rest] = part;
  const x = dx * 1;
  const y = dy;
  if (kind === 'lightpool') {
    // the hand lantern pools warm light on the ground around his boots
    lightPool(ctx, x, y, 52, 10, [255, 200, 120], 0.30);
    return;
  }
  if (kind === 'shadow') {
    // a soft wash under his boots, not a hard ellipse, so he stands
    // on the painted ground instead of on a vector shadow
    wash(ctx, x, y, rest[0], [10, 6, 2], 0.35);
    return;
  }
  if (kind === 'coat') {
    // oilskin coat: a warm russet bell shape with wobbly hand-drawn
    // edges, and a soft wash where the lantern light catches it.
    // Layered washes, like the painting: a dark wash on the shadow
    // side, a warm wash on the lit side, so the coat has a light
    // side and a dark side instead of one flat fill.
    wpoly(ctx, [
      [-16, 0], [-20, -34], [-10, -44], [10, -44], [20, -34], [16, 0],
    ], PAL.coat, 2, 61);
    wash(ctx, -10, -22, 14, [20, 8, 4], 0.28);
    wash(ctx, 6, -22, 16, [255, 200, 120], 0.18);
    wash(ctx, 10, -20, 13, [255, 200, 120], 0.28);
    // a pale wash at the hem, where the wet cloth catches the light
    wash(ctx, 0, -4, 14, [255, 230, 180], 0.15);
    // fold lines, so the coat hangs in cloth, not in one flat shape
    ctx.strokeStyle = 'rgba(30,12,6,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -42);
    ctx.quadraticCurveTo(-8, -22, -6, -2);
    ctx.moveTo(5, -42);
    ctx.quadraticCurveTo(7, -22, 5, -2);
    ctx.moveTo(-12, -40);
    ctx.quadraticCurveTo(-14, -20, -12, -4);
    ctx.stroke();
    // a brass button at the chest
    ctx.fillStyle = '#c9a13a';
    ctx.beginPath();
    ctx.arc(0, -30, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // a warm amber rim where the lantern light catches the coat
    ctx.strokeStyle = 'rgba(255,200,120,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -44);
    ctx.quadraticCurveTo(20, -34, 16, 0);
    ctx.stroke();
    return;
  }
  if (kind === 'collar') {
    // a rounded collar, not a hard rectangle
    ctx.fillStyle = PAL.collar;
    ctx.beginPath();
    ctx.roundRect(-10, y, 20, 4, 2);
    ctx.fill();
    return;
  }
  if (kind === 'head') {
    // a soft wash first, so the head has no hard edge against the sky
    wash(ctx, x, y, 12, [217, 180, 143], 0.5);
    ctx.fillStyle = PAL.skin;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    // a hint of a face: one dark eye on the side he faces, and a
    // warm cheek wash — enough to read as a person at this size,
    // without a drawn-on cartoon face
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.arc(3 * s.facing, y - 1, 1.3, 0, Math.PI * 2);
    ctx.fill();
    wash(ctx, 4 * s.facing, y + 3, 4, [230, 150, 110], 0.3);
    return;
  }
  if (kind === 'beard') {
    ctx.fillStyle = PAL.beard;
    ctx.beginPath();
    ctx.arc(2 * s.facing, y, 6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (kind === 'hat') {
    // wide-brimmed hat, amber as the collar, with a soft dark band;
    // a darker wash on the crown, so the hat has a lit brim and a
    // shaded top instead of one flat colour
    wash(ctx, x, y, 18, [201, 161, 58], 0.4);
    wash(ctx, x, -64, 10, [120, 90, 40], 0.3);
    ctx.fillStyle = PAL.collar;
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-7, -68, 14, 11, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(58,42,22,0.85)';
    ctx.beginPath();
    ctx.roundRect(-7, -61, 14, 3, 1.5);
    ctx.fill();
  }
}

function paintLantern(ctx, s) {
  // a hand lantern in the leading hand: a warm glow in the dark
  const lx = 20 * s.facing;
  const halo = ctx.createRadialGradient(lx, -30, 2, lx, -30, 34);
  halo.addColorStop(0, 'rgba(255,210,120,0.5)');
  halo.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(lx, -30, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10 * s.facing, -38);
  ctx.lineTo(lx, -36);
  ctx.stroke();
  ctx.fillStyle = '#3a2c16';
  ctx.beginPath();
  ctx.roundRect(lx - 5, -36, 10, 14, 2);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(lx - 3, -33, 6, 8);
  // a bright core, so the lantern has a flame, not a flat yellow pane
  ctx.fillStyle = '#fff3c0';
  ctx.fillRect(lx - 1.5, -31, 3, 4);
}

export function renderKeeper(ctx, s) {
  const walking = s.keeperTarget !== null && s.keeperTarget !== undefined;
  const bob = walking ? Math.sin(s.clock * 14) * 2.5 : Math.sin(s.clock * 1.8) * 1;
  ctx.save();
  ctx.translate(s.keeperX, FLOOR_Y + bob);
  for (const part of PARTS) paintPart(ctx, s, part);
  paintLantern(ctx, s);
  ctx.restore();
}
