// Jussaral, distrito do Cabo de Santo Agostinho, no meio do canavial: a igreja amarela de São José e a casinha ao lado, refeitas pela foto.
import { PI, TAU, lerp } from './util.js';
import { L, K } from './mesh.js';
import { Obra } from './obra.js';
import { pincel } from './fachadas.js';
export const SJ = { F: 1.02, MX: 3.1, GX: -.88, K: 1.1 }; // piso do adro, frente do muro, meio do portão, escala da foto
const MO = '#cba66a', MO2 = '#b8925a', CR = '#ebe0bd', CI = '#a6b2b6', GR = '#93a09c', TE = '#8a5a48';
// grade de ferro ao longo de x: montantes, duas travessas e, se tiver passo, barras finas com ponta
export function grade(q, x0, x1, y, z, h, passo, cor = GR, ponta = 0) { const S = q.S, l = x1 - x0, m = (x0 + x1) / 2; if (l < .1) return; S.mt(L.METAL, cor, 0, 130, 90); for (const k of [.1, .86]) S.box(m, y + h * k, z, l, .035, .035, 60); const n = Math.max(1, Math.round(l / 2.1)); for (let i = 0; i <= n; i++) S.box(lerp(x0, x1, i / n), y, z, .055, h * 1.03, .055, 55); if (passo && q.cheio) { const k = Math.round(l / passo); for (let i = 0; i <= k; i++) { const x = lerp(x0, x1, i / k); S.box(x, y + .06, z, .02, h, .02, 55); if (ponta) S.rod([x, y + .05 + h, z], [x, y + .05 + h + Math.abs(ponta), z + ponta], .011, 3); } } q.col(m, y, z, l, h, .1); } // ponta: bico curvo para fora
// arco com o bico de leve no alto: faixa entre r0 e r1 (r0 = 0 fecha)
function ogiva(p, x, y, r0, r1, c, z) { const n = p.lod ? 10 : 24, V = r => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * PI, q = -Math.cos(t); return [x + q * r, y + r * (Math.sin(t) + .1 * (1 - Math.abs(q)))]; }); p.pol(c, r0 ? [...V(r1), ...V(r0).reverse()] : V(r1), z); return p; }
// igreja: adro alto com muro de arrimo, frontão de duas águas, nichos com imagem, portal em arco e a torre fina do sino à direita
export function igrejinha(O, f) {
  const q = new Obra(O, f), S = q.S, lod = q.lod, { F, MX, GX, K: k } = SJ, D = 17, W2 = 5 * k, box = (m, c, ...b) => { S.mt(m, c); S.box(...b); };
  // adro cimentado
  S.mt(L.CONCRETO, '#b4b4ae'); q.cx(0, -2.6, (MX - D - .5) / 2, 17, 2.6 + F, MX + D + .5, 55);
  // corpo: paredes, telhado e oitão do fundo
  S.mt(L.REBOCO, MO); q.cx(0, F - .3, -(D + .3) / 2, W2 * 2, 5.2, D - .3, 35); q.aguas(-W2, W2, -D, -.9, F + 4.9, 1.85, .95, '#8f6656'); q.col(0, F + 4.9, -D / 2, W2 * 1.1, 1.3, D); if (lod < 2) q.perfil([[-W2, F + 4.8], [W2, F + 4.8], [0, F + 6.7]], -D, -D + .25, { l: L.REBOCO, c: MO });
  S.push().tr(0, F, 0).sc(k); { // medidas da foto (frente de 10 m), depois tudo cresce
    q.perfil([[-5, -.3], [5, -.3], [5, 5.72], [1.9, 5.72], [0, 6.58], [-1.9, 5.72], [-5, 5.72]], -.36, 0, { l: L.REBOCO, c: MO });
    for (const g of [-1, 1]) { box(L.REBOCO, CR, g * 3.4, 5.66, -.17, 3.3, .13, .46); q.S.mt(L.REBOCO, CR); q.viga(g * 4.3, 4.66, 0, 6.42, .05, .2, .2); if (lod < 2) { for (const x of [.8, 1.35, 1.85]) box(L.REBOCO, MO, g * x, 6.5 - x * .41, -.17, .3, .22, .34, 55); for (const x of [2.75, 4.1]) box(L.REBOCO, MO, g * x, 5.79, -.17, .3, .12, .34, 55); } }
    box(L.REBOCO, MO, 0, 6.46, -.17, 1.05, .22, .4, 55); box(L.REBOCO, MO, 0, 6.68, -.17, .6, .3, .38, 55); S.mt(L.MADEIRA, '#5a2c1e'); S.box(0, 6.98, -.17, .11, .95, .11); S.box(0, 7.52, -.17, .98, .11, .11);
    box(L.REBOCO, CR, -4.72, 5.79, -.17, .42, .2, .42, 55); if (lod < 2) { S.mt(L.REBOCO, '#f6f3e8'); S.sphere(-4.72, 6.1, -.17, .15, .17, .2, 8, 6); }
    S.push().tr(-5, 0, 0); const p = pincel(S, 10, lod); if (lod < 2) {
      p.b(0, 0, 3.52, .52, CR, .06).b(6.48, 0, 3.52, .52, CR, .06); for (const x of [0, 9.42]) { p.b(x, 0, .58, 4.22, CR, .11); for (const y of [1.75, 2.95]) p.b(x - .06, y, .7, .11, CR, .17); } for (const x of [.1, 9.5]) p.b(x, 4.7, .42, .98, CR, .09);
      // cornija que os dois nichos interrompem
      p.b(-.12, 4.24, 10.24, .34, CR, .15).b(-.18, 4.56, 10.36, .13, CR, .24);
      for (const [x, n] of [[2.53, 0], [7.47, 1]]) { p.b(x - .85, 2.98, 1.7, 1.18, CR, .13).b(x - .85, 4.1, 1.7, .5, MO, .155); ogiva(p, x, 4.16, 0, .86, CR, .262).b(x - .48, 3.04, .96, 1.12, MO2, .16); ogiva(p, x, 4.16, 0, .48, MO2, .27).b(x - .5, 3.06, 1, .98, '#3a3430', .18, L.LISO, 190); q.arte(30, x, 3.55, .194, 0, .9, .88, 'ret', { sub: n ? [.5, .5, 1, 1] : [0, .5, .5, 1] }); p.b(x - .9, 2.78, 1.8, .22, CR, .2).b(x - .94, 4.08, .5, .1, CR, .19).b(x + .44, 4.08, .5, .1, CR, .19); }
      p.disco(5, 5.5, .4, CR, .03, .64).disco(5, 5.5, .33, '#f8f3e2', .036, .62);
      // portal
      for (const g of [-1, 1]) p.b(5 + g * 1.21 - .25, 0, .5, 1.94, CR, .13).b(5 + g * 1.21 - .33, 1.92, .66, .13, CR, .19); ogiva(p, 5, 2.0, .95, 1.24, CR, .12); p.b(3.78, 1.99, .32, .12, CR, .12).b(5.9, 1.99, .32, .12, CR, .12);
    } else { p.b(0, 4.24, 10, .44, CR, .15); p.b(3.6, 0, 2.8, 3, CR, .08); }
    // porta de duas folhas almofadadas
    p.b(4.05, 0, 1.9, 1.86, '#d8cca6', .05, L.MADEIRA); if (!lod) { for (const g of [0, 1]) { const x = 4.05 + g * .95; for (const [y, h] of [[.12, .42], [.68, .5], [1.32, .42]]) p.b(x + .12, y, .71, h, '#c9bb92', .075, L.MADEIRA).b(x + .2, y + .07, .55, h - .14, '#ded3b0', .09, L.MADEIRA); } p.b(4.985, 0, .03, 1.86, '#8a7c58', .06); S.mt(L.METAL, '#26221f', 0, 150, 60); S.box(5, 2.62, .12, .05, .05, .24); S.box(5, 2.24, .22, .15, .05, .15); S.box(5, 2.5, .22, .2, .05, .2); S.mt(L.LISO, '#ffdca0', K.LUZ, 1, 215); S.box(5, 2.29, .22, .12, .2, .12, 51); }
    S.pop();
    // torre: fuste com quina creme, vão do sino e telhadinho de duas águas
    const T0 = 5, T1 = 6.62, tm = (T0 + T1) / 2, tz = -.26; box(L.REBOCO, MO, tm, -.3, -.5, T1 - T0, 6.14, 1, 55); for (const x of [T0 + .2, T1 - .23]) box(L.REBOCO, MO, x, 5.84, tz, x < tm ? .4 : .46, 1.2, .52, 55); S.push().tr(T0 + .4, 0, 0); { const v = T1 - T0 - .86, a = [[0, 6.42], [v * .22, 6.55], [v * .5, 6.6], [v * .78, 6.55], [v, 6.42], [v, 7.05], [0, 7.05]]; q.perfil(a, -.52, 0, { l: L.REBOCO, c: MO }); } S.pop();
    S.push().tr(T0, 0, 0); const t = pincel(S, T1 - T0, lod); t.b(1.1, 0, .52, 5.86, CR, .1); if (lod < 2) for (const y of [1.75, 2.95]) t.b(1.05, y, .62, .11, CR, .16); t.b(-.32, 4.7, .4, 1.14, CR, .1); S.pop(); if (lod < 2) { S.mt(L.REBOCO, CR); S.box(T1, 0, -.12, .1, 5.86, .5, 55); }
    if (lod < 2) { S.mt(L.METAL, '#4f5a4a', 0, 120, 170); S.lathe(tm - .02, 5.97, tz, [[.23, 0], [.2, .06], [.15, .19], [.12, .29], [.04, .34]], 12); S.box(tm, 6.32, tz, .8, .05, .06); }
    q.perfil([[T0 + .1, 7.0], [T1 - .1, 7.0], [tm, 7.3]], -.4, -.12, { l: L.MADEIRA, c: '#5a3a30' }); for (const g of [-1, 1]) { S.mt(L.TELHA, TE); q.viga(tm + g * 1.16, 6.86, tm, 7.36, tz, .09, 1.05); S.mt(L.MADEIRA, '#5c3428'); q.viga(tm + g * 1.17, 6.78, tm, 7.3, .27, .15, .05); q.viga(tm + g * 1.17, 6.78, tm, 7.3, -.8, .15, .05); }
  } S.pop(); q.col(5.81 * k, F, -.55, 1.8, 7.4, 1.1);
  // janelas em arco nas laterais
  if (lod < 2) for (const g of [1, -1]) { S.push(); g > 0 ? S.tr(W2, F, 0).ry(PI / 2) : S.tr(-W2, F, -D).ry(-PI / 2); const p = pincel(S, D, lod); p.b(0, 0, D, .52, CR, .05); for (const x of g > 0 ? [5, 9.4, 13.8] : [3.2, 7.6, 12]) p.b(x - .72, 1.6, 1.44, 1.72, CR, .08).arc(x, 3.3, 0, .72, 0, PI, CR, .09).vid(x - .5, 1.75, 1, 1.55, '#4f5f66', .1).arc(x, 3.3, 0, .5, 0, PI, '#4f5f66', .115); S.pop(); }
  // muro de arrimo e grade
  const HM = .4, muro = (x0, x1, passo) => { S.mt(L.REBOCO, CI); q.cx((x0 + x1) / 2, -2, MX - .06, x1 - x0, 2 + F + HM, .24, 55); if (lod < 2) grade(q, x0 + .05, x1 - .05, F + HM, MX - .06, 1.06, passo); }; muro(-8.5, GX - 1.5, .17); muro(GX + 1.5, 8.5, .34);
  for (const x of [-8.4, 8.4]) { S.push().tr(x, 0, MX).ry(PI / 2); S.mt(L.REBOCO, CI); S.box((MX + D + .4) / 2, F - .1, 0, MX + D + .4, HM + .1, .22, 55); if (lod < 2) { S.mt(L.METAL, GR, 0, 130, 90); for (const y of [.12, .9]) S.box((MX + D + .4) / 2, F + HM + y, 0, MX + D + .4, .035, .035, 51); for (let i = 0; i <= 9; i++) S.box(i * 2.24 + .03, F + HM, 0, .055, 1.08, .055, 55); } S.pop(); q.col(x, F - .1, (MX - D) / 2, .22, HM + 1.1, MX + D); }
  // portão: a folha da esquerda fechada, a da direita aberta para dentro
  if (lod < 2) for (const [x, w, a] of [[GX - 1.5, 1.5, 0], [GX + 1.5, 1.5, -1.95]]) { S.push().tr(x, F + .03, MX - .06).ry(a); const d = a ? -1 : 1; S.mt(L.METAL, GR, 0, 130, 90); for (const y of [0, .52, 1.38]) S.box(d * w / 2, y, 0, w, .04, .04); for (const u of [0, w]) S.box(d * u, 0, 0, .06, 1.5, .06, 55); if (!lod) for (let i = 1; i < 9; i++) S.box(d * i * w / 9, 0, 0, .02, 1.44, .02, 51); S.pop(); } q.col(GX - .75, F, MX - .06, 1.5, 1.45, .1);
  // três degraus redondos
  [[1.75, .255], [1.36, .51], [.98, .765]].forEach(([r, h], i) => { S.mt(L.REBOCO, ['#8f9790', '#9aa19a', '#a4aaa2'][i]); S.cyl(GX, -.6, MX, r, r, .6 + h, lod ? 12 : 30, 1); q.col(GX, -.6, MX + r * .34, r * 1.72, .6 + h, r * .68).col(GX, -.6, MX + r * .46, r * 1.05, .6 + h, r * .92); });
  // mastro, tambor de cimento e o poste azul
  if (lod < 2) { S.mt(L.METAL, '#4a5054', 0, 130, 120); S.cyl(3.15, F, 1.5, .045, .03, 6.1, 6, 1); q.col(3.15, F, 1.5, .1, 3, .1); S.mt(L.REBOCO, '#9a8068'); S.cyl(-6.6, F, 1.7, .27, .26, .95, 12, 1); q.col(-6.6, F, 1.7, .5, .95, .5); }
  q.fim(); { const c = Math.cos(f.yaw), s = Math.sin(f.yaw), x = 6.15, z = 2.5; O.prop('lampiao_az', f.x + x * c + z * s, f.y + F, f.z - x * s + z * c, f.yaw + .3); if (lod < 2) O.prop('palmeira', f.x - 3.4 * c - 20.5 * s, f.y + 1.4, f.z + 3.4 * s - 20.5 * c, 2, 1.32); }
}
// casinha baixa colada na igreja: varanda com viga amarela, telhado escuro e a parede de cimento em triângulo
export function casinha(O, f) {
  const q = new Obra(O, f), S = q.S, lod = q.lod, w = 4.55, F = .42, AM = '#dca948', E1 = 2.98, box = (m, c, ...b) => { S.mt(m, c); S.box(...b); };
  S.mt(L.CONCRETO, '#b0aca2'); q.cx(0, -2, -5, w * 2, 2 + F, 10, 55); S.mt(L.REBOCO, AM); q.cx(0, F, -6.1, w * 2, 2.62, 7.8, 51);
  // telhado: uma água cai para a frente, por cima da varanda, outra para trás
  { const t = S; t.push().ry(-PI / 2); q.aguas(-10, 0, -w, w, E1, 1.55, .5, '#75594e'); t.pop(); for (const g of [-1, 1]) { S.push().tr(g * (w - .1), 0, 0).ry(PI / 2); q.perfil([[0, E1 - .05], [10, E1 - .05], [5, E1 + 1.5]], -.1, .1, { l: L.CONCRETO, c: '#a3a6a6' }); S.pop(); } q.col(0, E1, -5, w * 2, .9, 6); }
  // varanda
  box(L.REBOCO, AM, 0, 2.5, -.12, w * 2, .42, .24); for (const x of [-w + .14, -1.3, 1.7, w - .14]) { S.mt(L.REBOCO, AM); q.cx(x, F, -.14, .26, 2.1, .26, 51); } for (const x of [-w + .1, w - .1]) { S.mt(L.REBOCO, AM); q.cx(x, F, -1.2, .16, 2.4, 2, 51); }
  if (lod < 2) { S.push().tr(-w, F, -2.2); const p = pincel(S, w * 2, lod); p.porta(3.5, .92, 2.08, '#7a4a2c', '#efe6cf').jan(5.6, .95, 1.5, 1.15, { m: '#efe6cf', g: '#f1efe8', v: '#3c484e' }).jan(1.0, .95, 1.4, 1.15, { m: '#efe6cf', g: '#f1efe8', v: '#3c484e' }).b(0, 0, w * 2, .28, '#b98a3a', .03); S.pop(); }
  // mureta com vão da entrada, plantas e a parede triangular
  for (const [a, b] of [[-w, -1.45], [.05, w]]) { S.mt(L.REBOCO, AM); q.cx((a + b) / 2, F, -.14, b - a, .62, .16, 55); } S.mt(L.CONCRETO, '#aaa69c'); q.cx(-.7, -.5, .22, 1.4, .5 + F * .5, .44, 55);
  q.perfil([[-4.5, -.4], [-2.35, -.4], [-2.35, 3.05], [-2.62, 3.05]], .38, .56, { l: L.CONCRETO, c: '#a0a6aa' }); q.col(-3.2, -.4, .47, 1.7, 1.6, .18).col(-2.6, -.4, .47, .6, 3.2, .18);
  if (lod < 2) { S.mt(L.METAL, '#7a8084', 0, 120, 140); S.cyl(-1.9, 3.6, -3, .02, .02, 1.9, 5, 0); for (const y of [4.9, 5.2, 5.45]) S.box(-1.9, y, -3, .7, .02, .02); }
  q.fim(); if (lod < 2) { const c = Math.cos(f.yaw), s = Math.sin(f.yaw), P = (n, x, y, z, a, k) => O.prop(n, f.x + x * c + z * s, f.y + y, f.z - x * s + z * c, f.yaw + a, k); P('arbusto', 2.4, -.05, .75, 0, 1.05); P('arbusto', 3.7, -.05, .8, 1, 1.2); P('arbusto', 1.2, -.05, .7, 2, .8); if (!lod) { P('vaso', -.95, F, -.5, 0, 1); P('cadeira_bar', 2.6, F, -1.2, 0, 1); } }
}
// ---------------------------------------------------------------- pracinha
const LJ = '#ea6a30', AK = '#e6b237';
export const PJ = {
  // quiosque laranja de laje, com quina branca, balcão e relógio de luz
  quiosquej(q, f, O) { const S = q.S, w = f.w - .3, d = f.d - .3, H = 2.85; S.mt(L.REBOCO, LJ); q.cx(0, -.5, 0, w, .5 + H, d, 51); S.mt(L.REBOCO, '#f0792f'); q.cx(0, H, 0, w + 1.1, .34, d + 1.1); S.mt(L.REBOCO, '#f3efe6'); for (const x of [-1, 1]) for (const z of [-1, 1]) S.box(x * (w / 2 - .08), -.4, z * (d / 2 - .08), .22, H + .4, .22, 51); if (q.lod === 2) return; for (const [r, l, n] of [[0, w, 0], [PI / 2, d, 1], [PI, w, 2], [-PI / 2, d, 3]]) { S.push().ry(r).tr(-l / 2, 0, (n & 1 ? w : d) / 2); const p = pincel(S, l, q.lod); if (n === 1) p.esc(1, 1.05, l - 2, 1.2, '#2a2622').b(.9, .95, l - 1.8, .1, '#b9b6ae', .34, L.CONCRETO); else if (n === 0) p.b(l - 1.1, 1.25, .34, .46, '#9aa09e', .14, L.METAL, 140, 60); else if (n === 2) p.porta(1.6, .9, 2.05, '#6f7a7c', '#f3efe6'); else p.rolo(1.1, l - 2.2, 2, '#c4c6c2'); S.pop(); } void O; },
  // mesa comprida: três pés de tijolo amarelo e uma pedra lisa em cima
  mesaj(q) { const S = q.S; for (const x of [-1.32, 0, 1.32]) { S.mt(L.REBOCO, '#e9bb3c'); q.cx(x, -.3, 0, .24, 1.02, .82, 51); if (!q.lod) { S.mt(L.REBOCO, '#c9992a'); for (let i = 0; i < 4; i++) for (const g of [-1, 1]) S.box(x, .12 + i * .16, g * .412, .24, .012, .006, 48); for (let i = 0; i < 4; i++) for (const g of [-1, 1]) S.box(x + g * .121, .12 + i * .16, 0, .006, .012, .82, 3); } } S.mt(L.MARMORE, '#9aa196', 0, 120); q.cx(0, .72, 0, 3.05, .06, 1); },
  // banco de concreto com encosto
  bancoj(q) { const S = q.S; S.mt(L.CONCRETO, '#d3cfc2'); q.cx(0, .4, 0, 1.6, .09, .46); S.push().tr(0, .52, -.24).rx(-.2); S.box(0, 0, 0, 1.6, .42, .07); S.pop(); for (const x of [-.55, .55]) q.cx(x, -.2, 0, .16, .62, .42, 55); q.col(0, .5, -.28, 1.6, .5, .1); },
  // rampa amarela com corrimão, encostada no prédio branco
  rampaj(q, f) { const S = q.S, w = f.w, d = f.d; S.mt(L.REBOCO, '#e8cf62'); const n = 7; for (let i = 0; i < n; i++) q.cx(lerp(-w / 2, w / 2 - 1.6, (i + .5) / n), -.5, 0, (w - 1.6) / n + .01, .5 + .5 * (i + 1) / n, d, 55); q.cx(w / 2 - .8, -.5, 0, 1.6, 1, d, 55); if (q.lod === 2) return; S.mt(L.METAL, '#d9b64a', 0, 130, 60); const y = x => .5 * Math.min(1, (x + w / 2) / (w - 1.6)), z = d / 2 - .06; for (let i = 0; i <= 5; i++) { const x = lerp(-w / 2 + .05, w / 2 - .05, i / 5); S.cyl(x, y(x), z, .025, .025, .95, 6, 0); } for (const h of [.5, .95]) { S.rod([-w / 2 + .05, y(-w / 2) + h, z], [w / 2 - 1.6, .5 + h, z], .025, 6); S.rod([w / 2 - 1.6, .5 + h, z], [w / 2 - .05, .5 + h, z], .025, 6); } q.col(0, .4, z, w, 1, .08); },
};
void TAU;
