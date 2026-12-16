// Tiny WebAudio synth: every sound is an oscillator, nothing is loaded.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.02);
  } catch { /* sound is decoration; never break the hunt */ }
}

export const sfx = {
  found(combo = 1) { const base = 620 + Math.min(combo, 8) * 60; tone(base, 0, 0.16); tone(base * 1.5, 0.07, 0.22); },
  wrong() { tone(160, 0, 0.22, 'sawtooth', 0.06); },
  hint() { tone(880, 0, 0.3, 'triangle'); tone(1174, 0.12, 0.34, 'triangle'); },
  tick() { tone(1050, 0, 0.05, 'square', 0.03); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle')); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.36, 'triangle')); },
  buy() { tone(784, 0, 0.14); tone(1046, 0.08, 0.2); },
  click() { tone(520, 0, 0.06, 'triangle', 0.05); },
};
