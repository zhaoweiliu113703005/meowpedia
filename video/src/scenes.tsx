import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { theme } from "./theme";
import { Bubble, Browser, Card, CharReveal, Counter, Enter, Heading, Highlight, Latte, Photo, Pill, SceneOut, useIn } from "./components";

const C = theme.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sfx = (name: string, at: number, volume = 0.5) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60}><Audio src={staticFile(`audio/${name}.wav`)} volume={volume} /></Sequence>
);
// 版面：標題在上；左欄文字（x 120–700）；右邊放截圖（x 780–1800）；左下角固定是拉鐵和他的對話框
const BROWSER = { left: 780, top: 250 } as const;
const BW = 1020, BH = 760;
const say = (text: string, delay: number) => <Bubble text={text} delay={delay} style={{ left: 330, bottom: 250 }} />;
const leftCol: React.CSSProperties = { position: "absolute", left: 120, top: 300, width: 600 };

// 一段時間內才顯示（用在同一場景裡換對話框、換截圖）
const During: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={from} durationInFrames={to - from} layout="none">{children}</Sequence>
);
const Fade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 10, dur], [1, 0], { ...clamp, easing: theme.ease.in });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// ===== 1. 開場 =====
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const lp = useIn(0, "bouncy");
  return (
    <SceneOut dur={dur}>
      {sfx("boing", 6, 0.45)}{sfx("pop", 28, 0.45)}{sfx("whoosh", 48, 0.35)}{sfx("chime", 88, 0.3)}
      <div style={{ position: "absolute", left: 150, bottom: 40, opacity: lp, transform: `translateY(${interpolate(lp, [0, 1], [120, 0])}px)` }}>
        <Latte height={700} jumps={[8]} />
      </div>
      <Bubble text="嗨，我是拉鐵！" delay={30} size={46} style={{ left: 640, top: 210 }} />
      <Enter delay={50} style={{ position: "absolute", left: 900, top: 330 }}>
        <div style={{ border: `3px solid ${C.line}`, background: C.panel, borderRadius: 32, padding: "26px 70px", textAlign: "center" }}>
          <div style={{ fontSize: 130, fontWeight: 900, color: C.ink, letterSpacing: "0.06em", lineHeight: 1.1 }}>喵基百科</div>
          <div style={{ fontSize: 40, fontWeight: 500, color: C.dim, letterSpacing: "0.3em" }}>MeowPedia</div>
        </div>
      </Enter>
      <CharReveal text="用 LLM Wiki 打造的貓咪知識庫" hi="LLM Wiki" delay={88} style={{ position: "absolute", left: 905, top: 640, fontSize: 50, fontWeight: 700, color: C.ink }} />
      <Enter delay={125} style={{ position: "absolute", left: 905, top: 728 }}>
        <div style={{ fontSize: 30, color: C.dim, fontWeight: 500 }}>政大資科三 劉昭緯｜生成式 AI 期末專案</div>
      </Enter>
    </SceneOut>
  );
};

// ===== 2. 問題 =====
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const qs: [string, number, number][] = [["貓可以吃洋蔥嗎？", 820, 340], ["百合花有毒嗎？", 1260, 450], ["哪種貓適合新手？", 880, 590], ["英短和美短差在哪？", 1240, 720]];
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      <Heading kicker="動機" title="養貓常問的事，答案東一篇、西一篇" hi="東一篇、西一篇" />
      {qs.map(([q, x, y], i) => (
        <React.Fragment key={q}>
          {sfx("pop", 28 + i * 8, 0.35)}
          <Enter delay={30 + i * 8} cfg="bouncy" style={{ position: "absolute", left: x, top: y + Math.sin((f + i * 20) / 24) * 4 }}><Pill>{q}</Pill></Enter>
        </React.Fragment>
      ))}
      <div style={leftCol}>
        {["品種資料散在貓協會、\n維基百科和寵物網站", "說法不一，中文資料又少"].map((t, i) => (
          <Enter key={t} delay={80 + i * 10}><div style={{ fontSize: 38, color: C.ink, fontWeight: 500, lineHeight: 1.5, whiteSpace: "pre-line", marginBottom: 22, paddingLeft: 26, borderLeft: `6px solid ${C.line}` }}>{t}</div></Enter>
        ))}
      </div>
      {say("每次都要翻好多網站…", 110)}
    </SceneOut>
  );
};

// ===== 3. LLM Wiki =====
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const cards: [string, string, string][] = [["第 1 層", "sources/", "原始來源\nPDF、網頁、家裡的紀錄\nLLM 只讀不改"], ["第 2 層", "wiki/", "Markdown 頁面\nLLM 撰寫、維護\n頁面之間互相連結"], ["第 3 層", "schema.json", "規則\n有哪些頁面、哪些欄位\n由人來決定"]];
  const ops: [string, string][] = [["Ingest", "匯入新來源"], ["Query", "根據 wiki 回答"], ["Lint", "定期健康檢查"]];
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      <Heading kicker="做法" title="參考 Karpathy 的 LLM Wiki" hi="LLM Wiki" />
      <Enter delay={24} style={{ position: "absolute", left: 120, top: 280, width: 1680 }}>
        <div style={{ fontSize: 36, color: C.dim, lineHeight: 1.5 }}>讓 LLM 先把來源讀完，整理成互相連結、持續維護的 wiki，而不是每次發問才臨時翻資料。</div>
      </Enter>
      {cards.map(([k, t, d], i) => (
        <React.Fragment key={t}>
          {sfx("tick", 58 + i * 14, 0.4)}
          <Enter delay={60 + i * 14} style={{ position: "absolute", left: 120 + i * 590, top: 400, width: 500 }}>
            <Card style={{ height: 270 }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.heroInk }}>{k}</div>
              <div style={{ fontSize: 50, fontWeight: 900, color: C.ink, fontFamily: theme.fonts.mono, margin: "6px 0 10px" }}>{t}</div>
              <div style={{ fontSize: 28, color: C.dim, lineHeight: 1.45, whiteSpace: "pre-line" }}>{d}</div>
            </Card>
          </Enter>
          {i < 2 && <Enter delay={68 + i * 14} style={{ position: "absolute", left: 120 + i * 590 + 512, top: 500, fontSize: 56, color: C.line, fontWeight: 900 }}>→</Enter>}
        </React.Fragment>
      ))}
      <Enter delay={190} style={{ position: "absolute", left: 790, top: 735, fontSize: 32, fontWeight: 700, color: C.dim }}>三個操作</Enter>
      {ops.map(([a, b], i) => (
        <React.Fragment key={a}>
          {sfx("pop", 205 + i * 10, 0.3)}
          <Enter delay={206 + i * 10} cfg="bouncy" style={{ position: "absolute", left: 790 + i * 340, top: 795 }}>
            <Card style={{ padding: "18px 26px", width: 310 }}>
              <div style={{ fontSize: 40, fontWeight: 900, color: C.ink, fontFamily: theme.fonts.mono }}>{a}</div>
              <div style={{ fontSize: 26, color: C.dim }}>{b}</div>
            </Card>
          </Enter>
        </React.Fragment>
      ))}
      {say("wiki 是 LLM 寫的喵", 150)}
    </SceneOut>
  );
};

// ===== 4. 範圍 =====
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const stats: [number, string, string][] = [[8, "個", "台灣常見品種"], [2, "個", "協會：CFA、TICA"], [17, "項", "飲食禁忌"], [34, "頁", "wiki 頁面，互相連結"]];
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      <Heading kicker="範圍" title="依助教建議：先做小、做紮實" hi="先做小、做紮實" />
      <Enter delay={24} style={{ position: "absolute", left: 120, top: 280 }}>
        <div style={{ fontSize: 36, color: C.dim }}>原本想收錄全球 70–100 個品種，第一版縮小成：</div>
      </Enter>
      {stats.map(([n, u, d], i) => (
        <React.Fragment key={u}>
          {sfx("tick", 44 + i * 10, 0.4)}
          <Enter delay={46 + i * 10} style={{ position: "absolute", left: 120 + i * 425, top: 380, width: 390 }}>
            <Card style={{ height: 270, padding: "30px 34px" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <Counter to={n} delay={52 + i * 10} style={{ fontSize: 130, fontWeight: 900, color: i === 2 ? C.hero : C.ink, lineHeight: 1 }} />
                <span style={{ fontSize: 38, fontWeight: 700, color: C.ink }}>{u}</span>
              </div>
              <div style={{ fontSize: 30, color: C.dim, marginTop: 18 }}>{d}</div>
            </Card>
          </Enter>
        </React.Fragment>
      ))}
      <Enter delay={150} style={{ position: "absolute", left: 790, top: 740, width: 1010 }}>
        <div style={{ fontSize: 34, color: C.ink, lineHeight: 1.5 }}>重點放在示範：<b>新增一筆來源後，頁面怎麼跟著更新</b>。</div>
      </Enter>
      {say("小而完整，比大而空洞好", 120)}
    </SceneOut>
  );
};

// ===== 5. 網站導覽 =====
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const segs: { from: number; to: number; card: [string, string]; line: string }[] = [
    { from: 0, to: 170, card: ["首頁", "3D 拉鐵當導覽員：拖著轉、點他會跳，還會說話。"], line: "這是我的首頁！" },
    { from: 170, to: 325, card: ["品種頁", "8 個品種都用同一套欄位：外觀、性格、照顧重點、遺傳疾病，CFA／TICA 認可一目了然。"], line: "8 個品種都整理好了" },
    { from: 325, to: dur, card: ["飲食禁忌", "17 項：為什麼不能吃、中毒症狀、注意事項，每項再加一句「拉鐵提醒」。"], line: "人的食物我一律不碰" },
  ];
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      <Heading kicker="網站" title="喵基百科長這樣" hi="喵基百科" />
      <During from={0} to={175}><Fade dur={175}><Browser src="home_full" width={BW} height={BH} style={BROWSER} delay={6} scroll={[40, 160, 0, 560]} /></Fade></During>
      <During from={165} to={330}><Fade dur={165}><Browser src="breed" width={BW} height={BH} style={BROWSER} delay={0}><Highlight x={946} y={105} w={316} h={558} delay={50} /></Browser></Fade></During>
      <During from={320} to={dur}><Browser src="food_allium" width={BW} height={BH} style={BROWSER} delay={0}><Highlight x={178} y={203} w={1084} h={86} delay={40} /></Browser></During>
      {segs.map((s, i) => (
        <During key={i} from={s.from} to={s.to}>
          {sfx("tick", 8, 0.35)}
          <Fade dur={s.to - s.from}>
            <div style={leftCol}>
              <Enter delay={10}><Card>
                <div style={{ fontSize: 44, fontWeight: 900, color: C.ink, marginBottom: 10 }}>{s.card[0]}</div>
                <div style={{ fontSize: 32, color: C.dim, lineHeight: 1.55 }}>{s.card[1]}</div>
              </Card></Enter>
            </div>
            {say(s.line, 24)}
          </Fade>
        </During>
      ))}
    </SceneOut>
  );
};

// ===== 6. 家裡的貓 =====
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const pics: [string, string?, string?][] = [["latte_stand", "拉鐵"], ["latte_belly"], ["latte_shelf", undefined, "38% 50%"], ["mui_face", "Mui"], ["mui_yawn", undefined, "45% 50%"], ["mui_ball"]];
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      <Heading kicker="主角" title="家裡的兩隻貓：拉鐵和 Mui" hi="拉鐵和 Mui" />
      {pics.map(([src, label, pos], i) => (
        <React.Fragment key={src}>
          {sfx("pop", 28 + i * 6, 0.25)}
          <Photo src={src} label={label} pos={pos} w={330} h={345} delay={30 + i * 6} zoomIn={i % 2 === 0} style={{ left: 780 + (i % 3) * 350, top: 270 + Math.floor(i / 3) * 370 }} />
        </React.Fragment>
      ))}
      <div style={leftCol}>
        <Enter delay={60}><Card style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.ink }}>拉鐵</div>
          <div style={{ fontSize: 30, color: C.dim, lineHeight: 1.55 }}>10 歲的英國短毛貓，家裡的貓大哥。一聽到「魚」就從睡夢中醒來。</div>
        </Card></Enter>
        <Enter delay={72}><Card>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.ink }}>Mui</div>
          <div style={{ fontSize: 30, color: C.dim, lineHeight: 1.55 }}>灰色虎斑、綠眼睛，個性仙女飄飄。</div>
        </Card></Enter>
      </div>
      {say("3D 的我是照著照片做的", 110)}
    </SceneOut>
  );
};

// ===== 7. Ingest 示範 =====
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const steps = ["讀取來源", "抽出重點", "找出相關頁面", "逐頁修改", "寫入 log.md"];
  const at = [0, 90, 180, 270, 380];
  const cur = at.filter(a => f >= a).length - 1;
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      {at.slice(1).map(a => <React.Fragment key={a}>{sfx("tick", a - 2, 0.4)}</React.Fragment>)}
      {sfx("chime", 392, 0.35)}
      <Heading kicker="Ingest" title="新增一筆來源，wiki 怎麼跟著更新？" hi="跟著更新" />
      <During from={0} to={185}><Fade dur={185}><Browser src="ingest_1" width={BW} height={BH} style={BROWSER} delay={6} scroll={[60, 170, 0, 330]} /></Fade></During>
      <During from={175} to={385}><Fade dur={210}><Browser src="ingest_3" width={BW} height={BH} style={BROWSER} scroll={[20, 200, 120, 630]} /></Fade></During>
      <During from={375} to={dur}><Browser src="ingest_4" width={BW} height={BH} style={BROWSER} scroll={[0, 70, 420, 740]} /></During>
      <div style={{ position: "absolute", left: 120, top: 290 }}>
        {steps.map((s, i) => {
          const on = i === cur, done = i < cur;
          return (
            <Enter key={s} delay={14 + i * 5} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 700, color: on ? C.ink : done ? C.dim : C.line }}>
                <div style={{ width: 56, height: 56, borderRadius: 28, display: "grid", placeItems: "center", fontSize: 28, fontWeight: 900, background: on ? C.hero : done ? C.soft : C.panel, color: on ? "#FFFBF5" : done ? C.heroInk : C.dim, border: `2px solid ${on ? C.hero : C.line}`, transform: `scale(${on ? 1.08 : 1})` }}>{done ? "✓" : i + 1}</div>
                {s}
              </div>
            </Enter>
          );
        })}
      </div>
      <During from={0} to={385}><Fade dur={385}>{say("例子：FDA 的百合文章", 30)}</Fade></During>
      <During from={385} to={dur}>{say("一筆來源，改了 8 個頁面！", 4)}</During>
    </SceneOut>
  );
};

// ===== 8. 拉鐵式問答 =====
export const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const pts = ["從 index.md 找出相關的 wiki 頁面", "只把那幾頁交給 LLM（Agnes AI）", "用拉鐵的口吻回答，\n附上他翻過的頁面"];
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      <Heading kicker="Query" title="拉鐵式問答：先翻 wiki 再回答" hi="先翻 wiki" />
      <Browser src="ask_onion" width={BW} height={BH} style={BROWSER} delay={6} zoom={[110, 200, 1.32, 560, 470]} />
      <div style={leftCol}>
        {pts.map((t, i) => (
          <React.Fragment key={t}>
            {sfx("tick", 38 + i * 26, 0.35)}
            <Enter delay={40 + i * 26} style={{ display: "flex", gap: 18, marginBottom: 26 }}>
              <div style={{ flex: "none", width: 52, height: 52, borderRadius: 26, display: "grid", placeItems: "center", fontSize: 26, fontWeight: 900, background: C.soft, color: C.heroInk }}>{i + 1}</div>
              <div style={{ fontSize: 34, color: C.ink, lineHeight: 1.45, fontWeight: 500, whiteSpace: "pre-line" }}>{t}</div>
            </Enter>
          </React.Fragment>
        ))}
      </div>
      {sfx("pop", 238, 0.35)}
      <Enter delay={240} cfg="bouncy" style={{ position: "absolute", left: 790, top: 1018 - 64 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: C.sageSoft, color: "#4F6B52", border: `2px solid ${C.sage}`, borderRadius: 999, padding: "8px 26px", fontSize: 30, fontWeight: 700 }}><svg width="26" height="30" viewBox="0 0 26 30"><rect x="2" y="12" width="22" height="16" rx="4" fill="#4F6B52"/><path d="M7 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="#4F6B52" stroke-width="3"/></svg>不保存任何提問和回答</div>
      </Enter>
      {say("問我就對了喵", 70)}
    </SceneOut>
  );
};

// ===== 9. Lint =====
export const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const pts: [string, string][] = [["程式檢查", "缺欄位、斷鏈、孤兒頁"], ["LLM 檢查", "頁面矛盾、過時的說法"], ["log.md", "每次修改都記一筆"]];
  return (
    <SceneOut dur={dur}>
      {sfx("whoosh", 0, 0.3)}
      <Heading kicker="Lint" title="定期幫 wiki 做健康檢查" hi="健康檢查" />
      <During from={0} to={175}><Fade dur={175}><Browser src="lint" width={BW} height={BH} style={BROWSER} delay={6} scroll={[60, 160, 0, 260]} /></Fade></During>
      <During from={165} to={dur}><Browser src="log" width={BW} height={BH} style={BROWSER} /></During>
      <div style={leftCol}>
        {pts.map(([a, b], i) => (
          <React.Fragment key={a}>
            {sfx("tick", 34 + i * (i === 2 ? 80 : 22), 0.35)}
            <Enter delay={36 + i * (i === 2 ? 80 : 22)}><Card style={{ marginBottom: 18, padding: "20px 28px" }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: C.ink, fontFamily: i === 2 ? theme.fonts.mono : undefined }}>{a}</div>
              <div style={{ fontSize: 30, color: C.dim }}>{b}</div>
            </Card></Enter>
          </React.Fragment>
        ))}
      </div>
      {say("有問題我馬上抓出來", 90)}
    </SceneOut>
  );
};

// ===== 10. 結尾 =====
export const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const lp = useIn(0, "bouncy");
  const out = interpolate(f, [dur - 24, dur - 2], [1, 0], { ...clamp, easing: theme.ease.in });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {sfx("whoosh", 0, 0.3)}{sfx("boing", 18, 0.45)}{sfx("chime", 70, 0.35)}{sfx("boing", 198, 0.4)}
      <div style={{ position: "absolute", left: 150, bottom: 40, opacity: lp, transform: `translateY(${interpolate(lp, [0, 1], [120, 0])}px)` }}>
        <Latte height={700} jumps={[20, 200]} />
      </div>
      <Bubble text="有空來找我玩喵！" delay={40} size={46} style={{ left: 640, top: 210 }} />
      <Enter delay={50} style={{ position: "absolute", left: 900, top: 330 }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: C.ink, letterSpacing: "0.06em", lineHeight: 1.1 }}>喵基百科</div>
        <div style={{ fontSize: 36, fontWeight: 500, color: C.dim, letterSpacing: "0.3em" }}>MeowPedia</div>
      </Enter>
      <Enter delay={72} cfg="bouncy" style={{ position: "absolute", left: 900, top: 560 }}>
        <div style={{ display: "inline-block", background: C.hero, color: "#FFFBF5", borderRadius: 999, padding: "18px 44px", fontSize: 50, fontWeight: 700, fontFamily: theme.fonts.mono, boxShadow: `0 0 60px ${C.glow}`, transform: `scale(${1 + Math.sin(f / 22) * 0.012})` }}>meowpedia-five.vercel.app</div>
      </Enter>
      <Enter delay={95} style={{ position: "absolute", left: 905, top: 690 }}>
        <div style={{ fontSize: 34, color: C.ink, fontWeight: 700 }}>政大資科三 劉昭緯</div>
        <div style={{ fontSize: 28, color: C.dim, marginTop: 8 }}>「生成式 AI：文字與圖像生成的原理與實務」期末專案</div>
      </Enter>
      <Enter delay={120} style={{ position: "absolute", left: 905, top: 880 }}>
        <div style={{ fontSize: 24, color: C.dim }}>內容僅供參考，不能取代獸醫診斷。</div>
      </Enter>
    </AbsoluteFill>
  );
};
