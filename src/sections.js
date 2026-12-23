import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { box, warm } from './ui.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

/* largest size at which a word still fits the window at its widest cut */
export function fitWord(el, wd, vw, vh) { el.style.fontStretch = wd + '%'; el.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(el); const w = r.getBoundingClientRect().width || 1; el.style.fontSize = Math.min((innerWidth * 0.95 * 100) / w, innerHeight * vh, innerWidth * vw * 2) + 'px'; }

export function initSections({ calm, lenis, $, $$ }) {
  /* about: words ink in as you read */
  const s = $('.statement'); s.innerHTML = s.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
  gsap.to('.statement span', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#about', start: 'top 55%', end: 'center 45%', scrub: true } });

  /* ruffle: ride the camera through the light rings */
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#ruffle', start: 'top top', end: 'bottom bottom', scrub: calm ? true : 0.6 } });
  gsap.set('.ring .r2', { scale: 1 / 1.8, xPercent: -50, yPercent: -50, x: 0, y: 0 }); gsap.set('.ring .r1', { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  tl.fromTo('.ring', { scale: 0.92 }, { scale: 1.8, duration: 1, ease: 'power1.inOut' }, 0).to('.ring .r2', { opacity: 1, duration: 0.2 }, 0.62).to('.ring .r1', { opacity: 0, duration: 0.12 }, 0.8).from('#ruffle .cap', { autoAlpha: 0, y: 50, duration: 0.14 }, 0.1).to({}, { duration: 0.12 });

  /* hoodie: colorways wipe in with a blob cut like the garment panels */
  const fw = () => $$('.wayword').forEach((w) => fitWord(w, 150, 0.17, 0.4)); document.fonts.ready.then(fw); addEventListener('resize', fw);
  const ways = $$('.way'), sw = $$('.swatches button'), hood = $('#hoodie'); let cur = -1; const n = ways.length;
  const blob = (el, r, ph) => { if (r >= 1) { el.style.clipPath = 'none'; return; } const W = innerWidth, H = innerHeight, R = Math.hypot(W, H) * 0.86 * r, pts = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2, q = R * (1 + 0.2 * Math.sin(a * 2 + ph) + 0.13 * Math.sin(a * 3 - ph * 1.7)); pts.push(`${(W * 0.5 + Math.cos(a) * q * 0.9).toFixed(0)}px ${(H * 0.52 + Math.sin(a) * q * 1.1).toFixed(0)}px`); } el.style.clipPath = `polygon(${pts.join(',')})`; };
  const st = ScrollTrigger.create({ trigger: hood, start: 'top top', end: 'bottom bottom', onUpdate: upd, onRefresh: upd });
  function upd(t) { const f = t.progress * (n - 0.35); ways.forEach((w, i) => { const r = i ? ss(i - 0.42, i + 0.08, f) : 1; w.style.visibility = r > 0 ? 'visible' : 'hidden'; blob(w, r, i * 1.9 + f * 0.8); w.children[0].style.transform = `scaleX(${(0.6 + 0.4 * r).toFixed(3)})`; }); const c = clamp(Math.floor(f + 0.17), 0, n - 1); if (c !== cur) { cur = c; hood.dataset.hd = ways[c].style.backgroundColor; sw.forEach((b, i) => b.setAttribute('aria-pressed', i === c)); } }
  sw.forEach((b, i) => b.addEventListener('click', () => { const y = st.start + ((i + 0.2) / (n - 0.35)) * (st.end - st.start); lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo(0, y); }));

  /* skills: grading + pieces landing on the marker */
  const sk = $('#skills'), W = [52, 78, 100, 122, 148], G = [0.92, 0.96, 1, 1.04, 1.08]; const size = (i) => { sk.style.setProperty('--gw', matchMedia('(max-width:820px),(max-aspect-ratio:85/100)').matches ? Math.min(W[i], 104) : W[i]); sk.style.setProperty('--g', G[i]); };
  $$('.sizer input').forEach((i) => i.addEventListener('change', () => size(+i.value))); size(2);
  if (!calm) $$('.piece').forEach((p, i) => gsap.from(p, { y: 260 + i * 70, rotate: [-16, 11, -9, 14][i], x: [-80, 40, -30, 90][i], ease: 'none', scrollTrigger: { trigger: '.marker', start: 'top 100%', end: 'top 32%', scrub: 0.7 } }));

  leather($, calm);

  /* section edges hang like a hem and flatten as they arrive */
  if (!calm) $$('.hem').forEach((el) => { const dn = el.classList.contains('drop'), sec = el.parentElement, foot = sec.classList.contains('foot'); gsap.fromTo(el, { scaleY: dn ? 0 : 1 }, { scaleY: dn ? 1 : 0, ease: 'none', scrollTrigger: { trigger: sec, start: dn ? 'bottom bottom' : 'top bottom+=12%', end: dn ? 'bottom top' : foot ? 'bottom bottom' : 'top top', scrub: true } }); });

  /* rack: hangers swing with scroll speed and hover */
  const li = $$('.rail li').map((el) => ({ el, a: 0, v: 0 })), ul = $('.rail ul'), rack = $('#rack'); let on = false; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(rack);
  li.forEach((o) => o.el.addEventListener('pointerenter', (e) => { const r = o.el.getBoundingClientRect(); o.v += e.clientX < r.left + r.width / 2 ? -0.9 : 0.9; }));
  // the section is as tall as the rail is long: scrolling down walks you along it, left to right
  let travel = -1; const size2 = () => { const t = Math.max(0, Math.ceil(ul.scrollWidth - innerWidth)); if (t === travel) return; travel = t; rack.style.height = `calc(100svh + ${t}px)`; ScrollTrigger.refresh(); }; size2(); new ResizeObserver(size2).observe(ul); addEventListener('resize', size2);
  ul.addEventListener('focusin', (e) => { if (!e.target.matches(':focus-visible')) return; const l = e.target.closest('li'), x = clamp(l.offsetLeft - innerWidth * 0.3, 0, travel), y = scrollY + box(rack).top + x; $('.rail').scrollLeft = 0; lenis ? lenis.scrollTo(y, { duration: 0.5 }) : scrollTo(0, y); });
  let sx = 0; gsap.ticker.add((t, d) => { if (!on) return; const dt = Math.min(0.04, d / 1000), tx = -clamp(-box(rack).top, 0, travel), dx = tx - sx; sx = tx; if (dx) ul.style.transform = `translate3d(${tx.toFixed(1)}px,0,0)`; if (calm) return; li.forEach((o, i) => { o.v += (-o.a * 42 - o.v * 2.1 + clamp(-dx, -40, 40) * (1.1 + (i % 3) * 0.25)) * dt; o.a += o.v * dt; o.el.style.transform = `rotate(${(clamp(o.a, -0.4, 0.4) * 24).toFixed(2)}deg)`; }); });
}

/* the bomber: first the whole jacket, then up close under a moving light, then its own zip runs down and the
   two real front panels part over the lining. Panels, opening and slider are all cut from the render itself. */
async function leather($, calm) {
  const c = $('#leather'), sec = $('#bomber'), cap = $('#bomber .cap'), torch = $('.torch'); let run = false, ready = false, gl, u = {}, key = '', m = { x: 0.62, y: 0.4 }, tm = { ...m }, moved = 0;
  sec.addEventListener('pointermove', (e) => { tm = { x: e.clientX / innerWidth, y: e.clientY / innerHeight }; moved = performance.now(); });
  const init = async () => {
    gl = c.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true }); if (!gl) throw new Error('no webgl');
    const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; }; const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D A,B,M,Z; uniform vec2 R,L,C,K,Q; uniform float P,O,H,T,X,W;
      float l(vec3 c){return dot(c,vec3(.3,.59,.11));} float hB(vec2 u){return l(texture2D(B,u).rgb);}
      float sm(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
      void main(){ float asp=R.x/R.y; vec3 bg=vec3(.122,.106,.098); float z=sm(0.05,.5,P), fx=sm(.44,.62,P); bool port=asp<.85; vec2 q; vec3 a=bg;
        if(fx<1.){ vec2 cA=port?vec2(.5,.33):vec2(mix(.64,.55,z),.52), pv=vec2(.5,.27); float hA=(port?.86:1.32)*mix(1.,3.1,z); q=(v-cA); q.x*=asp; vec2 uA=q/hA; uA.x/=.857; uA+=mix(vec2(.5,.515),pv,z);
          a=texture2D(A,clamp(uA,0.,1.)).rgb; float e=sm(0.,.16,uA.x)*sm(1.,.84,uA.x)*sm(0.,.1,uA.y)*sm(1.,.9,uA.y); a=mix(bg,a,e); }
        if(fx<=0.){ float v0=port?1.-sm(.62,.8,v.y)*.86:1.-sm(.5,-.1,v.x)*sm(.35,.9,v.y)*.72; gl_FragColor=vec4(mix(bg*.6,a,v0),1.); return; }
        q=v-C; q.x*=asp; vec2 r=q/H; r.x/=.857; r+=K;
        float n=max(0.,T-r.y)*H/.62, ww=asp/(.857*H), g=ww*(X*(1.-exp(-2.3*n))*sm(0.,.32,n)+.1*n)*sm(0.,.14,O);
        vec2 uL=r+vec2(g,0.), uR=r-vec2(g,0.); float bl=texture2D(M,clamp(uL,.002,.998)).r, br=texture2D(M,clamp(uR,.002,.998)).g, mL=sm(.36,.64,bl), mR=sm(.36,.64,br);
        float mm=r.y>T?1.:max(mL,mR); vec2 uB=clamp(r.y>T?r:(mL>mR?uL:uR),.002,.998);
        vec2 d=(L-v); d.x*=asp; float at=1./(1.+dot(d,d)*7.), op=sm(.02,.4,O), amb=mix(.26,.66,op); vec3 ld=normalize(vec3(d,.24)), hv=normalize(ld+vec3(0.,0.,1.)); vec3 lit=vec3(0.);
        if(mm>0.){ vec3 b=texture2D(B,uB).rgb; float s=1.5/1100.; vec3 nn=normalize(vec3(-(hB(uB+vec2(s,0.))-hB(uB-vec2(s,0.)))*5.,-(hB(uB+vec2(0.,s))-hB(uB-vec2(0.,s)))*5.,1.));
          float df=max(dot(nn,ld),0.), sp=pow(max(dot(nn,hv),0.),46.), mk=sm(.06,.2,l(b)); lit=b*(amb+1.75*df*at)+vec3(1.,.82,.62)*sp*at*.55*mk; }
        float vg=port?1.-sm(.62,.8,v.y)*.86:1.-sm(.5,-.1,v.x)*sm(.35,.9,v.y)*.72; lit=mix(bg*.6,lit,mix(vg,1.,op));
        float sL=0.,sR=0.; for(int i=0;i<4;i++){ float o=float(i)*.0065; sL+=texture2D(M,clamp(uL-vec2(o,.004),.002,.998)).r; sR+=texture2D(M,clamp(uR+vec2(o,-.004),.002,.998)).g; }
        float hole=mix(1.,.42*clamp((sL+sR)*.25,0.,1.),op); vec4 col=vec4(lit*mm,mm)+(1.-mm)*vec4(vec3(.008),1.)*hole;
        vec2 w=r-Q; w.x*=.857; float cs=cos(W), sn=sin(W); w=mat2(cs,sn,-sn,cs)*w; w.x/=.857; vec2 su=(w+vec2(.40233,.672)-vec2(.36333,.66286))/vec2(.05333,.07429);
        if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.){ vec4 k=texture2D(Z,su); vec3 kc=k.rgb*(amb+.5+1.5*at)+vec3(1.,.9,.8)*at*.06; col=mix(col,vec4(kc,1.),k.a); }
        gl_FragColor=mix(vec4(a,1.),col,fx); }`));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); for (const k of 'ABMZRLCKQPOHTXW') u[k] = gl.getUniformLocation(p, k);
    const load = async (src, i, f = gl.RGB) => { const bmp = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'none' }); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, bmp); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
    await Promise.all([load('/img/bomber-front.webp', 0), load('/img/bomber-open.webp', 1), load('/img/bomber-mask.webp', 2), load('/img/bomber-slider.webp', 3, gl.RGBA)]); 'ABMZ'.split('').forEach((k, i) => gl.uniform1i(u[k], i)); ready = true;
  };
  let job = null; const start = () => (job ??= init().catch((x) => { console.warn(x); document.documentElement.classList.add('nozip'); ScrollTrigger.refresh(); }));
  new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) start(); }, { rootMargin: '80% 0px' }).observe(sec); warm(start);
  // where the closed zip runs in the picture (u at a given v)
  const TV = [0.671, 0.686, 0.743, 0.8, 0.857, 0.914, 0.986, 1], TU = [0.4023, 0.3987, 0.3837, 0.3703, 0.3577, 0.3467, 0.3293, 0.326], trk = (v) => { let i = 0; while (i < TV.length - 2 && v > TV[i + 1]) i++; return TU[i] + ((TU[i + 1] - TU[i]) * (v - TV[i])) / (TV[i + 1] - TV[i]); };
  const mix = (a, b, t) => a + (b - a) * t; let S = null, T = 0.671, sw = 0, shown = '';
  gsap.ticker.add((t, d) => {
    if (!run) return; const vh = innerHeight, b = box(sec), at = -b.top / vh, end = b.height / vh - 1; S = S === null || calm || Math.abs(at - S) > 1.5 ? at : mix(S, at, 1 - Math.exp(-d * 0.014));
    const P = clamp(S / 2.1), O = clamp((S - 2.1) / 0.95), E = ss(end - 0.75, end - 0.1, S), co = ss(-0.15, 0.2, S) * (1 - ss(2.05, 2.3, S)), to = ss(1.2, 1.5, S) * (1 - ss(2.05, 2.3, S)), sk = co.toFixed(2) + to.toFixed(2);
    if (sk !== shown) { shown = sk; cap.style.opacity = co; cap.style.visibility = co > 0.02 ? 'visible' : 'hidden'; cap.style.transform = `translateY(${((1 - ss(-0.15, 0.2, S)) * 40).toFixed(1)}px)`; torch.style.opacity = to; }
    if (!ready) return; const r = Math.min(devicePixelRatio, 1.25), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); key = ''; }
    const asp = w / h, port = asp < 0.85, oo = ss(0, 0.8, O), H0 = (port ? 1.12 : Math.max(1.62, asp * 1.3)) * (1 + 0.16 * ss(0.5, 1, P)), H = mix(H0, port ? 1.9 : H0, oo), cv = mix(port ? 0.6 : 0.62, port ? 0.73 : 0.76, oo), low = cv + (port ? 0.47 : 0.33) / H;
    const T1 = mix(0.672, low, ss(0.04, 1, O)) + E * 0.8; sw = mix(sw, clamp((T1 - T) * -9, -0.45, 0.45), 1 - Math.exp(-d * 0.008)); T = T1; const ku = mix(port ? 0.46 : 0.5, trk(Math.min(1, T)), oo);
    if (!calm && O < 1 && performance.now() - moved > 2500) tm = { x: 0.55 + Math.sin(t * 0.7) * 0.28, y: 0.45 + Math.cos(t * 0.9) * 0.22 }; const k = 1 - Math.exp(-d * 0.006); m.x += (tm.x - m.x) * k; m.y += (tm.y - m.y) * k;
    const kk = [P, O, T, sw, m.x, m.y].map((n) => n.toFixed(4)).join(); if (kk === key) return; key = kk;
    gl.uniform2f(u.R, w, h); gl.uniform2f(u.L, m.x, m.y); gl.uniform2f(u.C, 0.5, mix(port ? 0.42 : 0.5, 0.5, oo)); gl.uniform2f(u.K, ku, cv); gl.uniform2f(u.Q, trk(T), T); gl.uniform1f(u.P, P); gl.uniform1f(u.O, O); gl.uniform1f(u.H, H); gl.uniform1f(u.T, T); gl.uniform1f(u.X, port ? 0.8 : 0.56); gl.uniform1f(u.W, sw); gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
}
