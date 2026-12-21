"""問答（Query）後端：Vercel Python serverless function，網址 /api/ask

LLM Wiki 的 Query 流程：
  ① 讀 index.md，用關鍵字找出和問題最相關的 wiki 頁面（最多 3 頁）
  ② 組 prompt：system＝拉鐵人設（api/latte_prompt.md）＋ wiki/cats/latte.md ＋ index.md ＋ 相關頁面原文
              user＝問題
     找不到相關頁面、問題也跟貓無關 → 直接婉拒，不呼叫 LLM（第二道鎖在 latte_prompt.md 第 8 條）
  ③ 呼叫 Agnes AI（OpenAI 相容 API，跟 Colab 筆記本用的同一個服務）
  ④ 回傳答案；答案裡的 [[slug]] 由網站轉成可以點的連結

資料：api/_wiki.json 由 python build.py 產生，只包含 schema.json 裡 track:true 的頁面。
金鑰：放在 Vercel 的環境變數 AGNES_API_KEY，不寫進程式碼、不出現在網頁裡。
（選用）AGNES_MODEL 換模型、AGNES_BASE_URL 換 API 位址（本機測試用）。
"""
import json
import os
import re
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler
from pathlib import Path

try:  # 簡轉繁：模型偶爾會冒出簡體字（例如「会」），輸出後再用 OpenCC 轉一次
    from opencc import OpenCC
    _CC = OpenCC("s2tw")
except Exception:  # 套件沒裝好也不要讓問答整個壞掉
    _CC = None

HERE = Path(__file__).parent
BASE_URL = os.environ.get("AGNES_BASE_URL", "https://apihub.agnes-ai.com/v1").rstrip("/")
MODEL = os.environ.get("AGNES_MODEL", "agnes-3.0-flash")
MAX_Q = 200
TOP_K = 3

# 問題裡常見、但頁面名稱裡沒有的說法 → 對應的頁面
SYNONYMS = {
    "food:acetaminophen": ["普拿疼", "止痛", "退燒", "感冒藥", "泰諾", "tylenol"],
    "food:chocolate": ["巧克力", "可可", "咖啡", "奶茶", "茶"],
    "food:allium": ["蔥", "蒜", "韭"],
    "food:milk": ["牛奶", "鮮奶", "乳糖", "喝奶", "乳製品", "起司", "優格"],
    "food:raw-fish": ["生魚", "生魚片", "壽司"],
    "food:raw": ["生肉", "生蛋", "生食"],
    "food:lily": ["百合", "花束", "插花", "花粉"],
    "true-lily": ["百合", "萱草"],
    "food:xylitol": ["木糖醇", "口香糖"],
    "food:grape": ["葡萄"],
    "food:alcohol": ["酒", "啤酒", "麵團"],
    "food:salty": ["鹽", "鹹", "零食", "洋芋片"],
    "food:essential-oil": ["精油", "擴香", "薰香"],
    "food:dog-food": ["狗飼料", "狗糧"],
    "emergency": ["誤食", "中毒", "吃到", "吞", "急救", "怎麼辦"],
    "diseases": ["疾病", "遺傳", "心臟", "腎", "關節", "hcm", "pkd"],
    "associations": ["協會", "cfa", "tica", "認證", "認可"],
    "mui": ["拉肚子", "腹瀉", "軟便"],
}

# 問句裡常見、沒有區辨力的兩字詞
STOP = {"可以", "什麼", "怎麼", "為什", "麼辦", "哪些", "比較", "一下", "這個", "那個", "有沒", "沒有", "如果", "因為", "可能", "需要", "我家", "你們", "請問", "知道", "一點", "喜歡"}

# 第一道鎖：wiki 找不到相關頁面、問題裡也沒有貓相關的字 → 不呼叫 LLM，直接婉拒（也省額度）
CAT_WORDS = ["貓", "喵", "拉鐵", "mui", "cat", "kitten", "獸醫", "飼料", "罐頭", "貓砂", "肉泥", "結紮", "疫苗", "毛球", "品種", "協會"]
GREETING = "嗨，我是拉鐵，這裡的導覽員喵！想知道貓不能吃什麼、哪個品種適合你，或是我們家的貓，都可以問我。"
GREET_RE = re.compile(r"^(你好|您好|嗨|哈囉|哈嘍|安安|hi|hello|hey|喵+)[\s!！。～~,，、?？]*(拉鐵)?[\s!！。～~?？]*$", re.I)
# 挑品種、比較品種的問題：把所有品種頁都交給 LLM，避免它只看目錄簡介就去講沒讀過的品種
CHOOSE_RE = re.compile(r"適合|推薦|哪[些個種隻]|新手|公寓|小孩|好養|掉毛|安靜|黏人|差在|差別|比較|不同|品種")
OFF_TOPIC = "這個本大哥不懂喵。我只聊貓的事：貓不能吃什麼、常見品種，還有我們家的貓。換個貓的問題問我吧！"

_WIKI = None


def wiki():
    global _WIKI
    if _WIKI is None:
        _WIKI = json.loads((HERE / "_wiki.json").read_text(encoding="utf-8"))
    return _WIKI


def bigrams(s):
    """中文的兩字詞（英文名稱已經由 names 比對，這裡只看中文，避免字母湊巧重疊）。"""
    s = "".join(re.findall(r"[\u4e00-\u9fff]", s))
    return {b for b in (s[i:i + 2] for i in range(len(s) - 1)) if "貓" not in b and b not in STOP}


def retrieve(q, k=TOP_K):
    """① 找頁面：名稱／別名命中 > 同義詞命中 > 和 index.md 那一行的字詞重疊。"""
    ql = q.lower()
    qb = bigrams(q)
    scored = []
    for slug, p in wiki()["pages"].items():
        if slug == "latte":
            continue  # 拉鐵自己的頁面一定會放進 system prompt
        score = 0
        for n in p["names"]:
            if len(n) >= 2 and n.lower() in ql:
                score += 10
        for w in SYNONYMS.get(slug, []):
            if w in ql:
                score += 6
        score += len(qb & bigrams(p["line"]))
        if score >= 1:
            scored.append((score, slug))
    scored.sort(key=lambda x: -x[0])
    top = [s for _, s in scored[:k]]
    if CHOOSE_RE.search(q):
        breeds = [s for s, p in wiki()["pages"].items() if "/breeds/" in p["path"]]
        named = [s for s in breeds if any(len(n) >= 2 and n.lower() in ql for n in wiki()["pages"][s]["names"])]
        if not named:  # 沒有點名任何品種 → 是在挑品種，全部品種頁都給
            top = [s for s in top if s not in breeds] + breeds
    return top


def to_trad(text):
    """簡體字轉繁體（台灣用字）；本站一律寫「台」，不要轉成「臺」。"""
    if _CC is None:
        return text
    return _CC.convert(text).replace("臺", "台")


def mentioned(answer, slugs):
    """回答裡實際提到的頁面（[[slug]] 或頁面名稱）；「拉鐵翻了」只列這些，和回答對得上。"""
    al = answer.lower()
    pages = wiki()["pages"]
    return [s for s in slugs if f"[[{s}]]" in answer or any(len(n) >= 2 and n.lower() in al for n in pages[s]["names"])]


def build_messages(q, slugs):
    """② 組 prompt：wiki 內容放在 system，當成拉鐵本來就知道的事；user 只放問題。"""
    w = wiki()
    pages = "\n\n".join(f"----- [[{s}]] -----\n{w['pages'][s]['text']}" for s in slugs)
    system = ((HERE / "latte_prompt.md").read_text(encoding="utf-8")
              .replace("{{LATTE}}", w["pages"]["latte"]["text"])
              .replace("{{INDEX}}", w["index"])
              .replace("{{PAGES}}", pages or "（這題沒有找到相關頁面，只能根據上面的目錄回答）"))
    return [{"role": "system", "content": system}, {"role": "user", "content": q}]


def call_llm(messages):
    """③ 呼叫 Agnes（OpenAI 相容的 /chat/completions）。"""
    key = os.environ.get("AGNES_API_KEY")
    if not key:
        raise RuntimeError("no-key")
    body = json.dumps({"model": MODEL, "messages": messages, "temperature": 0.3, "max_tokens": 600}).encode("utf-8")
    req = urllib.request.Request(f"{BASE_URL}/chat/completions", data=body, method="POST",
                                 headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"})
    with urllib.request.urlopen(req, timeout=25) as r:
        data = json.loads(r.read().decode("utf-8"))
    return data["choices"][0]["message"]["content"].strip()


class handler(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        out = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)

    def do_GET(self):
        # 檢查用：金鑰有沒有設定好（不會顯示金鑰本身）
        self._send(200, {"ready": bool(os.environ.get("AGNES_API_KEY")), "model": MODEL, "pages": len(wiki()["pages"]), "s2t": _CC is not None})

    def do_POST(self):
        try:
            n = int(self.headers.get("Content-Length") or 0)
            q = str(json.loads(self.rfile.read(min(n, 4096)) or b"{}").get("q", "")).strip()
        except (ValueError, json.JSONDecodeError):
            return self._send(400, {"error": "bad-request"})
        if not q:
            return self._send(400, {"error": "empty"})
        q = q[:MAX_Q]
        if GREET_RE.match(q):
            return self._send(200, {"answer": GREETING, "pages": [], "model": MODEL, "off_topic": True})
        slugs = retrieve(q)
        if not slugs and not any(w in q.lower() for w in CAT_WORDS):
            return self._send(200, {"answer": OFF_TOPIC, "pages": [], "model": MODEL, "off_topic": True})
        try:
            answer = call_llm(build_messages(q, slugs))
        except RuntimeError:
            return self._send(503, {"error": "no-key"})
        except urllib.error.HTTPError as e:
            return self._send(429 if e.code == 429 else 502, {"error": f"llm-{e.code}"})
        except Exception:
            return self._send(502, {"error": "llm-failed"})
        answer = to_trad(answer)
        if answer.startswith("這個本大哥不懂喵"):  # LLM 判斷是無關的問題（第二道鎖）
            return self._send(200, {"answer": answer, "pages": [], "model": MODEL, "off_topic": True})
        used = mentioned(answer, slugs) or slugs
        shown = (["latte"] if any(w in (q + answer).lower() for w in ("拉鐵", "latte")) and "latte" not in used else []) + used  # 拉鐵的頁面一直在 system 裡
        self._send(200, {"answer": answer, "pages": shown, "model": MODEL})

    def log_message(self, *args):
        pass
