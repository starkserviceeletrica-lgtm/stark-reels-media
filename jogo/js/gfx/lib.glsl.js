// Iluminação compartilhada por todos os materiais.
export const COMMON = /*glsl*/`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform vec3 uCam,uSunDir,uSunCol,uAmbUp,uAmbSide,uAmbDn;uniform float uTime,uNight,uWet;uniform vec4 uFog;uniform vec3 uFogSun;
uniform sampler2D uSky;uniform sampler2DShadow uSh0,uSh1;uniform mat4 uShM0,uShM1;uniform vec4 uShP;
uniform sampler2D uLamp,uFS,uWO;uniform vec4 uLampP;uniform vec2 uJan;
bool janela(vec3 P){vec2 q=abs(P.xz-uJan);return max(q.x,q.y)<2960.;}
const float PI=3.14159265;
float sq(float x){return x*x;}
float hash(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15u;n*=2246822519u;return float(n>>8)/16777215.;}
float hash3(vec3 p){uvec3 q=uvec3(ivec3(floor(p)))*uvec3(1597334677u,3812015801u,2798796415u);uint n=(q.x^q.y^q.z)*1597334677u;n^=n>>15u;n*=2246822519u;return float(n>>8)/16777215.;}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec2 eq(vec3 d){float e=asin(clamp(d.y,-1.,1.))*.63661977;return vec2(atan(d.z,d.x)*.15915494+.5,.5+.5*sign(e)*sqrt(abs(e)));}
vec3 sky(vec3 d,float l){return textureLod(uSky,eq(d),l).rgb;}
float sh(sampler2DShadow m,vec3 c,float px){
#ifdef SOFT
float s=texture(m,c)*2.+texture(m,c+vec3(px,px*.4,0))+texture(m,c+vec3(-px*.4,px,0))+texture(m,c+vec3(-px,-px*.4,0))+texture(m,c+vec3(px*.4,-px,0));return s/6.;
#else
return (texture(m,c)+texture(m,c+vec3(px*.8,px*.5,0))+texture(m,c+vec3(-px*.8,-px*.5,0)))/3.;
#endif
}
float shadow(vec3 P,vec3 N){float nl=clamp(dot(N,uSunDir),0.,1.);vec4 a=uShM0*vec4(P+N*(.03+.09*(1.-nl)),1.);vec3 q=abs(a.xyz*2.-1.);float m=max(q.x,q.y);
if(m<.97&&q.z<1.)return sh(uSh0,a.xyz-vec3(0,0,uShP.z),uShP.x);
vec4 b=uShM1*vec4(P+N*(.2+.5*(1.-nl)),1.);q=abs(b.xyz*2.-1.);m=max(q.x,q.y);float fs=1.;if((m>.85||q.z>=1.)&&janela(P))fs=smoothstep(-3.,3.,P.y+1.5-textureLod(uFS,P.xz*.00016276042+.5,0.).r);if(m<1.&&q.z<1.)return mix(sh(uSh1,b.xyz-vec3(0,0,uShP.w),uShP.y),fs,smoothstep(.85,1.,m));return fs;}
// quanto do céu este ponto enxerga (prédios e morros em volta tapam)
float skyVis(vec3 P){if(!janela(P))return 1.;vec3 v=textureLod(uWO,P.xz*.00016276042+.5,0.).rgb;return mix(v.r,1.,smoothstep(0.,1.,(P.y-v.b*256.)/max(v.g*64.,6.)));}
vec3 lampAt(vec3 P,vec3 N){vec2 u=(P.xz-uLampP.xy)*uLampP.z+.5;vec2 e=abs(u-.5);float m=max(e.x,e.y);if(m>.5)return vec3(0);vec4 t=textureLod(uLamp,u,0.);float f=clamp(1.-max(0.,P.y-t.a-1.2)/7.,0.,1.)*smoothstep(.5,.4,m);return t.rgb*uLampP.w*f*(.6+.4*N.y);}
vec3 envBRDF(vec3 f0,float r,float nv){vec4 k=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(k.x*k.x,exp2(-9.28*nv))*k.x+k.y;vec2 q=vec2(-1.04,1.04)*a+k.zw;return f0*q.x+q.y;}
vec3 ambient(vec3 N){float u=N.y*.5+.5;vec3 a=mix(uAmbDn,uAmbSide,smoothstep(0.,.55,u));a=mix(a,uAmbUp,smoothstep(.45,1.,u));float s=max(0.,dot(normalize(uSunDir.xz+1e-4),N.xz));return a+uFogSun*s*s*.10;}
// luz completa; inn = dentro de um cômodo com luz "room"
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 alb,float ro,float me,float ao,float inn,vec3 room){
 float nv=max(dot(N,V),1e-3),nl=dot(N,uSunDir);ro=clamp(ro,.05,1.);float a=ro*ro,a2=a*a;vec3 f0=mix(vec3(.04),alb,me),dif=alb*(1.-me);
 vec3 c=vec3(0);if(nl>0.){float s=shadow(P,N);
 vec3 H=normalize(V+uSunDir);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);float d=(nh*a2-nh)*nh+1.;float D=a2/(PI*d*d);float vis=.5/(mix(nl*nv*2.,nl+nv,a)+1e-4);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 c+=(dif/PI+min(D*vis,40.)*F)*uSunCol*nl*s*(1.-.6*inn);}
 float oc=ao*(1.-inn)*skyVis(P);vec3 amb=ambient(N)*oc+room*inn*ao;c+=dif*amb;
 c+=dif*lampAt(P,N)*(1.-inn)*ao;
 vec3 R=reflect(-V,N);vec3 e=sky(R,ro*7.);e=mix(e,room*.6,inn);c+=e*envBRDF(f0,ro,nv)*mix(oc*oc,ao,inn);
 return c;}
vec3 fog(vec3 c,vec3 P){vec3 d=P-uCam;float L=length(d);vec3 v=d/L;float h=max(0.,(uCam.y+P.y)*.5);float dn=uFog.x*exp(-h*uFog.y);float f=1.-exp(-L*dn-sq(L*uFog.z));vec3 q=normalize(vec3(v.x,abs(v.y)*.35+.03,v.z));vec3 fc=sky(q,3.);float s=pow(max(0.,dot(v,uSunDir)),8.);fc+=uFogSun*s*.3;return mix(c,fc,clamp(f,0.,1.));}
`;
// base tangente pelas derivadas (sem tangente por vértice)
export const TBN = /*glsl*/`
mat3 tbn(vec3 N,vec3 p,vec2 uv){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 e=cross(b,N),f=cross(N,a);vec3 T=e*c.x+f*d.x,B=e*c.y+f*d.y;float m=inversesqrt(max(dot(T,T),dot(B,B))+1e-20);return mat3(T*m,B*m,N);}
vec3 nmap(vec2 b,float k){vec2 n=(b*2.-1.)*k;return vec3(n,sqrt(max(.05,1.-dot(n,n))));}`;
export const FSQ = `precision highp float;in vec3 position;out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}`;
