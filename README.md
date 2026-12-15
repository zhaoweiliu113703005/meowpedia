# 喵基百科 MeowPedia

以 LLM Wiki 模式打造的中文貓咪知識庫：台灣常見 8 個品種 × CFA、TICA，加上貓咪飲食禁忌與「新增來源 → 頁面更新」示範。

線上版：https://meowpedia-five.vercel.app

## 開發
```
python3 build.py   # src/ → dist/index.html（網站）、preview/latte_preview.html（3D 拉鐵預覽）
```
改完記得重新 build，並把 `dist/index.html` 一起 commit；push 到 main 後 Vercel 會自動部署 `dist/`。

## 結構
- `src/index.template.html`：網站模板（CSS + JS，hash 路由）
- `src/data.js`：品種、飲食禁忌、概念頁、log、ingest 示範資料
- `src/latte3d.js`：3D 拉鐵（Three.js）
- `vendor/three.r128.min.js`：Three.js r128
- `dist/index.html`：建置後的單一檔案網站

內容僅供參考，不能取代獸醫診斷。品種照片來自 Wikimedia Commons（CC 授權，出處見各品種頁）。
