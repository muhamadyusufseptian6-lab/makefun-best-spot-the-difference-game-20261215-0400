// audio.js — tiny WebAudio chimes, no files. Starts on first user gesture.
let ctx = null;

export function wakeAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + dur + 0.02);
}

export function findChime(combo) {
  const base = 660 + Math.min(combo, 8) * 60;
  tone(base, 0, 0.16); tone(base * 1.5, 0.07, 0.22);
}
export function missBuzz() { tone(150, 0, 0.22, "sawtooth", 0.07); tone(118, 0.05, 0.24, "sawtooth", 0.06); }
export function hintBell() { tone(1180, 0, 0.3, "triangle", 0.1); tone(1560, 0.1, 0.34, "triangle", 0.08); }
export function clearFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.34, "triangle", 0.13));
}
