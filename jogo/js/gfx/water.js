// Mar, rio e lagoas: ondas, cor pela profundidade, espuma na beira e reflexo do céu.
import * as THREE from '../../lib/three.min.js';
import { COMMON } from './lib.glsl.js';
import { fsMat, pass } from './sky.js';
import { TAU } from '../util.js';
// ondas: dirX, dirZ, comprimento, amplitude (mesma conta no jogo para barcos e natação)
export const WAVES = [[-.94, .34, 41, .30], [-.80, -.60, 23, .15], [-.45, .89, 12.5, .065], [-.99, -.1, 6.8, .03]];
const KW = WAVES.map(w => { const k = TAU / w[2]; return [w[0] * k, w[1] * k, Math.sqrt(9.81 * k), w[3]]; });
export function waveY(x, z, t, depth) { const a = Math.min(1, Math.max(0, depth / 9)) * .85 + .15; let y = 0; for (const k of KW) y += Math.sin(k[0] * x + k[1] * z - k[2] * t) * k[3]; return y * a + .10 * Math.sin(t * .62 + x * .004) * (depth < 3 ? 1 : 0) * 0; }
const GW = KW.map((k, i) => `const vec4 W${i}=vec4(${k.map(v => v.toFixed(6)).join(',')});`).join('');
export function makeWater(r, U, size) {
  // normal das ondinhas (textura repetível)
  const wn = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); wn.texture.anisotropy = 4;
  const m = fsMat(`precision highp float;precision highp int;in vec2 vU;out vec4 o;float h(float n){return fract(sin(n*12.9898)*43758.5453);}void main(){vec2 g=vec2(0);float hh=0.;for(int i=0;i<44;i++){float f=float(i);float a=h(f+1.)*6.28318,k=2.+floor(26.*pow(h(f+7.),1.7));vec2 n=floor(vec2(cos(a),sin(a))*k+.5);float L=length(n);if(L<1.)continue;float am=1./pow(L,1.15);float p=6.2831853*(dot(n,vU)+h(f+3.));float s=sin(p);g+=n/L*cos(p)*am*L*.55;hh+=s*am;}vec3 q=normalize(vec3(-g*.17,1.));o=vec4(q.xy*.5+.5,hh*.18+.5,1.);}`, {}); pass(r, m, wn); m.dispose();
  const NR = 104, NS = 112, pos = new Float32Array(NR * NS * 2 + 2); let k = 2; const idx = []; for (let i = 0; i < NR; i++) { const R = 1.2 * Math.pow(9200 / 1.2, i / (NR - 1)); for (let j = 0; j < NS; j++) { const a = (j + (i & 1) * .5) / NS * TAU; pos[k++] = Math.cos(a) * R; pos[k++] = Math.sin(a) * R; } }
  for (let j = 0; j < NS; j++) idx.push(0, 1 + (j + 1) % NS, 1 + j); for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const a = 1 + i * NS + j, b = 1 + i * NS + (j + 1) % NS, c = a + NS, d = b + NS; if (i & 1) idx.push(a, b, d, a, d, c); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('g', new THREE.BufferAttribute(pos, 2)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, uWN: { value: wn.texture } }, defines: { ...U._def }, transparent: true, depthWrite: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `precision highp float;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 uCam;uniform float uTime;uniform sampler2D uTH;in vec2 g;out vec3 vP;out float vA;${GW}void main(){vec2 p=g+floor(uCam.xz*2.+.5)*.5;float d=length(g);float h=textureLod(uTH,(p+3074.)/6148.,0.).r;float a=clamp(-h/9.,0.,1.)*.85+.15;float y=0.;vec4 w;float f=1.-smoothstep(300.,1200.,d);y+=sin(dot(W0.xy,p)-W0.z*uTime)*W0.w*f;y+=sin(dot(W1.xy,p)-W1.z*uTime)*W1.w*f;f=1.-smoothstep(90.,260.,d);y+=sin(dot(W2.xy,p)-W2.z*uTime)*W2.w*f;y+=sin(dot(W3.xy,p)-W3.z*uTime)*W3.w*f;y*=a;y+=.13*sin(uTime*.62+vP.x*.0)*smoothstep(4.,.5,-h);vA=a;vP=vec3(p.x,y,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: `${COMMON}uniform sampler2D uTH,uWN;in vec3 vP;in float vA;out vec4 oC;${GW}
    void main(){vec3 V=uCam-vP;float L=length(V);V/=L;vec2 p=vP.xz;float h=textureLod(uTH,(p+3074.)/6148.,0.).r;if(max(abs(p.x),abs(p.y))>3070.)h=-30.;float dp=max(0.,vP.y-h);
     vec2 gr=vec2(0);float f=1.-smoothstep(300.,1200.,L);gr+=W0.xy*cos(dot(W0.xy,p)-W0.z*uTime)*W0.w*f+W1.xy*cos(dot(W1.xy,p)-W1.z*uTime)*W1.w*f+W2.xy*cos(dot(W2.xy,p)-W2.z*uTime)*W2.w+W3.xy*cos(dot(W3.xy,p)-W3.z*uTime)*W3.w;gr*=vA;
     float t=uTime;vec2 n1=texture(uWN,p*.071+vec2(-.021,.011)*t).xy*2.-1.,n2=texture(uWN,p.yx*.19+vec2(.027,-.034)*t).xy*2.-1.,n3=texture(uWN,p*.011+vec2(-.0043,.002)*t).xy*2.-1.;float ch=mix(.5,1.,vA);vec2 nn=(n1*.55+n2*.40+n3*.75)*ch*.62;float up=gl_FrontFacing?1.:-1.;vec3 N=normalize(vec3(nn.x-gr.x,1.,nn.y-gr.y));if(!gl_FrontFacing)N=-N;
     float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.);F*=mix(1.,.72,smoothstep(200.,2500.,L));vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;R=normalize(R);float ro=.03+.20*smoothstep(15.,1400.,L);
     float s=shadow(vP+vec3(0,.3,0),vec3(0,1,0));vec3 rf=sky(R,ro*8.);vec3 H=normalize(V+uSunDir);float a2=sq(sq(.10+ro*.9));float nh=max(dot(N,H),0.);float D=a2/(PI*sq((nh*a2-nh)*nh+1.));float sp=D*F*.25/max(nv,.12);
     vec3 li=uAmbUp*.9+uSunCol*max(uSunDir.y,0.)*.28*s;vec3 sh1=vec3(.055,.34,.31),dc=vec3(.006,.052,.085);float k=1.-exp(-dp*.33);vec3 sc=mix(sh1,dc,k)*li;sc+=vec3(.02,.16,.13)*uSunCol*s*pow(max(0.,dot(-V,uSunDir)*.5+.5),3.)*max(0.,vP.y+.15)*.35;
     float al=1.-exp(-dp*vec2(1.05,0.).x);
     // espuma: beira, linhas de arrebentação e carneirinhos
     float ns=texture(uWN,p*.23+t*vec2(-.02,.01)).z,ns2=texture(uWN,p*.057-t*vec2(.011,-.006)).z;float b=dp*1.55+ns2*2.6-.9+t*.52;float ln1=pow(.5+.5*sin(b*2.4),7.);float ed=smoothstep(.34,.02,dp);float fo=ed*(.35+.65*smoothstep(.42,.6,ns))+ln1*smoothstep(2.1,.3,dp)*smoothstep(.40,.62,ns*.65+ns2*.4)*vA*3.4;fo+=smoothstep(.27,.42,vP.y*vA)*smoothstep(.55,.72,ns)*.55*smoothstep(700.,60.,L);fo=clamp(fo,0.,1.);
     vec3 fc=vec3(.86,.9,.9)*(uAmbUp+uSunCol*max(uSunDir.y,0.)*s/PI);
     vec3 c=sc*al*(1.-F)+rf*F+uSunCol*sp*s;c+=lampAt(vP,vec3(0,1,0))*.05*(.3+F*4.);float A=clamp(al*(1.-F)+F,0.,1.);c=mix(c,fc,fo*.9);A=mix(A,1.,fo*.9);oC=vec4(fog(c/max(A,.02),vP)*A,A);}` });
  const me = new THREE.Mesh(g, mat); me.frustumCulled = false; me.renderOrder = 60; return me;
}
