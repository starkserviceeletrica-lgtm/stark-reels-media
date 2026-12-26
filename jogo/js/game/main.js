// Partida do jogo: carrega tudo, cria o mundo e roda o laço principal.
import { Gfx, QUAL } from '../gfx/engine.js';
import { fetchWorld, decodeWorld } from '../worldbin.js';
import { World, W, chave, buildings, zoneAt, LUGARES } from '../worlddef.js';
import { Stream, trabalhadores } from '../stream.js';
import { People } from '../gfx/people.js';
import { Clips } from './anim.js';
import { Phys } from './phys.js';
import { Input } from './input.js';
import { Cam } from './camera.js';
import { Player } from './player.js';
import { RAGS } from './ragdoll.js';
import { Frota } from './frota.js';
import { Efeitos } from './efeitos.js';
import { Clima } from './clima.js';
import { Armas } from './armas.js';
import { Povo } from './povo.js';
import { Policia } from './policia.js';
import { Lugares } from './lugares.js';
import { G, ev, on } from './g.js';
import { clamp, damp, hyp } from '../util.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const gz = async u => new Response((await fetch(u)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const tick = () => new Promise(r => setTimeout(r));
function qualidade() { // chute inicial pela placa e memória
  const s = G.set.q; if (s && QUAL[s]) return s; let k = 'media'; try { const gl = document.createElement('canvas').getContext('webgl2'), e = gl && gl.getExtension('WEBGL_debug_renderer_info'), n = gl ? String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : ''; const mob = matchMedia('(pointer: coarse)').matches; const mem = navigator.deviceMemory || 4, cor = navigator.hardwareConcurrency || 4; if (!mob) k = /swiftshader|llvmpipe|software/i.test(n) ? 'baixa' : 'alta'; else if (/Adreno \(TM\) (7[2-9]\d|8\d\d)|Apple GPU|Immortalis|Mali-G7(1[05]|2\d)|Xclipse/i.test(n)) k = 'alta'; else if (/Adreno \(TM\) ([3-5]\d\d|61\d)|Mali-(T|G3|G5[12])|PowerVR/i.test(n) || mem <= 3 || cor <= 4) k = 'baixa'; gl && gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { } return k; }
export async function carrega(prog = () => {}) {
  try { Object.assign(G.set, JSON.parse(localStorage.getItem('mare.set') || '{}')); } catch { } if (Q.has('q')) G.set.q = Q.get('q'); const qn = G.qn = qualidade(), q = { ...QUAL[qn] }; for (const k of ['tex', 'cloud', 'r0', 'r1', 'scale']) if (Q.has(k)) q[k] = +Q.get(k);
  const pw = Phys.load(), mv = gz('./assets/mov.bin'); prog(.04, 'Desenhando o litoral'); const bin = await fetchWorld('./assets/world.bin'); await tick(); const cru = decodeWorld(bin), tr = trabalhadores((navigator.hardwareConcurrency || 4) > 4 ? 2 : 1, cru), world = G.world = new World(cru); world.limite = 1e9; prog(.12, 'Levantando prédios'); await tick(); const g = G.gfx = new Gfx($('#c'), q); await g.init(world, p => prog(.12 + p * .6, p < .4 ? 'Pintando fachadas' : 'Acendendo os postes')); const [, mb] = await Promise.all([pw, mv]); G.clips = new Clips(mb); prog(.76, 'Chamando o povo'); await tick(); G.people = new People(g, q.tex > 256 ? 18 : 14, 72); await G.people.open('./assets/gente0.bin'); G.phys = new Phys(world); prog(.84, 'Asfaltando as ruas'); G.stream = new Stream(g, tr, { onChunk: chunk, offChunk: c => { const k = chave(c.cx, c.cz); G.phys.delChunk(k); if (c.lod === 0) for (let i = 0; i < c.bld.length; i += 7) G.phys.delBuilding(buildings[c.bld[i]]); ev('saiChunk', c); world.larga(k); } });
  G.frota = new Frota(); for (const p of G.frota.carrega()) { prog(.86 + p * .1, 'Lavando os carros'); await tick(); } G.ef = new Efeitos(); G.ceu = new Clima(); new Armas(); new Povo(); new Policia(); new Lugares(); G.elenco = { rua: ['male-adult-01', 'female-adult-01', 'male-adult-06', 'female-adult-05', 'male-adult-10', 'female-adult-08', 'business-male-02', 'business-female-01', 'male-adult-13', 'female-adult-12'] }; G.input = new Input($('#palco')); G.cam = new Cam(g.cam); g.resize(G.input.W, G.input.H); on('tela', (w, h) => g.resize(w, h)); return G; }
function chunk(c, old) { G.world.casas(c.cx, c.cz); G.phys.addChunk(c, old); for (let i = 0; i < c.bld.length; i += 7) { const b = buildings[c.bld[i]]; if (c.lod === 0) G.phys.addBuilding(b); else G.phys.delBuilding(b); } ev('chunk', c, old); }
export async function espera(x, z, prog) { let n = 0, m = 0; while (true) { const p = G.stream.update(x, z, true); m = Math.max(m, p); if (!p && G.stream.tetoOk) break; prog && prog(1 - p / Math.max(1, m)); await new Promise(r => setTimeout(r, 24)); if (++n > 1500) { console.warn('demorou', p, G.stream.err); break; } } }
export function comeca(x, z, yaw, id = 'male-adult-17') { const y = G.world.ground(x, z); G.player = new Player(id, x, y + .05, z, yaw); G.gente = [G.player.h]; G.cam.yaw = yaw; }
const U = []; export const cada = f => U.push(f); // passos extras por quadro
let last = 0, media = 16;
export function quadro(dt) {
  const { player: P, input: I, cam: C, gfx: g } = G; G.t += dt; G.dt = dt; I.update(dt); if (!G.pausa) { P.update(dt); ev('logica', dt); for (const r of RAGS.slice()) r.passo(dt); G.phys.step(dt); ev('pos', dt); } C.update(dt); const cp = C.p;
  G.people.begin(); let k = 0; for (const h of G.gente) { if (h.v2 && h.v2.fechado) continue; const p = h.p, d = hyp(p[0] - cp[0], p[1] + 1 - cp[1], p[2] - cp[2]); h.dc = d; h.vis = d < 26 || C.vis(p[0], p[1] + .9, p[2], 1.3); h.lod = h.player ? 0 : d < 9 ? 0 : d < 24 ? 1 : d < 60 ? 2 : 3; k++; const n = h.player || d < 22 ? 1 : d < 45 ? 2 : 4; h.adt = (h.adt || 0) + dt; if (h.vis && ((G.fr + h.seed) % n === 0 || !h.av)) { h.anim(G.pausa ? 0 : h.adt); h.adt = 0; } if (h.vis && !(h.player && C.d < .55)) h.draw(); } G.people.end(); G.fr = (G.fr || 0) + 1;
  G.stream.update(P.p[0], P.p[2], false); luzes(P.p); ev('desenha', dt); const f = P.p; if (!G.seco) g.render(dt, { x: f[0] + C.dir[0] * 9, y: f[1], z: f[2] + C.dir[2] * 9 }); ev('hud', dt); I.fim(); }
function luzes(p) { const g = G.gfx, L = g.lights; L.begin(); if (g.U.uNight.value > .02) { for (const c of G.stream.map.values()) if (c.lod === 0 && Math.abs((c.cx + .5) * W.CH - W.HALF - p[0]) < 220 && Math.abs((c.cz + .5) * W.CH - W.HALF - p[2]) < 220) for (let i = 0, a = c.lamps; i < a.length; i += 7) if (a[i + 3] > 0) L.add(a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4] / 255 * 2.2, a[i + 5] / 255 * 2.2, a[i + 6] / 255 * 2.2); } ev('luzes', L); }
export function roda() { last = performance.now(); const f = t => { requestAnimationFrame(f); let dt = (t - last) / 1000; last = t; if (dt > .5) dt = .016; media += (dt * 1000 - media) * .05; G.ms = media; dt = Math.min(dt, .066) * (G.ts || 1); try { for (const u of U) u(dt); quadro(dt); } catch (e) { if (!G.erro) { G.erro = e; console.error(e); } } }; requestAnimationFrame(f); }
// o resto do elenco chega depois, sem travar a abertura
export async function elenco() { for (const i of [1, 2, 3]) { try { await G.people.open(`./assets/gente${i}.bin`); } catch (e) { console.warn('elenco', i, e); } } }
import('../privado.js').then(m => m.default(LUGARES)).catch(() => { }); // marcas que só existem em um link; o jogo anda sem elas
window.G = G; G.api = { elenco, quadro, espera, comeca, roda, carrega, cada };
