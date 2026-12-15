"""把 src/ 組成單一檔案的網站：dist/index.html（直接拖到 Vercel 部署）
另外產生 preview/latte_preview.html（3D 拉鐵獨立預覽）。用法：python3 build.py"""
from pathlib import Path
R = Path(__file__).parent
tpl = (R / "src/index.template.html").read_text(encoding="utf-8")
data = (R / "src/data.js").read_text(encoding="utf-8")
(R / "dist").mkdir(exist_ok=True)
(R / "dist/index.html").write_text(tpl.replace("/*DATA*/", data), encoding="utf-8")

three = (R / "vendor/three.r128.min.js").read_text(encoding="utf-8")
latte = (R / "src/latte3d.js").read_text(encoding="utf-8")
preview = f"""<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>拉鐵 3D 預覽</title>
<style>body{{margin:0;background:#faf6f0;font-family:"Noto Sans TC",system-ui,sans-serif;color:#2b2622}}
.wrap{{max-width:900px;margin:0 auto;padding:24px 16px;display:grid;grid-template-columns:1.1fr 1fr;gap:20px;align-items:center}}
#stage{{height:460px;position:relative}}#bubble{{position:absolute;top:30px;right:20px;background:#fff;border:1px solid #e8dfd4;border-radius:14px;padding:8px 14px;font-size:15px;opacity:0;transition:.3s}}
h1{{margin:0 0 8px}}p{{line-height:1.7}}@media(max-width:700px){{.wrap{{grid-template-columns:1fr}}}}</style></head><body>
<div class="wrap"><div id="stage"><div id="bubble">喵！</div></div><div><h1>嗨，我是拉鐵</h1><p>家裡的貓大哥。這裡是我整理的貓咪百科：常見品種、不能吃的東西，還有我自己的檔案。</p><p style="color:#7a6f66;font-size:14px">拖曳可以轉我，點我一下我會跳。</p></div></div>
<script>{three}</script><script>{latte}
const lines=["喵！","有魚嗎？","不要摸肚子","我是貓大哥","百合花拿走！"];let k=0;
mountLatte(document.getElementById("stage"),{{onPoke(){{const b=document.getElementById("bubble");b.textContent=lines[k++%lines.length];b.style.opacity=1;clearTimeout(window._bt);window._bt=setTimeout(()=>b.style.opacity=0,1400)}}}});
</script></body></html>"""
(R / "preview").mkdir(exist_ok=True)
(R / "preview/latte_preview.html").write_text(preview, encoding="utf-8")
print("built dist/index.html and preview/latte_preview.html")
