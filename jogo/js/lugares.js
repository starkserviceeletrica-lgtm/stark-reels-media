// Lugares de verdade feitos à mão, por pedaço do mapa: a Matriz de Santo Antão, o Colégio N. S. da Graça e as peças das praças.
import { W } from './worlddef.js';
import { inPoly } from './util.js';
import { LUG, prepara, paraFora, paraDentro, naLugar, naCampus } from './obra.js';
import { matriz, MZ, portas } from './matriz.js';
import { pracas } from './praca.js';
import { igrejinha, casinha } from './jussaral.js';
import { colegio } from './colegio.js';
import { maues } from './vitoria2.js';
import { saoVicente } from './saovicente.js';
import { saoJoao, arenaJB } from './pirituba.js';
import { rosario, estacao, PLC } from './centro.js';
import { CAP } from './capela.js';
export { CAP, LUG, prepara, paraFora, paraDentro, naLugar, naCampus, MZ, portas };
export const COL = { fn: colegio }, MEIO = { matriz: -12, colegio: -38, sjose: -8, casinha: -5, svicente: -9, maues: -4, sjoao: -11, arenajb: -15, rosario: -12, estacao: -4 }, FAZ = { matriz, sjose: igrejinha, casinha, svicente: saoVicente, maues, sjoao: saoJoao, arenajb: arenaJB, rosario, estacao }; // onde fica o miolo de cada um (metros para trás da frente)
// pasto aberto entre a piscina da Arena JB e o morro, como na foto
export const noVale = (x, z) => { const f = LUG.arenajb; if (!f || Math.abs(x - f.x) > 420 || Math.abs(z - f.z) > 420) return false; const [a, b] = paraDentro(f, x, z); return b < -12 && b > -330 && a > -70 + b * .9 && a < 60 - b * .8; };
// ilha da igreja de São Vicente: 1 = calçamento cinza da pracinha, 2 = guia pintada de amarelo (esquina e lado da R. Antônio Bernardo)
// 3 = pracinha de Pirituba: bloquete cinza e guia caiada com pedaços azuis
// 4 = praça Leão Coroado: piso claro
export const naLeao = (x, z) => { const f = LUG.estacao; if (!f || Math.abs(x - f.x) > 80 || Math.abs(z - f.z) > 80) return false; const [a, b] = paraDentro(f, x, z); return inPoly(a, b, PLC); };
export function naSV(x, z) { const m = LUG.matriz; if (m && Math.abs(x - m.x) < 40 && Math.abs(z - m.z) < 40) { const [a, b] = paraDentro(m, x, z); if (a > -14 && a < 16.5 && b > -8 && b < 17.6) return 2; } const r = LUG.rosario; if (r && Math.abs(x - r.x) < 20 && Math.abs(z - r.z) < 20) { const [a, b] = paraDentro(r, x, z); if (a > -14 && a < 12 && b > -6 && b < 9) return 2; } if (naLeao(x, z)) return 4; const g = LUG.sjoao; if (g && Math.abs(x - g.x) < 70 && Math.abs(z - g.z) < 70) { const [a, b] = paraDentro(g, x, z); return b > 8 && b < 63 && a > -13.5 && a < 2.4 ? 3 : 0; } const f = LUG.svicente; if (!f || Math.abs(x - f.x) > 42 || Math.abs(z - f.z) > 42) return 0; const [a, b] = paraDentro(f, x, z); return b > -26 && b < 34 && a > -20 && a < 18 ? (a > 6.5 && b > -20 ? 2 : 1) : 0; }
export const naFrente = (x, z) => { for (const [k, l, d] of [['matriz', 14, 25], ['sjose', 16, 24], ['svicente', 12, 27], ['sjoao', 10, 40], ['maues', 28, 16], ['rosario', 11, 10], ['estacao', 24, 30]]) { const f = LUG[k]; if (!f || Math.abs(x - f.x) > 60 || Math.abs(z - f.z) > 60) continue; const [a, b] = paraDentro(f, x, z); if (Math.abs(a) < l && b > 0 && b < d) return true; } const f = LUG.colegio; if (!f) return false; const [a, b] = paraDentro(f, x, z); return Math.abs(a) < 30 && b > 0 && b < 25; }; // nada de árvore tapando a igrejinha nem a frente do colégio
export function lugares(O, cx, cz) {
  for (const k in LUG) { const f = LUG[k], m = paraFora(f, 0, MEIO[k]); if (Math.floor((m[0] + W.HALF) / W.CH) !== cx || Math.floor((m[1] + W.HALF) / W.CH) !== cz) continue; if (k === 'colegio') COL.fn(O, f); else if (FAZ[k]) FAZ[k](O, f); }
  pracas(O, cx, cz);
}
