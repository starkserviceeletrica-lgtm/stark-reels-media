// Janela de 6 km em volta do jogador na placa de vídeo: relevo, telhados, normais, céu tapado e sombra comprida.
// As texturas dão a volta nas bordas (repetem), então ao andar só a faixa que entrou é refeita. A conta de lugar continua x / 6144 + .5.
import * as THREE from '../../lib/three.min.js';
import { W } from '../worlddef.js';
import { clamp } from '../util.js';
import { fsMat, FSQ_CENA } from './sky.js';
const N = 1536, G = 4, T = N * G, PASSO = 256, LIM = W.HALF - T / 2, nu = v => ({ value: v }), md = i => ((i % N) + N) % N;
const LF = THREE.LinearFilter, RP = THREE.RepeatWrapping, ND = { depthBuffer: false, minFilter: LF, magFilter: LF, wrapS: RP, wrapT: RP }, R16 = { ...ND, type: THREE.HalfFloatType, format: THREE.RedFormat };
export class Janela {
  constructor(r, U, world) {
    this.r = r; this.U = U; this.w = world; this.c = null; this.T = null; const tx = (f, t, inf, Tipo) => { const q = new THREE.DataTexture(new Tipo(N * N), N, N, f, t); if (inf) q.internalFormat = inf; q.unpackAlignment = 1; q.wrapS = q.wrapT = RP; q.needsUpdate = true; r.initTexture(q); q.image.data = null; return q; };
    this.hi = tx(THREE.RedIntegerFormat, THREE.ShortType, 'R16I', Int16Array); this.ro = tx(THREE.RedFormat, THREE.UnsignedByteType, null, Uint8Array);
    this.th = new THREE.WebGLRenderTarget(N, N, R16); this.top = new THREE.WebGLRenderTarget(N, N, R16); this.tn = new THREE.WebGLRenderTarget(N, N, { ...ND, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }); this.tn.texture.anisotropy = 4; this.wo = new THREE.WebGLRenderTarget(1024, 1024, ND); this.fs = new THREE.WebGLRenderTarget(768, 768, R16);
    const P = 'precision highp float;precision highp int;precision highp isampler2D;in vec2 vU;out vec4 o;', H = `${P}uniform isampler2D tH;float H(ivec2 p){return float(texelFetch(tH,ivec2((p.x+${N})%${N},(p.y+${N})%${N}),0).r)*.025;}`;
    this.m1 = fsMat(`${H}void main(){o=vec4(H(ivec2(gl_FragCoord.xy)));}`, { tH: nu(this.hi) });
    this.m0 = fsMat(`${H}uniform sampler2D tR;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=vec4(H(p)+texelFetch(tR,p,0).r*127.5);}`, { tH: nu(this.hi), tR: nu(this.ro) });
    this.m2 = fsMat(`${H}void main(){ivec2 p=ivec2(gl_FragCoord.xy);float a=H(p),b=H(p+ivec2(1,0)),c=H(p+ivec2(0,1)),d=H(p+ivec2(1,1));vec3 n=normalize(vec3((a+c-b-d)*.5,4.,(a+b-c-d)*.5));float h=(a+b+c+d)*.25,ao=0.;for(int i=0;i<8;i++){float an=float(i)*.7854+.2;vec2 dr=vec2(cos(an),sin(an));float mx=0.;for(int j=1;j<=5;j++){float t=float(j*j)*1.3+1.;float e=H(p+ivec2(dr*t))-h;mx=max(mx,e/(t*4.));}ao+=1.-mx/sqrt(1.+mx*mx);}o=vec4(n.xz*.5+.5,ao/8.,1.);}`, { tH: nu(this.hi) });
    // r = céu visível no chão, g = altura do que tapa em volta (até 64 m acima do chão), b = altura do chão (até 256 m)
    this.mv = fsMat(`${P}uniform sampler2D t;void main(){float h=textureLod(t,vU,0.).r,g=h;float mh=0.,v=0.;for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 d=vec2(cos(a),sin(a))/6144.;g=min(g,textureLod(t,vU+d*9.,0.).r);g=min(g,textureLod(t,vU+d*17.,0.).r);}mh=g;for(int i=0;i<12;i++){float a=float(i)*.5236+.13;vec2 d=vec2(cos(a),sin(a))/6144.;float mx=0.;for(int j=0;j<6;j++){float q=7.+float(j*j)*3.6+float(j)*4.;float e=textureLod(t,vU+d*q,0.).r;mx=max(mx,(e-g)/q);if(j<3)mh=max(mh,e);}float s=mx/sqrt(1.+mx*mx);v+=1.-s*s*.92;}o=vec4(v/12.,clamp((mh-g)/64.,0.,1.),clamp(g/256.,0.,1.),1.);}`, { t: nu(this.top.texture) });
    this.mFS = fsMat(`${P}uniform sampler2D t;uniform vec3 s;void main(){vec2 d=s.xz/max(length(s.xz),.001);float k=s.y/max(length(s.xz),.001);float m=-50.,q=12.;for(int i=0;i<40;i++){float e=textureLod(t,vU+d*q/6144.,0.).r-k*q;m=max(m,e);q*=1.125;}o=vec4(m);}`, { t: nu(this.top.texture), s: nu(new THREE.Vector3(.4, .8, .3)) });
    const g = this.g = new THREE.BufferGeometry(), ix = []; this.p = new THREE.BufferAttribute(new Float32Array(16 * 12), 3).setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < 16; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); g.setAttribute('position', this.p); g.setIndex(ix); this.q = new THREE.Mesh(g, this.m1); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q); this.cam = FSQ_CENA;
    U.uTH.value = this.th.texture; U.uTN.value = this.tn.texture; U.uWO.value = this.wo.texture; U.uFS.value = this.fs.texture; this.sun = new THREE.Vector3(); this.fc = [1e9, 1e9];
  }
  // copia um retângulo do mapa inteiro para o lugar dele na textura
  sobe(tex, dados, larg, L, fmt, tipo) { const r = this.r, gl = r.getContext(), S = gl.pixelStorei.bind(gl); r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_2D, r.properties.get(tex).__webglTexture); S(gl.UNPACK_FLIP_Y_WEBGL, false); S(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); S(gl.UNPACK_ALIGNMENT, 1); S(gl.UNPACK_ROW_LENGTH, larg); for (const [i, j, w, h, tx, ty] of L) { S(gl.UNPACK_SKIP_PIXELS, i); S(gl.UNPACK_SKIP_ROWS, j); gl.texSubImage2D(gl.TEXTURE_2D, 0, tx, ty, w, h, fmt, tipo, dados); } S(gl.UNPACK_ROW_LENGTH, 0); S(gl.UNPACK_SKIP_PIXELS, 0); S(gl.UNPACK_SKIP_ROWS, 0); S(gl.UNPACK_ALIGNMENT, 4); }
  // parte um retângulo (em quadros do mundo) onde a textura dá a volta: [i, j, larg, alt, coluna, linha na textura]
  parte(i, j, w, h) { const L = []; for (let a = 0; a < w;) { const tx = md(i + a + N / 2), k = Math.min(w - a, N - tx); for (let b = 0; b < h;) { const ty = md(j + b + N / 2), m = Math.min(h - b, N - ty); L.push([i + a, j + b, k, m, tx, ty]); b += m; } a += k; } return L; }
  pinta(m, rt, L) { const A = this.p.array; let k = 0, n = 0; for (const [, , w, h, tx, ty] of L) { const x0 = tx / N * 2 - 1, y0 = ty / N * 2 - 1, x1 = (tx + w) / N * 2 - 1, y1 = (ty + h) / N * 2 - 1; A.set([x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0], k); k += 12; if (++n > 15) break; } this.p.needsUpdate = true; this.g.setDrawRange(0, n * 6); this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.sc, this.cam); }
  // faixas [i, j, larg, alt] em quadros do mundo → sobe os dados e refaz as contas (com folga para os vizinhos)
  refaz(F, i1, j1, soTelhado) {
    const { r, w } = this, gl = r.getContext(), folga = e => F.flatMap(([i, j, a, b]) => { const x0 = Math.max(i1, i - e), z0 = Math.max(j1, j - e), x1 = Math.min(i1 + N, i + a + e), z1 = Math.min(j1 + N, j + b + e); return this.parte(x0, z0, x1 - x0, z1 - z0); }), L = F.flatMap(f => this.parte(...f));
    if (!soTelhado) { this.sobe(this.hi, w.H, W.HN, L, gl.RED_INTEGER, gl.SHORT); this.pinta(this.m1, this.th, L); this.pinta(this.m2, this.tn, folga(40)); } if (this.T) this.sobe(this.ro, this.T, W.SIZE / G, L, gl.RED, gl.UNSIGNED_BYTE); this.pinta(this.m0, this.top, L); this.pinta(this.mv, this.wo, folga(36));
  }
  telhados(T) { this.T = T; if (this.c) { const [i, j] = this.c; this.refaz([[i, j, N, N]], i, j, true); this.fc[0] = 1e9; } }
  // centro em passos de 256 m, sempre dentro do mapa
  move(x, z) {
    const p = v => clamp(Math.round(v / PASSO) * PASSO, -LIM, LIM), cx = p(x), cz = p(z), i = cx / G + N / 2, j = cz / G + N / 2, a = this.c; if (a && a[0] === i && a[1] === j) return; this.U.uJan.value.set(cx, cz);
    const dx = a ? i - a[0] : N, dz = a ? j - a[1] : N; this.c = [i, j]; if (Math.abs(dx) >= N || Math.abs(dz) >= N) this.refaz([[i, j, N, N]], i, j); else { const F = []; if (dx) F.push([dx > 0 ? a[0] + N : i, j, Math.abs(dx), N]); if (dz) F.push([i, dz > 0 ? a[1] + N : j, N, Math.abs(dz)]); this.refaz(F, i, j); }
  }
  // sombra comprida: refaz quando o sol anda ou quando o jogador já se afastou
  sombra(s, dt) { this.t = (this.t ?? 9) + dt; const [i, j] = this.c, longe = Math.abs(i - this.fc[0]) + Math.abs(j - this.fc[1]) > 90; if (longe || this.t > 1 && s.angleTo(this.sun) > .02) { this.sun.copy(s); this.fc = [i, j]; this.t = 0; this.mFS.uniforms.s.value.copy(s); this.pinta(this.mFS, this.fs, [[0, 0, N, N, 0, 0]]); } }
}
