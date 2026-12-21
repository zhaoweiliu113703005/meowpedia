# 喵基百科介紹影片（Remotion）

1 分 52 秒、1920×1080、30fps。拉鐵當旁白，介紹動機、LLM Wiki 做法、範圍、網站、家裡的貓、Ingest 示範、拉鐵式問答與 Lint。

## 素材（public/，不進 Git，可重新產生）
- `public/audio/`：`node scripts/gen-audio.mjs 42` 合成的背景音樂（90 BPM，一小節 80 格）與音效
- `public/latte/`：3D 拉鐵（src/latte3d.js）用無頭 Chrome 逐格截下的透明 PNG
- `public/shots/`：線上網站截圖（1440×900，2 倍以內）
- `public/pets/`：從 ../assets/pets 複製的生活照

## 指令
- `npm install`
- `npm run studio`：預覽
- `npm run render`：輸出 out/meowpedia-intro.mp4
