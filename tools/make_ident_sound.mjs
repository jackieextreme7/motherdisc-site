// Synthesises the MOTHERDISC sonic signature from scratch (no samples, no
// third-party audio): a disc spinning up, a laser "lock" ping, a three-note
// rising bell figure, then a soft Cmaj7#11 chord. Writes brand/audio/*.wav.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const SR = 44100, DUR = 5.2;
const N = Math.floor(SR * DUR);
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 93113;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function add(t0, dur, fn, pan = 0) {
  const a = Math.floor(t0 * SR), b = Math.min(N, Math.floor((t0 + dur) * SR));
  const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = a; i < b; i++) { const v = fn((i - a) / SR, (i - a) / (b - a)); L[i] += v * gl; R[i] += v * gr; }
}
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

// 1. disc spin-up: filtered noise rising, plus a low sweep
{ let lp = 0, bp = 0;
  add(0, 1.5, (t, u) => {
    const f = 180 + 2600 * u * u, q = 0.18;
    const x = rnd(); lp += f / SR * 6.28 * bp; bp += (x - lp - q * bp) * f / SR * 6.28 * 0.5;
    const amp = Math.pow(u, 1.6) * (1 - Math.pow(u, 8));
    return Math.tanh(bp * 2.2) * amp * 0.22;
  });
  let ph = 0;
  add(0, 1.5, (t, u) => { ph += (70 + 260 * u * u) / SR; return Math.sin(6.28 * ph) * Math.pow(u, 1.4) * (1 - u * u) * 0.16; });
}
// 2. lock ping
add(1.42, 0.25, (t) => Math.sin(6.28 * 3136 * t) * env(t, 0.002, 0.03) * 0.12, 0.15);
// 3. bell figure: 2-operator FM
function bell(t0, f, vel = 1, pan = 0, ring = 2.2) {
  add(t0, ring + 0.5, (t) => {
    const m = Math.sin(6.28 * f * 3.5 * t) * 2.2 * Math.exp(-t / 0.22);
    const car = Math.sin(6.28 * f * t + m);
    const hi = Math.sin(6.28 * f * 2.0 * t) * 0.25 * Math.exp(-t / 0.5);
    return (car + hi) * env(t, 0.004, ring / 4.5) * 0.17 * vel;
  }, pan);
}
const HZ = (n) => 440 * Math.pow(2, (n - 69) / 12);
bell(1.55, HZ(67), 1, -0.3);      // G4
bell(1.85, HZ(74), 1, 0.0);       // D5
bell(2.15, HZ(83), 1.05, 0.3);    // B5
// 4. closing chord: C4 E4 G4 B4 F#5 (soft pad: detuned sines with slow swell) + sub
[60, 64, 67, 71, 78].forEach((n, i) => {
  const f = HZ(n);
  add(2.55, 2.6, (t, u) => {
    const swell = Math.sin(Math.PI * Math.min(1, u * 1.0)) ** 0.8;
    return (Math.sin(6.28 * f * t) + Math.sin(6.28 * f * 1.004 * t) * 0.7 + Math.sin(6.28 * f * 2.001 * t) * 0.12) * swell * 0.055;
  }, (i - 2) * 0.28);
  bell(2.55 + i * 0.012, f * 2, 0.45, (i - 2) * 0.3, 2.4);
});
add(2.55, 2.6, (t, u) => Math.sin(6.28 * HZ(36) * t) * Math.sin(Math.PI * u) * 0.12);

// simple stereo feedback echo for space
const D = Math.floor(0.19 * SR);
for (let i = D; i < N; i++) { L[i] += R[i - D] * 0.22; R[i] += L[i - D] * 0.22; }
// normalise to -3 dBFS, fade tail
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.708 / peak;
for (let i = 0; i < N; i++) { const f = Math.min(1, (N - i) / (SR * 0.6)); L[i] *= g * f; R[i] *= g * f; }

const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767))), i * 4);
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767))), i * 4 + 2);
}
const h = Buffer.alloc(44);
h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28);
h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
const out = path.join(root, 'brand', 'audio');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'motherdisc-ident.wav'), Buffer.concat([h, pcm]));
console.log('wrote motherdisc-ident.wav', DUR + 's');
