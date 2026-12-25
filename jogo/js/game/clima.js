// Relógio e tempo: hora do dia, nuvem, chuva, chão molhado, raio.
import { G, on, ev } from './g.js';
import { clamp, lerp, damp, Rng, sstep } from '../util.js';
// cob nuvens, over céu fechado, ch chuva, nev névoa
export const TEMPO = { sol: { n: 'Sol', cob: .36, over: 0, ch: 0, nev: 1 }, nuvens: { n: 'Nublado', cob: .62, over: .30, ch: 0, nev: 1.2 }, chuva: { n: 'Chuva', cob: .86, over: .74, ch: .62, nev: 1.7 }, temporal: { n: 'Temporal', cob: .95, over: .92, ch: 1, nev: 2.3 }, nevoa: { n: 'Névoa', cob: .5, over: .34, ch: 0, nev: 4.2 } };
const PROX = { sol: [['sol', 5], ['nuvens', 3], ['nevoa', .5]], nuvens: [['sol', 5], ['chuva', 2.4], ['temporal', .8]], chuva: [['nuvens', 3], ['sol', 2], ['temporal', 1]], temporal: [['chuva', 3], ['nuvens', 2]], nevoa: [['sol', 3], ['nuvens', 1]] };
export class Clima {
  constructor() { this.t = 'sol'; this.ate = 0; this.r = new Rng((Date.now() & 0xffff) + 7); this.c = { ...TEMPO.sol }; this.mol = 0; this.raio = 0; this.rT = 9; this.ult = -9; this.fog0 = null; G.molhado = 0; this.par = false; on('desenha', dt => this.quadro(dt)); this.troca('sol', true); }
  troca(t, ja) { this.t = t; this.ate = G.hora + G.dia * 24 + this.r.f(4, 9); if (ja) { const T = TEMPO[t]; for (const k of ['cob', 'over', 'ch', 'nev']) this.c[k] = T[k]; this.mol = T.ch ? 1 : 0; } }
  // muda a hora de uma vez (dormir, missão)
  hora(h) { if (h < G.hora) G.dia++; G.hora = h; this.ult = -9; G.gfx.expo0 = 1; }
  quadro(dt) {
    const g = G.gfx, c = this.c, T = TEMPO[this.t], U = g.U; if (!G.pausa && !this.par) { G.hora += dt / 120 * (this.vel || 1); if (G.hora >= 24) { G.hora -= 24; G.dia++; ev('dia'); } if (G.hora + G.dia * 24 > this.ate && !this.fixo) this.troca(this.r.w(PROX[this.t])); }
    for (const k of ['cob', 'over', 'ch', 'nev']) c[k] += clamp(T[k] - c[k], -dt / (k === 'nev' ? 9 : 26), dt / (k === 'nev' ? 9 : 26)); if (c.ch > .05) this.mol = Math.min(1, this.mol + dt * c.ch / 22); else this.mol = Math.max(0, this.mol - dt / 95); G.molhado = this.mol; U.uWet.value = this.mol; g.sky.cover = c.cob; g.over = c.over; G.chuva = c.ch;
    if (!this.fog0) this.fog0 = U.uFog.value.clone(); const f = this.fog0; U.uFog.value.set(f.x * c.nev, f.y, f.z * lerp(1, c.nev, .8), f.w); if (this.raio > 0) this.raio -= dt; if (c.ch > .8 && !G.pausa && (this.rT -= dt) < 0) { this.rT = this.r.f(6, 24); this.raio = .34; ev('trovao', this.r.f(.4, 3)); }
    if (Math.abs(G.hora - this.ult) > .0042 || this.raio > -.1) { this.ult = G.hora; g.setHour(G.hora); if (this.raio > 0) { const k = (Math.sin(this.raio * 90) * .5 + .5) * this.raio * 7; U.uAmbUp.value.x += k * .7; U.uAmbUp.value.y += k * .8; U.uAmbUp.value.z += k; U.uAmbSide.value.addScalar(k * .4); } }
    const w = U.uWindv.value; w.set(.8 * (1 + c.ch * 1.4), .4, 1 + c.ch * .9); if (G.fx) G.fx.chuva(G.dentro ? 0 : c.ch, 1.6 + c.over * 2.4, 1.1); }
}
export const relogio = () => { const m = Math.floor(G.hora * 60) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
