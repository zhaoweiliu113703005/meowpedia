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
python build.py   # schema.json + wiki/*.md → dist/index.html（網站）、wiki/index.md、api/_wiki.json、preview/latte_preview.html
```
流程：讀 `schema.json` → 載入每個 `track: true` 頁面的 wiki 檔 → 檢查欄位（未知欄位、缺欄位、斷鏈、待建立會印出警告）→ 重建 `wiki/index.md` → 內嵌成單一 HTML。不需要安裝任何套件。
改完記得重新 build，並把 `dist/index.html`、`api/_wiki.json` 一起 commit；push 到 main 後 Vercel 會自動部署 `dist/`。

## 問答（Query）：拉鐵 × LLM
網站的「問答」頁把問題送到 `/api/ask`（`api/ask.py`，Vercel Python serverless function）：
1. 讀 `api/_wiki.json`（build 產生，只含 `track: true` 的頁面），用關鍵字從 index.md 找出最相關的 3 頁
2. 組 prompt：system＝`api/latte_prompt.md`（拉鐵的說話規則）＋ `wiki/cats/latte.md`；user＝index.md ＋ 相關頁面原文 ＋ 問題
3. 呼叫 Agnes AI（OpenAI 相容 API，模型 `agnes-3.0-flash`）
4. 回答裡的 `[[slug]]` 由網站轉成連結；連不上 LLM 時，改用瀏覽器裡的關鍵字版本回答

金鑰放在 Vercel → Settings → Environment Variables 的 `AGNES_API_KEY`，不寫進程式碼。打開 `/api/ask` 可以看到 `"ready": true/false`（只顯示有沒有設定，不顯示金鑰）。
想改拉鐵的口吻，改 `api/latte_prompt.md`；想改他的個性，改 `wiki/cats/latte.md` 再 build。

## 三個操作在 repo 裡的位置
- **Ingest**：原始檔放 `sources/`（清單在 `sources/SOURCES.md`）→ 來源摘要 `wiki/summaries/` → 更新相關頁面 → `wiki/log.md` 加一列
- **Query**：`api/ask.py`；好答案用 `python tools/file_answer.py <id> "<問題>"` 存成 `wiki/answers/`，校對後 build
- **Lint**：`python build.py` 會印出欄位、斷鏈、孤兒頁警告；LLM 檢查的結果寫在 `wiki/lint.md`

## 其他檔案
- `src/index.template.html`：網站模板（CSS + JS，hash 路由）
- `src/site.js`：非頁面資料（協會清單、拉鐵台詞、來源更新示範、品種照片出處）
- `src/latte3d.js`：3D 拉鐵（Three.js）
- `vendor/three.r128.min.js`：Three.js r128
- `dist/index.html`：建置後的單一檔案網站

內容僅供參考，不能取代獸醫診斷。品種照片來自 Wikimedia Commons（CC 授權，出處見各品種頁）。
