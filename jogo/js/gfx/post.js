// Pós-processamento: bloom, tom fílmico, cor, vinheta, borrão de velocidade, FXAA e nitidez.
import * as THREE from '../../lib/three.min.js';
import { fsMat, pass } from './sky.js';
const H = `precision highp float;precision highp int;in vec2 vU;out vec4 o;`;
export class Post {
  constructor(r) {
    this.r = r; this.mips = []; const v2 = () => ({ value: new THREE.Vector2() });
    this.mDown = fsMat(`${H}uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=texture(t,vU).rgb*4.+texture(t,vU+px*vec2(-1,-1)).rgb+texture(t,vU+px*vec2(1,-1)).rgb+texture(t,vU+px*vec2(-1,1)).rgb+texture(t,vU+px*vec2(1,1)).rgb;c/=8.;if(th>0.){float l=max(c.r,max(c.g,c.b));c=min(c,vec3(24.));c*=smoothstep(th*.35,th*1.6,l);}o=vec4(c,1.);}`, { t: { value: null }, px: v2(), th: { value: 0 } });
    this.mUp = fsMat(`${H}uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,vU+px*vec2(-2,0)).rgb+texture(t,vU+px*vec2(2,0)).rgb+texture(t,vU+px*vec2(0,-2)).rgb+texture(t,vU+px*vec2(0,2)).rgb+2.*(texture(t,vU+px*vec2(-1,-1)).rgb+texture(t,vU+px*vec2(1,-1)).rgb+texture(t,vU+px*vec2(-1,1)).rgb+texture(t,vU+px*vec2(1,1)).rgb);o=vec4(c/12.,1.);}`, { t: { value: null }, px: v2() }, { transparent: true, blending: THREE.AdditiveBlending });
    this.C = { t: { value: null }, b: { value: null }, uE: { value: 1 }, uBl: { value: .036 }, uSp: { value: 0 }, uSat: { value: 1.08 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uHurt: { value: 0 }, uGray: { value: 0 }, uT: { value: 0 }, uFade: { value: 0 }, uAsp: { value: 1.7 }, uZoom: { value: 0 } };
    this.mComp = fsMat(`${H}uniform sampler2D t,b;uniform float uE,uBl,uSp,uSat,uHurt,uGray,uT,uFade,uAsp,uZoom;uniform vec3 uTint;
      vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}
      void main(){vec2 d=vU-.5;float r2=dot(d*vec2(1.,.8),d*vec2(1.,.8));vec3 c;if(uSp>.01){c=vec3(0);float k=uSp*.10*smoothstep(.03,.35,r2);for(int i=0;i<6;i++)c+=texture(t,vU-d*k*float(i)/5.).rgb;c/=6.;}else c=texture(t,vU).rgb;
      c+=texture(b,vU).rgb*uBl;c*=uE*uTint;c*=1.-.55*smoothstep(.10,.62,r2);c=aces(c*1.65);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(.93,1.0,1.07),vec3(1.04,1.,.94),smoothstep(.02,.55,l));c=mix(vec3(l),c,uSat*(1.-uGray));c=mix(c,c*vec3(1.1,.35,.3),uHurt*smoothstep(.03,.34,r2));
      if(uZoom>.5){vec2 q=d*vec2(uAsp,1.);float z=length(q);c*=smoothstep(.47,.462,z);c*=1.-.85*step(min(abs(q.x),abs(q.y)),.0012)*step(z,.47);}
      c=pow(c,vec3(1./2.2));c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+uT,vec2(.06711056,.00583715))))-.5)/200.;c*=1.-uFade;o=vec4(c,dot(c,vec3(.299,.587,.114)));}`, this.C);
    this.F = { t: { value: null }, px: v2(), uSh: { value: .35 } };
    this.mFx = fsMat(`${H}uniform sampler2D t;uniform vec2 px;uniform float uSh;void main(){vec4 m=textureLod(t,vU,0.);float n=textureLod(t,vU+px*vec2(0,1),0.).a,s=textureLod(t,vU+px*vec2(0,-1),0.).a,e=textureLod(t,vU+px*vec2(1,0),0.).a,w=textureLod(t,vU+px*vec2(-1,0),0.).a;float mn=min(m.a,min(min(n,s),min(e,w))),mx=max(m.a,max(max(n,s),max(e,w))),rg=mx-mn;vec3 c=m.rgb;
      if(rg>max(.045,mx*.11)){float nw=textureLod(t,vU+px*vec2(-1,1),0.).a,ne=textureLod(t,vU+px*vec2(1,1),0.).a,sw=textureLod(t,vU+px*vec2(-1,-1),0.).a,se=textureLod(t,vU+px*vec2(1,-1),0.).a;vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));d=vec2(d.x+2.*(s-n)*0.,d.y);vec2 g=vec2((ne+2.*e+se)-(nw+2.*w+sw),(nw+2.*n+ne)-(sw+2.*s+se));vec2 dir=vec2(-g.y,g.x);float rm=1./(min(abs(dir.x),abs(dir.y))+.03);dir=clamp(dir*rm,-6.,6.)*px;vec4 A=.5*(textureLod(t,vU+dir*(-.1667),0.)+textureLod(t,vU+dir*.1667,0.));vec4 B=A*.5+.25*(textureLod(t,vU-dir*.5,0.)+textureLod(t,vU+dir*.5,0.));c=(B.a<mn||B.a>mx)?A.rgb:B.rgb;}
      else{vec3 bl=(textureLod(t,vU+px*vec2(0,1),0.).rgb+textureLod(t,vU+px*vec2(0,-1),0.).rgb+textureLod(t,vU+px*vec2(1,0),0.).rgb+textureLod(t,vU+px*vec2(-1,0),0.).rgb)*.25;c=clamp(c+(c-bl)*uSh*1.6,0.,1.);}o=vec4(c,1.);}`, this.F);
  }
  size(w, h, cw, ch, samples) {
    for (const m of this.mips) m.dispose(); this.main?.dispose(); this.ldr?.dispose(); const hf = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; this.w = w; this.h = h; this.cw = cw; this.ch = ch;
    this.main = new THREE.WebGLRenderTarget(w, h, { ...hf, depthBuffer: true, samples: samples || 0 }); this.main.depthTexture = null; this.ldr = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.mips = []; let a = w, b = h; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push(new THREE.WebGLRenderTarget(a, b, hf)); }
  }
  render(ex) {
    const r = this.r, M = this.mips, D = this.mDown.uniforms, Uu = this.mUp.uniforms; let src = this.main; r.autoClear = false; for (let i = 0; i < M.length; i++) { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.th.value = i === 0 ? 1.7 / ex : 0; pass(r, this.mDown, M[i]); src = M[i]; }
    for (let i = M.length - 1; i > 0; i--) { Uu.t.value = M[i].texture; Uu.px.value.set(.5 / M[i].width, .5 / M[i].height); pass(r, this.mUp, M[i - 1]); }
    this.C.t.value = this.main.texture; this.C.b.value = M[0].texture; this.C.uE.value = ex; this.C.uAsp.value = this.w / this.h; pass(r, this.mComp, this.ldr); this.F.t.value = this.ldr.texture; this.F.px.value.set(1 / this.w, 1 / this.h); pass(r, this.mFx, null);
  }
}
