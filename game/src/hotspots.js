// hotspots.js — the things in each room you can click. Each one has
// a room ('outside', 'inside' or 'both'), a screen box, a label for
// the hover tooltip, and the ground x the keeper walks to before the
// action runs. The boxes sit on the painted backgrounds, measured
// from the pictures themselves (the images are drawn 30px up, see
// backdrops.js, so every y below is already shifted). The gull's
// perch moves when it has been shooed: up onto the lighthouse
// gallery, out of easy reach, still watching — and when you step
// inside, it follows you to the tower window. The coat pocket rides
// on the keeper himself, so its box follows him wherever he stands.
export function perchOf(s) {
  if (s.room === 'inside') return { x: 360, y: 285 };
  if (s.gullShooed && !s.gullFed) return { x: 1059, y: 158 };
  // the high left end of the railing: up here the gull sits well
  // above the keeper's head instead of perching on his hat
  return { x: 150, y: 418 };
}

export const SPOTS = [
  {
    id: 'lamp',
    room: 'outside',
    label: 'The brass lamp housing',
    walkTo: 960,
    box: () => ({ x: 1000, y: 30, w: 120, h: 110 }),
  },
  {
    id: 'chest',
    room: 'outside',
    label: 'The old sea-chest',
    walkTo: 200,
    box: () => ({ x: 100, y: 485, w: 210, h: 110 }),
  },
  {
    id: 'gull',
    room: 'outside',
    label: 'The gull on the railing',
    // the keeper walks to stand under wherever the gull is perched
    walkTo: (s) => perchOf(s).x,
    box: (s) => {
      const p = perchOf(s);
      return { x: p.x - 38, y: p.y - 28, w: 84, h: 56 };
    },
  },
  {
    id: 'door',
    room: 'outside',
    label: 'The lighthouse door',
    walkTo: 960,
    box: () => ({ x: 1005, y: 375, w: 95, h: 135 }),
  },
  {
    id: 'pocket',
    room: 'both',
    label: "The keeper's coat pocket",
    walkTo: null, // the pocket is on the keeper: he is already there
    box: (s) => ({ x: s.keeperX - 20, y: 468, w: 40, h: 44 }),
  },
  {
    id: 'window',
    room: 'inside',
    label: 'The gull at the window',
    walkTo: 300,
    box: () => ({ x: 280, y: 90, w: 170, h: 210 }),
  },
  {
    id: 'windingKey',
    room: 'inside',
    label: 'The brass winding key',
    walkTo: 440,
    box: () => ({ x: 412, y: 332, w: 64, h: 64 }),
  },
  {
    id: 'clockwork',
    room: 'inside',
    label: 'The clockwork gears',
    walkTo: 650,
    box: () => ({ x: 480, y: 120, w: 350, h: 300 }),
  },
  {
    id: 'exit',
    room: 'inside',
    label: 'The door, back out to the storm',
    walkTo: 150,
    box: () => ({ x: 64, y: 100, w: 150, h: 460 }),
  },
];

// The spots of the room the keeper is standing in.
export function spotsFor(s) {
  return SPOTS.filter((spot) => spot.room === s.room || spot.room === 'both');
}

function inside(r, px, py) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function walkTarget(spot, s) {
  if (spot.walkTo === null) return s.keeperX;
  if (typeof spot.walkTo === 'function') return spot.walkTo(s);
  return spot.walkTo;
}

export function spotAt(s, px, py) {
  // The pocket rides on the keeper's coat, and the coat can stand inside
  // the sea-chest's box — so the pocket is tested first: clicking the
  // keeper himself always checks his pocket, clicking the chest beside
  // him opens the chest.
  const pocket = SPOTS.find((spot) => spot.id === 'pocket');
  if (inside(pocket.box(s), px, py)) {
    return { ...pocket, walkTo: s.keeperX };
  }
  for (const spot of spotsFor(s)) {
    if (spot.id === 'pocket') continue;
    if (inside(spot.box(s), px, py)) {
      return { ...spot, walkTo: walkTarget(spot, s) };
    }
  }
  return null;
}
