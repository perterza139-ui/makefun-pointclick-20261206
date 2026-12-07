// backdrops.js — the game's painted backgrounds: three watercolour
// scenes, generated for this game and stored as files under game/.
// They replace the old canvas-drawn sky, sea, lighthouse, chest,
// railing, walls, gears and stairs — the code-drawn art looked stiff
// and formulaic, and a real painting is what the eye reads first.
//
// The images are 2048x1152 (16:9, the same shape as the 1280x720
// stage). They are drawn at (0, -30): shifted up 30px so the
// sea-chest's lock and the tower door's base sit above the dialogue
// bar, instead of hiding behind it. The top 30px of sky is cropped,
// which costs nothing.
//
// Loading: the three images are preloaded with new Image() from
// relative paths under game/assets/ — local files on the same static
// server, never a network request. The game waits for all three
// before its first frame, so no scene ever paints blank.
import { STAGE_W, STAGE_H } from './palette.js';

const SOURCES = {
  outdoor: './assets/bg-outdoor.jpg',
  interior: './assets/bg-interior.jpg',
  dawn: './assets/bg-dawn.jpg',
};

// The vertical shift (see the header): the picture is drawn 30px
// higher than the stage, so the bottom of the scene clears the UI.
export const BG_Y = -30;

const images = {};
let readyPromise = null;

export function preloadBackdrops() {
  if (readyPromise) return readyPromise;
  readyPromise = Promise.all(
    Object.entries(SOURCES).map(([name, src]) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { images[name] = img; resolve(); };
      img.onerror = () => reject(new Error('backdrop failed to load: ' + src));
      img.src = src;
    })),
  );
  return readyPromise;
}

export function backdropReady(name) {
  return !!images[name];
}

// Draw one backdrop, filling the stage. `alpha` lets the dawn image
// crossfade over the night one as dawn breaks.
export function drawBackdrop(ctx, name, alpha = 1) {
  const img = images[name];
  if (!img) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, 0, BG_Y, STAGE_W, STAGE_H);
  ctx.restore();
}
