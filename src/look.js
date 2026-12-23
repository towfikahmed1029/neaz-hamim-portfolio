import { header } from './ui.js';
import { viewer } from './viewer.js';
header();
const pics = [...document.querySelectorAll('.views a')];
if (pics.length) { const open = viewer(), list = pics.map((a) => ({ el: a, src: a.getAttribute('href'), thumb: a.getAttribute('href').replace('.webp', '-s.webp'), name: document.querySelector('h1').textContent, cap: a.dataset.cap })); pics.forEach((a, i) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); open(list, i); })); }
