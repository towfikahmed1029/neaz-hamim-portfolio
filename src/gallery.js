import { header } from './ui.js';
import { viewer } from './viewer.js';
header();
const $$ = (s) => [...document.querySelectorAll(s)], tiles = $$('.tile'), open = viewer(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const item = (t) => ({ el: t, src: t.getAttribute('href'), thumb: t.querySelector('img').getAttribute('src'), name: t.dataset.name, cap: t.dataset.cap, page: '/work/' + t.dataset.slug });
function filter(c, push = true) { tiles.forEach((t) => (t.hidden = !!c && t.dataset.cat !== c)); $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === c)); if (push) history.replaceState(null, '', c ? '#' + c.toLowerCase() : location.pathname); }
$$('.filters button').forEach((b) => b.addEventListener('click', () => {
  filter(b.dataset.cat); const w = document.querySelector('.wall'); if (w.getBoundingClientRect().top < 0) w.scrollIntoView();
  if (!calm) tiles.filter((t) => !t.hidden).slice(0, 14).forEach((t, i) => t.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 26, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}));
const h = $$('.filters button').find((b) => b.dataset.cat && '#' + b.dataset.cat.toLowerCase() === location.hash); if (h) filter(h.dataset.cat, false);
tiles.forEach((t) => t.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); const l = tiles.filter((x) => !x.hidden); open(l.map(item), l.indexOf(t)); }));
