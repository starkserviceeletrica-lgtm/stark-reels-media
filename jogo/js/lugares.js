// Lugares de verdade feitos à mão, por pedaço do mapa: a Matriz de Santo Antão, o Colégio N. S. da Graça e as peças das praças.
import { W } from './worlddef.js';
import { LUG, prepara, paraFora, paraDentro, naLugar } from './obra.js';
import { matriz, MZ, portas } from './matriz.js';
import { pracas } from './praca.js';
import { igrejinha, casinha } from './jussaral.js';
export { LUG, prepara, paraFora, paraDentro, naLugar, MZ, portas };
export const COL = { fn: null }, MEIO = { matriz: -14, colegio: -38, sjose: -8, casinha: -5 }; // onde fica o miolo de cada um (metros para trás da frente)
export const naFrente = (x, z) => { const f = LUG.sjose; if (!f) return false; const [a, b] = paraDentro(f, x, z); return Math.abs(a) < 16 && b > 0 && b < 24; }; // nada de árvore nem poste tapando a igrejinha
export function lugares(O, cx, cz) {
  for (const k in LUG) { const f = LUG[k], m = paraFora(f, 0, MEIO[k]); if (Math.floor((m[0] + W.HALF) / W.CH) !== cx || Math.floor((m[1] + W.HALF) / W.CH) !== cz) continue; if (k === 'matriz') matriz(O, f); else if (k === 'colegio' && COL.fn) COL.fn(O, f); else if (k === 'sjose') igrejinha(O, f); else if (k === 'casinha') casinha(O, f); }
  pracas(O, cx, cz);
}
