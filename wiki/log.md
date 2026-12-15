# log.md

> LLM 每次 ingest／lint 後在表格最上面加一列（新的在上）。build.py 會讀這張表產生網站的 log 頁。

| 時間 | 動作 | 變更內容 |
|---|---|---|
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
