// O povo da cidade: nasce e some em volta do jogador, reage a tiro, batida, mira e briga.
import { clamp, hyp, hash01 } from '../util.js';
import { edgeAt, W, inCity, zoneAt } from '../worlddef.js';
import { G, ev, on } from './g.js';
import { Human, SET } from './human.js';
import { Trilha, aPe, Civil, Soldado, fala, mulher } from './mente.js';
import { viasPerto } from './transito.js';
const R = Math.random, pick = a => a[R() * a.length | 0];
// quem aparece em cada bairro
const RUA = ['male-adult-01', 'female-adult-01', 'male-adult-06', 'female-adult-05', 'male-adult-10', 'female-adult-08', 'male-adult-13', 'female-adult-12', 'female-adult-03', 'female-adult-07', 'female-adult-09', 'female-adult-14', 'female-adult-17', 'male-adult-04', 'male-adult-07', 'male-adult-08', 'male-adult-09', 'male-adult-11', 'male-adult-12', 'male-adult-14', 'male-adult-16', 'male-adult-18', 'male-adult-20'];
const TRAB = ['business-male-02', 'business-female-01', 'business-female-04', 'business-male-03', 'business-male-07'], OBRA = ['construction-male-03', 'construction-male-07', 'delivery-male-01', 'gardener-male-01', 'wood-male-01'], PRAIA = ['sports-male-01', 'sports-female-02', 'female-party-02', 'sports-male-02', 'sports-male-04'];
export const elencoDe = z => /Santo Ant|Boa Vista|Recife|Marco|Cais|São José|Derby/.test(z) ? [...RUA, ...TRAB, ...TRAB, ...TRAB, 'delivery-male-01', 'chef-female-01'] : /Boa Viagem|Praia|Pina|Noronha|Olinda|Escult/.test(z) ? [...RUA, ...PRAIA, ...PRAIA, ...PRAIA, 'chef-female-01'] : /Imbiribeira|Suape/.test(z) ? [...RUA, ...OBRA, ...OBRA, ...OBRA, ...OBRA] : [...RUA, ...OBRA, ...PRAIA.slice(1)];
const JEITO = { 'business-male-07': 'g', 'business-male-02': 'a', 'business-male-03': 'a' };
export class Povo {
  constructor() {
    G.povo = this; this.alvo = 16; this.cd = 0; this.L = []; this.cen = []; this.dens = 1; const perto = (p, r, f) => { for (const h of G.gente) if (h.ia && !h.v2 && h.hp > 0) { const d = hyp(h.p[0] - p[0], h.p[1] - p[1], h.p[2] - p[2]); if (d < r) f(h, d); } };
    on('tiro', (h, d, q) => perto(q, d.pj ? 40 : 58, (o, l) => o !== h && o.ia.medo(h.p, l < 25 ? 1.2 : .8, h))); on('explode', (p, o) => perto(p, 90, (h, l) => h.ia.medo(p, l < 40 ? 2 : 1, o.de))); on('estouro', p => perto(p, 35, h => h.ia.medo(p, 1)));
    on('dano', (h, d, s) => { if (h.ia && h.hp > 0) h.ia.apanhou(s || {}); if (s && s.de && s.t !== 'queda') perto(h.p, 16, o => o !== h && o !== s.de && o.ia.medo(s.de.p, .9, s.de)); }); on('morte', h => { this.morreu(h); perto(h.p, 24, o => o !== h && o.ia.medo(h.p, 1)); });
    on('atropelou', (v, h) => { perto(h.p, 20, o => o !== h && o.ia.medo(v.p, .8)); }); on('esbarra', (h, q) => { if (h.ia && !(h.esT > G.t)) { h.esT = G.t + 1.5; h.ia.esbarrou(q); } }); on('esbarrao', (v, h) => { if (h.ia && !(h.esT > G.t)) { h.esT = G.t + 2; fala(h, 'quase'); if (h.ia.foge) h.ia.foge(v.p); } });
    on('roubado', (o, h, v) => { this.adota(o); if (o.ia && o.ia.roubado) o.ia.roubado(v, h); }); on('logica', dt => this.passo(dt)); on('buzina', (v, k) => { if (k) for (const h of G.gente) if (h.ia && h.ia.e === 'anda' && hyp(h.p[0] - v.p[0], h.p[2] - v.p[2]) < 6) fala(h, 'quase', .25); });
  }
  // motorista que caiu na rua vira pedestre
  adota(h) { if (h.player || h.ia) return; h.mot = 0; h.ped = 1; if (!h.set) h.set = SET.m; new Civil(h, null, {}); this.L.push(h); }
  gente(id, x, z, yaw, o = {}) { if (!G.people.av[id]) return null; const y = o.y ?? G.world.ground(x, z, o.y0); const h = new Human(id, x, y, z, yaw, { ...(JEITO[id] ? { set: JEITO[id] } : {}), ...o.h }); if (/adult/.test(id) && o.tint !== 0) h.tint = [(R() - .5) * 2.4, (R() - .5) * .35]; h.sc = o.sc || .965 + R() * .07; h.rig.sc = h.sc; G.gente.push(h); return h; }
  tira(h) { const i = G.gente.indexOf(h); if (i >= 0) G.gente.splice(i, 1); const k = this.L.indexOf(h); if (k >= 0) this.L.splice(k, 1); h.livre(); }
  morreu(h) { if (h.player || h.semGrana) return; const v = h.grana ?? (R() < .75 ? 10 + (R() ** 2 * 140 | 0) : 0); h.grana = 0; if (v) setTimeout(() => !h.fora && ev('dinheiro', h.p, v), 900); }
  nasce(perto) {
    const P = G.player.p, C = G.cam.p, V = viasPerto(P[0], P[2], perto ? 70 : 85); if (!V.length) return false; for (let g = 0; g < 10; g++) { const [e, s, x, z] = pick(V), d = hyp(x - P[0], z - P[2]); if (!aPe(e) || s < e.ca + 3 || s > e.len - e.cb - 3) continue; if (d < (perto ? 6 : 30)) continue; const T = new Trilha(e, R() < .5 ? 1 : -1, s + (R() - .5) * 14, R() < .5 ? 1 : -1, .4 + R() * .45), q = T.ponto(T.s); if (!perto && hyp(q[0] - C[0], q[1] - C[2]) < 62 && G.cam.vis(q[0], 6, q[1], 1.5)) continue; if (G.gente.some(h => hyp(h.p[0] - q[0], h.p[2] - q[1]) < 1.6)) continue; let ok = 1; G.phys.eachProp(q[0], q[1], .8, () => { ok = 0; }); if (!ok) continue;
      const lay = G.people.lay.filter(a => a && a.layer >= 0).map(a => a.id), z0 = zoneAt(x, z, G.world), L = elencoDe(z0).filter(id => G.people.av[id]); let id = pick(L); if (lay.length >= G.people.L - 3) { const M = L.filter(k => lay.includes(k)); if (M.length > 4 && R() < .8) id = pick(M); } G.people.want(id);
      if (R() < .13 && !perto) { return this.papo(q, L); } const h = this.gente(id, q[0], q[1], Math.atan2(q[2], q[3])); if (!h) return false; if (!JEITO[id]) { const m = mulher(h), r = R(); if (m) h.set = r < .16 ? SET.d : SET.f; else h.set = r < .12 ? SET.b : r < .22 ? SET.r : r < .4 ? SET.a : r < .52 ? SET.c : r < .535 && (G.hora > 20 || G.hora < 4) ? SET.x : r < .56 ? SET.h : SET.m; h.ip = h.set.par[0]; } const r = R(), ob = r < .10 ? 'zap' : r < .17 ? 'fone' : r < .25 ? 'copo' : r < .36 ? 'sacola' : r < .5 && TRAB.includes(id) ? 'maleta' : null; h.ped = 1; new Civil(h, T, { obj: ob }); this.L.push(h); return true; } return false; }
  papo(q, L) { const a = R() * 6.28, r = .52, o = []; const ids = [pick(L), pick(L)]; for (const i of [0, 1]) { const x = q[0] + Math.cos(a) * r * (i ? -1 : 1), z = q[1] + Math.sin(a) * r * (i ? -1 : 1); G.people.want(ids[i]); const h = this.gente(ids[i], x, z, Math.atan2(q[0] - x, q[1] - z)); if (!h) return false; h.ped = 1; o.push(h); this.L.push(h); } o.forEach((h, i) => { new Civil(h, null, { e: 'cena', papo: o[1 - i], clip: mulher(h) ? pick(['parf', 'parf2', 'cintura']) : pick(['par', 'par2', 'bracos', 'maosbolso']), yaw: h.yaw }); }); return true; }
  passo(dt) {
    const P = G.player.p, fora = G.dentro ? .5 : 1; this.cd -= dt; const noite = G.hora < 5.5 || G.hora > 22.5 ? .35 : G.hora > 20 || G.hora < 7 ? .7 : 1, n = Math.round(this.alvo * this.dens * noite * fora * (G.chuva > .4 ? .55 : 1) * (G.player.v && Math.abs(G.player.v.vel) > 16 ? .7 : 1)); let c = 0; for (const h of this.L) if (h.hp > 0) c++; if (this.boot === undefined) this.boot = n; if (this.cd <= 0 && c < n && !this.para) { this.cd = this.boot > 0 ? 0 : c < n * .5 ? .15 : .5; const k = this.boot > 0 ? 4 : 1; for (let i = 0; i < k; i++) this.nasce(this.boot > 0); if (this.boot > 0) this.boot -= k; }
    for (const h of G.gente.slice()) { if (h.player) continue; const d = hyp(h.p[0] - P[0], h.p[2] - P[2]); if (h.ia && h.ia.passo) h.ia.passo(h, dt); else if (!h.v2) { if (h.mot) this.adota(h); } if (h.hp <= 0 && !h.fica) { h.mtT = (h.mtT || 0) + dt; if (h.mtT > 32 || (h.mtT > 6 && d > 45 && !h.vis)) h.fade = Math.max(0, h.fade - dt * .8); if (h.fade <= 0) { this.tira(h); continue; } } if (h.ped && !h.v2 && !h.fica && (d > 118 || d > 78 && !h.vis)) this.tira(h); }
    if (this.cen.length) for (const c of this.cen) c(dt); }
  // some com todo mundo comum (troca de lugar, missão)
  limpa(r = 1e9) { const P = G.player.p; for (const h of this.L.slice()) if (hyp(h.p[0] - P[0], h.p[2] - P[2]) < r) this.tira(h); this.boot = undefined; }
}
export { Soldado, Civil, RUA };
