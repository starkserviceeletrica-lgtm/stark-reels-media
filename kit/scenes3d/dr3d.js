// Cena 3D "Ele vai levar um choque em 3 segundos" – o DR salva (estilo QDC, bancada realista, vídeo em LOOP).
// Máquina de bancada energizada (placa de PERIGO), mão com luva de trabalho avançando; quadro na parede com
// disjuntor geral, DR (botão T) e disjuntores; fios fase/neutro descendo do quadro até a máquina.
// Setas de corrente: ida (fase), volta (neutro) e fuga pelo corpo. Peças sem marca. Semente fixa (4 workers iguais).
// LOOP: nos últimos segundos câmera, mão e DR voltam ao estado do quadro 0.
window.SCENE=(function(){
let W={};
const keywords=['máquina','peça','dr','corrente','vai','volta','corpo','iguais','trinta','miliamperes','desliga','desarmou','disjuntor','fio','você','passo','mês','botão','t','desarmar','alerta','cuidado','eletricista','elétrica','eletrica'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const BT=-3.0;                               // tampo da bancada
const MX=-1.6,MW_=3.4,MH=2.3,MD=2.2,MZ=0.55;  // máquina (centro x, larg., alt., prof., centro z)
const MFZ=MZ+MD/2;                           // face frontal da máquina
const QX=2.35,QY=1.0;                        // quadro na parede
const MW=0.19,H=0.92,D=0.5;                  // módulo de disjuntor
const DRX=-0.095,CB1X=0.19;                  // posições no trilho (local do quadro)
// mão: palma (centro) nas poses-chave
const P0=[0.8,-0.8,3.2],P1=[-0.3,-1.12,2.42],PT=[-0.3,-1.2,MFZ+0.2],P2=[0.05,-1.05,2.8];
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
function bolt(g,cx,cy,s,col){g.fillStyle=col;g.beginPath();g.moveTo(cx+0.1*s,cy-0.5*s);g.lineTo(cx-0.22*s,cy+0.06*s);g.lineTo(cx-0.01*s,cy+0.06*s);g.lineTo(cx-0.12*s,cy+0.5*s);g.lineTo(cx+0.24*s,cy-0.1*s);g.lineTo(cx+0.03*s,cy-0.1*s);g.closePath();g.fill()}
function tri(g,cx,cy,s){g.fillStyle='#10151f';g.beginPath();g.moveTo(cx,cy-0.55*s);g.lineTo(cx+0.62*s,cy+0.5*s);g.lineTo(cx-0.62*s,cy+0.5*s);g.closePath();g.fill();g.fillStyle='#ffc400';g.beginPath();g.moveTo(cx,cy-0.42*s);g.lineTo(cx+0.5*s,cy+0.43*s);g.lineTo(cx-0.5*s,cy+0.43*s);g.closePath();g.fill();bolt(g,cx,cy+0.08*s,0.62*s,'#10151f')}
// alavanca: eventos [[t, estado(1 ligado/0 desligado), duração]]
function lever(t,evs,init=1){let prev=init,cur=null;for(const e of evs){if(t>=e[0]){prev=cur?cur[1]:prev;cur=e}else break}
 if(!cur)return init;const k=clamp01((t-cur[0])/cur[2]);if(cur[2]<0.2&&cur[1]===0){const x=k-1;return prev+(cur[1]-prev)*(1+2.70158*x*x*x+1.70158*x*x)}return prev+(cur[1]-prev)*ease3(k)}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',20,40);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(3,6,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,16);fill.position.set(-4,1,5);scene.add(fill);
 W.redL=new T.PointLight('#ff3030',0,9);W.redL.position.set(-0.5,-0.8,3.2);scene.add(W.redL);
 W.grnL=new T.PointLight('#38ff8a',0,6);W.grnL.position.set(0.4,1.2,4.4);scene.add(W.grnL);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={},r2)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r2==null?r:r2,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const sph=(r,col,x=0,y=0,z=0,p=scene,o={})=>{const m=new T.Mesh(new T.SphereGeometry(r,18,12),M(col,o));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
 const plane=(w,h,t,x,y,z,p=scene,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial(Object.assign({map:t,roughness:.6},o)));m.position.set(x,y,z);m.receiveShadow=true;p.add(m);return m};
 function rbox(w,h,d,r,col,o={}){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:Math.max(0.005,d-0.03),bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);const m=new T.Mesh(g,M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 const radd=(p,m,x,y,z)=>{m.position.set(x,y,z);p.add(m);return m};
 const screw=(p,x,y,z,r=0.035)=>{const s=new T.Group();s.position.set(x,y,z);p.add(s);const h=cyl(r,0.03,'#d3d8e2',0,0,0,s,18,{metalness:.8,roughness:.3});h.rotation.x=Math.PI/2;box(r*1.6,r*0.32,0.012,'#2a303d',0,0,0.017,s,{},false);box(r*0.32,r*1.6,0.012,'#2a303d',0,0,0.017,s,{},false);return s};
 const tube=(pts,col,r,o={},p=scene)=>{const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)));const geo=new T.TubeGeometry(curve,120,r,10,false);const m=new T.Mesh(geo,M(col,Object.assign({roughness:.5},o)));m.castShadow=true;p.add(m);return {m,curve}};

 // ---------- parede perfurada + bancada + prateleira + ferramentas ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.strokeStyle='rgba(120,150,200,.12)';g.beginPath();g.arc(x-1,y-1,5,3.6,5.6);g.stroke()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(6,5);
 const wall=new T.Mesh(new T.PlaneGeometry(20,14),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.5,-0.62);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+rnd()*40},${40+rnd()*25},20,${0.12+rnd()*0.15})`;g.fillRect(0,rnd()*h,w,1+rnd()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(14,0.25,5.2),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,BT-0.125,1.9);bench.receiveShadow=true;scene.add(bench);
 box(14,1.4,0.3,'#2a2f3b',0,-3.95,4.4);
 box(7,0.1,0.5,'#8a5a2f',-0.5,4.1,-0.35);cyl(0.22,0.5,'#2a2f3b',-2.6,4.45,-0.3,scene,20);box(0.5,0.6,0.4,'#3a4152',-1.8,4.45,-0.35);
 const hang=new T.Group();hang.position.set(-3.9,1.3,-0.5);scene.add(hang);cyl(0.06,0.8,'#ff8a3d',0,0,0.05,hang);cyl(0.018,0.6,'#c9d4f0',0,-0.7,0.05,hang,10,{metalness:.8});
 const hang2=new T.Group();hang2.position.set(-4.4,0.9,-0.5);scene.add(hang2);box(0.12,0.9,0.06,'#c93a3a',-0.08,0,0.05,hang2);box(0.12,0.9,0.06,'#c93a3a',0.08,0,0.05,hang2);box(0.1,0.35,0.07,'#aab4c8',0,0.6,0.05,hang2,{metalness:.6});
 const roll=new T.Mesh(new T.TorusGeometry(0.35,0.16,10,28),M('#22252b'));roll.rotation.x=Math.PI/2;roll.position.set(3.4,BT+0.13,1.2);roll.castShadow=true;scene.add(roll);const roll2=roll.clone();roll2.material=M('#4aa8ff');roll2.position.set(-4.3,BT+0.13,2.4);scene.add(roll2);
 const tst=new T.Group();tst.position.set(2.2,BT+0.05,2.9);tst.rotation.y=0.9;scene.add(tst);cyl(0.05,0.8,'#ffc400',0,0.05,0,tst).rotation.z=Math.PI/2;cyl(0.015,0.2,'#c9d4f0',0.5,0.05,0,tst).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(-4.0,BT+0.06,3.3);pl.rotation.y=-0.5;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl);

 // ---------- máquina de bancada (carcaça metálica, energizada) ----------
 const Mg=W.mach=new T.Group();Mg.position.set(MX,BT,MZ);scene.add(Mg);
 const MC='#5d7a70';
 radd(Mg,rbox(MW_,MH,MD,0.12,MC,{roughness:.38,metalness:.35}),0,MH/2+0.08,0);
 [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>box(0.35,0.08,0.35,'#14171d',a*(MW_/2-0.3),0.04,b*(MD/2-0.3),Mg));
 // frisos/dobras da chapa
 box(MW_-0.2,0.04,0.03,'#4a645b',0,MH+0.02,MD/2+0.005,Mg,{metalness:.4});box(MW_-0.2,0.04,0.03,'#4a645b',0,0.25,MD/2+0.005,Mg,{metalness:.4});
 // venezianas na lateral direita
 const ventT=tex(T,256,256,(g,w,h)=>{g.fillStyle=MC;g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle='#1b2420';g.fillRect(40,22+i*25,176,10);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(40,33+i*25,176,3)}});
 const vt=plane(1.2,1.1,ventT,MW_/2+0.016,MH*0.55,0.1,Mg,{metalness:.3,roughness:.5});vt.rotation.y=Math.PI/2;
 // painel de comando (esquerda da face frontal)
 const pan=rbox(1.15,1.15,0.08,0.06,'#262b34',{roughness:.4});radd(Mg,pan,-1.0,1.38,MD/2+0.03);
 W.lamp=cyl(0.11,0.08,'#1b4d2c',-1.3,1.72,MD/2+0.1,Mg,24,{emissive:'#38ff8a',emissiveIntensity:1.4,roughness:.2});W.lamp.rotation.x=Math.PI/2;
 cyl(0.14,0.04,'#c9ced8',-1.3,1.72,MD/2+0.075,Mg,24,{metalness:.7}).rotation.x=Math.PI/2;
 const bg=cyl(0.11,0.08,'#1fa85a',-0.98,1.72,MD/2+0.1,Mg,24,{roughness:.35});bg.rotation.x=Math.PI/2;const br=cyl(0.11,0.08,'#d32f2f',-0.66,1.72,MD/2+0.1,Mg,24,{roughness:.35});br.rotation.x=Math.PI/2;
 const plT=tex(T,512,128,(g,w,h)=>{g.fillStyle='#262b34';g.fillRect(0,0,w,h);g.fillStyle='#e9ecf1';g.font='900 40px Arial';g.textAlign='center';g.fillText('LIGADA',w*0.19,60);g.fillText('LIGA',w*0.5,60);g.fillText('DESL.',w*0.81,60)});
 plane(1.05,0.26,plT,-0.98,1.42,MD/2+0.075,Mg,{roughness:.5});
 // seletor rotativo
 const sel=cyl(0.16,0.07,'#14171d',-1.0,1.05,MD/2+0.1,Mg,24);sel.rotation.x=Math.PI/2;box(0.06,0.24,0.05,'#e9ecf1',-1.0,1.05,MD/2+0.16,Mg);
 [[-1.5,1.88],[-0.5,1.88],[-1.5,0.88],[-0.5,0.88]].forEach(([x,y])=>screw(Mg,x,y,MD/2+0.08,0.03));
 // placa de PERIGO (adesivo grande)
 const dzT=tex(T,512,600,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d61f2b';g.fillRect(0,0,w,130);g.fillStyle='#fff';g.font='900 96px Arial';g.textAlign='center';g.fillText('PERIGO',w/2,100);tri(g,w/2,300,250);g.fillStyle='#10151f';g.font='900 50px Arial';g.fillText('RISCO DE',w/2,505);g.fillText('CHOQUE ELÉTRICO',w/2,562);g.strokeStyle='#10151f';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8)});
 plane(0.72,0.84,dzT,0.4,1.36,MD/2+0.006,Mg,{roughness:.5});
 // motor no topo (carcaça aletada, polia girando)
 const mot=new T.Group();mot.position.set(-0.2,MH+0.62,-0.1);Mg.add(mot);
 const mb=cyl(0.55,1.7,'#6e7886',0,0,0,mot,32,{metalness:.5,roughness:.35});mb.rotation.z=Math.PI/2;
 for(let i=0;i<9;i++){const f=new T.Mesh(new T.TorusGeometry(0.56,0.03,6,32),M('#5b6472',{metalness:.5}));f.position.x=-0.7+i*0.175;f.rotation.y=Math.PI/2;mot.add(f)}
 const fc=cyl(0.5,0.2,'#22262e',-0.95,0,0,mot,32);fc.rotation.z=Math.PI/2;
 const grT=tex(T,256,256,(g,w,h)=>{g.fillStyle='#22262e';g.fillRect(0,0,w,h);g.strokeStyle='#0d0f13';g.lineWidth=7;for(let r=20;r<128;r+=18){g.beginPath();g.arc(128,128,r,0,7);g.stroke()}});
 const gr=new T.Mesh(new T.CircleGeometry(0.48,32),new T.MeshStandardMaterial({map:grT}));gr.position.x=-1.06;gr.rotation.y=-Math.PI/2;mot.add(gr);
 box(1.2,0.3,0.9,'#5b6472',0,-0.55,0,mot,{metalness:.45});
 const jb=rbox(0.42,0.32,0.42,0.05,'#6e7886',{metalness:.45});radd(mot,jb,0.2,0.62,0);
 W.pul=new T.Group();W.pul.position.set(1.0,0,0);mot.add(W.pul);const pu=cyl(0.36,0.18,'#9aa3b4',0,0,0,W.pul,32,{metalness:.7,roughness:.3});pu.rotation.z=Math.PI/2;
 for(let i=0;i<3;i++){const sp=box(0.2,0.62,0.06,'#5b6472',0.0,0,0,W.pul,{metalness:.6});sp.rotation.x=i*Math.PI/3}
 cyl(0.06,0.4,'#c9d4f0',0.85,0,0,mot,12,{metalness:.8}).rotation.z=Math.PI/2;
 // prensa-cabo onde entram os fios (topo traseiro direito)
 W.gland=new T.Vector3(MX+MW_/2-0.35,BT+MH+0.08,MZ-0.65);cyl(0.13,0.16,'#14171d',W.gland.x,W.gland.y+0.06,W.gland.z,scene,18);
 // ---------- faíscas no ponto de contato ----------
 W.sparks=[...Array(16)].map((_,i)=>{const m=new T.Mesh(new T.SphereGeometry(0.025,8,6),new T.MeshBasicMaterial({color:i%3?'#ffd36b':'#ffffff'}));m.userData.v=[(rnd()-0.5)*1.6,0.3+rnd()*1.4,0.4+rnd()*1.0];m.userData.o=rnd()*0.4;m.visible=false;scene.add(m);return m});

 // ---------- quadro de distribuição na parede ----------
 const Q=W.Q=new T.Group();Q.position.set(QX,QY,0);scene.add(Q);
 box(2.0,2.3,0.12,'#cfd5e0',0,0,-0.1,Q);box(1.7,2.0,0.04,'#e6eaf1',0,0,-0.02,Q);
 box(2.05,0.16,0.6,'#f2f4f8',0,1.15,0.2,Q);box(2.05,0.16,0.6,'#f2f4f8',0,-1.15,0.2,Q);box(0.16,2.3,0.6,'#f2f4f8',-1.02,0,0.2,Q);box(0.16,2.3,0.6,'#f2f4f8',1.02,0,0.2,Q);
 const door=new T.Group();door.position.set(-1.07,0,0.5);door.rotation.y=-1.95;Q.add(door);
 box(2.05,2.3,0.05,'#aebed6',1.02,0,0,door,{transparent:true,opacity:.28,roughness:.1,metalness:.2},false);box(2.05,0.1,0.07,'#f2f4f8',1.02,1.15,0,door,{},false);box(2.05,0.1,0.07,'#f2f4f8',1.02,-1.15,0,door,{},false);box(0.1,2.3,0.07,'#f2f4f8',2.02,0,0,door,{},false);
 const ROW=0.25;
 {const g=new T.Group();g.position.set(0,ROW,0.04);Q.add(g);box(1.6,0.35,0.025,'#b9c1cf',0,0,0,g,{metalness:.7,roughness:.35});box(1.6,0.04,0.035,'#9aa3b4',0,0.11,0.01,g,{metalness:.7});box(1.6,0.04,0.035,'#9aa3b4',0,-0.11,0.01,g,{metalness:.7});for(let i=-6;i<=6;i++)box(0.14,0.06,0.03,'#6a7280',i*0.12,0,0.02,g,{},false)}
 function lab(lines,w,h,{bg='#f3f5f9',band=null}={}){return tex(T,w,h,(g,W_,H_)=>{g.fillStyle=bg;g.fillRect(0,0,W_,H_);if(band){g.fillStyle=band;g.fillRect(0,0,W_,H_*0.1)}g.textAlign='center';let y=H_*0.16;lines.forEach(ln=>{const sz=ln.sz||H_*0.12;g.font=`${ln.b?'900':'600'} ${sz}px Arial`;g.fillStyle=ln.col||'#10151f';g.fillText(ln.t,W_/2,y+sz*0.8);y+=sz*1.18});g.font='600 '+H_*0.07+'px Arial';g.fillStyle='#4a5266';g.textAlign='right';g.fillText('IP20',W_*0.92,H_*0.96)})}
 function dev(mods,kind,lines,opts={}){
  const w=MW*mods;const g=new T.Group();
  g.add(rbox(w-0.006,H,D,0.018,opts.body||'#e9ecf1',{roughness:.32}));box(w*0.9,0.06,0.04,'#c9ced8',0,-H/2+0.03,D/2-0.02,g,{roughness:.6});box(0.1,0.05,0.12,'#f08a2c',0,-H/2-0.015,-0.05,g,{roughness:.5});for(let i=0;i<4;i++)box(w*0.5,0.006,0.02,'#b9bfcb',0,H*0.5-0.1-i*0.02,D/2-0.015,g,{},false);
  box(w*0.94,H*0.64,0.05,'#f6f7fa',0,0.13,D/2+0.012,g,{roughness:.25});
  const lp=new T.Mesh(new T.PlaneGeometry(w*0.9,H*0.36),new T.MeshBasicMaterial({map:lab(lines,Math.round(256*mods),256,{band:opts.band})}));lp.position.set(0,0.27,D/2+0.043);g.add(lp);
  box(w*0.82,0.26,0.04,'#161a22',0,-0.07,D/2+0.045,g);
  const flag=box(w*0.5,0.035,0.01,'#e03c3c',kind==='dr'?-0.06:0,0.085,D/2+0.07,g,{emissive:'#e03c3c',emissiveIntensity:.35},false);
  const levers=[];const lmods=kind==='dr'?1:mods;for(let i=0;i<lmods;i++){const lv=new T.Group();lv.position.set(kind==='dr'?-0.08:(i-(mods-1)/2)*MW,-0.07,D/2+0.07);g.add(lv);box(MW*(kind==='dr'?0.9:0.55),0.15,0.11,kind==='dr'?'#2f6fd6':'#101319',0,0.0,0.03,lv,{roughness:.35});box(MW*0.4,0.03,0.04,'#2a303d',0,0.045,0.09,lv);levers.push(lv)}
  if(mods>1&&kind!=='dr')box(w*0.8,0.03,0.03,'#101319',0,0.1,D/2+0.1,g);
  [-1,1].forEach(s=>{for(let i=0;i<mods;i++){const x=(i-(mods-1)/2)*MW;box(MW*0.7,0.1,0.07,'#8f97a8',x,s*0.41,D/2-0.01,g,{roughness:.6});box(MW*0.5,0.05,0.07,'#10131a',x,s*0.41,D/2+0.015,g);screw(g,x,s*0.41,D/2+0.05,0.038)}});
  if(kind==='dr'){box(0.9*w,0.03,0.02,'#2f7bff',0,0.46,D/2+0.043,g);
   // botão de teste T (amarelo, com a letra impressa)
   const tb=new T.Group();tb.position.set(0.105,-0.07,D/2+0.07);g.add(tb);const tT=tex(T,128,128,(gg,ww,hh)=>{gg.fillStyle='#ffc400';gg.fillRect(0,0,ww,hh);gg.fillStyle='#10151f';gg.font='900 96px Arial';gg.textAlign='center';gg.fillText('T',ww/2,hh*0.78)});
   const tbb=rbox(0.11,0.11,0.07,0.025,'#ffc400',{roughness:.35});tb.add(tbb);const tf=new T.Mesh(new T.PlaneGeometry(0.09,0.09),new T.MeshBasicMaterial({map:tT}));tf.position.z=0.037;tb.add(tf);g.userData.tb=tb}
  g.userData.levers=levers;g.userData.flag=flag;g.userData.w=w;
  g.userData.set=(k)=>{levers.forEach(lv=>{lv.rotation.x=lerp(0.55,-0.45,k);lv.position.y=-0.07+lerp(-0.055,0.045,k)});const on=k>0.5;flag.material.color.set(on?'#e03c3c':'#2ecc71');flag.material.emissive.set(on?'#e03c3c':'#2ecc71')};
  g.userData.set(1);return g}
 W.dg=dev(2,'dg',[{t:'C40',sz:104,b:1},{t:'2P  220V~',sz:34},{t:'GERAL',sz:30,b:1}],{band:'#e03c5a'});
 W.dr=dev(2,'dr',[{t:'DR',sz:110,b:1},{t:'30 mA',sz:44,b:1},{t:'2P  40A',sz:30}],{band:'#2f7bff'});
 W.cbs=[['C16','MÁQUINA','#ffc400'],['C10','LUZ','#9aa3b4'],['C20','TOMADAS','#9aa3b4']].map(([r,n,b],i)=>{const d=dev(1,'cb',[{t:r,sz:112,b:1},{t:'1P',sz:36},{t:'220V~',sz:30}],{band:b});d.position.set(CB1X+0.19*i,ROW,0.19);Q.add(d);
  const t=tex(T,256,96,(gg,w,h)=>{gg.fillStyle='#ffd400';gg.fillRect(0,0,w,h);gg.fillStyle='#10151f';gg.font='900 30px Arial';gg.textAlign='center';gg.fillText(n,w/2,h*0.62)});const m=new T.Mesh(new T.PlaneGeometry(0.34,0.13),new T.MeshBasicMaterial({map:t}));m.position.set(CB1X+0.19*i,ROW-0.66,0.46);m.rotation.z=Math.PI/2;Q.add(m);return d});
 W.dg.position.set(-0.475,ROW,0.19);W.dr.position.set(DRX,ROW,0.19);Q.add(W.dg);Q.add(W.dr);
 // moldura de destaque do DR
 const frT=tex(T,256,512,(g,w,h)=>{g.strokeStyle='#ffc400';g.lineWidth=22;g.strokeRect(12,12,w-24,h-24)});
 W.drFrame=new T.Mesh(new T.PlaneGeometry(0.52,1.14),new T.MeshBasicMaterial({map:frT,transparent:true,opacity:0,depthWrite:false}));W.drFrame.position.set(DRX,ROW,0.5);Q.add(W.drFrame);
 W.cbFrame=new T.Mesh(new T.PlaneGeometry(0.3,1.14),new T.MeshBasicMaterial({map:frT,transparent:true,opacity:0,depthWrite:false}));W.cbFrame.position.set(CB1X,ROW,0.5);Q.add(W.cbFrame);
 // jumpers internos (geral -> DR -> disjuntor da máquina)
 const tq=(pts,col,r)=>tube(pts.map(([x,y,z])=>[QX+x,QY+y,z]),col,r);
 tq([[-0.57,ROW+0.41,0.48],[-0.57,ROW+0.8,0.45],[-0.6,1.3,0.2]],'#22252b',0.03);tq([[-0.38,ROW+0.41,0.48],[-0.38,ROW+0.8,0.45],[-0.4,1.3,0.2]],'#2f7bff',0.03);
 // fios até a máquina: fase (do disjuntor C16) e neutro (do DR)
 const gx=W.gland.x,gy=W.gland.y+0.12,gz=W.gland.z;
 W.fase=tube([[QX+CB1X,QY+ROW-0.41,0.48],[QX+CB1X,QY+ROW-0.75,0.4],[QX+0.05,QY-1.25,0.0],[QX-0.6,QY-1.75,-0.48],[1.0,-0.55,-0.5],[0.35,-0.35,-0.45],[gx+0.05,gy+0.25,gz],[gx+0.03,gy,gz]],'#22252b',0.04);
 W.neut=tube([[QX+0.0,QY+ROW-0.41,0.48],[QX-0.02,QY+ROW-0.8,0.4],[QX-0.16,QY-1.3,0.0],[QX-0.78,QY-1.8,-0.48],[0.9,-0.67,-0.5],[0.25,-0.45,-0.45],[gx-0.05,gy+0.22,gz],[gx-0.03,gy,gz]],'#2f7bff',0.04);
 // setas de corrente (cones) correndo nos fios
 const arrow=(col,s=1)=>{const g=new T.Group();const m=new T.Mesh(new T.ConeGeometry(0.075*s,0.2*s,14),new T.MeshBasicMaterial({color:col,transparent:true}));g.add(m);g.visible=false;scene.add(g);return g};
 W.aIda=[...Array(7)].map(()=>arrow('#ffc400'));W.aVol=[...Array(7)].map(()=>arrow('#4fd1ff'));

 // ---------- mão com luva de trabalho (figura simples, sem rosto) ----------
 // eixo local: dedos para +y, palma virada para -z, braço descendo para trás (+z)
 function hand(point,AP){const g=new T.Group();scene.add(g);
  const GL='#d4a85a',GD='#a87a36',CF='#7a5328',SL='#1f3a5f';
  const palm=rbox(0.84,0.92,0.3,0.14,GL,{roughness:.75});g.add(palm);
  box(0.6,0.02,0.02,GD,0,0.2,-0.155,g,{roughness:.8},false);box(0.02,0.5,0.02,GD,0.05,-0.05,-0.155,g,{roughness:.8},false);
  const fing=(x,len,curl)=>{const f=new T.Group();f.position.set(x,0.42,0);g.add(f);f.rotation.x=curl;const p1=cyl(0.088,len*0.55,GL,0,len*0.275,0,f,14,{roughness:.75});const k=new T.Group();k.position.y=len*0.55;f.add(k);k.rotation.x=curl*0.9;cyl(0.082,len*0.45,GL,0,len*0.225,0,k,14,{roughness:.75});sph(0.082,GL,0,len*0.45,0,k,{roughness:.75});sph(0.09,GL,0,0,0,k,{roughness:.75});return f};
  if(point){fing(-0.29,0.82,0);[-0.09,0.11,0.3].forEach((x,i)=>fing(x,0.7-0.05*i,-1.25))}
  else{[[-0.3,0.72],[-0.1,0.8],[0.1,0.76],[0.3,0.62]].forEach(([x,l],i)=>fing(x,l,-0.12-0.03*i))}
  const th=new T.Group();th.position.set(0.4,-0.12,-0.02);th.rotation.z=-0.75;th.rotation.x=point?-0.6:-0.15;g.add(th);cyl(0.095,0.42,GL,0,0.21,0,th,14,{roughness:.75});sph(0.095,GL,0,0.42,0,th,{roughness:.75});
  const cuff=cyl(0.46,0.5,CF,0,-0.7,0.05,g,24,{roughness:.8},0.44);
  const cr=new T.Mesh(new T.TorusGeometry(0.46,0.03,8,28),M(GD));cr.rotation.x=Math.PI/2;cr.position.set(0,-0.46,0.05);g.add(cr);
  const arm=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(AP.map(q=>new T.Vector3(...q))),40,0.4,16,false),M(SL,{roughness:.8}));arm.castShadow=true;g.add(arm);
  g.userData.arm=new T.CatmullRomCurve3([[0,0.05,-0.18],[0,-0.35,-0.05],...AP.slice(0,4)].map(q=>new T.Vector3(...q)));
  return g}
 W.hand=hand(false,[[0,-0.85,0.08],[0.25,-1.3,0.6],[1.3,-1.25,1.3],[2.8,-0.3,1.9],[4.6,0.9,2.5],[6.2,1.8,3.0]]);W.hand.rotation.set(0.05,0.12,0.15);
 W.hand2=hand(true,[[0,-0.85,0.08],[0.05,-1.6,0.2],[0.15,-2.6,0.5],[0.3,-3.4,0.9]]);W.hand2.visible=false;W.hand2.scale.setScalar(0.6);
 // setas de fuga pelo corpo (presas na mão)
 W.aFug=[...Array(7)].map(()=>{const g=new T.Group();const m=new T.Mesh(new T.ConeGeometry(0.1,0.26,14),new T.MeshBasicMaterial({color:'#ff2d2d',transparent:true,depthTest:false}));m.renderOrder=5;g.add(m);g.visible=false;W.hand.add(g);return g});
 // placa "CHAME UM ELETRICISTA"
 const signT=tex(T,512,384,(g,w,h)=>{g.fillStyle='#ffc400';g.fillRect(0,0,w,h);g.strokeStyle='#10151f';g.lineWidth=16;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#10151f';g.beginPath();g.moveTo(w/2,40);g.lineTo(w/2+80,180);g.lineTo(w/2-80,180);g.closePath();g.fill();g.fillStyle='#ffc400';g.font='900 100px Arial';g.textAlign='center';g.fillText('!',w/2,170);g.fillStyle='#10151f';g.font='900 54px Arial';g.fillText('CHAME UM',w/2,262);g.fillText('ELETRICISTA',w/2,330)});
 W.sign=new T.Group();scene.add(W.sign);const sp=rbox(1.3,0.98,0.05,0.04,'#ffc400');W.sign.add(sp);const sf=new T.Mesh(new T.PlaneGeometry(1.24,0.92),new T.MeshBasicMaterial({map:signT}));sf.position.z=0.03;W.sign.add(sf);W.sign.visible=false;

 // ---------- textos de tela: faixa do topo, contagem, câmera lenta ----------
 const stg=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:30px;width:1020px;top:240px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.02;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:6px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal}#bn .y{color:#ffc400}
#cd{position:absolute;left:90px;top:560px;width:230px;height:230px;border-radius:50%;z-index:7;background:#ff2d2d;color:#fff;font-weight:900;font-size:170px;line-height:230px;text-align:center;border:12px solid #0b0f1a;box-shadow:0 10px 0 rgba(0,0,0,.45);opacity:0}
#slow{position:absolute;left:50px;top:880px;z-index:7;background:#0b0f1a;color:#fff;font-weight:900;font-size:40px;border-radius:30px;padding:10px 26px;border:5px solid #fff;opacity:0}`;document.head.appendChild(css);
 W.bn=document.createElement('div');W.bn.id='bn';stg.appendChild(W.bn);W.bnKey='';
 W.cd=document.createElement('div');W.cd.id='cd';stg.appendChild(W.cd);W.cdKey='';
 W.slow=document.createElement('div');W.slow.id='slow';W.slow.textContent='⏱ CÂMERA LENTA';stg.appendChild(W.slow);
}
// ---------- tomadas de câmera: [início, [posição, alvo], deriva] ----------
const HOOK=[[-0.8,0.35,7.2],[0.1,-1.2,2.0]];
function shots(c){const {N,E}=c,tEnd=N[8];
 const QW=[QX,QY+ROW_W,0];
 const DRc=[[QX+0.35,QY+0.45,2.6],[QX-0.05,QY+0.2,0.3]];
 const WIDE=[[0.6,0.0,15.5],[0.3,-0.9,0.4]];
 const HANDc=[[-1.2,-0.4,5.4],[-0.3,-1.2,1.9]];
 return [
  [0,               HOOK, 0.22],                                        // gancho: mão a caminho da máquina
  [N[1]+0.02,       [[QX+0.9,QY+0.9,4.4],[QX-0.1,QY+0.1,0.3]],0.1],     // "Essa peça é o DR"
  [E.essa+1.35,     DRc,0.12],                                          // close no DR (30 mA)
  [E.confere-0.25,  [[QX-1.2,QY-0.4,6.2],[QX-0.4,QY-0.9,0]],0.07],      // fios saindo do quadro
  [E.volta-0.4,     [[2.8,-0.3,8.6],[0.6,-0.9,0]],0.06],                // fios descendo até a máquina
  [N[2]+0.02,       HANDc,0.1],                                         // mão encosta
  [E.corpo-0.2,     [[0.2,0.6,6.0],[0.8,-1.7,2.6]],0.08],              // corrente pelo braço
  [E.corpo+1.3,     [[QX-0.9,QY-0.2,5.0],[QX-0.2,QY-0.6,0.2]],0.08],     // volta menos no quadro
  [E.iguais-0.3,    [[0.4,0.3,11.8],[0.6,-0.8,0.6]],0.06],               // vai ≠ volta (geral)
  [N[3]+0.02,       DRc,0.1],                                           // 30 mA
  [E.diferenca+0.3, [[-1.0,-0.7,4.6],[-0.3,-1.2,2.0]],0.08],            // mão ainda no choque
  [E.desliga-0.15,  [[QX-0.5,QY+0.4,2.8],[QX-0.1,QY+0.15,0.3]],0.1],     // DR prestes
  [E.fracao-0.1,    [[QX+0.25,QY+0.05,1.9],[QX-0.1,QY+0.15,0.3]],0.12],  // close na alavanca
  [E.desarmou+0.3, [[-0.8,-0.5,5.6],[0.0,-1.1,2.4]],0.07],            // SE SALVOU
  [N[5]+1.0,        [[QX+0.6,QY+0.5,3.6],[QX+0.05,QY+0.15,0.3]],0.08],   // disjuntor x DR
  [E.fio-0.3,       [[QX+0.4,QY-0.6,4.4],[QX+0.0,QY-0.7,0]],0.07],       // fio
  [E.voce-0.25,     [[QX-0.8,QY+0.4,3.2],[QX-0.1,QY+0.15,0.3]],0.08],    // você
  [N[6]+0.02,       [[QX+1.0,QY+0.8,4.6],[QX,QY+0.1,0.3]],0.07],         // passo único
  [E.mes+0.05,      [[QX+0.9,QY+1.2,2.3],[QX-0.03,QY+0.1,0.3]],0.1],   // botão T
  [E.desarmar-0.35, [[QX-0.7,QY+1.0,2.8],[QX-0.05,QY+0.1,0.3]],0.08],   // tem que desarmar
  [N[7]+0.02,       [[0.4,0.2,12.5],[0.3,-0.8,0.5]],0.06],               // alerta (geral)
  [E.substitui-0.25,[[-1.6,-0.2,6.2],[-0.5,-1.3,1.6]],0.07],              // máquina
  [E.naodes-0.35,   [[QX+0.8,QY+1.1,2.6],[QX-0.05,QY+0.1,0.3]],0.08],   // não desarmou?
  [E.chame-0.25,    [[1.2,-0.1,6.4],[0.6,-0.8,0.4]],0.06],               // placa
  [tEnd,            WIDE,0.05],
  [1e9,             WIDE,0]]}
const ROW_W=0.25;
function camAt(c,t){const S=shots(c);let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.6*(u-0.5):0)),l}};
 const cur=at(i,t);if(i===0)return cur;const prev=at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/0.45));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
const ZOOM=1.65;
function camPose(c){const r=camPose0(c);return {p:r.p.map((v,j)=>r.l[j]+(v-r.l[j])*ZOOM),l:r.l}}
function camPose0(c){const t=c.tn,tF=c.N[c.N.length-1],L0=tF-2.6,L1=tF-0.45;
 if(t<L0)return camAt(c,t);const a=camAt(c,L0),b=camAt(c,0),k=ease3(clamp01((t-L0)/(L1-L0)));
 return {p:a.p.map((v,j)=>lerp(v,b.p[j],k)),l:a.l.map((v,j)=>lerp(v,b.l[j],k))}}
// pose da mão (palma) no tempo t
function handPose(c,t){const {E,N}=c,tF=N[N.length-1];
 const L=(a,b,k)=>a.map((v,j)=>lerp(v,b[j],k));
 const tFz=3.3;
 if(t<tFz){const u=clamp01(t/tFz);return L(P0,P1,u*u*(1.6-0.6*u))}   // acelera no começo e "congela" ainda em movimento
 if(t<E.parte)return P1;
 if(t<E.foge){return L(P1,PT,ease3(clamp01((t-E.parte)/(E.foge-E.parte))))}
 if(t<E.desarmou+0.05)return PT;
 if(t<tF-2.6)return L(PT,P2,1-Math.pow(1-clamp01((t-E.desarmou-0.05)/0.5),3));
 return L(P2,P0,ease3(clamp01((t-(tF-2.6))/2.15)))}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[8],tF=N[N.length-1];
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 // ---------- DR e disjuntores ----------
 const tPress=E.botao+0.45,tPress2=E.naodes-0.45;
 const drEv=[[E.desarmou,0,0.12],[E.passo+0.35,1,0.3],[tPress+0.05,0,0.12],[E.alerta+0.25,1,0.3]];
 const kDr=lever(t,drEv);W.dr.userData.set(kDr);const on=kDr>0.5;
 // botão T: 1ª vez desarma (passo único), 2ª vez (não desarmou?) só mostra o aperto
 const pr=(t0)=>clamp01(1-Math.abs(t-t0)/0.18);const tp=Math.max(pr(tPress),pr(tPress2));W.dr.userData.tb.position.z=D/2+0.07-0.035*tp;
 W.lamp.material.emissiveIntensity=on?1.4:0;W.lamp.material.color.set(on?'#1b4d2c':'#20262c');
 W.pul.rotation.x=on?t*14:E.desarmou*14+Math.max(0,Math.min(t-E.desarmou,1.2))*6;
 W.drFrame.material.opacity=(t>=E.essa+0.1&&t<E.confere-0.3)||(t>=E.voce&&t<N[6])?0.6+0.4*Math.sin(t*9):(t>=E.trinta&&t<E.desarmou)?0.5+0.5*Math.sin(t*14):0;
 W.cbFrame.material.opacity=(t>=E.disjuntor&&t<E.voce-0.1)?0.6+0.4*Math.sin(t*9):0;
 // ---------- mão ----------
 const hp=handPose(c,t);const shock=(t>=E.foge&&t<E.desarmou);
 W.hand.position.set(hp[0]+(shock?Math.sin(t*61)*0.012:0),hp[1]+(shock?Math.cos(t*53)*0.012:0),hp[2]);
 W.hand.visible=true;
 // faíscas no contato
 const sk=t-E.foge;W.sparks.forEach(m=>{const k=sk-m.userData.o*0.4;if(k>0&&k<0.55){m.visible=true;const [vx,vy,vz]=m.userData.v;m.position.set(PT[0]+vx*k,PT[1]+0.05+vy*k-2.5*k*k,MFZ+0.04+vz*k*0.6)}else m.visible=false});
 // ---------- setas de corrente ----------
 const flowOn=t>=E.confere-0.1&&t<E.desarmou;const leak=t>=E.foge+0.1&&t<E.desarmou;
 const place=(g,curve,u,rev,s=1)=>{const p=curve.getPointAt(u),tg=curve.getTangentAt(u);if(rev)tg.negate();g.position.copy(p);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tg);g.scale.setScalar(s)};
 W.aIda.forEach((g,i)=>{g.visible=flowOn;if(flowOn){const u=((t*0.16+i/W.aIda.length)%1);place(g,W.fase.curve,u,false,1.2)}});
 W.aVol.forEach((g,i)=>{const show=flowOn&&!(leak&&i%3===2);g.visible=show;if(show){const u=((t*0.16+i/W.aVol.length)%1);place(g,W.neut.curve,1-u,true,leak?0.9:1.2)}});
 W.aFug.forEach((g,i)=>{g.visible=leak;if(leak){const u=((t*0.3+i/W.aFug.length)%1);const cu=W.hand.userData.arm;const p=cu.getPointAt(u),tg=cu.getTangentAt(u);g.position.copy(p);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tg);g.scale.setScalar(1.2)}});
 // ---------- mão do teste (botão T) ----------
 const hv=(t>=E.mes-0.2&&t<E.desarmar+0.3)||(t>=E.naodes-1.3&&t<E.chame-0.3);W.hand2.visible=hv;
 if(hv){const t0=t<E.alerta?tPress:tPress2,ins=t<E.alerta?E.mes-0.2:E.naodes-1.3,out=t<E.alerta?E.desarmar+0.3:E.chame-0.3;
  const tb=new T.Vector3();W.dr.userData.tb.getWorldPosition(tb);
  const app=ease3(clamp01((t-ins)/0.6)),back=ease3(clamp01((t-(out-0.45))/0.45));const pz=lerp(0.12,0.04,clamp01(1-Math.abs(t-t0)/0.25));
  // ponta do indicador encosta no T: ponta fica ~0.66*0.8 à frente do centro da palma (eixo local +y -> -z)
  W.hand2.rotation.set(-Math.PI/2+0.55,0.0,0.2);
  const tip=new T.Vector3(0.29*0.8,0.0,0).applyEuler(W.hand2.rotation);
  const tgt=new T.Vector3(tb.x,tb.y,tb.z+pz).sub(new T.Vector3(-0.29*0.6,1.32*0.6,0).applyEuler(W.hand2.rotation));
  const far=tgt.clone().add(new T.Vector3(0.6,-0.9,2.2));W.hand2.position.copy(far.lerp(tgt,app*(1-back)));void tip}
 // ---------- placa ----------
 W.sign.visible=t>=E.chame-0.15&&t<tEnd+0.3;const sk2=clamp01((t-E.chame+0.15)/0.5);const se=1-Math.pow(1-sk2,3);W.sign.position.set(-0.2,0.4+(1-se)*1.6,-0.5);W.sign.rotation.z=(1-se)*0.25;
 // ---------- rótulos 3D ----------
 const Lb=(id,txt,pos,bg,fg,show,t0)=>c.label(id,txt,pos,{bg,fg,a:show?seg(t,t0,t0+0.2):0,s:eob((t-t0)/0.3)});
 const V3=(x,y,z)=>new T.Vector3(x,y,z),drL=V3(QX+DRX,QY+ROW_W+0.7,0.5),fio=V3(1.55,-0.35,-0.4),handL=V3(hp[0]+0.2,hp[1]+1.1,hp[2]);
 Lb('en','ENERGIZADA',V3(MX-1.0,BT+2.15,MFZ+0.1),'#ff3b3b','#fff',t>=E.maquina&&t<N[1]-0.05,E.maquina);
 Lb('dr','DR',drL,'#ffc400','#10151f',t>=E.essa+0.6&&t<E.confere-0.3,E.essa+0.6);
 Lb('vai','VAI ↓',V3(QX+0.25,QY-1.0,0.0),'#ffc400','#10151f',t>=E.vai&&t<N[2]-0.1,E.vai);
 Lb('vol','VOLTA ↑',V3(QX-0.75,QY-1.25,0.0),'#4fd1ff','#10151f',t>=E.volta&&t<N[2]-0.1,E.volta);
 Lb('fug','FUGIU!',V3(PT[0]-0.1,PT[1]+0.5,MFZ+0.3),'#ff3b3b','#fff',t>=E.foge+0.1&&t<E.corpo+0.6,E.foge+0.1);
 Lb('cor','PELO CORPO',V3(1.2,-2.0,2.6),'#ff3b3b','#fff',t>=E.corpo&&t<E.corpo+1.3,E.corpo);
 Lb('vm','VOLTA MENOS',V3(QX-0.6,QY-1.0,0.2),'#4fd1ff','#10151f',t>=E.corpo+1.45&&t<E.iguais-0.3,E.corpo+1.45);
 Lb('dif','VAI ≠ VOLTA',V3(1.0,0.2,0.3),'#ff3b3b','#fff',t>=E.iguais&&t<N[3]-0.05,E.iguais);
 Lb('ma','30 mA',drL,'#ffc400','#10151f',t>=E.desliga-0.15&&t<E.desarmou,E.desliga-0.15);
 Lb('trip','DESARMOU!',drL,'#ff3b3b','#fff',t>=E.desarmou&&t<E.desarmou+0.6,E.desarmou);
 Lb('salv','SE SALVOU ✓',handL,'#1fa85a','#fff',t>=E.desarmou+0.6&&t<N[5]+0.95,E.desarmou+0.6);
 Lb('cbf','DISJUNTOR: PROTEGE O FIO',V3(QX+CB1X,QY+ROW_W+0.75,0.5),'#fff','#10151f',t>=E.fio&&t<E.voce-0.25,E.fio);
 Lb('drv','DR: PROTEGE VOCÊ',drL,'#1fa85a','#fff',t>=E.voce&&t<N[6]-0.05,E.voce);
 Lb('mes','1 VEZ POR MÊS',drL,'#fff','#10151f',t>=E.mes&&t<E.botao+0.2,E.mes);
 Lb('bt','BOTÃO T',V3(QX+DRX+0.105,QY+ROW_W-0.3,0.6),'#ffc400','#10151f',t>=E.botao&&t<E.desarmar-0.1,E.botao);
 Lb('tem','DESARMOU ✓',drL,'#1fa85a','#fff',t>=E.desarmar&&t<N[7]-0.05,E.desarmar);
 Lb('sub','NÃO SUBSTITUI CUIDADO',V3(MX,BT+3.6,MZ),'#fff','#10151f',t>=E.substitui&&t<E.naodes-0.4,E.substitui);
 Lb('nd','NÃO DESARMOU?',drL,'#ff3b3b','#fff',t>=E.naodes&&t<E.chame-0.3,E.naodes);
 // ---------- faixa do topo ----------
 let bn='',bc='#fff',bs=92;
 const cover='ELE VAI LEVAR UM<br>CHOQUE EM<br><span class="y">3 SEGUNDOS</span>';
 if(t<N[1]||t>=tF-0.75){bn=cover;bs=100}
 else if(t<N[2]){if(t>=E.confere)bn='VAI = VOLTA';else bn='O <span class="y">DR</span>'}
 else if(t<N[3]){if(t>=E.iguais){bn='VAI ≠ VOLTA';bc='#ff6a5a'}else if(t>=E.foge){bn='A CORRENTE FUGIU';bc='#ff6a5a'}}
 else if(t<N[4]){if(t>=E.fracao)bn='FRAÇÃO DE<br>SEGUNDO';else if(t>=E.trinta){bn='30 <span style="text-transform:none">mA</span>';bc='#ffc400';bs=130}}
 else if(t<N[5]){if(t>=E.desarmou+0.55){bn='SE SALVOU';bc='#2fe07a';bs=120}else if(t>=E.desarmou){bn='DESARMOU!';bc='#ff3b3b';bs=120}}
 else if(t<N[6]){if(t<N[5]+0.95){bn='SE SALVOU';bc='#2fe07a';bs=120}else bn='DISJUNTOR <span class="y">x</span> DR'}
 else if(t<N[7]){bn='<span class="n">1x</span>POR MÊS';if(t>=E.botao)bn='APERTE O <span class="y">T</span>'}
 else if(t<tEnd){bn='⚠ ALERTA';bc='#ff3b3b'}
 const kk=bn+bc+bs;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bc;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0);const endIn=t>=tF-0.75;
 W.bn.style.opacity=bn?(endIn?seg(t,tF-0.75,tF-0.45):1):0;W.bn.style.transform=`scale(${(t<0.05||endIn)?1:0.8+0.2*eob(since/0.22)})`;
 // ---------- contagem 3, 2, 1 ----------
 let cd='',ca=0,cs=1;
 if(t<N[1]-0.25){const k=t<1.1?0:t<2.2?1:2;cd=String(3-k);ca=1;const st=k*1.1;cs=t<0.05?1:0.75+0.25*eob((t-st)/0.2);if(t>=3.3)cs=1+0.04*Math.sin(t*20)}
 else if(t>=tF-0.5){cd='3';ca=seg(t,tF-0.5,tF-0.3);cs=1}
 if(cd!==W.cdKey){W.cdKey=cd;W.cd.textContent=cd}W.cd.style.opacity=ca;W.cd.style.transform=`scale(${cs})`;
 W.cd.style.background=(t>=3.3&&t<N[1])?'#0b0f1a':'#ff2d2d';W.cd.style.borderColor=(t>=3.3&&t<N[1])?'#ff2d2d':'#0b0f1a';
 W.slow.style.opacity=(t>=E.foge+0.1&&t<E.desarmou)?1:0;
 // ---------- efeitos ----------
 if(t>=3.3&&t<3.55)c.doFlash(3.3,0.18,0.25,'#ffffff');                 // congela
 if(t>=E.foge&&t<E.foge+0.3)c.doFlash(E.foge,0.3,0.3,'#bfe3ff');
 if(t>=E.desarmou&&t<E.desarmou+0.35){c.doFlash(E.desarmou,0.3,0.35,'#ffffff');c.shake=0.8}
 if(t>=tPress+0.05&&t<tPress+0.3)c.shake=0.4;
 if(t>=E.alerta&&t<E.alerta+0.35)c.doFlash(E.alerta,0.25,0.35,'#ff3b3b');
 if(shock)c.shake=Math.max(c.shake,0.12);
 W.redL.intensity=shock?1.2+0.8*Math.sin(t*30):0;W.grnL.intensity=(t>=E.desarmou+0.4&&t<N[5]+0.95)?0.5:0;
 c.vig=(t>=3.3&&t<N[1])?0.6:shock?0.55:(t>=E.alerta&&t<tEnd)?0.5:0.3;
}
return{init,render,keywords,brand:'full'}})();
