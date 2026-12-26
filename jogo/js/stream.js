// Carrega e descarrega o mundo em volta do jogador, com três níveis de detalhe.
import * as THREE from '../lib/three.min.js';
import { W } from './worlddef.js';
import { clamp, hyp } from './util.js';
export class Stream {
  constructor(gfx, bin, o = {}) {
    this.g = gfx; this.map = new Map(); this.req = new Map(); this.far = []; this.ready = false; this.onChunk = o.onChunk || (() => {}); this.offChunk = o.offChunk || (() => {}); this.up = []; this.id = 0; this.farN = 0; const n = o.workers || 1; this.W = []; for (let i = 0; i < n; i++) { const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => this.msg(e.data); w.onerror = e => { this.err = e.message || 'worker'; console.error('worker', e.message, e.filename, e.lineno); }; const b = i === n - 1 && !o.keep ? bin : bin.slice(0); w.postMessage({ t: 'init', bin: b }, [b]); this.W.push(w); } this.W[0].postMessage({ t: 'far' }); this.nw = 0; this.busy = 0; this.max = n * 2;
  }
  msg(m) { if (m.k === 'chunk') { this.busy--; this.up.push(m); } else if (m.k === 'far') this.addFar(m); else if (m.k === 'lamps') { this.g.lights.setStatic(this.g.scene, m.L); this.lampsOk = true; } }
  addFar(m) { const g = this.g, M = g.M, add = (d, mt, ro) => { if (!d) return; const o = new THREE.Mesh(g.geo(d, d.chk), mt); o.matrixAutoUpdate = false; o.renderOrder = ro; g.scene.add(o); this.far.push(o); }; add(m.t, M.terrain, 30); add(m.s, M.solid, 31); add(m.f, M.facade, 29); this.farN++; }
  key(cx, cz) { return cx * 64 + cz; }
  want(cx, cz, x, z) { const x0 = cx * W.CH - W.HALF, z0 = cz * W.CH - W.HALF, dx = Math.max(x0 - x, 0, x - x0 - W.CH), dz = Math.max(z0 - z, 0, z - z0 - W.CH); return hyp(dx, dz); }
  update(x, z, all) {
    const q = this.g.q, H = 26; let n = 0; while (this.up.length && (all || n < 1)) { this.install(this.up.shift()); n++; }
    const cx0 = Math.floor((x + W.HALF) / W.CH), cz0 = Math.floor((z + W.HALF) / W.CH), R = Math.ceil((q.r1 + H) / W.CH) + 1; const L = []; for (let cx = cx0 - R; cx <= cx0 + R; cx++) for (let cz = cz0 - R; cz <= cz0 + R; cz++) { if (cx < 0 || cz < 0 || cx >= W.NC || cz >= W.NC) continue; const d = this.want(cx, cz, x, z), c = this.map.get(this.key(cx, cz)), cur = c ? c.lod : 9; let l = d < q.r0 + (cur === 0 ? H : 0) ? 0 : d < q.r1 + (cur <= 1 ? H : 0) ? 1 : 9; if (l !== cur && l < 9 && this.req.get(this.key(cx, cz)) !== l) L.push([d + (l === 1 && cur === 0 ? 400 : 0), cx, cz, l]); }
    for (const [k, c] of this.map) if (this.want(c.cx, c.cz, x, z) > q.r1 + H) this.drop(k, c); L.sort((a, b) => a[0] - b[0]); for (const [, cx, cz, l] of L) { if (this.busy >= this.max) break; const k = this.key(cx, cz); this.req.set(k, l); this.busy++; this.W[this.nw++ % this.W.length].postMessage({ t: 'chunk', cx, cz, lod: l, id: ++this.id }); } this.pend = L.length + this.up.length + this.busy; return this.pend;
  }
  install(m) {
    const g = this.g, M = g.M, k = this.key(m.cx, m.cz), old = this.map.get(k); if (this.req.get(k) === m.lod) this.req.delete(k); const c = m; c.ms = []; const add = (d, mt, ro, dm) => { if (!d || !d.idx.length) return null; const ge = g.geo(d), o = new THREE.Mesh(ge, mt); o.matrixAutoUpdate = false; o.renderOrder = ro; g.scene.add(o); c.ms.push(o); if (dm) { const s = new THREE.Mesh(ge, dm); s.matrixAutoUpdate = false; g.shStat.add(s); c.ms.push(s); } return o; };
    c.mt = add(m.t, M.terrain, m.lod ? 12 : 11, M.depth); c.ms_s = add(m.s, M.solid, m.lod ? 6 : 5, M.depth); c.ms_f = add(m.f, M.facade, m.lod ? 4 : 3, M.depth); c.ms_g = add(m.g, M.foliage, m.lod ? 21 : 20, M.depthLeaf); if (m.d) { const i0 = c.ms.length; c.ms_d = add(m.d, M.solid, 6, M.depth); c.den = c.ms.slice(i0); if (m.tp) { c.ms_t = add(m.tp, M.solid, 6, M.depth); c.ms_t.visible = false; } } if (m.v.length && c.ms_s) { const ge = new THREE.BufferGeometry(); for (const n in c.ms_s.geometry.attributes) ge.setAttribute(n, c.ms_s.geometry.attributes[n]); ge.setIndex(new THREE.BufferAttribute(m.v, 1)); ge.boundingSphere = c.ms_s.geometry.boundingSphere; const o = new THREE.Mesh(ge, M.glass); o.matrixAutoUpdate = false; o.renderOrder = 70; g.scene.add(o); c.ms.push(o); c.ms_v = o; }
    this.map.set(k, c); if (old) this.free(old, true); this.setMask(m.cx, m.cz, 0); g.sd = true; g.sd1 = true; this.onChunk(c, old);
  }
  free(c, keep) { for (const o of c.ms) { o.parent.remove(o); o.geometry.dispose(); } if (!keep) this.offChunk(c); }
  drop(k, c) { this.map.delete(k); this.setMask(c.cx, c.cz, 255); this.free(c); }
  setMask(cx, cz, v) { if (cx + cz === 0) return; const m = this.g.mask; m.image.data[cz * 48 + cx] = v; m.needsUpdate = true; }
  at(x, z) { return this.map.get(this.key(Math.floor((x + W.HALF) / W.CH), Math.floor((z + W.HALF) / W.CH))); }
}
