// inventory.js — the strip at the bottom of the screen. Three objects,
// as the story gives the keeper: a brass key, a jar of fireflies, and
// the brass winding key that wakes the clockwork. Click one to take it
// in hand; click a hotspot to use it. Click the same one again to put
// it down.
//
// Each slot is one row of a small table (id, label, painter), so the
// strip is rendered by a single loop instead of a branch per object.
import { STAGE_W, STAGE_H, PAL } from './palette.js';

const STRIP_TOP = 628;
const SLOT_W = 280;
const SLOT_H = 76;
const SLOT_GAP = 24;

function keyGlyph(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#d8b45a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  const teeth = [[1, 0, 20, 0], [14, 0, 14, 8], [20, 0, 20, 8]];
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of teeth) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
  ctx.restore();
}

function jarGlyph(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(180,210,235,0.25)';
  ctx.strokeStyle = '#cfd8e4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-13, -14, 26, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8a6b32';
  ctx.fillRect(-13, -18, 26, 6);
  // three fireflies drifting inside the glass
  for (let i = 0; i < 3; i++) {
    const a = s.clock * 0.9 + (i * Math.PI * 2) / 3;
    const fx = Math.cos(a) * 7;
    const fy = Math.sin(a * 1.3) * 8;
    const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 9);
    glow.addColorStop(0, 'rgba(255,240,150,0.95)');
    glow.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fx, fy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function windingKeyGlyph(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#d8b45a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-6, -4, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(20, 14);
  ctx.moveTo(14, 6);
  ctx.lineTo(20, 14);
  ctx.moveTo(10, 12);
  ctx.lineTo(16, 20);
  ctx.stroke();
  ctx.restore();
}

export const ITEMS = [
  { id: 'key', name: 'Brass key', paint: keyGlyph, owned: (s) => s.hasKey },
  { id: 'fireflies', name: 'Jar of fireflies', paint: jarGlyph, owned: (s) => s.hasFireflies },
  { id: 'windingKey', name: 'Winding key', paint: windingKeyGlyph, owned: (s) => s.hasWindingKey },
];

// The objects the keeper actually carries right now. The winding key
// only joins the strip once it has been taken from its peg inside the
// tower — showing it earlier would let the clockwork be wound without
// ever finding it.
export function ownedItems(s) {
  return ITEMS.filter((it) => it.owned(s));
}

export function slotBox(i, n) {
  const total = n * SLOT_W + (n - 1) * SLOT_GAP;
  const x = (STAGE_W - total) / 2 + i * (SLOT_W + SLOT_GAP);
  return { x, y: STRIP_TOP, w: SLOT_W, h: SLOT_H };
}

export function itemAt(s, px, py) {
  const owned = ownedItems(s);
  for (let i = 0; i < owned.length; i++) {
    const r = slotBox(i, owned.length);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return owned[i].id;
  }
  return null;
}

function paintSlot(ctx, s, it, i, n) {
  const r = slotBox(i, n);
  const held = s.held === it.id;
  ctx.fillStyle = held ? PAL.slotHeldBg : PAL.slotBg;
  ctx.strokeStyle = held ? PAL.gold : PAL.slotLine;
  ctx.lineWidth = held ? 3 : 1.5;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y + 22, r.w, r.h - 22, 8);
  ctx.fill();
  ctx.stroke();
  // a fine inner border, so each slot reads as a framed card
  ctx.strokeStyle = held ? 'rgba(232,200,96,0.5)' : 'rgba(138,107,50,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(r.x + 3.5, r.y + 25.5, r.w - 7, r.h - 29, 6);
  ctx.stroke();
  const cx = r.x + 44;
  const cy = r.y + 22 + (r.h - 22) / 2;
  it.paint(ctx, cx, cy, s);
  ctx.fillStyle = held ? '#ffe9a0' : PAL.creamText;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(it.name, r.x + 78, cy + 5);
  if (held) {
    ctx.fillStyle = PAL.gold;
    ctx.font = '12px Georgia, serif';
    ctx.fillText('in hand', r.x + 78, cy + 22);
  }
}

export function renderPack(ctx, s) {
  ctx.save();
  ctx.fillStyle = PAL.stripBg;
  ctx.fillRect(0, STRIP_TOP - 10, STAGE_W, STAGE_H - STRIP_TOP + 10);
  // a double hairline above the strip, matching the dialogue bar
  ctx.strokeStyle = PAL.barLine;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, STRIP_TOP - 10);
  ctx.lineTo(STAGE_W, STRIP_TOP - 10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216,180,90,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, STRIP_TOP - 7);
  ctx.lineTo(STAGE_W, STRIP_TOP - 7);
  ctx.stroke();
  ctx.fillStyle = PAL.dimText;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — click an object to take it in hand', 24, STRIP_TOP + 18);
  const owned = ownedItems(s);
  for (let i = 0; i < owned.length; i++) paintSlot(ctx, s, owned[i], i, owned.length);
  ctx.restore();
}
