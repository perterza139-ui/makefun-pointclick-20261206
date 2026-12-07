// interior.js — the lighthouse tower room, now a real watercolour
// painting (game/assets/bg-interior.jpg): amber stone walls, the
// brass clockwork, the arched window with its crescent moon, the
// spiral stair, the hanging lantern, the barrel and the rope coil.
// The old canvas walls, window, stair, gears and door are gone —
// they are in the picture now.
//
// What is still drawn in code, on top of the painting: the gull on
// the window sill (gull.js draws it in layered watercolour washes,
// so it sits in the painting instead of on it like a sticker), the
// brass winding key hanging on its peg on the wall (until you take
// it), and, once the clockwork is wound, a warm glow over the gears
// with dust motes drifting in the lamplight — the picture's gears
// cannot turn, so the light is what says they are awake. The keeper
// walks the same floor line (y = 520), so his figure and the pocket
// hotspot need no special case in here.
import { STAGE_W, STAGE_H, disc, seg, wash, grain } from './palette.js';
import { drawBackdrop } from './backdrops.js';
import { drawGull } from './gull.js';
import { lightPool, dustMotes } from './depth.js';

// Where things sit in the painting, after the 30px upward shift
// (see backdrops.js). Measured from the picture itself.
const GEARS = { x: 657, y: 220 }; // the clockwork's centre
const SILL = { x: 360, y: 285 }; // the window sill, where the gull sits
const PEG = { x: 440, y: 360 }; // the peg on the wall, below the window

function pegAndKey(ctx, s) {
  // the peg on the wall, and the winding key while it still hangs there
  disc(ctx, PEG.x, PEG.y - 20, 6, '#3a2c16');
  seg(ctx, [[PEG.x, PEG.y - 20], [PEG.x, PEG.y - 34]], '#3a2c16', 5);
  if (s.hasWindingKey) return;
  ctx.save();
  ctx.translate(PEG.x, PEG.y);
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
  wash(ctx, PEG.x, PEG.y, 40, [255, 220, 130], 0.18);
}

function woundGlow(ctx, s) {
  // the picture's gears cannot turn, so the light says they are
  // awake: a golden glow over the works, a pool of light on the
  // floor beneath them, and dust motes drifting in the lamplight.
  if (!s.clockworkWound) {
    lightPool(ctx, GEARS.x, 500, 150, 22, [255, 200, 120], 0.10);
    return;
  }
  wash(ctx, GEARS.x, GEARS.y, 240, [255, 200, 100], 0.16);
  const glow = ctx.createRadialGradient(GEARS.x, GEARS.y, 10, GEARS.x, GEARS.y, 260);
  glow.addColorStop(0, 'rgba(255,214,130,0.20)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(GEARS.x - 270, GEARS.y - 260, 540, 520);
  lightPool(ctx, GEARS.x, 500, 150, 22, [255, 200, 120], 0.28);
  dustMotes(ctx, GEARS.x, GEARS.y, 200, s, 14, [255, 220, 150]);
}

export function renderInterior(ctx, s) {
  drawBackdrop(ctx, 'interior');
  // the gull, perched on the sill, watching in (gull.js draws it in
  // layered watercolour washes, so it sits in the painting)
  drawGull(ctx, SILL.x, SILL.y, s.clock);
  pegAndKey(ctx, s);
  woundGlow(ctx, s);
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
