// Lugares de verdade por dentro: luz de cada sala, relógio e sino, vela, bancos, fiéis, água das fontes. Igreja e escola são lugar de paz: arma fica guardada.
import * as THREE from '../../lib/three.min.js';
import { G, ev, on } from './g.js';
import { clamp, lerp, damp, hyp } from '../util.js';
import { MB, L } from '../mesh.js';
import { LUG, MZ, COL, prepara, paraFora, paraDentro } from '../lugares.js';
import { PECAS, prepara as preparaP } from '../praca.js';
import { F } from '../gfx/fx.js';
import { Civil } from './mente.js';
const R = Math.random, r2 = v => (R() - .5) * 2 * v;
export class Lugares {
  constructor() {
    G.lug = this; prepara(G.world); if (!PECAS.length) preparaP(G.world); this.n = 0; this.min = -1; this.velas = []; this.hAnt = -1; this.bat = []; this.fieis = null; this.ex = 1;
    on('logica', dt => this.passo(dt)); on('perto', (T, p, h) => this.perto(T, p, h)); on('desenha', dt => this.desenha(dt)); }
  // em que lugar e sala está o ponto (nulo = na rua)
  onde(p) { const f = LUG.matriz; if (f) { const [x, z] = paraDentro(f, p[0], p[2]), y = p[1] - f.y; if (Math.abs(x) < 6.95 && z < -.25 && z > -31 && y > MZ.F - .6 && y < 13) return { k: 'matriz', f, x, y, z, i: 1, paz: 1 }; } return COL.onde ? COL.onde(p) : null; }
  passo(dt) {
    const P = G.player, p = P.p, d = P.v ? null : this.onde(p); if (d && d.paz && !(G.dentro && G.dentro.k === d.k)) { if (G.armas && G.armas.id !== 'punhos') G.armas.usa('punhos'); } G.dentro = d; const g = G.gfx, U = g.U, n = U.uNight.value; g.exK = damp(g.exK, d ? lerp(1.5, .92, n) : 1, d ? 1.5 : 2.4, dt); for (const h of G.gente) if (h.hp > 0 && (h.player || this.n % 20 === 0)) { const q = h.player ? d : this.onde(h.p); h.room = q ? q.i : 0; }
    if (this.n++ % 12 === 0) { this.luz(); this.some(LUG.matriz, 0, -14, 64); if (LUG.colegio) this.some(LUG.colegio, 0, -40, 92); }
    // sino batendo as horas e o toque do jogador
    const H = Math.floor(G.hora), f = LUG.matriz; if (f) { if (this.hAnt >= 0 && H !== this.hAnt && H === (this.hAnt + 1) % 24) for (let i = 0; i < (H % 12 || 12); i++) this.bat.push(G.t + .3 + i * 1.7); this.hAnt = H; if (this.bat.length && G.t >= this.bat[0]) { this.bat.shift(); const q = paraFora(f, 5.7, -1.2), lon = hyp(q[0] - p[0], q[1] - p[2]); if (lon < 700 && G.som) G.som.toca('sino', [q[0], f.y + MZ.SINO, q[1]], 1.5, 1, 90, 6); } this.povoa(p, f); }
  }
  // o recheio de cada lugar só é desenhado de perto
  some(f, x, z, r) { const C = G.cam.p, q = paraFora(f, x, z), v = hyp(q[0] - C[0], q[1] - C[2]) < r, g = G.gfx; for (const c of G.stream.map.values()) if (c.den && c.den[0] && c.lug === undefined) c.lug = hyp((c.cx + .5) * 128 - 3072 - f.x, (c.cz + .5) * 128 - 3072 - f.z) < 150 ? f : null; for (const c of G.stream.map.values()) if (c.den && c.lug === f && c.den[0].visible !== v) { for (const m of c.den) m.visible = v; g.sd = g.sd1 = true; } }
  // cada sala recebe a claridade do céu e do sol pelas janelas; de noite, as lâmpadas
  luz() { const g = G.gfx, U = g.U, a = U.uAmbSide.value, s = U.uSunCol.value, n = U.uNight.value, D = g.rooms.image.data, el = Math.max(0, U.uSunDir.value.y) * (1 - n), pb = (i, c, k, L2) => { D[i * 4] = (a.x * .62 + s.x * .022 * (.4 + el)) * c[0] * k + L2[0]; D[i * 4 + 1] = (a.y * .62 + s.y * .022 * (.4 + el)) * c[1] * k + L2[1]; D[i * 4 + 2] = (a.z * .62 + s.z * .022 * (.4 + el)) * c[2] * k + L2[2]; }, q = lerp(.05, .2, clamp(n * 1.4)); pb(1, [1.12, 1, .80], 1, [q * 1.05, q * .80, q * .50]); pb(2, [1.04, 1, .92], 1.15, [q * .95, q * .95, q * .88]); pb(3, [1.12, 1, .82], .85, [q, q * .78, q * .5]); pb(4, [1, 1, 1.05], .5, [q * .9, q * .85, q * .8]); g.rooms.needsUpdate = true; }
  perto(T, p, h) {
    if (h.sent || h.v2) return; const d = G.dentro; if (d && d.k === 'matriz') { const f = d.f, P = (x, y, z) => { const q = paraFora(f, x, z); return [q[0], f.y + y, q[1]]; }, F0 = MZ.F;
      if (d.y < F0 + 1.2) { const s = d.x < 0 ? -1 : 1, i = clamp(Math.round((-5.15 - d.z) / 1), 0, 13), z = -5.15 - i; if (Math.abs(d.x) < 1.2 && Math.abs(d.z - z) < .8 && !(this.fieis || []).some(q => q.h && q.h.sent && Math.abs(q.x - s * 1.25) < .5 && q.i === i)) T.push({ p: P(s * .8, F0, z), r: 1.5, pri: -.25, nome: 'Sentar no banco', f: () => this.senta(P(s * 1.25, F0, z + .02), f.yaw + Math.PI, P(s * .42, F0, z)) });
        T.push({ p: P(0, F0, -20.2), r: 1.7, pri: .3, nome: 'Rezar', f: () => { const y = f.yaw + Math.PI; h.yaw = y; h.play('agach', { fim: 4.6, in: .45, out: .6 }); h.hp = Math.min(h.max, h.hp + 60); setTimeout(() => G.hud && G.hud.avisa('Você saiu mais leve.'), 3800); } });
        T.push({ p: P(5.55, F0, -4.6), r: 1.5, nome: 'Acender uma vela', f: () => { h.play('pega', { ini: .5, fim: 2, in: .25, out: .3 }); const k = this.velas.length; if (k < 9) this.velas.push(P(6.0 + (k % 3) * .16, F0 + .9 + (k % 3) * .16, -5.05 + (k / 3 | 0) * .54)); G.hud && G.hud.avisa('Vela acesa para Santo Antão.'); } });
        T.push({ p: P(4.62, F0, -1.1), r: 1.4, nome: 'Tocar o sino', f: () => { h.play('pega', { ini: .4, fim: 1.6, in: .2, out: .3 }); if (!this.bat.length) this.bat.push(G.t + .7, G.t + 2.2, G.t + 3.7); } }); } }
    if (COL.perto) COL.perto(T, p, h, this); }
  senta(p, yaw, sai, k) { G.player.sentar(k || 'senta2', p, yaw, { sai }); }
  // gente rezando nos bancos (só adultos do elenco da rua)
  povoa(p, f) { const d = hyp(p[0] - f.x, p[2] - f.z); if (d > 95) { if (this.fieis) { for (const q of this.fieis) if (q.h && !q.h.fora) G.povo.tira(q.h); this.fieis = null; } return; } if (d > 70 || this.fieis || !G.povo || G.povo.para || !G.phys.tem(f.x, f.z)) return; const V = Object.keys(G.people.av).filter(k => /adult/.test(k) && k !== 'male-adult-17'); if (V.length < 3) return; const Q = [[-2.6, 0], [-1.7, 1], [2.5, 1], [1.5, 3], [-2.2, 4], [2.9, 6]], noite = G.hora < 6 || G.hora > 20.5; this.fieis = []; if (noite) return;
    Q.forEach(([x, i], n) => { if (R() < .15) return; const id = V[(n * 7 + (G.dia || 1)) % V.length]; G.people.want(id); const z = -5.15 - i - 3, q = paraFora(f, x, z + .02), y = f.y + MZ.F, h = G.povo.gente(id, q[0], q[1], f.yaw + Math.PI, { y }); if (!h) return; h.fica = 1; h.body(false); const m = /female/.test(id), s = paraFora(f, Math.sign(x) * .45, z); h.sent = { k: m ? R() < .5 ? 'sentaf' : 'sentaf2' : R() < .5 ? 'senta2' : 'sentam', sai: [s[0], y, s[1]] }; h.gnd = y; h.p[1] = y; new Civil(h, null, { e: 'senta', fixo: 1 }); this.fieis.push({ h, x, i: i + 3 }); }); }
  desenha(dt) {
    const X = G.ef && G.ef.x, c = G.cam.p; if (X && !G.pausa) for (const o of PECAS) if (o.k === 'fonte') { const d = hyp(o.x - c[0], o.z - c[2]); if (d > 75) continue; this.jato(X, o, dt, d < 30 ? 1 : .5); }
    if (X) for (const v of this.velas) if (hyp(v[0] - c[0], v[2] - c[2]) < 22 && R() < dt * 14) X.p(v[0], v[1] + .16, v[2], 0, .06, 0, .16, { s0: .05, s1: .035, f: F.BRILHO, c: [1, .72, .3], a: 1, e: 5 });
    const f = LUG.matriz; if (!f) return; const m = Math.floor(G.hora * 60); if (m === this.min) return; this.min = m; if (hyp(f.x - c[0], f.z - c[2]) > 420) return; // ponteiros
    const S = new MB(400), a = m / 720 * Math.PI * 2, b = m / 60 * Math.PI * 2, y = MZ.F + 9.08; S.push().tr(f.x, f.y, f.z).ry(f.yaw); S.mt(L.LISO, '#15140f', 0, 170); for (const g of [-1, 1]) for (const [x, z, w] of [[g * 5.7, .055, 0], [g * 6.955, -1.2, g * Math.PI / 2]]) for (const [t, l, e] of [[a, .29, .05], [b, .44, .032]]) { S.push().tr(x, y, z).ry(w).rz(-t); S.box(0, -.07, 0, e, l + .07, .02); S.pop(); } S.pop(); const g = G.gfx, ge = g.geo(S.finish()); if (!this.pont) { this.pont = new THREE.Mesh(ge, g.M.solid); this.pont.matrixAutoUpdate = false; this.pont.renderOrder = 7; g.scene.add(this.pont); } else { this.pont.geometry.dispose(); this.pont.geometry = ge; } }
  // jato do meio, coroa de bicos e respingo na bacia
  jato(X, o, dt, k) { const g = o.r > 4.4, y0 = o.y + (g ? 2.72 : 1.88), n = k * dt, liga = G.hora > 5 && G.hora < 23.5; if (!liga) return; const A = { s0: .10, s1: .26, f: F.GOTAS, c: [.93, .98, 1], a: .62, g: 9.8, d: .15, fi: .02 }; for (let q = n * (g ? 34 : 22) + R(); q >= 1; q--) X.p(o.x + r2(.03), y0, o.z + r2(.03), r2(.55), (g ? 3.6 : 2.8) + r2(.3), r2(.55), g ? .95 : .72, A); for (let q = n * 46 + R(); q >= 1; q--) { const a = (R() * 8 | 0) / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = o.r * .62, v = r * .62 / .78; X.p(o.x + c * r, o.y + .5, o.z + s * r, -c * v + r2(.08), 3.85 + r2(.12), -s * v + r2(.08), .78, { ...A, s0: .06, s1: .17, a: .7 }); } for (let q = n * 14 + R(); q >= 1; q--) { const a = R() * 6.28, r = R() * o.r * .4; X.p(o.x + Math.cos(a) * r, o.y + .46, o.z + Math.sin(a) * r, 0, 0, 0, .8, { m: 2, s0: .1, s1: .7, f: F.ONDA, c: [1, 1, 1], a: .35, fi: .1 }); } if (G.som && G.som.laco) { const c = G.cam.p, d = hyp(o.x - c[0], o.z - c[2]); if (d < 45) G.som.laco('ag' + (o.x | 0), 'chuva', .34 / (1 + (d / 7) ** 2), 1.5, [o.x, o.y + 1, o.z], 5200); } }
}
void ev;
