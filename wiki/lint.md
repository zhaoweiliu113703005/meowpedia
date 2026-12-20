# lint.md

> LLM 最近一次檢查：2026-12-19。讀過全部頁面、[[src:fda-lilies]] 和 ASPCA 網頁，找出程式規則抓不到的問題；能直接修的已經修好，其餘要先找到新來源。頁面之間沒有發現互相矛盾的說法。

| 類型 | 頁面 | 問題 | 處理 |
|---|---|---|---|
| 過時 | [[emergency]] | 說百合「症狀會延遲出現」，但 FDA 寫早期症狀 0–12 小時就會出現，晚出現的是腎臟受損；也沒寫要帶植物或照片就醫，而且沒有列來源 | 已修正：依 FDA 改寫第 3、5 步，來源補上 FDA |
| 過時 | [[food:lily]] | 寫「超過 18 小時」，FDA 原文是「18 小時或更久」 | 已修正：改成「18 小時以上」 |
| 根據不足 | [[british-shorthair]]、[[american-shorthair]] | 「肥胖」列在常見遺傳疾病底下，但肥胖不是遺傳疾病 | 已修正：從清單刪除（照顧重點本來就有寫控制體重） |
| 根據不足 | [[munchkin]] | 脊椎前凸、漏斗胸寫得像確定的品種疾病，關節炎卻有加註「仍有爭議」，輕重不一；短腿本身的軟骨發育不良反而沒寫 | 已修正：補上軟骨發育不良，兩項改成「是否比較常見仍有爭議」 |
| 資料缺口 | [[food:allium]] | ASPCA 有寫蔥屬會造成腸胃刺激，頁面的症狀漏了嘔吐、腹瀉 | 已修正 |
| 資料缺口 | [[true-lily]]、[[food:lily]] | 台灣最常見的台灣百合（野百合）和金針花（萱草）沒寫出來，兩種都屬於最危險的那一類 | 已修正：兩頁都補上 |
| 缺連結 | [[food:lily]]、[[food:acetaminophen]]、[[food:lily-of-the-valley]]、[[food:gloriosa]] | 都寫了「立刻就醫」，卻沒連到 [[emergency]] | 已修正 |
| 缺連結 | [[food:essential-oil]]、[[food:acetaminophen]] | 精油頁說「和止痛藥類似」卻沒互連 | 已修正：兩頁互連 |
| 缺連結 | [[food:raw-fish]]、[[food:raw]]、[[latte]] | 生魚和生肉兩頁內容相關卻沒互連；拉鐵愛吃魚，頁面也沒連到生魚 | 已修正生魚和生肉互連；[[latte]] 不連：他吃的是貓鮮魚肉，連到生魚頁會被誤會成餵生魚 |
| 缺連結 | [[british-shorthair]]、[[scottish-fold]] | 英短提到和波斯貓雜交卻沒連 [[persian]]；折耳提到歐洲協會不承認卻沒連 [[associations]] | 已修正 |
| 過時 | [[latte]] | 生日欄寫死「10 歲」，明年生日過後就會錯 | 已修正：刪掉年齡，只留生日 |
| 孤兒頁 | [[food:dog-food]] | build 檢查到沒有任何頁面連到這頁（原本有 11 頁，補連結和來源摘要後剩這一頁） | 待處理：新增貓營養或肥胖的概念頁時連過來 |
| 根據不足 | [[food:acetaminophen]]、[[food:dog-food]]、[[food:essential-oil]]、[[food:raw-fish]] | 列出的來源（Merck、Cornell、教科書）都還沒對照過原文 | 待處理：普拿疼先補 Cornell「Poisons」；狗飼料要另找講牛磺酸的來源（Cornell「Feeding Your Cat」沒提到）；精油、生魚的正確網址待查 |
| 根據不足 | [[food:allium]] | 「症狀可能過幾天才出現」在目前的 ASPCA 頁找不到 | 待處理：匯入 Merck 的蔥屬中毒條目後註明來源 |
| 根據不足 | [[ragdoll]] | 「膀胱結石」不在引用的品種標準裡；研究顯示是品種傾向，而且英短、波斯、折耳也有 | 待查證：找到原始論文後再決定怎麼寫 |
| 根據不足 | [[siamese]] | 「氣喘」寫得像定論，Cornell 的說法是可能比較容易，但還沒確切證實 | 待處理：匯入 Cornell「Feline Asthma」後改成保留的寫法 |
| 根據不足 | [[associations]]、[[diseases]] | 兩頁都沒有列來源，但裡面有成立年份、基因突變等事實 | 待處理：補 CFA、TICA 的官方頁，以及 Cornell 的 HCM、PKD 文章 |
| 缺頁 | [[british-shorthair]]、[[american-shorthair]]、[[munchkin]]、[[latte]] | 「控制體重、容易發胖」出現在四頁，卻沒有一頁專門講肥胖和體重管理 | 待處理：用 Cornell 的 Obesity 文章新增 obesity 概念頁 |
| 缺頁 | [[food:lily]]、[[true-lily]]、[[food:grape]]、[[food:peruvian-lily]] | 「腎衰竭、傷腎」散在好幾頁，卻沒有一頁說明腎臟病的徵兆；老貓常見的慢性腎病也值得寫 | 待處理：用 Cornell 的慢性腎病文章新增 kidney 概念頁 |
| 資料缺口 | [[diseases]] | 品種頁提到的 SMA、髖關節發育不良、短頭顱症候群、PRA、類澱粉沉積症，疾病總覽都沒有 | 待處理：補來源後新增，記得同步網站的錨點清單 |
| 資料缺口 | 8 個品種頁 | 品種的 CFA、TICA 來源網址都還沒確認，體重、起源等事實還沒對照原文 | 待處理：先完成 5 個品種的 CFA、TICA 頁面 |
| 資料缺口 | [[src:aspca-people-foods]] | ASPCA 清單裡的酪梨、柑橘、椰子、堅果還沒收錄 | 待處理：下一次 ingest |
