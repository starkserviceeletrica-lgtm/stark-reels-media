// Mapa e radar: fundo pintado, ruas e prédios em traço, rota e marcas.
import { edges, buildings, toWorld, W, chave, AIRPORT } from '../worlddef.js';
import { REAL, contornos } from '../real.js';
import { G } from '../game/g.js';
import { hyp, clamp } from '../util.js';
import { LUG, paraFora } from '../lugares.js';
import { PLANTA } from '../colegio.js';
const CEL = 512, COR = { rua: '#ffffff', avenida: '#fff3cf', rodovia: '#ffd98a', terra: '#cda877', ponte: '#ffe7b5', pista: '#8f959a', r5: '#ffffff', r7: '#ffffff', r10: '#fff3cf' }, BORDA = 'rgba(60,52,44,.55)';
export class Mapa {
  constructor() {
    this.img = new Image(); this.img.src = './assets/mapa.jpg'; this.c = new Map(); const cel = (x, z) => { const i = Math.floor((x + W.HALF) / CEL), j = Math.floor((z + W.HALF) / CEL), k = i * 64 + j; let q = this.c.get(k); if (!q) this.c.set(k, q = { r: {}, p: new Path2D(), n: 0, i, j }); return q; };
    for (const e of edges) { const P = e.pts; if (!P || P.length < 2) continue; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[2]); d = Math.max(d, p[2]); } const f = new Path2D(); f.moveTo(P[0][0], P[0][2]); for (let i = 1; i < P.length; i++) f.lineTo(P[i][0], P[i][2]); for (let x = Math.floor((a + W.HALF) / CEL); x <= Math.floor((c + W.HALF) / CEL); x++) for (let z = Math.floor((b + W.HALF) / CEL); z <= Math.floor((d + W.HALF) / CEL); z++) { const q = cel(x * CEL - W.HALF + 1, z * CEL - W.HALF + 1); (q.r[e.cid ? (e.t.h > 4.4 ? 'r10' : e.t.h > 3 ? 'r7' : 'r5') : e.type] ||= new Path2D()).addPath(f); } }
    for (const b of buildings) { if (!b || b.pol) continue; const q = cel(b.x, b.z), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => toWorld(b, u * b.w / 2, v * b.d / 2)); q.p.moveTo(...P[0]); for (let i = 1; i < P.length; i++) q.p.lineTo(...P[i]); q.p.closePath(); q.n++; } this.cel = cel; }
  // as casas de verdade só são desenhadas quando o mapa chega perto delas
  casas(q) { if (q.ok) return; q.ok = 1; const n = CEL / W.CH; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (const R of REAL) contornos(R, chave(q.i * n + a, q.j * n + b), P => { q.p.moveTo(...P[0]); for (let i = 1; i < P.length; i++) q.p.lineTo(...P[i]); q.p.closePath(); q.n++; }); }
  // o colégio é uma construção à parte: entra no desenho assim que o lugar dele é conhecido
  escola() { const f = LUG.colegio; if (!f || this.esc) return; this.esc = 1; const q = this.cel(f.x, f.z); for (const [a, b, c, d] of PLANTA) { [[a, c], [b, c], [b, d], [a, d]].forEach((p, i) => q.p[i ? 'lineTo' : 'moveTo'](...paraFora(f, ...p))); q.p.closePath(); q.n++; } }
  // desenha centrado em (cx,cz); esc = px por metro; rot em rad; oy = onde fica o centro na altura
  pinta(c, w, h, cx, cz, esc, rot, oy = .5, rota) {
    this.escola();
    const X = w / 2, Y = h * oy; this.t = [X, Y, cx, cz, esc, Math.cos(rot), Math.sin(rot)]; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1c5c76'; c.fillRect(0, 0, w, h); const k = Math.cos(rot) * esc, s = Math.sin(rot) * esc; const T = () => c.setTransform(k, s, -s, k, X - cx * k + cz * s, Y - cx * s - cz * k); T(); /* para lá da borda do mapa: terra a oeste e nas pontas norte e sul, mar a leste */ c.fillStyle = '#aebb68'; const H = W.HALF, F = 9000; c.fillRect(-H - F, -H - F, F + 2, 2 * (H + F)); c.fillRect(-H, -H - F, H - 1570, F + 2); c.fillRect(-H, H - 2, H - 2140, F); if (this.img.complete && this.img.naturalWidth) { c.imageSmoothingEnabled = true; c.drawImage(this.img, -W.HALF, -W.HALF, W.SIZE, W.SIZE); }
    const R = Math.hypot(w, h) / esc * .62, Q = []; for (let i = Math.floor((cx - R + W.HALF) / CEL); i <= Math.floor((cx + R + W.HALF) / CEL); i++) for (let j = Math.floor((cz - R + W.HALF) / CEL); j <= Math.floor((cz + R + W.HALF) / CEL); j++) { const q = this.c.get(i * 64 + j); if (q) Q.push(q); } if (esc > .16) { c.fillStyle = esc > .4 ? '#b9ab96' : '#c4b7a2'; for (const q of Q) { this.casas(q); if (q.n) c.fill(q.p); } }
    c.lineCap = 'round'; c.lineJoin = 'round'; const L = [['terra', 5], ['r5', 5], ['r7', 7], ['r10', 10.5], ['rua', 9], ['avenida', 15], ['ponte', 11], ['rodovia', 11]], mn = 1.1 / esc; if (esc > .22) for (const [t, l] of L) { c.lineWidth = Math.max(l, mn * 1.6) + 2 / esc * .9; c.strokeStyle = BORDA; for (const q of Q) if (q.r[t]) c.stroke(q.r[t]); } for (const [t, l] of L) { if (esc < .09 && (t === 'rua' || t === 'r5' || t === 'r7')) continue; c.lineWidth = Math.max(l, mn); c.strokeStyle = COR[t]; for (const q of Q) if (q.r[t]) c.stroke(q.r[t]); }
    if (rota && rota.length > 1) { c.beginPath(); c.moveTo(rota[0][0], rota[0][1]); for (const p of rota) c.lineTo(p[0], p[1]); c.lineWidth = Math.max(10, 4.5 / esc); c.strokeStyle = '#ff5a3c'; c.stroke(); } c.setTransform(1, 0, 0, 1, 0, 0); }
  pt(x, z) { const [X, Y, cx, cz, e, k, s] = this.t, a = (x - cx) * e, b = (z - cz) * e; return [X + a * k - b * s, Y + a * s + b * k]; }
  inv(px, py) { const [X, Y, cx, cz, e, k, s] = this.t, a = (px - X) / e, b = (py - Y) / e; return [cx + a * k + b * s, cz - a * s + b * k]; }
}
void AIRPORT; void G; void hyp; void clamp;
// marca com símbolo simples
export function marca(c, x, y, r, cor, f = 'bola', dir = 0) {
  c.save(); c.translate(x, y); c.lineWidth = Math.max(1.5, r * .28); c.strokeStyle = 'rgba(11,20,22,.9)'; c.fillStyle = cor; c.beginPath(); if (f === 'seta') { c.rotate(dir); c.moveTo(0, -r * 1.45); c.lineTo(r, r); c.lineTo(0, r * .5); c.lineTo(-r, r); c.closePath(); } else if (f === 'casa') { c.rect(-r * .8, -r * .8, r * 1.6, r * 1.6); } else if (f === 'los') { c.moveTo(0, -r * 1.2); c.lineTo(r * 1.2, 0); c.lineTo(0, r * 1.2); c.lineTo(-r * 1.2, 0); c.closePath(); } else c.arc(0, 0, r, 0, 7); c.stroke(); c.fill(); c.restore(); }
