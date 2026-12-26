// Lê assets/world.bin (estradas e cidades, bloco dos pedaços, relevo em deltas, camadas de solo).
import { W } from './worlddef.js';
export function decodeWorld(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), jl = dv.getUint32(0, true), SN = dv.getUint32(4, true), bl = dv.getUint32(8, true), js = JSON.parse(new TextDecoder().decode(u8.subarray(12, 12 + jl))), N = W.HN, H = new Int16Array(N * N); let o = 12 + jl; const bloco = u8.slice(o, o + bl); o += bl; const lo = u8.subarray(o, o + N * N), hi = u8.subarray(o + N * N, o + N * N * 2); o += N * N * 2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, zz = lo[q] | hi[q] << 8, d = (zz >> 1) ^ -(zz & 1), p = i ? (j ? H[q - 1] + H[q - N] - H[q - N - 1] : H[q - 1]) : (j ? H[q - N] : 0); H[q] = p + d; }
  const S = new Uint8Array(SN * SN * 4); for (let c = 0; c < 4; c++) for (let j = 0; j < SN; j++) { let p = 0; for (let i = 0; i < SN; i++) { p = (p + u8[o + c * SN * SN + j * SN + i]) & 255; S[(j * SN + i) * 4 + c] = p << 2 | p >> 4; } }
  return { H, S, SN, bloco, roads: js.roads, cidades: js.cidades }; // simples de copiar para os trabalhadores
}
export async function fetchWorld(url, onp) { // baixa e descompacta com progresso
  const r = await fetch(url); if (!r.ok) throw new Error('mapa: ' + r.status); const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onp && onp(n); }
  let u8 = new Uint8Array(await new Blob(parts).arrayBuffer()); if (u8[0] === 0x1f && u8[1] === 0x8b) u8 = new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); return u8;
}
