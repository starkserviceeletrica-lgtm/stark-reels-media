// Gera assets/world.bin: relevo com erosão hidráulica, estradas assentadas, camadas de solo. node tools/bake_world.mjs
import fs from 'node:fs'; import zlib from 'node:zlib';
import * as D from '../js/worlddef.js'; import { clamp, lerp, sstep, Rng, fbm2, noise2, catmull, hyp, inPoly, polySD, hash01 } from '../js/util.js'; import { realNos, foraReal, naReal, VIA } from '../js/real.js';
const { W } = D, N = W.HN, G = W.HG, half = W.HALF; const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
const H = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = D.rawHeight(i * G - half, j * G - half); log('relevo bruto');
// ---- erosão por gotas
{ const r = new Rng(5), er = Float32Array.from(H); const drops = 520000; let k = 0;
  const hg = (x, z) => { const i = x | 0, j = z | 0, u = x - i, v = z - j, q = j * N + i, a = er[q], b = er[q + 1], c = er[q + N], d = er[q + N + 1]; return [a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v, (b - a) * (1 - v) + (d - c) * v, (c - a) * (1 - u) + (d - b) * u]; };
  for (let n = 0; n < drops; n++) {
    let x = r.f(60, 700), z = r.f(110, 760); if (H[(z | 0) * N + (x | 0)] < 24) continue; k++;
    let dx = 0, dz = 0, sp = 1, wa = 1, sed = 0;
    for (let s = 0; s < 64; s++) {
      const [h, gx, gz] = hg(x, z); dx = dx * .1 - gx * .9; dz = dz * .1 - gz * .9; const l = hyp(dx, dz); if (l < 1e-6) break; dx /= l; dz /= l; const nx = x + dx, nz = z + dz; if (nx < 2 || nz < 2 || nx > N - 3 || nz > N - 3) break;
      const h2 = hg(nx, nz)[0], dh = h2 - h, cap = Math.max(-dh, .04) * sp * wa * 5, i = x | 0, j = z | 0, u = x - i, v = z - j, q = j * N + i;
      if (sed > cap || dh > 0) { const dep = dh > 0 ? Math.min(dh, sed) : (sed - cap) * .3; sed -= dep; er[q] += dep * (1 - u) * (1 - v); er[q + 1] += dep * u * (1 - v); er[q + N] += dep * (1 - u) * v; er[q + N + 1] += dep * u * v; }
      else { const e = Math.min((cap - sed) * .28, -dh); sed += e; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const w = Math.max(0, 2.3 - Math.sqrt(a * a + b * b)) / 14.2; er[q + b * N + a] -= e * w; } }
      sp = Math.sqrt(Math.max(0, sp * sp - dh * 4)); wa *= .985; x = nx; z = nz;
    }
  }
  for (let q = 0; q < N * N; q++) { const m = sstep(16, 40, H[q]); H[q] = lerp(H[q], er[q], m); } log('erosão', k);
}
// ---- cidade, porto e aeroporto; depois os rios
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * G - half, z = j * G - half, q = j * N + i; H[q] = D.flatten(x, z, H[q]); }
log('planos');
for (const { p: R, w0, w1, y0, y1 } of D.RIOS) { let S = [0]; for (let i = 1; i < R.length; i++) S.push(S[i - 1] + hyp(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])); const L = S[S.length - 1];
  for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], t = S[i] / L, w = lerp(w0, w1, t) * (1 + .18 * Math.sin(S[i] / 90) * sstep(1, .8, t)), y = lerp(y0, y1, sstep(0, .42, t)), rad = w + 90;
    const i0 = Math.floor((Math.min(a[0], b[0]) - rad + half) / G), i1 = Math.ceil((Math.max(a[0], b[0]) + rad + half) / G), j0 = Math.floor((Math.min(a[1], b[1]) - rad + half) / G), j1 = Math.ceil((Math.max(a[1], b[1]) + rad + half) / G);
    for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let ii = Math.max(0, i0); ii <= Math.min(N - 1, i1); ii++) { const x = ii * G - half, z = j * G - half, dx = b[0] - a[0], dz = b[1] - a[1]; let u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); const ds = hyp(a[0] + dx * u - x, a[1] + dz * u - z) + 6 * noise2(x / 34, z / 34, 77); if (ds > rad || polySD(x, z, D.CITY_POLY) < 2) continue; const k = sstep(w * .45, w + 62, ds), q = j * N + ii, h = Math.min(H[q], lerp(y, Math.max(H[q], y), k)); H[q] = h; } }
  log('rio'); }
// ---- cidades de verdade: relevo medido, exatamente reto em cada quadro de 8 m para o chão das ruas encaixar
const ler = f => JSON.parse(fs.readFileSync(new URL('./cidade/' + f + '.json', import.meta.url))), cidades = ['vitoria', 'jussaral'].map(ler), relevos = cidades.map(c => { const r = ler(c.nome + '_relevo'); for (let i = 0; i < r.h.length; i++) if (i % r.nx) r.h[i] += r.h[i - 1]; return r; }); const RS = cidades.map(c => realNos(c, D.nodes, D.NAMED));
const relevoEm = (r, x, z) => { const fx = clamp((x - r.x0) / 8, 0, r.nx - 1.001), fz = clamp((z - r.z0) / 8, 0, r.nz - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, q = j * r.nx + i, a = r.h[q], b = r.h[q + 1], c = r.h[q + r.nx], d = r.h[q + r.nx + 1]; return (u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v)) / 40; };
for (let k9 = 0; k9 < relevos.length; k9++) { const r = relevos[k9], mk = RS[k9].mask, X1 = r.x0 + (r.nx - 1) * 8, Z1 = r.z0 + (r.nz - 1) * 8; for (let j = Math.ceil((r.z0 + half) / G); j <= (Z1 + half) / G; j++) for (let i = Math.max(0, Math.ceil((r.x0 + half) / G)); i <= (X1 + half) / G; i++) { const x = i * G - half, z = j * G - half, d = polySD(x, z, mk); if (d > 176) continue; const q = j * N + i, h = relevoEm(r, x, z); H[q] = d < 12 ? h : lerp(h, Math.max(H[q], 3), sstep(12, 176, d + 14 * noise2(x / 60, z / 60, 91) * sstep(12, 60, d))); } } log('cidades de verdade');
// ---- estradas: perfil suave, aterro, pontes
const hAt = (x, z) => { const fx = clamp((x + half) / G, 0, N - 1.001), fz = clamp((z + half) / G, 0, N - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, q = j * N + i; return (H[q] * (1 - u) + H[q + 1] * u) * (1 - v) + (H[q + N] * (1 - u) + H[q + N + 1] * u) * v; };
const NY = {}; const nodeOf = k => typeof k === 'number' ? k : D.NAMED[k];
for (const o of D.OUT) for (const k of [o[0], o[1]]) { const n = D.nodes[nodeOf(k)]; NY[n.id] = n.cid ? hAt(n.x, n.z) + VIA : n.city ? W.CITY_Y : Math.max(hAt(n.x, n.z) + .2, 3.2); }
NY[D.NAMED.aero] = 7.2; NY[D.NAMED.porto1] = NY[D.NAMED.porto2] = 4.3; NY[D.NAMED.molhe] = 2.8; NY[D.NAMED.cais] = 3.4;
const bracos = {}; for (const o of D.OUT) for (const k of [o[0], o[1]]) { const i = nodeOf(k); bracos[i] = (bracos[i] || 0) + 1; } const trevo = n => !n.cid && !n.city && bracos[n.id] > 2; // onde três estradas se juntam o chão é um patamar só
const roads = D.OUT.map(o => {
  const A = D.nodes[nodeOf(o[0])], B = D.nodes[nodeOf(o[1])]; const p2 = catmull([[A.x, A.z], ...o[3], [B.x, B.z]], 9), n = p2.length;
  let y = p2.map(p => { const h = hAt(p[0], p[1]); return h < 1.6 ? null : h + .25; }); const deck = o[2] === 'ponte' ? 13 : 8.5; const water = y.map(v => v === null);
  y = y.map(v => v === null ? deck : v); y[0] = NY[A.id]; y[n - 1] = NY[B.id]; const fixo = new Map(); if (trevo(A)) for (let i = 1, s = 0; i < n - 1; i++) { s += hyp(p2[i][0] - p2[i - 1][0], p2[i][1] - p2[i - 1][1]); fixo.set(i, NY[A.id]); if (s > 33) break; } if (trevo(B)) for (let i = n - 2, s = 0; i > 0; i--) { s += hyp(p2[i][0] - p2[i + 1][0], p2[i][1] - p2[i + 1][1]); fixo.set(i, NY[B.id]); if (s > 33) break; } for (const [i, v] of fixo) y[i] = v;
  for (let it = 0; it < (o[2] === 'ponte' ? 260 : 90); it++) { const q = y.slice(); for (let i = 1; i < n - 1; i++) { let v = (q[i - 1] + q[i] * 2 + q[i + 1]) / 4; if (water[i]) v = Math.max(v, o[2] === 'ponte' ? 6 + 8 * Math.sin(Math.PI * i / n) : 6.2); y[i] = fixo.get(i) ?? v; } }
  const mg = o[4]?.morro ? .17 : .115; for (let it = 0; it < 60; it++) { for (let i = 1; i < n - 1; i++) { const d = hyp(p2[i][0] - p2[i - 1][0], p2[i][1] - p2[i - 1][1]) * mg; if (!fixo.has(i)) y[i] = clamp(y[i], y[i - 1] - d, y[i - 1] + d); } for (let i = n - 2; i > 0; i--) { const d = hyp(p2[i][0] - p2[i + 1][0], p2[i][1] - p2[i + 1][1]) * mg; if (!fixo.has(i)) y[i] = clamp(y[i], y[i + 1] - d, y[i + 1] + d); } }
  // início colado na malha urbana
  const pts = p2.map((p, i) => [+p[0].toFixed(2), +y[i].toFixed(2), +p[1].toFixed(2)]);
  const br = pts.map(p => p[1] - hAt(p[0], p[2]) > 3.4 ? 1 : 0); return { p: pts, b: br };
});
// aterro/corte
const best = new Float32Array(N * N).fill(1e9), tgt = new Float32Array(N * N), UP = new Float32Array(N * N).fill(1e9), LO = new Float32Array(N * N).fill(-1e9);
D.OUT.forEach((o, k) => { const R = roads[k], hw = D.RT[o[2]].h + 1.2; for (let i = 1; i < R.p.length; i++) { if (R.b[i] && R.b[i - 1]) continue; const a = R.p[i - 1], b = R.p[i]; const rad = hw + clamp(Math.abs(hAt(a[0], a[2]) - a[1]) * 1.6 + 60, 40, 260);
  const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - rad + half) / G)), i1 = Math.min(N - 1, Math.ceil((Math.max(a[0], b[0]) + rad + half) / G)), j0 = Math.max(0, Math.floor((Math.min(a[2], b[2]) - rad + half) / G)), j1 = Math.min(N - 1, Math.ceil((Math.max(a[2], b[2]) + rad + half) / G));
  for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) { const x = ii * G - half, z = j * G - half, dx = b[0] - a[0], dz = b[2] - a[2]; const u = clamp(((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)), ds = hyp(a[0] + dx * u - x, a[2] + dz * u - z) - hw; if (ds > rad) continue; const q = j * N + ii, y = lerp(a[1], b[1], u) - .32, e = Math.max(0, ds - G * .7); if (ds < best[q]) { best[q] = ds; tgt[q] = y; } const up = y + e * .62 + e * e * .0052, lo = y - e * .5 - e * e * .004; if (up < UP[q]) UP[q] = up; if (lo > LO[q]) LO[q] = lo; } } });
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i; if (best[q] > 900) continue; const x = i * G - half, z = j * G - half; if (polySD(x, z, D.CITY_POLY) < 6) continue; const fr = x < -200 ? foraReal(x, z) : 1e3; if (fr < 1) continue; const h = H[q], rg = 1 + .55 * noise2(x / 23, z / 23, 311) + .3 * noise2(x / 9, z / 9, 312); let v = h; if (h > UP[q]) { const y = tgt[q]; v = Math.min(h, y + (UP[q] - y) * rg); } else if (h < LO[q]) v = LO[q]; H[q] = lerp(h, lerp(tgt[q], v, sstep(G * .5, G * .7 + 7, best[q])), sstep(1, 14, fr)); }
log('estradas');
// ---- camadas de solo: R areia, G rocha, B mata, A cultivo/terra batida
const SN = 1024, S = new Uint8Array(SN * SN * 4);
for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) {
  const x = (i + .5) / SN * W.SIZE - half, z = (j + .5) / SN * W.SIZE - half, h = hAt(x, z), e = 5, gx = hAt(x + e, z) - hAt(x - e, z), gz = hAt(x, z + e) - hAt(x, z - e), sl = hyp(gx, gz) / (2 * e); const n1 = fbm2(x / 90, z / 90, 4, 201), n2 = fbm2(x / 330, z / 330, 3, 202);
  const du = Math.exp(-(((x + 330) / 560) ** 2 + ((z + 2260) / 190) ** 2) * 1.3);
  let sand = Math.max(sstep(3.6 + n1 * 1.4, 2.3, h), sstep(.1, .3, du + n1 * .12)); const river = Math.min(...D.RIVER.filter((_, k) => k % 3 === 0).map(p => hyp(p[0] - x, p[1] - z))); if (river < 150 && z < 2200) sand *= .25; const mol = D.molheSD(x, z) < 15, rec = z > 200 && z < 1300 && Math.abs(x - D.recifeX(z)) < 15; if (mol) sand = 0; const orla = z > 60 && z < 1300 && !D.inCity(x, z) && x > D.beira(z) - 2 && x < D.coastX(z) + 12; if (orla) { const k = x - D.beira(z); sand = 1 - .92 * sstep(.12, .34, noise2(x / 21, z / 21, 401) + .35 * noise2(x / 6, z / 6, 402)) * sstep(30, 15, k + 7 * noise2(z / 31, 1, 403)); }
  let rock = Math.max(sstep(.62, .95, sl + n1 * .22), sstep(300, 390, h + n1 * 40) * .7); if (hyp(x - 1720, z + 1330) < 260) rock = Math.max(rock, sstep(.35, .7, sl)); if (mol || rec) rock = 1; if (orla) rock = 0; for (const [px, pz, r] of D.PICOS) rock = Math.max(rock, sstep(1.05, .8, hyp(x - px, z - pz) / r + n1 * .3));
  const city = D.inCity(x, z), fav = hyp(x - 330, z + 1330) < 350 ? 1 : 0;
  const ce = Math.min(-230 - x, x + 1480, z + 240, 1200 - z) + n1 * 160 + n2 * 120; let cane = h < 46 && ce > 0 ? sstep(0, 14, ce) * sstep(-.12, .06, n2 + .1 + n1 * .05) : 0;
  let forest = clamp(sstep(-.25, .3, n2 + .28 + n1 * .5) + sstep(60, 160, h) * .5 - cane * 1.4); if (river < 170) forest = Math.max(forest, .85 * sstep(-.3, .2, n1)); if (x > 1250 && z < -1000) forest *= .35; if (fav) { forest *= .25; cane = Math.max(cane, 0); }
  const flat = D.flatten(x, z, 1e4) < 1e3; if (city || flat) { forest = 0; cane = 0; rock = 0; sand = city ? 0 : sand; const rc = city && D.rioEm(x, z); if (rc && rc.m) forest = .95; } if (mol) { rock = 1; sand = forest = cane = 0; }
  if (z < -900 && z > -1050 && x > 520 && x < 1500 && !city) forest = Math.max(forest, .8 * sstep(-.35, .15, n1)); if (x < -200) { const k = sstep(-2, 26, foraReal(x, z)); sand *= k; rock *= k; forest *= k; cane *= k; } forest *= (1 - sand) * (1 - rock * .8); if (orla) forest = cane = 0; const q = (j * SN + i) * 4; S[q] = sand * 255; S[q + 1] = rock * 255; S[q + 2] = forest * 255; S[q + 3] = cane * 255;
}
log('solo');
const Hi = new Int16Array(N * N); for (let q = 0; q < N * N; q++) Hi[q] = Math.round(clamp(H[q], -32, 800) / .025);
// delta por linha para comprimir melhor; planos de byte separados
const dl = new Uint8Array(N * N * 2); for (let j = 0; j < N; j++) { let p = 0, pp = 0; for (let i = 0; i < N; i++) { const v = Hi[j * N + i], up = j ? Hi[(j - 1) * N + i] : 0, ul = j && i ? Hi[(j - 1) * N + i - 1] : 0, pred = i ? (j ? p + up - ul : p) : up; const d = (v - pred) & 0xffff; const zz = ((d << 1) ^ (d & 0x8000 ? 0xffff : 0)) & 0xffff; dl[j * N + i] = zz & 255; dl[N * N + j * N + i] = zz >> 8; p = v; } }
const sp = new Uint8Array(SN * SN * 4); for (let c = 0; c < 4; c++) for (let j = 0; j < SN; j++) { let p = 0; for (let i = 0; i < SN; i++) { const v = S[(j * SN + i) * 4 + c] >> 2; sp[c * SN * SN + j * SN + i] = (v - p) & 255; p = v; } }
const js = Buffer.from(JSON.stringify({ roads, SN, cidades })); const head = Buffer.alloc(8); head.writeUInt32LE(js.length, 0); head.writeUInt32LE(SN, 4);
const out = zlib.gzipSync(Buffer.concat([head, js, Buffer.from(dl), Buffer.from(sp)]), { level: 9 }); fs.writeFileSync(new URL('../assets/world.bin', import.meta.url), out); log('world.bin', (out.length / 1024).toFixed(0) + ' KB', 'max', Math.max(...Array.from({ length: 1000 }, (_, i) => H[Math.floor(i / 1000 * N * N)])).toFixed(0));
if (process.argv[2]) { // prévia
  const P = 768, buf = Buffer.alloc(P * P * 3); for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) { const x = (i + .5) / P * W.SIZE - half, z = (j + .5) / P * W.SIZE - half, h = hAt(x, z), e = 8, gx = hAt(x + e, z) - hAt(x - e, z), gz = hAt(x, z + e) - hAt(x, z - e), sh = clamp(.75 - (gx * .6 + gz * .5) / 12, .25, 1.3), si = (Math.floor(j / P * SN) * SN + Math.floor(i / P * SN)) * 4; let c = h < 0 ? [20, 90 + Math.max(-90, h * 9), 140 + Math.max(-100, h * 6)] : [120, 150, 80]; if (h >= 0) { const m = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t); c = m(c, [170, 180, 90], S[si + 3] / 255); c = m(c, [40, 90, 40], S[si + 2] / 255); c = m(c, [130, 115, 100], S[si + 1] / 255); c = m(c, [235, 220, 175], S[si] / 255); if (D.inCity(x, z)) c = [170, 170, 170]; c = c.map(v => v * sh); } for (let k = 0; k < 3; k++) buf[(j * P + i) * 3 + k] = clamp(c[k], 0, 255); }
  const ln = (a, b, col) => { const n = Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 4); for (let k = 0; k <= n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n), i = Math.floor((x + half) / W.SIZE * P), j = Math.floor((z + half) / W.SIZE * P); if (i >= 0 && j >= 0 && i < P && j < P) for (let c = 0; c < 3; c++) buf[(j * P + i) * 3 + c] = col[c]; } };
  for (const e of D.edges) ln([e.pts[0][0], e.pts[0][2]], [e.pts[e.pts.length - 1][0], e.pts[e.pts.length - 1][2]], [70, 70, 75]); roads.forEach(R => { for (let i = 1; i < R.p.length; i++) ln([R.p[i - 1][0], R.p[i - 1][2]], [R.p[i][0], R.p[i][2]], R.b[i] ? [255, 80, 40] : [250, 240, 230]); });
  fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from(`P6 ${P} ${P} 255\n`), buf]));
}
