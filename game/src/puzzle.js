// puzzle.js — the story state and the rules of the lighthouse.
// The chain: meet the gull (feed it a crumb, or shoo it — it remembers)
// -> it tells you the oil hides in the sea-chest -> unlock the chest
// with the brass key -> take the oil -> find the flint striker in the
// coat pocket -> oil the lamp. Then the tower itself: step through the
// lighthouse door, take the brass winding key from its peg, wind the
// clockwork until the gears turn, and come back out. Only then, with
// the fireflies in hand and a spark from the flint, does the lamp
// catch — and dawn breaks.
// Every function takes the state first, so the state is one plain object
// the scene, the keeper and the dialogue all read.
import { sound } from './audio.js';

export function createGameState() {
  return {
    screen: 'title', // 'title' | 'play' | 'end'
    room: 'outside', // 'outside' | 'inside' — the cliff top or the tower room
    keeperX: 220,
    keeperTarget: null,
    facing: 1,
    queued: null, // 'gull' | 'chest' | 'lamp' | 'pocket' | 'door' | 'exit' | 'windingKey' | 'clockwork' | 'window' — runs on arrival
    gullFed: false,
    gullShooed: false,
    knowsOil: false,
    trunkOpen: false,
    hasOil: false,
    hasFlint: false,
    hasKey: true, // the keeper starts the night with his brass key
    hasFireflies: true, // and the jar of fireflies
    enteredInterior: false,
    hasWindingKey: false,
    clockworkWound: false,
    lampOiled: false,
    lampLit: false,
    finished: false,
    dawn: 0, // 0 = night, 1 = full dawn
    held: null, // 'key' | 'fireflies' | 'windingKey' — the inventory item in hand
    line: '',
    speaker: '',
    choosing: false, // the gull's feed-or-shoo buttons are showing
    clock: 0,
  };
}

// Start a fresh night: back to the cliff top, lamp dark, dawn coming.
export function freshGame(s) {
  const again = createGameState();
  for (const key of Object.keys(again)) s[key] = again[key];
  s.screen = 'play';
  s.line = "The lamp's gone out, and dawn is coming. I need oil — and that gull has been watching the old sea-chest all night.";
  s.speaker = 'keeper';
}

export function say(s, speaker, text) {
  s.speaker = speaker;
  s.line = text;
  s.choosing = false;
}

// The gull's two answers. It remembers how you treated it.
export function offerCrumb(s) {
  s.choosing = false;
  if (s.gullShooed && !s.gullFed) {
    say(s, 'gull', "You shooed me once, keeper. ... A crumb is a crumb. The oil's in the old sea-chest — your brass key opens her.");
  } else {
    say(s, 'gull', "A crumb! You're alright, keeper. The oil's in the old sea-chest — your brass key opens her. Mind the dark.");
  }
  s.gullFed = true;
  s.knowsOil = true;
  sound.gullCry();
}

export function driveGullOff(s) {
  s.choosing = false;
  s.gullShooed = true;
  s.knowsOil = true;
  say(s, 'gull', "Squawk! Rude. The oil's in the old sea-chest. Your brass key opens it. Now leave me be.");
  sound.gullCry();
}

function openTrunk(s) {
  if (s.trunkOpen) {
    say(s, 'keeper', 'Empty now, save for salt and old rope. The oil is already in my flask.');
    return;
  }
  if (!s.knowsOil) {
    say(s, 'keeper', "Locked tight. Why would I open it? I need oil first — and I've no idea where it is. That gull, though... it's been staring at this chest all night.");
    return;
  }
  if (s.held !== 'key') {
    say(s, 'keeper', 'Locked. The brass key should fit — if I take it in hand first.');
    return;
  }
  s.trunkOpen = true;
  s.hasOil = true;
  s.held = null;
  say(s, 'gull', "You found the oil. Don't spill it on my feathers.");
  sound.unlock();
}

function searchPocket(s) {
  if (s.hasFlint) {
    say(s, 'keeper', 'I already have the flint striker.');
    return;
  }
  s.hasFlint = true;
  say(s, 'keeper', 'A flint striker in my coat pocket. That should give the fireflies a spark.');
}

// Step through the tower door, into the lamplight of the stair room.
function enterTower(s) {
  s.room = 'inside';
  if (!s.enteredInterior) {
    s.enteredInterior = true;
    say(s, 'gull', 'So the keeper finally comes inside. The gears stopped years ago — wind them, if you can.');
  } else {
    say(s, 'keeper', 'The stair, the gears, the rain on the glass. Home, of a sort.');
  }
  sound.door();
}

function exitTower(s) {
  s.room = 'outside';
  say(s, 'keeper', 'Back out into the storm. The lamp is waiting.');
  sound.door();
}

function takeWindingKey(s) {
  if (s.hasWindingKey) {
    say(s, 'keeper', 'The peg is empty now. The winding key is in my pocket.');
    return;
  }
  s.hasWindingKey = true;
  say(s, 'keeper', 'A brass winding key, hanging on its peg. The clockwork below must take it.');
  sound.unlock();
}

// Wind the clockwork until the gears turn again.
function windClockwork(s) {
  if (s.clockworkWound) {
    say(s, 'keeper', 'The gears are already turning, steady as a heartbeat.');
    return;
  }
  if (s.held !== 'windingKey') {
    say(s, 'keeper', 'The clockwork is still. It needs the winding key — take it in hand first.');
    return;
  }
  s.clockworkWound = true;
  s.held = null;
  say(s, 'gull', 'I heard the gears wake. About time, keeper.');
  sound.gears();
}

// The gull at the tower window, watching from the rain.
function windowGull(s) {
  if (!s.gullFed && s.gullShooed) {
    say(s, 'gull', 'Still not talking to you, keeper. ... The gears, though. They stopped.');
  } else if (s.clockworkWound) {
    say(s, 'gull', 'The gears are turning! I can hear them from here.');
  } else {
    say(s, 'gull', 'Wind the clockwork, keeper. The lamp can’t turn without it.');
  }
}

function workLamp(s) {
  if (s.lampLit) {
    say(s, 'keeper', 'She burns bright. Dawn can come now.');
    return;
  }
  if (!s.lampOiled) {
    if (!s.hasOil) {
      say(s, 'gull', 'Dark lamp, dark sea. Oil first.');
      return;
    }
    s.lampOiled = true;
    s.hasOil = false;
    say(s, 'gull', 'Oil in. Now a spark, keeper.');
    sound.pour();
    return;
  }
  if (s.held !== 'fireflies') {
    say(s, 'keeper', 'The wick is oiled and waiting. It needs a living flame — the fireflies in my jar, perhaps. Take them in hand first.');
    return;
  }
  if (!s.hasFlint) {
    say(s, 'keeper', 'I need a spark first');
    return;
  }
  if (!s.clockworkWound) {
    say(s, 'gull', 'The gears are asleep. Wind the clockwork first.');
    return;
  }
  s.lampLit = true;
  s.finished = true;
  s.held = null;
  say(s, 'keeper', 'The fireflies rise, and the lamp catches — gold, then white, then a beam across the whole grey sea.');
  sound.chime();
}

// Run the queued hotspot action once the keeper has walked up to it.
export function arrive(s) {
  const job = s.queued;
  s.queued = null;
  if (job === 'gull') {
    if (s.gullFed) {
      if (s.trunkOpen && !s.enteredInterior) {
        say(s, 'gull', "There's a door in the tower, keeper. The gears inside have stopped.");
      } else {
        say(s, 'gull', "The oil's in the chest, keeper — I already told you. Your brass key. Go on.");
      }
    } else {
      say(s, 'gull', 'The gull eyes you, head cocked. It looks hungry — or suspicious. It remembers everything.');
      s.choosing = true;
    }
  } else if (job === 'chest') {
    openTrunk(s);
  } else if (job === 'pocket') {
    searchPocket(s);
  } else if (job === 'lamp') {
    workLamp(s);
  } else if (job === 'door') {
    enterTower(s);
  } else if (job === 'exit') {
    exitTower(s);
  } else if (job === 'windingKey') {
    takeWindingKey(s);
  } else if (job === 'clockwork') {
    windClockwork(s);
  } else if (job === 'window') {
    windowGull(s);
  }
}
