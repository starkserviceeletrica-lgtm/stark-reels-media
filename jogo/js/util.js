// Matemática, sorteio determinístico e ruído. Usado pelo jogo, pelo worker e pelas ferramentas.
export const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const remap = (x, a, b, c, d) => c + (d - c) * clamp((x - a) / (b - a));
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const wrapA = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; };
export const angLerp = (a, b, t) => a + wrapA(b - a) * t;
export const angDamp = (a, b, k, dt) => a + wrapA(b - a) * (1 - Math.exp(-k * dt));
export const hyp = Math.hypot;
export const d2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz);

// ---- hash / rng
export function hash32(a, b = 0, c = 0, d = 0) {
  let h = Math.imul(a | 0, 0x9E3779B1) ^ Math.imul(b | 0, 0x85EBCA77) ^ Math.imul(c | 0, 0xC2B2AE3D) ^ Math.imul(d | 0, 0x27D4EB2F);
  h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15;
  return h >>> 0;
}
export const hash01 = (a, b, c, d) => hash32(a, b, c, d) / 4294967296;
export class Rng {
  constructor(s) { this.s = s >>> 0 || 1; }
  u() { let t = this.s = (this.s + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  f(a, b) { return a + (b - a) * this.u(); }
  i(a, b) { return a + Math.floor(this.u() * (b - a + 1)); }
  p(x) { return this.u() < x; }
  pick(a) { return a[Math.floor(this.u() * a.length)]; }
  w(obj) { // sorteio com pesos [[v,peso],...]
    let s = 0; for (const e of obj) s += e[1]; let r = this.u() * s;
    for (const e of obj) { r -= e[1]; if (r <= 0) return e[0]; } return obj[0][0];
  }
  sh(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.u() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}

// ---- ruído de gradiente 2D/3D
const G2 = []; for (let i = 0; i < 16; i++) G2.push(Math.cos(i / 16 * TAU), Math.sin(i / 16 * TAU));
export function noise2(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const g = (ix, iy, dx, dy) => { const h = (hash32(ix, iy, seed) & 15) * 2; return G2[h] * dx + G2[h + 1] * dy; };
  const a = g(xi, yi, xf, yf), b = g(xi + 1, yi, xf - 1, yf), c = g(xi, yi + 1, xf, yf - 1), d = g(xi + 1, yi + 1, xf - 1, yf - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.5;
}
export function fbm2(x, y, oct = 4, seed = 0, gain = .5, lac = 2.03) {
  let s = 0, a = 1, n = 0; for (let i = 0; i < oct; i++) { s += noise2(x, y, seed + i * 17) * a; n += a; a *= gain; x *= lac; y *= lac; } return s / n;
}
export function ridge2(x, y, oct = 5, seed = 0) {
  let s = 0, a = .5, w = 1, n = 0;
  for (let i = 0; i < oct; i++) { let r = 1 - Math.abs(noise2(x, y, seed + i * 31)); r *= r; r *= w; w = clamp(r * 2); s += r * a; n += a; a *= .5; x *= 2.07; y *= 2.07; }
  return s / n;
}

// ---- geometria 2D
export function segDist(px, pz, ax, az, bx, bz) { // distância a segmento; devolve [d, t]
  const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; let t = l ? ((px - ax) * dx + (pz - az) * dz) / l : 0; t = clamp(t);
  const ex = ax + dx * t - px, ez = az + dz * t - pz; return [Math.sqrt(ex * ex + ez * ez), t];
}
export function inPoly(x, z, p) { // p = [[x,z],...]
  let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c;
}
export function polySD(x, z, p) { // negativo dentro
  let d = 1e18; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j], dx = b[0] - a[0], dz = b[1] - a[1]; const l = dx * dx + dz * dz; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = a[0] + dx * t - x, ez = a[1] + dz * t - z, e = ex * ex + ez * ez; if (e < d) d = e; }
  return inPoly(x, z, p) ? -Math.sqrt(d) : Math.sqrt(d);
}
export function catmull(pts, step = 12, closed = false) { // suaviza polilinha [[x,z,(y)],...]
  const out = [], n = pts.length, g = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), L = hyp(c[0] - b[0], c[1] - b[1]), k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, o = [];
      for (let m = 0; m < b.length; m++) o.push(.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3));
      out.push(o);
    }
  }
  if (!closed) out.push(pts[n - 1].slice()); return out;
}
export const hsv = (h, s, v) => { const f = n => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; };
export const hex = s => { const n = parseInt(s.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
import earcut from '../lib/earcut.js';
export function convexas(r) { const n = r.length, at = (a, b, c) => (r[b][0] - r[a][0]) * (r[c][1] - r[a][1]) - (r[b][1] - r[a][1]) * (r[c][0] - r[a][0]); let ar = 0; for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = Math.sign(ar) || 1, cv = p => { for (let i = 0; i < p.length; i++) if (at(p[i], p[(i + 1) % p.length], p[(i + 2) % p.length]) * sg < -.02) return false; return true; }; const t0 = [...Array(n).keys()]; if (cv(t0)) return [r];
  const F = []; for (const p of r) F.push(p[0], p[1]); const T = earcut(F), P = []; for (let i = 0; i < T.length; i += 3) { const t = [T[i], T[i + 1], T[i + 2]]; if (at(...t) * sg < 0) t.reverse(); if (Math.abs(at(...t)) > .02) P.push(t); }
  for (let ok = 1; ok;) { ok = 0; fora: for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const A = P[i], B = P[j]; for (let a = 0; a < A.length; a++) { const p = A[a], q = A[(a + 1) % A.length], b = B.indexOf(q); if (b < 0 || B[(b + 1) % B.length] !== p) continue; const M = []; for (let k = 1; k <= A.length; k++) M.push(A[(a + k) % A.length]); M.pop(); M.push(p); for (let k = 2; k < B.length; k++) M.push(B[(b + k) % B.length]); if (new Set(M).size === M.length && cv(M)) { P[i] = M; P.splice(j, 1); ok = 1; break fora; } } } } return P.map(p => p.map(i => r[i])); }
