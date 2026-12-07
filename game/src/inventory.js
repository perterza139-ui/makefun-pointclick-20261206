// inventory.js — the strip at the bottom of the screen. Exactly two
// objects, as the story gives the keeper: a brass key and a jar of
// fireflies. Click one to take it in hand; click a hotspot to use it.
// Click the same one again to put it down.
//
// Each slot is one row of a small table (id, label, painter), so the
// strip is rendered by a single loop instead of a branch per object.
import { STAGE_W, STAGE_H } from './scene.js';

const STRIP_TOP = 628;
const SLOT_W = 300;
const SLOT_H = 76;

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

export const ITEMS = [
  { id: 'key', name: 'Brass key', paint: keyGlyph },
  { id: 'fireflies', name: 'Jar of fireflies', paint: jarGlyph },
];

export function slotBox(i) {
  const x = STAGE_W / 2 - SLOT_W - 12 + i * (SLOT_W + 24);
  return { x, y: STRIP_TOP, w: SLOT_W, h: SLOT_H };
}

export function itemAt(px, py) {
  for (let i = 0; i < ITEMS.length; i++) {
    const r = slotBox(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return ITEMS[i].id;
  }
  return null;
}

function paintSlot(ctx, s, it, i) {
  const r = slotBox(i);
  const held = s.held === it.id;
  ctx.fillStyle = held ? '#3a2f1a' : '#221d2e';
  ctx.strokeStyle = held ? '#e8c860' : '#5a5170';
  ctx.lineWidth = held ? 3 : 1.5;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y + 22, r.w, r.h - 22, 8);
  ctx.fill();
  ctx.stroke();
  const cx = r.x + 44;
  const cy = r.y + 22 + (r.h - 22) / 2;
  it.paint(ctx, cx, cy, s);
  ctx.fillStyle = held ? '#ffe9a0' : '#d8d2e6';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(it.name, r.x + 78, cy + 5);
  if (held) {
    ctx.fillStyle = '#e8c860';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('in hand', r.x + 78, cy + 22);
  }
}

export function renderPack(ctx, s) {
  ctx.save();
  ctx.fillStyle = '#14101e';
  ctx.fillRect(0, STRIP_TOP - 10, STAGE_W, STAGE_H - STRIP_TOP + 10);
  ctx.strokeStyle = 'rgba(200,180,140,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, STRIP_TOP - 10);
  ctx.lineTo(STAGE_W, STRIP_TOP - 10);
  ctx.stroke();
  ctx.fillStyle = '#8f86a8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — click an object to take it in hand', 24, STRIP_TOP + 18);
  for (let i = 0; i < ITEMS.length; i++) paintSlot(ctx, s, ITEMS[i], i);
  ctx.restore();
}
