import React from "react";
import {
  AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "./theme";

const C = theme.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- 底層：暖色背景（緩慢飄動的光暈，不用純色） ----------
export const BgMesh: React.FC = () => {
  const f = useCurrentFrame();
  const d1 = Math.sin(f / 60) * 60, d2 = Math.cos(f / 75) * 50;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", top: -560, left: -380 + d1, filter: "blur(60px)", background: `radial-gradient(circle, ${C.soft}, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: "50%", bottom: -480, right: -300 - d2, filter: "blur(70px)", background: `radial-gradient(circle, ${C.sageSoft}, transparent 65%)` }} />
    </AbsoluteFill>
  );
};

// ---------- 頂層：調色、顆粒、暗角 ----------
export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: C.hero, mixBlendMode: "soft-light", opacity: 0.1 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(74,66,59,0.06), transparent 25%, transparent 75%, rgba(74,66,59,0.1))" }} />
  </AbsoluteFill>
);
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px", backgroundPosition: `${(f * 7) % 220}px ${(f * 13) % 220}px`, opacity: 0.05, mixBlendMode: "multiply" }} />;
};
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 58%, rgba(74,66,59,0.16) 100%)" }} />
);

// ---------- 進場（透明度＋上移＋縮放）與退場 ----------
export const useIn = (delay = 0, cfg: keyof typeof theme.spring = "smooth") => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: theme.spring[cfg] });
};
export const Enter: React.FC<{ delay?: number; y?: number; cfg?: keyof typeof theme.spring; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay = 0, y = 36, cfg = "smooth", style, children }) => {
  const p = useIn(delay, cfg);
  return <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`, ...style }}>{children}</div>;
};
// 場景退場：最後 12 格往上淡出（比進場快）
export const SceneOut: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 12, dur - 1], [1, 0], { ...clamp, easing: theme.ease.in });
  const y = interpolate(f, [dur - 12, dur - 1], [0, -36], { ...clamp, easing: theme.ease.in });
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};

// 逐字出現（中文以字為單位；空白分段）
export const CharReveal: React.FC<{ text: string; delay?: number; per?: number; style?: React.CSSProperties; hi?: string }> = ({ text, delay = 0, per = 1.6, style, hi }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const hiStart = hi ? text.indexOf(hi) : -1;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", ...style }}>
      {[...text].map((ch, i) => {
        const p = spring({ frame: f - delay - i * per, fps, config: theme.spring.snappy });
        const isHi = hiStart >= 0 && i >= hiStart && i < hiStart + (hi?.length || 0);
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, color: isHi ? C.heroInk : undefined, transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px)` }}>{ch}</span>;
      })}
    </div>
  );
};

// 標題列（每個場景共用）
export const Heading: React.FC<{ kicker?: string; title: string; hi?: string; delay?: number }> = ({ kicker, title, hi, delay = 4 }) => (
  <div style={{ position: "absolute", left: 120, top: 92, right: 120 }}>
    {kicker && <Enter delay={delay}><div style={{ display: "inline-block", fontSize: 26, fontWeight: 700, color: C.heroInk, background: C.soft, padding: "4px 20px", borderRadius: 999, marginBottom: 18 }}>{kicker}</div></Enter>}
    <CharReveal text={title} hi={hi} delay={delay + 6} style={{ fontSize: 72, fontWeight: 900, color: C.ink, letterSpacing: "0.02em", lineHeight: 1.15 }} />
  </div>
);

// ---------- 3D 拉鐵（逐格預先截好的透明 PNG）----------
// idle：6 秒循環（來回播放避免接縫）；jumps：在這些格數起跳（1.5 秒）
export const Latte: React.FC<{ height: number; jumps?: number[]; style?: React.CSSProperties; flip?: boolean }> = ({ height, jumps = [], style, flip }) => {
  const f = useCurrentFrame();
  const j = jumps.find(s => f >= s && f < s + 45);
  const k = f % 358, idle = k < 180 ? k : 358 - k;
  const src = j !== undefined ? `latte/jump_${String(f - j).padStart(3, "0")}.png` : `latte/idle_${String(idle).padStart(3, "0")}.png`;
  return <Img src={staticFile(src)} style={{ height, width: height * 715 / 760, transform: flip ? "scaleX(-1)" : undefined, ...style }} />;
};

// 拉鐵的對話框
export const Bubble: React.FC<{ text: string; delay?: number; style?: React.CSSProperties; size?: number; tail?: "left" | "bottom" }> = ({ text, delay = 0, style, size = 34, tail = "left" }) => {
  const p = useIn(delay, "bouncy");
  const f = useCurrentFrame();
  const float = Math.sin((f - delay) / 26) * 3;
  return (
    <div style={{ position: "absolute", opacity: Math.min(1, p * 1.5), transform: `translateY(${float}px) scale(${interpolate(p, [0, 1], [0.7, 1])})`, transformOrigin: tail === "left" ? "0% 100%" : "50% 100%", ...style }}>
      <div style={{ position: "relative", background: C.panel, border: `2px solid ${C.line}`, borderRadius: 26, padding: "16px 28px", fontSize: size, fontWeight: 700, color: C.ink, whiteSpace: "nowrap" }}>
        {text}
        <div style={{ position: "absolute", width: 22, height: 22, background: C.panel, borderLeft: `2px solid ${C.line}`, borderBottom: `2px solid ${C.line}`, ...(tail === "left" ? { left: -12, bottom: 22, transform: "rotate(45deg)" } : { left: "50%", bottom: -12, transform: "translateX(-50%) rotate(-45deg)" }) }} />
      </div>
    </div>
  );
};

// ---------- 瀏覽器視窗（放網站截圖，可捲動、可放大某一區） ----------
// 截圖寬 2160（1440 CSS px × 1.5）；以下座標都用 CSS px。
// scroll：[開始格, 結束格, 起始 y, 結束 y]；zoom：[開始格, 結束格, 倍率, 中心 x, 中心 y（畫面內）]
// children：畫在截圖上的東西（例如 Highlight），座標同截圖、跟著捲動
export const Browser: React.FC<{ src: string; width: number; height: number; scroll?: [number, number, number, number]; zoom?: [number, number, number, number, number]; delay?: number; style?: React.CSSProperties; url?: string; children?: React.ReactNode }> = ({ src, width, height, scroll, zoom, delay = 0, style, url = "meowpedia-five.vercel.app", children }) => {
  const f = useCurrentFrame();
  const p = useIn(delay, "smooth");
  const bar = 46, s = width / 1440;
  const y = scroll ? interpolate(f, [scroll[0], scroll[1]], [scroll[2], scroll[3]], { ...clamp, easing: theme.ease.inOut }) : 0;
  const z = zoom ? interpolate(f, [zoom[0], zoom[1]], [1, zoom[2]], { ...clamp, easing: theme.ease.inOut }) : 1;
  const breathe = 1 + Math.sin(f / 40) * 0.004;
  return (
    <div style={{ position: "absolute", width, height, borderRadius: 20, overflow: "hidden", background: C.panel, border: `2px solid ${C.line}`, boxShadow: "0 30px 60px -30px rgba(74,66,59,0.35)", opacity: Math.min(1, p * 1.4), transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px) scale(${interpolate(p, [0, 1], [0.95, 1]) * breathe})`, ...style }}>
      <div style={{ height: bar, background: C.bgAlt, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
        {["#D9A08B", "#D9C08B", "#9DB59A"].map(c => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
        <div style={{ marginLeft: 16, flex: 1, height: 28, borderRadius: 14, background: C.panel, border: `1px solid ${C.line}`, fontSize: 17, color: C.dim, display: "flex", alignItems: "center", paddingLeft: 16, fontFamily: theme.fonts.mono }}>{url}</div>
      </div>
      <div style={{ position: "absolute", top: bar, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
        <div style={{ transformOrigin: zoom ? `${zoom[3] * s}px ${zoom[4] * s}px` : "0 0", transform: `scale(${z})` }}>
          <div style={{ position: "relative", width: 1440, transformOrigin: "0 0", transform: `scale(${s}) translateY(${-y}px)` }}>
            <Img src={staticFile(`shots/${src}.png`)} style={{ width: 1440, display: "block" }} />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

// 照片卡（Ken Burns）
export const Photo: React.FC<{ src: string; w: number; h: number; delay?: number; zoomIn?: boolean; pos?: string; style?: React.CSSProperties; label?: string }> = ({ src, w, h, delay = 0, zoomIn = true, pos = "50% 40%", style, label }) => {
  const f = useCurrentFrame();
  const p = useIn(delay, "smooth");
  const t = interpolate(f, [delay, delay + 300], [0, 1], { ...clamp, easing: theme.ease.inOut });
  const sc = zoomIn ? 1 + 0.08 * t : 1.08 - 0.08 * t;
  return (
    <div style={{ position: "absolute", width: w, height: h, borderRadius: 22, overflow: "hidden", border: `4px solid ${C.panel}`, boxShadow: "0 24px 50px -24px rgba(74,66,59,0.45)", opacity: Math.min(1, p * 1.4), transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`, ...style }}>
      <Img src={staticFile(`pets/${src}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${sc}) translateX(${-12 * t}px)` }} />
      {label && <div style={{ position: "absolute", left: 14, bottom: 14, background: "rgba(250,247,242,0.92)", color: C.ink, fontSize: 22, fontWeight: 700, padding: "4px 14px", borderRadius: 999 }}>{label}</div>}
    </div>
  );
};

// 小卡片／膠囊
export const Pill: React.FC<{ children: React.ReactNode; hero?: boolean; style?: React.CSSProperties }> = ({ children, hero, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: hero ? C.hero : C.panel, color: hero ? "#FFFBF5" : C.ink, border: `2px solid ${hero ? C.hero : C.line}`, borderRadius: 999, padding: "12px 30px", fontSize: 34, fontWeight: 700, ...style }}>{children}</div>
);
export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.panel, border: `2px solid ${C.line}`, borderRadius: 24, padding: "28px 32px", ...style }}>{children}</div>
);

// 數字計數
export const Counter: React.FC<{ to: number; delay?: number; style?: React.CSSProperties }> = ({ to, delay = 0, style }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const v = interpolate(spring({ frame: f - delay, fps, config: { damping: 30, stiffness: 60 } }), [0, 1], [0, to]);
  return <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>{Math.round(v)}</span>;
};

// 強調框（畫在截圖上的圈選）
export const Highlight: React.FC<{ x: number; y: number; w: number; h: number; delay: number }> = ({ x, y, w, h, delay }) => {
  const p = useIn(delay, "snappy");
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin((f - delay) / 10) * 0.01;
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 16, border: `4px solid ${C.hero}`, boxShadow: `0 0 40px ${C.glow}`, opacity: p, transform: `scale(${interpolate(p, [0, 1], [1.08, 1]) * pulse})` }} />;
};
