import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansTC";
import { theme } from "./theme";
import { BgMesh, Grade, Grain, Latte, Vignette, useIn } from "./components";
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10 } from "./scenes";

loadFont("normal", { weights: ["500", "700", "900"], ignoreTooManyRequestsWarning: true });

const B = theme.bar;
// 每個場景的長度（小節數）：場景都切在音樂的小節線上
export const SCENES: [React.FC<{ dur: number }>, number][] = [[S1, 3], [S2, 3], [S3, 5], [S4, 3], [S5, 6], [S6, 3], [S7, 6], [S8, 5], [S9, 4], [S10, 4]];
export const TOTAL = SCENES.reduce((a, [, b]) => a + b * B, 0);
const starts = SCENES.reduce<number[]>((a, [, b], i) => [...a, i ? a[i - 1] + SCENES[i - 1][1] * B : 0], []);

// 第 2～9 場左下角的小拉鐵（旁白）
const Narrator: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = useIn(4, "bouncy");
  const out = interpolate(f, [dur - 12, dur - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.in });
  // 在這些場景開頭跳一下（相對於旁白出現的時間）
  const jumps = [6, starts[5] - starts[1] + 8, starts[6] - starts[1] + 392];
  return (
    <div style={{ position: "absolute", left: 10, bottom: -6, opacity: Math.min(p * 1.4, out), transform: `translateY(${interpolate(p, [0, 1], [140, 0]) + interpolate(out, [0, 1], [80, 0])}px)` }}>
      <Latte height={330} jumps={jumps} />
    </div>
  );
};

export const Intro: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: theme.fonts.body, color: theme.colors.ink }}>
    <Audio src={staticFile("audio/music.wav")} volume={0.6} />
    <BgMesh />
    {SCENES.map(([S, bars], i) => (
      <Sequence key={i} from={starts[i]} durationInFrames={bars * B}>
        <S dur={bars * B} />
      </Sequence>
    ))}
    <Sequence from={starts[1]} durationInFrames={starts[9] - starts[1]}>
      <Narrator dur={starts[9] - starts[1]} />
    </Sequence>
    <Grade />
    <Grain />
    <Vignette />
  </AbsoluteFill>
);
