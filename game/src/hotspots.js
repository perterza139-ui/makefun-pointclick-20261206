// hotspots.js — the four things in the scene you can click. Each one has
// a screen box, a label for the hover tooltip, and the ground x the
// keeper walks to before the action runs. The gull's perch moves when it
// has been shooed: up onto the lighthouse gallery, out of easy reach,
// still watching. The coat pocket rides on the keeper himself, so its
// box follows him wherever he stands.
export function perchOf(s) {
  if (s.gullShooed && !s.gullFed) return { x: 862, y: 196 };
  return { x: 478, y: 352 };
}

export const SPOTS = [
  {
    id: 'lamp',
    label: 'The brass lamp housing',
    walkTo: 868,
    box: () => ({ x: 856, y: 62, w: 110, h: 112 }),
  },
  {
    id: 'chest',
    label: 'The old sea-chest',
    walkTo: 210,
    box: () => ({ x: 108, y: 428, w: 172, h: 100 }),
  },
  {
    id: 'gull',
    label: 'The gull on the railing',
    walkTo: 462,
    box: (s) => {
      const p = perchOf(s);
      return { x: p.x - 38, y: p.y - 28, w: 84, h: 56 };
    },
  },
  {
    id: 'pocket',
    label: "The keeper's coat pocket",
    walkTo: null, // the pocket is on the keeper: he is already there
    box: (s) => ({ x: s.keeperX - 20, y: 468, w: 40, h: 44 }),
  },
];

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
  for (const spot of SPOTS) {
    if (spot.id === 'pocket') continue;
    if (inside(spot.box(s), px, py)) {
      return { ...spot, walkTo: spot.walkTo === null ? s.keeperX : spot.walkTo };
    }
  }
  return null;
}
