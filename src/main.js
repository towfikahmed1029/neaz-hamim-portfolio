import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initSections, fitWord } from './sections.js';
import { header, box, warm } from './ui.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
let lenis = null;
if (!calm) { lenis = window.__lenis = new Lenis({ lerp: 0.1, anchors: true }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const markNav = header(); document.body.classList.add('pad');

/* the name stretches like cloth when the page opens */
const gi = $('.giant'), name = { w: calm ? 100 : 50, k: 0 };
const fitName = () => { // widest letterform that fits its column
  $$('.giant span').forEach((s) => { let lo = 50, hi = 150; s.style.setProperty('--w', 150); const v = getComputedStyle(s).writingMode !== 'horizontal-tb', max = v ? s.clientHeight : s.clientWidth; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; s.style.setProperty('--w', m); const r = document.createRange(); r.selectNodeContents(s); r.getBoundingClientRect()[v ? 'height' : 'width'] > max ? (hi = m) : (lo = m); } s.dataset.w = lo; }); setName();
};
const setName = () => $$('.giant span').forEach((s) => s.style.setProperty('--w', (50 + ((+s.dataset.w || 100) - 50) * name.k).toFixed(1)));
document.fonts.ready.then(() => { if (calm) name.k = 1; fitName(); if (!calm) gsap.to(name, { k: 1, duration: 2.4, ease: 'elastic.out(1,.55)', onUpdate: setName }); });

let stage = null;
(async () => {
  try { const m = await import('./stage.js'); ramp = m.ramp; stage = new m.Stage($('#stage'), { calm }); window.__stage = stage; stage.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('.poster').classList.remove('gone'); }); stage.canvas.addEventListener('webglcontextrestored', () => $('.poster').classList.add('gone')); stage.loadGown().then(() => { $('.poster').classList.add('gone'); stage.warmUp(warm); preload(); }).catch((e) => { console.warn(e); root.classList.add('nogl'); ScrollTrigger.refresh(); }); }
  catch (e) { console.warn('3D unavailable', e); stage = null; root.classList.add('nogl'); ScrollTrigger.refresh(); }
})();
let ramp = (a, b, v) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/* decode the pictures further down before they are needed */
const preload = () => $$('#ruffle img, #hoodie img, #rack img').forEach((im) => warm(async () => { im.loading = 'eager'; await im.decode().catch(() => {}); }));
const hero = $('#hero'), proc = $('#process'), work = $('#work'), contact = $('#contact'), canvas = $('#stage');
const steps = $$('.steps li'), looks = $$('.look'), word = $('.runword'), seam = $('.seam'), sizes = $('.sizes'), legend = $('.legend');
const win = [[0.05, 0.225], [0.235, 0.345], [0.36, 0.6], [0.62, 0.75], [0.77, 0.85], [0.86, 0.94], [0.95, 1.3]];
const show = (el, o, y = 0) => { const k = o.toFixed(3) + y.toFixed(1); if (el._k === k) return; el._k = k; el.style.opacity = o.toFixed(3); el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; el.style.transform = y ? `translateY(${y.toFixed(1)}px)` : ''; };
const mix = (a, b, t) => gsap.utils.interpolate(a, b, t);
const procBg = [[0, '#d9d7dc'], [0.07, '#d9d7dc'], [0.14, '#e6dcd6'], [0.35, '#e6dcd6'], [0.42, '#efc6c5'], [0.58, '#efc6c5'], [0.64, '#e9d9d3'], [0.75, '#e9d9d3'], [0.81, '#d9d7dc'], [0.88, '#cbdfe0'], [0.93, '#cbdfe0'], [0.98, '#e5a3a4']];
const grad = (st, p) => { for (let i = 1; i < st.length; i++) if (p <= st[i][0]) return mix(st[i - 1][1], st[i][1], (p - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return st.at(-1)[1]; };
/* name tags on the flat pieces, and the list that ticks off as each part is sewn */
const parts = $('.parts'), pli = [...parts.children], tags = $$('[data-tag]'); let sewn = -2;
const labels = (p) => {
  const o = ramp(0.185, 0.2, p) * (1 - ramp(0.345, 0.36, p)), q = ramp(0.35, 0.37, p) * (1 - ramp(0.6, 0.62, p)); show(parts, q);
  tags.forEach((t) => { show(t, stage?.ready ? o : 0); if (o > 0.01 && stage?.ready) { const [x, y] = stage.tagAt(+t.dataset.tag); const dy = { 0: -16, 3: 16 }[t.dataset.tag] ?? 0; t.style.transform = `translate(${x.toFixed(1)}px,${(y + dy).toFixed(1)}px) translate(-50%,-50%)`; } });
  const s = p > 0.605 ? 8 : stage?.sewing ?? -1; if (s !== sewn) { sewn = s; pli.forEach((l, i) => { l.classList.toggle('done', i < s); l.classList.toggle('now', i === s); }); }
};
let data = null; import('./data.mjs').then((d) => { data = d.looks.filter((l) => l.cuts.length); });
let bgNow = ''; const setBg = (c) => { if (c !== bgNow) { bgNow = c; document.body.style.backgroundColor = c; seam.style.setProperty('--bg', c); } };
let wordNow = -1;
/* the sewing keeps its own calm pace: however hard someone scrolls, the story moves at a steady speed.
   A very long jump fades out and in at the new place instead of racing through every step */
let pp = 0, hop = 0;
const pace = (to, dt) => {
  if (calm) return (pp = to); const d = to - pp;
  if (!hop && Math.abs(d) > 0.3) hop = 0.001;
  if (hop) { const was = hop; hop += dt / 0.44; if (was < 0.5 && hop >= 0.5) { pp = to; if (stage) stage.g.jump = true; } if (hop >= 1) hop = 0; canvas.style.opacity = hop ? Math.abs(hop - 0.5) * 2 : ''; if (!hop || was >= 0.5) pp = to; return pp; }
  const max = 0.075 * dt; return (pp += Math.max(-max, Math.min(max, d * (1 - Math.exp(-dt * 9)))));
};

gsap.ticker.add((time, dms) => {
  const dt = Math.min(0.05, dms / 1000), vh = innerHeight; if (root.classList.contains('nogl')) return;
  const ph = box(proc), wr = box(work), cr = box(contact);
  let mode = '', st = { p: 0 }, y = 0;
  if (ph.bottom > 0) { mode = 'gown'; st.p = Math.max(0, Math.min(1, -ph.top / (ph.height - vh))); if (ph.top > 0) st.p = 0; y = Math.min(0, ph.bottom - vh); }
  else if (wr.top < vh && wr.bottom > 0) { mode = 'run'; st.p = -wr.top / (wr.height - vh); y = wr.top > 0 ? wr.top : Math.min(0, wr.bottom - vh); }
  else if (cr.top < vh) { mode = 'ban'; y = cr.top; if (cr.bottom < 0) mode = ''; }
    if (stage && cr.top < vh * 3) stage.buildBanner();
  canvas.style.transform = y ? `translate3d(0,${y.toFixed(1)}px,0)` : '';
  if (mode === 'gown') {
    const p = st.p = pace(st.p, dt); setBg(grad(procBg, p)); seam.style.setProperty('--p', p);
    steps.forEach((el, i) => { const [a, b] = win[i], o = ramp(a, a + 0.025, p) * (1 - ramp(b - 0.02, b, p)); show(el, o, (1 - ramp(a, a + 0.03, p)) * 46 - ramp(b - 0.02, b, p) * 30); });
    sizes.style.opacity = ramp(0.24, 0.265, p) * (1 - ramp(0.33, 0.35, p)); legend.style.opacity = ramp(0.865, 0.885, p) * (1 - ramp(0.925, 0.94, p)); labels(p);
  }
  if (mode === 'ban') setBg('#d9d7dc');
  if (mode === 'run' && data) {
    const n = looks.length, f = Math.max(0, Math.min(0.99999, st.p)) * n, i = Math.floor(f), q = f - i, tr = i < n - 1 ? ramp(0.72, 1, q) : 0;
    setBg(tr ? mix(data[i].bg, data[i + 1].bg, tr) : data[i].bg);
    const near = tr > 0.5 ? i + 1 : i; if (near !== wordNow) { wordNow = near; word.textContent = data[near].word; fitWord(word, 140, 0.27, 0.62); }
    word.style.setProperty('--word', data[near].dark ? '#c4121f88' : '#ffffff8c'); const wo = tr ? Math.abs(tr - 0.5) * 2 : 1; word.style.opacity = wo.toFixed(2); word.style.transform = `translateY(-54%) scaleX(${(0.62 + 0.38 * wo).toFixed(3)})`;
    looks.forEach((el, k) => { const inn = k === 0 ? ramp(-0.06, 0.02, st.p) : k === i ? 1 : k === i + 1 ? ramp(0.8, 1, tr) : 0, out = k === i && i < n - 1 ? 1 - ramp(0.66, 0.78, q) : 1; show(el, k === i || k === i + 1 ? (k === i ? out * (k === 0 ? inn : 1) : inn) : 0, k === i ? (1 - out) * -30 : (1 - inn) * 40); });
  }
  stage?.tick(dt, mode, st); if (mode === 'gown' && st.p < 0.02) setTape();
});

/* fabric buttons, drag to turn, twirl */
const pick = (n) => { stage?.setFabric(n); $$('[data-fabric]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.fabric === n)); const l = $('.clothname'); l.textContent = $(`[data-fabric=${n}]`).dataset.name; };
/* tailor's tape under the gown: shows how far it is turned, and turns it */
const tape = $('.tape'), strip = $('.tape i'); let deg = -1; const setTape = () => { const a = stage?.turn ?? 0; strip.style.transform = `translate3d(${((((a / (Math.PI * 2)) % 1) + 1) % 1 * 360 - 360).toFixed(1)}px,0,0)`; const d = Math.round(((((a * 180) / Math.PI) % 360) + 360) % 360 / 15) * 15 % 360; if (d !== deg) { deg = d; tape.setAttribute('aria-valuenow', d); } };
tape.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); stage?.drag(k * 28); } });
$$('[data-fabric]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.fabric))); $('[data-twirl]').addEventListener('click', () => stage?.twirl());
let px = null; hero.addEventListener('pointerdown', (e) => { if (!e.target.closest('button,a')) px = e.clientX; }); addEventListener('pointermove', (e) => { if (px === null) return; stage?.drag(e.clientX - px); px = e.clientX; }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => (px = null));

initSections({ calm, lenis, $, $$ });
const links = $$('.top nav a[href^="#"]'), marks = [['#hero', '#hero'], ['#work', '#work'], ['#skills', '#skills'], ['#contact', '#contact']];
marks.forEach(([s, h]) => ScrollTrigger.create({ trigger: s, start: 'top 50%', end: s === '#work' ? () => '+=' + ($('#skills').offsetTop - $('#work').offsetTop) : 'bottom 50%', onToggle: (t) => links.forEach((a) => { if (a.getAttribute('href') === h) t.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }) || markNav() }));
let rw = innerWidth; addEventListener('resize', () => { stage?.resize(); if (innerWidth !== rw) { rw = innerWidth; fitName(); } });
