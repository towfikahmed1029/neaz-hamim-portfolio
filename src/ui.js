/* header: always on screen. Clear at the very top, frosted once the page moves; a red thread is sewn along it as you scroll */
export function header() {
  const h = document.querySelector('.top'), th = h.querySelector('.thread b'), nav = h.querySelector('nav'); let on = null, max = 1;
  const size = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); f(); };
  const f = () => { const s = scrollY > 24; if (s !== on) { on = s; h.classList.toggle('stuck', s); } th.style.transform = `translateX(${(Math.min(1, scrollY / max) * 100 - 100).toFixed(2)}%)`; };
  addEventListener('scroll', f, { passive: true }); new ResizeObserver(size).observe(document.body); addEventListener('resize', size); size();
  // colour of the strip = colour of the section below it
  const secs = [...document.querySelectorAll('main > section, .foot')], lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); return m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11; }; let lastC = '';
  const tint = () => { let e = null; for (const s of secs) { const b = box(s); if (b.top <= 44 && b.bottom > 44) e = s; } if (e?.id === 'bomber' && box(document.querySelector('#experience')).top < innerHeight * 1.05) e = null, c0 = '#f0c4c2'; else c0 = ''; const c = c0 || e?.dataset.hd || (e && getComputedStyle(e).backgroundColor) || ''; const col = !c || c === 'rgba(0, 0, 0, 0)' ? getComputedStyle(document.body).backgroundColor : c; if (col === lastC) return; lastC = col; const x = document.createElement('i'); x.style.color = col; document.body.append(x); const rgb = getComputedStyle(x).color; x.remove(); const dark = lum(rgb) < 110; h.style.setProperty('--hb', col); h.style.setProperty('--hf', dark ? '#fbeceb' : '#1c0b0f'); h.style.setProperty('--hr', dark ? '#ff4b58' : '#c4121f'); }; let c0 = '';
  let tq = 0; const tk = () => { tq = 0; tint(); }; addEventListener('scroll', () => { if (!tq) tq = setTimeout(tk, 60); }, { passive: true }); setInterval(tk, 400); requestAnimationFrame(tk);
  // the marker glides to the hovered link and returns to the current one
  const ind = nav.querySelector('.ind'), go = (a) => { if (!a) { ind.style.opacity = 0; return; } ind.style.opacity = 1; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; }, home = () => go(nav.querySelector('[aria-current]'));
  nav.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') go(e.target.closest('a') ?? nav.querySelector('[aria-current]')); }); nav.addEventListener('pointerleave', home); addEventListener('resize', home); document.fonts.ready.then(home); home();
  // "Work" opens a small tray with the runway looks; pictures load on first use
  const tray = h.querySelector('.tray'), tl = nav.querySelector('[data-tray]'); let tm = 0; const wide = matchMedia('(hover:hover) and (min-width:821px)');
  const set = (o) => { clearTimeout(tm); tm = setTimeout(() => { if (o) tray.querySelectorAll('[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); tray.classList.toggle('open', o); tray.inert = !o; tray.ariaHidden = String(!o); }, o ? 90 : 220); };
  if (wide.matches) { for (const e of [tl, tray]) { e.addEventListener('pointerenter', () => set(true)); e.addEventListener('pointerleave', () => set(false)); } addEventListener('scroll', () => tray.classList.contains('open') && set(false), { passive: true }); addEventListener('keydown', (e) => e.key === 'Escape' && set(false)); }
  return home;
}

/* footer clock: the time where Neaz works */
const ck = document.querySelector('[data-clock]'); if (ck) { const f = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Dhaka' }), t = () => (ck.textContent = f.format(new Date()) + ' here now'); t(); setInterval(t, 20000); }

/* cached section positions, so scrolling never forces a layout */
const els = new Map();
const measure = () => { for (const [e, b] of els) { const r = e.getBoundingClientRect(); b.y = r.top + scrollY; b.h = r.height; } };
let queued = false; const later = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; measure(); }); };
addEventListener('resize', later); addEventListener('load', later);
export function box(e) {
  if (!els.has(e)) { const r = e.getBoundingClientRect(); els.set(e, { y: r.top + scrollY, h: r.height }); if (els.size === 1) new ResizeObserver(later).observe(document.body); }
  const b = els.get(e), top = b.y - scrollY; return { top, height: b.h, bottom: top + b.h };
}

/* run heavy preparation one piece at a time while the browser is idle */
const jobs = []; let busy = false, lastScroll = 0; addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 900 }) : (f) => setTimeout(f, 60);
async function pump() { if (busy) return; busy = true; while (jobs.length) { await new Promise(idle); if (performance.now() - lastScroll < 140 && jobs.waited < 25) { jobs.waited++; await new Promise((r) => setTimeout(r, 80)); continue; } jobs.waited = 0; try { await jobs.shift()(); } catch (e) { console.warn(e); } } busy = false; }
jobs.waited = 0;
export const warm = (f) => { jobs.push(f); pump(); };

/* footer: copy buttons (with a fallback, because browsers block the clipboard API on plain http) and back to top */
const put = async (t) => {
  if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(t);
  const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(a); a.select(); a.setSelectionRange(0, t.length); const ok = document.execCommand('copy'); a.remove(); if (!ok) throw new Error('copy blocked');
};
document.querySelectorAll('[data-copy]').forEach((b) => { let tm; b.addEventListener('click', async () => { const l = b.querySelector('b'); let msg = 'Copied'; try { await put(b.dataset.copy); b.classList.add('done'); } catch { msg = 'Press and hold'; } b.focus({ preventScroll: true }); l.textContent = msg; document.getElementById('copied').textContent = msg === 'Copied' ? b.dataset.copy + ' copied' : ''; clearTimeout(tm); tm = setTimeout(() => { l.textContent = 'Copy'; b.classList.remove('done'); }, 1800); }); });
document.querySelectorAll('[data-top]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); window.__lenis ? window.__lenis.scrollTo(0, { duration: 1.6, force: true }) : scrollTo(0, 0); }));
