// Lugares de verdade feitos à mão, por pedaço do mapa: a Matriz de Santo Antão, o Colégio N. S. da Graça e as peças das praças.
import { W } from './worlddef.js';
import { LUG, prepara, paraFora, paraDentro, naLugar } from './obra.js';
import { matriz, MZ, portas } from './matriz.js';
import { pracas } from './praca.js';
export { LUG, prepara, paraFora, paraDentro, naLugar, MZ, portas };
export const COL = { fn: null };
export function lugares(O, cx, cz) {
  for (const k in LUG) { const f = LUG[k], m = paraFora(f, 0, k === 'matriz' ? -14 : -38); if (Math.floor((m[0] + W.HALF) / W.CH) !== cx || Math.floor((m[1] + W.HALF) / W.CH) !== cz) continue; if (k === 'matriz') matriz(O, f); else if (k === 'colegio' && COL.fn) COL.fn(O, f); }
  pracas(O, cx, cz);
}
