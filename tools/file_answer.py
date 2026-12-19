"""Query 的好答案存回 wiki（LLM Wiki 的 Query 第 3 步）。

用法：python tools/file_answer.py <id> "<問題>"
  例：python tools/file_answer.py milk-tea "貓可以喝奶茶嗎？"

流程：
  1. 把問題送到拉鐵式問答的後端（預設線上版 /api/ask；MEOW_ASK_URL 可改成別的網址）
  2. 回答寫成 wiki/answers/<id>.md（type: answer，pages 記下回答時參考的頁面）
  3. schema.json 加一筆 PageSpec（slug qa:<id>，track:true，proposed_by: query）
  4. wiki/log.md 最上面加一列 query 紀錄
之後由 LLM 校對 wiki/answers/<id>.md 的內容，再執行 python build.py。
不需要安裝任何套件，也不需要 Agnes 金鑰（金鑰在後端）。
"""
import datetime
import json
import re
import sys
import urllib.request
from pathlib import Path

R = Path(__file__).resolve().parent.parent
URL = __import__("os").environ.get("MEOW_ASK_URL", "https://meowpedia-five.vercel.app/api/ask")


def ask(q):
    req = urllib.request.Request(URL, data=json.dumps({"q": q}).encode("utf-8"),
                                 headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)


def main():
    if len(sys.argv) != 3 or not re.fullmatch(r"[a-z0-9-]+", sys.argv[1]):
        raise SystemExit('用法：python tools/file_answer.py <id（小寫英數與 -）> "<問題>"')
    pid, q = sys.argv[1], sys.argv[2].strip()
    slug = f"qa:{pid}"
    f = R / "wiki/answers" / f"{pid}.md"
    schema_path = R / "schema.json"
    schema_text = schema_path.read_text(encoding="utf-8")
    if f.exists() or f'"slug": "{slug}"' in schema_text:
        raise SystemExit(f"{slug} 已經存在")

    d = ask(q)
    if not d.get("answer") or d.get("off_topic"):
        raise SystemExit(f"沒有可以存的回答：{d}")
    answer, pages = d["answer"].strip(), d.get("pages") or []
    titles = {p["slug"]: p["title"] for p in json.loads(schema_text)["pages"]}
    plain = re.sub(r"\[\[([\w:.-]+)\]\]", lambda m: titles.get(m.group(1), ""), answer)
    first = re.split(r"(?<=[。！？])", plain.replace("\n", ""))[0].strip()
    today = datetime.date.today().isoformat()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")

    # 2. wiki/answers/<id>.md
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(f"""---
slug: "{slug}"
type: answer
title: {json.dumps(q, ensure_ascii=False)}
sum: {json.dumps(first, ensure_ascii=False)}
asked: {today}
model: {d.get("model", "")}
pages: [{", ".join(pages)}]
tags: [問答紀錄]
sources: ["拉鐵式問答（{d.get('model', '')}）"]
updated: {today}
---

# {q}

{answer}
""", encoding="utf-8", newline="\n")

    # 3. schema.json：在 pages 清單最後加一筆 PageSpec
    spec = json.dumps({"slug": slug, "type": "answer", "title": q, "desc": first, "track": True, "proposed_by": "query"}, ensure_ascii=False)
    i = schema_text.rstrip().rfind("]")
    schema_text = schema_text[:i].rstrip() + ",\n    " + spec + "\n  " + schema_text[i:]
    json.loads(schema_text)  # 確認還是合法的 JSON
    schema_path.write_text(schema_text, encoding="utf-8", newline="\n")

    # 4. log.md：表頭分隔線下面加一列
    log = R / "wiki/log.md"
    lines = log.read_text(encoding="utf-8").split("\n")
    k = next(n for n, l in enumerate(lines) if l.startswith("|---"))
    refs = "、".join(f"[[{p}]]" for p in pages) or "index.md"
    lines.insert(k + 1, f"| {now} | query | 「{q}」的回答存回 wiki → 新增 [[{slug}]]（參考 {refs}） |")
    log.write_text("\n".join(lines), encoding="utf-8", newline="\n")

    print(f"已建立 {f.relative_to(R)}、schema.json 加入 {slug}、log.md 加一列。")
    print("下一步：校對回答內容，再執行 python build.py。\n")
    print(answer)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
