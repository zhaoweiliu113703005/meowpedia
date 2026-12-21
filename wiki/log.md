# log.md

> LLM 每次 ingest／lint 後在表格最上面加一列（新的在上）。build.py 會讀這張表產生網站的 log 頁。

| 時間 | 動作 | 變更內容 |
|---|---|---|
| 2026-12-21 23:40 | 修改 | [[latte]]、[[mui]] 個人頁不再顯示「待補」：還沒寫到的欄位和段落直接不顯示；拉鐵健康拿掉「其他健康紀錄：待補」一列。關於頁拿掉「主角：拉鐵」和「做法」到「評估方式」。 |
| 2026-12-21 23:20 | 修改 | [[latte]] 品種填上英國短毛貓、相關頁面加 [[british-shorthair]]（家裡確認）；[[mui]] 眼睛填上綠眼（家裡提供的照片，家裡確認）。 |
| 2026-12-21 23:00 | 修改 | [[latte]]、[[mui]] 個人頁各加 6 張家裡提供的生活照（[[src:home-records]]；縮小並去除拍攝時間、地點等資訊，排除有拍到人或文字的照片）；Mui 的主照片換成清楚的正面照。網站配色改成低飽和暖調。 |
| 2026-12-21 16:40 | 修改 | 問答：回答用 OpenCC 轉成繁體；挑品種的問題把全部品種頁交給 LLM；「拉鐵翻了」只列回答有提到的頁面。網站：每頁有自己的分頁標題、加上分享預覽卡（Open Graph）、手機版品種照片調整對焦 |
| 2026-12-20 17:00 | 修改 | [[latte]] 的相關頁面拿掉緬因貓、布偶貓，[[mui]] 拿掉美國短毛貓：這些是建立頁面時依外型推測的，家裡的紀錄沒有寫品種，連過去會像在暗示品種 |
| 2026-12-20 16:30 | 修改 | 全站文字校對（以網站實際顯示的文字為準）：連結換成標題後出現的雙括號、重複字句改寫；統一「立刻就醫」「腸胃不適」等用詞；[[food:raw]] 的拉鐵提醒改成不暗示拉鐵會偷吃；[[mui]] 身分欄拿掉和特徵重複的「仙女飄飄」；[[diseases]] 註明曼赤肯貓和折耳的軟骨疾病不同；事實、數字和來源都沒改 |
| 2026-12-20 15:10 | 修改 | [[latte]] 照顧重點拿掉連到 [[food:raw-fish]] 的句子：拉鐵吃的是貓鮮魚肉，那句讀起來像在餵生魚（上次 lint 的建議不採用，wiki/lint.md 同步更新）；[[food:essential-oil]]、[[food:raw]] 的連結句改寫，避免和頁面標題重複 |
| 2026-12-20 14:40 | 修改 | 拿掉問答紀錄：為了保護提問者的隱私，問答不保存任何提問和回答，也不存回 wiki；刪除 schema.json 的 answer 頁面類型與 3 筆 PageSpec |
| 2026-12-19 23:55 | lint | LLM 檢查全部頁面，找到 22 個問題，記在 wiki/lint.md：已修正 11 項（[[emergency]]、[[food:lily]] 依 FDA 更新；[[british-shorthair]]、[[american-shorthair]] 刪掉「肥胖」；[[munchkin]] 加註爭議；[[true-lily]]、[[food:lily]] 補上台灣百合和金針花；補上 8 組缺少的連結），其餘待找新來源；程式檢查的孤兒頁由 11 頁降到 1 頁（[[food:dog-food]]） |
| 2026-12-19 23:30 | ingest | 補上 Ingest 第一步「來源摘要」：新增 [[src:fda-lilies]]（含和舊內容的差異對照）、[[src:aspca-people-foods]]、[[src:home-records]]；schema.json 新增 source 頁面類型 |
| 2026-12-15 20:00 | ingest | 匯入「家裡的日常紀錄」照片 2 張 → [[mui]] 補上本人照片（原本照片待提供）；[[latte]]、[[mui]] 加入兩貓合照 |
| 2026-12-15 19:30 | ingest | 匯入 FDA「Lovely Lilies and Curious Cats: A Dangerous Combination」（sources/2026-12-15-fda-lilies.pdf）→ schema.json 新增 5 個 PageSpec；新增 [[true-lily]]、[[food:lily-of-the-valley]]、[[food:gloriosa]]、[[food:calla-peace-lily]]、[[food:peruvian-lily]]；修改 [[food:lily]]：補上 0–12／12–24／24–72 小時時間軸、18 小時治療期限、整株有毒、狗不會腎衰竭，來源由未核對的 Cornell 改為 FDA；同步更新 index.md |
| 2026-12-15 19:00 | schema | 改為 LLM Wiki 三層架構：sources/（不可變來源）→ wiki/（每頁一個 Markdown，LLM 維護）→ schema.json（PageSpec，track:true 才發佈）；26 頁由原本的 data.js 搬到 wiki/，內容不變；網站與 index.md 改由 build.py 依 schema 產生 |
| 2026-12-15 18:30 | ingest | 匯入「家裡的日常紀錄」第二批（拉鐵的生日與喜好）→ 修改 [[latte]]：補上生日 2016-04-11、愛吃的肉泥與貓鮮魚肉、愛玩的玩具、喜歡梳毛、怕生但熟了黏人；照顧重點加入線與塑膠繩的安全提醒；[[food:salty]]、[[food:allium]] 的拉鐵提醒改為「本來就不吃人的食物」；同步更新 index.md |
| 2026-12-15 15:00 | ingest | 匯入「家裡的日常紀錄」→ 新增 [[latte]]、[[mui]] 兩頁；飲食禁忌 13 頁各加入一句「拉鐵提醒」（正文不變）；同步更新 index.md |
| 2026-12-14 22:30 | ingest | 匯入 ASPCA「People Foods to Avoid Feeding Your Pets」→ 新增 8 個飲食禁忌頁；更新「洋蔥、大蒜」頁（貓比狗更敏感）、「葡萄」頁（酒石酸推測）；同步更新 index.md |
| 2026-12-14 22:10 | scope | 依助教建議縮小範圍：品種由 36 種收斂為台灣常見 8 種，協會由 4 個收斂為 CFA、TICA |
| 2026-12-14 21:50 | ingest | 匯入 CFA 品種清單 → 曼赤肯頁「CFA 認可」由待查證改為不認可；同步更新「CFA 與 TICA」概念頁 |
| 2026-11-30 21:10 | ingest | 第一版：36 個品種頁、6 個概念頁 |
| 2026-11-28 19:40 | init | 建立 wiki schema（YAML frontmatter 欄位定義）與 Git repo |
