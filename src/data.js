// MeowPedia v2 — 依助教建議縮小範圍：台灣常見 8 個品種 × 2 個協會（CFA、TICA）＋ 貓咪飲食禁忌
// rec: [CFA, TICA]  1 = 認可, 0 = 不認可, null = 待查證
const ASSOC=["CFA","TICA"];
const BREEDS = [
{id:"british-shorthair",zh:"英國短毛貓",en:"British Shorthair",alias:["英短","藍貓（藍色個體俗稱）"],origin:"英國",era:"19 世紀",rec:[1,1],size:"中至大型，圓臉粗壯",weight:"約 4–8 kg",coat:"短毛，絨毛極厚",colors:"藍灰色最經典，亦有多種顏色",traits:["圓臉","銅色眼睛","厚實絨毛"],temper:"獨立、穩定、不太黏人，適合上班族與公寓。",care:"每週梳毛；容易發胖，要控制食量。",health:["[[hcm]]","[[pkd]]（與波斯貓雜交歷史有關）","肥胖"],related:["american-shorthair","scottish-fold","persian"],src:["CFA Breed Profile","TICA Breed Standard","Wikipedia: British Shorthair"]},
{id:"american-shorthair",zh:"美國短毛貓",en:"American Shorthair",alias:["美短"],origin:"美國",era:"隨移民船抵達北美，20 世紀初定型",rec:[1,1],size:"中至大型，結實",weight:"約 3.5–7 kg",coat:"短毛，厚實",colors:"銀色經典虎斑最具代表性",traits:["經典虎斑（牛眼紋）","強壯"],temper:"適應力強、友善，和小孩、其他寵物都處得來。",care:"梳毛需求低；控制體重。",health:["[[hcm]]","肥胖"],related:["british-shorthair","persian"],src:["CFA Breed Profile","TICA Breed Standard","Wikipedia: American Shorthair"]},
{id:"ragdoll",zh:"布偶貓",en:"Ragdoll",alias:["布娃娃貓"],origin:"美國加州",era:"1960 年代（Ann Baker）",rec:[1,1],size:"大型",weight:"約 4.5–9 kg",coat:"半長毛，不易打結",colors:"重點色，分 colorpoint／mitted／bicolor",traits:["藍眼","被抱起時全身放鬆"],temper:"非常黏人、溫順，常跟著主人走動。",care:"每週梳毛 2 次；體型大，貓砂盆與跳台要夠大。",health:["[[hcm]]（MYBPC3 突變，可做基因檢測）","膀胱結石"],related:["maine-coon","persian","siamese"],src:["CFA Breed Profile","TICA Breed Standard","Wikipedia: Ragdoll"]},
{id:"maine-coon",zh:"緬因貓",en:"Maine Coon",alias:["緬因庫恩貓"],origin:"美國緬因州",era:"19 世紀，自然形成",rec:[1,1],size:"大型，骨架粗壯",weight:"公貓約 6–9 kg／母貓約 4–6 kg",coat:"半長毛，防水層次毛",colors:"多種，棕色虎斑最經典",traits:["耳尖簇毛","蓬鬆長尾","大腳掌"],temper:"親人、聰明，被稱為「溫柔的巨人」。",care:"每週梳毛 2–3 次；需要較大活動空間。",health:["[[hcm]]（MYBPC3 突變，可做基因檢測）","脊髓性肌肉萎縮症（SMA）","髖關節發育不良"],related:["ragdoll","american-shorthair"],src:["CFA Breed Profile","TICA Breed Standard","Wikipedia: Maine Coon"]},
{id:"persian",zh:"波斯貓",en:"Persian",alias:["金吉拉（銀色系俗稱）","喜馬拉雅（重點色個體）"],origin:"伊朗（波斯），19 世紀於英國定型",era:"19 世紀",rec:[1,1],size:"中至大型，短身矮腳",weight:"約 3–5.5 kg",coat:"長毛，極易打結",colors:"幾乎所有顏色",traits:["扁臉（短鼻）","濃密長毛","圓眼"],temper:"安靜、溫和、喜歡固定作息，非常適合室內生活。",care:"每天梳毛；每天清潔淚痕；夏天注意散熱。",health:["[[pkd]]（PKD1 基因檢測可篩檢）","短頭顱症候群：呼吸道狹窄、淚溢","牙齒咬合不正"],related:["british-shorthair","american-shorthair","ragdoll"],src:["CFA Breed Profile","TICA Breed Standard","Wikipedia: Persian cat"]},
{id:"siamese",zh:"暹羅貓",en:"Siamese",alias:["泰國貓"],origin:"泰國",era:"古老品種，見於泰國古籍《貓經》",rec:[1,1],size:"中型，修長",weight:"約 2.5–5 kg",coat:"短毛",colors:"重點色（seal、chocolate、blue、lilac）",traits:["藍色杏仁眼","楔形頭","大耳"],temper:"非常愛講話、好動，需要大量陪伴。",care:"多陪玩；梳毛需求低。",health:["進行性視網膜萎縮（PRA）","類澱粉沉積症","氣喘"],related:["ragdoll"],src:["CFA Breed Profile","TICA Breed Standard","Wikipedia: Siamese cat"]},
{id:"scottish-fold",zh:"蘇格蘭折耳貓",en:"Scottish Fold",alias:["折耳貓"],origin:"英國蘇格蘭",era:"1961（母貓 Susie）",rec:[1,1],size:"中型，圓潤",weight:"約 3–6 kg",coat:"短毛或長毛",colors:"多種",traits:["耳朵向前折","圓臉"],temper:"溫和、適應力好。",care:"留意關節疼痛徵兆（跛行、不願跳、尾巴僵硬）。",health:["[[fold-osteochondrodysplasia]]：折耳基因同時影響全身軟骨，所有折耳個體都會受影響"],related:["british-shorthair","munchkin"],src:["CFA Breed Profile","TICA Breed Standard","Wikipedia: Scottish Fold"],note:"折耳基因與骨軟骨發育不良直接相關，部分歐洲協會已因動物福利理由不承認此品種。"},
{id:"munchkin",zh:"曼赤肯貓",en:"Munchkin",alias:["短腿貓"],origin:"美國路易斯安那州",era:"1983",rec:[0,1],size:"小至中型，短腿",weight:"約 2.5–4 kg",coat:"長毛或短毛",colors:"多種",traits:["短腿（顯性遺傳的軟骨發育不全）"],temper:"好奇、愛玩。",care:"避免太高的跳台；控制體重以保護脊椎與關節。",health:["脊椎前凸（lordosis）","漏斗胸","關節炎風險（仍有爭議）"],related:["scottish-fold"],src:["TICA Breed Standard","CFA Breed List","Wikipedia: Munchkin cat"],note:"TICA 認可曼赤肯；CFA 的認可品種清單中沒有曼赤肯。這是兩個協會意見不同的例子，見[[associations]]。"}
];

// 飲食禁忌：lv 3 = 危急（立刻就醫）、2 = 高風險、1 = 避免
const FOODS = [
{id:"lily",zh:"百合花（含花粉、花瓶水）",lv:3,cat:"植物",why:"百合屬（Lilium）與萱草屬（Hemerocallis）對貓有強烈腎毒性，機轉尚未完全清楚。",sym:"嘔吐、流口水、食慾不振，1–3 天內可能出現急性腎衰竭。",amount:"舔到花粉或喝到花瓶水就可能中毒。",tw:"節慶花束、喜宴與告別式花籃常有百合；家裡有貓最好不要擺。",src:["ASPCA Animal Poison Control","Cornell Feline Health Center"]},
{id:"acetaminophen",zh:"人用止痛藥（普拿疼／乙醯胺酚）",lv:3,cat:"藥物",why:"貓的肝臟缺乏代謝這類藥物的酵素（葡萄糖醛酸化能力很弱），藥物會破壞紅血球與肝臟。",sym:"牙齦發紫或咖啡色、呼吸困難、臉和腳掌水腫。",amount:"一般人吃的一顆就可能致命。布洛芬等消炎止痛藥同樣危險。",tw:"不要自己拿家裡的退燒藥、止痛藥給貓吃。",src:["獸醫毒理學教科書","Merck Veterinary Manual"]},
{id:"allium",zh:"洋蔥、大蒜、青蔥、韭菜",lv:2,cat:"蔬菜",why:"蔥屬（Allium）植物會破壞紅血球，造成溶血性貧血。ASPCA 指出貓比狗更容易受影響。",sym:"虛弱、牙齦蒼白、尿液變深、呼吸急促；症狀可能幾天後才出現。",amount:"煮熟、乾燥、粉末都有毒，長期少量也會累積。",tw:"滷汁、湯、炒菜、肉燥、嬰兒副食品常含洋蔥或蒜，不要分給貓吃。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"chocolate",zh:"巧克力、咖啡、茶（含奶茶）",lv:2,cat:"飲料／零食",why:"含甲基黃嘌呤（咖啡因、可可鹼），會刺激神經與心臟。",sym:"嘔吐、腹瀉、過度口渴、躁動、心律不整、顫抖、癲癇。",amount:"黑巧克力與咖啡粉的濃度最高，最危險。",tw:"手搖飲、咖啡渣、巧克力餅乾要放好。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"alcohol",zh:"酒精與生麵團",lv:2,cat:"飲料／零食",why:"酒精吸收很快；生麵團在胃裡會繼續發酵膨脹並產生酒精。",sym:"嘔吐、走路不穩、呼吸困難、顫抖，嚴重時昏迷。",amount:"貓體型小，少量就有危險。",tw:"含酒的料理（燒酒雞、麻油雞）也不要給。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"essential-oil",zh:"精油（茶樹油、柑橘油等）",lv:2,cat:"居家用品",why:"和止痛藥一樣，貓難以代謝精油中的許多成分。",sym:"流口水、嘔吐、走路不穩、呼吸困難。",amount:"直接接觸、舔毛、長時間吸入擴香都可能出問題。",tw:"擴香機、防蚊液、清潔劑要注意成分。",src:["ASPCA Animal Poison Control"]},
{id:"grape",zh:"葡萄、葡萄乾",lv:1,cat:"水果",why:"會造成腎損傷，目前主要在狗身上證實；ASPCA 推測毒性成分是酒石酸。貓的研究資料較少。",sym:"嘔吐、腹瀉、尿量減少。",amount:"中毒劑量個體差異大，最好完全避免。",tw:"麵包、穀片裡的葡萄乾也算。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"xylitol",zh:"木糖醇",lv:1,cat:"零食",why:"在狗身上會造成低血糖與肝損傷；貓的證據較少，但仍建議避免。",sym:"嘔吐、無力、走路不穩，嚴重時癲癇。",amount:"口香糖、無糖糖果、牙膏常含木糖醇。",tw:"人用牙膏不能拿來幫貓刷牙。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"milk",zh:"牛奶與乳製品",lv:1,cat:"飲料／零食",why:"成貓體內乳糖酶很少，無法好好消化乳糖。",sym:"腹瀉、脹氣、腸胃不適。",amount:"不是毒，但多數成貓喝了會拉肚子。",tw:"想給奶請選寵物專用無乳糖貓奶。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"raw",zh:"生肉、生蛋、骨頭",lv:1,cat:"肉類",why:"可能有沙門氏菌、大腸桿菌；生蛋白會干擾維生素吸收；骨頭可能刺傷或阻塞腸胃。",sym:"嘔吐、腹瀉、發燒；骨頭阻塞需要手術。",amount:"雞骨、魚刺特別容易碎裂。",tw:"吃剩的雞腿骨、魚刺要丟進有蓋垃圾桶。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"salty",zh:"過鹹的食物",lv:1,cat:"零食",why:"大量鹽分會造成過度口渴、多尿，嚴重時鈉離子中毒。",sym:"嘔吐、腹瀉、顫抖、發燒。",amount:"洋芋片、鹹酥雞、泡麵湯都太鹹。",tw:"人吃的調味食物都不適合分給貓。",src:["ASPCA: People Foods to Avoid Feeding Your Pets"]},
{id:"dog-food",zh:"長期用狗飼料代替貓飼料",lv:1,cat:"飲食習慣",why:"貓是嚴格肉食動物，需要足量的牛磺酸，狗飼料的配方通常不夠。",sym:"長期牛磺酸不足會造成擴張型心肌病與視網膜退化。",amount:"偶爾偷吃一口沒關係，長期當主食才有問題。",tw:"貓狗一起養時，飯碗要分開放。",src:["Cornell Feline Health Center"]},
{id:"raw-fish",zh:"長期大量餵生魚",lv:1,cat:"肉類",why:"部分生魚含有會分解維生素 B1 的酵素（硫胺素酶）。",sym:"長期 B1 不足會出現神經症狀：走路不穩、抽搐。",amount:"偶爾吃煮熟的魚沒問題，問題在長期以生魚為主食。",tw:"生魚片也不建議餵。",src:["Merck Veterinary Manual"]}
];

const CONCEPTS = [
{id:"associations",title:"CFA 與 TICA：兩大貓協會",sum:"本站收錄兩個協會的認可狀態，並標出意見不同的地方。",body:`
| 協會 | 全名 | 成立 | 特色 |
|---|---|---|---|
| CFA | Cat Fanciers' Association | 1906，美國 | 歷史最久的大型協會之一，接受新品種較保守 |
| TICA | The International Cat Association | 1979，美國 | 接受新品種較積極，以基因登錄為主 |

**兩個協會意見不同的例子**
- [[munchkin]]：TICA 認可，CFA 不認可。

其他 7 個品種兩個協會都認可。之後若加入 FIFe、WCF 等歐洲協會，[[scottish-fold]] 會出現更多分歧（部分歐洲協會因動物福利理由不承認）。這會是下一次 ingest 的示範重點。`},
{id:"diseases",title:"常見遺傳疾病",sum:"本站品種頁提到的遺傳疾病總覽。",body:`
### <span id="hcm"></span>肥厚性心肌病（HCM）
貓最常見的心臟病，心室壁變厚。[[maine-coon]] 與 [[ragdoll]] 已找到 MYBPC3 突變，可以做基因檢測；[[british-shorthair]]、[[american-shorthair]] 也常見。

### <span id="pkd"></span>多囊腎（PKD）
腎臟長出很多囊腫，最後導致腎衰竭。主要見於 [[persian]] 及有波斯血統的品種，如 [[british-shorthair]]。

### <span id="fold-osteochondrodysplasia"></span>骨軟骨發育不良
[[scottish-fold]] 的折耳來自一個影響全身軟骨的突變，所以所有折耳貓都會不同程度受影響。[[munchkin]] 的短腿同樣來自軟骨發育相關的突變。`},
{id:"emergency",title:"誤食時怎麼辦",sum:"發現貓咪吃到危險東西時的處理步驟。",body:`
1. **先把東西拿走**，確認貓咪還有沒有再吃。
2. **記下三件事**：吃了什麼（拍下包裝或成分）、大概吃多少、什麼時候吃的。
3. **立刻聯絡動物醫院**，晚上請找 24 小時急診。
4. **不要自己催吐**：用鹽水、雙氧水催吐對貓很危險，要由獸醫處理。
5. 有些毒性（如 [[food:lily]]、[[food:allium]]）症狀會延遲出現，**沒症狀也要就醫**。`}
];

const LOG = [
["2026-12-14 22:30","ingest","匯入 ASPCA「People Foods to Avoid Feeding Your Pets」→ 新增 8 個飲食禁忌頁；更新「洋蔥、大蒜」頁（貓比狗更敏感）、「葡萄」頁（酒石酸推測）；同步更新 index.md"],
["2026-12-14 22:10","scope","依助教建議縮小範圍：品種由 36 種收斂為台灣常見 8 種，協會由 4 個收斂為 CFA、TICA"],
["2026-12-14 21:50","ingest","匯入 CFA 品種清單 → 曼赤肯頁「CFA 認可」由待查證改為不認可；同步更新「CFA 與 TICA」概念頁"],
["2026-11-30 21:10","ingest","第一版：36 個品種頁、6 個概念頁"],
["2026-11-28 19:40","init","建立 wiki schema（YAML frontmatter 欄位定義）與 Git repo"]
];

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
