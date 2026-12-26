// Chão da cidade: água, pistas, quadras com calçada e miolo (praça, grama, terreno), tudo encaixado sem sobra.
import { le, polis, pos, toP, toR, bool, exs, UN, DF, IN, off, linha, areaP, limpa, caixaP, CL, MI, RO, OB, OR, dpA, pedaco, naLinha, inR, hypot, min, max, S, Grade, clamp, abs, floor, compr } from './base.mjs';
export function agua(a, P) { return bool(UN, le('water', a).filter(w => w.subtype !== 'human_made' && w.subtype !== 'pond' && !(w.names && /piscina/i.test(w.names.primary || ''))).flatMap(w => polis(w.geometry).flatMap(p => { const o = pos(p[0].map(P)); if (areaP([o]) < 260) return []; return [o, ...p.slice(1).map(h => pos(h.map(P)).reverse())]; }))); }
// arredonda as esquinas: tenta o maior raio que não come a quadra
export function arredonda(ex, raios = [5.5, 4, 2.5, 1.4, .7]) { const A = areaP(ex); for (const r of raios) { const d = off(ex, -r, MI, 3); if (!d.length) continue; const o = off(d, r, RO), k = areaP(o); if (k > A * .93 - 6 || r === raios[raios.length - 1]) return o; } return []; }
export function quadras(o) { // {agua, mascara, edges (com h), predios (anéis), ped (edges)}
  const { W, mask, edges, B } = o, V = edges.filter(e => !e.ped); let terra = bool(DF, [pos(mask)], W); terra = off(off(terra, -.6), .6); terra = terra.filter(p => CL.Clipper.Area(p) < 0 || CL.Clipper.Area(p) / S / S > 350);
  // tabuleiro das pontes: trechos por cima da água viram "terra" também, com calçada
  const WR = W.map(p => ({ r: toR(p), b: caixaP(p) })), mol = (x, y) => { let k = false; for (const q of WR) if (x > q.b[0] && x < q.b[2] && y > q.b[1] && y < q.b[3] && inR(x, y, q.r)) k = !k; return k; }; const pontes = [];
  for (const e of edges) { let a = -1; const L = e.len; for (let s = 0; s <= L + .5; s += 1) { const [x, y] = naLinha(e.pts, min(s, L)), m = s <= L && mol(x, y); if (m && a < 0) a = s; if (!m && a >= 0) { if (s - a > 5) pontes.push({ e, a: max(0, a - 1), b: min(L, s + 1) }); a = -1; } } }
  const deck = bool(UN, pontes.flatMap(q => linha([pedaco(q.e.pts, max(0, q.a - 5), min(q.e.len, q.b + 5))], q.e.h + (q.e.ped ? .3 : 1.9), OB))); const piso = off(off(bool(UN, terra, deck), 1.2), -1.2);
  const pista = bool(UN, V.flatMap(e => linha([e.pts], e.h, OR))), nucleo = bool(UN, V.flatMap(e => linha([e.pts], e.h * .72, OR))); let Q = []; for (const ex of exs(piso, DF, pista)) { if (areaP(ex) < 5) continue; Q.push(...arredonda(ex)); }
  // toda casa tem pelo menos um metro de calçada, sem invadir o meio da rua
  const casa = bool(DF, bool(IN, off(B, 1.05, MI, 1.6), piso), nucleo); Q = bool(UN, Q, casa); Q = off(off(Q, .35), -.35); Q = off(off(Q, -.45), .45); Q = bool(IN, Q, piso);
  Q = exs(Q).map(ex => ex.map(p => { const r = dpA(toR(p), .07); return r.length > 2 ? toP(r) : null; }).filter(Boolean)).filter(ex => ex.length && areaP(ex) > 5); const rua = bool(DF, piso, Q.flat());
  return { terra, piso, deck, pontes, Q, rua, pista };
}
// miolo e materiais. devolve {mat: paths}
export function miolo(o) { const { Q, B, a, P, ped, faixa = 2.4 } = o; const use = { grama: [], praca: [], quadra: [], asfalto: [], areia: [], terra: [], mangue: [] };
  const cl = (s, c) => s === 'park' || s === 'horticulture' || c === 'grass' || c === 'garden' || c === 'village_green' || c === 'cemetery' || c === 'golf_course' ? 'grama' : s === 'pedestrian' ? 'praca' : c === 'pitch' || c === 'track' ? 'quadra' : c === 'construction' || c === 'brownfield' || c === 'greenfield' ? 'terra' : null;
  for (const u of le('land_use', a)) { const k = cl(u.subtype, u.class); if (k) for (const p of polis(u.geometry)) use[k].push(pos(p[0].map(P)), ...p.slice(1).map(h => pos(h.map(P)).reverse())); }
  for (const u of le('land', a)) { const k = u.subtype === 'forest' || u.subtype === 'shrub' ? 'grama' : u.subtype === 'sand' ? 'areia' : u.subtype === 'wetland' ? 'mangue' : null; if (k) for (const p of polis(u.geometry)) use[k].push(pos(p[0].map(P))); }
  for (const u of le('infrastructure', a)) if (u.class === 'parking') for (const p of polis(u.geometry)) use.asfalto.push(pos(p[0].map(P)));
  const q = Q.flat(), ped2 = bool(IN, bool(UN, ped.flatMap(e => linha([e.pts], e.h, OR))), q), dentro = off(q, -faixa), BB = off(B, .06), out = {}; let resto = bool(DF, dentro, bool(UN, use.praca, ped2)); out.praca = bool(UN, bool(IN, use.praca, off(q, -.25)), ped2); for (const k of ['quadra', 'asfalto', 'grama', 'areia', 'mangue', 'terra']) { out[k] = bool(IN, resto, use[k]); out[k] = off(off(out[k], -.3), .3); resto = bool(DF, resto, out[k]); }
  out.lote = resto; out.livre = bool(DF, resto, BB); return out; }
