// Construtor de malhas: monta geometria em arrays compactos, com transformação empilhável.
// Vértice: pos(3f) nrm(3i8+0) uv(2f) col(4u8: cor + oclusão) mat(4u8: camada, tipo, p1, p2)
export const L = { // camadas de textura (gfx/textures.js)
  ASFALTO: 0, CONCRETO: 1, CALCADA: 2, CALCADAO: 3, PARALELO: 4, REBOCO: 5, BLOCO: 6, TIJOLO: 7, TELHA: 8, ZINCO: 9, METAL: 10, FERRUGEM: 11,
  TABUA: 12, MADEIRA: 13, GRAMA: 14, TERRA: 15, AREIA: 16, ROCHA: 17, FOLHICO: 18, CANA: 19, PISO: 20, TACO: 21, CARPETE: 22, PAREDE: 23, TECIDO: 24, MARMORE: 25, ENTULHO: 26, CASCA: 27, LAJE: 28, FOLHA: 29, AZULEJO: 30, LISO: 31, LADRILHO: 32, FORRO: 33, BLOQUETE: 34, CACO: 35, ESCAMA: 36, AZULEJO2: 37,
};
export const K = { TEX: 0, LUZ: 1, PLACA: 2, VIDRO: 3, VIA: 4, FAIXA: 5, AGUA: 6, TELA: 7 };
const TILE = [4, 4, 2, 3.2, 1.9, 3, 1.6, 1.6, 1.8, 2.4, 2, 2, 2.4, 1.2, 3, 5, 5, 7, 4, 4, 1.6, 1.8, 1.5, 2.4, .8, 2.4, 3, 1.2, 4, 1.4, 1.2, 1, 1.6, 2.4, 2, 3, 1.3, 1.08];
export const tile = l => TILE[l];
// célula do cartaz de pinturas (8 colunas, 4 linhas, na metade de cima; embaixo ficam os letreiros do comércio)
export const arteUV = i => { const c = i % 8, l = Math.floor(i / 8), e = .0012; return [c / 8 + e, 1 - (l + 1) / 8 + e, (c + 1) / 8 - e, 1 - l / 8 - e]; };
const cc = {};
export function rgb(c) { if (typeof c !== 'string') return c; if (cc[c]) return cc[c]; const n = parseInt(c.slice(1), 16); return cc[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
// peça redonda com menos lados nas qualidades baixas (torres e potes de oito lados continuam de oito)
const voltas = n => MB.F < 1 && n > 8 ? Math.max(8, Math.round(n * MB.F)) : n;
export class MB {
  constructor(cap = 4096) { this.cap = cap; this.n = 0; this.ic = cap * 2; this.i = 0; this.pos = new Float32Array(cap * 3); this.nrm = new Int8Array(cap * 4); this.uv = new Float32Array(cap * 2); this.col = new Uint8Array(cap * 4); this.mat = new Uint8Array(cap * 4); this.idx = new Uint32Array(this.ic); this.ext = null; this.st = []; this.id(); this.c = [255, 255, 255]; this.ao = 255; this.m = [31, 0, 0, 0]; this.uvs = 1; this.rm = 0; }
  withExt() { this.ext = new Float32Array(this.cap * 4); this.ex = [4, 3.5, 1, 1]; return this; }
  grow(nv, ni) {
    if (this.n + nv > this.cap) { let c = this.cap; while (c < this.n + nv) c *= 2; const g = (a, k, T) => { const b = new T(c * k); b.set(a); return b; }; this.pos = g(this.pos, 3, Float32Array); this.nrm = g(this.nrm, 4, Int8Array); this.uv = g(this.uv, 2, Float32Array); this.col = g(this.col, 4, Uint8Array); this.mat = g(this.mat, 4, Uint8Array); if (this.ext) this.ext = g(this.ext, 4, Float32Array); this.cap = c; }
    if (this.i + ni > this.ic) { let c = this.ic; while (c < this.i + ni) c *= 2; const b = new Uint32Array(c); b.set(this.idx); this.idx = b; this.ic = c; }
  }
  // ---- transformação (matriz 3x4 por linhas)
  id() { this.t = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; return this; }
  push() { this.st.push(this.t.slice()); return this; } pop() { this.t = this.st.pop(); return this; }
  mul(b) { const a = this.t, o = new Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); } this.t = o; return this; }
  tr(x, y, z) { return this.mul([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  sc(x, y = x, z = x) { return this.mul([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  // ---- estado
  mt(layer, color, kind = 0, p1 = 0, p2 = 0) { this.m = [layer, kind, p1, p2]; if (color !== undefined) this.c = rgb(color); return this; }
  color(c) { this.c = rgb(c); return this; }
  v(x, y, z, nx, ny, nz, u, w, ao = this.ao, c = this.c) {
    const t = this.t, n = this.n++, p = n * 3, q = n * 4; this.pos[p] = t[0] * x + t[1] * y + t[2] * z + t[3]; this.pos[p + 1] = t[4] * x + t[5] * y + t[6] * z + t[7]; this.pos[p + 2] = t[8] * x + t[9] * y + t[10] * z + t[11];
    let a = t[0] * nx + t[1] * ny + t[2] * nz, b = t[4] * nx + t[5] * ny + t[6] * nz, d = t[8] * nx + t[9] * ny + t[10] * nz; const l = 127 / (Math.sqrt(a * a + b * b + d * d) || 1); this.nrm[q] = a * l; this.nrm[q + 1] = b * l; this.nrm[q + 2] = d * l; this.nrm[q + 3] = this.rm;
    this.uv[n * 2] = u; this.uv[n * 2 + 1] = w; this.col[q] = c[0]; this.col[q + 1] = c[1]; this.col[q + 2] = c[2]; this.col[q + 3] = ao; const m = this.m; this.mat[q] = m[0]; this.mat[q + 1] = m[1]; this.mat[q + 2] = m[2]; this.mat[q + 3] = m[3];
    if (this.ext) { const e = this.ex; this.ext[q] = e[0]; this.ext[q + 1] = e[1]; this.ext[q + 2] = e[2]; this.ext[q + 3] = e[3]; } return n;
  }
  tri(a, b, c) { this.idx[this.i++] = a; this.idx[this.i++] = b; this.idx[this.i++] = c; }
  // quad a,b,c,d anti-horário visto de frente. uv em metros/tile
  quad(a, b, c, d, uvA, ao) {
    this.grow(4, 6); const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2], e2x = d[0] - a[0], e2y = d[1] - a[1], e2z = d[2] - a[2]; const px = c[0] - a[0], py = c[1] - a[1], pz = c[2] - a[2], qx = d[0] - b[0], qy = d[1] - b[1], qz = d[2] - b[2], nx = py * qz - pz * qy, ny = pz * qx - px * qz, nz = px * qy - py * qx; // pelas diagonais: vale também quando dois cantos coincidem
    let U; if (uvA) U = uvA; else { const s = 1 / (TILE[this.m[0]] * this.uvs), lu = Math.hypot(e1x, e1y, e1z) * s, lv = Math.hypot(e2x, e2y, e2z) * s; U = [0, 0, lu, 0, lu, lv, 0, lv]; }
    const A = ao || [this.ao, this.ao, this.ao, this.ao]; const n = this.v(a[0], a[1], a[2], nx, ny, nz, U[0], U[1], A[0]); this.v(b[0], b[1], b[2], nx, ny, nz, U[2], U[3], A[1]); this.v(c[0], c[1], c[2], nx, ny, nz, U[4], U[5], A[2]); this.v(d[0], d[1], d[2], nx, ny, nz, U[6], U[7], A[3]); this.tri(n, n + 1, n + 2); this.tri(n, n + 2, n + 3); return n;
  }
  // caixa centrada em x,z com base em y. faces: bits 1+x 2-x 4+y 8-y 16+z 32-z
  box(x, y, z, w, h, d, faces = 63, aoB) {
    const x0 = x - w / 2, x1 = x + w / 2, y0 = y, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2, s = 1 / (TILE[this.m[0]] * this.uvs), W = w * s, H = h * s, D = d * s, A = aoB === undefined ? this.ao : aoB, T = this.ao, sd = [A, A, T, T];
    if (faces & 1) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [0, 0, D, 0, D, H, 0, H], sd);
    if (faces & 2) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [0, 0, D, 0, D, H, 0, H], sd);
    if (faces & 16) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, W, 0, W, H, 0, H], sd);
    if (faces & 32) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, W, 0, W, H, 0, H], sd);
    if (faces & 4) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 0, W, 0, W, D, 0, D]);
    if (faces & 8) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, 0, W, 0, W, D, 0, D], [A, A, A, A]);
    return this;
  }
  // caixa com cantos chanfrados (parece peça de verdade, pega brilho na quina)
  rbox(x, y, z, w, h, d, r = .02) {
    r = Math.min(r, w * .45, h * .45, d * .45); const X = [w / 2 - r, w / 2], Y = [h / 2 - r, h / 2], Zz = [d / 2 - r, d / 2], cy = y + h / 2, s = 1 / (TILE[this.m[0]] * this.uvs); this.grow(24, 132);
    const id = []; for (let sx = 0; sx < 2; sx++) for (let sy = 0; sy < 2; sy++) for (let sz = 0; sz < 2; sz++) { const a = sx ? 1 : -1, b = sy ? 1 : -1, c = sz ? 1 : -1; const q = .3;
      id.push([this.v(x + a * X[1], cy + b * Y[0], z + c * Zz[0], a, b * q, c * q, c * Zz[0] * s, b * Y[0] * s), this.v(x + a * X[0], cy + b * Y[1], z + c * Zz[0], a * q, b, c * q, a * X[0] * s, c * Zz[0] * s), this.v(x + a * X[0], cy + b * Y[0], z + c * Zz[1], a * q, b * q, c, a * X[0] * s, b * Y[0] * s)]); }
    const Q = (a, b, c, e, f) => { if (f) { this.tri(a, b, c); this.tri(a, c, e); } else { this.tri(a, c, b); this.tri(a, e, c); } }, V = (sx, sy, sz, k) => id[sx * 4 + sy * 2 + sz][k];
    for (const S of [0, 1]) { Q(V(S, 0, 0, 0), V(S, 1, 0, 0), V(S, 1, 1, 0), V(S, 0, 1, 0), S === 1); Q(V(0, S, 0, 1), V(0, S, 1, 1), V(1, S, 1, 1), V(1, S, 0, 1), S === 1); Q(V(0, 0, S, 2), V(1, 0, S, 2), V(1, 1, S, 2), V(0, 1, S, 2), S === 1); }
    for (const a of [0, 1]) for (const b of [0, 1]) { const f = (a ^ b) === 0; Q(V(a, b, 0, 0), V(a, b, 1, 0), V(a, b, 1, 1), V(a, b, 0, 1), !f); Q(V(a, 0, b, 0), V(a, 1, b, 0), V(a, 1, b, 2), V(a, 0, b, 2), f); Q(V(0, a, b, 1), V(1, a, b, 1), V(1, a, b, 2), V(0, a, b, 2), !f); }
    for (let k = 0; k < 8; k++) { const sg = ((k >> 2) + (k >> 1 & 1) + (k & 1)) & 1; if (sg) this.tri(id[k][0], id[k][1], id[k][2]); else this.tri(id[k][0], id[k][2], id[k][1]); }
    return this;
  }
  // tronco de cone vertical; r0 base, r1 topo
  cyl(x, y, z, r0, r1, h, n = 12, cap = 3, aoB) { n = voltas(n);
    this.grow((n + 1) * 2 + (n + 1) * 2 + 2, n * 12); const s = 1 / (TILE[this.m[0]] * this.uvs), sl = (r0 - r1) / h, b = this.n, R = Math.max(r0, r1), k = Math.max(1, Math.round(6.283 * R * s)); for (let i = 0; i <= n; i++) { const a = i / n * 6.28318, c = Math.cos(a), q = Math.sin(a); this.v(x + c * r0, y, z + q * r0, c, sl, q, -i / n * k, 0, aoB ?? this.ao); this.v(x + c * r1, y + h, z + q * r1, c, sl, q, -i / n * k, h * s); }
    for (let i = 0; i < n; i++) { const p = b + i * 2; this.tri(p, p + 1, p + 3); this.tri(p, p + 3, p + 2); }
    const disc = (yy, r, up) => { const c0 = this.v(x, yy, z, 0, up, 0, 0, 0), st = this.n; for (let i = 0; i <= n; i++) { const a = i / n * 6.28318; this.v(x + Math.cos(a) * r, yy, z + Math.sin(a) * r, 0, up, 0, Math.cos(a) * r * s, Math.sin(a) * r * s); } for (let i = 0; i < n; i++) up > 0 ? this.tri(c0, st + i + 1, st + i) : this.tri(c0, st + i, st + i + 1); };
    if (cap & 1 && r1 > .001) disc(y + h, r1, 1); if (cap & 2 && r0 > .001) disc(y, r0, -1); return this;
  }
  // superfície de revolução: perfil [[r,y],...] de baixo para cima
  lathe(x, y, z, prof, n = 14, smooth = true) { n = voltas(n);
    const m = prof.length, s = 1 / (TILE[this.m[0]] * this.uvs); if (!smooth) { for (let i = 1; i < m; i++) this.cyl(x, y + prof[i - 1][1], z, prof[i - 1][0], prof[i][0], Math.max(1e-4, prof[i][1] - prof[i - 1][1]), n, 0); return this; }
    this.grow(m * (n + 1), (m - 1) * n * 6); const b = this.n; let acc = 0; for (let j = 0; j < m; j++) { const p = prof[Math.max(0, j - 1)], q = prof[Math.min(m - 1, j + 1)]; let nr = q[1] - p[1], ny = p[0] - q[0]; if (j) acc += Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]); for (let i = 0; i <= n; i++) { const a = i / n * 6.28318, c = Math.cos(a), d = Math.sin(a); this.v(x + c * prof[j][0], y + prof[j][1], z + d * prof[j][0], c * nr, ny, d * nr, -i / n * 4, acc * s); } }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const p = b + j * (n + 1) + i, q = p + n + 1; this.tri(p, q, q + 1); this.tri(p, q + 1, p + 1); } return this;
  }
  sphere(x, y, z, rx, ry = rx, rz = rx, n = 12, m = 8) { n = voltas(n); if (MB.F < 1 && m > 5) m = Math.max(5, Math.round(m * MB.F)); this.grow((m + 1) * (n + 1), m * n * 6); const b = this.n; for (let j = 0; j <= m; j++) { const f = j / m * Math.PI, sy = -Math.cos(f), sr = Math.sin(f); for (let i = 0; i <= n; i++) { const a = i / n * 6.28318, c = Math.cos(a) * sr, d = Math.sin(a) * sr; this.v(x + c * rx, y + sy * ry, z + d * rz, c / rx, sy / ry, d / rz, i / n * 3, j / m * 2); } } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = b + j * (n + 1) + i, q = p + n + 1; this.tri(p, q, q + 1); this.tri(p, q + 1, p + 1); } return this; }
  // cilindro entre dois pontos
  rod(a, b, r, n = 6, r1 = r, cap = 0) { if (MB.F < .7 && n > 4 && r < .035 && !cap) n = 4; const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1e-6; this.push().tr(a[0], a[1], a[2]).ry(Math.atan2(dx, dz)).rx(Math.acos(Math.max(-1, Math.min(1, dy / l)))); this.cyl(0, 0, 0, r, r1, l, n, cap); return this.pop(); }
  tube(pts, r, n = 6) { for (let i = 1; i < pts.length; i++) this.rod(pts[i - 1], pts[i], r, n); return this; }
  // prisma: polígono convexo/estrela [[x,z],...] (horário visto de cima = topo para cima) extrudado
  prism(poly, y0, y1, top = true, sides = true, bottom = false) {
    const n = poly.length, s = 1 / (TILE[this.m[0]] * this.uvs); let ar = 0; for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; } if (ar > 0) poly = poly.slice().reverse();
    if (top) { this.grow(n, n * 3); const b = this.n; for (const p of poly) this.v(p[0], y1, p[1], 0, 1, 0, p[0] * s, p[1] * s); for (let i = 1; i < n - 1; i++) this.tri(b, b + i, b + i + 1); }
    if (bottom) { this.grow(n, n * 3); const b = this.n; for (const p of poly) this.v(p[0], y0, p[1], 0, -1, 0, p[0] * s, p[1] * s); for (let i = 1; i < n - 1; i++) this.tri(b, b + i + 1, b + i); }
    if (sides) for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; this.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]); } return this;
  }
  finish() { const n = this.n, o = { n, pos: this.pos.slice(0, n * 3), nrm: this.nrm.slice(0, n * 4), uv: this.uv.slice(0, n * 2), col: this.col.slice(0, n * 4), mat: this.mat.slice(0, n * 4), idx: n < 65536 ? new Uint16Array(this.idx.subarray(0, this.i)) : this.idx.slice(0, this.i) }; if (this.ext) o.ext = this.ext.slice(0, n * 4); return o; }
  reset() { this.n = this.i = 0; this.id(); this.st.length = 0; return this; }
}
export const transfer = m => { const t = [m.pos.buffer, m.nrm.buffer, m.uv.buffer, m.col.buffer, m.mat.buffer, m.idx.buffer]; if (m.ext) t.push(m.ext.buffer); return t; };
MB.F = 1;
