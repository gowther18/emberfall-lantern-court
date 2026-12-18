// EMBERFALL audio: all sound is synthesized with WebAudio — card flips,
// lantern chimes, combat thuds, victory/defeat stingers, ambient pad.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, gain = 0.08, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}
export const sfx = {
  flip() { noise(0.09, 0.05, 2400); },
  play() { tone(520, 0.14, 'triangle', 0.1, 780); noise(0.07, 0.04, 1800); },
  spell() { tone(880, 0.3, 'sine', 0.09, 1760); tone(1320, 0.34, 'sine', 0.05, 2200, 0.05); },
  attack() { noise(0.14, 0.11, 500); tone(150, 0.16, 'square', 0.05, 70); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.06, 110); },
  death() { tone(392, 0.4, 'triangle', 0.09, 98); noise(0.25, 0.05, 700, 0.03); },
  heal() { tone(659, 0.25, 'sine', 0.08); tone(988, 0.32, 'sine', 0.07, null, 0.09); },
  freeze() { tone(1568, 0.3, 'sine', 0.07, 2093); noise(0.2, 0.04, 5200); },
  power() { tone(440, 0.2, 'triangle', 0.09); tone(660, 0.24, 'triangle', 0.09, null, 0.08); tone(880, 0.3, 'triangle', 0.08, null, 0.16); },
  turn() { tone(784, 0.16, 'sine', 0.07); },
  error() { tone(185, 0.16, 'square', 0.05); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, null, i * 0.13)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, 'triangle', 0.09, null, i * 0.17)); },
  draft() { tone(1047, 0.18, 'sine', 0.08); tone(1568, 0.22, 'sine', 0.06, null, 0.07); },
};
let padTimer = null;
export function startAmbience() {
  if (padTimer || muted) return;
  const chords = [[220, 262, 330], [196, 247, 294], [174, 220, 262], [165, 208, 247]];
  let i = 0;
  const play = () => { if (!muted) chords[i++ % chords.length].forEach(f => tone(f, 4.2, 'sine', 0.016)); };
  play(); padTimer = setInterval(play, 4200);
}
