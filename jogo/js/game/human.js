// Pessoa: corpo físico, locomoção misturada, ações, mira com IK, olhar e desenho.
import { clamp, lerp, sstep, damp, wrapA, angDamp, hyp, hash01 } from '../util.js';
import { G, ev } from './g.js';
import { R, GR, gm } from './phys.js';
import { Pose, Rig, mix, M_CIMA, M_BRACOS, M_DIR, M_ESQ, O, qax, qm, qi, qr, qbasis, qsl } from './anim.js';
import { Rag } from './ragdoll.js';
const TAU = Math.PI * 2, T1 = new Pose(), T2 = new Pose(), T3 = new Pose();
// jeitos de andar: parado, andar, trote, corrida
const SET = {
  m: { par: ['par', 'par2'], g: [['anda', 1.55], ['trote', 3.2], ['corre', 4.6]] }, f: { par: ['parf', 'parf2'], g: [['andaf', .95], ['corref', 3.3], ['corref', 4.6]] }, g: { par: ['par2', 'cintura'], g: [['gordo', 1.05], ['trote', 3.0], ['corre', 4.4]] }, b: { par: ['par', 'nervoso'], g: [['bolso', 1.1], ['trote', 3.2], ['corre', 4.6]] },
  r: { par: ['par2', 'olha'], g: [['marrento', 1.15], ['trote', 3.2], ['corre', 4.6]] }, a: { par: ['par', 'olha'], g: [['anda2', 1.4], ['trote', 3.2], ['corre', 4.6]] }, c: { par: ['par', 'espera'], g: [['anda3', 1.15], ['trote', 3.2], ['corre', 4.6]] }, d: { par: ['parf', 'esperaf'], g: [['rebola', .95], ['corref', 3.3], ['corref', 4.6]] }, x: { par: ['bebp', 'bebp'], g: [['bebado', .95], ['bebado', 1.6], ['corre', 4.4]] }, h: { par: ['par', 'par'], g: [['manco', .7], ['manco', 1.4], ['trote', 3.2]] },
};
export const setOf = id => id.includes('male-04-pesado') || id === 'business-male-07' ? 'g' : id.startsWith('female') || id.includes('-female-') ? 'f' : 'm';
let ctrl = null, PH = null;
function calib(av) { // fase em que o pé esquerdo está mais à frente, para as passadas casarem na mistura
  PH = {}; const rg = new Rig(), P = new Pose(); rg.setAv(av); for (const k of ['anda', 'anda2', 'anda3', 'andaf', 'rebola', 'bolso', 'gordo', 'marrento', 'bravo', 'bebado', 'manco', 'trote', 'corre', 'corref', 'medo', 're', 'rere', 'miraf', 'mirat', 'miral', 'mirac', 'agachf', 'lado']) { const c = G.clips.c[k]; if (!c) continue; let a = 0, b = 0; const s = k === 'miral' || k === 'lado' ? 0 : 2; for (let i = 0; i < 24; i++) { const u = i / 24; G.clips.sample(c, u * c.d, P); rg.fk(P, 0, 0, 0, 0); const d = s ? rg.X[O.LPE * 3 + s] - rg.X[O.RPE * 3 + s] : rg.X[O.LPE * 3 + 1] - rg.X[O.RPE * 3 + 1]; a += d * Math.cos(u * TAU); b += d * Math.sin(u * TAU); } PH[k] = Math.atan2(b, a) / TAU; }
}
const smp = (k, ph, P) => { const c = G.clips.c[k]; return G.clips.sample(c, (ph + PH[k]) * c.d, P); };
export class Human {
  constructor(id, x, y, z, yaw = 0, o = {}) {
    Object.assign(this, { t: 'gente', id, p: [x, y, z], yaw, v: [0, 0, 0], sp: 0, hp: 100, max: 100, col: 0, set: SET[o.set || setOf(id)], tint: null, blood: 0, ph: Math.random(), it: Math.random() * 9, chao: true, aim: 0, aimD: [0, 0, 1], lk: [0, 0], look: null, act: null, up: null, wm: 0, room: 0, sc: 1, kick: 0, hitS: [0, 0], hitV: [0, 0], lod: 0, vis: true, arma: null, est: 'chao', foot: null, cg: 0, talk: 0, seed: Math.random() * 1e4 | 0, fade: 1 }, o); if (typeof this.set === 'string') this.set = SET[this.set]; this.pose = new Pose(); this.from = new Pose(); this.ft = 0; this.fd = .2; this.rig = new Rig(); this.rig.sc = this.sc; this.ip = this.set.par[0]; this.bk = Math.random() * 3; this.dr = [0, 0];
  }
  get dead() { return this.hp <= 0; }
  // ---- corpo físico
  body(on = true) {
    if (on === !!this.cl) return; const w = G.phys.w; if (on) { this.rb = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(this.p[0], this.p[1] + .87, this.p[2])); this.cl = w.createCollider(R.ColliderDesc.capsule(.56, .27).setCollisionGroups(gm(GR.GENTE, GR.TUDO & ~GR.RAG)).setMass(0), this.rb); G.phys.tag(this.rb, this); }
    else { G.phys.untag(this.rb); w.removeRigidBody(this.rb); this.rb = this.cl = null; }
  }
  // anda com colisão; v em m/s; devolve deslocamento real
  move(dt, vx, vz) {
    const p = this.p, ph = G.phys; if (!this.cl) { const nx = p[0] + vx * dt, nz = p[2] + vz * dt; p[0] = nx; p[2] = nz; const g = this.gnd !== undefined ? this.gnd : ph.world.ground(nx, nz, p[1]); p[1] = Math.abs(g - p[1]) < .5 ? damp(p[1], g, 14, dt) : g; this.chao = true; this.v = [vx, 0, vz]; return; }
    if (!ctrl) { ctrl = ph.w.createCharacterController(.03); ctrl.enableAutostep(.42, .12, true); ctrl.enableSnapToGround(.32); ctrl.setMaxSlopeClimbAngle(.92); ctrl.setMinSlopeSlideAngle(1.0); ctrl.setApplyImpulsesToDynamicBodies(true); ctrl.setCharacterMass(75); }
    if (this.chao && this.v[1] <= 0) this.v[1] = -1.5; else this.v[1] = Math.max(-42, this.v[1] - 13.5 * dt); const vy = this.v[1]; if (vy > 0) ctrl.disableSnapToGround(); else ctrl.enableSnapToGround(.32);
    this.rb.setTranslation({ x: p[0], y: p[1] + .87, z: p[2] }, false); ctrl.computeColliderMovement(this.cl, { x: vx * dt, y: vy * dt, z: vz * dt }, R.QueryFilterFlags.EXCLUDE_SENSORS, gm(GR.TUDO, GR.SOLO | GR.PREDIO | GR.PROP | GR.CARRO | GR.ENTULHO | GR.VIDRO | GR.MOVEL)); const m = ctrl.computedMovement(), g = ctrl.computedGrounded(); p[0] += m.x; p[1] += m.y; p[2] += m.z; const ch = this.chao; this.chao = g && vy <= 0.01; if (this.chao && !ch) { const q = -vy; this.v[1] = 0; if (q > 1.6) this.pouso(q); } if (!this.chao && vy > 0 && m.y < vy * dt * .3) this.v[1] = 0; this.v[0] = m.x / dt; this.v[2] = m.z / dt;
    const tg = G.world.terrain(p[0], p[2]); if (p[1] < tg - 2.2 && !G.noChao) { p[1] = Math.max(tg, G.world.ground(p[0], p[2], p[1])) + .1; this.v[1] = 0; } this.rb.setNextKinematicTranslation({ x: p[0], y: p[1] + .87, z: p[2] });
  }
  pouso(q) { if (q > 11) { const d = (q - 11) * 11; this.dano(d, { t: 'queda' }); if (q > 14.5 || this.hp <= 0) this.cair([this.v[0] * .5, -q * .3, this.v[2] * .5]); } if (this.est === 'ar') { this.est = 'chao'; } this.land = clamp(q / 9, .2, 1); ev('pouso', this, q); }
  pular(v = 4.9) { if (!this.chao || this.est !== 'chao') return false; this.v[1] = v; this.chao = false; this.est = 'ar'; this.fadeFrom(.1); this.arT = 0; this.run = this.sp > 2.4; ev('pulo', this); return true; }
  // ---- ações
  fadeFrom(t = .2) { if (this.fadeOk) { this.from.copy(this.pose); this.ft = this.fd = t; } }
  play(k, o = {}) { const c = G.clips.c[k]; if (!c) return null; const a = { k, t: o.ini || 0, d: o.fim || c.d, sp: o.sp || 1, full: !o.mask, mask: o.mask, in: o.in ?? .15, out: o.out ?? .2, loop: o.loop && c.l, root: o.root, ev: (o.ev || []).slice(), fim: o.done, pri: o.pri || 0, w: 0, lz: 0, hold: o.hold, hand: o.hand, tr: o.tr }; if (a.full) { if (this.act && this.act.pri > a.pri) return null; this.fadeFrom(a.in); this.act = a; } else { this.up2 = this.up; this.up = a; } return a; }
  stop(k) { if (this.act && (!k || this.act.k === k)) { this.fadeFrom(this.act.out); this.act = null; } if (this.up && (!k || this.up.k === k)) this.up.end = true; }
  // ---- dano
  dano(d, src = {}) { if (this.hp <= 0 || this.god) return; if (this.col > 0 && src.t !== 'queda' && src.t !== 'agua') { const a = Math.min(this.col, d * .7); this.col -= a; d -= a; } this.hp -= d; this.blood = clamp(this.blood + d / 130, 0, 1); this.ferT = G.t; ev('dano', this, d, src); if (this.hp <= 0) { this.hp = 0; ev('morte', this, src); if (!this.rag && this.est !== 'carro') this.cair(src.imp || [0, 0, 0], src.osso, src.pt); } }
  bater(dir, f = 1) { this.hitV[0] += dir[0] * f * 5; this.hitV[1] += dir[2] * f * 5; }
  cair(v = [0, 0, 0], osso = -1, pt = null) { if (this.rag) { this.rag.impulso(osso, v, pt); return; } if (!this.vis && !this.player && this.hp > 0 && G.cam && hyp(this.p[0] - G.cam.p[0], this.p[2] - G.cam.p[2]) > 70) return; this.act = this.up = null; if (!this.fadeOk) this.anim(0.016); this.rag = new Rag(this, v, osso, pt); this.est = 'rag'; this.body(false); ev('caiu', this); }
  levantar() { const r = this.rag; if (!r) return; const pr = r.prono(), y = r.yaw(pr), pv = this.rig.pos(O.PELV); const k = pr ? 'levb' : 'levc'; const f = G.phys.floor(pv[0], pv[1], pv[2], .6, 4); this.p = [pv[0], f ? f.p[1] : pv[1] - .1, pv[2]]; this.yaw = y; r.toPose(this.from, this.p, y); this.ft = this.fd = .45; r.free(); this.rag = null; this.est = 'chao'; this.v = [0, 0, 0]; this.chao = true; if (this.player || this.near) this.body(true); this.fadeOk = false; this.act = null; const a = this.play(k, { pri: 5, sp: this.player ? 1.75 : 1.35, root: true, done: () => { ev('levantou', this); } }); this.fadeOk = true; this.ft = this.fd = .45; return a; }
  // ---- animação
  loco(dt, P) {
    const s = this.sp, set = this.set, g = set.g, C = G.clips; const mv = this.lv || [0, s];
    if (this.v2) { C.sample(this.v2.clip || 'senta', this.it, P); this.it += dt; P.p[0] = P.p[1] = P.p[2] = 0; return; }
    if (this.est === 'nado') { const w = sstep(.15, .7, s); this.wm = damp(this.wm, w, 6, dt); this.ph += dt * (s > 2 ? 1.5 : .8); C.sample('nadap', this.ph * .8, P); C.sample('nada', this.ph * 1.5 * .75, T1); mix(P, T1, this.wm); return; }
    if (this.est === 'ar') { this.arT += dt; const r = this.run, k = r ? 'pulo' : 'pulop', t = r ? Math.min(.18 + this.arT * .62, .56) : Math.min(.46 + this.arT * .7, .82); C.sample(k, t, P); P.p[0] = P.p[2] = 0; P.p[1] = Math.min(P.p[1], .97); if (this.arT > 1.1 && this.v[1] < -9) { C.sample('nadap', this.arT * 1.6, T1); T1.p[1] = .95; mix(P, T1, sstep(1.1, 1.5, this.arT) * .8); } return; }
    if (this.sent) { C.sample(this.sent.k, this.it, P); this.it += dt; return; }
    if (this.esc) { this.escala(dt, P); return; }
    this.wm = damp(this.wm, s > .12 ? 1 : 0, s > .12 ? 11 : 8, dt);
    if (this.aim > .5 || this.strafe) { // pernas de lado, corpo virado para a mira
      const sp = Math.max(.01, hyp(mv[0], mv[1])), f = mv[1] / sp, l = mv[0] / sp, rt = clamp(sp / 1.05, .55, 2.1) / 1.1; this.ph += dt * rt; if (this.agx > .5) { smp('agachf', 0, P); if (this.wm > .02) { smp('agachf', f < -.2 ? -this.ph : this.ph, T1); mix(P, T1, this.wm); } } else { C.sample('mira', this.it, P); if (this.wm > .02) { const af = Math.abs(f), al = Math.abs(l), k = al / (af + al + 1e-4); if (f >= 0) smp('miraf', this.ph, T1); else smp('mirat', this.ph, T1); if (al > .1) { smp('miral', l > 0 ? this.ph : -this.ph, T2); mix(T1, T2, k); } mix(P, T1, this.wm); } } this.it += dt; return;
    }
    if (this.agx > .5) { const L = .81 * 1.23; this.ph += dt * s / L; smp('agachf', 0, P); if (this.wm > .02) { smp('agachf', this.ph, T1); mix(P, T1, this.wm); } return; }
    this.it += dt; C.sample(this.ip, this.it, P); if (this.wm > .01) {
      let a = g[0], b = g[0], w = 0; if (s > a[1]) { if (s < g[1][1]) { b = g[1]; w = sstep(a[1] * 1.12, b[1] * .86, s); } else { a = g[1]; b = g[2]; w = clamp((s - a[1]) / (b[1] - a[1])); } } const L = lerp(this.gl(a), this.gl(b), w), n = s > g[2][1] ? 1 - .1 * clamp((s - g[2][1]) / 2) : 1; this.ph += dt * Math.max(s, .5) / (L * this.sc) * n; if (this.ph > 1e4) this.ph -= 1e4; smp(a[0], this.ph, T1); if (w > .01 && a[0] !== b[0]) { smp(b[0], this.ph, T2); mix(T1, T2, w); } mix(P, T1, this.wm); this.passo(); }
  }
  gl(g) { const c = G.clips.c[g[0]]; return (g[1] > c.sp ? c.sp * lerp(1, g[1] / c.sp, .55) : c.sp) * c.d; } // comprimento da passada dupla
  passo() { const q = Math.floor(this.ph * 2); if (q !== this.lq) { this.lq = q; if (this.lod < 2 && this.chao) ev('passo', this); } }
  escala(dt, P) { // pular muro / subir em cima
    const e = this.esc; e.t += dt * e.sp; const u = clamp(e.t / e.d), c = G.clips; c.sample(e.k, e.ini + u * (e.fim - e.ini), P); const z = P.p[2], y = P.p[1]; const w = e.cima ? sstep(.12, .95, u) : clamp((z - e.z0) / (e.z1 - e.z0)); this.p[0] = lerp(e.a[0], e.b[0], e.cima ? sstep(.45, 1, u) : w); this.p[2] = lerp(e.a[2], e.b[2], e.cima ? sstep(.45, 1, u) : w); if (e.cima) { this.p[1] = lerp(e.a[1], e.b[1], sstep(.08, .8, u)); P.p[1] = lerp(y, .62, sstep(.1, .8, u)); } else { this.p[1] = lerp(e.a[1], e.b[1], sstep(.45, 1, u)); P.p[1] = y + Math.max(0, e.H - .82) * Math.sin(clamp(u * 1.15) * Math.PI) / this.rig.av.hip; } P.p[2] = 0; P.p[0] *= .5; if (this.rb) this.rb.setNextKinematicTranslation({ x: this.p[0], y: this.p[1] + .87, z: this.p[2] });
    if (u >= 1) { this.fadeOk = true; this.fadeFrom(e.cima ? .35 : .18); this.esc = null; this.chao = true; this.v = [0, -1, 0]; this.sp = e.sai; } }
  // procura obstáculo à frente e sobe/pula
  subir() {
    if (this.esc || this.est !== 'chao') return false; const ph = G.phys, p = this.p, f = [Math.sin(this.yaw), 0, Math.cos(this.yaw)], M = GR.SOLO | GR.PREDIO | GR.PROP | GR.CARRO | GR.ENTULHO | GR.MOVEL; let h = null; for (const y of [.42, .8, 1.25, 1.8]) { const r = ph.ray([p[0], p[1] + y, p[2]], f, this.sp > 3 ? 1.5 : .95, M, this.cl); if (r && Math.abs(r.n[1]) < .55 && (!h || r.t < h.t)) h = r; } if (!h) return false;
    const at = (d, y0 = 2.75) => ph.ray([p[0] + f[0] * d, p[1] + y0, p[2] + f[2] * d], [0, -1, 0], y0 + 3, M, this.cl); const top = at(h.t + .22); if (!top || top.t < .04 || top.n[1] < .6) return false; const H = top.p[1] - p[1]; if (H < .38 || H > 2.45) return false; if (ph.ray([p[0], p[1] + H + .35, p[2]], f, h.t + .5, M, this.cl)) return false; const ap = ph.ray([p[0], p[1] + 1.6, p[2]], [0, 1, 0], Math.max(.1, H + .3), GR.PREDIO, this.cl); if (ap) return false;
    let far = null, d = 0; for (d = h.t + .55; d < h.t + 1.75; d += .3) { far = at(d, H + .6); if (far && far.p[1] < top.p[1] - .32) break; far = null; } this.body(true); const mk = (k, ini, fim, sp, b, o) => { const c = G.clips, a = c.sample(k, ini, T3).p[2], q = c.sample(k, fim, T3).p[2]; this.fadeFrom(.12); this.act = null; this.esc = { k, ini, fim, d: fim - ini, t: 0, sp, a: this.p.slice(), b, H, z0: a, z1: q, sai: 0, ...o }; ev('escala', this); return true; };
    if (far && H < 1.45) { const L = d + .45, g = at(L, H + .6) || far, b = [p[0] + f[0] * L, Math.max(g.p[1], p[1] - 2.5), p[2] + f[2] * L]; const run = this.sp > 3; return mk(run ? 'sobe2' : 'cober2', run ? .22 : .12, run ? 1.45 : 1.6, run ? 1.55 : 1.4, b, { sai: this.sp * .8 }); }
    const b = [p[0] + f[0] * (h.t + .42), top.p[1], p[2] + f[2] * (h.t + .42)]; return mk('sobe', .1, .98, lerp(1.35, .85, clamp((H - .6) / 1.7)), b, { cima: 1 });
  }
  anim(dt) {
    const av = G.people.want(this.id); if (!av) return false; if (!PH) calib(av); const C = G.clips, P = this.pose, rg = this.rig; rg.setAv(av); rg.sc = this.sc; this.av = av;
    if (this.rag) { this.rag.sync(rg); rg.hand = 'relax'; rg.handL = null; rg.jaw = this.hp > 0 ? 0 : .12; rg.blink = this.hp > 0 ? this.piscar(dt) : 1; this.fadeOk = true; return true; }
    const a = this.act; let hand = 'relax', dx = 0, dz = 0; this.rootD = null;
    if (a && a.full) {
      a.t += dt * a.sp; for (const e of a.ev) if (!e.ok && a.t >= e.t) { e.ok = 1; e.f(); } if (this.act !== a) return this.anim(0); C.sample(a.k, Math.min(a.t, a.d), P); if (P.g) hand = 'clip'; if (a.root) { const h = av.hip * this.sc; if (a.lp) { dx = (P.p[0] - a.lp[0]) * h; dz = (P.p[2] - a.lp[1]) * h; } a.lp = [P.p[0], P.p[2]]; P.p[0] = P.p[2] = 0; const s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.rootD = [dx * c + dz * s, -dx * s + dz * c]; }
      if (!a.loop && a.t >= a.d) { if (a.hold) a.t = a.d; else { this.act = null; this.pose.copy(P); this.fadeOk = true; this.fadeFrom(a.out); if (a.fim) a.fim(); } }
    } else { this.loco(dt, P); if (P.g && this.wm < .3 && !this.arma) hand = 'clip'; }
    if (this.trava) { P.p[0] = P.p[2] = 0; }
    // camada de cima
    const u = this.up; if (u) { u.t += dt * u.sp; for (const e of u.ev) if (!e.ok && u.t >= e.t) { e.ok = 1; e.f(); } if (!u.loop && !u.hold && u.t > u.d - u.out) u.end = true; u.w = clamp(u.w + (u.end ? -dt / u.out : dt / Math.max(.01, u.in))); C.sample(u.k, u.loop ? u.t : Math.min(u.t, u.d), T3); mix(P, T3, u.w, u.mask); if (T3.g && u.w > .5) hand = u.hand || 'clip'; if (u.end && u.w <= 0) { this.up = null; if (u.fim) u.fim(); } }
    if (this.ft > 0) { this.ft -= dt; const w = sstep(0, 1, clamp(this.ft / this.fd)); const g = P.g; mix(P, this.from, w); P.g = g; } this.fadeOk = true;
    // inclinação: curva correndo, tranco de tiro, agachar
    const L = this.lean || (this.lean = [0, 0]); const s = Math.sin(this.yaw), c = Math.cos(this.yaw); for (let i = 0; i < 2; i++) { this.hitV[i] += (-this.hitS[i] * 130 - this.hitV[i] * 13) * Math.min(dt, .033); this.hitS[i] += this.hitV[i] * Math.min(dt, .033); } const hx = this.hitS[0] * c - this.hitS[1] * s, hz = this.hitS[0] * s + this.hitS[1] * c; let ln = null; const rl = clamp(-(this.yv || 0) * this.sp * .028, -.24, .24); L[0] = damp(L[0], rl, 8, dt); if (Math.abs(L[0]) > .004) ln = qax(0, 0, 1, -L[0]);
    let y = this.p[1]; if (this.land > 0) { this.land = Math.max(0, this.land - dt * 3.2); P.p[1] -= Math.sin(this.land * Math.PI) * .16; } if (this.fo) P.p[1] += this.fo / av.hip; if (this.est === 'nado') y -= this.nadoY || 0;
    if (Math.abs(hx) + Math.abs(hz) > .002) { const q = qax(1, 0, 0, clamp(hz, -.5, .5)), r = qax(0, 0, 1, clamp(-hx, -.5, .5)), m = qm(q, r); for (const b of [2, 3]) { const i = b * 4, k = [P.q[i], P.q[i + 1], P.q[i + 2], P.q[i + 3]]; void m; void k; } }
    if (this.v2 && this.vq) { let p = this.p; const e = this.ent; if (e) { e.t += dt; const k = clamp(e.t / e.d); if (k >= 1) this.ent = null; else { const w = sstep(0, 1, k); p = [lerp(e.p[0], p[0], w), lerp(e.p[1] + av.hip, p[1], w) + Math.sin(k * Math.PI) * .10, lerp(e.p[2], p[2], w)]; this.ikT = null; } } P.p[0] = P.p[1] = P.p[2] = 0; rg.fk(P, p[0], p[1], p[2], 0, this.vq); } else rg.fk(P, this.p[0], y, this.p[2], this.yaw, ln); if (Math.abs(hx) + Math.abs(hz) > .002) { const ax = qm(qax(c, 0, -s, clamp(hz * .6, -.45, .45)), qax(s, 0, c, clamp(-hx * .6, -.45, .45))); rg.turn(O.SP1, ax); }
    this.olhar(dt, rg, s, c); if (this.arma && this.arma.pos) hand = this.arma.pos(this, rg, dt) || hand; if (this.ikT) this.membros(rg); if (this.foot && this.lod === 0) this.pes(rg, dt);
    rg.hand = this.hand || hand; rg.handL = this.handL || null; if (this.arma && this.arma.hl) rg.handL = this.arma.hl; rg.blink = this.piscar(dt); this.talk = Math.max(0, this.talk - dt); rg.jaw = this.talk > 0 ? .05 + .16 * Math.abs(Math.sin(G.t * 9.3 + this.seed) * Math.sin(G.t * 5.1 + 1)) : 0; return true;
  }
  piscar(dt) { this.bk -= dt; if (this.bk < -.14) this.bk = 1.5 + Math.random() * 4; return this.bk < 0 ? 1 - Math.abs(this.bk + .07) / .07 : 0; }
  olhar(dt, rg, s, c) { // vira pescoço e cabeça para o ponto de interesse
    let ty = 0, tp = 0; const h = rg.pos(O.CAB); if (this.look && this.est !== 'rag') { const dx = this.look[0] - h[0], dy = this.look[1] - h[1] - .08, dz = this.look[2] - h[2]; const a = wrapA(Math.atan2(dx, dz) - this.yaw); if (Math.abs(a) < 2.1) { ty = clamp(a, -1.15, 1.15); tp = clamp(-Math.atan2(dy, hyp(dx, dz)), -.6, .55); } } const k = this.lk; k[0] = damp(k[0], ty, 7, dt); k[1] = damp(k[1], tp, 7, dt); if (Math.abs(k[0]) + Math.abs(k[1]) < .01) return; const yw = this.yaw + k[0]; const q = f => qm(qax(0, 1, 0, k[0] * f), qax(c, 0, -s, k[1] * f)); void yw; rg.turn(O.SP2, q(.16)); rg.turn(O.PESC, q(.34)); rg.turn(O.CAB, q(.5)); }
  membros(rg) { const k = this.ikT; if (k.q) for (const [b, q] of k.q) rg.turn(b, q); if (k.rh) { rg.ik(O.RBR, k.rh[0], k.w ?? 1, k.rh[3]); if (k.rh[1]) rg.handTo(O.RMA, k.rh[1], k.rh[2], k.w ?? 1); } if (k.lh) { rg.ik(O.LBR, k.lh[0], k.w ?? 1, k.lh[3]); if (k.lh[1]) rg.handTo(O.LMA, k.lh[1], k.lh[2], k.w ?? 1); } if (k.rf) rg.ik(O.RCX, k.rf[0], 1, k.rf[1]); if (k.lf) rg.ik(O.LCX, k.lf[0], 1, k.lf[1]); }
  pes(rg, dt) { // pés assentam em degraus e ladeiras
    if (!this.chao || this.est !== 'chao' || this.act || this.esc || this.sent) { this.fo = damp(this.fo || 0, 0, 10, dt); return; } const F = this.foot, y0 = this.p[1]; const k = 1 - sstep(1.2, 3.4, this.sp); let mn = 0; const o = [0, 0]; for (let i = 0; i < 2; i++) { const b = i ? O.RPE : O.LPE, p = rg.pos(b); const h = G.phys.ray([p[0], y0 + .5, p[2]], [0, -1, 0], 1.05, GR.SOLO | GR.PREDIO | GR.PROP | GR.CARRO | GR.MOVEL, this.cl); let d = h && h.n[1] > .5 ? clamp(h.p[1] - y0, -.38, .4) : 0; o[i] = F[i] = damp(F[i], d * k, 16, dt); mn = Math.min(mn, o[i]); }
    this.fo = damp(this.fo || 0, mn, 12, dt); const hp = this.fo; for (let i = 0; i < 2; i++) { const d = o[i] - hp; if (Math.abs(d) > .008) { const b = i ? O.RPE : O.LPE, p = rg.pos(b), r = rg.rot(b); p[1] += d; const f = [Math.sin(this.yaw), .1, Math.cos(this.yaw)]; rg.ik(i ? O.RCX : O.LCX, p, 1, f); rg.setRot(b, r); } } }
  draw(gp = G.people) { if (!this.av || !this.vis) return; if (this.av.layer < 0 && !(this.av = gp.want(this.id))) return; gp.add(this.av, this.rig.skin(), this.lod, this.tint, this.room, this.blood, this.fade); }
  // zona do corpo atingida: devolve [osso, multiplicador]
  zona(p) { if (!this.rig.av) return [O.SP1, 1]; let b = O.SP1, m = 9; for (const [k, r] of [[O.CAB, .09], [O.SP2, 0], [O.SP1, 0], [O.PELV, 0], [O.LBR, .02], [O.RBR, .02], [O.LAN, .02], [O.RAN, .02], [O.LCA, .02], [O.RCA, .02], [O.LCX, .02], [O.RCX, .02], [O.LPE, .02], [O.RPE, .02]]) { const q = this.rig.pos(k), d = hyp(q[0] - p[0], q[1] + (k === O.CAB ? .09 : 0) - p[1], q[2] - p[2]) - r; if (d < m) { m = d; b = k; } } return [b, b === O.CAB ? 4.2 : b <= 5 ? 1 : .6]; }
  livre() { this.body(false); if (this.rag) this.rag.free(); this.rag = null; if (this.arma && this.arma.livre) this.arma.livre(); this.fora = true; }
}
export { M_CIMA, M_BRACOS, M_DIR, M_ESQ, SET };
