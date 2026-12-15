// MeowPedia 網站的非頁面資料（頁面內容在 wiki/*.md，由 build.py 依 schema.json 讀入）
// ASSOC：協會順序（品種頁 rec 的 [CFA, TICA]）｜LATTE_LINES：戳 3D 拉鐵時的台詞｜DEMOS：來源更新示範｜PHOTOS：品種照片（Wikimedia Commons）

const ASSOC=["CFA","TICA"];

// 戳 3D 拉鐵時，他會說的話（第一句固定是自我介紹）
const LATTE_LINES = ["嗨，我是拉鐵","有魚嗎？","誰說魚？我醒了","本大哥餓了","飯呢？快點啦","肉泥交出來","氣球！我的！","蝗蟲！哪裡哪裡？","冠軍賽開打了沒？","我愛自動貓砂機","叫我大哥","戳什麼戳，拿魚來","逗貓棒咧？","人的食物？我不吃","百合離我遠一點","梳毛時間到了沒？"];

// Ingest 示範：新增一筆來源後，哪些頁面被改、改了什麼
const DEMOS = [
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
