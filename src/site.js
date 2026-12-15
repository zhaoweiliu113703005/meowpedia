// MeowPedia 網站的非頁面資料（頁面內容在 wiki/*.md，由 build.py 依 schema.json 讀入）
// ASSOC：協會順序（品種頁 rec 的 [CFA, TICA]）｜LATTE_LINES：戳 3D 拉鐵時的台詞｜DEMOS：來源更新示範｜PHOTOS：品種照片（Wikimedia Commons）

const ASSOC=["CFA","TICA"];

// 戳 3D 拉鐵時，他會說的話（第一句固定是自我介紹）
const LATTE_LINES = ["嗨，我是拉鐵","有魚嗎？","本大哥餓了","聽到魚我就醒了！","百合不能碰喔","飯呢？現在就要","氣球！我的！","蝗蟲在哪裡？","棒球冠軍賽開打沒？","自動貓砂機最棒","我是貓大哥，懂嗎","別戳了，給我魚","肉泥是本大哥的","逗貓棒拿來！","人的食物？不吃"];

// Ingest 示範：新增一筆來源後，哪些頁面被改、改了什麼
const DEMOS = [
{id:"cfa",title:"新增來源：CFA 認可品種清單",source:"CFA Breed List（cfa.org/breeds）",claims:["CFA 認可品種清單中沒有 Munchkin","英短、美短、布偶、緬因、波斯、暹羅、折耳皆在清單中"],
 changes:[
  {page:"munchkin",kind:"修改",diff:[["-","協會認可：CFA 待查證｜TICA ✓"],["+","協會認可：CFA ✗｜TICA ✓"],["+","備註：TICA 認可曼赤肯；CFA 的認可品種清單中沒有曼赤肯。"],["+","資料來源：CFA Breed List"]]},
  {page:"associations",kind:"修改",diff:[["+","兩個協會意見不同的例子：曼赤肯（TICA 認可，CFA 不認可）"]]},
  {page:"scottish-fold",kind:"修改",diff:[["-","協會認可：CFA 待查證｜TICA ✓"],["+","協會認可：CFA ✓｜TICA ✓"]]},
  {page:"index.md",kind:"修改",diff:[["-","曼赤肯貓 — 協會認可待查證"],["+","曼赤肯貓 — 僅 TICA 認可"]]},
  {page:"log.md",kind:"新增",diff:[["+","ingest｜CFA 品種清單 → 修改 3 頁，Lint 待查證 2 → 0"]]}
 ]},
{id:"aspca",title:"新增來源：ASPCA 人類食物清單",source:"ASPCA Animal Poison Control：People Foods to Avoid Feeding Your Pets",claims:["蔥屬（洋蔥、大蒜、韭菜）會破壞紅血球，貓比狗更容易受影響","葡萄、葡萄乾的毒性成分推測為酒石酸（研究以狗為主）","木糖醇會造成低血糖與肝損傷","成貓缺乏乳糖酶，乳製品會造成腹瀉"],
 changes:[
  {page:"food:allium",kind:"修改",diff:[["-","洋蔥、大蒜對貓狗都有毒。"],["+","會破壞紅血球造成溶血性貧血；ASPCA 指出貓比狗更容易受影響。"],["+","資料來源：ASPCA"]]},
  {page:"food:grape",kind:"修改",diff:[["-","葡萄會造成腎衰竭。"],["+","腎損傷主要在狗身上證實；ASPCA 推測毒性成分是酒石酸，貓的研究資料較少。"]]},
  {page:"food:xylitol",kind:"新增",diff:[["+","木糖醇：狗會低血糖與肝損傷；貓證據較少，仍建議避免。"]]},
  {page:"food:milk",kind:"新增",diff:[["+","牛奶與乳製品：成貓乳糖酶少，容易腹瀉。"]]},
  {page:"emergency",kind:"修改",diff:[["+","有些毒性（如百合、洋蔥）症狀會延遲出現，沒症狀也要就醫。"]]},
  {page:"index.md",kind:"修改",diff:[["+","飲食禁忌：新增 2 頁、修改 2 頁"]]},
  {page:"log.md",kind:"新增",diff:[["+","ingest｜ASPCA 人類食物清單 → 新增 2 頁、修改 4 頁"]]}
 ]},
{id:"home",title:"新增來源：家裡的日常紀錄",source:"家裡的日常紀錄（手動整理）",claims:["拉鐵：灰白雙色、半長毛、綠眼，胖胖的，是家裡的貓大哥","拉鐵很愛吃：一聽到「魚」就從睡夢中跳起來；看醫生前不吃飼料，看完馬上怒吃","拉鐵喜歡氣球、自動貓砂機，看到蝗蟲很興奮，還會看電視上的棒球冠軍賽","拉鐵曾做過鼻咽部阻塞手術","Mui：灰色虎斑貓，個性「仙女飄飄」，常拉肚子"],
 changes:[
  {page:"latte",kind:"新增",diff:[["+","拉鐵（Latte）— 網站導覽員・家裡的貓大哥"],["+","毛色：灰白雙色｜毛長：半長毛｜眼睛：綠眼｜體型：胖胖的"],["+","喜歡：魚、氣球、蝗蟲、電視上的棒球冠軍賽、自動貓砂機"],["+","健康紀錄：曾做過鼻咽部阻塞手術"],["+","照顧重點：很愛吃，魚要煮熟，見 [[food:raw-fish]]"],["+","品種、體重、年齡：待補（來源沒有寫，不猜測）"],["+","相關頁面：[[mui]]、[[maine-coon]]、[[ragdoll]]（同為半長毛）"],["+","資料來源：家裡的日常紀錄"]]},
  {page:"mui",kind:"新增",diff:[["+","Mui — 家裡的貓・仙女飄飄"],["+","毛色：灰色虎斑｜個性：仙女飄飄"],["+","健康紀錄：常拉肚子（原因待獸醫確認）"],["+","照顧重點：持續或反覆拉肚子請就醫；別給牛奶，見 [[food:milk]]"],["+","品種、體重、眼睛顏色：待補"],["+","資料來源：家裡的日常紀錄"]]},
  {page:"index.md",kind:"修改",diff:[["+","家裡的貓（2）：拉鐵 — 網站主角・貓大哥｜Mui — 仙女飄飄"]]},
  {page:"log.md",kind:"新增",diff:[["+","ingest｜家裡的日常紀錄 → 新增 2 頁、更新 index.md"]]}
 ]},
{id:"home2",title:"新增來源：拉鐵的生日與喜好",source:"家裡的日常紀錄（第二批，手動整理）",claims:["拉鐵生日是 2016 年 4 月 11 日（今年 10 歲）","喜歡吃肉泥、貓鮮魚肉，不吃人的食物","愛玩逗貓棒、細長條的棒子、咬起來有塑膠聲音的東西、線和塑膠繩","喜歡梳毛","怕陌生人，熟了之後會黏人"],
 changes:[
  {page:"latte",kind:"修改",diff:[["-","品種、體重、年齡：待補"],["+","生日：2016 年 4 月 11 日（10 歲）｜品種、體重：待補"],["-","喜歡：魚、氣球、蝗蟲、電視上的棒球冠軍賽、自動貓砂機"],["+","喜歡：魚、肉泥、貓鮮魚肉、逗貓棒、細長條的棒子、有塑膠聲音的東西、線、塑膠繩、梳毛、氣球、蝗蟲、棒球冠軍賽、自動貓砂機"],["+","個性：怕陌生人，熟了之後會黏人；不吃人的食物"],["+","照顧重點：線、塑膠繩只在有人陪時玩，玩完收好，懷疑吞下請就醫"],["+","照顧重點：肉泥是點心，要適量"],["+","小故事：很喜歡被梳毛"]]},
  {page:"food:salty",kind:"修改",diff:[["-","拉鐵提醒：本大哥再怎麼盯著你看，也別心軟分我。"],["+","拉鐵提醒：本大哥本來就不吃人的食物；鹹酥雞、洋芋片、泡麵湯都太鹹，別拿來試我。"]]},
  {page:"food:allium",kind:"修改",diff:[["-","拉鐵提醒：滷肉、炒菜再香，就別分給本大哥。"],["+","拉鐵提醒：滷肉、炒菜本大哥本來就不碰；裡面的洋蔥、大蒜、蔥對貓都有毒。"]]},
  {page:"index.md",kind:"修改",diff:[["-","拉鐵 — 網站主角・貓大哥"],["+","拉鐵 — 網站主角・貓大哥（10 歲）"]]},
  {page:"log.md",kind:"新增",diff:[["+","ingest｜家裡的日常紀錄（第二批）→ 修改 [[latte]]、2 個飲食禁忌頁、index.md"]]}
 ]},
{id:"fda",title:"新增來源：FDA 百合與貓",source:"FDA：Lovely Lilies and Curious Cats: A Dangerous Combination（sources/2026-12-15-fda-lilies.pdf）",claims:["真百合（百合屬）與萱草屬整株有毒，含花粉與花瓶水；毒素只影響貓","症狀時間軸：0–12 小時早期症狀、12–24 小時傷腎、24–72 小時腎衰竭","拖過 18 小時才治療，腎損傷通常無法恢復","鈴蘭（心律不整）與嘉蘭（多重器官衰竭）不傷腎但同樣危險，貓狗皆是","海芋、白鶴芋、六出花危害較小，通常自行緩解"],
 changes:[
  {page:"food:lily",kind:"修改",diff:[["-","嘔吐、流口水、食慾不振，1–3 天內可能出現急性腎衰竭。"],["+","0–12 小時：活動力下降、流口水、嘔吐；12–24 小時：開始傷腎；24–72 小時：腎衰竭。"],["+","拖過 18 小時才治療，腎損傷通常無法恢復。"],["+","整株有毒（莖、葉、花、花粉、花瓶水）；狗不會腎衰竭。"],["-","資料來源：ASPCA、Cornell Feline Health Center（未核對）"],["+","資料來源：FDA（2021-09-16）"]]},
  {page:"true-lily",kind:"新增",diff:[["+","schema.json：新增 PageSpec（track: true）"],["+","「真百合」與名字有百合的植物：三類危險程度對照表"]]},
  {page:"food:lily-of-the-valley",kind:"新增",diff:[["+","schema.json：新增 PageSpec（track: true）"],["+","鈴蘭：心律不整，可能危及生命；貓狗都危險"]]},
  {page:"food:gloriosa",kind:"新增",diff:[["+","schema.json：新增 PageSpec（track: true）"],["+","嘉蘭（火焰百合）：根與塊莖可造成多重器官衰竭"]]},
  {page:"food:calla-peace-lily",kind:"新增",diff:[["+","海芋、白鶴芋：草酸鈣結晶刺激口腔，通常自行緩解"]]},
  {page:"food:peruvian-lily",kind:"新增",diff:[["+","六出花：大量吃下才輕微腸胃不適；外觀像真百合，分不出來時當真百合處理"]]},
  {page:"index.md",kind:"修改",diff:[["+","飲食禁忌：新增 4 頁、修改 1 頁；概念：新增 1 頁"]]},
  {page:"log.md",kind:"新增",diff:[["+","ingest｜FDA 百合 → 新增 5 頁、修改 1 頁"]]}
 ]}
];

// 品種照片：Wikimedia Commons（依各檔案授權條款使用）
const PHOTOS={
"british-shorthair":["2/2d/Mystica_from_British_Empire_Cattery.jpg","BritishEmpire","CC BY-SA 3.0"],
"american-shorthair":["2/2a/Jewelkatz_Romeo_Of_Stalker-Bars.jpg","odin_aka_zero-one","CC BY-SA 3.0"],
"ragdoll":["6/64/Ragdoll_from_Gatil_Ragbelas.jpg","Simone Johnsson","CC BY-SA 2.0"],
"maine-coon":["8/87/M%C3%A2le_Black_Silver_Blotched_Tabby.jpeg","Wikimedia Commons 使用者","CC BY-SA 4.0"],
"persian":["8/81/Persialainen.jpg","Lajoma（Finnish Wikipedia）","CC BY-SA 3.0"],
"siamese":["1/16/Siamese_cat_Vaillante.JPG","Meekahoo","CC BY-SA 3.0"],
"scottish-fold":["b/ba/Scottish_Fold_-_CFF_cat_show_Heinola_2008-05-03_IMG_7882.JPG","Heikki Siltala","CC BY 3.0"],
"munchkin":["6/6e/Longhairedmunchkin.jpg","Sg0668commons","CC BY 3.0"]
};
