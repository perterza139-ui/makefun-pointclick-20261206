// main.js — boots the game, runs the loop, routes clicks.
// The canvas is a fixed 1280x720 stage scaled by CSS to fit the window.
// ?shot=start | play | end sets a deterministic state for screenshots;
// with no query the game opens on its title screen and is fully playable.
//
// Clicks flow through one dispatcher: title/end screens restart, the
// gull's choice buttons answer first, then the inventory, then the
// hotspots (the keeper walks over before the action runs).
import {
  createGameState,
  freshGame,
  say,
  offerCrumb,
  driveGullOff,
  arrive,
} from './puzzle.js';
import { renderScene, renderHoverFrame, STAGE_W, STAGE_H } from './scene.js';
import { renderKeeper, stepKeeper } from './keeper.js';
import { preloadBackdrops } from './backdrops.js';
import { spotAt } from './hotspots.js';
import { renderPack, itemAt } from './inventory.js';
import { renderDialogue, buttonAt } from './dialogue.js';
import { sound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = STAGE_W;
canvas.height = STAGE_H;

const s = createGameState();
let hoverId = null;
let hoverLabel = '';
let pointerX = 0;
let pointerY = 0;

// Deterministic states for screenshots, keyed by the ?shot= query.
const SHOT_STATES = {
  start(g) {
    g.screen = 'title';
  },
  play(g) {
    // mid-game: the gull has been fed and has told you about the oil.
    // The keeper stands on the shore, the gull's line and the two
    // inventory objects are all on screen.
    g.gullFed = true;
    g.knowsOil = true;
    g.keeperX = 320;
    g.facing = 1;
    say(g, 'gull', "The oil's in the old sea-chest, keeper. Your brass key opens her. Mind the dark.");
  },
  end(g) {
    // the lamp is lit and dawn is breaking.
    g.gullFed = true;
    g.knowsOil = true;
    g.trunkOpen = true;
    g.lampOiled = true;
    g.hasWindingKey = true;
    g.clockworkWound = true;
    g.lampLit = true;
    g.finished = true;
    g.dawn = 1;
    g.screen = 'end';
    g.keeperX = 700;
    say(g, 'keeper', 'Dawn breaks over the rosy sea. The light is home.');
  },
  inside(g) {
    // inside the tower: the clockwork is wound, the gull watches from
    // the window, the winding key is in hand. The room reads at a glance.
    g.gullFed = true;
    g.knowsOil = true;
    g.trunkOpen = true;
    g.room = 'inside';
    g.enteredInterior = true;
    g.hasWindingKey = true;
    g.clockworkWound = true;
    g.held = 'windingKey';
    g.keeperX = 780;
    say(g, 'gull', 'The gears are turning! I can hear them from here.');
  },
};

function applyShotParam() {
  const q = new URLSearchParams(location.search).get('shot');
  const setup = SHOT_STATES[q];
  if (!setup) {
    s.screen = 'title';
    return;
  }
  if (q !== 'start') freshGame(s);
  setup(s);
}

function toStage(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * STAGE_W,
    y: ((e.clientY - r.top) / r.height) * STAGE_H,
  };
}

function text(ctx, str, x, y, font, fill, align) {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align || 'left';
  ctx.fillText(str, x, y);
}

canvas.addEventListener('mousemove', (e) => {
  const p = toStage(e);
  pointerX = p.x;
  pointerY = p.y;
  if (s.screen !== 'play') {
    hoverId = null;
    hoverLabel = '';
    canvas.style.cursor = 'pointer';
    return;
  }
  const hit = spotAt(s, p.x, p.y);
  hoverId = hit ? hit.id : null;
  hoverLabel = hit ? hit.label : '';
  canvas.style.cursor = hit ? 'pointer' : 'default';
});

function answerGull(p) {
  const c = buttonAt(p.x, p.y);
  if (c === 'feed') offerCrumb(s);
  else if (c === 'shoo') driveGullOff(s);
  return c !== null;
}

function pickInventory(p) {
  const item = itemAt(s, p.x, p.y);
  if (!item) return false;
  s.held = s.held === item ? null : item;
  const heldLine = {
    key: 'The brass key, warm from my pocket. It fits the old sea-chest.',
    fireflies: 'The fireflies stir in their jar, gold as embers. A living flame.',
    windingKey: 'The brass winding key. The clockwork below takes this one.',
  }[s.held];
  say(s, 'keeper', heldLine || 'Hands empty. Best to look with my eyes first.');
  return true;
}

function walkToHotspot(p) {
  const hit = spotAt(s, p.x, p.y);
  if (!hit) return;
  s.queued = hit.id;
  s.keeperTarget = hit.walkTo;
  s.choosing = false;
}

canvas.addEventListener('click', (e) => {
  sound.startAmbience();
  sound.click();
  const p = toStage(e);
  if (s.screen !== 'play') {
    freshGame(s);
    return;
  }
  if (s.choosing && answerGull(p)) return;
  if (pickInventory(p)) return;
  walkToHotspot(p);
});

let last = performance.now();
function tick(now) {
  const dt = Math.min(50, now - last) / 1000;
  last = now;
  s.clock += dt;
  if (s.screen === 'play') {
    stepKeeper(s, dt);
    if (s.keeperTarget === null && s.queued) arrive(s);
    if (s.finished && s.dawn < 1) {
      s.dawn = Math.min(1, s.dawn + dt * 0.25);
      if (s.dawn >= 1) s.screen = 'end';
    }
  }
  draw();
  requestAnimationFrame(tick);
}

function draw() {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  if (s.screen === 'title') {
    renderScene(ctx, { ...s, dawn: 0 });
    paintTitle(ctx);
    return;
  }
  renderScene(ctx, s);
  renderHoverFrame(ctx, s, s.screen === 'play' ? hoverId : null);
  renderKeeper(ctx, s);
  renderDialogue(ctx, s);
  renderPack(ctx, s);
  if (hoverId && s.screen === 'play') paintTooltip(ctx);
  if (s.screen === 'end') paintEnding(ctx);
}

function paintTooltip(ctx) {
  ctx.save();
  ctx.font = '15px Georgia, serif';
  const tw = ctx.measureText(hoverLabel).width;
  const bx = Math.max(8, Math.min(STAGE_W - tw - 28, pointerX + 14));
  const by = Math.max(8, pointerY - 30);
  ctx.fillStyle = 'rgba(26,14,6,0.9)';
  ctx.beginPath();
  ctx.roundRect(bx, by, tw + 20, 26, 6);
  ctx.fill();
  text(ctx, hoverLabel, bx + 10, by + 18, '15px Georgia, serif', '#ffe9a0');
  ctx.restore();
}

function paintTitle(ctx) {
  ctx.save();
  // the bottom band is dead space on the title screen (the dialogue
  // and inventory strips are not painted here), so fill it warm
  ctx.fillStyle = '#1c120a';
  ctx.fillRect(0, 560, STAGE_W, STAGE_H - 560);
  ctx.fillStyle = 'rgba(20,10,6,0.45)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // a thin double gold frame around the title, with a small diamond
  // at each corner — the title reads as a frontispiece, not bare text
  const cx = STAGE_W / 2;
  ctx.strokeStyle = 'rgba(232,200,96,0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(90, 120, STAGE_W - 180, 350);
  ctx.strokeStyle = 'rgba(232,200,96,0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(96, 126, STAGE_W - 192, 338);
  ctx.fillStyle = 'rgba(232,200,96,0.85)';
  for (const [dx, dy] of [[90, 120], [STAGE_W - 90, 120], [90, 470], [STAGE_W - 90, 470]]) {
    ctx.beginPath();
    ctx.moveTo(dx, dy - 5);
    ctx.lineTo(dx + 5, dy);
    ctx.lineTo(dx, dy + 5);
    ctx.lineTo(dx - 5, dy);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, "The Lighthouse Keeper's", cx, 190, '64px Georgia, serif', '#f2e6c8', 'center');
  text(ctx, 'Last Night', cx, 270, '64px Georgia, serif', '#f2e6c8', 'center');
  text(ctx, 'A point-and-click tale in one stormy night', cx, 312, 'italic 22px Georgia, serif', '#d8b48f', 'center');
  const pulse = 0.65 + 0.35 * Math.sin(s.clock * 2.2);
  ctx.globalAlpha = pulse;
  text(ctx, '— Click to begin —', cx, 382, '20px Georgia, serif', '#ffe9a0', 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'Click the lamp, the chest, the gull — and the tower door. Mind what the gull remembers.', cx, 432, '15px Georgia, serif', '#b09a80', 'center');
  ctx.restore();
}

function paintEnding(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(40,18,8,0.35)';
  ctx.fillRect(0, 0, STAGE_W, 300);
  text(ctx, 'Dawn breaks over the rosy sea.', 60, 140, '50px Georgia, serif', '#fff2cf');
  // a thin gold rule under the title line, with a small diamond
  ctx.strokeStyle = 'rgba(232,200,96,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, 162);
  ctx.lineTo(560, 162);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,200,96,0.85)';
  ctx.beginPath();
  ctx.moveTo(310, 157);
  ctx.lineTo(315, 162);
  ctx.lineTo(310, 167);
  ctx.lineTo(305, 162);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'The light is home. The keeper did it — with a gull, a key, a jar of fireflies, and gears that turn again.', 60, 192, 'italic 23px Georgia, serif', '#ffe9a0');
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(s.clock * 2.2);
  text(ctx, '— Click to play again —', 60, 252, '19px Georgia, serif', '#ffe9a0');
  ctx.restore();
}

applyShotParam();
// a handle for automated playthrough tests; harmless in play.
window.__keeperState = s;
// the painted backdrops are local files, but the game must never
// paint a blank scene while they load: wait for all three before
// the first frame.
preloadBackdrops().then(() => {
  requestAnimationFrame(tick);
}).catch((err) => {
  console.error(err);
  requestAnimationFrame(tick);
});
