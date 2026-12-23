import { writeFileSync, mkdirSync } from 'node:fs';
import { me, looks, jobs, count } from '../src/data.mjs';
const out = (p, s) => { if (/\$\{|undefined|=> `/.test(s)) throw new Error('unfilled text in ' + p); writeFileSync(new URL('../' + p, import.meta.url), s); };
mkdirSync(new URL('../work', import.meta.url), { recursive: true });
const run = looks.filter((l) => l.cuts.length), by = (s) => looks.find((l) => l.slug === s);

const site = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/$/, '') : process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const person = { '@type': 'Person', '@id': site + '/#neaz', name: me.name, alternateName: 'Neaz Hamim', jobTitle: me.role, image: site + '/img/neaz.webp', url: site + '/', sameAs: [me.linkedin], worksFor: { '@type': 'Organization', name: jobs[0].at }, address: { '@type': 'PostalAddress', addressLocality: 'Tongi, Gazipur', addressCountry: 'BD' }, knowsLanguage: ['bn', 'en'], knowsAbout: ['3D fashion design', 'CLO 3D', 'Virtual sampling', 'Pattern making', 'Pattern grading', 'Gerber AccuMark PDS', 'Tech packs'] };
const FONT = ['anybody/files/anybody-latin-standard-normal', 'instrument-sans/files/instrument-sans-latin-standard-normal'].map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/node_modules/@fontsource-variable/${f}.woff2">`).join('');
const page = ({ title, desc, body, js, path = '', cls = '', img = '/img/share.jpg', bg = '#d9d7dc', ld = [], head = '', index = true }) => `<!doctype html>
<html lang="en" class="${cls}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="author" content="${me.name}"><meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex'}"><meta name="theme-color" content="${bg}">
${site && index ? `<link rel="canonical" href="${site}${path || '/'}"><meta property="og:url" content="${site}${path || '/'}">` : ''}
<meta property="og:site_name" content="Neaz Hamim"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="${path ? 'article' : 'website'}"><meta property="og:image" content="${site}${img}"><meta property="og:image:alt" content="${esc(title)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">${FONT}${head}
<link rel="stylesheet" href="/src/style.css">
${ld.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body style="--bg:${bg}">
<a class="skip" href="#main">Skip to content</a>
${body}
<script type="module" src="/src/${js}"></script>
</body>
</html>
`;
const NAV = [
  ['#hero', 'Home', '<path d="M4 11 12 4.500l8 6.500v8.500h-5.500V14h-5v5.500H4z"/>'],
  ['#work', 'Work', '<path d="M12 9V7.6c1.7-.5 2.3-1.4 2.3-2.4A2.3 2.3 0 0 0 9.8 4.6M12 9l9 6.6c.9.7.5 2-.6 2H3.6c-1.1 0-1.5-1.3-.6-2Z"/>'],
  ['#skills', 'Skills', '<circle cx="6" cy="6.4" r="2.6"/><circle cx="6" cy="17.6" r="2.6"/><path d="M8.2 7.9 20.5 17M8.2 16.1 20.5 7"/>'],
  ['/gallery', 'Gallery', '<path d="M4 4h7v9H4zM13.500 4H20v5h-6.500zM13.500 11.500H20V20h-6.500zM4 15.500h7V20H4z"/>'],
  ['/about', 'About', '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.6-4.300 3.500-6.300 7.500-6.300s6.900 2 7.500 6.300"/>'],
  ['#contact', 'Contact', '<path d="M3.500 5.500h17v13h-17zM4 6.200l8 6.800 8-6.800"/>'],
];
const link = (home, h) => (h === '#hero' ? (home ? '#hero' : '/') : (home || h[0] === '/' ? '' : '/') + h);
const header = (home, here = '') => `<header class="top">
  <a class="mark" href="/" aria-label="Neaz Hamim, home"><img src="/img/neaz-toon.svg" width="44" height="44" alt=""><span><b>Neaz Hamim</b><small>${me.role}</small></span></a>
  <nav aria-label="Main">${NAV.map(([h, t, d]) => `<a href="${link(home, h)}"${h === here ? ' aria-current="page"' : ''}${h === '#work' ? ' data-tray' : ''}${home && h === '#hero' ? ' data-top' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg><span>${t}</span></a>`).join('')}<i class="ind" aria-hidden="true"></i></nav>
  <a class="getcv" href="${me.cv}" download aria-label="Download CV">${ICON.cv}<span><i>Download </i>CV</span></a>
  <i class="thread" aria-hidden="true"><b></b></i>
  <div class="tray" aria-hidden="true" inert>${run.map((l) => `<a href="/work/${l.slug}" style="--b:${l.bg}"><img data-src="/cut/${l.cuts[0]}.webp" alt=""><span>${l.name}</span></a>`).join('')}</div>
</header>`;
const hem = '<i class="hem" aria-hidden="true"></i>', drop = '<i class="hem drop" aria-hidden="true"></i>';

const ICON = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.97L2 22l5.17-1.5A9.93 9.93 0 1 0 12.04 2Zm0 1.8a8.13 8.13 0 1 1-4.2 15.1l-.3-.18-3.05.88.9-2.96-.2-.31A8.13 8.13 0 0 1 12.04 3.8ZM8.6 7.3c-.2 0-.5.06-.76.35-.26.28-1 .97-1 2.36s1.02 2.74 1.16 2.93c.15.19 1.98 3.16 4.88 4.3 2.42.96 2.9.77 3.43.72.52-.05 1.69-.69 1.92-1.36.24-.66.24-1.23.17-1.35-.07-.12-.26-.19-.54-.33-.29-.14-1.69-.83-1.95-.93-.26-.1-.45-.14-.64.15-.19.28-.73.92-.9 1.11-.16.2-.33.22-.61.08-.29-.15-1.2-.45-2.3-1.42a8.6 8.6 0 0 1-1.58-1.97c-.17-.29-.02-.44.12-.58.13-.13.29-.34.43-.5.14-.17.19-.29.28-.48.1-.19.05-.35-.02-.5-.07-.14-.63-1.55-.88-2.11-.23-.5-.47-.47-.64-.47Z"/></svg>',
  li: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.98 3.2a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6ZM3 9.4h3.96V21H3V9.4Zm6.3 0h3.8v1.6h.05c.53-.95 1.83-1.95 3.76-1.95 4.02 0 4.76 2.52 4.76 5.8V21h-3.96v-5.45c0-1.3-.03-2.97-1.86-2.97-1.87 0-2.15 1.42-2.15 2.88V21H9.3V9.4Z"/></svg>',
  cv: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3.5v11m-4.6-4.4L12 14.7l4.6-4.6M4 19.8h16"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" d="M3.500 5.500h17v13h-17zM4 6.200l8 6.800 8-6.800"/></svg>',
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" d="M6.500 3.500h3l1.700 4.300-2.100 1.600a11 11 0 0 0 5.500 5.500l1.600-2.100 4.300 1.700v3a2.500 2.500 0 0 1-2.700 2.500C10.300 19.500 4.500 13.700 4 6.200a2.500 2.500 0 0 1 2.500-2.700Z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M9 9h11v11H9zM15 9V4H4v11h5"/></svg>',
};
const tel = me.phone.replace(/[^+\d]/g, '');
const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
const copy = (v, n) => `<button class="copy" data-copy="${v}" aria-label="Copy ${n}">${ICON.copy}<b>Copy</b></button>`;
const footer = (home) => `<footer class="foot" id="foot">${hem}
  <div class="fmain">
    <div class="fsay"><h2>Have a garment in mind?</h2><p>Send a sketch, a tech pack or just the idea.</p></div>
    <ul class="freach">
      <li><a href="mailto:${me.email}">${ICON.mail}<span>${me.email}</span></a>${copy(me.email, 'email address')}</li>
      <li><a href="tel:${tel}">${ICON.tel}<span>${me.phone}</span></a>${copy(tel, 'phone number')}</li>
    </ul>
    <p class="fgo"><a class="wa" href="https://wa.me/${tel.slice(1)}?text=${encodeURIComponent(me.whatsapp)}" target="_blank" rel="noopener">${ICON.wa}<span>WhatsApp</span></a><a class="rnd" href="${me.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${ICON.li}</a><a class="rnd" href="${me.cv}" download aria-label="Download CV">${ICON.cv}</a></p>
  </div>
  <div class="fend"><p>${me.role}, ${me.place}. <time data-clock></time></p><a href="#top" data-top>Back to top</a></div>
  <p class="sr" role="status" id="copied"></p>
</footer>`;

/* ---------- landing ---------- */
const steps = [
  ['Pattern', 'Eight pieces, one gown.', 'This is my own CLO 3D file, opened up. Every piece you see is the real pattern, laid flat.'],
  ['Grade', 'One pattern, every size.', 'XS to XL nested around the base size, with each measurement checked against the size chart.'],
  ['Sew', 'Part by part.', 'Each piece goes back on and closes edge to edge. The red threads join the points that are sewn together.'],
  ['Stitch', 'Look at the seams.', 'Lace set into the bodice, a waistband joined all the way round, a clean edge down the slit.'],
  ['Drape', 'Then somebody wears it.', 'The cloth is simulated on the body, so the folds land where that fabric would really put them.'],
  ['Fit', 'Red is tight, blue is loose.', 'How far the cloth stretches compared with its flat pattern. This is what I correct before anyone cuts fabric.'],
  ['Move', 'Finally, it has to live.', 'A garment is approved in motion, not on a hanger. Keep scrolling and it turns for you.'],
];
const PARTS = ['Back bodice, left', 'Neckband', 'Lace teardrop', 'Back bodice, right', 'Waistband', 'Wrap skirt', 'Front skirt', 'Front bodice'], SEWN = [7, 2, 0, 3, 1, 4, 5, 6];
const skills = [
  ['p-bodice', '3D Fashion Designer', ['CLO 3D garment development', 'Virtual sampling', 'Garment simulation', '3D visualization', 'Fit evaluation and correction'], 'M4 5 L30 2 C34 16 62 16 68 2 L95 6 C86 26 90 38 99 46 L95 98 L5 98 L1 44 C10 36 12 20 4 5Z', 'M12 13 L24 10 C34 25 62 25 72 10 L86 13 C81 28 84 40 92 49 L89 92 L11 92 L8 48 C15 38 18 24 12 13Z'],
  ['p-sleeve', 'Pattern making', ['2D pattern development', 'Pattern grading', 'Gerber AccuMark PDS', 'Pattern layout', 'Fabric consumption'], 'M1 36 C18 34 26 2 50 2 C74 2 82 34 99 36 L88 98 L12 98Z', 'M9 41 C24 38 32 9 50 9 C68 9 76 38 91 41 L82 92 L18 92Z'],
  ['p-skirt', 'Technical design', ['Tech pack development', 'Fashion flat sketching', 'Garment construction', 'Size charts and POMs'], 'M24 3 C40 8 60 8 76 3 L99 88 C70 100 30 100 1 88Z', 'M30 11 C43 14 57 14 70 11 L90 84 C66 92 34 92 10 84Z'],
  ['p-collar', 'Software', ['CLO 3D', 'Gerber AccuMark PDS', 'Adobe Photoshop', 'Adobe Illustrator', 'CapCut', 'Microsoft Excel and Word'], 'M2 14 C28 -1 72 -1 98 14 L93 96 C66 86 34 86 7 96Z', 'M9 21 C32 9 68 9 91 21 L87 86 C64 79 36 79 13 86Z'],
];
// garments without a model hang as cutouts, the rest as prints on clip hangers: [file, look, height, card ratio]
const CUT = { 'bomber-front': [945, 1172], 'apron-front': [905, 1300], 'ruffle-top': [830, 1056] };
const rack = [['bomber-front', 'leather-bomber', 1.08], ['slip-back-s', 'satin-slip-gown', 1.05, 0.7], ['apron-front', 'ruffle-apron-dress', 1.2], ['hoodie-maroon-front-s', 'hoodie-and-pant', 1.12, 0.72], ['ruffle-top', 'kids-dresses', 0.86], ['cowl-front-s', 'cowl-neck-mini', 1.02, 0.74], ['qipao-back-s', 'dragon-qipao', 1.1, 0.7], ['active-noir-back-s', 'racerback-active-set', 1.08, 0.72], ['puff-pose-s', 'kids-dresses', 1, 0.86]];
const ways = [['fuchsia', 'Fuchsia', '#dba9b4', '#b3154f'], ['teal', 'Teal', '#9cc7be', '#4e8f8a'], ['maroon', 'Maroon', '#cfa9a4', '#5c0d10'], ['charcoal', 'Charcoal', '#a3a2a4', '#2a2a2b']];
const hoodieLayer = ([k, name, bg], i) => { const v = k === 'charcoal' ? ['charcoal-back', 'charcoal-turn', 'charcoal-back'] : [`${k}-back`, `${k}-front`, `${k}-turn`]; return `<div class="way" data-way="${i}" style="background:${bg}"><b class="wayword" aria-hidden="true">${name}</b>${v.map((c, j) => `<img class="w${j}" src="/cut/hoodie-${c}.webp" width="585" height="1500" alt="${j === 1 ? `Hoodie and pant in ${name.toLowerCase()}` : ''}" loading="lazy" decoding="async">`).join('')}</div>`; };

out('index.html', page({
  title: 'Neaz Hamim | 3D Fashion Designer, CLO 3D Portfolio', desc: 'Portfolio of Neaz Mohammed Hamim, 3D fashion designer in Bangladesh. CLO 3D garments, virtual sampling, pattern making, grading and tech packs.', js: 'main.js', cls: 'home',
  head: '<link rel="preload" as="image" href="/img/gown-poster.webp" fetchpriority="high"><link rel="preload" as="fetch" crossorigin href="/sim/gown.look">',
  ld: [{ '@type': 'WebSite', '@id': site + '/#site', url: site + '/', name: 'Neaz Hamim', description: 'Portfolio of a 3D fashion designer', inLanguage: 'en', publisher: { '@id': site + '/#neaz' } }, { '@type': 'ProfilePage', url: site + '/', isPartOf: { '@id': site + '/#site' }, mainEntity: { '@id': site + '/#neaz' } }, person],
  body: `<canvas id="stage" aria-hidden="true"></canvas>
${header(true)}
<main id="main">
<section id="hero" class="layer">
  <div class="pin back"><p class="giant" aria-hidden="true"><span class="ga">Neaz</span><span class="gb">Hamim</span></p></div>
  <div class="pin front">
    <h1 class="sr">Neaz Mohammed Hamim, 3D fashion designer</h1>
    <img class="poster" src="/img/gown-poster.webp" width="356" height="1121" alt="Model in a red velvet halter gown with a lace teardrop, waistband and high slit, made in CLO 3D" fetchpriority="high">
    <div class="intro"><p class="lead"><span><i>Garments you can turn,</i></span><span><i>before they are sewn.</i></span></p>
      <p class="sublead">${me.role}. I draft the pattern, sew it in CLO 3D and hand over a virtual sample.</p>
      <p class="acts"><a class="btn solidbtn" href="#work">See the work</a><a class="talk" href="#contact">Get in touch</a></p></div>
    <div class="cloth"><p class="clothname" aria-live="polite">Carmine velvet</p>
      <div class="fan" role="group" aria-label="Change the fabric">${[['velvet', 'Carmine velvet'], ['satin', 'Coral satin'], ['croc', 'Cognac croc'], ['knit', 'Teal rib knit']].map(([k, n], i) => `<button data-fabric="${k}" data-name="${n}" aria-label="${n}" aria-pressed="${!i}" style="--i:${i}"><i style="background-image:url(/img/sw-${k}.webp)"></i></button>`).join('')}</div>
      <button class="spin" data-twirl>${I('M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4 4v4.200h4.200')}Twirl it</button></div>
    <div class="tape" role="slider" tabindex="0" aria-label="Turn the dress" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0"><i></i></div>
  </div>
</section>

<section id="process" class="layer" aria-label="How a garment is made">
  <div class="pin front">
    <ol class="steps">${steps.map(([a, b, c], i) => `<li data-step="${i}"><h2>${a}</h2><p class="big">${b}</p><p>${c}</p></li>`).join('')}</ol>
    <ul class="sizes" aria-hidden="true"><li>XS</li><li>S</li><li class="on">M</li><li>L</li><li>XL</li></ul>
    <div class="legend" aria-hidden="true"><span>Loose</span><i></i><span>Tight</span><p>Stretch against the flat pattern, 0 to 55%</p></div>
    <ol class="parts" aria-hidden="true">${SEWN.map((k) => `<li>${PARTS[k]}</li>`).join('')}</ol>
    <div class="tags" aria-hidden="true">${PARTS.map((n, i) => `<span data-tag="${i}">${n.replace('bodice, ', '').replace(' teardrop', '')}</span>`).join('')}</div>
    <div class="seam" aria-hidden="true"><i></i></div>
  </div>
</section>

<section id="about" class="solid">${hem}${drop}
  <div class="aboutgrid">
    <figure class="me"><i class="bolt" aria-hidden="true"></i><img src="/img/neaz.webp" width="900" height="989" alt="Portrait of Neaz Mohammed Hamim in a navy suit and black-framed glasses" decoding="async"></figure>
    <div class="who"><h2>I’m Neaz.</h2>
    <p class="statement">I make clothes in 3D. At TOCOLABS I have taken more than 100 garments from first concept to virtual sample, with over 150 flats and tech packs behind them.</p>
    <dl><div><dt>Now</dt><dd>${jobs[0].role}, ${jobs[0].at}</dd></div><div><dt>Tools</dt><dd>CLO 3D, Gerber AccuMark PDS, Photoshop, Illustrator</dd></div><div><dt>Range</dt><dd>Knit and woven, evening gowns to kidswear</dd></div><div><dt>Based in</dt><dd>${me.place}</dd></div></dl>
    <a class="btn" href="/about">More about me</a></div>
  </div>
</section>

<section id="work" class="layer" aria-label="Selected work" style="--n:${run.length}">
  <div class="pin back"><p class="runword" aria-hidden="true"></p></div>
  <div class="pin front">
    ${run.map((l, i) => `<article class="look${l.dark ? ' dark' : ''}" data-look="${i}"><p class="cat">${l.cat}</p><h2>${l.name}</h2><p>${l.text}</p><a class="btn" href="/work/${l.slug}">See every view</a><img class="fallback" src="/cut/${l.cuts[0]}.webp" alt="" loading="lazy"></article>`).join('\n    ')}
  </div>
</section>

<section id="ruffle" class="tall night">${hem}
  <div class="pin"><div class="ring"><img class="r1" src="/img/ruffle-stage.webp" width="1800" height="1964" alt="Ruffle halter gown on a round stage lit by three rings" loading="lazy"><img class="r2" src="/img/ruffle-close.webp" width="1800" height="1964" alt="Ruffle halter gown, close view" loading="lazy"></div>
  <div class="cap"><h2>Ruffle halter gown</h2><p>${by('ruffle-halter-gown').text}</p><a class="btn" href="/work/ruffle-halter-gown">See every view</a></div></div>
</section>

<section id="hoodie" class="tall" style="--n:${ways.length}">
  <div class="pin">${ways.map(hoodieLayer).join('')}
  <div class="cap"><h2>Hoodie and pant</h2><p>${by('hoodie-and-pant').text}</p>
  <div class="swatches" role="group" aria-label="Colorway">${ways.map(([k, n, , c], i) => `<button data-go="${i}" aria-pressed="${!i}" aria-label="${n}"><i style="--c:${c}"></i></button>`).join('')}</div><a class="btn" href="/work/hoodie-and-pant">See every view</a></div></div>
</section>

<section id="skills" class="solid">${hem}
  <div class="skillhead"><h2 class="grade">Skills, cut<br>to size</h2>
  <div class="sizer"><p>Grade it</p><div role="radiogroup" aria-label="Size">${['XS', 'S', 'M', 'L', 'XL'].map((s, i) => `<label><input type="radio" name="size" value="${i}"${i === 2 ? ' checked' : ''}><span>${s}</span></label>`).join('')}</div></div></div>
  <div class="marker">${skills.map(([c, t, l, d, d2]) => `<div class="piece ${c}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="nest n1" d="${d}"/><path class="nest n2" d="${d}"/><path class="cut" d="${d}"/><path class="stitch" d="${d2}"/></svg><div><h3>${t}</h3><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>`).join('')}</div>
</section>

<section id="bomber" class="tall night">${hem}
  <div class="zipstick"><canvas id="leather" role="img" aria-label="Leather bomber jacket. Its zip opens as you scroll"></canvas>
  <div class="cap"><h2>Leather bomber</h2><p>${by('leather-bomber').text}</p><a class="btn" href="/work/leather-bomber">See every view</a></div><p class="torch">Move the light across the leather.</p></div>
  <div class="lining"><div id="experience">
    <h2>Experience</h2>
    ${jobs.map((j) => `<article class="job"><p class="when">${j.when}</p><h3>${j.role}</h3><p class="at">${j.at}</p><p>${j.text}</p></article>`).join('\n    ')}
    <article class="job care"><h3>Training and education</h3>
      <dl><dt>CLO 3D training</dt><dd>Poran A</dd><dt>2D CAD pattern making</dt><dd>Smart Creative Zone</dd><dt>BBA in Marketing, since 2023</dt><dd>Bhawal Badre Alam Govt. College, National University</dd><dt>Languages</dt><dd>Bengali, native. English, advanced.</dd></dl></article>
  </div></div>
</section>

<section id="rack" class="solid">${hem}${drop}<div class="rackpin">
  <div class="rackhead"><h2>Pull something<br>off the rack</h2><a class="btn solidbtn" href="/gallery">Open the gallery, ${count} renders</a></div>
  <div class="rail"><div class="rod" aria-hidden="true"></div><ul>${rack.map(([c, s, h, r]) => `<li class="${r ? 'card' : ''}" style="--h:${h};--r:${r ?? 1}"><a href="/work/${s}"><svg viewBox="0 0 100 46" aria-hidden="true"><path d="M50 26 V16 C50 11 58 11 58 5 C58 -1 47 -1 46 5 ${r ? 'M50 26 V34 M14 34 H86' : 'M50 26 L6 43 H94 Z'}"/>${r ? '<path d="M15 32 H25 V46 H15Z M75 32 H85 V46 H75Z"/>' : ''}</svg><img src="/${r ? 'img' : 'cut'}/${c}.webp"${CUT[c] ? ` width="${CUT[c][0]}" height="${CUT[c][1]}"` : ''} alt="${by(s).name}" loading="lazy" decoding="async" draggable="false"></a></li>`).join('')}</ul></div>
</div></section>

<section id="contact" class="layer"><h2 class="sr">Let’s build something</h2></section>
</main>
${footer(true)}`,
}));

/* ---------- gallery ---------- */
const WHITE = new Set(['ruffle-close', 'slip-back', 'slip-front', 'slip-side', 'slip-turn']);
const cats = [...new Set(looks.map((l) => l.cat))];
out('gallery.html', page({
  title: '3D Garment Renders Gallery | Neaz Hamim', desc: `All ${count} 3D garment renders by fashion designer Neaz Hamim: eveningwear, activewear, streetwear, menswear, outerwear, dresses and kidswear.`, js: 'gallery.js', cls: 'inner', path: '/gallery',
  ld: [{ '@type': 'CollectionPage', name: '3D garment renders', url: site + '/gallery', about: { '@id': site + '/#neaz' }, hasPart: looks.map((l) => ({ '@type': 'VisualArtwork', name: l.name, url: `${site}/work/${l.slug}`, image: `${site}/img/${l.img[0][0]}.webp` })) }, person],
  body: `${header(false, '/gallery')}
<main id="main" class="gal">
  <div class="galhead"><h1>Gallery</h1><p>${looks.length} looks, ${count} renders, all built in CLO 3D. Open any picture to see it full size and zoom into the seams.</p></div>
  <div class="filters" role="group" aria-label="Filter by category"><button aria-pressed="true" data-cat="">All <small>${count}</small></button>${cats.map((c) => `<button aria-pressed="false" data-cat="${c}">${c} <small>${looks.filter((l) => l.cat === c).reduce((n, l) => n + l.img.length, 0)}</small></button>`).join('')}</div>
  <div class="wall">${looks.flatMap((l) => l.img.map(([f, c], i) => `<a class="tile${i ? '' : ' feat'}${WHITE.has(f) ? ' white' : ''}${l.dark ? ' dk' : ''}" href="/img/${f}.webp" data-cat="${l.cat}" data-slug="${l.slug}" data-name="${l.name}" data-cap="${c}" style="background:${l.bg}"><img src="/img/${f}${i ? '-s' : ''}.webp" alt="${l.name}: ${c}" ${l === looks[0] ? '' : 'loading="lazy" '}decoding="async"><span class="tcap"><b>${i ? c : l.name}</b>${i ? '' : `<small>${l.cat}</small>`}</span></a>`)).join('')}</div>
</main>
${footer(false)}`,
}));

/* ---------- about ---------- */
const facts = [['100+', 'garments taken from concept to virtual sample'], ['150+', 'front and back flats and tech packs'], [String(looks.length), `looks in this portfolio, ${count} renders`]];
out('about.html', page({
  title: 'About Neaz Hamim | 3D Fashion Designer in Bangladesh', desc: 'Neaz Mohammed Hamim is a 3D fashion designer in Tongi, Gazipur. Experience at TOCOLABS, CLO 3D and pattern making skills, training and education.', js: 'look.js', cls: 'inner', path: '/about', bg: '#f0c4c2',
  ld: [{ '@type': 'ProfilePage', url: site + '/about', mainEntity: { '@id': site + '/#neaz' } }, person],
  body: `${header(false, '/about')}
<main id="main" class="ab">
<section class="abtop" data-hd="#f0c4c2">
  <figure class="me"><i class="bolt" aria-hidden="true"></i><img src="/img/neaz.webp" width="900" height="989" alt="Portrait of Neaz Mohammed Hamim in a navy suit and black-framed glasses" fetchpriority="high"></figure>
  <div class="abwho"><h1>Neaz Mohammed Hamim</h1><p class="abrole">${me.role} at ${jobs[0].at}</p>
    <p class="ablead">I draft the pattern, sew it in CLO 3D and correct the fit on screen, so a design can be approved before anyone cuts fabric.</p>
    <p class="abacts"><a class="btn solidbtn" href="${me.cv}" download>Download CV</a><a class="btn" href="#contact">Get in touch</a></p></div>
</section>
<ul class="abfacts">${facts.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul>
<section class="abexp" data-hd="#d9d7dc"><h2>Experience</h2>
  <ol>${jobs.map((j, i) => `<li${i ? '' : ' class="now"'}><p class="when">${j.when}</p><div><h3>${j.role}</h3><p class="at">${j.at}</p></div><p class="what">${j.text}</p></li>`).join('')}</ol>
</section>
<section class="abskill" data-hd="#dfe3dc"><h2>What I do</h2><div>${skills.map(([, t, l]) => `<article><h3>${t}</h3><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></article>`).join('')}</div></section>
<section class="abedu" data-hd="#f8efec"><h2>Training and education</h2><dl><div><dt>CLO 3D training</dt><dd>Poran A</dd></div><div><dt>2D CAD pattern making</dt><dd>Smart Creative Zone</dd></div><div><dt>BBA in Marketing, since 2023</dt><dd>Bhawal Badre Alam Govt. College, National University</dd></div><div><dt>Languages</dt><dd>Bengali, native. English, advanced.</dd></div></dl></section>
<section class="abwork" data-hd="#ccd6d8"><h2>Some of the work</h2><div>${['halter-gown', 'leather-bomber', 'dragon-qipao', 'racerback-active-set'].map(by).map((l) => `<a href="/work/${l.slug}" style="background:${l.bg}"><img src="/img/${l.img[0][0]}.webp" alt="${l.name}" loading="lazy" decoding="async"><span>${l.name}</span></a>`).join('')}</div><a class="btn" href="/gallery">Open the gallery</a></section>
<div id="contact"></div>
</main>
${footer(false)}`,
}));

/* ---------- one page per look ---------- */
looks.forEach((l, i) => {
  const nx = looks[(i + 1) % looks.length];
  out(`work/${l.slug}.html`, page({
    title: `${l.name}, 3D ${l.cat} Design | Neaz Hamim`, desc: `${l.text} 3D garment by fashion designer Neaz Hamim.`, js: 'look.js', path: `/work/${l.slug}`,
    ld: [{ '@type': 'VisualArtwork', name: l.name, description: l.text, artform: '3D garment render', genre: l.cat, url: `${site}/work/${l.slug}`, image: l.img.map(([f]) => `${site}/img/${f}.webp`), creator: { '@id': site + '/#neaz' } }, { '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Gallery', '/gallery'], [l.name, `/work/${l.slug}`]].map(([name, u], k) => ({ '@type': 'ListItem', position: k + 1, name, item: site + u })) }, person], cls: 'inner lookpage' + (l.dark ? ' darkpage' : ''), bg: l.bg, img: `/img/${l.img[0][0]}.webp`,
    body: `${header(false)}
<main id="main">
  <div class="lookhead"><p class="cat">${l.cat}</p><h1>${l.name}</h1><p>${l.text}</p><ul>${l.focus.map((f) => `<li>${f}</li>`).join('')}</ul></div>
  <div class="views${l.img.length < 3 ? ' few' : ''}">${l.img.map(([f, c, r], k) => `<figure style="--r:${r.toFixed(3)}"><a href="/img/${f}.webp" data-cap="${c}" aria-label="Open ${c}"><img src="/img/${f}.webp" alt="${l.name}: ${c}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></a><figcaption>${c}</figcaption></figure>`).join('')}</div>
  <a class="nextlook" href="/work/${nx.slug}"><span>Next look</span><b>${nx.name}</b><img src="/img/${nx.img[0][0]}-s.webp" alt="" loading="lazy"></a>
</main>
${footer(false)}`,
  }));
});
out('404.html', page({ title: 'Page not found, Neaz Hamim', desc: 'This page does not exist.', js: 'look.js', cls: 'inner', index: false, body: `${header(false)}<main id="main" class="lost"><h1>This piece was never cut.</h1><p>The page you asked for does not exist.</p><a class="btn" href="/">Back to the studio</a></main>` }));
/* search engines: robots and an image sitemap. Full addresses are only known once the site has a domain (SITE_URL, or Vercel fills it in) */
out('public/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
const today = new Date().toISOString().slice(0, 10), loc = (u, im = []) => `<url><loc>${site}${u}</loc><lastmod>${today}</lastmod>${im.map((f) => `<image:image><image:loc>${site}/img/${f}.webp</image:loc></image:image>`).join('')}</url>`;
if (site) out('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[loc('/', ['neaz']), loc('/gallery'), loc('/about', ['neaz']), ...looks.map((l) => loc(`/work/${l.slug}`, l.img.map(([f]) => f)))].join('\n')}\n</urlset>\n`);
console.log('pages:', looks.length + 4, 'renders:', count);
