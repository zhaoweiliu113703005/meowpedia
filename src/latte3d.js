// 拉鐵 3D v2：依本人照片建模的藍白雙色貓（Three.js r128 程序化建模，無外部模型檔）
// 用法：const h = mountLatte(el, {onPoke, rotY, autoRotate, label}); 換頁時呼叫 h.dispose() 釋放 WebGL
// 花紋做法：每個部位是一顆變形的球，頂點顏色由「花紋函式」依位置計算（灰色帽子＋白色鼻樑線、
// 白胸白腳、灰色背鞍、灰色後腿、灰尾巴），所以部位接縫處花紋是連續的，邊緣也柔和。
function mountLatte(el, opts = {}) {
  const T = THREE;
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(Math.max(W(), 1), Math.max(H(), 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  el.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, (W() || 1) / (H() || 1), 0.1, 100);

  // 燈光：暖色環境光＋主光（投影）＋左側補光＋背後輪廓光（毛邊感）
  scene.add(new T.HemisphereLight(0xfff4e8, 0x8f8478, 0.62));
  const key = new T.DirectionalLight(0xffffff, 0.8);
  key.position.set(2.5, 6, 7); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5;
  key.shadow.bias = -0.0015; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2, near: 1, far: 20 });
  scene.add(key);
  const fill = new T.DirectionalLight(0xe8eeff, 0.22); fill.position.set(-5, 2, 3); scene.add(fill);
  const rim = new T.DirectionalLight(0xffffff, 0.55); rim.position.set(-2, 4, -6); scene.add(rim);

  const ground = new T.Mesh(new T.CircleGeometry(2.6, 48), new T.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  // ---- 顏色與材質（以 sRGB 色碼指定，轉成線性空間）----
  const lin = h => new T.Color(h).convertSRGBToLinear();
  const C_GREY = lin(0x6e727e), C_WHITE = lin(0xefebe5);
  // 毛：花紋在片段著色器裡逐像素計算（邊緣清楚又柔和，不受網格密度影響），
  // 再加菲涅耳邊緣提亮模擬絨毛柔光、加一點細雜訊當毛色深淺。
  // 每個頂點帶一個 pp 屬性＝它在「花紋座標」中的位置（身體用貓的座標，頭用頭的座標）。
  const PATTERN_GLSL = `
uniform vec3 uWhite; uniform vec3 uGrey; varying vec3 vPP;
float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
float sq(float x) { return x * x; }
// 身體（y 向上、+z 朝前、貓的右邊是 -x）：灰色背鞍越往上包得越前面，貓右側灰色較多；大腿外側灰斑
float bodyGrey(vec3 p) {
  float ax = abs(p.x);
  float zt = mix(-0.5, 0.12, sst(0.55, 2.25, p.y)) + 0.16 * sst(0.45, 0.95, ax) + (p.x < 0.0 ? 0.14 * sst(0.3, 0.85, ax) : 0.0);
  float saddle = sst(0.035, -0.035, p.z - zt) * sst(0.12, 0.42, p.y);
  float e = sq((ax - 0.82) / 0.46) + sq((p.y - 0.66) / 0.46) + sq((p.z + 0.15) / 0.75); // 大腿灰斑往後接到背鞍
  return max(saddle, sst(1.04, 0.93, e));
}
// 頭（原點在頭中心）：灰色帽子；白色＝鼻樑白線（眼間窄、往上更窄）＋鼻頭以下變寬的口鼻、下巴、喉嚨
float headGrey(vec3 p) {
  float u = abs(p.x), v = p.y;
  float front = sst(-0.05, 0.3, p.z);
  float blazeW = mix(0.058, 0.004, sst(0.0, 0.4, v));                 // 眼睛之間約 0.07，往額頭收成尖
  float muzzleW = v < -0.04 ? min(0.065 + (-0.04 - v) * 1.2, 0.42) : 0.0; // 鼻頭以下才往兩側變寬
  float white = sst(0.012, -0.012, u - max(blazeW, muzzleW)) * sst(0.42, 0.38, v) * front;
  white = max(white, sst(-0.36, -0.52, v) * sst(-0.35, 0.05, p.z) * sst(0.62, 0.46, u)); // 下巴、喉嚨（外側臉頰仍是灰的）
  return 1.0 - white;
}
float hash3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
`;
  const furMat = mode => {
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, color: mode === 3 ? C_GREY.clone() : 0xffffff });
    m.onBeforeCompile = sh => {
      sh.uniforms.uWhite = { value: C_WHITE }; sh.uniforms.uGrey = { value: C_GREY };
      if (mode < 3) {
        sh.vertexShader = "attribute vec3 pp;\nvarying vec3 vPP;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvPP = pp;");
        const k = ["bodyGrey(vPP)", "headGrey(vPP)", "1.0"][mode];
        sh.fragmentShader = PATTERN_GLSL + sh.fragmentShader.replace("#include <color_fragment>",
          `#include <color_fragment>\n{ float k = ${k}; float n = 1.0 + (hash3(floor(vPP * 140.0)) - 0.5) * 0.05;\n  diffuseColor.rgb *= mix(uWhite, uGrey, k) * n; }`);
      }
      sh.fragmentShader = sh.fragmentShader.replace("#include <tonemapping_fragment>",
        "{ float fr = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);\n" +
        "  gl_FragColor.rgb += diffuseColor.rgb * pow(fr, 3.0) * 0.22; }\n#include <tonemapping_fragment>");
    };
    m.customProgramCacheKey = () => "latte-fur-" + mode;
    return m;
  };
  // 0 身體花紋、1 頭部花紋、2 全灰（尾巴）、3 純灰（耳朵、眼皮，不需 pp）
  const FURS = [0, 1, 2].map(furMat), FUR_GREY = furMat(3);
  const PINK = new T.MeshStandardMaterial({ color: lin(0xcfa3a6), roughness: 0.9 });
  const NOSE = new T.MeshStandardMaterial({ color: lin(0xe9939d), roughness: 0.45 });
  const MOUTH = new T.MeshStandardMaterial({ color: lin(0x6e5658), roughness: 0.8 });
  const LINER = new T.MeshStandardMaterial({ color: lin(0x2a2a2e), roughness: 0.6 });
  const PAD = new T.MeshStandardMaterial({ color: lin(0xe48f9b), roughness: 0.55 });

  // 眼睛貼圖：中間偏黃的橄欖綠、外圈較綠、黑色直立瞳孔、反光點
  const eyeTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#c4bd55"); g.addColorStop(0.42, "#adab45"); g.addColorStop(0.76, "#8f9b42");
    g.addColorStop(0.9, "#5e6a32"); g.addColorStop(1, "#30361e");
    x.fillStyle = g; x.beginPath(); x.arc(128, 128, 128, 0, Math.PI * 2); x.fill();
    x.globalAlpha = 0.18; x.strokeStyle = "#5d6a22"; x.lineWidth = 2;   // 虹膜紋理
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r0 = 40 + (i % 3) * 6; x.beginPath(); x.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); x.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = "#0d0d0d";
    x.beginPath(); x.ellipse(128, 128, 30, 50, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(255,255,255,.92)"; x.beginPath(); x.arc(158, 92, 15, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(255,255,255,.5)"; x.beginPath(); x.arc(98, 168, 6, 0, Math.PI * 2); x.fill();
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  })();
  const EYE = new T.MeshStandardMaterial({ map: eyeTex, roughness: 0.12, metalness: 0 });

  // ---- 工具 ----
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const blob = (r, sx, sy, sz, seg = 48) => { const g = new T.SphereGeometry(r, seg, Math.round(seg * 0.7)); g.scale(sx, sy, sz); return g; };
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  const relMatrix = (o, space) => { const m = new T.Matrix4(); while (o && o !== space) { o.updateMatrix(); m.premultiply(o.matrix); o = o.parent; } return m; };
  const tv = new T.Vector3();
  // 把頂點在花紋座標中的位置寫進 pp 屬性，並套用對應的毛材質（mode：0 身體、1 頭、2 全灰）
  function paint(mesh, space, mode) {
    const g = mesh.geometry, pos = g.attributes.position, n = pos.count, pp = new Float32Array(n * 3), m = relMatrix(mesh, space);
    for (let i = 0; i < n; i++) { tv.fromBufferAttribute(pos, i).applyMatrix4(m); pp[i * 3] = tv.x; pp[i * 3 + 1] = tv.y; pp[i * 3 + 2] = tv.z; }
    g.setAttribute("pp", new T.BufferAttribute(pp, 3));
    mesh.material = FURS[mode];
    return mesh;
  }

  const cat = new T.Group(); scene.add(cat);
  const chestG = new T.Group(); cat.add(chestG);   // 呼吸時胸口起伏

  // ---- 身體：坐姿 ----
  paint(add(cat, blob(1, 0.92, 0.8, 0.98), FURS[0], 0, 0.8, -0.32), cat, 0);           // 屁股＋肚子
  paint(add(chestG, blob(1, 0.74, 1.02, 0.74), FURS[0], 0, 1.52, 0.02, 0.1), cat, 0);    // 胸口
  paint(add(chestG, blob(1, 0.7, 0.52, 0.62), FURS[0], 0, 2.12, 0.16), cat, 0);         // 脖子（厚）
  for (const s of [-1, 1]) paint(add(cat, blob(1, 0.46, 0.58, 0.78), FURS[0], 0.6 * s, 0.6, -0.08), cat, 0); // 大腿

  // 前腳：上粗下細的圓柱（Lathe），白手套
  const legGeo = new T.LatheGeometry([[0, 0], [0.14, 0.015], [0.175, 0.08], [0.18, 0.45], [0.2, 0.85], [0.23, 1.12], [0.14, 1.28], [0, 1.32]].map(([r, y]) => new T.Vector2(r, y)), 28);
  for (const s of [-1, 1]) {
    paint(add(cat, legGeo.clone(), FURS[0], 0.27 * s, 0.07, 0.56, -0.12), cat, 0);
    paint(add(cat, blob(0.19, 1.0, 0.6, 1.22, 32), FURS[0], 0.27 * s, 0.11, 0.68), cat, 0);
  }
  // 後腳掌：右腳收著，左腳往前伸、露出粉紅肉球
  paint(add(cat, blob(0.18, 0.95, 0.58, 1.75, 32), FURS[0], -0.74, 0.1, 0.3, 0, 0.08), cat, 0);
  const footL = paint(add(cat, blob(0.18, 0.95, 0.62, 1.85, 32), FURS[0], 0.66, 0.12, 0.52, 0, -0.22), cat, 0);
  for (const [x, z, r] of [[-0.09, 0.26, 0.045], [-0.03, 0.31, 0.05], [0.04, 0.31, 0.05], [0.1, 0.26, 0.045], [0, 0.17, 0.075]]) {
    const b = add(footL, blob(r, 1, 0.55, 1, 12), PAD, x, -0.06, z); b.castShadow = false;
  }

  // ---- 尾巴：長、蓬鬆、全灰，從背後繞到右側往前伸 ----
  const tail = new T.Group(); tail.position.set(-0.3, 0.2, -1.02); tail.rotation.y = -2.55; cat.add(tail);
  const segs = [], NT = 26, turn = i => (i < 10 ? 0.205 : i < 13 ? 0.04 : 0.0);
  let parent = tail;
  for (let i = 0; i < NT; i++) {
    const g = new T.Group(); g.position.set(0, 0, i ? 0.12 : 0); g.rotation.y = turn(i);
    const r = lerp(0.22, 0.15, i / NT);
    paint(add(g, blob(r, 1, 0.9, 1.8, 20), FURS[0], 0, 0, 0), g, 2);
    parent.add(g); segs.push(g); parent = g;
  }

  // ---- 頭：圓、寬、臉頰飽滿（英短體型） ----
  const head = new T.Group(); head.position.set(0, 2.66, 0.3); head.scale.setScalar(1.1); cat.add(head);
  const HY = head.position.y;
  // 頭骨：圓而寬，下半部往兩側鼓出來形成飽滿的臉頰（英短的「大臉」），一整塊曲面所以沒有接縫
  const skullGeo = blob(0.8, 1.1, 0.93, 0.92, 64);
  { const ps = skullGeo.attributes.position;
    for (let i = 0; i < ps.count; i++) {
      const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i);
      const cheek = ss(0.15, -0.25, y) * ss(-0.75, -0.3, y);   // 臉頰在眼睛下方最鼓
      const chin = ss(-0.35, -0.75, y);                         // 下巴收窄成圓圓的 V
      ps.setXYZ(i, x * (1 + 0.1 * cheek - 0.22 * chin), y, z * (1 + 0.08 * cheek * ss(0, 0.6, z))); }
    skullGeo.computeVertexNormals(); }
  paint(add(head, skullGeo, FURS[0]), head, 1);
  for (const s of [-1, 1]) {
    paint(add(head, blob(0.17, 1.05, 0.82, 0.8, 32), FURS[0], 0.11 * s, -0.27, 0.66), head, 1); // 鬍鬚墊
  }
  paint(add(head, blob(0.13, 1.1, 0.8, 0.9, 32), FURS[0], 0, -0.42, 0.6), head, 1);        // 下巴
  add(head, blob(0.07, 1.4, 0.72, 0.8, 20), NOSE, 0, -0.13, 0.8, 0.25);                        // 粉紅鼻子
  // 嘴：鼻子下方的「人」字，嘴角平平的（一臉「你有事嗎？」）
  const tube = pts => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 12, 0.009, 6);
  add(head, tube([[0, -0.17, 0.815], [0, -0.235, 0.8]]), MOUTH);
  for (const s of [-1, 1]) add(head, tube([[0, -0.235, 0.8], [0.05 * s, -0.262, 0.79], [0.11 * s, -0.258, 0.77]]), MOUTH);
  // 眼睛：大、圓、橄欖綠；上眼皮平平的（灰色），眨眼時眼皮往下蓋
  const eyes = [], lids = [], LID_OPEN = -0.62, LID_SHUT = 0.95;
  const capGeo = (() => {
    const R = 0.25, TH = 0.9, g = new T.SphereGeometry(R, 36, 14, 0, Math.PI * 2, 0, TH), rr = R * Math.sin(TH);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * rr) + 0.5, 0.5 - p.getZ(i) / (2 * rr));
    g.rotateX(Math.PI / 2); return g;
  })();
  const ringGeo = new T.TorusGeometry(0.25 * Math.sin(0.9) * 0.99, 0.011, 8, 40);
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(0.32 * s, 0.08, 0.455); e.rotation.set(-0.05, 0.33 * s, 0); head.add(e);
    add(e, capGeo, EYE).castShadow = false;
    add(e, ringGeo, LINER, 0, 0, 0.25 * Math.cos(0.9)).castShadow = false;   // 黑色眼線
    const lid = add(e, new T.SphereGeometry(0.266, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), FUR_GREY);
    lid.rotation.x = LID_OPEN; lid.castShadow = false; lids.push(lid); eyes.push(e);
  }
  // 耳朵：中等大小、兩耳分得開、耳尖圓圓的，內側粉紅
  const earGeo = new T.LatheGeometry([[0.3, 0], [0.29, 0.1], [0.24, 0.26], [0.15, 0.42], [0.07, 0.52], [0, 0.56]].map(([r, y]) => new T.Vector2(r, y)), 28);
  earGeo.scale(1, 1, 0.48);
  const earInGeo = earGeo.clone(); earInGeo.scale(0.5, 0.66, 0.5);
  const ears = [];
  for (const s of [-1, 1]) {
    const g = new T.Group(); g.position.set(0.5 * s, 0.5, 0); g.rotation.set(-0.08, 0.3 * s, -0.4 * s); g.scale.set(1.02, 1.12, 1.02); head.add(g);
    add(g, earGeo, FUR_GREY);
    add(g, earInGeo, PINK, 0, 0.05, 0.075).castShadow = false;
    ears.push(g);
  }
  // 鬍鬚：白色
  const wm = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    const c = new T.QuadraticBezierCurve3(new T.Vector3(0.16 * s, -0.24 - k * 0.025, 0.78), new T.Vector3(0.62 * s, -0.17 - k * 0.07, 0.8), new T.Vector3(1.12 * s, -0.08 - k * 0.15, 0.58));
    head.add(new T.Line(new T.BufferGeometry().setFromPoints(c.getPoints(12)), wm));
  }

  // ---- 互動：拖曳旋轉（水平）、點擊跳起來；垂直滑動留給頁面捲動（手機）----
  let rotY = opts.rotY ?? -0.3, vel = 0, drag = false, lastX = 0, moved = 0, jumpAt = -1, blinkT = -10, nextBlink = 2;
  const cv = renderer.domElement;
  const now = () => performance.now() / 1000;
  const jump = () => { jumpAt = now(); };
  const poke = () => { jump(); opts.onPoke && opts.onPoke(); };
  const onDown = e => { drag = true; moved = 0; lastX = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (_) {} };
  const onMove = e => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); vel = dx * 0.01; rotY += vel; };
  const onUp = () => { if (!drag) return; drag = false; if (moved < 6) poke(); };
  const onCancel = () => { drag = false; };
  const onKey = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); poke(); } };
  cv.addEventListener("pointerdown", onDown);
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerup", onUp);
  cv.addEventListener("pointercancel", onCancel);
  cv.addEventListener("keydown", onKey);
  cv.style.cursor = "grab";
  cv.style.touchAction = "pan-y";
  cv.style.display = "block";
  cv.tabIndex = 0;
  cv.setAttribute("role", "button");
  cv.setAttribute("aria-label", opts.label || "3D 拉鐵：拖曳可以旋轉，點一下他會跳");

  // 不在畫面內時暫停繪製（省電）
  let visible = true;
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; }) : null;
  io && io.observe(el);

  const clock = new T.Clock();
  let alive = true, raf = 0;
  function loop() {
    if (!alive) return;
    if (!el.isConnected) { dispose(); return; }  // 保險：容器被移除時自動釋放
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (!drag) { vel *= 0.94; rotY += vel + (opts.autoRotate ? 0.003 : 0); }
    cat.rotation.y = rotY;
    const sincePoke = jumpAt >= 0 ? now() - jumpAt : 99;
    // 呼吸：胸口微微起伏、頭跟著動
    const br = Math.sin(t * 1.8);
    chestG.scale.set(1 + br * 0.012, 1, 1 + br * 0.018);
    head.position.y = HY + br * 0.012;
    // 頭：慢慢晃；被戳之後抬頭看你
    const look = sincePoke < 1.4 ? Math.sin(Math.min(1, sincePoke / 0.3) * Math.PI / 2) * (1 - ss(0.9, 1.4, sincePoke)) : 0;
    head.rotation.set(Math.sin(t * 0.5) * 0.03 - look * 0.18, Math.sin(t * 0.31) * 0.08, Math.sin(t * 0.7) * 0.04);
    // 尾巴：平常尾巴尖慢慢甩，被戳後甩得比較兇
    const ex = sincePoke < 1.6 ? 2.2 : 1;
    segs.forEach((g, i) => { const w = ss(6, NT - 1, i); g.rotation.y = turn(i) + Math.sin(t * 1.6 * ex - i * 0.35) * 0.05 * w * ex; g.rotation.x = i > 16 ? -0.03 * w * (1 + Math.sin(t * 0.9)) : 0; });
    // 眨眼：上眼皮蓋下來（開始眨眼的那一格仍是睜眼，畫格很稀疏時——例如無頭瀏覽器截圖——才不會每次都剛好閉眼）
    if (t > nextBlink) { blinkT = t; nextBlink = t + 2.5 + Math.random() * 3.5; }
    const sb = t - blinkT, shut = sb > 0 && sb < 0.18 ? Math.sin(sb / 0.18 * Math.PI) : 0;
    lids.forEach(l => l.rotation.x = lerp(LID_OPEN, LID_SHUT, shut));
    // 耳朵偶爾抖一下
    ears[0].rotation.x = -0.12 + Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.37) > 0.93 ? 0.25 : 0);
    // 跳（以實際時間計算）＋落地壓扁
    if (jumpAt >= 0) {
      const p = sincePoke / 0.6;
      if (p < 1) { cat.position.y = Math.sin(p * Math.PI) * 0.55; cat.scale.set(1, 1, 1); }
      else if (p < 1.35) { const q = Math.sin((p - 1) / 0.35 * Math.PI) * 0.07; cat.position.y = 0; cat.scale.set(1 + q, 1 - q, 1 + q); }
      else { cat.position.y = 0; cat.scale.set(1, 1, 1); }
    }
    renderer.render(scene, camera);
  }
  function resize() {
    const w = W(), h = H();
    if (!w || !h) return;  // 隱藏中（display:none）時不更新，避免 aspect 變成 NaN
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // 容器很窄（直式）時把鏡頭拉遠，讓整隻貓都在畫面內
    const k = Math.max(1, 0.85 / camera.aspect);
    camera.position.set(0, 2.55, 9.0 * k);
    camera.lookAt(-0.15, 1.75, 0);
    camera.updateProjectionMatrix();
  }
  const ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
  ro ? ro.observe(el) : addEventListener("resize", resize);
  resize();
  loop();

  function dispose() {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(raf);
    ro ? ro.disconnect() : removeEventListener("resize", resize);
    io && io.disconnect();
    cv.removeEventListener("pointerdown", onDown);
    cv.removeEventListener("pointermove", onMove);
    cv.removeEventListener("pointerup", onUp);
    cv.removeEventListener("pointercancel", onCancel);
    cv.removeEventListener("keydown", onKey);
    const mats = new Set(), geos = new Set();
    scene.traverse(o => {
      o.geometry && geos.add(o.geometry);
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mats.add(m));
    });
    geos.forEach(g => g.dispose());
    mats.forEach(m => { m.map && m.map.dispose(); m.dispose(); });
    legGeo.dispose(); earGeo.dispose(); earInGeo.dispose(); capGeo.dispose(); ringGeo.dispose(); eyeTex.dispose();
    key.shadow.map && key.shadow.map.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    cv.remove();
  }
  // 回傳控制柄：dispose() 釋放 WebGL context；jump() 只跳；poke() 跳＋觸發 onPoke
  return { dispose, jump, poke, canvas: cv };
}
