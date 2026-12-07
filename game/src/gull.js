// gull.js — the gull, drawn once, used in both rooms.
//
// The gull is the game's second character and the one the player
// talks to most, so it has to sit IN the watercolour painting, not
// on top of it like a sticker. It is drawn from layered translucent
// washes, the same way the backgrounds are painted: a cream body
// wash, a soft grey-blue wash over the back and the folded wing, a
// warm wash on the breast where the light falls, and thin warm-brown
// strokes for the feather separations — never a hard black outline.
// The head tilts idly (it is always watching you), and the feet grip
// the rail or the sill with a soft contact shadow underneath, so the
// bird stands on the surface instead of floating over the picture.
//
// The gull is drawn at the origin, facing right, feet at y = +20,
// about 66px wide — big enough to read at game size, small enough
// to sit on the railing. Both rooms call drawGull with the perch
// position and the clock; the bob and the head tilt come from the
// clock, so the bird is alive in both rooms without either room
// owning the animation.
import { disc, oval, poly, seg, wash, wpoly } from './palette.js';

// Feather lines and separations: warm brown, never black.
const BROWN = 'rgba(110,88,58,0.65)';
const BROWN_SOFT = 'rgba(110,88,58,0.4)';
// Eye, beak tip, feet: dark warm brown, not pure black.
const DARK = 'rgba(58,42,24,0.9)';

export function drawGull(ctx, x, y, clock) {
  const bob = Math.sin(clock * 1.6) * 2;
  const tilt = Math.sin(clock * 0.9) * 0.12;
  ctx.save();
  // contact shadow: a soft dark wash where its feet meet the surface
  wash(ctx, x, y + 22, 26, [20, 12, 6], 0.30);
  ctx.translate(x, y + bob);
  // --- tail: forked, two feather tips with separation strokes ---
  wpoly(ctx, [[-14, 0], [-30, -8], [-27, 2], [-30, 8], [-14, 6]], '#ddd0b0', 2, 7);
  seg(ctx, [[-16, 0], [-28, -4]], BROWN_SOFT, 1.2);
  seg(ctx, [[-16, 3], [-27, 6]], BROWN_SOFT, 1.2);
  // --- body: layered washes, cream base, grey-blue back, warm breast ---
  // a soft wash first, so the body's edge feathers out instead of
  // cutting a hard vector line against the painting
  wash(ctx, 0, 0, 26, [255, 248, 232], 0.5);
  oval(ctx, 0, 0, 22, 13, -0.15, '#f7efdc');
  // grey-blue wash over the back, so the bird has a back and a belly
  oval(ctx, -4, -5, 16, 7, -0.2, 'rgba(178,190,196,0.55)');
  wash(ctx, -4, -5, 16, [168, 182, 190], 0.35);
  // warm wash on the breast where the light falls
  wash(ctx, 9, 6, 12, [255, 200, 130], 0.30);
  // pale belly wash, so the underside is light, not flat cream
  wash(ctx, 2, 8, 13, [255, 250, 238], 0.35);
  // --- folded wing: a grey-tan wash shape with feather lines ---
  wpoly(ctx, [[-14, -8], [-2, -10], [12, -6], [10, 2], [-2, 4], [-14, 0]], '#c9c2ae', 2, 11);
  wash(ctx, -2, -4, 12, [168, 182, 190], 0.30);
  // three feather lines following the wing's fold
  seg(ctx, [[-12, -6], [-1, -8], [10, -5]], BROWN, 1.4);
  seg(ctx, [[-11, -2], [0, -4], [10, -1]], BROWN, 1.4);
  seg(ctx, [[-10, 2], [0, 0], [9, 3]], BROWN_SOFT, 1.2);
  // a light wing bar, the pale edge of the folded primaries
  seg(ctx, [[-13, -7], [-2, -9], [11, -6]], 'rgba(255,248,232,0.7)', 1.2);
  // --- head: tilts idly, always watching ---
  ctx.save();
  ctx.translate(16, -12);
  ctx.rotate(tilt);
  // soft edge first, so the head has no hard rim against the sky
  wash(ctx, 0, 0, 14, [255, 248, 232], 0.5);
  disc(ctx, 0, 0, 9, '#fdf6e3');
  // grey-blue wash on the crown, matching the back
  wash(ctx, -2, -5, 8, [168, 182, 190], 0.35);
  // beak: orange-yellow base with a dark tip
  poly(ctx, [[7, -2], [19, 1], [7, 4]], '#e8a020');
  poly(ctx, [[15, -0.5], [20, 1.2], [15, 2.5]], '#3a2a18');
  // eye: dark, with a tiny white highlight so it is alive
  disc(ctx, 2, -1, 2.2, '#1c1c22');
  disc(ctx, 2.8, -1.8, 0.8, 'rgba(255,255,255,0.9)');
  // a warm cheek wash under the eye
  wash(ctx, 4, 3, 5, [255, 200, 130], 0.25);
  ctx.restore();
  // --- legs: thin warm-brown, gripping the rail, with tiny feet ---
  seg(ctx, [[-4, 11], [-4, 19]], 'rgba(90,70,50,0.9)', 2);
  seg(ctx, [[6, 11], [6, 19]], 'rgba(90,70,50,0.9)', 2);
  seg(ctx, [[-7, 19], [-1, 19]], 'rgba(90,70,50,0.9)', 1.5);
  seg(ctx, [[3, 19], [9, 19]], 'rgba(90,70,50,0.9)', 1.5);
  ctx.restore();
}
