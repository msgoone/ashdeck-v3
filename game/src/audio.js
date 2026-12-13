// Procedural WebAudio: card snap, burn crackle, hit thud, coin, victory chord. No files.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, gain = 0.1, freq = 1200) {
  if (muted) return; const a = ac(); if (!a) return;
  const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  card()  { noise(0.07, 0.08, 2400); tone(660, 0.06, 'triangle', 0.05); },
  hit()   { tone(140, 0.16, 'square', 0.14, -80); noise(0.1, 0.1, 500); },
  bigHit(){ tone(90, 0.3, 'sawtooth', 0.16, -50); noise(0.22, 0.14, 350); },
  block() { tone(320, 0.12, 'triangle', 0.1, 120); },
  burn()  { noise(0.45, 0.16, 900); tone(220, 0.4, 'sawtooth', 0.05, -140); },
  coin()  { tone(1180, 0.09, 'square', 0.06); setTimeout(() => tone(1560, 0.12, 'square', 0.06), 70); },
  hurt()  { tone(200, 0.22, 'sawtooth', 0.13, -110); },
  turn()  { tone(440, 0.09, 'triangle', 0.07); setTimeout(() => tone(554, 0.1, 'triangle', 0.07), 80); },
  win()   { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 130)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.11), i * 170)); },
  draft() { tone(784, 0.12, 'triangle', 0.09); setTimeout(() => tone(988, 0.16, 'triangle', 0.09), 90); },
};
