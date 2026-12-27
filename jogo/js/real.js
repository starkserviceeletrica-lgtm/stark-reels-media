// Cidade de verdade: põe no jogo as ruas, os cruzamentos e as casas que vieram do mapa (gravados por tools/cidade/bake.mjs).
import { clamp, hash32, hash01, inPoly, polySD, hyp } from './util.js';
import { fachadaEm } from './fachadas.js';
import { abre } from './pacote.js';
export const COR = ['#e9e2d2', '#e4d8c0', '#d9c9a8', '#d8b878', '#cf9f58', '#c98a63', '#c27a5e', '#b8604c', '#a8483c', '#d9a79a', '#c9c4b8', '#b9bdb8', '#a9b8bb', '#8fabb5', '#6f95a6', '#9db59c', '#7f9f86', '#c5cba6', '#ddd3a8', '#efe9dc', '#d2cfc6', '#bdb4a2', '#a39c8e', '#8d9298', '#77828a', '#5f6e76', '#d6c3b0', '#e2cdb6', '#caa98a', '#b59a7c', '#9a7e64', '#f2eee4', '#b7c7c4', '#d3b7a4', '#c0586a', '#7d8f5c', '#e0c25a', '#4f7f95', '#406a7c', '#35505c'];
export const REAL = [], VIA = .03; // altura da pista acima do terreno (a calçada soma o meio-fio)
export const naReal = (x, z) => { for (const R of REAL) { const b = R.bb; if (x > b[0] && x < b[2] && z > b[1] && z < b[3] && inPoly(x, z, R.mask)) return R; } return null; };
export const foraReal = (x, z) => { let d = 1e9; for (const R of REAL) { const b = R.bb; if (x > b[0] - 260 && x < b[2] + 260 && z > b[1] - 260 && z < b[3] + 260) d = Math.min(d, polySD(x, z, R.mask)); } return d; }; // metros até a borda (negativo = dentro)
export const des = a => { let x = 0, z = 0; const o = []; for (let i = 0; i < a.length; i += 2) { x += a[i]; z += a[i + 1]; o.push([x / 100, z / 100]); } return o; };
// 1: cruzamentos (antes das estradas de fora, que chegam neles)
export function realNos(C, nodes, X, bloco) {
  const mask = C.mask.map(p => [p[0] / 100, p[1] / 100]), xs = mask.map(p => p[0]), zs = mask.map(p => p[1]), R = { C, nome: C.nome, i: REAL.length, n0: nodes.length, mask, bb: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], lug: C.L.map(l => ({ k: l.k, r: des(l.r), c: l.c && des(l.c) })), dir: new Map(), nB: 0 };
  // onde está cada pedaço no bloco: [coluna, linha, chão, casas, quantas casas]
  R.bloco = bloco; for (let i = 0; i < (C.dir || []).length; i += 5) { const [cx, cz, a, b, n] = C.dir.slice(i, i + 5); R.dir.set(cx * 128 + cz, { cx, cz, a, b, n, i0: R.nB }); R.nB += n; }
  for (let i = 0; i < C.N.length; i += 4) nodes.push({ id: nodes.length, x: C.N[i] / 100, z: C.N[i + 1] / 100, y: 0, e: [], cid: 1, borda: C.N[i + 2], sem: C.N[i + 3] }); R.n1 = nodes.length; for (const k in C.sai) X[k] = R.n0 + C.sai[k]; REAL.push(R); return R;
}
// 2: ruas, cada uma com a largura que tem no mapa
const aperta = p => { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 8)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
export function realRuas(R, w, nodes, add) {
  for (let i = R.n0; i < R.n1; i++) nodes[i].y = w.terrain(nodes[i].x, nodes[i].z) + VIA;
  R.nomes = R.C.nomes; R.E = []; for (const [a, b, cls, h_, sl, sr, v, fl, pv, vg, nm, ca, cb, P, Y] of R.C.E) {
    const h = h_ / 100, mao = fl & 1, ped = fl & 2 ? 1 : 0, lv = fl & 4 ? 1 : 0, p = lv ? des(P) : aperta(des(P)), pts = p.map((q, i) => [q[0], w.terrain(q[0], q[1]) + VIA + (lv ? Y[i] / 100 : 0), q[1]]);
    // faixas: descontam o carro parado de cada lado; positivo = direita de quem vai
    const r = h - (vg & 1 ? 2.05 : 0), l = h - (vg & 2 ? 2.05 : 0), W = r + l, c = (r - l) / 2, beco = !mao && W < 4.3 ? 1 : 0; let L, LB = null; if (ped) L = []; else if (mao) L = W > 5.7 ? [c - W / 4, c + W / 4] : [c]; else if (W > 11) { L = [c + W * .13, c + W * .37]; LB = [W * .13 - c, W * .37 - c]; } else { L = [c + W / 4]; LB = [W / 4 - c]; }
    const e = add(R.n0 + a, R.n0 + b, pv === 2 ? 'terra' : cls < 3 ? 'avenida' : 'rua', pts, { cid: 1, nm: nm < 0 ? '' : R.nomes[nm], cls, pv, vg, mao, ped, beco, lv, lk: fl & 8 ? 1 : 0, c0: ca / 100, c1: cb / 100, sl: sl / 100, sr: sr / 100, t: { h, sw: lv ? 0 : Math.min(sl, sr) / 100, lanes: L, lb: LB, v: v / 10, park: 0, id: 0 } }); if (lv) e.br = p.map((_, i) => Y[i] > 260 ? 1 : 0); R.E.push(e);
  }
}
// faixas para cada sentido (nas ruas do mapa a volta pode ter outro afastamento)
export const faixas = (e, dir) => dir < 0 && e.t.lb || e.t.lanes;
// 3: casas. Cada uma guarda o contorno real (pol) e as paredes (pw); os campos comuns descrevem a frente
const VAO = { 13: 3.1, 17: 2.9, 6: 2.9, 3: 3.9, 8: 6, 4: 4, 5: 3.4, 1: 3.6, 9: 3.6, 2: 3.4, 11: 4 };
const X0 = (d, R) => [d.cx * 128 - 6144, d.cz * 128 - 6144]; // canto do pedaço: os contornos são guardados a partir dele
// o que o mapa grava de um pedaço: chão, guias, muros | objetos soltos, casas
export const pedaco = (R, k) => { const d = R.dir.get(k); if (!d) return null; const [chao, guia, muros] = abre(R.bloco, d.a); return { chao, guia, muros }; };
export const objetos = (R, k) => { const d = R.dir.get(k); return d ? abre(R.bloco, d.b)[0] : []; };
export const temReal = k => REAL.some(R => R.dir.has(k));
// só o contorno, a altura, o telhado e a cor de cada casa: para o mapa, o céu tapado e o que se vê de longe
export function contornos(R, k, f) { const d = R.dir.get(k); if (!d || !d.n) return; const [ox, oz] = X0(d, R); for (const r of abre(R.bloco, d.b)[1]) { const p = des(r[12]); for (const q of p) { q[0] += ox; q[1] += oz; } f(p, r[0] / 10, r[5], COR[r[7]], r); } }
export function realCasas(R, w, k, cria) {
  const D = R.dir.get(k); if (!D || !D.n) return; const [ox, oz] = X0(D, R); let id = R.b0 + D.i0 - 1; for (let [h, st, gst, ny, fh, roof, par, cor, use, guse, sign, nm, ring, W] of abre(R.bloco, D.b)[1]) {
    id++; const r = des(ring).map(p => [p[0] + ox, p[1] + oz]), n = r.length, pw = []; let F = null, fb = -1; for (let i = 0; i < W.length; i += 6) { const p = r[W[i]], q = r[(W[i] + 1) % n], L = hyp(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, o = W[i + 1] / 100, u = { x: p[0] + dx * o, z: p[1] + dz * o, dx, dz, l: W[i + 2] / 100, t: W[i + 3], hv: W[i + 4] / 10, dr: W[i + 5] / 10 }; const k = (u.t === 1 ? 1e3 : u.t === 2 ? 100 : 0) + u.l; if (k > fb) { fb = k; F = u; } pw.push(u); }
    const fa = fachadaEm(R.nome, r, R.C.ox, R.C.oz); if (fa) { h = fa.h * 10; ny = fa.n; fh = fa.h / fa.n * 100; st = 11; gst = fa.g || 11; roof = fa.r || 0; par = 0; sign = 0; if (fa.t) { roof = fa.t[0]; par = 2; h -= 10.5; fh = h / fa.n * 10; } } // casa desenhada a partir da rua de verdade
    const nx = -F.dz, nz = F.dx, mx = F.x + F.dx * F.l / 2, mz = F.z + F.dz * F.l / 2; let d = 0, lo = 1e9; for (const p of r) { d = Math.max(d, (mx - p[0]) * nx + (mz - p[1]) * nz); lo = Math.min(lo, w.terrain(p[0], p[1])); } d = Math.max(d, 2); const y = Math.max(w.terrain(mx + nx * .4, mz + nz * .4) + VIA + .16, lo + .1) + .1;
    const b = cria({ x: mx - nx * d / 2, z: mz - nz * d / 2, y, yaw: Math.atan2(nx, nz), w: F.l, d, bay: VAO[st] || 3.4, ny, fh: fh / 100, st, gst, roof, par, tint: COR[cor], use, guse: guse || use, sign: sign ? sign - 1 : undefined, seed: hash32(Math.round(mx * 10), Math.round(mz * 10), 7), pol: r, pw, cid: 1, fund: y - lo + .5, ht: h / 10, frente: F, nome: nm < 0 ? null : R.nomes[nm] }, id);
    if (fa) { b.fa = fa; b.tint = fa.c; if (fa.t && fa.t[1]) b.telha = fa.t[1]; } b.gar = !fa && st !== 8 && gst !== 10 && F.t === 1 && F.l > 5.4 && hash01(b.seed, 3) < .42 ? 1 : 0; b.garage = st === 8 ? 1 : 0; if (b.gar) { b.garC = b.seed & 64 ? 0 : b.nx - 1; b.door = b.seed & 64 ? Math.min(b.nx - 1, 1 + (b.seed >> 9) % Math.max(1, b.nx - 1)) : (b.seed >> 9) % Math.max(1, b.nx - 1); } else b.door = Math.min(b.nx - 1, (b.seed >> 9) % b.nx);
    // altura do telhado: cumeeira paralela à frente nas casas rasas, de frente para o fundo nas compridas
    if (roof) { const ao = d > 13.5 && F.l < d * .8, ux = ao ? nx : F.dx, uz = ao ? nz : F.dz; let a = 1e9, c = -1e9; for (const p of r) { const q = (p[0] - mx) * -uz + (p[1] - mz) * ux; a = Math.min(a, q); c = Math.max(c, q); } const m = (a + c) / 2, half = Math.max(.5, (c - a) / 2); b.cum = { x: mx + -uz * m, z: mz + ux * m, ux, uz, half, rise: Math.min(half * (roof === 1 ? .38 : .15), roof === 1 ? 2.7 : 1.5) }; if (fa && fa.t) b.cum.rise = Math.min(b.cum.rise, 1.25); }
  }
}
export const telhadoEm = (b, x, z) => { const c = b.cum; return c ? c.rise * clamp(1 - Math.abs((x - c.x) * -c.uz + (z - c.z) * c.ux) / c.half) : 0; };
// rua mais perto, para o nome aparecer na tela
// bairros de Vitória e do povoado (metros no recorte de cada lugar): [nome, x, z, raio]
const BAIRROS = {
  vitoria: [['Matriz', 199, -288, 170], ['Matriz', -95, -362, 190], ['Rua São Vicente de Paulo', -2045, 105, 95], ['São Vicente', -1950, 160, 210], ['Maués', -2520, 30, 420], ['Livramento', -584, 95, 170], ['Mariana Amália', -232, 200, 260]],
  jussaral: [['Igreja de São José', -202, 171, 60], ['Pracinha de Jussaral', -121, 40, 70]], pirituba: [['Praça de Pirituba', -145, -30, 70], ['Arena JB', 1095, -180, 150]] }, CIDADE = { vitoria: 'Vitória de Santo Antão', jussaral: 'Jussaral', pirituba: 'Pirituba' };
export const bairroReal = (R, x, z) => { const X = x - R.C.ox, Z = z - R.C.oz; for (const [n, a, b, r] of BAIRROS[R.nome] || []) if (hyp(X - a, Z - b) < r) return n === 'Arena JB' ? n : n + ', ' + (R.nome === 'vitoria' ? 'Vitória' : CIDADE[R.nome]); return CIDADE[R.nome] || R.nome; };
