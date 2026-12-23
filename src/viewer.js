/* full-screen picture viewer: close, previous, next, thumbnails, arrow keys, Esc, swipe, and zoom to read the seams */
const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
export function viewer() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, box = document.createElement('dialog'); box.className = 'view'; box.setAttribute('aria-label', 'Picture viewer');
  box.innerHTML = `<div class="vtop"><p class="vname"><b></b><span></span></p><p class="vnum" aria-live="polite"></p><button class="vb" data-close aria-label="Close">${I('M5.500 5.500l13 13M18.500 5.500l-13 13')}</button></div>
    <div class="vmid"><button class="vb vprev" data-prev aria-label="Previous picture">${I('M14.500 5l-7 7 7 7')}</button><div class="vpic"><img alt="" draggable="false"></div><button class="vb vnext" data-next aria-label="Next picture">${I('M9.500 5l7 7-7 7')}</button></div>
    <div class="vend"><div class="vthumbs" role="group" aria-label="All pictures"></div><div class="vbar"><a class="vgo" href="#">See this look</a><button data-prev>Previous</button><button data-next>Next</button><button data-close>Close</button></div></div>`;
  document.body.append(box);
  const q = (s) => box.querySelector(s), im = q('.vpic img'), pic = q('.vpic'), th = q('.vthumbs'); let list = [], cur = 0, from = null, key = '';
  const zoom = (on, e) => { pic.classList.toggle('zoom', on); if (on) pan(e); else im.style.transformOrigin = ''; };
  const pan = (e) => { const r = pic.getBoundingClientRect(); im.style.transformOrigin = `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}% ${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`; };
  const go = (i, dir = 0) => {
    cur = (i + list.length) % list.length; const t = list[cur]; zoom(false); im.src = t.src; im.alt = `${t.name}: ${t.cap}`; q('.vname b').textContent = t.name; q('.vname span').textContent = t.cap; q('.vnum').textContent = `${cur + 1} / ${list.length}`; const a = q('.vgo'); a.hidden = !t.page; if (t.page) a.href = t.page;
    if (dir && !calm) im.animate([{ opacity: 0, transform: `translateX(${dir * 46}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    [...th.children].forEach((b, k) => b.setAttribute('aria-current', k === cur)); const b = th.children[cur]; if (b) th.scrollTo({ left: b.offsetLeft - th.clientWidth / 2 + b.offsetWidth / 2, behavior: calm || !dir ? 'auto' : 'smooth' });
    for (const k of [1, -1]) new Image().src = list[(cur + k + list.length) % list.length].src;
  };
  const step = (d) => go(cur + d, d);
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if ('prev' in b.dataset) step(-1); else if ('next' in b.dataset) step(1); else if ('close' in b.dataset) box.close(); });
  th.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { const i = [...th.children].indexOf(b); go(i, Math.sign(i - cur)); } });
  box.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  // drag or swipe sideways to change picture, swipe down to close, tap to zoom
  pic.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY }; try { pic.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } });
  pic.addEventListener('pointermove', (e) => { if (pic.classList.contains('zoom')) return pan(e); if (from) im.style.transform = `translateX(${(e.clientX - from.x) * 0.6}px)`; });
  const end = (e) => { if (!from) return; const x = e.clientX - from.x, y = e.clientY - from.y, z = pic.classList.contains('zoom'); from = null; im.style.transform = ''; if (e.type === 'pointercancel') return; if (!z && Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1); else if (!z && y > 110) box.close(); else if (Math.hypot(x, y) < 8) { const r = im.getBoundingClientRect(), s = Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight), w = (im.naturalWidth * s) / 2, cx = r.left + r.width / 2; !z && Math.abs(e.clientX - cx) > w ? box.close() : zoom(!z, e); } };
  pic.addEventListener('pointerup', end); pic.addEventListener('pointercancel', end);
  let back = null; box.addEventListener('close', () => { document.documentElement.classList.remove('viewing'); (list[cur]?.el ?? back)?.focus({ preventScroll: true }); list[cur]?.el?.scrollIntoView({ block: 'nearest' }); });
  return (items, i) => { list = items; back = document.activeElement; const k = items.map((t) => t.src).join(); if (k !== key) { key = k; th.innerHTML = items.map((t) => `<button aria-label="${t.name}, ${t.cap}"><img src="${t.thumb}" alt="" loading="lazy" decoding="async"></button>`).join(''); } box.showModal(); document.documentElement.classList.add('viewing'); go(i); q('[data-next]').focus({ preventScroll: true }); };
}
