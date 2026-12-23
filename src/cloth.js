/* live cloth for the skirt. A light net of about 900 points is simulated and carries the full CLO mesh with it.
   At rest it returns exactly to the drape from the CLO file; when the model turns it lifts, trails and settles. */
import { DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three';
export class Cloth {
  constructor(d) {
    const { cage, pos } = d, n = (this.n = cage.ids.length), R = (this.R = new Float32Array(n * 3)); cage.ids.forEach((v, i) => R.set(pos.subarray(v * 3, v * 3 + 3), i * 3));
    this.X = Float32Array.from(R); this.V = new Float32Array(n * 3); this.O = new Float32Array(n * 3); this.tri = cage.tris; this.legs = d.h.legs; this.th = null; this.om = 0; this.left = 0; this.t = 0;
    this.w = new Float32Array(n); this.k = new Float32Array(n); for (let i = 0; i < n; i++) { const f = Math.min(1, Math.max(0, (0.97 - R[i * 3 + 1]) / 0.9)); this.w[i] = f > 0 ? 1 : 0; this.k[i] = 11 + 260 * Math.max(0, 1 - f / 0.16) ** 2; }
    // every edge keeps its length; points across an edge keep the cloth from creasing
    const E = new Map(), T = this.tri; for (let i = 0; i < T.length; i += 3) for (let q = 0; q < 3; q++) { const a = T[i + q], b = T[i + ((q + 1) % 3)], c = T[i + ((q + 2) % 3)], k = a < b ? a * 4096 + b : b * 4096 + a; E.has(k) ? E.get(k).push(c) : E.set(k, [a, b, c]); }
    const C = [], len = (a, b) => Math.hypot(R[a * 3] - R[b * 3], R[a * 3 + 1] - R[b * 3 + 1], R[a * 3 + 2] - R[b * 3 + 2]); for (const [a, b, c, e] of E.values()) { C.push([a, b, len(a, b), 1]); if (e !== undefined) C.push([c, e, len(c, e), 0.22]); }
    this.ca = Uint16Array.from(C, (c) => c[0]); this.cb = Uint16Array.from(C, (c) => c[1]); this.cl = Float32Array.from(C, (c) => c[2]); this.ck = Float32Array.from(C, (c) => c[3]);
    // the body: how deep each point may sit, never deeper than it already does in the CLO drape
    this.gap = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let s = 0; s < 3; s++) { const y = R[i * 3 + 1]; if (this.body(R[i * 3], y, R[i * 3 + 2], s)) this.gap[i * 3 + s] = Math.min(0.012, this.hit[3] - this.hit[2]); }
    this.buf = new Float32Array(n * 8); this.N0 = this.norm(R, new Float32Array(n * 3)); this.N1 = new Float32Array(n * 3); this.L = new Float32Array(n * 3);
    const t = (this.tex = new DataTexture(this.buf, n, 2, RGBAFormat, FloatType)); t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true;
  }
  /* 0 left leg, 1 right leg, 2 hips. fills hit with the axis, the body radius in this direction and the distance */
  body(x, y, z, s) {
    if (s < 2 ? y > 0.8 : y < 0.74) return false; const L = this.legs[s], u = y / 0.04, i = u | 0; if (u < 0 || i >= L.length - 1) return false; const f = u - i, a = L[i], b = L[i + 1], cx = a[0] + (b[0] - a[0]) * f, cz = a[1] + (b[1] - a[1]) * f, dx = x - cx, dz = z - cz;
    const an = ((Math.atan2(dz, dx) / 6.283185307) + 1) * 32, k = an | 0, g = an - k, k0 = 2 + (k & 31), k1 = 2 + ((k + 1) & 31), r0 = a[k0] + (a[k1] - a[k0]) * g, r1 = b[k0] + (b[k1] - b[k0]) * g, h = (this.hit ??= [0, 0, 0, 0]); h[0] = cx; h[1] = cz; h[2] = r0 + (r1 - r0) * f; h[3] = Math.hypot(dx, dz); return true;
  }
  norm(P, M) { const T = this.tri; M.fill(0); for (let i = 0; i < T.length; i += 3) { const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const j of [a, b, c]) { M[j] += x; M[j + 1] += y; M[j + 2] += z; } } for (let i = 0; i < M.length; i += 3) { const l = Math.hypot(M[i], M[i + 1], M[i + 2]) || 1; M[i] /= l; M[i + 1] /= l; M[i + 2] /= l; } return M; }
  /* th: how far the model is turned */
  step(dt, th, wind) {
    if (this.th === null || Math.abs(th - this.th) > 0.6) { const c = Math.cos(th), s = Math.sin(th), { X, R, V } = this; for (let i = 0; i < X.length; i += 3) { X[i] = R[i] * c + R[i + 2] * s; X[i + 1] = R[i + 1]; X[i + 2] = -R[i] * s + R[i + 2] * c; } V.fill(0); this.th = th; }
    const h = 1 / 120; this.left = Math.min(this.left + dt, 5 * h); const m = Math.floor(this.left / h); if (!m) return; this.left -= m * h; const d = (th - this.th) / m;
    for (let q = 0; q < m; q++) { this.th += d; this.sub(h, d / h, wind); } this.write();
  }
  sub(h, w, wind) {
    const { n, R, X, V, O, k, ca, cb, cl, ck, gap } = this, W = this.w, c = Math.cos(this.th), s = Math.sin(this.th); this.om += (w - this.om) * 0.06; const om = this.om, o2 = Math.min(om * om, 4.5), t = (this.t += h), damp = Math.exp(-h * 1.5), g = wind * 0.55 + Math.min(1.6, Math.abs(om)) * 0.8;
    for (let i = 0; i < n; i++) {
      const j = i * 3, x = R[j] * c + R[j + 2] * s, y = R[j + 1], z = -R[j] * s + R[j + 2] * c; O[j] = X[j]; O[j + 1] = X[j + 1]; O[j + 2] = X[j + 2]; if (!W[i]) { X[j] = x; X[j + 1] = y; X[j + 2] = z; continue; }
      const f = Math.min(1, (0.97 - y) / 0.9), r = Math.hypot(X[j], X[j + 2]) + 1e-4, nx = X[j] / r, nz = X[j + 2] / r, K = k[i];
      // turning throws the hem outward and up, moving air ripples it, and the drape pulls it home
      const out = o2 * 1.7 * f + Math.sin(t * 2.3 + x * 7 + y * 4) * g * f * 0.55 + Math.sin(t * 3.7 - z * 9 + y * 6) * g * f * 0.35, side = Math.sin(t * 1.7 + y * 5 + z * 6) * g * f * 0.45 - om * 0.8 * f;
      V[j] = (V[j] + h * (K * (x - X[j]) + nx * out + nz * side)) * damp; V[j + 1] = (V[j + 1] + h * (K * (y - X[j + 1]) + o2 * 0.5 * f)) * damp; V[j + 2] = (V[j + 2] + h * (K * (z - X[j + 2]) + nz * out - nx * side)) * damp;
      X[j] += V[j] * h; X[j + 1] += V[j + 1] * h; X[j + 2] += V[j + 2] * h;
    }
    for (let q = 0; q < 5; q++) for (let e = 0; e < ca.length; e++) { const a = ca[e], b = cb[e], wa = W[a], wb = W[b], ws = wa + wb; if (!ws) continue; const i = a * 3, j = b * 3, x = X[i] - X[j], y = X[i + 1] - X[j + 1], z = X[i + 2] - X[j + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, u = ((l - cl[e]) / l / ws) * ck[e]; X[i] -= x * u * wa; X[i + 1] -= y * u * wa; X[i + 2] -= z * u * wa; X[j] += x * u * wb; X[j + 1] += y * u * wb; X[j + 2] += z * u * wb; }
    for (let i = 0; i < n; i++) {
      if (!W[i]) continue; const j = i * 3; if (X[j + 1] < 0.012) X[j + 1] = 0.012;
      let lx = X[j] * c - X[j + 2] * s, lz = X[j] * s + X[j + 2] * c, moved = false;
      for (let q = 0; q < 3; q++) if (this.body(lx, X[j + 1], lz, q)) { const H = this.hit, lim = H[2] + gap[i * 3 + q], r = H[3] || 1e-5; if (r < lim) { lx = H[0] + ((lx - H[0]) / r) * lim; lz = H[1] + ((lz - H[1]) / r) * lim; moved = true; } }
      if (moved) { X[j] = lx * c + lz * s; X[j + 2] = -lx * s + lz * c; }
      for (let q = 0; q < 3; q++) { const v = (X[j + q] - O[j + q]) / h; V[j + q] = v > 4 ? 4 : v < -4 ? -4 : v; }
    }
  }
  write() {
    const { n, R, X, L, buf, N0 } = this, c = Math.cos(this.th), s = Math.sin(this.th); for (let i = 0; i < n * 3; i += 3) { L[i] = X[i] * c - X[i + 2] * s; L[i + 1] = X[i + 1]; L[i + 2] = X[i] * s + X[i + 2] * c; } const N = this.norm(L, this.N1);
    for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) { buf[i * 4 + q] = L[i * 3 + q] - R[i * 3 + q]; buf[(n + i) * 4 + q] = N[i * 3 + q] - N0[i * 3 + q]; } this.tex.needsUpdate = true;
  }
}
