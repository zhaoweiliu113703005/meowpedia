"""MeowPedia 建置：schema.json ＋ wiki/*.md → dist/index.html（單一檔案網站，直接拖到 Vercel 部署）
另外產生 wiki/index.md（依 schema 自動產生的目錄）、preview/latte_preview.html（3D 拉鐵獨立預覽）
與 api/_wiki.json（問答後端 api/ask.py 讀的 wiki 資料，只含 track:true 的頁面）。
用法：python build.py      不需要安裝任何套件（front matter 用 schema.json 規定的 YAML 子集，自己解析）

LLM Wiki 三層：
  sources/      不可變的原始來源（LLM 只讀不改；sources/private/ 不進 Git）
  wiki/         LLM 維護的 Markdown 頁面：wiki/<type 的 dir>/<id>.md ＋ wiki/log.md；wiki/index.md 由本程式產生
  schema.json   人類管理的治理層：rules、page_types（各類型欄位）、pages[]（PageSpec，track:true 才發佈）

流程：讀 schema.json → 每個 track:true 的 PageSpec 讀對應的 wiki 檔 → 檢查欄位 → 組成模板要的 JS 資料
（BREEDS、FOODS、CONCEPTS、PETS、LOG、SCHEMA、WIKI_SRC、INDEX_MD）＋ src/site.js（非頁面資料）→ 內嵌到模板。

模板中的佔位符（各出現一次）：
  /*THREE*/    → vendor/three.r128.min.js
  /*LATTE3D*/  → src/latte3d.js
  /*DATA*/     → 上面組出來的資料
  /*IMG:檔名*/ → assets/檔名 轉成 base64 data URI（例如 /*IMG:latte_show.jpg*/、/*IMG:howto/1_source.jpg*/，放在 JS 字串裡；可含子資料夾）
環境變數（測試用）：MEOW_OUT=輸出資料夾（dist/、preview/、wiki/index.md 都寫到這裡）  MEOW_SCHEMA=改用另一份 schema"""
import base64
import json
import os
import re
import sys
from pathlib import Path

R = Path(__file__).parent
WIKI = R / "wiki"
LINK = re.compile(r"\[\[([\w:.-]+)\]\]")
WARN = []
NAMES = {}  # slug → 問答檢索用的名稱（title 拆開、en、alias）


def warn(where, msg):
    WARN.append((where, msg))


# ---------- front matter：YAML 子集（規則見 schema.json rules.front_matter）----------
def scalar(s):
    s = s.strip()
    if s.startswith('"'):
        return json.loads(s)
    if s in ("null", "~", ""):
        return None
    if s in ("true", "false"):
        return s == "true"
    if re.fullmatch(r"-?\d+", s):
        return int(s)
    return s


def inline_list(s):
    items, cur, quoted, escaped = [], "", False, False
    for ch in s:
        if quoted:
            cur += ch
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                quoted = False
        elif ch == '"':
            quoted, cur = True, cur + ch
        elif ch == ",":
            items.append(cur)
            cur = ""
        else:
            cur += ch
    if cur.strip() or items:
        items.append(cur)
    return [scalar(x) for x in items]


def parse_front(text, where):
    out, key = {}, None
    for n, line in enumerate(text.split("\n"), 2):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        m = re.match(r"^\s+- (.*)$|^\s*-$", line)
        if m and key is not None and isinstance(out[key], list):
            out[key].append(scalar(m.group(1) or ""))
            continue
        m = re.match(r"^([A-Za-z_][\w-]*):(?:\s(.*))?$", line)
        if not m:
            raise SystemExit(f"✗ {where} 第 {n} 行無法解析（front matter 只支援 schema.json 的 YAML 子集）：{line}")
        key, rest = m.group(1), (m.group(2) or "").strip()
        if key in out:
            warn(where, f"欄位 {key} 重複")
        if rest == "":
            out[key] = []  # 區塊清單（下一行起的「  - 項目」）；若後面沒有項目就是空值
        elif rest.startswith("[") and rest.endswith("]"):
            out[key] = inline_list(rest[1:-1])
        else:
            out[key] = scalar(rest)
    return out


def split_doc(text, where):
    text = text.replace("\r\n", "\n")
    m = re.match(r"^---\n(.*?)\n---\n?(.*)$", text, re.S)
    if not m:
        raise SystemExit(f"✗ {where} 開頭缺少 --- front matter ---")
    return parse_front(m.group(1), where), m.group(2)


def parse_body(body, pt, where):
    """本文 → {欄位: 值}。第一行「# 標題」；其餘依 page_types.body 的「## 段落」對應欄位。"""
    lines = body.strip("\n").split("\n")
    h1 = None
    if lines and lines[0].startswith("# "):
        h1 = lines.pop(0)[2:].strip()
    if "body_field" in pt:
        return {pt["body_field"]: "\n".join(lines).strip()}, h1
    out, sec, buf = {}, None, []
    heads = pt.get("body", {})
    lists = set(pt.get("lists", []))

    def flush():
        if sec is None:
            if any(x.strip() for x in buf):
                warn(where, "本文在第一個 ## 段落前有內容，已忽略")
            return
        if sec not in heads:
            warn(where, f"未知段落「## {sec}」（不在 page_types.body）")
            return
        field = heads[sec]
        if field in lists:
            items = []
            for x in buf:
                if x.startswith("- "):
                    items.append(x[2:].strip())
                elif x.strip():
                    warn(where, f"「## {sec}」是清單，這行不是「- 」開頭，已忽略：{x}")
            out[field] = items
        else:
            out[field] = "\n".join(buf).strip()

    for line in lines:
        m = re.match(r"^## (.+)$", line)
        if m:
            flush()
            sec, buf = m.group(1).strip(), []
        else:
            buf.append(line)
    flush()
    return out, h1


# ---------- 讀 schema 與 wiki ----------
def load(schema):
    common = schema["common_fields"]
    types = schema["page_types"]
    data = {pt["data"]: [] for pt in types.values()}
    wiki_src, status = {}, {}
    known_files = set()
    for spec in schema["pages"]:
        slug, ty = spec["slug"], spec["type"]
        if ty not in types:
            warn(slug, f"未知的 page type：{ty}")
            continue
        pt = types[ty]
        pid = slug[len(pt.get("slug_prefix", "")):] if slug.startswith(pt.get("slug_prefix", "")) else slug
        rel = f"wiki/{pt['dir']}/{pid}.md"
        f = R / rel
        known_files.add(f.resolve())
        if not spec.get("track"):
            # proposed：LLM 提議、還沒有檔案（待核准）；hidden：有檔案但被人類設成 track:false（不發佈）
            status[slug] = "hidden" if f.is_file() else "proposed"
            continue
        if not f.is_file():
            status[slug] = "missing"
            warn(slug, f"待建立：schema 已追蹤（track:true），但還沒有 {rel}")
            continue
        status[slug] = "ok"
        raw = f.read_text(encoding="utf-8").replace("\r\n", "\n")
        front, body = split_doc(raw, rel)
        fields, h1 = parse_body(body, pt, rel)
        for k in fields:
            if k in front:
                warn(rel, f"欄位 {k} 同時出現在 front matter 與本文，以本文為準")
        page = {**front, **fields}
        allowed = set(common) | set(pt["fields"])
        for k in page:
            if k not in allowed:
                warn(rel, f"未知欄位 {k}（不在 common_fields 或 page_types.{ty}.fields）")
        need = (set(common) | set(pt["fields"])) - set(pt.get("optional", []))
        for k in sorted(need - set(page)):
            warn(rel, f"缺少欄位 {k}")
        if page.get("slug") != slug:
            warn(rel, f"slug 應為 {slug}，檔案寫的是 {page.get('slug')}")
        if page.get("type") != ty:
            warn(rel, f"type 應為 {ty}，檔案寫的是 {page.get('type')}")
        if h1 is not None and h1 != page.get("title"):
            warn(rel, f"標題「# {h1}」與 front matter title 不一致")
        if page.get("title") != spec["title"]:
            warn(rel, f"title 與 schema 的 PageSpec 不一致（{spec['title']}）")
        for k in pt.get("lists", []) + ["tags", "sources"]:
            if k in page and not isinstance(page[k], list):
                warn(rel, f"欄位 {k} 應為清單")
        obj = {"id": pid}
        for k in pt["fields"]:
            if k in page:
                obj[pt.get("data_keys", {}).get(k, k)] = page[k]
        data[pt["data"]].append(obj)
        wiki_src[slug] = {"path": rel, "text": raw}
        names = [w for w in re.split(r"[、（）／()/：:]", str(page.get("title", ""))) if w.strip()]
        names += [str(page[k]) for k in ("en",) if page.get(k)] + [str(a).split("（")[0] for a in page.get("alias") or []]
        NAMES[slug] = list(dict.fromkeys(n.strip() for n in names if n.strip()))
    for f in sorted(WIKI.glob("*/*.md")):
        if f.resolve() not in known_files:
            warn(str(f.relative_to(R)).replace("\\", "/"), "未登記：schema.json 沒有這頁的 PageSpec，不會發佈")
    return data, wiki_src, status


def load_log():
    f = WIKI / "log.md"
    rows = []
    if not f.is_file():
        warn("wiki/log.md", "找不到 log.md")
        return rows
    for line in f.read_text(encoding="utf-8").replace("\r\n", "\n").split("\n"):
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != 3 or cells[0] in ("時間",) or set(cells[0]) <= set("-: "):
            continue
        rows.append(cells)
    return rows


def md_table(path, ncol):
    """讀 Markdown 表格（略過表頭與分隔線）→ 每列一個 list。"""
    if not path.is_file():
        return []
    rows = []
    for line in path.read_text(encoding="utf-8").replace("\r\n", "\n").split("\n"):
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != ncol or set(cells[0]) <= set("-: "):
            continue
        rows.append(cells)
    return rows[1:]  # 第一列是表頭


def load_sources():
    """sources/SOURCES.md 的來源清單：來源｜網址｜檔案｜引用頁面｜狀態。"""
    f = R / "sources/SOURCES.md"
    if not f.is_file():
        warn("sources/SOURCES.md", "找不到來源清單")
    out = []
    for name, url, file, pages, st in md_table(f, 5):
        file = file.strip("`")
        if file not in ("—", "") and not file.startswith("private") and not (R / "sources" / file).is_file():
            warn("sources/SOURCES.md", f"清單列了 {file}，但 sources/ 裡沒有這個檔案")
        out.append({"name": name, "url": url if url.startswith("http") else "", "file": "" if file == "—" else file,
                    "pages": LINK.findall(pages), "status": st})
    return out


def source_files():
    """sources/ 資料夾的檔案清單（網站的 source 頁照原樣列出）；private/ 只列資料夾名稱，不列內容。"""
    out = []
    for f in sorted((R / "sources").iterdir(), key=lambda x: (x.is_dir(), x.name.lower())):
        if f.name.startswith("."):
            continue
        out.append({"name": f.name, "dir": f.is_dir(), "size": 0 if f.is_dir() else f.stat().st_size})
    return out


def load_lint():
    """wiki/lint.md：LLM 最近一次 lint 的結果。開頭的「> 」行是說明，表格是 類型｜頁面｜問題｜處理。"""
    f = WIKI / "lint.md"
    if not f.is_file():
        return {"note": "", "rows": []}
    note = " ".join(l[2:].strip() for l in f.read_text(encoding="utf-8").split("\n") if l.startswith("> "))
    return {"note": note, "rows": md_table(f, 4)}


def check_orphans(schema, wiki_src, status):
    """孤兒頁：品種、飲食禁忌、概念、家裡的貓中，沒有任何頁面連到的頁面。"""
    anchor = {}  # 概念頁裡的 <span id="hcm"></span> 錨點：[[hcm]] 算是連到那個概念頁
    for slug, v in wiki_src.items():
        for a in re.findall(r'<span id="([\w-]+)"></span>', v["text"]):
            anchor[a] = slug
    inbound = set()
    for slug, v in wiki_src.items():
        inbound |= {anchor.get(t, t) for t in LINK.findall(v["text"])} - {slug}
        front, _ = split_doc(v["text"], v["path"])
        inbound |= set(front.get("related") or []) - {slug}
    orphans = [p["slug"] for p in schema["pages"] if status.get(p["slug"]) == "ok"
               and p["type"] in ("breed", "food", "concept", "pet") and p["slug"] not in inbound]
    for o in orphans:
        warn(o, "孤兒頁：沒有任何頁面連到這頁")
    return orphans


def check_links(schema, data, status):
    types = schema["page_types"]
    ok = {s for s, st in status.items() if st == "ok"} | {"index.md", "log.md"}
    for c in data.get("CONCEPTS", []):
        ok |= set(re.findall(r'<span id="([\w-]+)"></span>', c.get("body", "")))
    for spec in schema["pages"]:
        if status.get(spec["slug"]) != "ok":
            continue
        pt = types[spec["type"]]
        obj = next(o for o in data[pt["data"]] if pt.get("slug_prefix", "") + o["id"] == spec["slug"])
        targets = set(LINK.findall(json.dumps(obj, ensure_ascii=False))) | set(obj.get("related", []))
        for t in sorted(targets - ok - {spec["slug"]}):
            warn(spec["slug"], f"斷鏈：[[{t}]]" + ("（該頁 track:false）" if status.get(t) in ("proposed", "hidden") else ""))


def index_md(schema, status):
    tracked = [p for p in schema["pages"] if p.get("track")]
    out = ["# index.md", "",
           f"> 由 build.py 依 schema.json 自動產生，請勿手動編輯。收錄 {len(tracked)} 個 track:true 的頁面；問答（Query）會先讀這份目錄。", ""]
    for ty, pt in schema["page_types"].items():
        ps = [p for p in tracked if p["type"] == ty]
        if not ps:
            continue
        out += [f"## {pt['label']}（{len(ps)}）", ""]
        out += [f"- [[{p['slug']}]] {p['title']} — {p['desc']}" + ("（待建立）" if status.get(p["slug"]) == "missing" else "") for p in ps]
        out.append("")
    return "\n".join(out)


def js(name, value):
    return f"const {name}={json.dumps(value, ensure_ascii=False, separators=(',', ':'))};\n"


def main():
    out_dir = Path(os.environ.get("MEOW_OUT", R))
    schema_path = Path(os.environ.get("MEOW_SCHEMA", R / "schema.json"))
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    data, wiki_src, status = load(schema)
    log = load_log()
    check_links(schema, data, status)
    orphans = check_orphans(schema, wiki_src, status)
    sources = load_sources()
    lint_llm = load_lint()
    idx = index_md(schema, status)
    (out_dir / "wiki").mkdir(parents=True, exist_ok=True)
    (out_dir / "wiki/index.md").write_text(idx, encoding="utf-8", newline="\n")

    pages = [{**p, "status": status.get(p["slug"], "proposed")} for p in schema["pages"]]
    site_schema = {"rules": schema["rules"], "common_fields": schema["common_fields"],
                   "page_types": {k: {x: v[x] for x in ("label", "dir", "route", "fields", "body", "body_field", "notes") if x in v}
                                  for k, v in schema["page_types"].items()},
                   "pages": pages}
    gen = ("// ===== 以下由 build.py 從 schema.json ＋ wiki/*.md 產生，請改 wiki/ 或 schema.json，不要改這裡 =====\n"
           + "".join(js(k, v) for k, v in data.items())
           + js("LOG", log) + js("SCHEMA", site_schema) + js("SOURCE_LIST", sources) + js("SOURCE_FILES", source_files()) + js("SOURCES_MD", (R / "sources/SOURCES.md").read_text(encoding="utf-8") if (R / "sources/SOURCES.md").is_file() else "") + js("LINT_LLM", lint_llm) + js("ORPHANS", orphans) + js("WIKI_SRC", wiki_src) + js("INDEX_MD", idx))
    site = (R / "src/site.js").read_text(encoding="utf-8")
    tpl = (R / "src/index.template.html").read_text(encoding="utf-8")
    three = (R / "vendor/three.r128.min.js").read_text(encoding="utf-8")
    latte = (R / "src/latte3d.js").read_text(encoding="utf-8")

    PARTS = {"DATA": site + "\n" + gen, "THREE": three, "LATTE3D": latte}
    for name, src in PARTS.items():
        n = tpl.count(f"/*{name}*/")
        assert n == 1, f"模板中 /*{name}*/ 應出現 1 次，實際 {n} 次"
        # 內嵌到 <script> 裡的程式碼不能出現 </script，否則 HTML 會提早結束
        assert "</script" not in src.lower(), f"{name} 內含 </script，不能直接內嵌"

    IMG_RE = r"/\*IMG:([\w./-]+)\*/"  # 允許子資料夾，例如 howto/1_source.jpg
    MIME = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}
    IMGS = {}
    assets = (R / "assets").resolve()
    for name in set(re.findall(IMG_RE, tpl)):
        f = (assets / name).resolve()
        assert assets in f.parents, f"圖片路徑不能跑出 assets/：{name}"
        assert f.is_file(), f"找不到圖片 assets/{name}"
        assert f.suffix.lower() in MIME, f"不支援的圖片格式：assets/{name}"
        IMGS[name] = f"data:{MIME[f.suffix.lower()]};base64," + base64.b64encode(f.read_bytes()).decode("ascii")

    def sub(m):
        return PARTS[m.group(1)] if m.group(1) else IMGS[m.group(2)]

    # 一次掃描替換：用函式當替換值，原始碼裡的 \ 與 $ 都不會被解讀，也不會重複替換到已插入的內容
    html = re.sub(r"/\*(?:(DATA|THREE|LATTE3D)|IMG:([\w./-]+))\*/", sub, tpl)
    (out_dir / "dist").mkdir(parents=True, exist_ok=True)
    (out_dir / "dist/index.html").write_text(html, encoding="utf-8")
    if (R / "assets/og.png").exists():  # 分享到 LINE 等通訊軟體時的預覽圖（Open Graph）
        (out_dir / "dist/og.png").write_bytes((R / "assets/og.png").read_bytes())

    icons = "".join(f'<link rel="{rel}"{typ} href="{IMGS[n]}">' for rel, typ, n in
                    (("icon", ' type="image/png"', "favicon.png"), ("apple-touch-icon", "", "apple-touch-icon.png")) if n in IMGS)
    preview = f"""<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>拉鐵 3D 預覽</title>{icons}
<style>body{{margin:0;background:#faf6f0;font-family:"Noto Sans TC",system-ui,sans-serif;color:#2b2622}}
.wrap{{max-width:900px;margin:0 auto;padding:24px 16px;display:grid;grid-template-columns:1.1fr 1fr;gap:20px;align-items:center}}
#stage{{height:460px;position:relative;min-width:0;overflow:hidden}}#stage canvas{{position:absolute;inset:0}}#bubble{{position:absolute;z-index:2;top:30px;right:20px;background:#fff;border:1px solid #e8dfd4;border-radius:14px;padding:8px 14px;font-size:15px;opacity:0;transition:.3s}}
h1{{margin:0 0 8px}}p{{line-height:1.7}}@media(max-width:700px){{.wrap{{grid-template-columns:1fr}}}}</style></head><body>
<div class="wrap"><div id="stage"><div id="bubble">喵！</div></div><div><h1>嗨，我是拉鐵</h1><p>家裡的貓大哥。這裡是我整理的貓咪百科：常見品種、不能吃的東西，還有我自己的檔案。</p><p style="color:#7a6f66;font-size:14px">拖曳可以轉我，點我一下我會跳。</p></div></div>
<script>{three}</script><script>{latte}
const lines=["喵！","有魚嗎？","不要摸肚子","我是貓大哥","百合花拿走！"];let k=0;
mountLatte(document.getElementById("stage"),{{onPoke(){{const b=document.getElementById("bubble");b.textContent=lines[k++%lines.length];b.style.opacity=1;clearTimeout(window._bt);window._bt=setTimeout(()=>b.style.opacity=0,1400)}}}});
</script></body></html>"""
    (out_dir / "preview").mkdir(parents=True, exist_ok=True)
    (out_dir / "preview/latte_preview.html").write_text(preview, encoding="utf-8")

    # 問答後端（api/ask.py）用的資料：index.md ＋ 每個 track:true 頁面的原文
    lines = dict(re.findall(r"^- \[\[([\w:.-]+)\]\] (.*)$", idx, re.M))
    api = {"index": idx, "pages": {s: {"path": v["path"], "names": NAMES.get(s, []), "line": lines.get(s, ""), "text": v["text"]}
                                   for s, v in wiki_src.items()}}
    (out_dir / "api").mkdir(parents=True, exist_ok=True)
    (out_dir / "api/_wiki.json").write_text(json.dumps(api, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")

    n = {k: len(v) for k, v in data.items()}
    print(f"wiki → {n}，log {len(log)} 筆；track:false {sum(1 for s in status.values() if s in ('proposed', 'hidden'))} 頁")
    for where, msg in WARN:
        print(f"  ⚠ {where}：{msg}")
    print(f"built {out_dir / 'dist/index.html'}、{out_dir / 'preview/latte_preview.html'}、{out_dir / 'wiki/index.md'}、{out_dir / 'api/_wiki.json'}")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
