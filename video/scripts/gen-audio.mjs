// 合成背景音樂與音效（16-bit WAV），不需下載任何素材，每次產生的結果都一樣。
// 音樂：90 BPM 的溫暖 lo-fi，一拍 = 20 格（30fps），一小節 = 80 格；影片的場景都切在小節線上。
// 用法：node scripts/gen-audio.mjs [小節數]
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 48000;
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "audio");
mkdirSync(OUT, { recursive: true });

const BARS = Number(process.argv[2] || 42);
const BPM = 90, BEAT = 60 / BPM, BAR = BEAT * 4;
const DUR = BARS * BAR;

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function wav(ch) { // ch: [L, R] Float32Array
  const n = ch[0].length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++)
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, ch[c][i])) * 32767), 44 + i * 4 + c * 2);
  return buf;
}
const mono = a => [a, a];
const hz = m => 440 * 2 ** ((m - 69) / 12);

// ---------------- 背景音樂 ----------------
{
  const N = Math.ceil(DUR * SR) + SR * 2;
  const L = new Float32Array(N), R = new Float32Array(N);
  const add = (t0, dur, pan, fn) => {
    const s0 = Math.floor(t0 * SR), n = Math.floor(dur * SR);
    const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < n && s0 + i < N; i++) { const v = fn(i / SR, i / n); L[s0 + i] += v * gl; R[s0 + i] += v * gr; }
  };
  // 電鋼琴：基音＋泛音，慢慢衰減，加一點顫音
  const keys = (t, m, dur, vel = 1, pan = 0) => add(t, dur, pan, (ts, p) => {
    const f = hz(m), trem = 1 + 0.06 * Math.sin(2 * Math.PI * 4.5 * ts);
    const env = Math.min(1, ts * 60) * Math.exp(-ts * 1.6) * (1 - p) ** 0.5;
    return (Math.sin(2 * Math.PI * f * ts) + 0.32 * Math.sin(2 * Math.PI * 2 * f * ts) * Math.exp(-ts * 4) + 0.12 * Math.sin(2 * Math.PI * 3 * f * ts) * Math.exp(-ts * 7)) * env * trem * 0.07 * vel;
  });
  const bell = (t, m, vel = 1, pan = 0) => add(t, 1.6, pan, (ts, p) =>
    (Math.sin(2 * Math.PI * hz(m) * ts) + 0.25 * Math.sin(2 * Math.PI * hz(m) * 2.01 * ts)) * Math.min(1, ts * 200) * Math.exp(-ts * 3.2) * 0.06 * vel);
  const bass = (t, m, dur) => add(t, dur, 0, (ts, p) =>
    (Math.sin(2 * Math.PI * hz(m) * ts) + 0.18 * Math.sin(2 * Math.PI * 2 * hz(m) * ts)) * Math.min(1, ts * 120) * Math.exp(-p * 1.8) * 0.2);
  const kick = t => add(t, 0.32, 0, (ts, p) => Math.sin(2 * Math.PI * (48 + 70 * Math.exp(-ts * 28)) * ts) * Math.exp(-p * 6) * 0.42);
  let lpS = 0;
  const snare = t => { lpS = 0; add(t, 0.22, 0.1, (ts, p) => { lpS += 0.35 * (rnd() - lpS); return lpS * Math.exp(-p * 7) * 0.16; }); };
  const hat = (t, v) => add(t, 0.05, -0.25, (ts, p) => rnd() * Math.exp(-p * 9) * 0.035 * v);

  // 和弦進行（每小節一個）：Fmaj7 → Em7 → Dm7 → Cmaj7，柔和的 C 大調
  const CH = [[53, [57, 60, 64, 67]], [52, [55, 59, 62, 67]], [50, [53, 57, 60, 64]], [48, [52, 55, 59, 64]]];
  const MEL = [[76, 74, 72, null], [71, null, 72, 74], [72, 69, null, 67], [67, null, 64, null]];
  for (let b = 0; b < BARS; b++) {
    const t = b * BAR, [root, ch] = CH[b % 4];
    const intro = b < 3, outro = b >= BARS - 2;
    ch.forEach((m, i) => keys(t + i * 0.025, m, BAR * 0.95, 0.9, (i - 1.5) * 0.25));
    ch.slice(1).forEach((m, i) => keys(t + BEAT * 2.5 + i * 0.02, m, BEAT * 1.4, 0.5, (i - 1) * 0.3));
    bass(t, root - 12, BEAT * 1.8); bass(t + BEAT * 2, root - 12, BEAT * 1.6);
    if (!intro && !outro) {
      kick(t); kick(t + BEAT * 2.5); snare(t + BEAT); snare(t + BEAT * 3);
      for (let e = 0; e < 8; e++) hat(t + e * BEAT / 2 + (e % 2 ? 0.035 : 0), e % 2 ? 0.6 : 1);
    }
    // 旋律：中段每隔一段出現，像小鈴鐺
    if (b >= 3 && (Math.floor(b / 4) % 2 === 1 || b >= BARS - 6) && !outro)
      MEL[b % 4].forEach((m, i) => m && bell(t + i * BEAT, m, 0.9, 0.3));
  }
  // 唱片底噪
  for (let i = 0; i < N; i++) { const n = rnd(); if (Math.abs(n) > 0.9995) { L[i] += n * 0.05; R[i] += n * 0.05; } L[i] += rnd() * 0.0025; R[i] += rnd() * 0.0025; }
  // 溫暖的低通＋頭尾淡入淡出
  let a = 0, c = 0; const k = 0.28;
  for (let i = 0; i < N; i++) {
    a += k * (L[i] - a); c += k * (R[i] - c);
    const ts = i / SR, fade = Math.min(1, ts / 1.2) * Math.max(0, Math.min(1, (DUR + 0.5 - ts) / 3.5));
    L[i] = a * fade; R[i] = c * fade;
  }
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  for (let i = 0; i < N; i++) { L[i] *= 0.85 / peak; R[i] *= 0.85 / peak; }
  writeFileSync(join(OUT, "music.wav"), wav([L, R]));
  console.log("music.wav", DUR.toFixed(1) + "s", "bars", BARS);
}

// ---------------- 音效 ----------------
const sfx = (name, dur, fn) => { const n = Math.floor(dur * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / SR, i / n); writeFileSync(join(OUT, name), wav(mono(o))); };
{ let lp = 0; sfx("whoosh.wav", 0.45, (t, p) => { const cut = 0.04 + 0.22 * Math.sin(Math.PI * p); lp += cut * (rnd() - lp); return lp * Math.sin(Math.PI * p ** 0.7) ** 2 * 0.9; }); }
{ let ph = 0; sfx("pop.wav", 0.14, (t, p) => { ph += 2 * Math.PI * (620 - 300 * p) / SR; return Math.sin(ph) * Math.exp(-p * 9) * 0.7; }); }
{ let ph = 0; sfx("tick.wav", 0.05, (t, p) => { ph += 2 * Math.PI * 1800 / SR; return Math.sin(ph) * Math.exp(-p * 12) * 0.45; }); }
{ let ph = 0; sfx("boing.wav", 0.42, (t, p) => { ph += 2 * Math.PI * (260 + 520 * Math.sin(Math.PI * p * 0.8)) / SR; return Math.sin(ph) * Math.exp(-p * 3.5) * 0.55; }); }
{ let ph = 0; sfx("chime.wav", 1.2, (t, p) => { let v = 0; for (const [f, d] of [[1047, 0], [1319, 0.08], [1568, 0.16]]) if (t > d) v += Math.sin(2 * Math.PI * f * (t - d)) * Math.exp(-(t - d) * 3.5); return v * 0.22; }); }
console.log("sfx written to", OUT);
