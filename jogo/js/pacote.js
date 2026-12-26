// Guarda listas de números inteiros bem apertadas: a cidade inteira vai num bloco só e cada pedaço é aberto quando precisa.
// Cada valor começa com um número de 7 em 7 bits: par = inteiro (com sinal intercalado), resto 1 = lista com n itens, 3 = vazio
const poe = (n, o) => { while (n > 127) { o.push(n % 128 + 128); n = Math.floor(n / 128); } o.push(n); };
export function empacota(v, o = []) { if (v === null || v === undefined) o.push(3); else if (Array.isArray(v)) { poe(v.length * 4 + 1, o); for (const q of v) empacota(q, o); } else poe((v >= 0 ? v * 2 : -v * 2 - 1) * 2, o); return o; }
let B = null, p = 0;
function le() { let n = 0, k = 1, c; do { c = B[p++]; n += (c & 127) * k; k *= 128; } while (c > 127); const r = n % 4; if (r === 3) return null; if (r === 1) { const t = (n - 1) / 4, a = new Array(t); for (let i = 0; i < t; i++) a[i] = le(); return a; } n /= 2; return n & 1 ? -(n + 1) / 2 : n / 2; }
export const abre = (u8, em) => { B = u8; p = em; const v = le(); B = null; return v; };
// matérias do chão, na ordem em que vão no bloco
export const CHAOS = ['asf', 'par', 'ter', 'cal', 'ond', 'pra', 'est', 'gra', 'qua', 'bar', 'lot'];
