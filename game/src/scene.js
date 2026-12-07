// scene.js — paints the whole cliffside on canvas: a deep indigo-teal
// night sky over a teal sea, a cream moon, the terracotta-and-cream
// lighthouse, the railing, the sea-chest and the gull.
// No image files anywhere; every brush stroke is a canvas path or
// gradient, so the game loads nothing over the network. Dawn is a single
// number (0 = deep night, 1 = full morning) that warms every colour from
// indigo-teal into coral, rose and pink.
//
// The painting is data-driven: tiny shape helpers (disc, poly, seg) do
// the canvas calls, and each part of the scene is a table of numbers the
// helpers walk over — so the picture is easy to adjust without touching
// the drawing code. Edges are wobbly (wpoly) and colour pools in soft
// washes, so it reads as a painted storybook, not a flat vector render.
import { perchOf, spotsFor } from './hotspots.js';
import { renderInterior } from './interior.js';
import { fog, beam, reflections } from './depth.js';
import {
  STAGE_W, STAGE_H, FLOOR_Y, PAL, blend, rgb,
  disc, oval, poly, seg, box, wpoly, wash, grain,
} from './palette.js';

export { STAGE_W, STAGE_H, FLOOR_Y };

// --- the sky's furniture: stars, clouds, distant birds and rain, placed
// by a golden-ratio walk so they land in the same place on every run
// without a random seed ---

const STARS = Array.from({ length: 110 }, (_, i) => ({
  x: ((i * 0.6180339887) % 1) * STAGE_W,
  y: ((i * 0.3819660113) % 1) * 330,
  r: 0.5 + (((i * 0.7548776662) % 1) * 1.4),
  ph: ((i * 0.5698402909) % 1) * Math.PI * 2,
}));
// Soft wash clouds: big translucent pools of warm colour that drift
// slowly. Drawn with radial-gradient washes, not flat ellipses, so
// they feather out like watercolour instead of reading as grey discs.
const CLOUDS = [
  { x: 260, y: 90, rx: 150, ry: 26, drift: 6, warm: [255, 200, 150] },
  { x: 700, y: 150, rx: 190, ry: 30, drift: 4, warm: [255, 190, 140] },
  { x: 1120, y: 70, rx: 130, ry: 22, drift: 8, warm: [255, 210, 170] },
  { x: 480, y: 220, rx: 170, ry: 24, drift: 5, warm: [255, 180, 130] },
];
// Distant birds: tiny "v" marks crossing the sky.
const BIRDS = [
  { x: 340, y: 180, speed: 9, size: 7 },
  { x: 620, y: 120, speed: 7, size: 5 },
  { x: 980, y: 210, speed: 11, size: 6 },
];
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

// The cliff's top edge, left to right — deliberately uneven, a wavy
// hand-drawn coastline, not a ruler line.
const CLIFF_TOP = [
  [0, 502], [90, 496], [180, 503], [290, 490], [380, 497],
  [470, 486], [560, 500], [660, 491], [760, 498], [870, 484],
  [980, 500], [1080, 480], [1180, 490], [1280, 472],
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
  fog(ctx, s, d);
  cliff(ctx);
  tower(ctx, s);
  rail(ctx);
  trunk(ctx, s);
  gull(ctx, s);
  rain(ctx, s, d);
  grain(ctx);
  shade(ctx);
}

// The sun, rising over the sea as dawn breaks — coral and rose, not
// a flat yellow disc.
function dawnSun(ctx, d) {
  if (d < 0.45) return;
  const t = (d - 0.45) / 0.55;
  const y = 428 - t * 70;
  wash(ctx, 1080, y, 150, [255, 140, 100], 0.5 * t);
  wash(ctx, 1080, y, 90, [255, 190, 120], 0.55 * t);
  const halo = ctx.createRadialGradient(1080, y, 4, 1080, y, 110);
  halo.addColorStop(0, 'rgba(255,196,130,0.75)');
  halo.addColorStop(1, 'rgba(255,196,130,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(960, y - 120, 240, 240);
  disc(ctx, 1080, y, 26, '#ffd9a0');
  // a coral rim on the sun's lower edge, where it touches the sea
  ctx.strokeStyle = 'rgba(255,120,90,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1080, y, 26, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function sky(ctx, s, d) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, rgb(blend(PAL.skyTop[0], PAL.skyTop[1], d)));
  g.addColorStop(0.55, rgb(blend(PAL.skyMid[0], PAL.skyMid[1], d)));
  g.addColorStop(1, rgb(blend(PAL.skyLow[0], PAL.skyLow[1], d)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, 400);
  // warm washes pooling in the sky: amber near the horizon, a rose
  // wash high up, so the sky is never one flat fill
  wash(ctx, 640, 380, 420, [255, 150, 90], 0.10 + d * 0.12);
  wash(ctx, 200, 120, 260, [255, 190, 140], 0.05 + d * 0.08);
  wash(ctx, 1100, 200, 300, [230, 120, 140], 0.04 + d * 0.10);
  // soft clouds, drifting with the clock — layered washes, so each
  // cloud feathers out instead of ending in a hard ellipse edge
  for (const c of CLOUDS) {
    const cx = ((c.x + s.clock * c.drift) % (STAGE_W + 400)) - 200;
    const alpha = 0.08 + d * 0.10;
    wash(ctx, cx, c.y, c.rx, c.warm, alpha);
    wash(ctx, cx + c.rx * 0.45, c.y - 8, c.rx * 0.6, c.warm, alpha * 0.8);
    wash(ctx, cx - c.rx * 0.45, c.y + 6, c.rx * 0.55, c.warm, alpha * 0.7);
  }
  if (d < 0.7) {
    const fade = 1 - d / 0.7;
    for (const st of STARS) {
      ctx.globalAlpha = fade * (0.35 + 0.55 * Math.abs(Math.sin(s.clock * 0.7 + st.ph)));
      disc(ctx, st.x, st.y, st.r, PAL.star);
    }
    ctx.globalAlpha = 1;
    // distant birds, flapping slowly across the dusk
    ctx.strokeStyle = `rgba(30,20,16,${0.55 * fade})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (const b of BIRDS) {
      const bx = ((b.x + s.clock * b.speed) % (STAGE_W + 80)) - 40;
      const flap = Math.sin(s.clock * 3 + b.x) * 3;
      ctx.beginPath();
      ctx.moveTo(bx - b.size, b.y - flap);
      ctx.lineTo(bx, b.y + 2);
      ctx.lineTo(bx + b.size, b.y - flap);
      ctx.stroke();
    }
  }
}

function moon(ctx, d) {
  ctx.save();
  ctx.globalAlpha = 1 - d;
  const halo = ctx.createRadialGradient(190, 96, 8, 190, 96, 70);
  halo.addColorStop(0, 'rgba(255,240,200,0.55)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(110, 16, 160, 160);
  disc(ctx, 190, 96, 30, PAL.moon);
  // warm craters, softly washed, not hard grey dots
  disc(ctx, 180, 88, 7, 'rgba(220,180,120,0.45)');
  disc(ctx, 200, 104, 5, 'rgba(220,180,120,0.45)');
  disc(ctx, 196, 82, 3.5, 'rgba(220,180,120,0.35)');
  ctx.restore();
}

function sea(ctx, s, d) {
  const g = ctx.createLinearGradient(0, 400, 0, 500);
  g.addColorStop(0, rgb(blend(PAL.seaTop[0], PAL.seaTop[1], d)));
  g.addColorStop(1, rgb(blend(PAL.seaBot[0], PAL.seaBot[1], d)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, STAGE_W, 100);
  // a warm amber wash where the sky's light touches the water
  wash(ctx, 640, 420, 380, [255, 170, 110], 0.08 + d * 0.10);
  wash(ctx, 150, 470, 220, [40, 120, 130], 0.12);
  ctx.save();
  // a deeper, darker swell underneath: slower, dimmer, so the sea has
  // two depths instead of one flat sheet of lines
  ctx.strokeStyle = `rgba(6,40,50,${0.55 - d * 0.15})`;
  ctx.lineWidth = 3;
  for (let row = 0; row < 2; row++) {
    const y = 424 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_W; x += 48) {
      const yy = y + Math.sin(x * 0.012 + s.clock * 0.55 + row * 2.1) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(${PAL.waveLine[0][0]},${PAL.waveLine[0][1]},${PAL.waveLine[0][2]},${0.30 - d * 0.08})`;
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
  // foam: cream arcs breaking on the waves, not straight strokes
  ctx.strokeStyle = `rgba(255,233,192,${0.40 - d * 0.12})`;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 210 + Math.sin(s.clock * 0.8 + i * 2) * 10;
    const y = 474 + (i % 2) * 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 7, x + 30, y);
    ctx.quadraticCurveTo(x + 44, y + 5, x + 58, y - 2);
    ctx.stroke();
  }
  // the moon and the lit lamp throw shimmering paths across the
  // water — vertical streaks that wobble with the clock
  reflections(ctx, s, d);
  ctx.restore();
}

function cliff(ctx) {
  const pts = [[0, 502], [0, 560], [STAGE_W, 560], [STAGE_W, 472]]
    .concat(CLIFF_TOP.slice().reverse().slice(1));
  wpoly(ctx, pts, PAL.cliff, 3, 7);
  // a warm rim of light along the cliff's top edge
  seg(ctx, CLIFF_TOP, 'rgba(200,150,100,0.5)', 2.5);
  // a few tufts of grass and pebbles, so the ground is not bare
  ctx.fillStyle = 'rgba(140,110,70,0.7)';
  for (let i = 0; i < 12; i++) {
    const x = ((i * 211 + 40) % 1240) + 20;
    const y = 492 + ((i * 37) % 10);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y - 9);
    ctx.lineTo(x + 4, y);
    ctx.closePath();
    ctx.fill();
  }
}

function tower(ctx, s) {
  const tx = 905;
  const tw = 96;
  const topY = 168;
  const botY = 500;
  const bands = [PAL.towerRed, PAL.towerCream, PAL.towerRed, PAL.towerCream];
  for (let i = 0; i < 4; i++) {
    const y0 = topY + ((botY - topY) * i) / 4;
    const y1 = topY + ((botY - topY) * (i + 1)) / 4;
    const in0 = ((y0 - topY) / (botY - topY)) * 10;
    const in1 = ((y1 - topY) / (botY - topY)) * 10;
    wpoly(ctx, [
      [tx - tw / 2 + in0, y0], [tx + tw / 2 - in0, y0],
      [tx + tw / 2 - in1, y1], [tx - tw / 2 + in1, y1],
    ], bands[i], 2, 11 + i);
    // brick courses: faint horizontal seams and a slight per-course
    // tint, so the tower reads as built stone, not four flat bands
    for (let c = 1; c < 4; c++) {
      const cy = y0 + ((y1 - y0) * c) / 4;
      const cin = in0 + ((in1 - in0) * c) / 4;
      seg(ctx, [[tx - tw / 2 + cin + 2, cy], [tx + tw / 2 - cin - 2, cy]], 'rgba(60,25,10,0.28)', 1.5);
      if (c % 2 === 0) {
        poly(ctx, [
          [tx - tw / 2 + cin + 2, cy - ((y1 - y0) / 4)],
          [tx + tw / 2 - cin - 2, cy - ((y1 - y0) / 4)],
          [tx + tw / 2 - cin - 2, cy], [tx - tw / 2 + cin + 2, cy],
        ], 'rgba(255,220,160,0.06)');
      }
    }
    // soft warm shading on the tower's right side
    poly(ctx, [
      [tx + tw / 2 - 16 - in0, y0], [tx + tw / 2 - in0, y0],
      [tx + tw / 2 - in1, y1], [tx + tw / 2 - 16 - in1, y1],
    ], 'rgba(90,40,20,0.20)');
  }
  // a small tower window on the second band: framed, mullioned, warm
  // with lamplight from inside
  const wy = 262;
  const ww = 26;
  const wh = 38;
  box(ctx, tx - ww / 2 - 3, wy - 3, ww + 6, wh + 6, '#3a2a1a');
  box(ctx, tx - ww / 2, wy, ww, wh, s.lampLit ? '#ffd98a' : '#2a2118');
  if (s.lampLit) wash(ctx, tx, wy + wh / 2, 40, [255, 200, 110], 0.35);
  seg(ctx, [[tx, wy], [tx, wy + wh]], '#3a2a1a', 2.5);
  seg(ctx, [[tx - ww / 2, wy + wh / 2], [tx + ww / 2, wy + wh / 2]], '#3a2a1a', 2.5);
  // the tower door, warm arched wood at the base — the hotspot the
  // keeper walks to when you click it (box 876,428 58x74)
  wpoly(ctx, [
    [880, 500], [880, 446], [894, 430], [916, 430], [930, 446], [930, 500],
  ], PAL.wood, 2, 23);
  // two raised panels, hinges, and the knob — a door you can believe
  ctx.strokeStyle = 'rgba(30,18,8,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(886, 440, 15, 22);
  ctx.strokeRect(909, 440, 15, 22);
  ctx.strokeRect(886, 468, 15, 24);
  ctx.strokeRect(909, 468, 15, 24);
  ctx.fillStyle = '#2c1e10';
  ctx.fillRect(880, 452, 8, 4);
  ctx.fillRect(880, 480, 8, 4);
  seg(ctx, [[905, 432], [905, 500]], 'rgba(30,18,8,0.5)', 2);
  disc(ctx, 922, 470, 4, PAL.brass);
  disc(ctx, 922, 470, 1.8, '#6b4a10');
  // a warm sliver of light under the door
  box(ctx, 882, 496, 46, 4, 'rgba(255,210,130,0.55)');
  // gallery deck and its little railing, under the lamp room
  wpoly(ctx, [[tx - 62, topY - 14], [tx + 62, topY - 14], [tx + 62, topY], [tx - 62, topY]], '#3a2a1a', 2, 31);
  seg(ctx, [[tx - 58, topY - 34], [tx + 58, topY - 34]], '#5a4028', 3);
  for (let i = 0; i <= 6; i++) {
    const x = tx - 58 + i * 23;
    seg(ctx, [[x, topY - 14], [x, topY - 34]], '#5a4028', 3);
  }
  lampRoom(ctx, s, tx);
  // the beam: a volumetric cone with a soft-edged core, a wide halo
  // and dust motes inside the light — see depth.js
  if (s.lampLit) beam(ctx, s, tx);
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
    halo.addColorStop(0.35, 'rgba(255,190,90,0.5)');
    halo.addColorStop(1, 'rgba(255,190,90,0)');
  } else {
    halo.addColorStop(0, 'rgba(120,130,170,0.25)');
    halo.addColorStop(1, 'rgba(120,130,170,0)');
  }
  ctx.save();
  ctx.fillStyle = halo;
  ctx.fillRect(tx - 110, ly - 70, 220, 220);
  ctx.restore();
  box(ctx, lx, ly, lw, lh, s.lampLit ? '#fff3c0' : '#1d2c46');
  ctx.strokeStyle = '#8a6b32';
  ctx.lineWidth = 4;
  ctx.strokeRect(lx, ly, lw, lh);
  seg(ctx, [[tx, ly], [tx, ly + lh]], '#8a6b32', 4);
  seg(ctx, [[lx, ly + lh / 2], [lx + lw, ly + lh / 2]], '#8a6b32', 4);
  poly(ctx, [[lx - 8, ly - 8], [tx, ly - 30], [lx + lw + 8, ly - 8]], '#5d4a22');
}

function rail(ctx) {
  // warm wooden railing, slightly uneven posts
  seg(ctx, [[300, 372], [720, 372]], PAL.wood, 6);
  seg(ctx, [[300, 396], [720, 396]], PAL.wood, 4);
  for (let i = 0; i <= 7; i++) {
    const x = 300 + i * 60 + (i % 2 ? 1.5 : -1.5);
    seg(ctx, [[x, 372], [x, 420]], PAL.wood, 4);
  }
}

function trunk(ctx, s) {
  const x = 118;
  const y = 448;
  const w = 150;
  const h = 74;
  // warm wooden sea-chest with wobbly hand-drawn edges
  wpoly(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], PAL.chest, 2.5, 41);
  box(ctx, x, y, w, 10, PAL.chestLid);
  for (let i = 1; i < 4; i++) {
    seg(ctx, [[x, y + (h * i) / 4], [x + w, y + (h * i) / 4]], 'rgba(30,16,6,0.35)', 2);
  }
  // brass bands with rivets, and a proper lock: a brass plate with a
  // keyhole, instead of a bare dark dot
  box(ctx, x + 18, y, 10, h, PAL.brass);
  box(ctx, x + w - 28, y, 10, h, PAL.brass);
  ctx.fillStyle = '#8a6b32';
  for (const bx of [x + 23, x + w - 23]) {
    for (const ry of [y + 12, y + h / 2, y + h - 12]) {
      disc(ctx, bx, ry, 2.2, '#8a6b32');
      disc(ctx, bx, ry, 1, '#e8c860');
    }
  }
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath();
  ctx.roundRect(x + w / 2 - 11, y + h / 2 - 9, 22, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2 - 1, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + w / 2 - 1.5, y + h / 2 + 1, 3, 6);
  if (s.trunkOpen) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.9);
    box(ctx, 0, -16, w, 16, PAL.chestLid);
    box(ctx, 18, -16, 10, 16, PAL.brass);
    box(ctx, w - 28, -16, 10, 16, PAL.brass);
    ctx.restore();
    box(ctx, x + 8, y + 8, w - 16, h - 16, 'rgba(255,200,110,0.30)');
  } else {
    wpoly(ctx, [[x, y - 16], [x + w, y - 16], [x + w, y], [x, y]], PAL.chestLid, 2, 43);
    box(ctx, x + 18, y - 16, 10, 16, PAL.brass);
    box(ctx, x + w - 28, y - 16, 10, 16, PAL.brass);
  }
}

function gull(ctx, s) {
  const p = perchOf(s);
  const bob = Math.sin(s.clock * 1.6) * 2;
  const tilt = Math.sin(s.clock * 0.9) * 0.12;
  ctx.save();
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
