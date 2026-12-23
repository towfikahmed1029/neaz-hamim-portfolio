import * as THREE from 'three';
import gsap from 'gsap';
import { loadLook, Look, SEW, applyFabric, studioEnv, FABRICS, fabricTex } from './gown.js';
import { looks } from './data.mjs';

const TAU = Math.PI * 2, ease = (t) => t * t * (3 - 2 * t), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
export const ramp = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const runwayLooks = looks.filter((l) => l.cuts.length);

export class Stage {
  constructor(canvas, { calm }) {
    this.calm = calm; this.canvas = canvas; this.small = matchMedia('(max-width: 820px)').matches;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, this.small ? 1.6 : 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
    this.cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60); this.mode = ''; this.ptr = { x: 0, y: 0, sx: 0, sy: 0 }; this.t = 0;
    this.env = studioEnv(r); this.buildGown(); this.buildRunway(); this.resize();
    addEventListener('pointermove', (e) => { this.ptr.x = (e.clientX / innerWidth) * 2 - 1; this.ptr.y = -(e.clientY / innerHeight) * 2 + 1; }, { passive: true });
  }
  resize() {
    const w = innerWidth, h = this.canvas.clientHeight || innerHeight; if (w === this.w && Math.abs(h - this.hh) < 2) return;
    this.w = w; this.hh = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    // phone and tablet hero: the gown stands between the header and the copy, whatever the screen height
    this.phone = matchMedia('(max-width:820px),(max-aspect-ratio:85/100)').matches; const a = 78, b = innerHeight - (w > 600 ? 252 : 220); this.heroH = this.phone ? (1.92 * h) / Math.max(180, b - a) : 2.36; this.heroY = this.phone ? this.heroH * (b / h - 0.5) + 0.02 : 0.985;
    if (this.banner) this.fitBanner();
  }
  fit(w, h) { const t = Math.tan((this.cam.fov * Math.PI) / 360); return Math.max(h / (2 * t), w / (2 * t * this.cam.aspect)); }

  /* ---------------- gown ---------------- */
  buildGown() {
    const s = this.sGown = new THREE.Scene(); s.environment = this.env; s.environmentIntensity = 0.62;
    const key = new THREE.DirectionalLight('#fff6f2', 2.3); key.position.set(-1.8, 2.9, 2.6); key.castShadow = true; key.shadow.mapSize.setScalar(this.small ? 1024 : 1536);
    Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.3, near: 0.5, far: 8 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; key.shadow.radius = 4; key.target.position.y = 0.7;
    const rim = new THREE.DirectionalLight('#dff3ff', 1.1); rim.position.set(2.4, 1.8, -2.2);
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(4, 64), new THREE.ShadowMaterial({ opacity: 0.2, color: '#2a0d14' })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    s.add(key, key.target, rim, this.floor); this.keyL = key;
    this.g = { strain: 0, spin: 0, vel: 0, twirl: -1 }; this.fabric = 'velvet';
  }
  async loadGown() {
    this.gown = new Look(await loadLook('/sim/gown.look')); const G = this.gown; applyFabric(G.mat, this.fabric); this.sGown.add(G.group);
    // compile and upload everything once, before the model steps in, so nothing stalls mid-scroll
    await Promise.all([...Object.values(G.mats).flatMap((m) => [m.map, m.normalMap]), G.uni.uLace.value].filter(Boolean).map((t) => new Promise((r) => { const f = () => (t.image?.complete ? r() : setTimeout(f, 30)); f(); })));
    const hid = [G.threads, G.cut, ...G.nest]; hid.forEach((o) => (o.visible = true)); this.cam.position.set(0, 0.8, 4); this.cam.lookAt(0, 0.8, 0);
    for (const v of [false, true]) { G.mesh.receiveShadow = v; if (this.r.compileAsync) await this.r.compileAsync(this.sGown, this.cam); } this.speck(this.sGown); hid.forEach((o) => (o.visible = false)); this.t = 0; this.ready = true;
    if (!this.calm) setTimeout(() => { if (this.heroOn && !this.g.touched) this.twirl(); }, 3600); // one turn to say hello
  }
  speck(scene) { const r = this.r; r.setScissorTest(true); r.setScissor(0, 0, 1, 1); r.render(scene, this.cam); r.setScissorTest(false); }
  warmUp(warm) {
    ['croc', 'rib'].forEach((k) => warm(() => { this.r.initTexture(fabricTex(k)); }));
    this.items.forEach((it, i) => it.l.cuts.forEach((_, k) => warm(() => this.loadCut(i, k))));
    warm(async () => { if (this.r.compileAsync) await this.r.compileAsync(this.sRun, this.cam); });
    warm(() => this.buildBanner()); warm(async () => { if (this.sBan && this.r.compileAsync) await this.r.compileAsync(this.sBan, this.cam); if (this.banner) this.r.initTexture(this.banner.mesh.material.map); });
  }
  /* keeps motion smooth on slower machines by lowering the render resolution a step at a time */
  adapt(dt) {
    this.ac = (this.ac ?? 0) + 1; this.as = (this.as ?? 0) + dt; if (this.ac < 50) return; const avg = this.as / this.ac; this.ac = this.as = 0; const pr = this.r.getPixelRatio();
    if (avg > 0.0195 && pr > 0.8) { this.slow = (this.slow ?? 0) + 1; if (this.slow > 1) { this.slow = 0; this.r.setPixelRatio(Math.max(0.8, pr * 0.82)); } } else this.slow = 0;
  }
  setFabric(name) { if (!FABRICS[name] || name === this.fabric) return; this.fabric = name; if (this.gown) applyFabric(this.gown.mat, name, (o, v) => gsap.to(o, { ...v, duration: this.calm ? 0 : 0.7, ease: 'power2.out' })); }
  /* one calm turn: the skirt lifts and trails, then settles */
  twirl() { if (this.g.twirl < 0 && this.gown) this.g.twirl = 0; }
  drag(dx) { this.g.touched = true; this.g.vel = clamp(this.g.vel + dx * 0.0009, -0.032, 0.032); if (this.g.twirl >= 0) { this.g.spin += TAU * ease(this.g.twirl); this.g.twirl = -1; } }
  updGown(dt, st) { // st: {p: process progress}
    const g = this.g, G = this.gown; this.heroOn = st.p <= 0.001; if (!this.ready) return; const p = st.p, port = this.cam.aspect < 0.85, k = this.calm ? 1 : 1 - Math.exp(-dt * 6);
    // scroll script: the model steps out > pieces come off > flat > graded nest > sewn back piece by piece > stitches up close > worn > fit map > turn
    const wipe = 1 - ramp(0.02, 0.075, p) + ramp(0.755, 0.815, p); G.uni.uWipe.value = lerp(-0.1, 2.05, wipe); G.model.visible = wipe > 0.01;
    let flat = 0; for (let i = 0; i < 8; i++) { const n = SEW.indexOf(i), a = 0.075 + (7 - n) * 0.008, b = 0.355 + n * 0.0285; G.t[i] = clamp((p - a) / 0.075, 0, 1) * (1 - clamp((p - b) / 0.05, 0, 1)); flat += G.t[i] / 8; }
    this.sewing = p > 0.35 && p < 0.61 ? clamp(Math.floor((p - 0.355) / 0.0285), 0, 7) : -1;
    const F = ramp(0.08, 0.2, p) * (1 - ramp(0.36, 0.6, p)), strain = ramp(0.86, 0.885, p) * (1 - ramp(0.93, 0.95, p)), stitch = ramp(0.6, 0.63, p) * (1 - ramp(0.745, 0.765, p));
    g.strain = lerp(g.strain, strain, k); G.uni.uStrain.value = g.strain; G.uni.uStitch.value = Math.max(stitch, F * 0.55); G.uni.uFlat.value = F;
    const line = (l, o) => { l.material.uniforms.uO.value = o; l.visible = o > 0.01; };
    line(G.threads, ramp(0.075, 0.1, p) * (1 - ramp(0.585, 0.61, p))); line(G.cut, 0.9 * F); const nest = ramp(0.235, 0.265, p) * (1 - ramp(0.33, 0.35, p)); G.nest.forEach((l, i) => line(l, nest * clamp(nest * 3 - (i === 0 || i === 3 ? 0.9 : 0), 0, 1)));
    // turning: always gentle. Whole turns are dropped silently, so nothing ever spins back
    const unwind = (a) => { if (g.turn !== undefined) g.turn -= a; if (G.net.th !== null) G.net.th -= a; };
    if (g.twirl >= 0) { if (p > 0.001) { g.spin += TAU * ease(g.twirl); g.twirl = -1; } else { g.twirl += dt / 5.2; if (g.twirl >= 1) { g.twirl = -1; unwind(TAU); } } }
    g.vel *= Math.exp(-dt * 2.6); g.spin += g.vel; if (p > 0.001) { const w = Math.round(g.spin / TAU) * TAU; if (w) { g.spin -= w; unwind(w); } g.spin -= clamp(g.spin * (1 - Math.exp(-dt * 4)), -0.9 * dt, 0.9 * dt); }
    const near = 1 - ramp(0.0, 0.07, p), idle = this.calm ? 0 : Math.sin(this.t * 0.32) * 0.2 * near, step = this.calm ? 0 : -0.55 * (1 - ramp(0, 3.2, this.t)) * near;
    const close = ramp(0.6, 0.645, p) * (1 - ramp(0.735, 0.78, p)), show = ramp(0.8, 0.86, p) * -0.5 + ramp(0.86, 0.94, p) * 1.0 + ramp(0.94, 1, p) * (TAU - 0.5);
    const want = (g.spin + idle + step + this.ptr.sx * 0.16 * near + (g.twirl >= 0 ? TAU * ease(g.twirl) : 0) + 0.32 * ramp(0.4, 0.5, p) * (1 - ramp(0.58, 0.63, p)) + show) * (1 - F); g.turn = g.turn === undefined || g.jump || this.calm ? want : g.turn + clamp(want - g.turn, -2 * dt, 2 * dt); g.jump = false;
    G.group.rotation.y = this.turn = g.turn; if (!this.calm) G.net.step(dt, g.turn, 0.5);
    this.floor.material.opacity = 0.2 * (1 - F) * (1 - close); G.mesh.castShadow = F < 0.4; const rs = flat < 0.004; if (G.mesh.receiveShadow !== rs) { G.mesh.receiveShadow = rs; G.mat.needsUpdate = true; }
    // camera
    const dH = this.fit(port ? 0.7 : 0.9, this.heroH), dF = this.fit(port ? 1.36 : 2.9, port ? 2.95 : 2.12), dS = this.fit(port ? 1.1 : 1.7, port ? 3.5 : 2.36), out = ramp(0, 0.09, p);
    let d = lerp(lerp(dH, dS, out), dF, F), cy = lerp(lerp(this.heroY, port ? 0.5 : 0.985, out), port ? 0.5 : 0.89, F), cx = port ? 0 : lerp(-0.2 * out, -0.42, F), lx = 0;
    if (close > 0) { // three close views along the seams: lace, waistband, slit
      const u = clamp((p - 0.63) / 0.115, 0, 1) * 2, V = port ? [[0.0, 1.41, 0.62], [0.02, 1.02, 0.62], [0.03, 0.72, 0.8]] : [[-0.1, 1.43, 0.5], [-0.1, 1.09, 0.5], [-0.12, 0.76, 0.72]], j = u < 1 ? 0 : 1, e = ramp(0.25, 0.85, u - j), m = (q) => lerp(V[j][q], V[j + 1][q], e);
      cx = lerp(cx, m(0), close); cy = lerp(cy, m(1), close); d = lerp(d, this.fit(m(2) * 0.8, m(2)) , close); lx = 0.05 * close * Math.sin(u * 1.5);
    }
    this.cam.position.set(cx + lx + this.ptr.sx * 0.1 * (1 - close * 0.8), cy + 0.06 * (1 - F) * (1 - close) + this.ptr.sy * 0.04, d); this.cam.lookAt(cx, cy, 0); this.flatNow = F;
  }
  /* screen position of a pattern piece, for its name tag */
  tagAt(i) { const v = this.gown.tag(i, (this._v ??= new THREE.Vector3())).project(this.cam); return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.hh]; }

  /* ---------------- runway ---------------- */
  buildRunway() {
    this.sRun = new THREE.Scene(); this.items = []; this.bl = new THREE.ImageBitmapLoader(); this.bl.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; const x = sc.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(20,5,10,.55)'); gr.addColorStop(1, 'rgba(20,5,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const shTex = new THREE.CanvasTexture(sc);
    runwayLooks.forEach((l, i) => {
      const u = { A: { value: null }, B: { value: null }, m: { value: 0 }, o: { value: 0 }, lit: { value: 1 } };
      const mk = (mirror) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: `varying vec2 v; void main(){ v=uv; vec3 p=position; p.z -= pow(abs(uv.x-.5)*2.,2.)*.09; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
        fragmentShader: `uniform sampler2D A,B; uniform float m,o,lit; varying vec2 v; void main(){ float e=smoothstep(0.,1.,clamp((m*1.6-.3)-(v.x-.5)*.6,0.,1.)); vec4 a=texture2D(A,v), b=texture2D(B,v); vec4 c=vec4(a.rgb*a.a,a.a)*(1.-e)+vec4(b.rgb*b.a,b.a)*e; if(c.a<.004) discard; c.rgb/=c.a; ${mirror ? 'c.a*=pow(max(0.,1.-v.y*2.6),1.6)*.30;' : ''} gl_FragColor=vec4(c.rgb*lit,c.a*o); #include <colorspace_fragment>\n }`.replace(' #include', '\n#include'), toneMapped: false });
      const g = new THREE.Group(), geo = new THREE.PlaneGeometry(1, 1, 16, 1), a = new THREE.Mesh(geo, mk(false)), b = new THREE.Mesh(geo, mk(true)); b.scale.y = -1;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.34), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.002; sh.renderOrder = -1;
      g.add(sh, b, a); g.position.set((i % 2 ? 1 : -1) * 0.75, 0, -i * 4.6); g.visible = false; this.sRun.add(g); this.items.push({ l, g, a, b, sh, u, tex: [], req: false });
    });
  }
  need(i) { const it = this.items[i]; if (!it || it.req) return; it.req = true; it.l.cuts.forEach((_, k) => this.loadCut(i, k)); }
  /* pictures are decoded off the main thread, then uploaded one by one */
  loadCut(i, k) {
    const it = this.items[i]; it.job ??= []; return (it.job[k] ??= this.bl.loadAsync(`/cut/${it.l.cuts[k]}.webp`).then((bmp) => {
      const t = new THREE.Texture(bmp); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; this.r.initTexture(t); it.tex[k] = t; if (k) return;
      const dress = it.l.slug === 'ruffle-apron-dress', hgt = dress ? 1.5 : 1.76, w = (hgt * bmp.width) / bmp.height, lift = dress ? 0.16 : 0;
      for (const m of [it.a, it.b]) { m.scale.x = w; m.scale.y = m === it.b ? -hgt : hgt; } it.a.position.y = hgt / 2 + lift; it.b.position.y = -hgt / 2 - lift; it.sh.scale.x = w * 1.5; it.ready = true;
    }));
  }
  updRun(dt, p) {
    const n = this.items.length, f = clamp(p, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; // dwell 0..0.72, travel .72..1
    const travel = i < n - 1 ? ramp(0.72, 1, q) : 0, pos = i + travel; this.runPos = this.runPos === undefined ? pos : lerp(this.runPos, pos, this.calm ? 1 : 1 - Math.exp(-dt * 12)); const s = this.runPos;
    this.need(i); this.need(i + 1); this.need(i + 2);
    const port = this.cam.aspect < 0.85, dist = this.fit(port ? 1.0 : 1.5, port ? 3.1 : 2.32); const j = Math.floor(s), e = s - j, xAt = (k) => this.items[clamp(k, 0, n - 1)].g.position.x;
    const cx = lerp(xAt(j), xAt(j + 1), e), z = -s * 4.6 + dist, y = port ? 0.58 : 0.92;
    this.cam.position.set(cx + this.ptr.sx * 0.16, y + 0.12 + this.ptr.sy * 0.05, z); this.cam.lookAt(cx, y, z - dist);
    this.items.forEach((it, k) => {
      const away = z - it.g.position.z; it.g.visible = !!it.ready && away > 0.3 && away < dist + 12; if (!it.g.visible) return;
      it.u.o.value = ramp(0.5, dist * 0.62, away) * (1 - ramp(dist + 2.5, dist + 11, away) * 0.92); it.sh.material.opacity = it.u.o.value;
      const vs = it.l.cuts.length, vp = k < i ? vs - 1 : k > i ? 0 : clamp((q - 0.1) / 0.56, 0, 0.9999) * (vs - 1), vi = Math.floor(vp), A = it.tex[vi] ?? it.tex[0], B = it.tex[vi + 1] ?? A;
      it.u.A.value = A; it.u.B.value = B; it.u.m.value = ramp(0.25, 0.75, vp - vi); it.g.rotation.y = -this.ptr.sx * 0.1 + (k === j ? 0 : 0);
    });
    return { i, travel, s };
  }

  /* ---------------- contact banner: live cloth ---------------- */
  async buildBanner() {
    if (this.banner || this.bw) return; this.bw = true; await document.fonts.load('900 100px "Anybody Variable"').catch(() => {});
    const s = this.sBan = new THREE.Scene(); s.environment = this.env; s.environmentIntensity = 0.55; const k = new THREE.DirectionalLight('#fff', 2.4); k.position.set(-2, 2.5, 3); s.add(k);
    this.ray = new THREE.Raycaster(); this.fitBanner();
  }
  fitBanner() {
    if (this.banner) { this.sBan.remove(this.banner.mesh); this.banner.mesh.geometry.dispose(); this.banner.mesh.material.map.dispose(); }
    const port = this.cam.aspect < 0.85, W = port ? 1.5 : 3.3, H = port ? 1.5 : 1.35, nx = port ? 26 : 52, ny = port ? 26 : 22, lines = port ? ['LET’S', 'BUILD', 'SOME', 'THING'] : ['LET’S BUILD', 'SOMETHING'];
    const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round((2048 * H) / W); const x = c.getContext('2d'); x.fillStyle = '#c4121f'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#f3c6c6'; x.lineWidth = 5; x.setLineDash([26, 14]); x.strokeRect(26, 26, c.width - 52, c.height - 52);
    x.fillStyle = '#fbe3e0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 100px "Anybody Variable"'; if ('fontStretch' in x) x.fontStretch = 'ultra-expanded';
    const lh = (c.height - 130) / lines.length; lines.forEach((t, i) => { const w = x.measureText(t).width; x.save(); x.translate(c.width / 2, 65 + lh * (i + 0.54)); x.scale((c.width - 170) / w, (lh * 0.94) / 74); x.fillText(t, 0, 0); x.restore(); });
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(W, H, nx - 1, ny - 1); const mesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.42, sheen: 0.6, sheenColor: new THREE.Color('#ff8a8a'), sheenRoughness: 0.4 })); mesh.frustumCulled = false; this.sBan.add(mesh);
    const P = geo.attributes.position.array, cons = []; const id = (i, j) => j * nx + i, dx = W / (nx - 1), dy = H / (ny - 1);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (i < nx - 1) cons.push([id(i, j), id(i + 1, j), dx]); if (j < ny - 1) cons.push([id(i, j), id(i, j + 1), dy]); if (i < nx - 1 && j < ny - 1) cons.push([id(i, j), id(i + 1, j + 1), Math.hypot(dx, dy)], [id(i + 1, j), id(i, j + 1), Math.hypot(dx, dy)]); if (i < nx - 2) cons.push([id(i, j), id(i + 2, j), dx * 2]); if (j < ny - 2) cons.push([id(i, j), id(i, j + 2), dy * 2]); }
    const pins = new Map(); const np = port ? 4 : 7; for (let q = 0; q < np; q++) { const i = Math.round((q * (nx - 1)) / (np - 1)); pins.set(id(i, 0), [P[i * 3] * 0.955, H / 2, 0]); }
    this.banner = { mesh, P, O: Float32Array.from(P), cons, pins, W, H, n: nx * ny, hit: new THREE.Vector3() };
  }
  updBanner(dt) {
    const b = this.banner; if (!b) return; const { P, O, cons, pins, n } = b; const port = this.cam.aspect < 0.85;
    this.cam.position.set(0, 0, this.fit(b.W * (port ? 1.08 : 1.12), b.H * (port ? 2.3 : 1.8))); this.cam.lookAt(0, 0, 0); b.mesh.position.y = port ? 0.62 : 0.3;
    this.cam.updateMatrixWorld(); this.ray.setFromCamera(this.ptr, this.cam); const o = this.ray.ray.origin, d = this.ray.ray.direction, tt = -o.z / d.z, hx = o.x + d.x * tt, hy = o.y + d.y * tt - b.mesh.position.y; const vx = hx - (b.lx ?? hx), vy = hy - (b.ly ?? hy); b.lx = hx; b.ly = hy; const sp = Math.min(0.09, Math.hypot(vx, vy)); const R = 0.34;
    for (let i = 0; i < n; i++) { const j = i * 3; for (let q = 0; q < 3; q++) { const v = (P[j + q] - O[j + q]) * 0.972; O[j + q] = P[j + q]; P[j + q] += v; } P[j + 1] -= 0.00065; if (!this.calm) P[j + 2] += (Math.sin(this.t * 1.3 + P[j] * 3.4) + Math.sin(this.t * 0.8 - P[j] * 2.1 + P[j + 1] * 2)) * 0.00016; const l = Math.hypot(P[j] - hx, P[j + 1] - hy); if (l < R) { const w = (1 - l / R) ** 2; P[j + 2] -= w * sp * 0.55; P[j] += vx * w * 0.12; P[j + 1] += vy * w * 0.12; } }
    for (let q = 0; q < 7; q++) { for (const [a, c, L] of cons) { const i = a * 3, k = c * 3, x = P[i] - P[k], y = P[i + 1] - P[k + 1], z = P[i + 2] - P[k + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, m = ((l - L) / l) * 0.5; P[i] -= x * m; P[i + 1] -= y * m; P[i + 2] -= z * m; P[k] += x * m; P[k + 1] += y * m; P[k + 2] += z * m; } for (const [i, v] of pins) P.set(v, i * 3); }
    b.mesh.geometry.attributes.position.needsUpdate = true; b.mesh.geometry.computeVertexNormals();
  }

  tick(dt, mode, st) {
    this.t += dt; const q = this.ptr, k = 1 - Math.exp(-dt * 5); q.sx = lerp(q.sx, q.x, k); q.sy = lerp(q.sy, q.y, k);
    if (mode !== this.mode) { this.mode = mode; this.canvas.style.visibility = mode ? 'visible' : 'hidden'; } if (!mode) return null;
    let out = null; if (mode === 'gown' && !this.ready) this.r.clear(); else if (mode === 'gown') { this.updGown(dt, st); this.r.toneMappingExposure = 1; this.r.render(this.sGown, this.cam); } else if (mode === 'run') { out = this.updRun(dt, st.p); this.r.render(this.sRun, this.cam); } else if (mode === 'ban' && this.banner) { this.updBanner(dt); this.r.render(this.sBan, this.cam); } else this.r.clear();
    this.adapt(dt); return out;
  }
}
