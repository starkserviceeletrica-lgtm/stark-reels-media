// Pipeline gráfico: junta céu, sombras, luzes, mundo, água e pós-processamento.
import * as THREE from '../../lib/three.min.js';
import { W, SHOPS, mainSD } from '../worlddef.js';
import { clamp, lerp, sstep, damp } from '../util.js';
import { makeTextures, leafCanvas, signCanvas, arteCanvas } from './textures.js';
import { makeMaterials } from './materials.js';
import { Sky, fsMat, pass } from './sky.js';
import { Janela } from './janela.js';
import { Post } from './post.js';
import { Lights } from './lights.js';
import { makeWater } from './water.js';
import { buildLib, LF } from '../props.js';
export const QUAL = {
  baixa: { tex: 256, an: 2, sh0: 1024, sh1: 768, cloud: 512, lamp: 192, scale: .62, r0: 100, r1: 300, r2: 720, r3: 1500, soft: 0, msaa: 0, sign: 1024, wn: 256 },
  media: { tex: 512, an: 4, sh0: 1536, sh1: 1024, cloud: 768, lamp: 256, scale: .78, r0: 130, r1: 400, r2: 900, r3: 2000, soft: 0, msaa: 0, sign: 2048, wn: 512 },
  alta: { tex: 512, an: 4, sh0: 2048, sh1: 1536, cloud: 1024, lamp: 320, scale: 1, r0: 180, r1: 540, r2: 1200, r3: 2600, soft: 1, msaa: 0, sign: 2048, wn: 512 },
  ultra: { tex: 512, an: 8, sh0: 2560, sh1: 2048, cloud: 1024, lamp: 384, scale: 1.25, r0: 220, r1: 700, r2: 1500, r3: 3000, soft: 1, msaa: 4, sign: 2048, wn: 512 },
};
const v3 = () => ({ value: new THREE.Vector3() }), v4 = (...a) => ({ value: new THREE.Vector4(...a) }), nu = v => ({ value: v }), m4 = () => ({ value: new THREE.Matrix4() });
export class Gfx {
  constructor(canvas, q) {
    this.q = q; this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); r.autoClear = false; r.setPixelRatio(1); r.info.autoReset = false; r.sortObjects = true; r.shadowMap.enabled = false; r.toneMapping = THREE.NoToneMapping;
    const U = this.U = { uCam: v3(), uSunDir: v3(), uSunCol: v3(), uAmbUp: v3(), uAmbSide: v3(), uAmbDn: v3(), uTime: nu(0), uNight: nu(0), uWet: nu(0), uFog: v4(.00016, .006, .00006, 0), uFogSun: v3(), uSky: nu(null), uSh0: nu(null), uSh1: nu(null), uShM0: m4(), uShM1: m4(), uShP: v4(), uLamp: nu(null), uLampP: v4(0, 0, 1 / 192, 1), uFS: nu(null), uWO: nu(null), tA: nu(null), tB: nu(null), uLeaf: nu(null), uSign: nu(null), uArte: nu(null), uRooms: nu(null), uMask: nu(null), uTN: nu(null), uTS: nu(null), uTH: nu(null), uWindv: v3(), uLitP: v4(.4, .3, 0, 0), uAsp: nu(1.7), uPx: nu(.002), uFade: nu(0), uJan: { value: new THREE.Vector2(1e9, 0) }, uAerea: nu(null) };
    Object.defineProperty(U, '_def', { value: q.soft ? { SOFT: 1 } : {}, enumerable: false }); U.uWindv.value.set(.8, .4, 1);
    const mask = this.mask = new THREE.DataTexture(new Uint8Array(W.NC * W.NC).fill(3), W.NC, W.NC, THREE.RedFormat); mask.unpackAlignment = 1; mask.needsUpdate = true; U.uMask.value = mask;
    const rooms = this.rooms = new THREE.DataTexture(new Float32Array(128 * 4).fill(.3), 128, 1, THREE.RGBAFormat, THREE.FloatType); rooms.needsUpdate = true; U.uRooms.value = rooms;
    this.scene = new THREE.Scene(); this.shStat = new THREE.Scene(); this.shDyn = new THREE.Scene(); for (const s of [this.scene, this.shStat, this.shDyn]) s.matrixWorldAutoUpdate = true; this.cam = new THREE.PerspectiveCamera(60, 1.7, .22, 12000); this.expo = 1; this.expoT = 1; this.exK = 1; this.time = 0; this.scaleK = 1; this.over = 0; this.sd = true;
    const sh = (S, col) => { const d = new THREE.DepthTexture(S, S, THREE.UnsignedShortType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; const t = new THREE.WebGLRenderTarget(S, S, { format: THREE.RedFormat, depthTexture: d, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); r.initRenderTarget(t); return t; };
    this.s0a = sh(q.sh0); this.s0 = sh(q.sh0); this.s1 = sh(q.sh1); U.uSh0.value = this.s0.depthTexture; U.uSh1.value = this.s1.depthTexture; this.R0 = 46; this.R1 = 250; U.uShP.value.set(1 / q.sh0, 1 / q.sh1, .0011, .0016); this.lc = [0, 1].map(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2)); this.c0 = [1e9, 0, 0]; this.c1 = [1e9, 0, 0]; this.sun0 = new THREE.Vector3(); this.sun1 = new THREE.Vector3();
  }
  async init(world, onp) {
    const { r, U, q } = this; this.world = world; const tk = () => new Promise(f => setTimeout(f)); const T = makeTextures(r, q.tex, Math.min(q.an, r.capabilities.getMaxAnisotropy())); await T.build(p => onp && onp(p * .4)); U.tA.value = T.A; U.tB.value = T.B;
    // relevo na placa: normal + céu visível, altura, camadas de solo
    this.jan = new Janela(r, U, world);
    const ts = new THREE.DataTexture(world.S, world.SN, world.SN, THREE.RGBAFormat); ts.minFilter = THREE.LinearMipmapLinearFilter; ts.magFilter = THREE.LinearFilter; ts.generateMipmaps = true; ts.needsUpdate = true; U.uTS.value = ts; onp && onp(.45); await tk();
    const ae = await new THREE.TextureLoader().loadAsync('./assets/aerea.jpg').catch(() => { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#7a8a50'; x.fillRect(0, 0, 4, 4); return new THREE.CanvasTexture(c); }); ae.flipY = false; ae.generateMipmaps = true; ae.minFilter = THREE.LinearMipmapLinearFilter; ae.anisotropy = 4; ae.needsUpdate = true; U.uAerea.value = ae; this.leaves(); const sg = new THREE.CanvasTexture(signCanvas(SHOPS, q.sign)); sg.anisotropy = 4; sg.generateMipmaps = true; sg.minFilter = THREE.LinearMipmapLinearFilter; U.uSign.value = sg; const ar = new THREE.CanvasTexture(arteCanvas(q.sign)); ar.anisotropy = 4; ar.generateMipmaps = true; ar.minFilter = THREE.LinearMipmapLinearFilter; U.uArte.value = ar; onp && onp(.55); await tk();
    this.M = makeMaterials(U); this.sky = new Sky(r, U, q.cloud); this.sky.bakeNoise(); this.scene.add(this.sky.dome); this.lights = new Lights(r, U, q.lamp, 192); this.scene.add(this.lights.glow); this.water = makeWater(r, U, q.wn); this.scene.add(this.water); this.post = new Post(r); this.setHour(10); onp && onp(.62); await tk();
  }
  leaves() { // atlas de folhas + retratos das árvores para usar ao longe
    const { r, U } = this, S = this.q.tex > 256 ? 1024 : 512, src = new THREE.CanvasTexture(leafCanvas(S)); src.generateMipmaps = true; src.minFilter = THREE.LinearMipmapLinearFilter; src.premultiplyAlpha = false; const rt = this.leafRT = new THREE.WebGLRenderTarget(S, S, { depthBuffer: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); rt.texture.anisotropy = 4;
    const cp = fsMat(`precision highp float;in vec2 vU;out vec4 o;uniform sampler2D t;void main(){vec4 a=textureLod(t,vU,0.);vec4 b=textureLod(t,(floor(vU*32.)+.5)/32.,5.);vec4 c=textureLod(t,(floor(vU*4.)+.5)/4.,7.5);vec3 k=c.rgb/max(c.a,.05);vec3 n=mix(k,b.rgb/max(b.a,.05),smoothstep(.05,.3,b.a));o=vec4(mix(n,a.rgb,smoothstep(.0,.35,a.a)),a.a);}`, { t: nu(src) }); pass(r, cp, rt);
    const lib = buildLib(['palmeira', 'mangueira', 'ipe_am', 'ipe_ro', 'ficus', 'mangue']), bark = [.24, .19, .14], sc = new THREE.Scene(); const mk = frag => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { t: nu(src) }, vertexShader: `precision highp float;uniform mat4 projectionMatrix,viewMatrix;in vec3 position;in vec2 uv;in vec4 col;out vec2 vU;out vec4 vC;void main(){vU=uv;vC=col;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;in vec2 vU;in vec4 vC;out vec4 o;uniform sampler2D t;void main(){${frag}}` }); const mL = mk('vec4 a=texture(t,vU);if(a.a<.45)discard;o=vec4(a.rgb*vC.rgb*mix(.76,1.,vC.a),1.);'), mS = mk('o=vec4(vC.rgb*.62*(.6+.4*vC.a),1.);');
    const C = S / 4, D = [['palmeira', LF.I_PALMA, 9, 11.6], ['mangueira', LF.I_MANGA, 9, 9.6], ['ipe_am', LF.I_IPE_AM, 8, 9.2], ['ipe_ro', LF.I_IPE_RO, 8, 9.2], ['ficus', LF.I_FICUS, 7.4, 8.4], ['mangue', LF.I_MANGUE, 5.4, 5.8]]; for (const [n, c, w, h] of D) { const p = lib[n][0], ms = []; for (const [g, m] of [[p.s, mS], [p.g, mL]]) if (g) { const o = new THREE.Mesh(this.geo(g), m); o.frustumCulled = false; sc.add(o); ms.push(o); } const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h - .1, -.1, -30, 30); cam.position.set(0, 0, 0); cam.updateMatrixWorld(); rt.viewport.set((c % 4) * C, (3 - (c >> 2)) * C, C, C); rt.scissor.copy(rt.viewport); rt.scissorTest = true; r.setRenderTarget(rt); r.setClearColor(0x5a6a34, 0); r.clear(); r.render(sc, cam); for (const o of ms) { sc.remove(o); o.geometry.dispose(); } }
    rt.scissorTest = false; rt.viewport.set(0, 0, S, S); r.setRenderTarget(null); U.uLeaf.value = rt.texture; src.dispose();
  }
  geo(m, chk) { const g = new THREE.BufferGeometry(), A = (n, a, k, z) => g.setAttribute(n, new THREE.BufferAttribute(a, k, z)); A('position', m.pos, 3); if (m.nrm) A('nrm', m.nrm, 4, true); if (m.uv) { A('uv', m.uv, 2); A('col', m.col, 4, true); A('mat', m.mat, 4); } if (m.ext) A('ext', m.ext, 4); if (chk) A('chk', chk, 4); g.setIndex(new THREE.BufferAttribute(m.idx, 1)); if (m.bs) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(m.bs[0], m.bs[1], m.bs[2]), m.bs[3]); return g; }
  setHour(h) { this.sky.setHour(h, { over: this.over }); this.hour = h; const n = this.sky.night, lt = h < 5 ? .12 : h > 23 ? .22 : h > 18 ? .52 : .3; this.U.uLitP.value.set(lt, h > 7 && h < 21 ? .42 : .14, n > .5 && (h > 21.5 || h < 6.5) ? 1 : .1, 0); }
  resize(w, h) { const dp = Math.min(2.2, window.devicePixelRatio || 1), s = this.q.scale * this.scaleK * dp, k = Math.min(1, Math.sqrt(2.1e6 / (w * h * s * s))); const a = Math.max(320, Math.round(w * s * k)) & ~1, b = Math.max(180, Math.round(h * s * k)) & ~1; const cw = Math.round(w * dp), ch = Math.round(h * dp); this.r.setSize(cw, ch, false); this.post.size(a, b, cw, ch, this.q.msaa); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.U.uAsp.value = w / h; this.U.uPx.value = 2 / b; this.w = w; this.hh = h; }
  light(i, c, R, near) { // câmera da luz encaixada nos texels
    const L = this.lc[i], s = this.U.uSunDir.value, D = 340; L.left = L.bottom = -R; L.right = L.top = R; L.near = 1; L.far = D + (i ? 420 : 190); L.position.set(s.x * D, s.y * D, s.z * D); L.up.set(0, 1, 0); L.lookAt(0, 0, 0); L.updateMatrixWorld(); const t = 2 * R / (i ? this.q.sh1 : this.q.sh0), v = new THREE.Vector3(...c).applyQuaternion(L.quaternion.clone().invert()); v.x = Math.round(v.x / t) * t; v.y = Math.round(v.y / t) * t; v.applyQuaternion(L.quaternion); L.position.add(v); L.updateMatrixWorld(); L.updateProjectionMatrix(); const M = i ? this.U.uShM1.value : this.U.uShM0.value; M.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(L.projectionMatrix).multiply(L.matrixWorldInverse); return L;
  }
  shadows(f) {
    const { r, U } = this, s = U.uSunDir.value, gl = r.getContext(); this.sdT = (this.sdT || 0) + 1; const far = Math.hypot(f.x - this.c1[0], f.z - this.c1[2]) > 38 || s.angleTo(this.sun1) > .012 || (this.sd1 && this.sdT % 12 === 0); const nr = Math.hypot(f.x - this.c0[0], f.y - this.c0[1], f.z - this.c0[2]) > 7 || s.angleTo(this.sun0) > .006 || (this.sd && this.sdT % 3 === 0) || this.sdNow;
    if (far) { this.c1 = [f.x, f.y, f.z]; this.sun1.copy(s); const L = this.light(1, this.c1, this.R1); r.setRenderTarget(this.s1); r.clear(true, true, false); r.render(this.shStat, L); this.sd1 = false; }
    if (nr) { this.c0 = [f.x, f.y, f.z]; this.sun0.copy(s); const L = this.light(0, this.c0, this.R0); r.setRenderTarget(this.s0a); r.clear(true, true, false); r.render(this.shStat, L); this.sd = this.sdNow = false; }
    const p = r.properties, a = p.get(this.s0a).__webglFramebuffer, b = p.get(this.s0).__webglFramebuffer, S = this.q.sh0; r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, a); r.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); r.state.disable(gl.SCISSOR_TEST); gl.blitFramebuffer(0, 0, S, S, 0, 0, S, S, gl.DEPTH_BUFFER_BIT, gl.NEAREST); r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    r.setRenderTarget(this.s0); r.render(this.shDyn, this.lc[0]);
    this.jan.sombra(s, .016);
  }
  render(dt, focus) {
    const { r, U, cam } = this; this.time += dt; U.uTime.value = this.time % 3600; r.info.reset(); cam.updateMatrixWorld(); U.uCam.value.setFromMatrixPosition(cam.matrixWorld); const c = U.uCam.value;
    this.sky.update(dt, cam); this.jan.move(focus.x, focus.z); this.shadows(focus); if (U.uNight.value > .02 || this.lights.n || this.lights.was) { const d = new THREE.Vector3(); cam.getWorldDirection(d); this.lights.render(c.x + d.x * 62, c.z + d.z * 62); } else this.lights.glow.visible = this.lights.ng > 0; if (this.lights.mS) this.lights.mS.visible = U.uNight.value > .02;
    const n = this.sky.night, el = this.sky.sun[1]; const tgt = lerp(lerp(.45, 1.08, sstep(.42, .02, el)), 3.1, n) * (1 + .45 * this.over * (1 - n)) * this.exK; this.expo = damp(this.expo, tgt, 1.6, Math.min(dt, .1)); if (this.expo0) { this.expo = tgt; this.expo0 = 0; }
    this.water.position.set(0, 0, 0); this.water.visible = mainSD(cam.position.x, cam.position.z) > -1900 - Math.max(0, cam.position.y) * 22; /* no interior não se vê o mar */ r.setRenderTarget(this.post.main); r.setClearColor(0, 1); r.clear(true, true, false); r.render(this.scene, cam); this.post.render(this.expo);
  }
}
