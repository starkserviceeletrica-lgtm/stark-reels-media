// Estátuas esculpidas fora do jogo (tools/esculturas): abre a malha guardada e põe no pedaço do mapa, com o fundo dos sulcos mais escuro.
import * as E from './esculturas.js';
const AB = {}, abre = (k, n) => AB[k + n] || (AB[k + n] = (() => { const [lo, L, nv, ni, s] = E[k][n], b = Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer; return { lo, L, nv, ni, P: new Uint16Array(b, 0, nv * 3), N: new Int8Array(b, nv * 6, nv * 4), I: new Uint16Array(b, nv * 10, ni) }; })());
export function estatua(S, k, lod, cor, fundo) {
  const { lo, L, nv, ni, P, N, I } = abre(k, Math.min(lod, E[k].length - 1)), h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = h(cor), B = h(fundo); S.grow(nv, ni); const b = S.n;
  for (let i = 0; i < nv; i++) { const a = N[i * 4 + 3] / 127, t = Math.min(1, a * 1.15), x = lo[0] + P[i * 3] * L[0], y = lo[1] + P[i * 3 + 1] * L[1], z = lo[2] + P[i * 3 + 2] * L[2]; S.v(x, y, z, N[i * 4], N[i * 4 + 1], N[i * 4 + 2], x, y, Math.round(90 + 165 * a), [0, 1, 2].map(j => Math.round(B[j] + (A[j] - B[j]) * t))); }
  for (let i = 0; i < ni; i += 3) S.tri(b + I[i], b + I[i + 1], b + I[i + 2]);
}
