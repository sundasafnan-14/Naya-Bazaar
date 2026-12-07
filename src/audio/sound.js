/**
 * Procedural sound engine (WebAudio) — no audio files required, so the project
 * has zero binary assets. Swap any of these for sampled audio later by
 * replacing the body of the matching function.
 */
import { useSettings } from '../store/useStore';

let ctx = null;
let master = null;
let sfxBus = null;
let ambienceNodes = null;
let ambTimer = null;
let noiseBuf = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  sfxBus = ctx.createGain();
  sfxBus.connect(comp); comp.connect(master); master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
  applySettings();
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
  startAmbience();
}

export function applySettings() {
  if (!ctx) return;
  const { muted, volume, ambience } = useSettings.getState();
  master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.05);
  if (ambienceNodes) ambienceNodes.gain.gain.setTargetAtTime(ambience && !muted ? 0.05 : 0, ctx.currentTime, 0.4);
}
useSettings.subscribe(applySettings);

function tone({ f = 440, f2, dur = 0.15, type = 'sine', vol = 0.2, delay = 0, attack = 0.005 }) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
}

function noise({ dur = 0.2, type = 'bandpass', f = 800, f2, q = 1, vol = 0.2, delay = 0, attack = 0.01 }) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}

export const sfx = {
  doorOpen() {
    tone({ f: 880, dur: 0.5, vol: 0.09 }); tone({ f: 660, dur: 0.7, vol: 0.09, delay: 0.14 });
    noise({ dur: 1.0, f: 400, f2: 1800, q: 1.2, vol: 0.22, attack: 0.12 });
    noise({ dur: 0.9, type: 'lowpass', f: 180, vol: 0.35, delay: 0.05 });
  },
  doorClose() {
    noise({ dur: 0.9, f: 1700, f2: 380, q: 1.2, vol: 0.18, attack: 0.1 });
    noise({ dur: 0.35, type: 'lowpass', f: 160, vol: 0.4, delay: 0.7 });
  },
  step(indoor) {
    noise({ dur: 0.09, type: 'bandpass', f: indoor ? 900 + Math.random() * 300 : 300 + Math.random() * 150, q: 0.8, vol: indoor ? 0.07 : 0.1, attack: 0.004 });
    tone({ f: indoor ? 120 : 90, f2: 60, dur: 0.07, vol: 0.05, type: 'sine' });
  },
  hover() { tone({ f: 740, f2: 900, dur: 0.07, vol: 0.05, type: 'triangle' }); },
  select() { tone({ f: 520, f2: 780, dur: 0.12, vol: 0.12, type: 'triangle' }); tone({ f: 1040, dur: 0.14, vol: 0.06, delay: 0.06 }); },
  close() { tone({ f: 600, f2: 380, dur: 0.12, vol: 0.09, type: 'triangle' }); },
  click() { tone({ f: 900, dur: 0.05, vol: 0.07, type: 'square' }); },
  addToCart() {
    noise({ dur: 0.1, f: 2500, q: 0.7, vol: 0.08 });
    tone({ f: 660, dur: 0.12, vol: 0.14, type: 'triangle' });
    tone({ f: 990, dur: 0.18, vol: 0.14, type: 'triangle', delay: 0.09 });
    tone({ f: 1480, dur: 0.28, vol: 0.09, type: 'sine', delay: 0.17 });
  },
  remove() { tone({ f: 420, f2: 220, dur: 0.18, vol: 0.12, type: 'triangle' }); },
  error() { tone({ f: 200, dur: 0.18, vol: 0.14, type: 'sawtooth' }); tone({ f: 160, dur: 0.22, vol: 0.14, type: 'sawtooth', delay: 0.12 }); },
  success() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone({ f, dur: 0.5, vol: 0.14, type: 'triangle', delay: i * 0.11 }));
    tone({ f: 1318.5, dur: 0.9, vol: 0.08, delay: 0.5 });
  },
  scan() { tone({ f: 1760, dur: 0.07, vol: 0.06, type: 'square' }); },
};

/* ambience: low HVAC-like rumble + occasional barcode beep / chime */
function startAmbience() {
  if (!ensure() || ambienceNodes) return;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 60;
  const g = ctx.createGain(); g.gain.value = 0;
  s.connect(lp); lp.connect(hp); hp.connect(g); g.connect(master); s.start();
  ambienceNodes = { gain: g };
  applySettings();
  const loop = () => {
    const { muted, ambience } = useSettings.getState();
    if (ambience && !muted) {
      const r = Math.random();
      if (r < 0.5) { tone({ f: 1760, dur: 0.07, vol: 0.018, type: 'square' }); }
      else if (r < 0.75) { tone({ f: 988, dur: 0.4, vol: 0.02 }); tone({ f: 784, dur: 0.7, vol: 0.02, delay: 0.25 }); }
    }
    ambTimer = setTimeout(loop, 4000 + Math.random() * 9000);
  };
  ambTimer = setTimeout(loop, 5000);
}

export function stopAmbience() { clearTimeout(ambTimer); }
