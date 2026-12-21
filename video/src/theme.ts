// 影片唯一的色彩／節奏設定：跟網站同一套低飽和暖調莫蘭迪色
import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#F5EFE6",
    bgAlt: "#EFE8DD",
    panel: "#FAF7F2",
    ink: "#4A423B",
    dim: "#7E746B",
    line: "#DDD3C6",
    hero: "#C08465", // 主色：每個畫面最多一個元素用
    heroInk: "#8F5E46",
    soft: "#EFE2D6",
    sage: "#7F9A82",
    sageSoft: "#E4EADF",
    glow: "rgba(192, 132, 101, 0.35)",
  },
  fonts: {
    body: "'Noto Sans TC', sans-serif",
    mono: "Consolas, 'Noto Sans TC', monospace",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
  // 90 BPM：一拍 20 格、一小節 80 格
  beat: 20,
  bar: 80,
} as const;
