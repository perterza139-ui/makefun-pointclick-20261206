// dialogue.js — the caption bar along the bottom of the scene, the
// gull's speech bubble, and the two buttons the gull's visit offers:
// feed it a crumb, or shoo it away. The bar always shows the latest
// line, so a screenshot always has dialogue in it.
import { STAGE_W, PAL } from './palette.js';
import { perchOf } from './hotspots.js';

const BAR_TOP = 560;
const BAR_TALL = 58;

export function choiceButtons() {
  return [
    { id: 'feed', label: 'Offer a crumb', x: STAGE_W - 360, y: BAR_TOP + 10, w: 160, h: 38 },
    { id: 'shoo', label: 'Shoo it away', x: STAGE_W - 186, y: BAR_TOP + 10, w: 160, h: 38 },
  ];
}

export function buttonAt(px, py) {
  for (const b of choiceButtons()) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b.id;
  }
  return null;
}

function fitLines(ctx, text, maxW) {
  const words = (text || '').split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = t;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

function paintBar(ctx, s) {
  ctx.fillStyle = PAL.barBg;
  ctx.fillRect(0, BAR_TOP, STAGE_W, BAR_TALL);
  // a double hairline, not one flat rule, with a small gold diamond
  // at each end — the bar reads as a bound page, not a plain strip
  ctx.strokeStyle = PAL.barLine;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, BAR_TOP);
  ctx.lineTo(STAGE_W, BAR_TOP);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216,180,90,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, BAR_TOP + 3);
  ctx.lineTo(STAGE_W, BAR_TOP + 3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,200,96,0.8)';
  for (const dx of [14, STAGE_W - 14]) {
    ctx.beginPath();
    ctx.moveTo(dx, BAR_TOP + 8);
    ctx.lineTo(dx + 4, BAR_TOP + 12);
    ctx.lineTo(dx, BAR_TOP + 16);
    ctx.lineTo(dx - 4, BAR_TOP + 12);
    ctx.closePath();
    ctx.fill();
  }
  const voiceColor = s.speaker === 'gull' ? '#a8d8c8' : '#ffe9b0';
  const who = s.speaker === 'gull' ? 'Gull:' : s.speaker === 'keeper' ? 'Keeper:' : '';
  const maxW = s.choosing ? STAGE_W - 480 : STAGE_W - 140;
  const lines = fitLines(ctx, s.line, maxW);
  ctx.textAlign = 'left';
  if (lines.length > 1) {
    ctx.fillStyle = voiceColor;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(who, 24, BAR_TOP + 24);
    ctx.fillStyle = PAL.creamText;
    ctx.font = '17px Georgia, serif';
    ctx.fillText(lines[0], 100, BAR_TOP + 24);
    ctx.fillText(lines[1], 100, BAR_TOP + 46);
  } else {
    ctx.fillStyle = voiceColor;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(who, 24, BAR_TOP + 38);
    ctx.fillStyle = PAL.creamText;
    ctx.font = '17px Georgia, serif';
    ctx.fillText(lines[0] || '', 100, BAR_TOP + 38);
  }
}

function paintChoices(ctx, s) {
  if (!s.choosing) return;
  for (const b of choiceButtons()) {
    ctx.fillStyle = PAL.slotBg;
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe9a0';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 24);
  }
}

function paintBubble(ctx, s) {
  if (s.speaker !== 'gull' || !s.line) return;
  const p = perchOf(s);
  ctx.font = '15px Georgia, serif';
  const blines = fitLines(ctx, s.line, 330);
  const bw = Math.min(360, Math.max(...blines.map((l) => ctx.measureText(l).width)) + 28);
  const bh = blines.length > 1 ? 62 : 40;
  const bx = Math.max(12, Math.min(STAGE_W - bw - 12, p.x - bw / 2));
  const by = p.y - 30 - bh;
  ctx.fillStyle = PAL.paper;
  ctx.strokeStyle = PAL.paperLine;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();
  // a fine inner border, so the bubble reads as a piece of paper
  ctx.strokeStyle = 'rgba(168,135,60,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx + 3.5, by + 3.5, bw - 7, bh - 7, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(p.x - 8, by + bh);
  ctx.lineTo(p.x + 8, by + bh);
  ctx.lineTo(p.x, by + bh + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'center';
  ctx.fillText(blines[0] || '', bx + bw / 2, by + 25);
  if (blines[1]) ctx.fillText(blines[1], bx + bw / 2, by + 47);
}

export function renderDialogue(ctx, s) {
  ctx.save();
  paintBar(ctx, s);
  paintChoices(ctx, s);
  paintBubble(ctx, s);
  ctx.restore();
}
