import * as THREE from 'three';
import { Cloth } from './cloth.js';

/* Neaz's own CLO 3D file (V2.zprj): eight sewn pattern pieces, the model who wears them, and where every seam runs.
   For each point of cloth the file holds two places: on the body and on the flat pattern. */
export async function loadLook(url) {
  let res; for (let i = 0; i < 3; i++) { try { res = await fetch(url); if (res.ok) break; } catch (e) { if (i === 2) throw e; } await new Promise((r) => setTimeout(r, 600 * (i + 1))); }
  if (!res.ok) throw new Error('look ' + res.status);
  let raw = await res.arrayBuffer(); const sig = new Uint8Array(raw, 0, 2);
  if (sig[0] === 0x1f && sig[1] === 0x8b) raw = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const hl = new DataView(raw).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, hl))); let o = 4 + hl;
  const take = (T, len) => { const a = new T(raw, o, len); o += len * T.BYTES_PER_ELEMENT; return a; };
  const place = (n, w) => { const a = take(Int16Array, n * w), f = new Float32Array(n * w); for (let i = 0; i < a.length; i++) { if (i >= w) a[i] += a[i - w]; f[i] = a[i] / h.K; } return f; };
  const d = { h, pos: place(h.N, 3), flat: place(h.N, 2), nor: take(Int16Array, h.N * 3), tris: take(Uint16Array, h.T * 3), seams: take(Uint16Array, h.S * 2), loops: h.loops.map(([, n]) => take(Uint16Array, n)) };
  d.parts = h.parts.map(([name, n, t]) => ({ name, pos: place(n, 3), nor: take(Int16Array, n * 3), uv: take(Int16Array, n * 2), idx: take(Uint16Array, t * 3) }));
  d.arc = take(Uint16Array, h.N); d.piece = take(Uint8Array, h.N); d.edge = take(Uint8Array, h.N); d.sewn = take(Uint8Array, h.N); d.strain = take(Uint8Array, h.N); const f = d.parts.find((p) => p.name === 'face'); f.hair = take(Uint8Array, f.pos.length / 3); o += (o - 4 - hl) & 1; const [cn, ct, at, bn] = h.cage; d.cage = { ids: take(Uint16Array, cn), tris: take(Uint16Array, ct * 3), at, bi: take(Uint16Array, bn * 3), bw: take(Int16Array, bn * 3) }; return d;
}

/* the eight pieces, in the file's order. out = the way a piece leaves the body before it is laid flat */
export const PIECES = [
  { name: 'Back bodice, left', out: [-0.34, 0.02, -0.06] }, { name: 'Neckband', out: [0, 0.24, 0.1] }, { name: 'Lace teardrop', out: [0, 0.02, 0.42] }, { name: 'Back bodice, right', out: [0.34, 0.02, -0.06] },
  { name: 'Waistband', out: [0.1, 0, 0.36] }, { name: 'Wrap skirt', out: [-0.4, 0, 0.05] }, { name: 'Front skirt', out: [0.2, 0, 0.36] }, { name: 'Front bodice', out: [0, 0.04, 0.32] },
];
export const SEW = [7, 2, 0, 3, 1, 4, 5, 6]; // the order they are put together

/* one place in the shader that decides where a point of cloth is: 0 = worn, 1 = flat on the table */
const MOVE = `attribute vec2 aFlat; attribute float aPiece; attribute float aFace; uniform float uT[8]; uniform vec3 uOut[8];
  #ifdef SKIRT
  attribute vec3 aNet, aNetW; uniform highp sampler2D uNet; vec3 net(int row){ return texelFetch(uNet, ivec2(int(aNet.x + .5), row), 0).xyz * aNetW.x + texelFetch(uNet, ivec2(int(aNet.y + .5), row), 0).xyz * aNetW.y + texelFetch(uNet, ivec2(int(aNet.z + .5), row), 0).xyz * aNetW.z; }
  #else
  vec3 net(int row){ return vec3(0.); }
  #endif
  float tOf(){ return uT[int(aPiece + .5)]; }
  vec3 cloth(vec3 p){ float t = tOf(); float a = smoothstep(0., .42, t), b = smoothstep(.3, 1., t); return mix(p + net(0) + uOut[int(aPiece + .5)] * a, vec3(aFlat, 0.), b); }
  vec3 clothN(vec3 n){ float b = smoothstep(.3, 1., tOf()); return normalize(mix(n + net(1), vec3(0., 0., aFace), b) + vec3(0., 1e-4, 0.)); }`;
const put = (s, extra = '', set = '') => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#define SKIRT\n' + MOVE + extra).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = clothN(normal);').replace('#include <begin_vertex>', 'vec3 transformed = cloth(position);' + set); };

export class Look {
  constructor(d) {
    this.d = d; const { h } = d; this.group = new THREE.Group(); this.t = new Float32Array(8);
    this.uni = { uT: { value: this.t }, uOut: { value: PIECES.map((p) => new THREE.Vector3(...p.out)) }, uNet: { value: null }, uStrain: { value: 0 }, uStitch: { value: 0 }, uFlat: { value: 0 }, uHot: { value: -1 }, uLace: { value: null }, uWipe: { value: 3 } };
    // which way each flat piece faces
    const face = new Float32Array(h.N), sg = new Float32Array(8), F = d.flat, T = d.tris; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i] * 2, T[i + 1] * 2, T[i + 2] * 2]; sg[d.piece[T[i]]] += (F[b] - F[a]) * (F[c + 1] - F[a + 1]) - (F[b + 1] - F[a + 1]) * (F[c] - F[a]); } for (let i = 0; i < h.N; i++) face[i] = Math.sign(sg[d.piece[i]]);
    this.box = PIECES.map(() => ({ x0: 9, x1: -9, y0: 9, y1: -9 })); for (let i = 0; i < h.N; i++) { const b = this.box[d.piece[i]], x = F[i * 2], y = F[i * 2 + 1]; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; }
    this.net = new Cloth(d); this.uni.uNet.value = this.net.tex; const bi = new Float32Array(h.N * 3), bw = new Float32Array(h.N * 3), { at, bi: b0, bw: w0 } = d.cage; for (let i = 0; i < b0.length; i++) { bi[at * 3 + i] = b0[i]; bw[at * 3 + i] = w0[i] / 16000; }
    const g = this.geo = new THREE.BufferGeometry(), A = (n, a, s, z) => g.setAttribute(n, new THREE.BufferAttribute(a, s, z));
    A('position', d.pos, 3); A('normal', d.nor, 3, true); A('uv', F, 2); A('aFlat', F, 2); A('aFace', face, 1); A('aPiece', Float32Array.from(d.piece), 1); A('aEdge', Float32Array.from(d.edge, (v) => v / 10200), 1); A('aArc', Float32Array.from(d.arc, (v) => v / 8000), 1); A('aSewn', d.sewn, 1, true); A('aStrain', d.strain, 1, true); A('aNet', bi, 3); A('aNetW', bw, 3);
    g.setIndex(new THREE.BufferAttribute(T, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.4);
    const V = 'varying float vEdge, vArc, vSewn, vStrain, vPiece, vT; varying vec2 vPat;', VA = 'attribute float aEdge, aArc, aSewn, aStrain;\n' + V, VS = '\nvEdge = aEdge; vArc = aArc; vSewn = aSewn; vStrain = aStrain; vPiece = aPiece; vPat = aFlat; vT = smoothstep(.3, 1., tOf());';
    const LACE = 'uniform sampler2D uLace; float laceA(vec2 p){ return texture2D(uLace, p * vec2(5.6, 6.)).r; }';
    this.mat = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, alphaToCoverage: true, color: '#8f0410', roughness: 0.6 });
    this.mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uni); put(s, VA, VS);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uStrain, uStitch, uFlat, uHot; ${V} ${LACE}
        vec3 ramp(float t){ vec3 a=vec3(.05,.12,.55), b=vec3(.03,.52,.50), c=vec3(.95,.72,.10), d=vec3(.80,.03,.04); return t<.33?mix(a,b,t/.33):t<.66?mix(b,c,(t-.33)/.33):mix(c,d,clamp((t-.66)/.34,0.,1.)); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float px = max(fwidth(vEdge), 1e-6), ax = fwidth(vArc), sew = smoothstep(.45, .55, vSewn), fold = 1. - smoothstep(.0009, .0009 + px * 1.4, vEdge);
          float hemD = abs(vEdge - .0125), stD = abs(vEdge - .0042), wd = mix(.00035, .00062, uStitch);
          float line = (1. - smoothstep(wd, wd + px, stD)) + (1. - sew) * (1. - smoothstep(wd, wd + px, hemD)), dash = smoothstep(.0, .12, fract(vArc / .0052)) * (1. - smoothstep(.56, .68, fract(vArc / .0052)));
          dash = mix(dash, .56, smoothstep(.0012, .003, ax)) * (1. - smoothstep(.004, .012, ax)); line = clamp(line, 0., 1.) * dash;
          bool lace = vPiece > 1.5 && vPiece < 2.5; float la = lace ? laceA(vPat) : 1.;
          if (lace) { diffuseColor.a = mix(.10 + .9 * la, 1., fold); diffuseColor.rgb *= .8; }
          if (!gl_FrontFacing) diffuseColor.rgb *= mix(.45, 1., vT);
          diffuseColor.rgb *= 1. - mix(.4, .62, sew) * fold;
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 1.7 + .02, vec3(1., .86, .8), uStitch), line * mix(.3, 1., uStitch));
          if (diffuseColor.a < .03) discard;
          diffuseColor.rgb = mix(diffuseColor.rgb, ramp(vStrain), uStrain);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .75, uStrain);')
        // cloth gathers a little where the needle went through
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float near = exp(-pow(vEdge / .006, 2.)) * (1. - smoothstep(.002, .008, ax)); float hh = (sin(vArc * 620.) * .00022 + sin(vArc * 231.) * .0002) * near * sew - .0007 * exp(-pow(vEdge / .0022, 2.));
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1) * faceDirection; vec3 gr = sign(dt) * (dFdx(hh) * r1 + dFdy(hh) * r2); normal = normalize(abs(dt) * normal - gr); }`);
    };
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    dm.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.uni); put(s, 'varying float vPiece; varying vec2 vPat;', '\nvPiece = aPiece; vPat = aFlat;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPiece; varying vec2 vPat;' + LACE).replace('void main() {', 'void main() {\nif (vPiece > 1.5 && vPiece < 2.5 && laceA(vPat) < .5) discard;'); };
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.customDepthMaterial = dm; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.group.add(this.mesh);

    // lines share the same movement: seam threads, cut edges and grain lines
    const pick = (ids) => { const n = ids.length, b = new THREE.BufferGeometry(), p = new Float32Array(n * 3), f = new Float32Array(n * 2), c = new Float32Array(n); ids.forEach((v, i) => { p.set(d.pos.subarray(v * 3, v * 3 + 3), i * 3); f.set(F.subarray(v * 2, v * 2 + 2), i * 2); c[i] = d.piece[v]; }); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('aFlat', new THREE.BufferAttribute(f, 2)); b.setAttribute('aPiece', new THREE.BufferAttribute(c, 1)); b.setAttribute('aFace', new THREE.BufferAttribute(new Float32Array(n), 1)); return b; };
    const line = (geo, color, alpha) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.uni, uC: { value: new THREE.Color(color) }, uO: { value: 0 } }, vertexShader: MOVE + `varying float vA; void main(){ float t = tOf(); vA = ${alpha}; vec3 q = cloth(position); q.z += .002; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`, fragmentShader: 'uniform vec3 uC; uniform float uO; varying float vA; void main(){ gl_FragColor = vec4(uC, vA * uO); if (gl_FragColor.a < .01) discard; \n#include <colorspace_fragment>\n }' }); const l = new THREE.LineSegments(geo, m); l.frustumCulled = false; l.visible = false; this.group.add(l); return l; };
    this.threads = line(pick([...d.seams]), '#c4121f', 'smoothstep(.0, .12, t) * (1. - smoothstep(.62, .95, t)) + .25 * (1. - smoothstep(0., .01, t))');
    const ed = []; for (const l of d.loops) for (let i = 0; i < l.length; i++) ed.push(l[i], l[(i + 1) % l.length]); this.cut = line(pick(ed), '#1c0b0f', 'smoothstep(.5, 1., t)');
    // graded nest: the cut edge stepped in and out for XS, S, L and XL
    this.nest = [-2, -1, 1, 2].map((q) => { const b = pick(ed), f = b.attributes.aFlat, c = b.attributes.aPiece; for (let i = 0; i < c.count; i++) { const x = this.box[c.array[i]], w = x.x1 - x.x0, hh = x.y1 - x.y0, k = q * 0.0085; f.array[i * 2] += ((f.array[i * 2] - (x.x0 + x.x1) / 2) / w) * 2 * k * Math.min(1, w / 0.2); f.array[i * 2 + 1] += ((f.array[i * 2 + 1] - (x.y0 + x.y1) / 2) / hh) * 2 * k * Math.min(1, hh / 0.2); } return line(b, ['#2f7f78', '#4c9a92', '#c4121f', '#e2606a'][q < 0 ? q + 2 : q + 1], 'smoothstep(.9, 1., t)'); });

    // the model
    const TX = new THREE.TextureLoader(), tx = (n, col = true) => { const t = TX.load(`/tex/${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (col) t.colorSpace = THREE.SRGBColorSpace; return t; };
    this.uni.uLace.value = tx('lace', false);
    const skin = (map, o = {}) => new THREE.MeshPhysicalMaterial({ map: tx(map), roughness: 0.56, sheen: 0.35, sheenRoughness: 0.45, sheenColor: new THREE.Color('#ffb9a6'), envMapIntensity: 0.9, ...o });
    const M = { face: skin('face', { normalMap: tx('face-n', false), normalScale: new THREE.Vector2(0.5, 0.5) }), torso: skin('torso'), arm: skin('arm'), leg: skin('leg'), eye: new THREE.MeshPhysicalMaterial({ map: tx('eye'), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), lash: new THREE.MeshStandardMaterial({ color: '#120a08', roughness: 0.8, side: THREE.DoubleSide }),
      hair: new THREE.MeshPhysicalMaterial({ map: tx('hair'), color: '#ffffff', roughness: 0.42, sheen: 0.6, sheenColor: new THREE.Color('#7a4a35'), sheenRoughness: 0.4, side: THREE.DoubleSide }), shoe: new THREE.MeshPhysicalMaterial({ color: '#5d0610', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide }), sole: new THREE.MeshStandardMaterial({ color: '#c9b9ae', roughness: 0.6 }) };
    this.model = new THREE.Group(); this.mats = M;
    const wipe = (m, face) => { m.onBeforeCompile = (s) => { s.uniforms.uWipe = this.uni.uWipe; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;' + (face ? 'attribute float aHair; varying float vHr; varying vec3 vO;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;' + (face ? 'vHr = aHair; vO = position;' : '')); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float uWipe;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vH > uWipe - .07 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))))) discard;'); if (face) s.fragmentShader = s.fragmentShader.replace('varying float vH;', 'varying float vH, vHr; varying vec3 vO;').replace('#include <map_fragment>', `#include <map_fragment>\n{ float a = atan(vO.x, vO.y - 1.74), n = .5 + .5 * sin(a * 210. + sin(a * 57.) * 3.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .02, .016), smoothstep(.1 + .35 * n, .95, vHr) * .92); }`); }; };
    for (const p of d.parts) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3, true)); b.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(p.uv, (v) => v / 8192), 2)); b.setIndex(new THREE.BufferAttribute(p.idx, 1)); const m = new THREE.Mesh(b, M[p.name]); if (p.hair) b.setAttribute('aHair', new THREE.BufferAttribute(p.hair, 1, true)); wipe(M[p.name], !!p.hair); m.castShadow = p.name !== 'eye' && p.name !== 'lash'; m.receiveShadow = p.name !== 'lash'; this.model.add(m); }
    this.group.add(this.model);
  }
  /* centre top of a flat piece, for its name tag */
  tag(i, v) { const b = this.box[i]; return v.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 0.01).applyMatrix4(this.group.matrixWorld); }
}

/* ---------- fabrics (all textures drawn in code) ---------- */
function noiseTex(size, draw, rep) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const id = x.createImageData(size, size); const H = new Float32Array(size * size);
  draw(H, size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const l = H[j * size + ((i + size - 1) % size)], r = H[j * size + ((i + 1) % size)], u = H[((j + size - 1) % size) * size + i], d = H[((j + 1) % size) * size + i]; let nx = l - r, ny = u - d, nz = 1; const q = Math.hypot(nx, ny, nz), k = (j * size + i) * 4; id.data[k] = (nx / q * 0.5 + 0.5) * 255; id.data[k + 1] = (ny / q * 0.5 + 0.5) * 255; id.data[k + 2] = (nz / q * 0.5 + 0.5) * 255; id.data[k + 3] = 255; }
  x.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t;
}
const crocH = (H, s) => { // scale cells: wrapped voronoi, only the neighbouring cells are tested
  const n = 9, pts = []; let sd = 3; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pts.push([(i + 0.5 + (r() - 0.5) * 0.7) / n, (j + 0.5 + (r() - 0.5) * 0.7) / n]);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = x / s, v = y / s, ci = Math.floor(u * n), cj = Math.floor(v * n); let a = 9, b = 9; for (let q = -2; q <= 2; q++) for (let p = -1; p <= 1; p++) { const [px, py] = pts[((cj + q + n) % n) * n + ((ci + p + n) % n)]; let dx = Math.abs(u - px), dy = Math.abs(v - py); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; const d = Math.sqrt(dx * dx + dy * dy * 1.69); if (d < a) { b = a; a = d; } else if (d < b) b = d; } H[y * s + x] = Math.min(1, (b - a) * n * 2.6) * 3.2; }
};
const ribH = (H, s) => { for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = (x / s) * 16 % 1, v = (y / s) * 22 % 1; const stitch = Math.abs(Math.sin((v + Math.abs(u - 0.5) * 0.9) * Math.PI)); H[y * s + x] = Math.sin(u * Math.PI) * 2.6 + stitch * 1.1; } };
const crepeH = (H, s) => { let sd = 9; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < H.length; i++) H[i] = r() * 0.55; };

const cache = {};
const tex = (k) => (cache[k] ??= k === 'croc' ? noiseTex(384, crocH, 5) : k === 'rib' ? noiseTex(512, ribH, 11) : noiseTex(256, crepeH, 9));
export const fabricTex = tex;
export const FABRICS = {
  satin: { label: 'Coral satin', color: '#e8767a', roughness: 0.27, sheen: 0.35, sheenColor: '#ffd9d6', sheenRoughness: 0.4, clearcoat: 0.12, clearcoatRoughness: 0.35, map: null, ns: 0, metalness: 0.18, opacity: 1 },
  velvet: { label: 'Carmine velvet', color: '#8f0410', roughness: 0.74, sheen: 1, sheenColor: '#ff2a38', sheenRoughness: 0.28, clearcoat: 0, clearcoatRoughness: 1, map: 'crepe', ns: 0.35, metalness: 0, opacity: 1 },
  croc: { label: 'Cognac croc', color: '#8a4418', roughness: 0.36, sheen: 0, sheenColor: '#000000', sheenRoughness: 1, clearcoat: 0.45, clearcoatRoughness: 0.3, map: 'croc', ns: 1.0, metalness: 0, opacity: 1 },
  knit: { label: 'Teal rib knit', color: '#4c958c', roughness: 0.95, sheen: 0.5, sheenColor: '#bfe8e0', sheenRoughness: 0.7, clearcoat: 0, clearcoatRoughness: 1, map: 'rib', ns: 1.1, metalness: 0, opacity: 1 },
};
export function applyFabric(mat, name, animate) {
  const f = FABRICS[name]; const c = new THREE.Color(f.color), sc = new THREE.Color(f.sheenColor);
  mat.normalMap = tex(f.map ?? 'crepe'); mat.normalScale.set(f.ns, f.ns); mat.sheen = Math.max(0.001, f.sheen); mat.clearcoat = Math.max(0.001, f.clearcoat); mat.needsUpdate = true;
  const to = { roughness: f.roughness, sheenRoughness: f.sheenRoughness, clearcoatRoughness: f.clearcoatRoughness, metalness: f.metalness };
  if (animate) { animate(mat.color, { r: c.r, g: c.g, b: c.b }); animate(mat.sheenColor, { r: sc.r, g: sc.g, b: sc.b }); animate(mat, to); } else { mat.color.copy(c); mat.sheenColor.copy(sc); Object.assign(mat, to); }
}

/* soft-box studio used for reflections */
export function studioEnv(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#77727a');
  const box = (w, h, x, y, z, i, col = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(3, 7, -6, 1.5, 3, 9); box(1.6, 7, 6, 1, 1.5, 7, '#fff3f0'); box(7, 2.4, 0, 6.5, 1, 6); box(2, 6, 3.5, 0.5, -6, 5, '#e9f4ff'); box(12, 12, 0, -6, 0, 0.35);
  box(3, 8, -2.4, 0, -7, 0.03, '#000000'); box(2.5, 8, 7, 0, 5, 0.02, '#000000');
  const p = new THREE.PMREMGenerator(renderer); const rt = p.fromScene(s, 0.025); p.dispose(); return rt.texture;
}
