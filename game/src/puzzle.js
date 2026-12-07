// puzzle.js — the story state and the rules of the lighthouse.
// The chain: meet the gull (feed it a crumb, or shoo it — it remembers)
// -> it tells you the oil hides in the sea-chest -> unlock the chest
// with the brass key -> take the oil -> find the flint striker in the
// coat pocket -> oil the lamp -> light it with the fireflies -> dawn.
// Every function takes the state first, so the state is one plain object
// the scene, the keeper and the dialogue all read.
import { sound } from './audio.js';

export function createGameState() {
  return {
    screen: 'title', // 'title' | 'play' | 'end'
    keeperX: 220,
    keeperTarget: null,
    facing: 1,
    queued: null, // 'gull' | 'chest' | 'lamp' | 'pocket' — runs on arrival
    gullFed: false,
    gullShooed: false,
    knowsOil: false,
    trunkOpen: false,
    hasOil: false,
    hasFlint: false,
    lampOiled: false,
    lampLit: false,
    finished: false,
    dawn: 0, // 0 = night, 1 = full dawn
    held: null, // 'key' | 'fireflies' — the inventory item in hand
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
      say(s, 'gull', "The oil's in the chest, keeper — I already told you. Your brass key. Go on.");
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
  }
}
