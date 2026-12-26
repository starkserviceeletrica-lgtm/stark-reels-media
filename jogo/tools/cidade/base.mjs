// Ferramentas de geometria para montar as cidades a partir do mapa real (contornos do OpenStreetMap / Overture).
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
export const GEO = process.env.GEO; if (!GEO) throw Error('defina GEO=pasta com dados/ e node_modules (clipper-lib, earcut)');
const req = createRequire(path.join(GEO, 'x.js')); export const CL = req('clipper-lib'); const ec = req('earcut'); export const earcut = ec.default || ec;
// lê uma camada de uma ou mais áreas ("centro+pina"), sem repetir o que aparece nas duas
const LIDO = new Map(); export const le = (n, a) => { const k = n + '|' + a; if (!LIDO.has(k)) LIDO.set(k, le0(n, a)); return LIDO.get(k); }; const le0 = (n, a) => { const q = a.split('+').map(k => path.join(GEO, 'dados', `${n}_${k}.json`)).filter(f => fs.existsSync(f)).map(f => JSON.parse(fs.readFileSync(f))); if (n === 'alt') return Object.assign({}, ...q); if (q.length < 2) return q[0] || []; const v = new Set(), o = []; for (const l of q) for (const e of l) if (!v.has(e.id)) { v.add(e.id); o.push(e); } return o; };
export const { abs, min, max, hypot, PI, sin, cos, atan2, round, floor, ceil, sqrt } = Math;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const S = 100, { ctUnion: UN, ctDifference: DF, ctIntersection: IN } = CL.ClipType, NZ = CL.PolyFillType.pftNonZero;
export const area2 = R => { let a = 0; for (let i = 0, j = R.length - 1; i < R.length; j = i++) a += R[j][0] * R[i][1] - R[i][0] * R[j][1]; return a / 2; };
export const toP = R => R.map(p => ({ X: round(p[0] * S), Y: round(p[1] * S) })), toR = P => P.map(q => [q.X / S, q.Y / S]);
export const pos = R => { const P = toP(R); return CL.Clipper.Area(P) < 0 ? P.reverse() : P; }; // contorno sempre no mesmo sentido
export const bool = (op, A, B) => { const c = new CL.Clipper(), o = new CL.Paths(); if (A.length) c.AddPaths(A, CL.PolyType.ptSubject, true); if (B && B.length) c.AddPaths(B, CL.PolyType.ptClip, true); c.Execute(op, o, NZ, NZ); return o; };
export const exs = (A, op = UN, B) => { const c = new CL.Clipper(), t = new CL.PolyTree(); if (A.length) c.AddPaths(A, CL.PolyType.ptSubject, true); if (B && B.length) c.AddPaths(B, CL.PolyType.ptClip, true); c.Execute(op, t, NZ, NZ); return CL.JS.PolyTreeToExPolygons(t).map(e => [e.outer, ...(e.holes || [])]); };
export const { jtMiter: MI, jtRound: RO, jtSquare: SQ } = CL.JoinType, { etOpenRound: OR, etOpenButt: OB, etClosedPolygon: CP } = CL.EndType;
export const off = (A, d, j = MI, m = 2.2) => { if (!A.length) return []; const o = new CL.ClipperOffset(m, 4), r = new CL.Paths(); o.AddPaths(A, j, CP); o.Execute(r, d * S); return r; };
export const linha = (L, d, end = OR) => { const o = new CL.ClipperOffset(2, 4), r = new CL.Paths(); o.AddPaths(L.map(toP), RO, end); o.Execute(r, d * S); return r; };
export const areaP = A => A.reduce((a, p) => a + CL.Clipper.Area(p), 0) / S / S;
export const limpa = (A, d = .03) => CL.Clipper.CleanPolygons(A, d * S).filter(p => p.length > 2);
export const caixaP = P => { let a = 1e12, b = 1e12, c = -1e12, d = -1e12; for (const q of P) { if (q.X < a) a = q.X; if (q.X > c) c = q.X; if (q.Y < b) b = q.Y; if (q.Y > d) d = q.Y; } return [a / S, b / S, c / S, d / S]; };
// distância ponto-segmento: [d, t]
export const segD = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? clamp(((x - ax) * dx + (y - ay) * dy) / l) : 0; return [hypot(x - ax - dx * t, y - ay - dy * t), t]; };
export const inR = (x, y, R) => { let k = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > y) !== (R[j][1] > y) && x < (R[j][0] - R[i][0]) * (y - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) k = !k; return k; };
export const compr = P => { let l = 0; for (let i = 1; i < P.length; i++) l += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
export const naLinha = (P, s) => { for (let i = 1; i < P.length; i++) { const l = hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= l || i === P.length - 1) { const t = l ? clamp(s / l) : 0; return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t), (P[i][0] - P[i - 1][0]) / (l || 1), (P[i][1] - P[i - 1][1]) / (l || 1)]; } s -= l; } return [P[0][0], P[0][1], 1, 0]; };
export const pedaco = (P, a, b) => { const o = [naLinha(P, a).slice(0, 2)]; let s = 0; for (let i = 1; i < P.length - 1; i++) { s += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s > a + .05 && s < b - .05) o.push(P[i].slice(0, 2)); } o.push(naLinha(P, b).slice(0, 2)); return o; };
// Douglas-Peucker (linha aberta) e versão para anel
export const dp = (P, tol) => { if (P.length < 3) return P.slice(); const k = new Uint8Array(P.length); k[0] = k[P.length - 1] = 1; const st = [[0, P.length - 1]]; while (st.length) { const [a, b] = st.pop(); let m = 0, mi = -1; for (let i = a + 1; i < b; i++) { const d = segD(P[i][0], P[i][1], P[a][0], P[a][1], P[b][0], P[b][1])[0]; if (d > m) { m = d; mi = i; } } if (m > tol) { k[mi] = 1; st.push([a, mi], [mi, b]); } } return P.filter((_, i) => k[i]); };
export const dpA = (R, tol) => { if (R.length < 5) return R; let a = 0, b = 0, m = -1; for (let i = 0; i < R.length; i++) { const d = hypot(R[i][0] - R[0][0], R[i][1] - R[0][1]); if (d > m) { m = d; b = i; } } m = -1; for (let i = 0; i < R.length; i++) { const d = hypot(R[i][0] - R[b][0], R[i][1] - R[b][1]); if (d > m) { m = d; a = i; } } if (a > b) [a, b] = [b, a]; const p = dp(R.slice(a, b + 1), tol), q = dp([...R.slice(b), ...R.slice(0, a + 1)], tol); return [...p.slice(0, -1), ...q.slice(0, -1)]; };
// grade de segmentos para achar vizinhos depressa
export class Grade {
  constructor(c = 16) { this.c = c; this.m = new Map(); this.q = 0; }
  k(i, j) { return i * 65536 + j; }
  seg(a, b, v, f = 0) { const c = this.c, x0 = floor((min(a[0], b[0]) - f) / c), x1 = floor((max(a[0], b[0]) + f) / c), y0 = floor((min(a[1], b[1]) - f) / c), y1 = floor((max(a[1], b[1]) + f) / c); const o = { a, b, v, q: 0 }; for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const k = this.k(i, j); let l = this.m.get(k); if (!l) this.m.set(k, l = []); l.push(o); } return o; }
  perto(x, y, r, f) { const c = this.c, q = ++this.q; for (let i = floor((x - r) / c); i <= floor((x + r) / c); i++) for (let j = floor((y - r) / c); j <= floor((y + r) / c); j++) { const l = this.m.get(this.k(i, j)); if (l) for (const o of l) if (o.q !== q) { o.q = q; f(o); } } }
  raio(x, y, dx, dy, mx, no) { let b = mx, ob = null; const n = ceil(mx / this.c) + 1, q = ++this.q; for (let s = 0; s <= n; s++) { const t = min(mx, s * this.c), i0 = floor((x + dx * t) / this.c), j0 = floor((y + dy * t) / this.c); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const l = this.m.get(this.k(i, j)); if (l) for (const o of l) { if (o.q === q) continue; o.q = q; if (no && no(o)) continue; const ex = o.b[0] - o.a[0], ey = o.b[1] - o.a[1], d = dx * ey - dy * ex; if (abs(d) < 1e-9) continue; const u = ((o.a[0] - x) * ey - (o.a[1] - y) * ex) / d, w = ((o.a[0] - x) * dy - (o.a[1] - y) * dx) / d; if (u >= 0 && u < b && w >= 0 && w <= 1) { b = u; ob = o; } } } if (b < (s - 1) * this.c) break; } return [b, ob]; }
}
export const polis = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
export const linhas = g => g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
// acaso repetível
export const h01 = (...a) => { let h = 2166136261; for (const v of a) { h = Math.imul(h ^ (round(v * 8) | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; } return (h >>> 0) / 4294967296; };
