// palette.js — the game's one art direction: warm storybook watercolor.
// Every scene, the keeper, and the UI read their colours from here, so
// the whole game shares one warm hand instead of drifting back to the
// cold grey-blue flat-vector look.
//
// Palette: deep TEAL sea, AMBER lantern glow, CORAL / ROSE / PINK dawn,
// CREAM moonlight, warm wood browns. The night sky is indigo-teal, never
// grey. Dawn warms every colour through blend(), the same way the old
// scene did — only the endpoints changed.
//
// Painterly texture comes from two tricks: (1) layered translucent
// washes — big soft radial gradients laid over sky, sea and walls so
// colour pools instead of filling flat; (2) a grain tile — a once-baked
// offscreen canvas of tiny warm/dark speckles, drawn over the scene at
// low alpha so the picture reads as paper, not plastic.
// Organic shapes come from wpoly(): a polygon whose vertices wobble a
// few pixels by a deterministic hash, so lighthouse, chest and door have
// slightly uneven hand-drawn edges instead of perfect rectangles.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOOR_Y = 520;

// --- palette: [night, dawn] pairs; blend() walks between them ---

export const PAL = {
  // sky: deep indigo-teal night -> coral / rose / pink dawn
  skyTop: [[10, 46, 61], [94, 58, 96]],
  skyMid: [[20, 66, 79], [214, 110, 82]],
  skyLow: [[122, 82, 62], [255, 178, 125]],
  // sea: deep teal -> warm rose water
  seaTop: [[14, 85, 97], [150, 96, 110]],
  seaBot: [[8, 46, 58], [96, 64, 96]],
  waveLine: [[96, 179, 168], [255, 190, 150]],
  foam: [[255, 233, 192], [255, 214, 170]],
  // moon, stars, lantern light
  moon: '#fff3cf',
  star: '#ffe9c0',
  amber: '#ffb347',
  gold: '#e8c860',
  brass: '#d8b45a',
  // land and wood
  cliff: '#2e2118',
  cliffEdge: '#8a6a4a',
  towerRed: '#c05f3d',
  towerCream: '#f4e8c8',
  wood: '#6b4a2a',
  woodDark: '#4a3420',
  chest: '#7a4e26',
  chestLid: '#9a6a34',
  // interior: warm stone, not grey-purple
  wallTop: '#4a3423',
  wallMid: '#5a4028',
  wallBot: '#33241a',
  floor: '#3a2818',
  // keeper
  coat: '#6b3a24',
  collar: '#c9a13a',
  skin: '#d9b48f',
  beard: '#e8dcc8',
  // UI
  barBg: 'rgba(26,18,10,0.92)',
  barLine: 'rgba(216,180,90,0.35)',
  stripBg: '#1c120a',
  slotBg: '#2e2114',
  slotLine: '#8a6b32',
  slotHeldBg: '#4a3216',
  paper: '#fdf3d8',
  paperLine: '#a8873c',
  ink: '#3a2a18',
  creamText: '#f2e6c8',
  dimText: '#c9a583',
};

// --- colour helpers ---

export function blend(a, b, t) {
  return [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
}
export function rgb(c, alpha) {
  return alpha === undefined
    ? `rgb(${c[0]},${c[1]},${c[2]})`
    : `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}

// --- tiny shape helpers: the only places that touch canvas paths ---

export function disc(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function oval(ctx, x, y, rx, ry, rot, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function seg(ctx, pts, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

export function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

// --- hand-drawn wobble: deterministic jitter per vertex ---

function jitter(i, seed, amp) {
  const h = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return ((h - Math.floor(h)) - 0.5) * 2 * amp;
}

export function wobblePts(pts, amp, seed) {
  return pts.map(([x, y], i) => [x + jitter(i * 2, seed, amp), y + jitter(i * 2 + 1, seed, amp)]);
}

// A filled polygon with slightly uneven, hand-drawn edges. Amp 2-3 keeps
// the shape on its hotspot box while breaking the perfect rectangle.
export function wpoly(ctx, pts, fill, amp = 2.5, seed = 1) {
  poly(ctx, wobblePts(pts, amp, seed), fill);
}

// A soft translucent wash: a radial pool of colour that fades out, so
// colour gathers like watercolour instead of filling flat.
// colour is an [r,g,b] array; alpha is the peak opacity at the centre.
export function wash(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, `rgba(${colour[0]},${colour[1]},${colour[2]},${alpha})`);
  g.addColorStop(1, `rgba(${colour[0]},${colour[1]},${colour[2]},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// --- grain tile: baked once, drawn over the scene like paper ---

let grainTile = null;
function makeGrain() {
  const c = document.createElement('canvas');
  c.width = STAGE_W;
  c.height = STAGE_H;
  const g = c.getContext('2d');
  // warm speckles and dark speckles, placed by a golden-ratio walk so
  // they land the same on every run
  for (let i = 0; i < 900; i++) {
    const x = ((i * 0.6180339887) % 1) * STAGE_W;
    const y = ((i * 0.3819660113) % 1) * STAGE_H;
    const r = 0.5 + (((i * 0.7548776662) % 1) * 1.1);
    const warm = i % 3 !== 0;
    g.fillStyle = warm
      ? `rgba(255,230,180,${0.03 + (((i * 0.5698402909) % 1) * 0.04)})`
      : `rgba(20,10,5,${0.03 + (((i * 0.5698402909) % 1) * 0.05)})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // a few larger soft blotches, like water pooling on paper
  for (let i = 0; i < 14; i++) {
    const x = ((i * 0.3819660113 + 0.13) % 1) * STAGE_W;
    const y = ((i * 0.6180339887 + 0.07) % 1) * 520;
    const r = 60 + ((i * 47) % 90);
    const grad = g.createRadialGradient(x, y, 4, x, y, r);
    const warm = i % 2 === 0;
    grad.addColorStop(0, warm ? 'rgba(255,200,120,0.035)' : 'rgba(10,30,40,0.04)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

// Draw the grain over the scene (not over the dialogue/inventory strips,
// which are painted after the scene). Cheap: one drawImage per frame.
export function grain(ctx) {
  if (!grainTile) grainTile = makeGrain();
  ctx.drawImage(grainTile, 0, 0);
}
