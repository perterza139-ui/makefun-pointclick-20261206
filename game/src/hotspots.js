// hotspots.js — the things in each room you can click. Each one has
// a room ('outside', 'inside' or 'both'), a screen box, a label for
// the hover tooltip, and the ground x the keeper walks to before the
// action runs. The gull's perch moves when it has been shooed: up onto
// the lighthouse gallery, out of easy reach, still watching — and when
// you step inside, it follows you to the tower window. The coat pocket
// rides on the keeper himself, so its box follows him wherever he stands.
export function perchOf(s) {
  if (s.room === 'inside') return { x: 200, y: 296 };
  if (s.gullShooed && !s.gullFed) return { x: 862, y: 196 };
  return { x: 478, y: 352 };
}

export const SPOTS = [
  {
    id: 'lamp',
    room: 'outside',
    label: 'The brass lamp housing',
    walkTo: 868,
    box: () => ({ x: 856, y: 62, w: 110, h: 112 }),
  },
  {
    id: 'chest',
    room: 'outside',
    label: 'The old sea-chest',
    walkTo: 210,
    box: () => ({ x: 108, y: 428, w: 172, h: 100 }),
  },
  {
    id: 'gull',
    room: 'outside',
    label: 'The gull on the railing',
    walkTo: 462,
    box: (s) => {
      const p = perchOf(s);
      return { x: p.x - 38, y: p.y - 28, w: 84, h: 56 };
    },
  },
  {
    id: 'door',
    room: 'outside',
    label: 'The lighthouse door',
    walkTo: 868,
    box: () => ({ x: 876, y: 428, w: 58, h: 74 }),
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
    walkTo: 240,
    box: () => ({ x: 118, y: 128, w: 168, h: 180 }),
  },
  {
    id: 'windingKey',
    room: 'inside',
    label: 'The brass winding key',
    walkTo: 520,
    box: () => ({ x: 496, y: 246, w: 64, h: 64 }),
  },
  {
    id: 'clockwork',
    room: 'inside',
    label: 'The clockwork gears',
    walkTo: 820,
    box: () => ({ x: 640, y: 300, w: 300, h: 200 }),
  },
  {
    id: 'exit',
    room: 'inside',
    label: 'The door, back out to the storm',
    walkTo: 150,
    box: () => ({ x: 56, y: 372, w: 96, h: 148 }),
  },
];

// The spots of the room the keeper is standing in.
export function spotsFor(s) {
  return SPOTS.filter((spot) => spot.room === s.room || spot.room === 'both');
}

function inside(r, px, py) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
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
      return { ...spot, walkTo: spot.walkTo === null ? s.keeperX : spot.walkTo };
    }
  }
  return null;
}
