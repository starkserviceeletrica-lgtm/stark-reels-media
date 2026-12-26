// Regras: morrer, ser preso, dinheiro no chão, ganhar e gastar, guardar o jogo.
import { G, ev, on, fmt$ } from './g.js';
import { buildings, toWorld, W, MAPA } from '../worlddef.js';
import { hyp } from '../util.js';
import { calcada } from './transito.js';
const R = Math.random;
// onde se volta quando morre ou é preso, nas cidades reais (na calçada mais próxima)
const VOLTA = { morreu: [[-3627, 550], [-693, 540], [-4906, -4138]], preso: [[-2904, -318], [-693, 540], [-4830, -3950]] }, LIM = W.HALF - 40;
const perto = (use, p) => { let b = null, bd = 1e9; for (const q of buildings) if (q && (q.use === use || q.guse === use || (q.name || '').toLowerCase().includes(use))) { const d = hyp(q.x - p[0], q.z - p[2]); if (d < bd) { bd = d; b = q; } } return b; };
export const porta = b => { const [x, z] = toWorld(b, b.doorX || 0, b.d / 2 + 5); return [x, z, b.yaw]; };
export class Regras {
  constructor() {
    G.regras = this; this.fim = null; this.grana = []; this.est = { mortes: 0, prisoes: 0, abates: 0, carros: 0, ganho: 0, tempo: 0 }; this.sT = 0;
    on('morte', (h, s) => { if (h.player) this.acaba('morreu', s); else if (s && s.de && s.de.player) this.est.abates++; }); on('preso', () => this.acaba('preso')); on('dinheiro', (p, v) => { if (v > 0) this.poe(p, v); }); on('roubado', (o, h) => { if (h.player) this.est.carros++; }); on('logica', dt => this.passo(dt)); }
  poe(p, v) { if (this.grana.length > 24) this.grana.shift(); const f = G.phys.floor(p[0], p[1] + .5, p[2], 1.2, 6), y = f ? f.p[1] : p[1]; this.grana.push({ p: [p[0] + (R() - .5) * .7, y, p[2] + (R() - .5) * .7], v: Math.round(v), t: 90, a: R() * 6 }); }
  ganha(v, por) { const P = G.player; P.grana = Math.max(0, Math.round(P.grana + v)); if (v > 0) this.est.ganho += v; ev('grana', v, por); }
  gasta(v) { const P = G.player; if (P.grana < v) return false; P.grana -= Math.round(v); ev('grana', -v); return true; }
  acaba(k) { if (this.fim) return; this.fim = { k, t: 0, f: 0 }; this.est[k === 'preso' ? 'prisoes' : 'mortes']++; if (k === 'preso') { const h = G.player.h; h.preso = 1; h.play && h.play('encolhe', { hold: 1, in: .3 }); } G.ts = k === 'preso' ? .6 : .32; ev('acabou', k); }
  volta() {
    const k = this.fim.k, P = G.player, h = P.h; ev('limpaTudo'); if (P.v) { const v = P.v; v.tira(0); } const b = perto(k === 'preso' ? 'delegacia' : 'hospital', P.p), o = b && porta(b); let bd = o ? hyp(o[0] - P.p[0], o[1] - P.p[2]) : 1e9, q = o; for (const [a, c] of VOLTA[k] || []) { const d = hyp(a - P.p[0], c - P.p[2]); if (d < bd) { const w = calcada(a, c); if (w) { bd = d; q = w; } } } const [x, z, yaw] = q; h.preso = 0; h.hp = h.max; h.blood = 0; h.fogo = 0; h.act = h.up = null; h.aim = 0; P.folego = 1; const y = G.world.ground(x, z); P.tele(x, y + .05, z, yaw); G.policia && G.policia.zera(); for (const u of G.policia ? G.policia.un.slice() : []) G.policia.tira(u); G.ts = 1; const A = G.armas; if (k === 'preso') { for (const id in A.mun) A.mun[id] = Math.floor(A.mun[id] / 2); const m = Math.min(P.grana, 200 + P.grana * .04 | 0); if (m) this.ganha(-m, 'Fiança'); } else { const m = Math.min(P.grana, 150 + P.grana * .06 | 0, 5000); if (m) this.ganha(-m, 'Conta do hospital'); } A.usa('punhos'); this.fim.f = 1; G.stream.update(x, z, true); ev('voltou', k); }
  // fim do mapa: a pé não passa; de carro, barco ou avião dá meia-volta
  borda() { const P = G.player, p = P.p, v = P.v, m = Math.max(Math.abs(p[0]), Math.abs(p[2])); if (m < LIM) return; if (!v) { p[0] = Math.max(-LIM, Math.min(LIM, p[0])); p[2] = Math.max(-LIM, Math.min(LIM, p[2])); } else if (v.rb && v.din) { const q = v.q, l = v.v, k = LIM - 14, x = Math.max(-k, Math.min(k, p[0])), z = Math.max(-k, Math.min(k, p[2])), y = v.p[1] + Math.max(0, G.world.ground(x, z) - G.world.ground(v.p[0], v.p[2])) + .15; v.rb.setTranslation({ x, y, z }, true); v.rb.setRotation({ x: q[2], y: q[3], z: -q[0], w: -q[1] }, true); v.rb.setLinvel({ x: -l[0], y: l[1], z: -l[2] }, true); v.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); v.lvP = null; v.le(); G.cam.yaw += Math.PI; } if (!(this.bT > G.t)) { this.bT = G.t + 6; G.hud && G.hud.dica('Aqui acaba o mapa. Dê a volta.', 4); } }
  passo(dt) {
    this.borda();
    const P = G.player, p = P.p, r = dt / (G.ts || 1); this.est.tempo += r; for (let i = this.grana.length; i--;) { const g = this.grana[i]; g.t -= dt; g.a += dt * 2; if (g.t <= 0) this.grana.splice(i, 1); else if (!P.v && P.h.hp > 0 && Math.abs(g.p[1] - p[1]) < 1.5 && hyp(g.p[0] - p[0], g.p[2] - p[2]) < 1.1) { this.grana.splice(i, 1); this.ganha(g.v, 'achou'); } }
    const F = this.fim; if (F) { F.t += r; if (F.f === 0 && F.t > 4.2) this.volta(); if (F.f === 1 && F.t > 5) { let ok = G.phys.tem(p[0], p[2]); if (ok || F.t > 14) { this.fim = null; ev('recomecou'); } } }
    if ((this.sT += r) > 12 && !F) { this.sT = 0; this.salva(); } }
  salva() { if (G.semSalvar || !G.player || G.player.h.hp <= 0 || (G.missao && G.missao.on)) return; const P = G.player, A = G.armas; const p = P.v && P.v.voa ? null : P.p; if (p) this.up = [p[0], p[2], P.h.yaw]; const d = { v: 2, mapa: MAPA, p: this.up, grana: P.grana, hp: Math.max(30, P.h.hp), col: P.h.col || 0, hora: G.hora, dia: G.dia, tem: Object.keys(A.tem), mun: A.mun, pt: A.pt, arma: A.id, est: this.est, nome: P.h.id, x: {} }; ev('salvando', d.x); try { localStorage.setItem('mare.jogo', JSON.stringify(d)); this.sv = 1; } catch { } G.salvo = d; }
  static le() { try { const d = JSON.parse(localStorage.getItem('mare.jogo') || 'null'); if (d && d.mapa !== MAPA) d.p = null; return d && d.v === 2 ? d : null; } catch { return null; } }
  abre(d) { const P = G.player, A = G.armas; P.grana = d.grana; P.h.hp = Math.min(P.h.max, d.hp); P.h.col = d.col; G.hora = d.hora; G.dia = d.dia; for (const k of d.tem) A.tem[k] = 1; Object.assign(A.mun, d.mun); Object.assign(A.pt, d.pt); Object.assign(this.est, d.est); if (d.arma && d.arma !== 'punhos') A.usa(d.arma); ev('abrindo', d.x || {}); }
}
void fmt$; void W;
