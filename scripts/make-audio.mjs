// Original 120 BPM chiptune + sound effects, synthesised from scratch (no samples).
import {writeFileSync, mkdirSync} from 'node:fs';
const SR = 44100, N = SR * 30, out = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const add = (t, dur, fn) => {const a = Math.floor(t * SR), n = Math.floor(dur * SR); for (let i = 0; i < n && a + i < N; i++) if (a + i >= 0) out[a + i] += fn(i / SR, i / n);};
const hz = (m) => 440 * 2 ** ((m - 69) / 12), sq = (p) => (Math.sin(p) > 0 ? 1 : -1) * 0.6 + Math.sin(p) * 0.4;
const note = (t, m, d, v, w = sq) => add(t, d, (s, p) => v * Math.min(1, s * 200) * Math.exp(-3.2 * p) * (1 - p) * w(2 * Math.PI * hz(m) * s));
const kick = (t, v = 0.5) => add(t, 0.22, (s) => v * Math.exp(-s * 17) * Math.sin(2 * Math.PI * (48 * s + 9 * (1 - Math.exp(-s * 34)))));
const hat = (t, v) => add(t, 0.05, (s) => v * Math.exp(-s * 90) * rnd());
const snare = (t) => add(t, 0.16, (s) => 0.17 * Math.exp(-s * 24) * (rnd() + Math.sin(2 * Math.PI * 190 * s)));
const F = (f) => f / 30, chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], mel = [76, 79, 0, 84, 83, 79, 0, 76, 72, 76, 0, 79, 81, 79, 76, 0, 77, 81, 0, 84, 81, 77, 0, 76, 74, 79, 0, 83, 86, 83, 79, 0];
for (let b = 3; b < 58; b++) {
  const t = b * 0.5, c = chords[Math.floor((b - 3) / 4) % 4], full = b >= 5;
  if (b === 52) continue; // breath before the "ding"
  if (full) kick(t); hat(t + 0.25, 0.1); if (full && b % 2 === 0) snare(t);
  note(t, c[0] - 24, 0.42, 0.2, Math.sin); note(t + 0.25, c[0] - 12, 0.2, 0.1, Math.sin);
  c.forEach((m) => note(t + 0.25, m, 0.2, 0.026));
  for (let k = 0; k < 2; k++) {const m = mel[((b - 3) * 2 + k) % 32]; if (m && b >= 9) note(t + k * 0.25, m, 0.24, 0.06);}
}
[72, 76, 79, 84].forEach((m) => note(29, m, 1, 0.09, Math.sin));
for (let i = 0; i < 18; i++) hat(0.05 + i * 0.045, 0.16);                                   // typing
const blip = (f, a, b, d = 0.12, v = 0.13) => add(F(f), d, (s, p) => v * (1 - p) * Math.sin(2 * Math.PI * (a * s + ((b - a) * s * s) / (2 * d))));
const noise = (f, d, v, k = 9) => add(F(f), d, (s, p) => v * Math.sin(Math.PI * Math.sqrt(p)) * Math.exp(-k * p) * rnd());
const bell = (f, m, v = 0.14) => add(F(f), 0.9, (s) => v * Math.exp(-s * 5) * (Math.sin(2 * Math.PI * hz(m) * s) + 0.4 * Math.sin(2 * Math.PI * hz(m) * 2.76 * s)));
blip(46, 1200, 300, 0.28); [54, 75, 91, 106, 122].forEach((f) => kick(F(f), 0.35)); [85, 98, 110, 270, 312, 338].forEach((f) => blip(f, 400, 1100));
[195, 206].forEach((f) => noise(f, 0.22, 0.4, 3)); noise(226, 0.35, 0.4); bell(226, 58, 0.14); [291, 324, 347].forEach((f) => bell(f, 84, 0.08)); noise(347, 0.22, 0.25, 1);
blip(414, 500, 900); kick(F(425), 0.5); kick(F(444), 0.5); blip(480, 300, 900, 0.5, 0.07); blip(508, 300, 1700, 0.25, 0.1); noise(551, 0.12, 0.2); blip(563, 300, 800, 0.6, 0.07); bell(654, 79);
[668, 678, 685, 696].forEach((f) => kick(F(f), 0.4)); noise(770, 0.2, 0.5); kick(F(770), 0.8); bell(780, 88, 0.2); bell(784, 91, 0.12); blip(800, 300, 700, 0.3); bell(855, 84, 0.13);
let pk = 0; for (let i = 0; i < N; i++) {out[i] = Math.tanh(out[i] * 1.35); pk = Math.max(pk, Math.abs(out[i]));}
const buf = Buffer.alloc(44 + N * 2); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) buf.writeInt16LE(Math.round((out[i] / pk) * 0.85 * 32767 * Math.min(1, (N - i) / (SR * 0.3))), 44 + i * 2);
mkdirSync('public/audio', {recursive: true}); writeFileSync('public/audio/soundtrack.wav', buf); console.log('ok', pk.toFixed(2));
