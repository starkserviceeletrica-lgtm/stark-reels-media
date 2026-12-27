// Igrejas pequenas por dentro: nave com bancos, forro de duas águas, altar e crucifixo. As medidas ficam em CAP porque o jogo também usa (sentar, rezar, luz da sala).
import { PI, lerp } from './util.js';
import { L, K } from './mesh.js';
import { OURO, santo, vela, flores, ventila, vitral } from './obra.js';
// w meia largura; z0 parede da porta; z1 parede do altar; F piso; H pé-direito; R subida do forro; porta [largura, altura]; bancos [fileiras, z da primeira, passo]; pres fundo do presbitério
export const CAP = {
  svicente: { w: 5.2, z0: -.3, z1: -20.3, F: 1.1, H: 4.85, R: .1, porta: [1.9, 2.41], bancos: [9, -2.6, 1.08], pres: 6.7 },
  sjoao: { w: 4.5, z0: -.32, z1: -22.9, F: .9, H: 5.1, R: 2.7, porta: [3, 3.2], bancos: [13, -3.9, 1.05], pres: 4.6 },
  rosario: { w: 6.2, z0: -.3, z1: -24.85, F: 1.02, H: 5.6, R: 2.5, porta: [1.4, 2.8], bancos: [13, -4.2, 1.1], pres: 5 },
};
// o = { par, barra: [altura, cor], piso: [camada, cor], forro, mad, jan: [z...], janela: [largura, altura, peitoril, arco], cruz, santos: [[x, manto, tunica, opções]...] }
export function nave(q, k, o) {
  const { w, z0, z1, F, H, R, porta: [pw, ph], bancos: [nb, zb, pb], pres } = CAP[k], S = q.S; if (!q.cheio) return;
  const rm = 9, n0 = S.n, T = F + H, zp = z1 + pres, G2 = [-1, 1], INT = { l: L.PAREDE, c: o.par, rm, barra: o.barra }, LI = { l: L.PAREDE, c: o.par, rm }, box = (m, c, ...b) => { S.mt(m, c); S.box(...b); };
  // piso e paredes de dentro
  q.chao(-w, w, zp, z0, F + .012, o.piso[0], o.piso[1], rm, 1.5); q.parede(-w, z0, w, z0, F, T, .02, [{ s: w, w: pw, h: ph }], null, INT, { oco: 1, semrev: 1 }); q.parede(-w, z1, w, z1, F, T, .02, [], INT, null, { oco: 1 }); q.parede(w, z1, w, z0, F, T, .02, [], INT, null, { oco: 1 }); q.parede(-w, z0, -w, z1, F, T, .02, [], INT, null, { oco: 1 });
  for (const [a, b] of [[z1 - .02, z1 + .012], [z0 - .012, z0 + .02]]) q.perfil([[-w, T], [w, T], [0, T + R]], a, b, LI);
  // forro inclinado e tesouras de madeira
  const nz = Math.round((z0 - z1) / 1.9); S.rm = rm; S.mt(L.FORRO, o.forro); for (const g of G2) for (let i = 0; i < nz; i++) for (let j = 0; j < 2; j++) { const a = lerp(z1, z0, i / nz), b = lerp(z1, z0, (i + 1) / nz), x0 = g * w * (1 - j / 2), x1 = g * w * (.5 - j / 2), y0 = T + R * j / 2, y1 = y0 + R / 2; g > 0 ? S.quad([x0, y0, a], [x0, y0, b], [x1, y1, b], [x1, y1, a]) : S.quad([x0, y0, b], [x0, y0, a], [x1, y1, a], [x1, y1, b]); }
  const nt = Math.round((z0 - z1) / 4.2); S.rm = rm; for (let i = 1; i < nt; i++) { const z = lerp(z0, z1, i / nt); box(L.MADEIRA, o.mad, 0, T - .1, z, w * 2, .17, .13); S.box(0, T + .07, z, .13, R - .12, .13, 51); }
  // janelas coloridas por dentro
  const [jw, jh, jy, ja] = o.janela; for (const z of o.jan) for (const g of G2) { S.push().tr(g * (w - .03), F, z).ry(-g * PI / 2); vitral(S, null, -jw / 2, jw / 2, jy, jy + jh, jy + jh - ja, ja, 0, rm, 0, o.vidros || ['#d9d2b4', '#a9c4cc', '#d8bd7c', '#b9cdb0', '#a9c4cc', '#e2dcc6']); S.rm = rm; S.mt(L.PAREDE, '#fbf8f0'); S.box(0, jy - .1, .03, jw + .2, .1, .1); S.pop(); }
  // bancos dos dois lados do corredor
  S.rm = rm; const x0 = .78, x1 = w - .5, xm = (x0 + x1) / 2, wb = x1 - x0; for (let i = 0; i < nb; i++) for (const g of G2) { const z = zb - i * pb, x = g * xm; S.mt(L.MADEIRA, o.mad, 0, 130); S.box(x, F + .41, z, wb, .05, .38); S.push().tr(x, F + .5, z + .2).rx(.12); S.box(0, 0, 0, wb, .42, .04); S.pop(); S.box(x, F + .16, z - .3, wb, .04, .14); for (const s of G2) S.box(x + s * (wb / 2 - .03), F, z + .03, .06, .88, .46, 55); q.col(x, F, z + .1, wb, .84, .42); }
  // presbitério, altar com toalha branca, ambão e cadeiras
  S.rm = rm; box(L.MARMORE, '#cfcac0', 0, F, (z1 + zp) / 2, w * 2, .2, pres, 20); q.col(0, F, (z1 + zp) / 2, w * 2, .2, pres); box(L.MARMORE, '#dcd8ce', 0, F + .2, z1 + 1.65, w * 1.25, .18, 3.3, 23); q.col(0, F + .2, z1 + 1.65, w * 1.25, .18, 3.3);
  const y = F + .38, za = z1 + 1.95; box(L.TECIDO, '#fbfaf5', 0, y, za, 2.1, .93, .82); q.col(0, y, za, 2.1, .95, .82); box(L.TECIDO, o.pano || '#d8b65a', 0, y + .05, za + .412, .62, .88, .01, 16); S.mt(...OURO); S.box(0, y + .42, za + .42, .05, .3, .01, 16); S.box(0, y + .58, za + .42, .2, .05, .01, 16); const r9 = { s: 7, u() { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }, f(a, b) { return a + (b - a) * this.u(); }, pick(a) { return a[Math.floor(this.u() * a.length)]; } }; for (const g of G2) { vela(S, g * .8, y + .93, za, .28, 1); flores(S, g * 1.55, y - .02, za + .3, 1.25, r9); } S.rm = rm;
  box(L.MARMORE, '#efece4', -2.45, y - .18, za + 1.1, .5, 1.02, .38); S.push().tr(-2.45, y + .86, za + 1.1).rx(-.35); box(L.MADEIRA, o.mad, 0, 0, 0, .58, .05, .44); S.pop(); q.col(-2.45, y - .18, za + 1.1, .5, 1.1, .4); for (const x of [1.9, 2.7]) { box(L.MADEIRA, o.mad, x, y - .02, z1 + .8, .5, .46, .46); S.box(x, y + .44, z1 + .58, .5, .62, .06); }
  // cruz grande com o Cristo, sacrário dourado e as imagens nos consolos
  { const z = z1 + .1, b = y + 1.35; box(L.MADEIRA, o.cruz, 0, b, z, .16, 2.75, .09); S.box(0, b + 1.85, z, 1.7, .16, .09); S.mt(L.LISO, '#d9ab88', 0, 150); S.sphere(0, b + 1.5, z + .12, .14, .32, .09, 10, 8); S.sphere(0, b + 2.02, z + .15, .09, .115, .095, 9, 7); for (const g of G2) { S.rod([g * .1, b + 1.7, z + .11], [g * .72, b + 1.93, z + .09], .04, 6, .03); S.rod([g * .05, b + 1.15, z + .12], [g * .03, b + .38, z + .11], .066, 6, .037); } S.mt(L.TECIDO, '#f4efe2'); S.sphere(0, b + 1.15, z + .12, .17, .15, .11, 10, 7); S.mt(L.LISO, '#3a2414', 0, 170); S.sphere(0, b + 2.07, z + .12, .105, .12, .09, 8, 6); }
  S.mt(...OURO); S.box(1.75, y + .7, z1 + .28, .5, .6, .4); S.box(1.75, y + .62, z1 + .28, .62, .08, .5); for (const [x, m, t, c] of o.santos) { box(L.MARMORE, '#e6e0d2', x, y + .72, z1 + .3, .66, .12, .56); S.lathe(x, y + .4, z1 + .26, [[.04, 0], [.14, .14], [.26, .32]], 10); santo(S, x, y + .84, z1 + .3, 0, 1.25, m, t, c); S.rm = rm; }
  // ventiladores e luminárias
  for (let i = 0; i < o.jan.length - 1; i++) for (const g of G2) { ventila(S, g * (w - .05), F + 3.2, (o.jan[i] + o.jan[i + 1]) / 2, -g * PI / 2); S.rm = rm; } const LP = []; for (let i = 0; i < 4; i++) { const z = lerp(z0 - 2, z1 + 2.2, i / 3); S.mt(L.LISO, '#fff6e0', K.LUZ, 1, 215); S.box(0, T + R * .5 - .06, z, .22, .06, 1.1); LP.push([0, T + R * .4, z, 1.05, 4.6]); }
  // folhas da porta abertas para dentro
  for (const g of G2) { S.push().tr(g * pw / 2, F, z0 - .05).ry(g * 1.72); S.mt(L.MADEIRA, o.porta, 0, 120); S.box(-g * pw / 4, .02, 0, pw / 2, ph - .05, .06); for (const [a, b] of [[.15, .9], [1.2, 1.5]]) for (const s of [-.035, .035]) S.box(-g * pw / 4, a, s, pw / 2 - .3, b, .02); S.pop(); }
  q.assa(n0, rm, [...LP, [0, F + 1.7, z0 + .4, 1.5, 3.6], [0, y + 2.4, z1 + 2.4, .9, 3], ...o.jan.flatMap(z => G2.map(g => [g * (w + .2), F + jy + jh * .5, z, .85, 2.4]))], .3); S.rm = 0;
}
