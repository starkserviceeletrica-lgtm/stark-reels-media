// Trabalhador: gera os pedaços do mundo fora da linha principal para o jogo não travar.
import { decodeWorld } from './worldbin.js';
import { World } from './worlddef.js';
import * as C from './chunkgen.js';
let ok = false; const Q = [];
const run = m => {
  if (m.t === 'chunk') { const c = C.buildChunk(m.cx, m.cz, m.lod); const tr = c.tr; delete c.tr; c.k = 'chunk'; c.id = m.id; postMessage(c, tr); }
  else if (m.t === 'far') { for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const f = C.buildFar(a, b, 8); const tr = f.tr; delete f.tr; f.k = 'far'; postMessage(f, tr); } const L = C.allLamps(); postMessage({ k: 'lamps', L }, [L.buffer]); }
};
onmessage = e => { const m = e.data; if (m.t === 'init') { const w = new World(decodeWorld(new Uint8Array(m.bin))); C.init(w); ok = true; postMessage({ k: 'ready' }); for (const q of Q) run(q); Q.length = 0; } else if (ok) run(m); else Q.push(m); };
