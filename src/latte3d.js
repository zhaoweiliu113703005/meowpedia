// 拉鐵 3D：灰白雙色、胖胖的半長毛貓（Three.js 程序化建模，無外部模型檔）
function mountLatte(el, opts = {}) {
  const T = THREE;
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  el.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = "none";

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, W() / H(), 0.1, 100);
  camera.position.set(0, 2.6, 7.4);
  camera.lookAt(0, 1.2, 0);

  scene.add(new T.HemisphereLight(0xfff6ea, 0x8a7a6a, 0.9));
  const key = new T.DirectionalLight(0xffffff, 0.9);
  key.position.set(3, 6, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  scene.add(key);
  const rim = new T.DirectionalLight(0xffe2c8, 0.35); rim.position.set(-4, 3, -3); scene.add(rim);

  const ground = new T.Mesh(new T.CircleGeometry(2.4, 48), new T.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const mat = (c, r = 0.85) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
  const GRAY = mat(0x5f6168), GRAY_D = mat(0x4a4c52), WHITE = mat(0xf7f4ef), PINK = mat(0xf2a7ac, 0.6),
    EYE = mat(0x8fa832, 0.35), PUPIL = mat(0x1b1b1b, 0.2), SHINE = new T.MeshBasicMaterial({ color: 0xffffff }), NOSE = mat(0xe58f98, 0.5);
  const sph = (r, m, seg = 40) => { const s = new T.Mesh(new T.SphereGeometry(r, seg, seg), m); s.castShadow = true; return s; };

  const cat = new T.Group(); scene.add(cat);
  const bodyG = new T.Group(); cat.add(bodyG);

  // 身體：灰背 + 白肚
  const body = sph(1, GRAY); body.scale.set(1.05, 0.95, 1.25); body.position.set(0, 0.95, -0.15); bodyG.add(body);
  const belly = sph(1, WHITE); belly.scale.set(0.82, 0.85, 0.9); belly.position.set(0, 0.85, 0.35); bodyG.add(belly);
  const chest = sph(0.7, WHITE); chest.position.set(0, 1.35, 0.55); chest.scale.set(1, 1.05, 0.8); bodyG.add(chest);
  // 蓬鬆頸毛
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.2; const f = sph(0.26, WHITE, 20); f.position.set(Math.sin(a) * 0.62, 1.62 - Math.abs(a) * 0.08, 0.55 + Math.cos(a) * 0.12); bodyG.add(f); }

  // 腳：白手套
  const paw = (x, z, s = 1) => { const p = sph(0.27 * s, WHITE, 24); p.scale.set(1, 0.7, 1.25); p.position.set(x, 0.2, z); cat.add(p); return p; };
  const pawL = paw(-0.38, 0.95), pawR = paw(0.38, 0.95); paw(-0.72, 0.1, 1.15); paw(0.72, 0.1, 1.15);
  for (const p of [pawL, pawR]) for (let i = -1; i <= 1; i++) { const t = sph(0.05, PINK, 12); t.position.set(i * 0.1, -0.02, 0.27); t.scale.set(1, 0.6, 1); p.add(t); }

  // 頭
  const head = new T.Group(); head.position.set(0, 2.05, 0.55); cat.add(head);
  const skull = sph(0.82, GRAY); skull.scale.set(1.12, 0.98, 1); head.add(skull);
  const cheekL = sph(0.32, WHITE); cheekL.scale.set(1.1, 0.85, 0.9); cheekL.position.set(-0.22, -0.3, 0.6); head.add(cheekL);
  const cheekR = cheekL.clone(); cheekR.position.x = 0.22; head.add(cheekR);
  const chin = sph(0.26, WHITE); chin.position.set(0, -0.46, 0.5); head.add(chin);
  const blaze = sph(0.2, WHITE); blaze.scale.set(0.38, 1.9, 0.3); blaze.position.set(0, 0.1, 0.74); head.add(blaze); // 鼻樑白線
  const nose = sph(0.085, NOSE, 16); nose.scale.set(1.3, 0.8, 0.8); nose.position.set(0, -0.14, 0.86); head.add(nose);
  // 眼睛
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(0.33 * s, 0.2, 0.68); e.rotation.y = 0.3 * s; head.add(e);
    const ball = sph(0.19, EYE, 24); ball.scale.set(1, 1.05, 0.8); e.add(ball);
    const pu = sph(0.085, PUPIL, 16); pu.scale.set(0.9, 1.5, 0.5); pu.position.z = 0.115; e.add(pu);
    const sh = new T.Mesh(new T.SphereGeometry(0.03, 10, 10), SHINE); sh.position.set(0.05 * s, 0.07, 0.15); e.add(sh);
    eyes.push(e);
  }
  // 耳朵
  const ears = [];
  for (const s of [-1, 1]) {
    const g = new T.Group(); g.position.set(0.48 * s, 0.6, 0.05); g.rotation.z = -0.35 * s; head.add(g);
    const o = new T.Mesh(new T.ConeGeometry(0.32, 0.6, 24), GRAY_D); o.castShadow = true; o.scale.z = 0.55; g.add(o);
    const i = new T.Mesh(new T.ConeGeometry(0.17, 0.38, 20), PINK); i.position.set(0, -0.04, 0.08); i.scale.z = 0.3; g.add(i);
    ears.push(g);
  }
  // 鬍鬚
  const wm = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const g = new T.BufferGeometry().setFromPoints([new T.Vector3(0.2 * s, -0.24 - k * 0.05, 0.82), new T.Vector3(0.95 * s, -0.12 - k * 0.12, 0.7)]);
    head.add(new T.Line(g, wm));
  }
  // 嘴
  const mouth = new T.Mesh(new T.TorusGeometry(0.07, 0.012, 8, 20, Math.PI), mat(0x5a4a4a)); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.25, 0.86);
  head.add(mouth); const mouth2 = mouth.clone(); head.add(mouth2);
  mouth.position.x = -0.07; mouth2.position.x = 0.07;

  // 尾巴：灰色、蓬鬆，從屁股往上捲
  const tail = new T.Group(); tail.position.set(0, 0.55, -1.25); tail.rotation.x = -1.35; cat.add(tail);
  const segs = [];
  let parent = tail;
  for (let i = 0; i < 12; i++) {
    const g = new T.Group(); g.position.set(0, i ? 0.13 : 0, 0);
    const r = 0.2 - i * 0.004;
    const s = sph(r, i > 9 ? GRAY_D : GRAY, 18); s.scale.set(1, 1.15, 1); g.add(s);
    parent.add(g); segs.push(g); parent = g;
  }
  // 互動：拖曳旋轉、點擊跳起來
  let rotY = opts.rotY ?? -0.35, vel = 0, drag = false, lastX = 0, moved = 0, jumpT = -1, blinkT = -10, nextBlink = 2;
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", e => { drag = true; moved = 0; lastX = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); vel = dx * 0.01; rotY += vel; });
  cv.addEventListener("pointerup", () => { drag = false; if (moved < 6) { jumpT = 0; opts.onPoke && opts.onPoke(); } });
  cv.style.cursor = "grab";

  const clock = new T.Clock();
  let alive = true;
  function loop() {
    if (!alive) return;
    if (!document.body.contains(el)) { alive = false; renderer.dispose(); return; }
    const t = clock.getElapsedTime(), dt = Math.min(clock.getDelta(), 0.05);
    if (!drag) { vel *= 0.94; rotY += vel + (opts.autoRotate ? 0.003 : 0); }
    cat.rotation.y = rotY;
    // 呼吸
    const br = 1 + Math.sin(t * 2) * 0.015; bodyG.scale.set(br, br, br);
    head.position.y = 2.05 + Math.sin(t * 2) * 0.02;
    head.rotation.z = Math.sin(t * 0.7) * 0.06;
    head.rotation.x = Math.sin(t * 0.5) * 0.04;
    // 尾巴擺動
    segs.forEach((g, i) => { g.rotation.x = i < 2 ? 0 : 0.16; g.rotation.z = Math.sin(t * 2.2 - i * 0.4) * 0.07; });
    // 眨眼
    if (t > nextBlink) { blinkT = t; nextBlink = t + 2 + Math.random() * 3; }
    const b = t - blinkT < 0.15 ? 0.1 : 1; eyes.forEach(e => e.scale.y = b);
    // 耳朵抖動
    ears[0].rotation.x = Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.37) > 0.92 ? 0.3 : 0);
    // 跳
    if (jumpT >= 0) { jumpT += 1 / 60; const p = jumpT / 0.6; cat.position.y = p < 1 ? Math.sin(p * Math.PI) * 0.6 : 0; if (p >= 1) jumpT = -1; }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  loop();
  const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); });
  ro.observe(el);
}
