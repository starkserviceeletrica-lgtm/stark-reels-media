// Peça repetida desenhada em lote: posição, giro, escala e cor por cópia.
import * as THREE from '../../lib/three.min.js';
export function geoInst(gfx, d, at) { const g0 = gfx.geo(d), g = new THREE.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); g.instanceCount = 0; const A = {}; for (const [k, n, cap] of at) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); A[k] = a; } return [g, A]; }
export class Inst {
  constructor(gfx, d, o = {}) { this.cap = o.cap || 64; const c = this.cap, [g, A] = geoInst(gfx, d, [['iA', 4, c], ['iB', 4, c], ['iC', 3, c]]); this.g = g; this.a = A.iA; this.b = A.iB; this.c = A.iC; const m = this.m = new THREE.Mesh(g, o.mat || gfx.M.inst); m.frustumCulled = false; m.renderOrder = o.ord ?? 0; m.visible = false; gfx.scene.add(m); if (o.sombra !== 0) { const s = this.s = new THREE.Mesh(g, gfx.M.depthInst); s.frustumCulled = false; s.visible = false; gfx.shDyn.add(s); } this.n = 0; }
  begin() { this.n = 0; }
  add(x, y, z, q, s = 1, r = 1, g = 1, b = 1) { if (this.n >= this.cap) return; const i = this.n++, a = this.a.array, k = this.b.array, c = this.c.array, j = i * 4, l = i * 3; a[j] = x; a[j + 1] = y; a[j + 2] = z; a[j + 3] = s; k[j] = q[0]; k[j + 1] = q[1]; k[j + 2] = q[2]; k[j + 3] = q[3]; c[l] = r; c[l + 1] = g; c[l + 2] = b; }
  end() { const n = this.n, v = n > 0; this.g.instanceCount = n; this.m.visible = v; if (this.s) this.s.visible = v; if (v) for (const x of [this.a, this.b, this.c]) { x.clearUpdateRanges(); x.addUpdateRange(0, n * x.itemSize); x.needsUpdate = true; } }
}
