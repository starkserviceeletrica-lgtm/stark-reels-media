// Física: Rapier com chão, terreno, prédios e objetos dos pedaços carregados.
import R from '../../lib/rapier.js';
import * as THREE from '../../lib/three.min.js';
import { W } from '../worlddef.js';
import { masses } from '../chunkgen.js';
import { PINFO, buildLib } from '../props.js';
import { hyp, clamp, convexas } from '../util.js';
import { telhadoEm } from '../real.js';
import { G, ev } from './g.js';
export const GR = { SOLO: 1, PREDIO: 2, PROP: 4, CARRO: 8, GENTE: 16, ENTULHO: 32, VIDRO: 64, RAG: 128, MOVEL: 256, TUDO: 0xffff };
export const gm = (m, f) => ((m << 16) | f) >>> 0;
export { R };
const V = (x, y, z) => ({ x, y, z }), Y = a => ({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) });
export class Phys {
  static async load() { await R.init(); }
  constructor(world) { this.w = new R.World(V(0, -9.81, 0)); this.world = world; this.ud = new Map(); this.ch = new Map(); this.objs = []; this.geo = {}; this.ray0 = new R.Ray(V(0, 0, 0), V(0, 1, 0)); this.fixed = this.w.createRigidBody(R.RigidBodyDesc.fixed()); this.maxObj = 46; this.steps = 0; }
  step(dt) { const n = clamp(Math.round(dt * 60), 1, 3); this.w.timestep = Math.min(dt, .05) / n; for (let i = 0; i < n; i++) { ev('pre', this.w.timestep); this.w.step(); this.steps++; } this.syncObjs(dt); }
  st(desc, grp, data) { desc.setCollisionGroups(gm(grp, GR.TUDO)); const c = this.w.createCollider(desc, this.fixed); if (data) this.ud.set(c.handle, data); return c; }
  rm(c) { if (!c) return; this.ud.delete(c.handle); this.w.removeCollider(c, false); }
  data(c) { return c && (this.ud.get(c.handle) || (c.parent() && this.ud.get('b' + c.parent().handle))); }
  tag(body, d) { this.ud.set('b' + body.handle, d); } untag(body) { this.ud.delete('b' + body.handle); }
  // ---- pedaços do mundo
  addChunk(c, old) {
    const k = c.cx * 64 + c.cz; this.delChunk(k); if (c.lod !== 0) return; const o = { c, cols: [], props: [], b: [] }; const S = (d, g, u) => { const q = this.st(d, g, u); o.cols.push(q); return q; };
    if (c.gpos && c.gidx.length) S(R.ColliderDesc.trimesh(c.gpos, c.gidx).setFriction(1), GR.SOLO, { t: 'chao', city: 1 }); if (c.t) S(R.ColliderDesc.trimesh(c.t.pos, c.t.idx instanceof Uint32Array ? c.t.idx : new Uint32Array(c.t.idx)).setFriction(1), GR.SOLO, { t: 'chao' });
    for (let i = 0; i < c.col.length; i += 7) { const q = c.col; S(R.ColliderDesc.cuboid(q[i + 4], q[i + 5], q[i + 6]).setTranslation(q[i], q[i + 1], q[i + 2]).setRotation(Y(q[i + 3])), GR.PREDIO, { t: 'fixo' }); }
    const n = c.props.length; for (let i = 0; i < n; i++) { const q = i * 12, p = c.pr, nm = c.props[i], I = PINFO[nm]; const P = { t: 'prop', n: nm, I, x: p[q], y: p[q + 1], z: p[q + 2], yaw: p[q + 3], sc: p[q + 4], v: p[q + 5], s0: p[q + 6], sn: p[q + 7], g0: p[q + 8], gn: p[q + 9], v0: p[q + 10], vn: p[q + 11], c, i, hp: I.boom ? 30 : I.fixo ? 160 : 60 }; o.props.push(P); this.propCol(P); }
    this.ch.set(k, o);
  }
  propDesc(I, sc) { if (I.esf) return [R.ColliderDesc.ball(I.r * sc), I.r * sc]; const b = I.box; if (b) return [R.ColliderDesc.cuboid(b[0] / 2 * sc, b[1] / 2 * sc, b[2] / 2 * sc), b[1] / 2 * sc]; return [R.ColliderDesc.cylinder(I.h / 2 * sc, I.r * sc), I.h / 2 * sc]; }
  propCol(P) { const [d, h] = this.propDesc(P.I, P.sc); P.col = this.st(d.setTranslation(P.x, P.y + h, P.z).setRotation(Y(P.yaw)), GR.PROP, P); }
  delChunk(k) { const o = this.ch.get(k); if (!o) return; for (const c of o.cols) this.rm(c); for (const p of o.props) if (p.col) { this.rm(p.col); p.col = null; } this.ch.delete(k); }
  // prédio intacto: uma caixa por volume + telhado
  addBuilding(b) { if (b.cols) return; if (b.pol) return this.addPol(b); const L = b.cols = [], c = Math.cos(b.yaw), s = Math.sin(b.yaw), at = (lx, y, lz) => V(b.x + lx * c + lz * s, b.y + y, b.z - lx * s + lz * c), q = Y(b.yaw); for (const m of masses(b)) { const hx = (m.x1 - m.x0) * b.bx / 2, hz = (m.z1 - m.z0) * b.bz / 2, cx = (m.x0 + m.x1) / 2 * b.bx - b.w / 2, cz = (m.z0 + m.z1) / 2 * b.bz - b.d / 2, y0 = m.y0 * b.fh - (m.y0 ? 0 : b.fund || 0), y1 = m.y1 * b.fh; const p = at(cx, (y0 + y1) / 2, cz); L.push(this.st(R.ColliderDesc.cuboid(hx, (y1 - y0) / 2, hz).setTranslation(p.x, p.y, p.z).setRotation(q), GR.PREDIO, { t: 'predio', b })); const rf = m.y1 === b.ny ? b.roof : 1; if (rf >= 3 && rf <= 5) { const w = hx + .3, d = hz + .3, P = []; let rx, rz, ri; if (rf === 5) { rx = 0; rz = d; ri = Math.min(4, w * .24); } else { ri = Math.min(w, d) * (rf === 4 ? .5 : .42); const hor = w > d; rx = hor ? w - d * .95 : .01; rz = hor ? .01 : d - w * .95; } for (const [x, y, z] of [[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d], [-rx, ri, -rz], [rx, ri, -rz], [rx, ri, rz], [-rx, ri, rz]]) P.push(x, y, z); const h = R.ColliderDesc.convexHull(new Float32Array(P)); if (h) { const p2 = at(cx, y1, cz); L.push(this.st(h.setTranslation(p2.x, p2.y, p2.z).setRotation(q), GR.PREDIO, { t: 'predio', b, tel: 1 })); } } } }
  // casa do mapa real: um bloco convexo por parte do contorno, já com o telhado
  addPol(b) { const L = b.cols = [], y0 = b.y - b.fund, H = b.y + b.h; for (const p of b.partes ||= convexas(b.pol)) { const P = []; for (let i = 0; i < p.length; i++) { const a = p[i], q = p[(i + 1) % p.length]; P.push(a[0], y0, a[1], a[0], H + telhadoEm(b, a[0], a[1]), a[1]); const c = b.cum; if (c) { const d0 = (a[0] - c.x) * -c.uz + (a[1] - c.z) * c.ux, d1 = (q[0] - c.x) * -c.uz + (q[1] - c.z) * c.ux; if (d0 * d1 < 0) { const t = d0 / (d0 - d1); P.push(a[0] + (q[0] - a[0]) * t, H + c.rise, a[1] + (q[1] - a[1]) * t); } } } const h = R.ColliderDesc.convexHull(new Float32Array(P)); if (h) L.push(this.st(h, GR.PREDIO, { t: 'predio', b })); } }
  delBuilding(b) { if (!b.cols) return; for (const c of b.cols) this.rm(c); b.cols = null; }
  // ---- raios
  ray(o, d, max, grp = GR.TUDO, no = null, pred) { const r = this.ray0; r.origin.x = o[0]; r.origin.y = o[1]; r.origin.z = o[2]; r.dir.x = d[0]; r.dir.y = d[1]; r.dir.z = d[2]; const h = this.w.castRayAndGetNormal(r, max, true, undefined, gm(GR.TUDO, grp), no && no.parent ? no : undefined, no && !no.parent ? no : undefined, pred); if (!h) return d[1] < -.6 && grp & GR.SOLO && !this.tem(o[0], o[2]) ? this.plano(o, d, max) : null; const t = h.timeOfImpact ?? h.toi; return { t, p: [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], n: [h.normal.x, h.normal.y, h.normal.z], c: h.collider, d: this.data(h.collider) }; }
  // pedaço do mundo ainda não chegou: usa a altura do mapa para nada cair no vazio
  tem(x, z) { return this.ch.has(Math.floor((x + W.HALF) / W.CH) * 64 + Math.floor((z + W.HALF) / W.CH)); }
  plano(o, d, max) { const y = this.world.ground(o[0], o[2], o[1]), t = (o[1] - y) / -d[1]; return t > max || t < -2 ? null : { t: Math.max(0, t), p: [o[0] + d[0] * t, y, o[2] + d[2] * t], n: [0, 1, 0], c: null, d: { t: 'chao' } }; }
  dist(o, d, max, grp, no) { const r = this.ray0; r.origin.x = o[0]; r.origin.y = o[1]; r.origin.z = o[2]; r.dir.x = d[0]; r.dir.y = d[1]; r.dir.z = d[2]; const h = this.w.castRay(r, max, true, undefined, gm(GR.TUDO, grp), no && no.parent ? no : undefined, no && !no.parent ? no : undefined); return h ? h.timeOfImpact ?? h.toi : max; }
  floor(x, y, z, up = 1.2, dn = 60, no) { const h = this.ray([x, y + up, z], [0, -1, 0], up + dn, GR.SOLO | GR.PREDIO | GR.PROP | GR.CARRO, no); return h; }
  vis(a, b, no) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; return this.dist(a, d.map(v => v / l), l, GR.SOLO | GR.PREDIO | GR.PROP, no) >= l - .15; }
  // ---- objetos soltos
  eachProp(x, z, r, f) { const a = Math.floor((x - r + W.HALF) / W.CH), b = Math.floor((x + r + W.HALF) / W.CH), c = Math.floor((z - r + W.HALF) / W.CH), d = Math.floor((z + r + W.HALF) / W.CH); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const o = this.ch.get(i * 64 + j); if (o) for (const p of o.props) if (p.col && Math.abs(p.x - x) < r + p.I.r && Math.abs(p.z - z) < r + p.I.r && hyp(p.x - x, p.z - z) < r + p.I.r) f(p); } }
  hide(P) { const c = P.c, z = (m, a, n) => { if (!m || !n) return; const I = m.geometry.index; I.array.fill(0, a, a + n); I.addUpdateRange(a, n); I.needsUpdate = true; }; z(c.ms_s, P.s0, P.sn); z(c.ms_g, P.g0, P.gn); z(c.ms_v, P.v0, P.vn); if (P.I.luz && c.lamps) for (let i = 0; i < c.lamps.length; i += 7) if (Math.abs(c.lamps[i + 1] - P.y - P.I.luz[1]) < .1 && hyp(c.lamps[i] - P.x - Math.sin(P.yaw) * P.I.luz[0], c.lamps[i + 2] - P.z - Math.cos(P.yaw) * P.I.luz[0]) < .2) c.lamps[i + 3] = 0; G.gfx.sd = true; }
  geom(n, v) { const k = n + v; if (this.geo[k]) return this.geo[k]; const g = G.gfx, L = (this.lib = this.lib || {}), l = L[n] || (L[n] = buildLib([n])[n]), p = l[v % l.length]; return this.geo[k] = { s: p.s ? g.geo(p.s) : null, g: p.g ? g.geo(p.g) : null }; }
  // solta um objeto preso no chão: vira corpo físico
  soltar(P, vx = 0, vy = 0, vz = 0, spin = 0) {
    if (!P.col) return null; this.hide(P); this.rm(P.col); P.col = null; const o = this.obj(P.n, P.v, P.x, P.y, P.z, Y(P.yaw), P.sc); o.body.setLinvel(V(vx, vy, vz), true); if (spin) o.body.setAngvel(V(vz * spin, (Math.random() - .5) * 2, -vx * spin), true); if (P.I.agua && P.n === 'hidrante') ev('jato', P.x, P.y, P.z); if (P.I.luz) ev('faisca', P.x, P.y + P.I.h * .9, P.z, 10); ev('quebraProp', P); return o; }
  obj(n, v, x, y, z, q, sc = 1, I = PINFO[n]) {
    if (this.objs.length >= this.maxObj) { let k = 0, bd = -1; const p = G.cam ? G.cam.p : [x, y, z]; this.objs.forEach((o, i) => { const d = (o.age > 6 ? 40 : 0) + hyp(o.x - p[0], o.z - p[2]); if (d > bd) { bd = d; k = i; } }); this.kill(k); }
    const b = this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation(q).setLinearDamping(.12).setAngularDamping(.5).setCcdEnabled(I.m < 30)); const [d, h] = this.propDesc(I, sc); d.setTranslation(0, h, 0).setMass(I.m).setFriction(.7).setRestitution(.18).setCollisionGroups(gm(GR.ENTULHO, GR.TUDO)); this.w.createCollider(d, b); const ge = this.geom(n, v), g = G.gfx, ms = []; for (const [m, mt, dm] of [[ge.s, g.M.obj, g.M.depth], [ge.g, g.M.foliageObj || g.M.obj, g.M.depth]]) if (m) { const a = new THREE.Mesh(m, mt), s = new THREE.Mesh(m, dm); for (const q of [a, s]) { q.matrixAutoUpdate = false; ms.push(q); } a.renderOrder = 1; g.scene.add(a); g.shDyn.add(s); }
    const o = { t: 'obj', n, I, body: b, ms, sc, age: 0, x, y, z, hp: I.boom ? 30 : 40 }; this.tag(b, o); this.objs.push(o); return o; }
  kill(i) { const o = typeof i === 'number' ? this.objs[i] : i; const k = this.objs.indexOf(o); if (k < 0) return; this.objs.splice(k, 1); this.untag(o.body); this.w.removeRigidBody(o.body); for (const m of o.ms) m.parent.remove(m); if (o.off) o.off(); }
  syncObjs(dt) { const M = this.M4 || (this.M4 = new THREE.Matrix4()), q = this.Q4 || (this.Q4 = new THREE.Quaternion()), p = this.P3 || (this.P3 = new THREE.Vector3()), s = this.S3 || (this.S3 = new THREE.Vector3()); for (let i = this.objs.length - 1; i >= 0; i--) { const o = this.objs[i]; o.age += dt; if (o.body.isSleeping() && o.ok) continue; const t = o.body.translation(), r = o.body.rotation(); o.x = t.x; o.y = t.y; o.z = t.z; if (t.y < -40 || (o.vida && o.age > o.vida)) { this.kill(i); continue; } M.compose(p.set(t.x, t.y, t.z), q.set(r.x, r.y, r.z, r.w), s.set(o.sc, o.sc, o.sc)); for (const m of o.ms) { m.matrix.copy(M); m.matrixWorldNeedsUpdate = true; } if (o.sync) o.sync(o, M); o.ok = 1; if (t.y < .1 && this.world.terrain(t.x, t.z) < -.2) { const v = o.body.linvel(), k = clamp(-t.y / .6, 0, 1.4); o.body.setLinvel(V(v.x * .97, v.y * .9 + k * (o.I.m > 200 ? .06 : .3), v.z * .97), true); } } }
}
