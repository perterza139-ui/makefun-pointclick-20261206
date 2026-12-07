// audio.js — every sound is synthesized with the Web Audio API. No
// audio files, no network. The context is created lazily on the first
// user gesture (browsers block audio before that) and every call is safe
// to make even when audio is unavailable.
//
// One small synth kit underlies everything: `voice` plays a shaped
// oscillator tone, `hiss` plays filtered noise, and each named sound is
// just a short recipe over the two.
let ac = null;
let masterBus = null;
let bedOn = false;

function audioCtx() {
  try {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      masterBus = ac.createGain();
      masterBus.gain.value = 0.5;
      masterBus.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  } catch {
    return null;
  }
}

function noiseBuf(seconds) {
  const c = audioCtx();
  if (!c) return null;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

// Play an oscillator tone: `shape` is { type, from, to, dur, vol, at }.
// `from`/`to` are the start/end frequencies (equal for a steady tone);
// `at` delays the note in seconds.
function voice(shape) {
  const c = audioCtx();
  if (!c) return;
  const t = c.currentTime + (shape.at || 0);
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = shape.type || 'sine';
  osc.frequency.setValueAtTime(shape.from, t);
  if (shape.to !== undefined && shape.to !== shape.from) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, shape.to), t + shape.dur);
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(shape.vol || 0.12, t + 0.02);
  g.gain.setTargetAtTime(0, t + shape.dur * 0.6, shape.dur * 0.12);
  osc.connect(g).connect(masterBus);
  osc.start(t);
  osc.stop(t + shape.dur + 0.3);
}

// Play filtered noise: `shape` is { dur, filter, kind, q, vol, at }.
function hiss(shape) {
  const c = audioCtx();
  if (!c) return;
  const buf = noiseBuf(shape.dur);
  if (!buf) return;
  const t = c.currentTime + (shape.at || 0);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = shape.kind || 'lowpass';
  f.frequency.value = shape.filter || 1000;
  f.Q.value = shape.q || 0.5;
  const g = c.createGain();
  g.gain.setValueAtTime(shape.vol || 0.05, t);
  g.gain.setTargetAtTime(0, t + shape.dur * 0.6, shape.dur * 0.12);
  src.connect(f).connect(g).connect(masterBus);
  src.start(t);
}

function loopedHiss(filter, q, vol) {
  const c = audioCtx();
  if (!c) return;
  const buf = noiseBuf(2);
  if (!buf) return;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = filter;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(masterBus);
  src.start();
}

export const sound = {
  // Start the low wind + rain bed. Called once, on the first click.
  startAmbience() {
    if (bedOn || !audioCtx()) return;
    bedOn = true;
    try {
      loopedHiss(320, 0.6, 0.05); // wind
      loopedHiss(2400, 0.4, 0.012); // rain hiss
    } catch {
      // ambience is decoration; the game plays fine without it
    }
  },
  click() { voice({ from: 660, dur: 0.07, type: 'triangle', vol: 0.08 }); },
  step() { voice({ from: 140, dur: 0.05, vol: 0.03 }); },
  gullCry() {
    // a two-note gull cry: up, then down
    voice({ from: 900, to: 1400, dur: 0.12, type: 'sawtooth', vol: 0.06 });
    voice({ from: 1400, to: 700, dur: 0.18, type: 'sawtooth', vol: 0.06, at: 0.12 });
  },
  unlock() {
    voice({ from: 180, dur: 0.12, type: 'square', vol: 0.07 });
    voice({ from: 120, dur: 0.18, type: 'square', vol: 0.07, at: 0.09 });
  },
  pour() {
    hiss({ dur: 0.5, filter: 900, kind: 'bandpass', vol: 0.05 });
  },
  chime() {
    // the lamp catching: a rising little arpeggio
    [523, 659, 784, 1047].forEach((f, i) =>
      voice({ from: f, dur: 0.5, vol: 0.1, at: i * 0.12 }));
  },
  door() {
    // a heavy wooden door on old hinges: low creak, then a soft thud
    voice({ from: 90, to: 60, dur: 0.35, type: 'sawtooth', vol: 0.05 });
    voice({ from: 70, dur: 0.1, vol: 0.08, at: 0.32 });
  },
  gears() {
    // the clockwork waking: a ratchet of clicks, then a low turning hum
    for (let i = 0; i < 6; i++) {
      voice({ from: 300 + i * 40, dur: 0.05, type: 'square', vol: 0.05, at: i * 0.07 });
    }
    voice({ from: 120, to: 180, dur: 0.9, type: 'triangle', vol: 0.06, at: 0.45 });
  },
};
