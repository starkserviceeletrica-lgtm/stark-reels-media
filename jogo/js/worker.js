// Trabalhador: gera os pedaços do mundo fora da linha principal para o jogo não travar.
import { World } from './worlddef.js';
import * as C from './chunkgen.js';
import { MB } from './mesh.js';
let ok = false; const Q = [];
const manda = (m, k, o) => { const tr = m.tr; delete m.tr; m.k = k; Object.assign(m, o); postMessage(m, tr); };
const run = m => {
  if (m.F) MB.F = m.F;
  if (m.t === 'chunk') manda(C.buildChunk(m.cx, m.cz, m.lod), 'chunk', { id: m.id });
  else if (m.t === 'far') manda(C.buildFar(m.nv, m.sx, m.sz), 'far');
  else if (m.t === 'mundo') manda(C.mundo(), 'far');
  else if (m.t === 'telhados') { const T = C.telhados(); postMessage({ k: 'telhados', T }, [T.buffer]); }
  else if (m.t === 'lamps') { const L = C.allLamps(); postMessage({ k: 'lamps', L }, [L.buffer]); }
};
onmessage = e => { const m = e.data; if (m.t === 'init') { C.init(new World(m.bin)); ok = true; postMessage({ k: 'ready' }); for (const q of Q) run(q); Q.length = 0; } else if (ok) run(m); else Q.push(m); };
