# 喵基百科 MeowPedia

以 LLM Wiki 模式打造的中文貓咪知識庫：台灣常見 8 個品種 × CFA、TICA，加上貓咪飲食禁忌與「新增來源 → 頁面更新」示範。

線上版：https://meowpedia-five.vercel.app

## 架構：LLM Wiki 三層
| 層 | 位置 | 誰負責 |
|---|---|---|
| 原始來源（不可變） | `sources/`（`sources/private/` 不進 Git） | 人類放入，LLM 只讀 |
| Wiki 頁面 | `wiki/`：每頁一個 Markdown（YAML front matter＋本文，以 `[[slug]]` 互相連結）、`wiki/log.md`、自動產生的 `wiki/index.md` | LLM 撰寫與維護 |
| 治理層 | `schema.json`：規則、頁面類型欄位、PageSpec 清單（`track: true` 才發佈；LLM 以 `track: false` 提議新頁面，人類改成 true 核准） | 人類 |

## 開發
```
python build.py   # schema.json + wiki/*.md → dist/index.html（網站）、wiki/index.md、preview/latte_preview.html
```
流程：讀 `schema.json` → 載入每個 `track: true` 頁面的 wiki 檔 → 檢查欄位（未知欄位、缺欄位、斷鏈、待建立會印出警告）→ 重建 `wiki/index.md` → 內嵌成單一 HTML。不需要安裝任何套件。
改完記得重新 build，並把 `dist/index.html` 一起 commit；push 到 main 後 Vercel 會自動部署 `dist/`。

## 其他檔案
- `src/index.template.html`：網站模板（CSS + JS，hash 路由）
- `src/site.js`：非頁面資料（協會清單、拉鐵台詞、來源更新示範、品種照片出處）
- `src/latte3d.js`：3D 拉鐵（Three.js）
- `vendor/three.r128.min.js`：Three.js r128
- `dist/index.html`：建置後的單一檔案網站

內容僅供參考，不能取代獸醫診斷。品種照片來自 Wikimedia Commons（CC 授權，出處見各品種頁）。
