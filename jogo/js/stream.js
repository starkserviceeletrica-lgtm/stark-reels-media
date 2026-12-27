// Carrega e descarrega o mundo em volta do jogador. Perto: pedaços de 128 m (0 = tudo, 1 = médio).
// Longe: blocos de 512 m (nível 1), blocos de 1 km com casas em caixa (nível 2) e o mapa inteiro numa malha só (nível 3).
import * as THREE from '../lib/three.min.js';
import { W, chave } from './worlddef.js';
import { hyp } from './util.js';
// os trabalhadores começam cedo, com uma cópia do mundo recém-lido
export const trabalhadores = (n, cru) => Array.from({ length: n }, () => { const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); w.postMessage({ t: 'init', bin: cru }); return w; });
const LADO = [1, 4, 8], IDS = (nv, sx, sz) => nv * 65536 + chave(sx, sz);
export class Stream {
  constructor(gfx, tr, o = {}) {
    this.g = gfx; this.map = new Map(); this.req = new Map(); this.sec = new Map(); this.lon = []; this.onChunk = o.onChunk || (() => { }); this.offChunk = o.offChunk || (() => { }); this.up = []; this.id = 0; this.W = tr; this.oc = tr.map(() => 0); this.max = 2; this.fsec = 0; this.pend = 1; this.mudou = false;
    tr.forEach((w, i) => { w.onmessage = e => this.msg(e.data, i); w.onerror = e => { this.err = e.message || 'worker'; console.error('worker', e.message, e.filename, e.lineno); }; }); tr[0].postMessage({ t: 'telhados' }); tr[0].postMessage({ t: 'mundo' }); tr[tr.length - 1].postMessage({ t: 'lamps' });
  }
  msg(m, i) { if (m.k === 'chunk') { this.oc[i]--; this.up.push(m); } else if (m.k === 'far') { if (m.nv < 3) { this.oc[i]--; this.fsec--; } this.lon.push(m); } else if (m.k === 'lamps') { this.g.lights.setStatic(this.g.scene, m.L); this.lampsOk = true; } else if (m.k === 'telhados') { this.g.jan.telhados(m.T); this.tetoOk = true; } }
  manda(o) { let i = 0; for (let k = 1; k < this.W.length; k++) if (this.oc[k] < this.oc[i]) i = k; this.oc[i]++; this.W[i].postMessage(o); }
  // blocos de longe
  poeSec(m) { const g = this.g, M = g.M, k = IDS(m.nv, m.sx || 0, m.sz || 0), s = m.nv === 3 ? { nv: 3, ms: [] } : this.sec.get(k); if (!s) return; s.ok = true; const add = (d, mt, ro) => { if (!d) return; const o = new THREE.Mesh(g.geo(d, d.chk), mt); for (const a of [...Object.values(o.geometry.attributes), o.geometry.index]) a.onUpload(solta); o.matrixAutoUpdate = false; o.renderOrder = ro; g.scene.add(o); s.ms.push(o); }; add(m.t, m.nv === 1 ? M.terrain : M.aerea, 30 + m.nv); add(m.s, M.solid, 27 + m.nv); add(m.f, M.facade, 25 + m.nv); this.mudou = true; }
  tiraSec(k, s) { for (const o of s.ms) { this.g.scene.remove(o); o.geometry.dispose(); } this.sec.delete(k); this.mudou = true; }
  longe(x, z) {
    const q = this.g.q, F = []; for (const nv of [1, 2]) { const L = LADO[nv] * W.CH, r = nv === 1 ? q.r2 : q.r3, n = Math.ceil(W.NC / LADO[nv]), a = v => Math.floor((v + W.HALF) / L); for (let i = Math.max(0, a(x - r)); i <= Math.min(n - 1, a(x + r)); i++) for (let j = Math.max(0, a(z - r)); j <= Math.min(n - 1, a(z + r)); j++) { const k = IDS(nv, i, j); if (this.sec.has(k)) continue; const d = this.dist(i, j, L, x, z); if (d < r) F.push([d + (nv === 2 ? 350 : 0), nv, i, j, k]); } }
    for (const [k, s] of this.sec) if (this.dist(s.sx, s.sz, LADO[s.nv] * W.CH, x, z) > (s.nv === 1 ? q.r2 + 160 : q.r3 + 260)) this.tiraSec(k, s); F.sort((a, b) => a[0] - b[0]); for (const [, nv, sx, sz, k] of F) { if (this.fsec >= this.W.length || Math.min(...this.oc) > 0) break; this.sec.set(k, { nv, sx, sz, ms: [], ok: false }); this.fsec++; this.manda({ t: 'far', nv, sx, sz, F: q.F || 1 }); } this.faltaLonge = F.length + this.fsec;
  }
  // que nível aparece em cada pedaço; bloco inteiro escondido nem é desenhado
  mascara() { this.mudou = false; const m = this.g.mask, D = m.image.data, N = W.NC; D.fill(3); for (const nv of [2, 1]) for (const s of this.sec.values()) if (s.ok && s.nv === nv) { const L = LADO[nv]; for (let j = s.sz * L; j < Math.min(N, s.sz * L + L); j++) for (let i = s.sx * L; i < Math.min(N, s.sx * L + L); i++) D[j * N + i] = nv; } for (const c of this.map.values()) D[c.cz * N + c.cx] = 0; m.needsUpdate = true;
    for (const s of this.sec.values()) if (s.ok) { const L = LADO[s.nv]; let v = false; for (let j = s.sz * L; j < Math.min(N, s.sz * L + L) && !v; j++) for (let i = s.sx * L; i < Math.min(N, s.sx * L + L); i++) if (D[j * N + i] === s.nv) { v = true; break; } for (const o of s.ms) o.visible = v; } }
  key(cx, cz) { return chave(cx, cz); }
  dist(i, j, L, x, z) { const x0 = i * L - W.HALF, z0 = j * L - W.HALF; return hyp(Math.max(x0 - x, 0, x - x0 - L), Math.max(z0 - z, 0, z - z0 - L)); }
  update(x, z, all) {
    const q = this.g.q, H = 26; let n = 0; while (this.up.length && (all || n < 1)) { this.install(this.up.shift()); n++; } while (this.lon.length && (all || n < 1)) { this.poeSec(this.lon.shift()); n++; }
    const cx0 = Math.floor((x + W.HALF) / W.CH), cz0 = Math.floor((z + W.HALF) / W.CH), R = Math.ceil((q.r1 + H) / W.CH) + 1; const L = []; for (let cx = cx0 - R; cx <= cx0 + R; cx++) for (let cz = cz0 - R; cz <= cz0 + R; cz++) { if (cx < 0 || cz < 0 || cx >= W.NC || cz >= W.NC) continue; const k = chave(cx, cz), d = this.dist(cx, cz, W.CH, x, z), c = this.map.get(k), cur = c ? c.lod : 9; let l = d < q.r0 + (cur === 0 ? H : 0) ? 0 : d < q.r1 + (cur <= 1 ? H : 0) ? 1 : 9; if (l !== cur && l < 9 && this.req.get(k) !== l) L.push([d + (l === 1 && cur === 0 ? 400 : 0), cx, cz, l]); }
    for (const [k, c] of this.map) if (this.dist(c.cx, c.cz, W.CH, x, z) > q.r1 + H) this.drop(k, c); L.sort((a, b) => a[0] - b[0]); for (const [, cx, cz, l] of L) { if (Math.min(...this.oc) >= this.max) break; this.req.set(chave(cx, cz), l); this.manda({ t: 'chunk', cx, cz, lod: l, F: q.F || 1, id: ++this.id }); } this.pend = L.length + this.up.length + this.oc.reduce((a, b) => a + b, 0) - this.fsec; if (!L.length) this.longe(x, z); if (this.mudou) this.mascara(); return this.pend;
  }
  install(m) {
    const g = this.g, M = g.M, k = this.key(m.cx, m.cz), old = this.map.get(k); if (this.req.get(k) === m.lod) this.req.delete(k); const c = m; c.ms = []; const add = (d, mt, ro, dm) => { if (!d || !d.idx.length) return null; const ge = g.geo(d), o = new THREE.Mesh(ge, mt); o.matrixAutoUpdate = false; o.renderOrder = ro; g.scene.add(o); c.ms.push(o); if (dm) { const s = new THREE.Mesh(ge, dm); s.matrixAutoUpdate = false; g.shStat.add(s); c.ms.push(s); } return o; };
    c.mt = add(m.t, M.terrain, m.lod ? 12 : 11, M.depth); c.ms_s = add(m.s, M.solid, m.lod ? 6 : 5, M.depth); c.ms_f = add(m.f, M.facade, m.lod ? 4 : 3, M.depth); c.ms_g = add(m.g, M.foliage, m.lod ? 21 : 20, M.depthLeaf); if (m.d) { const i0 = c.ms.length; c.ms_d = add(m.d, M.solid, 6, M.depth); c.den = c.ms.slice(i0); if (m.tp) { c.ms_t = add(m.tp, M.solid, 6, M.depth); c.ms_t.visible = false; } } if (m.v.length && c.ms_s) { const ge = new THREE.BufferGeometry(); for (const n in c.ms_s.geometry.attributes) ge.setAttribute(n, c.ms_s.geometry.attributes[n]); ge.setIndex(new THREE.BufferAttribute(m.v, 1)); ge.boundingSphere = c.ms_s.geometry.boundingSphere; const o = new THREE.Mesh(ge, M.glass); o.matrixAutoUpdate = false; o.renderOrder = 70; g.scene.add(o); c.ms.push(o); c.ms_v = o; }
    this.map.set(k, c); if (old) this.free(old, true); else this.mudou = true; g.sd = true; g.sd1 = true; this.onChunk(c, old);
  }
  free(c, keep) { for (const o of c.ms) { o.parent.remove(o); o.geometry.dispose(); } if (!keep) this.offChunk(c); }
  drop(k, c) { this.map.delete(k); this.mudou = true; this.free(c); }
  at(x, z) { return this.map.get(this.key(Math.floor((x + W.HALF) / W.CH), Math.floor((z + W.HALF) / W.CH))); }
}
function solta() { this.array = null; } // de longe ninguém mexe nos vértices: libera a memória depois de subir para a placa
