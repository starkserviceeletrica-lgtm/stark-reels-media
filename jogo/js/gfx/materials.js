// Materiais do mundo: sólidos/ruas, fachadas com janelas em profundidade, folhagem, terreno, vidro e profundidade (sombra).
import * as THREE from '../../lib/three.min.js';
import { COMMON, TBN } from './lib.glsl.js';
import { K } from '../mesh.js';
const RM = (vs, fs, U, extra = {}, o = {}, def = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...U, ...extra }, defines: { ...U._def, ...def }, ...o });
const VH = `precision highp float;precision highp int;precision highp sampler2D;uniform mat4 projectionMatrix,viewMatrix,modelMatrix;uniform vec3 cameraPosition;uniform sampler2D uMask;in vec3 position;in vec3 chk;bool hid(){return chk.z>.5&&abs(texelFetch(uMask,ivec2(chk.xy+.5),0).r*255.-chk.z)>.5;}`; // chk = pedaço e nível de distância; a máscara diz que nível aparece em cada pedaço
const WET = /*glsl*/`
void wetness(inout vec3 alb,inout float ro,inout vec3 N,vec3 P,float por){if(uWet<.01)return;float up=smoothstep(.55,.95,N.y);float pud=smoothstep(.50,.66,vnoise(P.xz*.31)*.6+vnoise(P.xz*.9)*.4+uWet*.10)*up*step(.3,uWet);alb*=mix(1.,.52,uWet*por*(.35+.65*up));ro=mix(ro,mix(.28,.045,pud),uWet*(.4+.6*up));if(pud>0.){vec2 q=P.xz*2.3;vec2 c=fract(q)-.5;float k=hash(q),t=fract(uTime*1.3+k);float d=length(c);float rp=sin((d-t*.5)*46.)*smoothstep(.08,.0,abs(d-t*.5))*(1.-t);N=normalize(mix(N,vec3(0,1,0),pud*uWet)+vec3(c.x,0.,c.y)/max(d,.02)*rp*.13*pud*step(.25,uWet));}}`;
export function makeMaterials(U) {
  // ---------------------------------------------------------------- sólidos
  const solidVS = `${VH}in vec4 nrm,col,mat;in vec2 uv;uniform mat3 uNM;out vec3 vP,vN;out vec2 vU;out vec4 vC;flat out vec4 vM;flat out float vR;
#ifdef INST
in vec4 iA,iB;in vec3 iC;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
void main(){
#ifdef INST
vec3 p=qr(iB,position*iA.w)+iA.xyz;vN=qr(iB,nrm.xyz);vC=vec4(col.rgb*iC,col.a);
#else
#ifdef MODEL
vec3 p=(modelMatrix*vec4(position,1.)).xyz;vN=mat3(modelMatrix)*nrm.xyz;
#else
vec3 p=position;vN=nrm.xyz;
#endif
vC=col;
#endif
vP=p;vU=uv;vM=mat;vR=nrm.w*127.;if(hid()){gl_Position=vec4(2,2,2,1);return;}gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.);}`;
  const ROAD = /*glsl*/`
float ln(float x,float c,float w,float fw){return clamp((w*.5-abs(x-c))/fw+.5,0.,1.)*min(1.,w/fw);}
float dash(float s,float on,float per,float fw){float q=fract(s/per)*per;return mix(clamp(min(q,on-q)/fw+.5,0.,1.),on/per,smoothstep(per*.2,per*.6,fw));}
void road(vec2 u,int kd,int id,vec2 fw,inout vec3 alb,inout float ro,out float glow){glow=0.;float x=u.x,s=u.y,ax=abs(x),fx=max(fw.x,.004),fs=max(fw.y,.004);float n=vnoise(vP.xz*.8),n2=vnoise(vP.xz*.13);alb*=.80+.42*n2;
 float ptch=smoothstep(.70,.74,vnoise(vP.xz*vec2(.17,.23)+vnoise(vP.xz*1.3)*.12+9.));alb*=1.-.11*ptch;
 if(kd==0||kd>9)alb*=.94;if(kd==0)return;
 vec3 W=vec3(.72,.71,.68),Y=vec3(.78,.50,.07);float wear=smoothstep(.12,.5,n*.7+vnoise(vP.xz*4.7)*.5);float m=0.,y=0.,tr=0.;
 if(kd==5){m=max(ln(x,0.,.9,fx)*dash(s,30.,60.,fs),ln(ax,16.6,.5,fx));if(s<44.&&s>8.||s>1156.&&s<1192.)m=max(m,step(fract(ax/2.6),.6)*step(ax,14.5));alb=mix(alb,W,m*wear);alb*=1.-.35*exp(-sq((ax-4.)/2.6));return;}
 if(kd==6){y=max(ln(x,0.,.18,fx),max(ln(ax,8.3,.12,fx),ln(ax,8.62,.12,fx)));alb=mix(alb,Y,y*wear);return;}
 if(kd>9){if(kd==10)y=id==0?ln(x,0.,.12,fx)*dash(s,3.,7.,fs):max(ln(x,-.11,.1,fx),ln(x,.11,.1,fx));else if(kd==11)m=ln(x,0.,.11,fx)*dash(s,2.,5.,fs);else if(kd==16){float q=fract(x/1.1+s*.45);y=smoothstep(.5-fx,.5+fx,q)*(1.-smoothstep(1.-fx,1.,q));alb=mix(alb*.8,Y*1.15,y*(.55+.45*wear));ro=.7;return;}else{float z=smoothstep(.6-fs,.6+fs,s)*(1.-smoothstep(3.6-fs,3.6+fs,s)),st=clamp((abs(fract(x/.95)-.5)-.25)/(fx/.95)+.5,0.,1.);m=z*mix(st,.5,smoothstep(.3,.9,fx));if(kd<14)m=max(m,ln(s,4.75,.4,fs)*(kd==12?step(x,-.1):1.));}alb=mix(alb,W,m*wear*.86);alb=mix(alb,Y,y*wear*.9);ro=mix(ro,.62,max(m,y)*wear*.7);return;}
 if(kd==9){float t=exp(-sq((ax-.85)/.42));alb*=mix(1.12,.78,t);ro=.95;return;}
 float jd=kd==1?99.:s;
 if(id==0){y=max(ln(x,-.09,.08,fx),ln(x,.09,.08,fx)*dash(s,3.,6.,fs));m=ln(ax,3.62,.09,fx)*dash(s,1.2,2.6,fs);tr=exp(-sq((abs(ax-1.75)-.78)/.34));}
 else if(id==1){y=ln(ax,1.15,.11,fx);m=max(ln(ax,4.72,.12,fx)*dash(s,3.,8.,fs),ln(ax,8.25,.1,fx));tr=max(exp(-sq((abs(ax-3.)-.78)/.34)),exp(-sq((abs(ax-6.4)-.78)/.34)));}
 else if(id==2){y=max(ln(x,-.11,.1,fx),ln(x,.11,.1,fx)*dash(s,4.,8.,fs));m=ln(ax,3.75,.12,fx);tr=exp(-sq((abs(ax-1.95)-.8)/.36));}
 else if(id==4){y=max(ln(x,-.11,.1,fx),ln(x,.11,.1,fx));m=ln(ax,4.3,.12,fx);tr=exp(-sq((abs(ax-2.1)-.8)/.36));}
 if(jd<90.){float hw=id==1?8.6:5.7;float z=smoothstep(1.1-fs,1.1+fs,jd)*(1.-smoothstep(4.3-fs,4.3+fs,jd))*step(ax,hw-.35)*(id==1?step(.85,ax):1.);float st=clamp((abs(fract(x/1.05)-.5)-.24)/(fx/1.05)+.5,0.,1.);float cut=step(jd,5.8);m*=1.-cut;y*=1.-cut;m=max(m,z*mix(st,.5,smoothstep(.3,.9,fx)));float side=kd==2?-1.:1.;m=max(m,ln(jd,5.35,.42,fs)*step(0.,x*side)*step(ax,hw-.4)*(id==1?step(1.,ax):1.));}
 alb*=1.-.17*tr;alb*=1.-.10*smoothstep(1.6,0.,(id==1?8.6:5.7)-ax)*step(float(id),1.);alb=mix(alb,W,m*wear*.92);alb=mix(alb,Y,y*wear*.92);ro=mix(ro,.62,max(m,y)*wear*.7);
 if(uNight>0.){float sp=id==1?30.:27.;float q=(fract(s/sp)-.5)*sp;float dl=id==1?ax-2.:ax-5.;glow=exp(-(q*q+dl*dl)*.012);}}`;
  const solidFS = (o) => `${COMMON}${TBN}${WET}
uniform sampler2DArray tA,tB;uniform sampler2D uSign,uArte,uRooms;in vec3 vP,vN;in vec2 vU;in vec4 vC;flat in vec4 vM;flat in float vR;out vec4 oC;${ROAD}
uniform float uFade;
vec3 pool(vec3 P,vec3 V,vec3 tint){float t=uTime,ds=length(uCam-P);vec2 w=P.xz+.22*vec2(sin(P.z*1.7+t*.7),sin(P.x*1.5-t*.6)),g=vec2(0);float a=.055,f=1.7,k=.5;for(int i=0;i<6;i++){vec2 d=vec2(cos(k),sin(k));g+=d*cos(dot(w,d)*f+t*(.9+.33*float(i)))*a*(1.-smoothstep(14.,60.,ds*f*.12));f*=1.63;a*=.84;k+=2.4;}
vec3 N=normalize(vec3(-g.x,1.,-g.y));float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec2 q=w*2.3+g*4.;float c1=sin(q.x+1.4*sin(q.y*.9+t*.9))*sin(q.y*1.15+1.3*sin(q.x*.8-t*.7)),ca=pow(1.-abs(c1),7.)/(1.+ds*.07);float s=shadow(P,vec3(0,1,0));vec3 c=tint*(uAmbUp*.9+uSunCol*uSunDir.y*s/PI*(.72+.85*ca))*(1.-.35*clamp((g.x+g.y)*3.,-1.,1.))+tint*uNight*vec3(.25,.6,.7);return mix(c,sky(R,.35),F)+uSunCol*pow(max(0.,dot(R,uSunDir)),420.)*3.*s;}
void main(){int kd=int(vM.y+.5);vec3 N=normalize(vN),V=normalize(uCam-vP);
#ifdef DUPLA
if(!gl_FrontFacing)N=-N;
#endif
float ao=vC.a;vec3 tint=vC.rgb*vC.rgb;float inn=0.;vec3 room=vec3(0);if(vR>.5){room=texelFetch(uRooms,ivec2(int(vR+.5),0),0).rgb;inn=1.;}
 if(kd==${K.LUZ}){float k=vM.w/255.;float on=vM.z>.5?uNight:1.;vec3 c=tint*(k*(on*14.*k+.10))+tint*ambient(N)*.8*(1.-.7*on);if(inn>.5)c=tint*(k*dot(room,vec3(9.))+.3);oC=vec4(fog(c,vP),1.);return;}
 if(kd==${K.AGUA}){oC=vec4(fog(pool(vP,V,tint),vP),1.);return;}
 if(kd==${K.PLACA}){vec4 t=vM.z>.5?texture(uArte,vU):texture(uSign,vU);vec3 a=t.rgb*t.rgb,g=a;if(vM.z>1.5){vec3 k=t.rgb/max(t.a,.004);k*=k;a=mix(tint,k,t.a);g=mix(tint*.3,k,t.a);}vec3 c=lit(vP,N,V,a*.9,.42,0.,ao,inn,room);c+=g*vM.w/255.*mix(.0,4.2,max(uNight,inn*.25));oC=vec4(fog(c,vP),1.);return;}
 vec2 uv=kd==${K.VIA}?(vM.z<.5||vM.z>9.5?vP.xz:vU)*.25:vU;vec2 fw=kd==${K.VIA}?fwidth(vU):vec2(0);
 vec4 a=texture(tA,vec3(uv,vM.x)),b=texture(tB,vec3(uv,vM.x));mat3 M=tbn(N,vP,uv);N=normalize(M*nmap(b.xy,1.));
 vec3 alb=a.rgb*a.rgb*tint;float ro=a.a,me=b.a;ao*=mix(1.,b.b,.8);
 if(kd==${K.VIA}){float gl;road(vU,int(vM.z+.5),int(vM.w+.5),fw,alb,ro,gl);wetness(alb,ro,N,vP,1.);vec3 c=lit(vP,N,V,alb,ro,0.,ao,0.,room);
  if(uNight>0.){vec2 e=abs((vP.xz-uLampP.xy)*uLampP.z);float k=smoothstep(.4,.5,max(e.x,e.y));c+=alb*vec3(1.,.72,.42)*gl*k*uNight*2.6;
   if(uWet>.1&&k<1.){vec3 R=reflect(-V,N);float t=5./max(R.y,.12);vec3 q=vP+R*min(t,26.);c+=lampAt(vec3(q.x,vP.y,q.z),vec3(0,1,0))*.05*uWet*pow(1.-max(dot(N,V),0.),2.);}}
  oC=vec4(fog(c,vP),1.);return;}
 if(vM.z>.5)ro=vM.z/255.*(.75+.5*a.a);if(vM.w>.5)me=vM.w/255.;
 alb*=.84+.32*vnoise(vP.xz*.21+vP.y*.17);if(inn<.5)wetness(alb,ro,N,vP,.8);
 vec3 c=lit(vP,N,V,alb,ro,me,ao,inn,room);oC=vec4(fog(c,vP),1.);}`;
  const M = {}; M.solid = RM(solidVS, solidFS(), U); M.obj = RM(solidVS, solidFS(), U, {}, {}, { MODEL: 1 }); M.inst = RM(solidVS, solidFS(), U, {}, {}, { INST: 1 });
  // vidro transparente (varandas, pontos de ônibus, janelas)
  const glassFS = `${COMMON}uniform sampler2D uRooms;in vec3 vP,vN;in vec2 vU;in vec4 vC;flat in vec4 vM;flat in float vR;out vec4 oC;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(!gl_FrontFacing)N=-N;vec3 R=reflect(-V,N);float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);F=min(F*1.6,1.);vec3 c=sky(R,.6);if(R.y<.2)c=mix(uAmbSide*.4,c,smoothstep(-.02,.2,R.y));c*=F;float s=shadow(vP,N);c+=uSunCol*pow(max(0.,dot(R,uSunDir)),700.)*6.*s;vec3 t=vC.rgb*vC.rgb;c+=t*(uAmbSide*.10+lampAt(vP,N)*.05);float a=clamp(F+.16+.18*(1.-max(dot(N,V),0.)),0.,1.);oC=vec4(fog(c/max(a,.01),vP)*a,a);}`;
  const tp = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  M.glass = RM(solidVS, glassFS, U, {}, tp); M.glassObj = RM(solidVS, glassFS, U, {}, tp, { MODEL: 1 }); M.glassInst = RM(solidVS, glassFS, U, {}, tp, { INST: 1 });
  // ---------------------------------------------------------------- fachadas
  const facVS = `${VH}in vec4 nrm,col,mat,ext;in vec2 uv;out vec3 vP;flat out vec3 vN;out vec2 vU;out vec4 vC;flat out vec4 vM,vE;
void main(){
#ifdef MODEL
vec3 p=(modelMatrix*vec4(position,1.)).xyz;vN=mat3(modelMatrix)*nrm.xyz;
#else
vec3 p=position;vN=nrm.xyz;
#endif
vP=p;vU=uv;vC=col;vM=mat;vE=ext;if(hid()){gl_Position=vec4(2,2,2,1);return;}gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.);}`;
  const facFS = `${COMMON}${WET}
uniform sampler2DArray tA,tB;uniform vec4 uLitP;in vec3 vP;flat in vec3 vN;in vec2 vU;in vec4 vC;flat in vec4 vM,vE;out vec4 oC;
vec3 pick(float h){return h<.2?vec3(.62,.55,.45):h<.4?vec3(.50,.55,.55):h<.6?vec3(.66,.60,.52):h<.8?vec3(.55,.42,.34):vec3(.42,.48,.44);}
void main(){
 vec3 N=normalize(vN),V=normalize(uCam-vP);vec3 T=normalize(cross(vec3(0,1,0),N)),B=vec3(0,1,0);int st=int(vM.x+.5);float sd=vM.y;bool gf0=vM.z>.5;
 float W=vE.x,H=vE.y;vec2 cs=vE.xy,ci=floor(vU),m=(vU-ci)*cs,fw=max(fwidth(vU),1e-5),fm=fw*cs;float px=max(fw.x,fw.y),pm=max(fm.x,fm.y);
 vec2 sh=vec2(sd*37.,vE.w*13.);float h0=hash(ci+sh),h1=hash(ci+sh+vec2(91.,7.)),hb=hash(sh+.5);
 vec3 wc=vC.rgb*vC.rgb;vec4 r=vec4(9e3,-9e3,0.,0.);float dep=.16,fr=.05,wl=5.,wt=3.,rf=.07,D=5.,arch=0.,trim=0.,cur=.5,shop=0.,off=0.,ab=0.;vec2 pn=vec2(2.,1.);vec3 fc=vec3(.62),gt=vec3(.86,.93,.90),tc=vec3(.82,.80,.75);
 if(st==0){r=vec4(-9e3,9e3,.0,H);dep=.03;fr=.05;pn=vec2(max(1.,floor(W/1.8+.5)),1.);rf=.40;D=7.;cur=0.;off=1.;fc=vec3(.10,.11,.12);gt=mix(wc*1.5,vec3(.6),.25);wc*=.3;wl=10.;wt=2.;}
 else if(st==1){r=vec4(-9e3,9e3,.95,H-.5);dep=.20;pn=vec2(3.,1.);rf=.16;D=7.;cur=.12;off=1.;fc=vec3(.16);wl=1.;wt=4.;}
 else if(st==2){float w=min(1.7,W-1.1);r=vec4((W-w)*.5,(W+w)*.5,1.,2.45);dep=.18;pn=vec2(2.,1.);trim=.5;}
 else if(st==3){float w=min(2.7,W-.7);r=vec4((W-w)*.5,(W+w)*.5,.04,2.42);dep=.14;pn=vec2(3.,1.);rf=.10;fc=vec3(.50);}
 else if(st==4){r=vec4(.35,W-.35,.04,2.55);dep=.16;pn=vec2(3.,1.);rf=.12;fc=vec3(.32,.30,.28);}
 else if(st==5){r=vec4(W*.5-.8,W*.5+.8,.9,2.5);dep=.20;pn=vec2(2.,2.);wl=7.;wt=1.6;trim=.35;fc=vec3(.55);}
 else if(st==6){float up=gf0?0.:1.;r=vec4(W*.5-.58,W*.5+.58,up>.5?.06:.85,2.95);dep=.24;pn=vec2(2.,4.);arch=.5;trim=1.;tc=vec3(.86,.84,.78);fc=vec3(.80,.78,.72);D=4.;}
 else if(st==7){float ox=(h1-.5)*.7;if(h0<.76)r=vec4(W*.5-.6+ox,W*.5+.6+ox,1.,2.05);dep=.10;pn=vec2(2.,1.);if(hb<.45){wl=6.;wt=1.6;wc=vec3(.9);}D=3.5;fc=vec3(.55);}
 else if(st==8){r=vec4(.4,W-.4,H-2.1,H-.9);dep=.07;pn=vec2(4.,1.);wl=9.;wt=2.4;fc=vec3(.3);D=12.;cur=0.;if(m.y<1.3&&vU.y<1.){wl=1.;wt=4.;wc=vec3(.55);}}
 else if(st==9){r=vec4(-9e3,9e3,.30,H-.38);dep=.62;pn=vec2(2.,1.);rf=.12;D=6.;off=1.;cur=.2;wl=1.;wt=4.;fc=vec3(.22);}
 else if(st==10){r=vec4(.22,W-.22,.42,H-.75);dep=.22;pn=vec2(2.,1.);rf=.10;D=7.;shop=1.;cur=0.;fc=vec3(.15);if(hb<.62){r=vec4(.07,W-.07,.03,H-.72);dep=.3;pn=vec2(1.);fr=.01;rf=0.;ab=1.;}}
 else if(st==12){r=vec4(.10,W-.10,.06,H-.42);dep=.22;pn=vec2(2.,1.);rf=.13;D=9.;shop=2.;cur=0.;fc=vec3(.18,.17,.16);wl=25.;wt=2.4;wc=mix(wc,vec3(.7),.5);}
 else if(st==13){if(h0<.62)r=vec4(W*.5-.85,W*.5+.85,1.,2.25);dep=.14;pn=vec2(2.,1.);trim=.8;}
 else if(st==17){float w=.56+.1*step(.5,hb);if(h0<.74)r=vec4(W*.5-w,W*.5+w,.95,2.3);dep=.17;pn=vec2(2.,hb<.4?1.:3.);trim=1.;fc=hb<.3?vec3(.80,.79,.75):hb<.6?vec3(.30,.19,.11):vec3(.44,.47,.47);}
 else if(st==15){r=vec4(W*.5-.68,W*.5+.68,gf0?.35:.08,min(3.5,H-.75));dep=.28;pn=vec2(2.,5.);arch=gf0||hb<.5?.5:0.;trim=1.;tc=vec3(.88,.85,.78);fc=vec3(.80,.78,.72);D=5.;}
 else if(st==16){r=vec4(W*.5-1.15,W*.5+1.15,gf0?.05:1.4,H-1.3);dep=.32;pn=vec2(4.,4.);arch=.5;trim=1.;tc=vec3(.80,.76,.68);fc=vec3(.20,.24,.24);D=9.;}
 // distância até a borda da janela (metros, positivo dentro)
 float e=min(min(m.x-r.x,r.y-m.x),min(m.y-r.z,r.w-m.y));float cx=(r.x+r.y)*.5,rr=(r.y-r.x)*.5;
 if(arch>0.&&m.y>r.w-rr*.62)e=rr-length(vec2(m.x-cx,(m.y-(r.w-rr*.62))/.62));
 float wm=clamp(e/pm+.5,0.,1.);float cov=clamp((min(r.y,W)-max(r.x,0.))*(r.w-r.z)/(W*H),0.,1.);float far=smoothstep(.22,.62,px);wm=mix(wm,cov,far);
 // brises verticais: aletas de concreto na frente do vidro
 float fin=0.;if(st==9){float q=fract(vU.x*4.)*W*.25;vec3 vd=vec3(dot(-V,T),0.,dot(-V,N));float tx=vd.x/max(-vd.z,.1)*.5;float w0=.16;float a=q/(W*.25);float s=clamp((.16-q)/pm+.5,0.,1.);float ext=abs(tx);float qq=tx>0.?(W*.25-q):(q-.16);fin=max(s,clamp((ext-qq)/pm+.5,0.,1.)*step(0.,qq));fin=mix(fin,min(1.,(.16+ext)/(W*.25)),far);}
 bool closed=shop==1.&&(h0<.18+.62*uLitP.z);vec3 col=vec3(0);float ao=vC.a;
 if(wm<1.||fin>0.){ // parede
  vec2 wu=vec2(vU.x*W,vU.y*H)/wt;vec4 a=texture(tA,vec3(wu,wl)),b=texture(tB,vec3(wu,wl));vec3 alb=a.rgb*a.rgb*wc;float ro=a.a;vec2 nb=(b.xy*2.-1.);vec3 Nw=normalize(T*nb.x+B*nb.y+N);float ow=ao*mix(1.,b.b,.8);
  if(trim>0.&&far<1.){float tw=trim>=1.?.17:trim>.6?.11:.07;float t=clamp((e+tw)/pm+.5,0.,1.)*(1.-far);if(trim<.6)t*=step(m.y,r.z)+step(r.w,m.y)*step(trim,.4);alb=mix(alb,tc*(.85+.15*a.g),t);ow*=1.-.22*smoothstep(.0,.05,-e-tw)*smoothstep(.14,.05,-e-tw)*(1.-far);}
  if(r.y>r.x){float s=smoothstep(r.x-.1,r.x+.15,m.x)*smoothstep(r.y+.1,r.y-.15,m.x)*smoothstep(r.z-1.1,r.z,m.y)*step(m.y,r.z);alb*=1.-.20*s*vnoise(vec2(vU.x*W*5.,vU.y*1.3+h0*9.))*(1.-far);}
  float dirt=vnoise(vec2(vU.x*W*.35,vU.y*H*.13)+sh);alb*=.80+.34*dirt;if(gf0||vU.y<1.)alb*=mix(.62,1.,smoothstep(.0,.9,vU.y*H+dirt*.5));if(st<2||st==9)alb*=1.-.25*smoothstep(.06,.0,abs(m.y-.02))*(1.-far);if(gf0&&st>10&&st!=12&&hb<.42){float bd=1.-smoothstep(.78,.80,vU.y*H);alb=mix(alb,wc*(hb<.2?vec3(.42,.40,.40):vec3(.60,.44,.34))*(.8+.2*a.g),bd*.85);}
  if(fin>0.&&wm>0.){Nw=fin<1.?N:normalize(N*.55+T*(dot(V,T)>0.?.8:-.8));}
  wetness(alb,ro,Nw,vP,.5);col=lit(vP,Nw,V,alb,ro,0.,ow,0.,vec3(0));}
 if(wm>0.&&fin<1.){ // janela
  vec3 vd=vec3(dot(-V,T),dot(-V,B),dot(-V,N));float iz=1./max(-vd.z,.07);vec2 g=m+vd.xy*iz*dep;vec2 gi=ci;if(r.x<-1e3){float k=floor(g.x/W);gi.x+=k;g.x-=k*W;}
  h0=hash(gi+sh);h1=hash(gi+sh+vec2(91.,7.));float h2=hash(gi+sh+vec2(5.,57.)),h3=hash(gi+sh+vec2(33.,71.));float ge=min(min(g.x-r.x,r.y-g.x),min(g.y-r.z,r.w-g.y));if(arch>0.&&g.y>r.w-rr*.62)ge=rr-length(vec2(g.x-cx,(g.y-(r.w-rr*.62))/.62));
  float L0=max(r.x,0.),L1=min(r.y,W);vec2 ps=vec2((L1-L0)/pn.x,(r.w-r.z)/pn.y),q=mod(g-vec2(L0,r.z),ps);float fe=min(min(q.x,ps.x-q.x),min(q.y,ps.y-q.y));float fk=1.-clamp((fe-fr*.5)/pm+.5,0.,1.);fk=mix(fk,min(1.,fr*2./min(ps.x,ps.y)),smoothstep(.1,.5,px));
  float rev=(1.-clamp(ge/pm+.5,0.,1.))*(1.-far);vec3 w=vec3(0);
  if(gf0&&(st==13||st==17||st==2)&&h3<.72){float q=min(abs(fract((g.x-L0)/.115)-.5)*.115,abs(fract((g.y-r.z)/.46)-.5)*.46);float gb=clamp((.011-q)/pm+.5,0.,1.)*(1.-smoothstep(.02,.06,pm))+.17*smoothstep(.02,.06,pm);fc=mix(fc,hb<.6?vec3(.86,.85,.80):vec3(.10,.11,.12),step(fk,gb));fk=max(fk,gb);}
  // veneziana de madeira (colonial) ou porta de enrolar (loja fechada)
  float shut=0.;vec3 sc=vec3(0);if(st==6&&h2<.55||st==17&&h2<.42){shut=1.;sc=mix(vec3(.10,.24,.30),vec3(.12,.26,.15),step(.5,hb))*(hb<.25?vec3(3.,1.6,1.):vec3(1.));float s=fract(g.y/.075);sc*=.55+.6*smoothstep(.0,.6,s);if(abs(g.x-cx)<.02)sc*=.3;}
  if(closed){shut=1.;float s=fract(g.y/.11);sc=vec3(.34,.35,.36)*(.55+.55*smoothstep(0.,.5,s)*smoothstep(1.,.5,s))*mix(vec3(1),pick(h2)*1.6,.4);}
  if(shut>0.){fk=1.;fc=sc;}
  if(rev>0.||fk>0.){vec3 n=N;vec3 alb=fc;float o=ao*.8,ro=.42;if(rev>.5){alb=mix(wc,vec3(.6),.2)*.85;ro=.85;o=ao*.62;n=g.y<r.z?B:g.y>r.w?-B:g.x<r.x?T:-T;if(arch>0.&&g.y>r.w-rr*.62&&n!=B)n=-normalize(T*(g.x-cx)+B*(g.y-(r.w-rr*.62)));}w=lit(vP-N*dep,n,V,alb,ro,0.,o,0.,vec3(0))*max(rev,fk);}
  float gk=(1.-rev)*(1.-fk);
  if(gk>0.){ // vidro + cômodo
   vec3 Ng=normalize(N+(T*(hash(gi*7.+floor((g-vec2(L0,r.z))/ps)+sh)-.5)+B*(h3-.5))*(off>.5?.028:.012));vec3 R=reflect(-V,Ng);float nv=max(dot(Ng,V),0.);float F=ab>.5?0.:rf+(1.-rf)*pow(1.-nv,5.);
   vec3 rc=sky(R,off>.5?.0:.6);float az=atan(R.z,R.x)*7.,bi=floor(az);float hh=mix(hash(vec2(bi,3.)),hash(vec2(bi+1.,3.)),step(.8,fract(az)))*.30+.02-max(0.,vP.y-20.)*.006;vec3 bc=(uAmbSide*.42+uSunCol*.035*max(0.,dot(normalize(vec3(-R.x,.3,-R.z)),uSunDir)))*(.7+.5*hash(vec2(bi,9.)))+uNight*vec3(.05,.038,.022)*step(.8,hash(floor(vec2(az*9.,R.y*60.))));rc=mix(bc,rc,smoothstep(hh-.015,hh+.015,R.y));
   float sun=pow(max(0.,dot(R,uSunDir)),900.);if(sun>.002)rc+=uSunCol*sun*7.*shadow(vP,N);
   vec3 ic;float litp=shop>.5?(shop>1.5?1.:.92):off>.5?uLitP.y:uLitP.x;float grp=off>.5?hash(floor(gi*vec2(.34,1.))+sh+19.):h1;float on=step(grp,litp)*max(uNight,shop>.5?.35:.0);vec3 lc=off>.5?mix(vec3(.95,1.,1.02),vec3(1.,.86,.64),step(.7,h2)):h2<.75?vec3(1.,.72,.42):h2<.92?vec3(.95,.95,.9):vec3(.45,.6,1.);if(shop>.5)lc=vec3(1.,.88,.70);
   if(far<1.){float yr=st==0&&g.y<.92?1.:0.;
    vec3 ro3=vec3(g,0.),rd=vec3(vd.xy,min(vd.z,-.03));float tz=D/-rd.z,tx=abs(rd.x)<1e-4?9e4:((rd.x>0.?W:0.)-g.x)/rd.x,ty=abs(rd.y)<1e-4?9e4:((rd.y>0.?H-.22:.0)-g.y)/rd.y;float t=max(0.,min(tz,min(tx,ty)));vec3 hp=ro3+rd*t;float zd=-hp.z;vec3 wcI=pick(h3);vec3 a;float lmp=0.;
    if(t==ty){if(rd.y>0.){a=vec3(.78);vec2 z=abs(fract(vec2(hp.x/(W*.5),zd/2.2))-.5);lmp=off>.5||shop>.5?step(z.x,.30)*step(z.y,.13):step(length(vec2(hp.x-W*.5,zd-D*.45)),.24);}else a=off>.5?vec3(.24,.26,.29):shop>.5?vec3(.55,.52,.47):vec3(.36,.24,.15);}
    else{a=wcI;if(shop==1.){vec2 z=vec2(t==tz?hp.x:zd,hp.y);if(hp.y<2.3){float rk=fract(z.y/.42);vec2 id=floor(vec2(z.x/.17,z.y/.42));float bg=hash(floor(id*vec2(.34,1.))+sh);vec3 pc=mix(mix(vec3(.62,.56,.48),pick(bg)*1.1,.55),.30+.27*cos(6.283*(hash(id*vec2(.5,1.)+sh+3.)+vec3(0.,.33,.67))),.5)*(.3+.95*hash(id+sh+40.));a=rk<.10?vec3(.42):rk>.86-.3*hash(id+sh+9.)?vec3(.09):pc;}}else if(shop==2.)a=vec3(.62,.55,.46)*(.8+.2*step(.5,fract(hp.y*1.2)));else if(t==tz){vec2 z=vec2(hp.x/W,hp.y);if(z.x>.62&&z.x<.86&&z.y<2.1)a=vec3(.30,.19,.12);else if(abs(z.x-.32)<.13&&abs(z.y-1.6)<.32)a=mix(vec3(.8,.75,.6),vec3(h1,h2,.4),step(abs(z.x-.32),.11)*step(abs(z.y-1.6),.28));}}
    float tf=D*(.38+.2*h2)/-rd.z;if(tf<t&&shop<.5){vec3 p2=ro3+rd*tf;float ob=abs(p2.x/W-.35-.3*h1);float hgt=off>.5?(fract(p2.x/1.5+h1)<.8?1.12:.72):(ob<.27?.86:ob<.30?.62:0.);if(p2.y<hgt){a=off>.5?vec3(.30,.31,.33):mix(vec3(.35,.16,.12),vec3(.18,.25,.32),step(.5,h3))*(.7+.4*step(.45,p2.y));zd=-p2.z;hp=p2;lmp=0.;}}
    float dayL=exp(-zd*.42);vec3 il=uAmbSide*((.62+.5*ab)*dayL+.05)+lc*on*(1.15*(.55+.45*hp.y/H))*(shop>.5?1.3:1.);ic=a*il+lc*on*lmp*6.;
    // cortina / persiana
    if(cur>0.&&shop<.5){float cz=.10/-rd.z;vec2 c2=g+rd.xy*cz;float u=(c2.x-L0)/(L1-L0);float op=h2<cur*.45?.0:h2<cur?.72:1.;bool cv=abs(u-.5)*2.>op*.92+.06;if(st<2||st==9)cv=c2.y>r.w-(r.w-r.z)*h3*.8&&h1<.6;if(cv){float fo=.78+.22*sin(u*(38.+h3*30.));vec3 cc=mix(vec3(.80,.76,.68),pick(h1)*1.2,step(.6,h3));if(st<2||st==9){cc=vec3(.72);fo=.7+.3*step(.3,fract(c2.y/.07));}ic=cc*fo*(uAmbSide*.75+lc*on*.42);}}
    ic=mix(ic,gt*uAmbSide*.10,yr);}
   else ic=vec3(0);
   // média à distância, preservando o cintilar das janelas acesas
   if(far>0.){float lv=max(0.,log2(px*3.)),l0=floor(lv),s0=exp2(l0),s1=s0*2.;float a0=step(hash(floor(vU/s0)+sh+3.),litp),a1=step(hash(floor(vU/s1)+sh+3.),litp);float o2=mix(a0,a1,lv-l0)*max(uNight,shop>.5?.35:0.);vec3 av=uAmbSide*vec3(.11,.105,.10)+lc*o2*.36;ic=mix(ic,av,far);}
   w+=(ic*gt*(1.-F)+rc*F*mix(vec3(1),gt,off*.55))*gk;}
  col=mix(col,w,wm*(1.-fin));}
 oC=vec4(fog(col,vP),1.);}`;
  M.facade = RM(facVS, facFS, U); M.facadeObj = RM(facVS, facFS, U, {}, {}, { MODEL: 1 });
  // ---------------------------------------------------------------- folhagem
  const folVS = `${VH}in vec4 nrm,col,mat;in vec2 uv;uniform float uTime;uniform vec3 uWindv;out vec3 vP,vN;out vec2 vU;out vec4 vC;flat out float vL;void main(){vL=mat.x;vec3 p=position;float s=mat.y/255.;float ph=dot(p.xz,vec2(.13,.17));vec2 w=uWindv.xy*(.5+.5*sin(uTime*1.7+ph)+.35*sin(uTime*3.9+ph*3.1+p.y));p.xz+=w*s*s*.55*uWindv.z;p.xz+=.022*s*vec2(sin(uTime*6.+p.y*5.+p.x*3.),cos(uTime*5.3+p.x*4.+p.z*3.))*uWindv.z;vP=p;vN=nrm.xyz;vU=uv;vC=col;if(hid()){gl_Position=vec4(2,2,2,1);return;}gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.);}`;
  const folFS = `${COMMON}uniform sampler2D uLeaf;in vec3 vP,vN;in vec2 vU;in vec4 vC;flat in float vL;out vec4 oC;void main(){vec4 t=texture(uLeaf,vU);vec2 q=vU*1024.;float lod=.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))+1e-6);float a=t.a*(1.+max(0.,lod)*.32);if(vL>.5&&vL<4.5||vL>6.5){vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));a*=smoothstep(.02,.34,abs(dot(fn,normalize(uCam-vP))));}if(a<.5)discard;
 vec3 N=normalize(vN),V=normalize(uCam-vP);vec3 alb=t.rgb*t.rgb*vC.rgb*vC.rgb*1.25;alb*=.8+.4*vnoise(vP.xz*.06);float ao=vC.a*vC.a;float nl=dot(N,uSunDir),s=shadow(vP,N);float df=max(0.,nl*.75+.25);float tr=max(0.,-dot(N,uSunDir)*.5+.5)*(.25+1.1*pow(max(0.,dot(-V,uSunDir)),4.));vec3 c=alb/PI*uSunCol*s*(df*mix(.5,1.,ao)+tr*vec3(1.1,1.15,.55)*ao);c+=alb*ambient(N)*ao*1.05*skyVis(vP);c+=alb*lampAt(vP,vec3(0,1,0))*ao;float F=.04*pow(1.-max(dot(N,V),0.),3.);c+=F*uAmbUp*ao;oC=vec4(fog(c,vP),1.);}`;
  M.foliage = RM(folVS, folFS, U, {}, { side: THREE.DoubleSide });
  // ---------------------------------------------------------------- terreno
  const terVS = `${VH}out vec3 vP;void main(){vP=position;if(hid()){gl_Position=vec4(2,2,2,1);return;}gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.);}`;
  const terFS = `${COMMON}${WET}uniform sampler2DArray tA,tB;uniform sampler2D uTN,uTS;in vec3 vP;out vec4 oC;
void smp(float l,vec3 P,vec3 N,float ts,out vec4 a,out vec4 b,out vec3 n){vec3 q=P/ts;vec3 A=abs(N);vec2 u;if(l==17.&&A.y<.72){if(A.x>A.z){u=q.zy;}else u=q.xy;}else u=q.xz;vec3 dx=dFdx(q),dy=dFdy(q);vec2 gx=l==17.&&A.y<.72?(A.x>A.z?dx.zy:dx.xy):dx.xz,gy=l==17.&&A.y<.72?(A.x>A.z?dy.zy:dy.xy):dy.xz;a=textureGrad(tA,vec3(u,l),gx,gy);b=textureGrad(tB,vec3(u,l),gx,gy);vec2 k=b.xy*2.-1.;n=l==17.&&A.y<.72?(A.x>A.z?normalize(N+vec3(0,k.y,k.x)):normalize(N+vec3(k.x,k.y,0))):normalize(N+vec3(k.x,0,k.y));}
void main(){vec2 w=vP.xz/6144.+.5;vec4 tn=texture(uTN,w),s=texture(uTS,(vP.xz+6144.)/12288.);vec3 N;N.xz=tn.xy*2.-1.;N.y=sqrt(max(.02,1.-dot(N.xz,N.xz)));N=normalize(N);vec3 V=normalize(uCam-vP);float ns=vnoise(vP.xz*.07),n2=vnoise(vP.xz*.35);
 float wS=smoothstep(.25,.75,s.r+(ns-.5)*.3),wR=smoothstep(.3,.7,s.g+(n2-.5)*.35+smoothstep(.80,.62,N.y)*.8),wF=smoothstep(.2,.7,s.b+(ns-.5)*.4),wC=smoothstep(.4,.6,s.a),wT=smoothstep(.60,.82,ns*.6+n2*.4)*.8;
 float lay[6];float wg[6];lay[0]=14.;wg[0]=.35;lay[1]=16.;wg[1]=wS*2.;lay[2]=17.;wg[2]=wR*2.4;lay[3]=18.;wg[3]=wF*.8;lay[4]=19.;wg[4]=wC*1.4;lay[5]=15.;wg[5]=wT*.5;
 int i0=0,i1=0;float m0=-1.,m1=-1.;for(int i=0;i<6;i++){if(wg[i]>m0){m1=m0;i1=i0;m0=wg[i];i0=i;}else if(wg[i]>m1){m1=wg[i];i1=i;}}
 vec4 a,b;vec3 n;smp(lay[i0],vP,N,lay[i0]==17.?7.:4.5,a,b,n);if(m1>.02){vec4 a2,b2;vec3 q;smp(lay[i1],vP,N,lay[i1]==17.?7.:4.5,a2,b2,q);float k=clamp((m1/(m0+m1)-.5+(b2.z-b.z)*.35)*3.+.5,0.,1.);k=min(k,m1/(m0+m1)*1.9);a=mix(a,a2,k);b=mix(b,b2,k);n=mix(n,q,k);}
 vec3 alb=a.rgb*a.rgb*(.72+.5*vnoise(vP.xz*.013)+.18*(n2-.5));alb*=mix(vec3(1.08,1.02,.86),vec3(.90,1.02,.92),vnoise(vP.xz*.0047+7.));if(wR>.02){vec3 q=vP/29.;vec2 u=abs(N.x)>abs(N.z)?q.zy:q.xy;u=mix(u,q.xz,step(.72,N.y));vec3 big=textureLod(tA,vec3(u,17.),2.5).rgb;float st=vnoise(vec2((vP.x+vP.z)*.10,vP.y*.017)+ns*2.),ld=vnoise(vec2(dot(vP.xz,vec2(.02,.017)),vP.y*.16));vec3 rk=alb*(.55+.9*big.g)*(.55+.62*st)*(.82+.30*ld);float ms=smoothstep(.50,.80,N.y+(n2-.5)*.5+(ns-.5)*.35);rk=mix(rk,rk*vec3(.52,.68,.30)*1.15,ms*.85);alb=mix(alb,rk*vec3(1.02,.97,.90),wR);}float ro=a.a;N=normalize(n);float wt=smoothstep(1.15,.2,vP.y+ns*.35);alb*=mix(1.,.52,wt);ro=mix(ro,.32,wt*.8);wetness(alb,ro,N,vP,.9);float dp=max(0.,-vP.y);alb*=exp(-dp*vec3(.35,.12,.09));
 vec3 c=lit(vP,N,V,alb,ro,0.,tn.z*mix(1.,b.b,.7),0.,vec3(0));oC=vec4(fog(c,vP),1.);}`;
  M.terrain = RM(terVS, terFS, U, {}, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  // chão de muito longe: cor média de cada lugar, vinda do retrato do mapa visto de cima
  M.aerea = RM(`${VH}in vec4 nrm;out vec3 vP,vN;void main(){vP=position;vN=nrm.xyz;if(hid()){gl_Position=vec4(2,2,2,1);return;}gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.);}`,
    `${COMMON}uniform sampler2D uAerea;in vec3 vP,vN;out vec4 oC;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);vec2 p=vP.xz,e=abs(p)-6140.;/* fora do mapa: repete um pedaço de mata e cana */if(max(e.x,e.y)>0.)p=vec2(-3900.,4900.)+abs(fract(p/vec2(3000.,2400.))*2.-1.)*vec2(1500.,1200.);vec3 t=texture(uAerea,(p+6144.)/12288.).rgb;vec3 alb=t*t*(.82+.24*vnoise(vP.xz*.045)+.12*vnoise(vP.xz*.011));float ro=mix(.95,.4,uWet*.6);oC=vec4(fog(lit(vP,N,V,alb*mix(1.,.62,uWet),ro,0.,1.,0.,vec3(0)),vP),1.);}`, U, {}, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  // ---------------------------------------------------------------- profundidade (sombras)
  const dFS = `precision highp float;void main(){}`, dVS = `precision highp float;precision highp int;uniform mat4 projectionMatrix,viewMatrix,modelMatrix;uniform vec3 cameraPosition;in vec3 position;
#ifdef INST
in vec4 iA,iB;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
void main(){
#ifdef INST
vec3 p=qr(iB,position*iA.w)+iA.xyz;
#else
vec3 p=(modelMatrix*vec4(position,1.)).xyz;
#endif
gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.);}`;
  const dO = { side: THREE.DoubleSide, colorWrite: false }; M.depth = RM(dVS, dFS, {}, {}, dO); M.depthInst = RM(dVS, dFS, {}, {}, dO, { INST: 1 });
  M.depthLeaf = RM(`precision highp float;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 cameraPosition;in vec3 position;in vec2 uv;out vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.);}`, `precision highp float;uniform sampler2D uLeaf;in vec2 vU;void main(){if(texture(uLeaf,vU).a<.42)discard;}`, { uLeaf: U.uLeaf }, {}, dO);
  M._solidVS = solidVS; M._solidFS = solidFS; M.RM = (vs, fs, ex, o, d) => RM(vs, fs, U, ex, o, d); M.VH = VH; M.WET = WET; return M;
}
