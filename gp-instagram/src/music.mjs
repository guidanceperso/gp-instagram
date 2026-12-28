// Petite musique originale (libre de droits), générée par calcul : pad doux, notes de harpe pentatoniques,
// cloche à chaque changement de signe, réverbération. Aucune boucle hypnotique : la mélodie évolue.
import fs from "node:fs";

const SR = 44100;
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const PENTA = [0, 2, 4, 7, 9]; // gamme pentatonique majeure : douce, sans tension

export function makeMusic({ file, total, rootMidi, bellTimes, seed }) {
  const n = Math.ceil(total * SR), L = new Float32Array(n), Rr = new Float32Array(n), rand = rng(seed);
  const add = (t0, dur, f, gain, shape, pan = 0.5) => {
    const i0 = Math.floor(t0 * SR), len = Math.min(n - i0, Math.floor(dur * SR)); if (i0 < 0 || len <= 0) return;
    for (let i = 0; i < len; i++) { const t = i / SR; const v = shape(t, f) * gain; L[i0 + i] += v * (1 - pan); Rr[i0 + i] += v * pan; }
  };
  const pluck = (t, f) => { const e = Math.exp(-t * 2.0) * Math.min(1, t * 90); return e * (Math.sin(2 * Math.PI * f * t) + 0.12 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 5)); };
  const bell = (t, f) => { const e = Math.exp(-t * 1.3) * Math.min(1, t * 60); return e * (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 3)); };
  const padShape = (dur) => (t, f) => { const a = Math.min(1, t / 1.6), r = Math.min(1, Math.max(0, (dur - t) / 1.6)); const e = a * r; return e * (Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 1.003 * t) * 0.8 + 0.25 * Math.sin(2 * Math.PI * f * 2 * t)); };

  // accords : I – vi – IV – V (en degrés de la gamme majeure), changent toutes les ~6 s
  const prog = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
  const seg = 8; const nSeg = Math.ceil(total / seg);
  for (let k = 0; k < nSeg; k++) {
    const ch = prog[k % prog.length];
    for (const d of ch) add(k * seg - 0.3, seg + 1.2, hz(rootMidi - 12 + d), 0.07, padShape(seg + 1.2), 0.5);
  }
  // notes de harpe : motif qui varie, pas de boucle fixe
  const step = 0.95; let prev = 2;
  for (let t = 0.9; t < total - 1.5; t += step) {
    if (rand() < 0.35) continue;
    const ch = prog[Math.floor(t / seg) % prog.length];
    const pool = [...PENTA.map((x) => x), ...PENTA.map((x) => x + 12)];
    prev = Math.max(0, Math.min(pool.length - 1, prev + Math.floor(rand() * 5) - 2));
    const m = rootMidi + 12 + pool[prev] + (ch[0] <= -7 ? -5 : ch[0] < 0 ? -3 : 0);
    add(t, 3.0, hz(m), 0.035 + rand() * 0.02, pluck, 0.25 + rand() * 0.5);
  }
  // cloche montante à chaque signe
  bellTimes.forEach((t, k) => add(t, 2.6, hz(rootMidi + 12 + PENTA[(k % 10) % 5] + 12 * Math.floor((k % 10) / 5)), 0.04, bell, 0.5));
  // accord final qui résonne
  const tEnd = bellTimes.length ? bellTimes[bellTimes.length - 1] + 0.9 : total - 4;
  for (const d of [0, 4, 7, 12]) add(Math.min(tEnd, total - 3.2), 3.3, hz(rootMidi + 12 + d), 0.04, bell, 0.5);

  // réverbération (peignes + passe-tout)
  const reverb = (x, delays, fb) => { const out = new Float32Array(x.length); for (const d of delays) { const buf = new Float32Array(d); let p = 0; for (let i = 0; i < x.length; i++) { const y = buf[p]; buf[p] = x[i] + y * fb; out[i] += y; p = (p + 1) % d; } } return out; };
  const wetL = reverb(L, [1687, 1931, 2203, 2417], 0.78), wetR = reverb(Rr, [1723, 1979, 2269, 2381], 0.78);
  let peak = 0; const outL = new Float32Array(n), outR = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR; const g = Math.min(1, t / 0.4) * Math.min(1, Math.max(0, (total - t) / 1.4));
    outL[i] = (L[i] + wetL[i] * 0.22) * g; outR[i] = (Rr[i] + wetR[i] * 0.22) * g;
    peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
  }
  // adoucit les aigus (filtre passe-bas) et garde un volume discret
  for (const ch of [outL, outR]) { let y = 0; for (let i = 0; i < n; i++) { y += 0.16 * (ch[i] - y); ch[i] = y; } }
  peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
  const norm = peak > 0 ? 0.55 / peak : 1;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outL[i] * norm)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outR[i] * norm)) * 32767), 46 + i * 4); }
  fs.writeFileSync(file, buf);
}
