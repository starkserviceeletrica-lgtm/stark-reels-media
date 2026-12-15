// Cena 3D "Partida direta: quem segura o motor ligado? (contato de selo 13-14)" – estilo QDC, vídeo em LOOP.
// Placa de montagem com disjuntores, contator K1 (A1/A2, 1-3-5 / 2-4-6, 13-14 NA), relé térmico F1 (95-96 NF),
// botoeira LIGA (verde, NA) e DESLIGA (vermelho, NF), motor trifásico na bancada e esquema de comando desenhado na tela.
// O último quadro (dedo apertando o LIGA, motor girando, câmera no close) é igual ao quadro 0. Peças sem marca.
window.SCENE=(function(){
let W={};
const keywords=['botão','motor','ligado','liga','bobina','contator','energiza','ele','13','14','auxiliar','paralelo','soltar','selo','desligar','desliga','abre','cai','relé','térmico','sobrecarregar','segredo','comandos'];
const title='COMANDOS ELÉTRICOS';
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t,V3=(a,b,c)=>[a,b,c];
const BT=-2.45;                         // topo da bancada
const KX=-0.55,KY=1.2,KZ=0.78;          // contator: centro x,y e face frontal
const FY=0.12,FZ=0.68;                  // relé térmico
const BX=1.0,GY=1.35,RY=0.35,CAPZ=0.585;// botoeira: x, y do verde e do vermelho, face do botão solto
const MO=[0.3,-1.59,1.5];               // motor (centro)
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=8;return t}
function el(id,css){const d=document.createElement('div');d.id=id;d.style.cssText=css;document.getElementById('stage').appendChild(d);return d}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',14,30);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:5,bottom:-5,near:1,far:20});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,16);fill.position.set(-4,1,5);scene.add(fill);
 W.kglow=new T.PointLight('#ffc400',0,1.4);W.kglow.position.set(KX+0.4,KY,KZ+0.35);scene.add(W.kglow);
 W.hglow=new T.PointLight('#ff6a1a',0,1.6);W.hglow.position.set(KX,FY,FZ+0.4);scene.add(W.hglow);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const cylZ=(r,h,col,x,y,z,p=scene,s=24,o={})=>{const m=cyl(r,h,col,x,y,z,p,s,o);m.rotation.x=Math.PI/2;return m};
 function rgeo(w,h,d,r){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:d-0.03,bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);return g}
 function rbox(w,h,d,r,col,o={}){const m=new T.Mesh(rgeo(w,h,d,r),M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 const radd=(p,m,x,y,z)=>{m.position.set(x,y,z);p.add(m);return m};
 const plane=(w,h,map,x,y,z,p=scene,basic=true)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),basic?new T.MeshBasicMaterial({map,transparent:true}):new T.MeshStandardMaterial({map,roughness:.4,transparent:true}));m.position.set(x,y,z);p.add(m);return m};
 // parafuso com fenda em cruz (de frente para a câmera)
 function screw(p,x,y,z,r=0.045,col='#d3d8e2'){const g=new T.Group();g.position.set(x,y,z);p.add(g);cylZ(r,0.04,col,0,0,0,g,18,{metalness:.8,roughness:.3});box(r*1.5,r*0.3,0.012,'#2a303d',0,0,0.022,g,{},false);box(r*0.3,r*1.5,0.012,'#2a303d',0,0,0.022,g,{},false);return g}
 const txt=(w,h,lines,bg='#f3f5f9')=>tex(T,w,h,(g,W_,H_)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W_,H_)}g.textAlign='center';g.textBaseline='middle';lines.forEach(([s,f,x,y,col])=>{g.font=f;g.fillStyle=col||'#10151f';g.fillText(s,x,y)})});

 // ---------- bancada (parede perfurada + madeira + ferramentas) ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(5,5);
 const wall=new T.Mesh(new T.PlaneGeometry(16,12),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.5,-0.62);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+Math.random()*40},${40+Math.random()*25},20,${0.12+Math.random()*0.15})`;g.fillRect(0,Math.random()*h,w,1+Math.random()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(12,0.25,4.5),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,BT-0.125,1.55);bench.receiveShadow=true;scene.add(bench);
 box(12,1.4,0.3,'#2a2f3b',0,BT-0.95,3.7);
 box(7,0.1,0.5,'#8a5a2f',0,4.0,-0.35);cyl(0.22,0.5,'#2a2f3b',2.4,4.3,-0.3,scene,20);
 const tool=new T.Group();tool.position.set(-2.0,BT+0.05,1.4);tool.rotation.y=0.5;scene.add(tool);cyl(0.07,0.7,'#ff8a3d',0,0.07,0,tool).rotation.z=Math.PI/2;cyl(0.02,0.7,'#c9d4f0',0.55,0.07,0,tool).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(-1.0,BT+0.06,2.4);pl.rotation.y=-0.4;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl);
 const roll=new T.Mesh(new T.TorusGeometry(0.35,0.16,10,28),M('#22252b'));roll.rotation.x=Math.PI/2;roll.position.set(2.6,BT+0.13,0.9);roll.castShadow=true;scene.add(roll);const roll2=roll.clone();roll2.material=M('#4aa8ff');roll2.position.set(-2.9,BT+0.13,0.9);scene.add(roll2);
 const tst=new T.Group();tst.position.set(1.9,BT+0.04,2.3);tst.rotation.y=0.3;scene.add(tst);cyl(0.05,0.8,'#ffc400',0,0.05,0,tst).rotation.z=Math.PI/2;cyl(0.015,0.2,'#c9d4f0',0.5,0.05,0,tst).rotation.z=Math.PI/2;

 // ---------- placa de montagem ----------
 const Q=scene;
 box(3.5,4.5,0.12,'#cfd5e0',0,0.9,-0.5,Q);box(3.3,4.3,0.04,'#e6eaf1',0,0.9,-0.42,Q);
 // trilhos DIN (metal com furos)
 const dinT=tex(T,512,64,(g,w,h)=>{g.fillStyle='#b9c1cf';g.fillRect(0,0,w,h);g.fillStyle='#8892a3';for(let x=20;x<w;x+=56){g.beginPath();g.roundRect(x,22,30,20,8);g.fill()}g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,4,w,4);g.fillRect(0,h-8,w,4)});
 [2.55,KY,FY+0.05].forEach((y,i)=>{if(i===2)return;const r=new T.Mesh(new T.BoxGeometry(3.0,0.35,0.06),[M('#9aa3b4',{metalness:.7}),M('#9aa3b4',{metalness:.7}),M('#9aa3b4',{metalness:.7}),M('#9aa3b4',{metalness:.7}),new T.MeshStandardMaterial({map:dinT,metalness:.6,roughness:.35}),M('#9aa3b4')]);r.position.set(0,y,-0.37);r.receiveShadow=true;Q.add(r)});
 // canaletas (cinza com ranhuras)
 const canT=tex(T,512,64,(g,w,h)=>{g.fillStyle='#8d949f';g.fillRect(0,0,w,h);g.fillStyle='#6f7682';for(let x=8;x<w;x+=24)g.fillRect(x,0,10,h*0.35)});
 const can=new T.Mesh(rgeo(3.2,0.32,0.3,0.03),new T.MeshStandardMaterial({map:canT,roughness:.6}));can.position.set(0,-0.95,-0.25);can.castShadow=true;Q.add(can);
 const canL=rbox(0.3,3.6,0.3,0.03,'#8d949f',{roughness:.6});canL.position.set(-1.5,1.0,-0.25);Q.add(canL);

 // ---------- disjuntores: Q1 (motor, 3 polos) e Q2 (comando, 1 polo) ----------
 function breaker(x,y,n,lab){const g=new T.Group();g.position.set(x,y,-0.05);Q.add(g);const mw=0.19;
  for(let i=0;i<n;i++){const xm=(i-(n-1)/2)*mw;const b=rbox(mw-0.008,0.9,0.6,0.025,'#f2f4f8',{roughness:.32});radd(g,b,xm,0,0.3);
   box(mw-0.04,0.2,0.1,'#e3e6ec',xm,0,0.62,g);const lv=rbox(0.07,0.17,0.08,0.02,'#2a2f3d');radd(g,lv,xm,0.06,0.68);
   screw(g,xm,0.37,0.61,0.035);screw(g,xm,-0.37,0.61,0.035)}
  const lt=txt(256,64,[[lab,'900 40px Arial',128,34]]);plane(n*mw*0.9,n*mw*0.9/4,lt,0,-0.2,0.611,g);
  if(n>1)box(n*mw-0.05,0.04,0.05,'#2a2f3d',0,0.06,0.73,g);return g}
 breaker(KX,2.55,3,'Q1');breaker(0.75,2.55,1,'Q2');

 // ---------- contator K1 ----------
 const K=new T.Group();K.position.set(KX,KY,0);Q.add(K);
 const kb=rbox(1.0,1.3,0.75,0.05,'#2a2f3d',{roughness:.42});radd(K,kb,0,0,KZ-0.375);
 // faixas de bornes (degrau) em cima e embaixo
 const kst=rbox(1.0,0.26,0.12,0.03,'#333948');radd(K,kst,0,0.52,KZ-0.02);const ksb=rbox(1.0,0.26,0.12,0.03,'#333948');radd(K,ksb,0,-0.52,KZ-0.02);
 const TX=[-0.4,-0.2,0,0.2,0.4];W.kscr={};
 [['A1','1','3','5','13'],['A2','2','4','6','14']].forEach((row,ri)=>row.forEach((n,i)=>{const s=screw(K,TX[i],ri?-0.56:0.56,KZ+0.05,0.05,n==='A1'||n==='A2'?'#e0b86a':'#d3d8e2');W.kscr[n]=s}));
 // números dos bornes (grandes, para ler no close)
 const rowT=(a)=>tex(T,1024,96,(g,w,h)=>{g.fillStyle='#e9ecf2';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.textAlign='center';g.textBaseline='middle';a.forEach((s,i)=>{const x=(i+0.5)*w/5;g.font=s.length>2?'900 50px Arial':'900 62px Arial';g.fillText(s,x,h/2+3)});g.fillStyle='#9aa3b4';for(let i=1;i<5;i++)g.fillRect(i*w/5-1,10,2,h-20)});
 plane(1.0,0.094,rowT(['A1','1/L1','3/L2','5/L3','13 NO']),0,0.36,KZ+0.003,K);
 plane(1.0,0.094,rowT(['A2','2/T1','4/T2','6/T3','14 NO']),0,-0.36,KZ+0.003,K);
 // porta-contatos central (indicador de acionamento) e plaqueta K1
 W.carrier=rbox(0.52,0.46,0.1,0.03,'#c9ced8',{roughness:.35});radd(K,W.carrier,-0.1,0.02,KZ+0.02);
 const kl=txt(256,192,[['K1','900 96px Arial',128,78],['CONTATOR','800 30px Arial',128,150,'#3a4152']],'#c9ced8');plane(0.42,0.315,kl,0,0,0.056,W.carrier);
 // janela do contato auxiliar 13-14 (NA)
 const win=rbox(0.17,0.5,0.04,0.02,'#14171d');radd(K,win,0.4,0.0,KZ+0.005);
 W.pad1=box(0.1,0.04,0.02,'#c8ccd4',0.4,0.13,KZ+0.03,K,{metalness:.8,roughness:.3});W.pad2=box(0.1,0.04,0.02,'#c8ccd4',0.4,-0.13,KZ+0.03,K,{metalness:.8,roughness:.3});
 box(0.02,0.1,0.015,'#c8ccd4',0.4,0.19,KZ+0.03,K,{metalness:.8});box(0.02,0.1,0.015,'#c8ccd4',0.4,-0.19,KZ+0.03,K,{metalness:.8});
 W.bridgeM=M('#e7c66a',{metalness:.7,roughness:.3,emissive:'#ffb300',emissiveIntensity:0});
 W.bridge=new T.Mesh(new T.BoxGeometry(0.035,0.3,0.025),W.bridgeM);W.bridge.position.set(0.4,0,KZ+0.04);K.add(W.bridge);
 W.winGlow=new T.Mesh(new T.PlaneGeometry(0.3,0.62),new T.MeshBasicMaterial({color:'#ffc400',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));W.winGlow.position.set(0.4,0,KZ+0.06);K.add(W.winGlow);
 W.scrGlow=[0.56,-0.56].map(y=>{const m=new T.Mesh(new T.CircleGeometry(0.09,24),new T.MeshBasicMaterial({color:'#ffc400',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(0.4,y,KZ+0.08);K.add(m);return m});
 W.coilGlow=new T.Mesh(new T.PlaneGeometry(0.62,0.56),new T.MeshBasicMaterial({color:'#ff9d2e',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));W.coilGlow.position.set(-0.1,0.02,KZ+0.08);K.add(W.coilGlow);

 // ---------- relé térmico F1 (encaixado embaixo do contator) ----------
 const F=new T.Group();F.position.set(KX,FY,0);Q.add(F);
 const fb=rbox(1.0,0.82,0.62,0.05,'#2f3544',{roughness:.42});radd(F,fb,0,0,FZ-0.31);
 [-0.2,0,0.2].forEach(x=>{box(0.05,0.12,0.05,'#c8ccd4',x,0.45,FZ-0.25,F,{metalness:.8})});
 const dial=cylZ(0.12,0.06,'#2f6fd1',-0.22,0.12,FZ+0.02,F,28,{roughness:.35});
 const dT=tex(T,128,128,(g,w,h)=>{g.fillStyle='#2f6fd1';g.fillRect(0,0,w,h);g.strokeStyle='#e9eef8';g.lineWidth=4;for(let i=0;i<9;i++){const a=Math.PI*0.75+i*Math.PI*1.5/8;g.beginPath();g.moveTo(64+Math.cos(a)*44,64+Math.sin(a)*44);g.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58);g.stroke()}g.fillStyle='#f3f5f9';g.fillRect(60,14,8,44)});
 plane(0.22,0.22,dT,-0.22,0.12,FZ+0.052,F);
 W.reset=cylZ(0.07,0.07,'#d32f2f',0.12,0.2,FZ+0.03,F,20,{roughness:.35});
 const fl=txt(512,128,[['F1  RELÉ TÉRMICO','900 52px Arial',256,44,'#f3f5f9'],['RESET','800 34px Arial',300,100,'#c9ced8']],null);plane(0.8,0.2,fl,-0.02,-0.12,FZ+0.002,F);
 W.trip=box(0.09,0.05,0.02,'#2ecc71',0.12,0.07,FZ+0.01,F,{emissive:'#1f8a4a',emissiveIntensity:.4});
 W.s95=screw(F,0.38,0.24,FZ+0.03,0.045);W.s96=screw(F,0.38,0.02,FZ+0.03,0.045);
 const ft=txt(128,256,[['95','900 62px Arial',64,60],['96','900 62px Arial',64,180]],'#e9ecf2');plane(0.13,0.26,ft,0.24,0.13,FZ+0.002,F);
 [-0.2,0,0.2].forEach(x=>screw(F,x,-0.33,FZ+0.03,0.045));
 const fo=txt(512,72,[['2/T1','900 40px Arial',102,38],['4/T2','900 40px Arial',256,38],['6/T3','900 40px Arial',410,38]],'#e9ecf2');plane(0.78,0.11,fo,0,-0.24,FZ+0.002,F);
 W.heatGlow=new T.Mesh(new T.PlaneGeometry(1.1,0.95),new T.MeshBasicMaterial({color:'#ff5a1a',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));W.heatGlow.position.set(0,0,FZ+0.07);F.add(W.heatGlow);

 // ---------- botoeira (caixa com LIGA verde NA e DESLIGA vermelho NF) ----------
 const B=new T.Group();B.position.set(BX,0,0);Q.add(B);
 const bb=rbox(0.66,2.05,0.42,0.06,'#dfe3ea',{roughness:.33});radd(B,bb,0,0.85,0.23-0.4+0.4);
 const mkBtn=(y,col,em,lab,sub)=>{const g=new T.Group();g.position.set(0,y,0);B.add(g);
  cylZ(0.2,0.05,'#2a2f3d',0,0,0.465,g,32,{metalness:.5,roughness:.3});cylZ(0.165,0.04,'#c9ced8',0,0,0.49,g,32,{metalness:.8,roughness:.25});
  const cap=new T.Group();g.add(cap);const cm=cylZ(0.135,0.09,col,0,0,CAPZ-0.045,cap,32,{roughness:.3,emissive:em,emissiveIntensity:.25});
  const cl=tex(T,128,128,(gg,w,h)=>{gg.fillStyle=col;gg.fillRect(0,0,w,h);gg.fillStyle='rgba(255,255,255,.9)';gg.font='900 76px Arial';gg.textAlign='center';gg.textBaseline='middle';gg.fillText(lab==='LIGA'?'I':'O',64,70)});
  const cf=new T.Mesh(new T.CircleGeometry(0.128,32),new T.MeshStandardMaterial({map:cl,roughness:.3}));cf.position.z=CAPZ+0.001;cap.add(cf);
  const lt=txt(512,200,[[lab,'900 96px Arial',256,78],[sub,'900 58px Arial',256,165,'#c62828']],'#f7f8fa');plane(0.46,0.18,lt,0,-0.3,0.445,g,false);
  return {g,cap,cm}};
 W.gB=mkBtn(GY,'#27b35f','#1f8a4a','LIGA','NA');W.rB=mkBtn(RY,'#e53935','#8a1f1f','DESLIGA','NF');
 W.gB.lt=W.gB.g.children[W.gB.g.children.length-1];

 // ---------- motor trifásico na bancada (eixo para a câmera) ----------
 const Mo=new T.Group();Mo.position.set(...MO);scene.add(Mo);
 box(1.3,0.28,1.4,'#3a3f4b',0,-0.79,0,Mo,{metalness:.4,roughness:.5});
 [-0.45,0.45].forEach(x=>{box(0.22,0.24,1.0,'#2c5f9e',x,-0.55,0,Mo)});
 const body=cylZ(0.46,1.0,'#2f6fb3',0,0,0,Mo,36,{roughness:.42,metalness:.2});
 for(let i=0;i<20;i++){const a=i*Math.PI*2/20;if(Math.sin(a)<-0.7)continue;const f=box(0.04,0.09,0.94,'#2a64a3',Math.cos(a)*0.49,Math.sin(a)*0.49,0,Mo);f.rotation.z=a+Math.PI/2}
 cylZ(0.43,0.12,'#295c96',0,0,0.55,Mo,36);cylZ(0.43,0.3,'#2a2f3b',0,0,-0.62,Mo,36,{roughness:.6});
 const grill=tex(T,128,128,(g,w,h)=>{g.fillStyle='#2a2f3b';g.fillRect(0,0,w,h);g.fillStyle='#0d1016';for(let i=0;i<9;i++){g.beginPath();g.arc(64,64,10+i*6,0,7);g.lineWidth=2;g.strokeStyle='#0d1016';g.stroke()}});
 const tb=rbox(0.42,0.24,0.42,0.04,'#2b67a8');radd(Mo,tb,0,0.56,0.05);
 const np=txt(256,128,[['MOTOR 3~','900 40px Arial',128,40],['',' 20px Arial',128,80]],'#d9dde4');plane(0.34,0.17,np,0.22,0.24,0.43,Mo,false).rotation.set(0,0.35,0);
 cylZ(0.05,0.36,'#c9d4f0',0,0,0.75,Mo,16,{metalness:.85,roughness:.25});
 W.disc=new T.Group();W.disc.position.set(0,0,0.9);Mo.add(W.disc);
 cylZ(0.24,0.08,'#3a4152',0,0,0,W.disc,36,{metalness:.5,roughness:.35});
 const dT2=tex(T,256,256,(g,w,h)=>{g.fillStyle='#3a4152';g.fillRect(0,0,w,h);g.fillStyle='#ffc400';g.beginPath();g.moveTo(128,128);g.arc(128,128,126,-1.85,-1.29);g.fill();g.fillStyle='#22262f';g.beginPath();g.arc(128,128,22,0,7);g.fill();g.strokeStyle='#596276';g.lineWidth=5;g.beginPath();g.arc(128,128,96,0,7);g.stroke()});
 const dm=new T.Mesh(new T.CircleGeometry(0.235,40),new T.MeshStandardMaterial({map:dT2,roughness:.35,metalness:.3}));dm.position.z=0.041;W.disc.add(dm);

 // ---------- cabos ----------
 function cable(pts,col,r,o={}){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const geo=new T.TubeGeometry(curve,70,r,10,false);const mat=M(col,Object.assign({roughness:.5},o));const m=new T.Mesh(geo,mat);m.castShadow=true;Q.add(m);return {m,curve,mat}}
 const PC=['#1b1f26','#e53935','#9aa3b4'];W.pw=[];
 [-0.2,0,0.2].forEach((dx,i)=>{const x=KX+dx;
  cable([[x+dx*0.6,3.5,0.4],[x,3.2,0.55],[x,2.95,0.56]],PC[i],0.04);                       // chegada no Q1
  W.pw.push(cable([[x,2.18,0.56],[x+dx*0.3,2.0,0.75],[x,1.8,KZ+0.06]],PC[i],0.035));            // Q1 -> K1 1/3/5
  W.pw.push(cable([[x,FY-0.33,FZ+0.05],[x,-0.55,0.55],[x*0.5-0.3,-0.9,0.1],[-0.2+dx,-1.1,0.2]],PC[i],0.035))}); // F1 -> canaleta
 W.mc=cable([[-0.2,-1.1,0.2],[-0.1,-1.3,0.7],[0.1,-1.25,1.25],[MO[0],MO[1]+0.66,MO[2]+0.05]],'#2a2d33',0.07);   // cabo do motor
 W.pw.push(W.mc);
 // comando (vermelho = fase de comando, azul = neutro)
 const g14=[KX+0.4,KY-0.56,KZ+0.07],g13=[KX+0.4,KY+0.56,KZ+0.07],gA1=[KX-0.4,KY+0.56,KZ+0.07],gA2=[KX-0.4,KY-0.56,KZ+0.07];
 const p95=[KX+0.38,FY+0.24,FZ+0.06],p96=[KX+0.38,FY+0.02,FZ+0.06];
 W.cw={
  q2:cable([[0.75,2.18,0.6],[0.55,1.98,0.62],[0.28,1.5,0.6],[0.22,0.6,0.62],[0.05,FY+0.3,0.75],p95],'#e53935',0.022),
  t96:cable([p96,[0.05,FY-0.05,0.8],[0.45,FY-0.1,0.6],[BX-0.36,RY,0.3]],'#e53935',0.022),
  s13:cable([[BX-0.36,GY+0.12,0.3],[0.4,GY+0.45,0.55],[0.1,KY+0.75,0.8],g13],'#e53935',0.022),
  s14:cable([[BX-0.36,GY-0.12,0.3],[0.42,KY-0.6,0.6],[0.1,KY-0.66,0.85],g14],'#e53935',0.022),
  a1:cable([[BX-0.36,GY+0.2,0.28],[0.35,KY+0.95,0.7],[-0.3,KY+0.86,0.92],[-0.85,KY+0.8,0.9],gA1],'#e53935',0.022),
  a2:cable([gA2,[-1.0,KY-0.7,0.85],[-1.3,KY-0.9,0.5],[-1.5,-0.2,0.0]],'#4aa8ff',0.022)};
 W.sealM=[W.cw.s13.mat,W.cw.s14.mat];
 W.pulses=[...Array(30)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(0.035,8,6),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:0}));Q.add(m);return m});
 W.cpulses=[...Array(30)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(0.026,8,6),new T.MeshBasicMaterial({color:'#7dffb0',transparent:true,opacity:0}));Q.add(m);return m});

 // ---------- mão (dedo indicador) ----------
 const H=W.hand=new T.Group();scene.add(H);const inner=new T.Group();H.add(inner);inner.rotation.set(0.42,0.38,0);
 const skin=M('#c98d68',{roughness:.55}),skin2=M('#b97c58',{roughness:.6});
 const cap=(r,l,mat,x,y,z,rx=Math.PI/2,ry=0)=>{const m=new T.Mesh(new T.CapsuleGeometry(r,l,6,14),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.castShadow=true;inner.add(m);return m};
 cap(0.07,0.14,skin,0,0,0.14);cap(0.075,0.14,skin,0,-0.005,0.33);cap(0.08,0.16,skin,0,-0.01,0.52);
 const nail=new T.Mesh(new T.CapsuleGeometry(0.045,0.06,4,10),M('#e8c2ad',{roughness:.3}));nail.scale.set(1,1,0.35);nail.rotation.x=Math.PI/2;nail.position.set(0,0.055,0.12);inner.add(nail);
 [[-0.17,-0.06],[-0.33,-0.09],[-0.47,-0.12]].forEach(([x,y])=>{cap(0.078,0.18,skin2,x*0.55+0.0,-0.12+y*0.3,0.6,0.2)});
 const fist=new T.Mesh(rgeo(0.46,0.36,0.5,0.14),skin);fist.position.set(-0.1,-0.12,0.78);fist.castShadow=true;inner.add(fist);
 cap(0.075,0.2,skin2,0.15,-0.2,0.55,1.2,-0.4);
 const fore=new T.Mesh(new T.CylinderGeometry(0.17,0.2,1.2,20),skin);fore.rotation.x=Math.PI/2;fore.position.set(-0.08,-0.14,1.55);fore.castShadow=true;inner.add(fore);
 const sleeve=new T.Mesh(new T.CylinderGeometry(0.26,0.3,1.4,22),M('#1e2b44',{roughness:.8}));sleeve.rotation.x=Math.PI/2;sleeve.position.set(-0.08,-0.14,2.5);sleeve.castShadow=true;inner.add(sleeve);

 // ---------- camadas na tela (texto da capa, É ELE, esquema) ----------
 W.cover=el('cover','position:absolute;left:30px;width:1020px;top:440px;text-align:center;z-index:7;font-weight:900;font-size:112px;line-height:1.02;color:#fff;text-transform:uppercase;-webkit-text-stroke:14px #0b0f1a;paint-order:stroke fill;text-shadow:0 8px 0 #0b0f1a;opacity:0');
 W.cover.innerHTML='ISSO NÃO DEVIA<br><span style="color:#ffc400">ESTAR LIGADO</span>';
 W.ele=el('ele','position:absolute;left:0;width:1080px;top:430px;text-align:center;z-index:7;font-weight:900;font-size:190px;color:#ffc400;-webkit-text-stroke:16px #0b0f1a;paint-order:stroke fill;text-shadow:0 10px 0 #0b0f1a;opacity:0');W.ele.textContent='É ELE.';
 W.card=el('card','position:absolute;left:30px;top:375px;width:1020px;height:470px;z-index:7;border-radius:34px;background:rgba(11,15,26,.9);border:5px solid #ffc400;box-shadow:0 16px 40px rgba(0,0,0,.5);opacity:0;overflow:hidden');
 W.dcv=document.createElement('canvas');W.dcv.width=1010;W.dcv.height=460;W.dcv.style.cssText='position:static;display:block;width:1010px;height:460px';W.card.appendChild(W.dcv);
 W.tag=el('tag','position:absolute;left:0;width:1080px;top:880px;text-align:center;z-index:7;opacity:0');
 // ângulo do motor (integra a velocidade; no fim fecha a volta para o loop emendar)
 W.theta=null;
}
// ---------- esquema de comando (2D) ----------
// trilho L (x=55) e N (x=955); degrau y=170; ramo do selo y=330
const RG=170,BR=330,NA_=430,NB_=650;
const SEGS={
 left:[[55,RG],[115,RG]],term:[[115,RG],[215,RG]],m1:[[215,RG],[265,RG]],desl:[[265,RG],[365,RG]],m2:[[365,RG],[NA_,RG]],
 ligaIn:[[NA_,RG],[480,RG]],liga:[[480,RG],[590,RG]],ligaOut:[[590,RG],[NB_,RG]],
 seloIn:[[NA_,RG],[NA_,BR],[480,BR]],selo:[[480,BR],[590,BR]],seloOut:[[590,BR],[NB_,BR],[NB_,RG]],
 coilIn:[[NB_,RG],[722,RG]],coil:[[722,RG],[808,RG]],right:[[808,RG],[955,RG]]};
function drawDiagram(t,st){
 const g=W.dcv.getContext('2d'),w=W.dcv.width,h=W.dcv.height;g.clearRect(0,0,w,h);
 g.lineCap='round';g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
 const on=st.term&&st.desl&&(st.liga||st.selo);
 const HL=new Set(st.hl||[]);
 // destaques
 const glow=(x,y,ww,hh,col='#ffc400')=>{g.save();g.shadowColor=col;g.shadowBlur=26;g.strokeStyle=col;g.lineWidth=6;g.beginPath();g.roundRect(x,y,ww,hh,18);g.stroke();g.restore()};
 if(HL.has('term'))glow(100,72,130,150,st.term?'#ffc400':'#ff5a1a');
 if(HL.has('desl'))glow(250,72,130,150,st.desl?'#ffc400':'#ff5a1a');
 if(HL.has('liga'))glow(462,72,146,150);
 if(HL.has('selo'))glow(462,BR-80,146,155);
 if(HL.has('par'))glow(410,62,260,350,'#7dffb0');
 if(HL.has('coil'))glow(700,84,130,150);
 // trilhos
 g.lineWidth=8;g.strokeStyle='#e53935';g.beginPath();g.moveTo(55,40);g.lineTo(55,h-40);g.stroke();
 g.strokeStyle='#4aa8ff';g.beginPath();g.moveTo(955,40);g.lineTo(955,h-40);g.stroke();
 g.font='900 40px Arial';g.fillStyle='#e53935';g.fillText('L',55,22);g.fillStyle='#4aa8ff';g.fillText('N',955,22);
 // fios
 const live=new Set();if(on){['left','term','m1','desl','m2','coilIn','coil','right'].forEach(k=>live.add(k));if(st.liga)['ligaIn','liga','ligaOut'].forEach(k=>live.add(k));if(st.selo)['seloIn','selo','seloOut'].forEach(k=>live.add(k))}
 const wire=k=>{const P=SEGS[k];g.strokeStyle=live.has(k)?'#ffd23f':'#c9d4f0';g.lineWidth=live.has(k)?7:5;g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
 ['left','m1','m2','ligaIn','ligaOut','seloIn','seloOut','coilIn','right'].forEach(wire);
 // contato: terminais + lâmina (fechada = reta; aberta = inclinada)
 const contact=(k,closed,nf,push,lab1,lab2,col2)=>{const [[x1,y],[x2]]=SEGS[k];const c=live.has(k)?'#ffd23f':'#e9eef8';
  g.strokeStyle=c;g.lineWidth=6;g.beginPath();g.moveTo(x1,y);g.lineTo(x1+22,y);g.moveTo(x2-22,y);g.lineTo(x2,y);g.stroke();
  g.fillStyle=c;[x1+22,x2-22].forEach(x=>{g.beginPath();g.arc(x,y,7,0,7);g.fill()});
  g.lineWidth=7;g.beginPath();g.moveTo(x1+22,y);if(closed)g.lineTo(x2-22,y);else g.lineTo(x2-30,y-36);g.stroke();
  if(nf){g.lineWidth=4;g.beginPath();g.moveTo(x2-22,y);g.lineTo(x2-22,y-30);g.stroke()}
  if(push){const xm=(x1+x2)/2,ya=closed===!nf?y-14:y-34;g.strokeStyle='#e9eef8';g.lineWidth=4;g.setLineDash([7,6]);g.beginPath();g.moveTo(xm,ya-4);g.lineTo(xm,y-62);g.stroke();g.setLineDash([]);g.lineWidth=6;g.beginPath();g.moveTo(xm-22,y-62);g.lineTo(xm+22,y-62);g.stroke()}
  g.font='900 30px Arial';g.fillStyle=col2||'#e9eef8';if(lab1)g.fillText(lab1,(x1+x2)/2,y-90);g.font='800 26px Arial';g.fillStyle='#ffc400';if(lab2)g.fillText(lab2,(x1+x2)/2,y+40)};
 contact('term',st.term,true,false,'95-96','RELÉ TÉRMICO');
 contact('desl',st.desl,true,true,'DESLIGA','NF','#ff8a80');
 contact('liga',st.liga,false,true,'LIGA','NA','#7dffb0');
 contact('selo',st.selo,false,false,null,null);
 g.font='900 30px Arial';g.fillStyle='#ffc400';g.fillText('13-14 (K1)',535,BR+44);
 if(HL.has('selo')&&st.seloTag){g.font='900 34px Arial';g.fillStyle='#7dffb0';g.fillText('CONTATO DE SELO',535,BR+86)}
 // bobina
 const cc=live.has('coil')?'#ffd23f':'#e9eef8';g.strokeStyle=cc;g.lineWidth=6;g.beginPath();g.moveTo(722,RG);g.lineTo(730,RG);g.moveTo(800,RG);g.lineTo(808,RG);g.stroke();
 g.fillStyle=live.has('coil')?'rgba(255,196,0,.35)':'rgba(255,255,255,.06)';g.beginPath();g.roundRect(730,RG-34,70,68,10);g.fill();g.stroke();
 g.font='900 34px Arial';g.fillStyle=cc;g.fillText('K1',765,RG+2);g.font='800 26px Arial';g.fillStyle='#e9eef8';g.fillText('A1',728,RG-58);g.fillText('A2',804,RG-58);
 g.font='900 30px Arial';g.fillText('BOBINA',765,RG+62);
 // nós
 g.fillStyle='#e9eef8';[[NA_,RG],[NB_,RG]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,9,0,7);g.fill()});
 // corrente andando (pontos)
 if(on){const path=[];const add=k=>{const P=SEGS[k];P.forEach((p,i)=>{if(i||!path.length)path.push(p);else path.push(p)})};
  const routes=[];const base=['left','term','m1','desl','m2'],tail=['coilIn','coil','right'];
  if(st.liga)routes.push([...base,'ligaIn','liga','ligaOut',...tail]);if(st.selo)routes.push([...base,'seloIn','selo','seloOut',...tail]);
  routes.forEach((r,ri)=>{const pts=[];r.forEach(k=>SEGS[k].forEach(p=>{const l=pts[pts.length-1];if(!l||l[0]!==p[0]||l[1]!==p[1])pts.push(p)}));
   const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const tot=L[L.length-1];
   for(let d=((t*260)%46);d<tot;d+=46){let i=1;while(i<L.length-1&&L[i]<d)i++;const f=(d-L[i-1])/(L[i]-L[i-1]);const x=lerp(pts[i-1][0],pts[i][0],f),y=lerp(pts[i-1][1],pts[i][1],f);
    g.fillStyle=ri&&st.liga?'#7dffb0':'#fff6c2';g.beginPath();g.arc(x,y,6,0,7);g.fill()}})}
 if(st.note){g.font='900 34px Arial';g.fillStyle=st.noteCol||'#ff8a80';g.fillText(st.note,w/2,h-26)}
}
// estado do esquema em cada instante (segue a fala)
function diag(c){const {N,E,TL,tn:t}=c,K5=TL.KW[5];const st={liga:0,selo:0,desl:1,term:1,hl:[]};
 if(t<N[4]){st.liga=1;st.selo=t>=E.fecha?1:0;if(t>=E.auxiliar)st.hl=['selo'];if(t>=E.paralelo-0.1)st.hl=['par','liga','selo']}
 else if(t<N[5]){st.selo=1;st.liga=t<E.soltar?1:0;st.hl=t<E.soltar?['liga']:t<E.segura-0.1?['liga']:t<E.selo4-0.2?['selo','coil']:['selo'];st.seloTag=t>=E.selo4-0.2;if(t>=E.soltar&&t<E.segura-0.1)st.note='SOLTOU O LIGA... E CONTINUA LIGADO',st.noteCol='#7dffb0'}
 else if(t<N[6]){const ab=K5[5];st.selo=t<ab+0.15?1:0;st.desl=(t>=ab&&t<ab+0.55)?0:1;st.hl=t<ab-0.6?[]:(t<E.selo5-0.15?['desl']:['selo']);if(t>=K5[1]-0.1&&t<ab-0.6)st.hl=['desl'];if(t>=E.selo5-0.15)st.note='SELO ABERTO: MOTOR DESLIGADO'}
 else {st.selo=t<E.sobrecarregar+0.15?1:0;st.term=t<E.sobrecarregar?1:0;st.hl=t>=E.termico-0.1?['term']:[];if(t>=E.sobrecarregar)st.note='SOBRECARGA: 95-96 ABRE'}
 return st}
// ---------- câmera ----------
const P0=[[2.28,2.04,3.29],[1.0,1.3,0.45]];   // quadro 0 = último quadro (close no LIGA)
function shots(c){const {N,E,TL}=c,tF=N[N.length-1],K2=TL.KW[2],K5=TL.KW[5];return [
 // [início, [pos, alvo], afastamento lento, duração da transição]
 [0,P0,0,0],
 [0.4,[[0.9,0.6,13.5],[0.35,0.2,0]],0.04,1.7],                  // câmera se afasta: motor segue girando
 [E.apertando-0.1,[[1.9,-0.6,5.8],[0.3,-1.45,1.6]],0.1,0.45],    // close no motor girando
 [E.quem-0.2,[[-1.0,1.3,9.5],[0.0,0.5,0]],0.08,0.45],             // quem segura?
 [N[1]+0.05,[[2.2,1.9,4.2],[1.0,1.2,0.4]],0.12,0.45],             // botão LIGA
 [E.bobina-0.2,[[-0.1,1.6,4.6],[-0.55,1.15,0.6]],0.12,0.45],      // bobina A1-A2
 [E.energiza+0.4,[[0.4,0.0,9.0],[0.0,-0.3,0.4]],0.1,0.45],        // contatos de força -> motor
 [K2[0]-0.05,[[0.9,1.6,4.2],[-0.2,1.2,0.75]],0.15,0.3],           // É ELE: 13-14
 [K2[4]-0.1,[[-1.0,1.4,4.0],[-0.2,1.15,0.75]],0.1,0.45],          // 13, 14
 [N[3]+0.05,[[0.5,0.9,7.0],[0.2,0.47,0]],0.08,0.45],              // esquema na tela; placa embaixo
 [E.fecha+0.4,[[-2.0,1.0,4.6],[-0.4,0.82,0.3]],0.08,0.45],
 [E.paralelo-0.2,[[1.0,1.1,5.4],[0.25,0.88,0.2]],0.08,0.45],
 [N[4]+0.05,[[2.3,1.3,3.6],[1.0,1.05,0.4]],0.1,0.45],             // soltar o LIGA
 [E.segura-0.2,[[-0.2,1.1,4.2],[-0.55,0.88,0.5]],0.1,0.45],       // contator segura a bobina
 [E.bobina4+0.6,[[1.7,-1.6,5.4],[0.3,-1.97,1.4]],0.08,0.45],      // motor segue girando
 [E.selo4-0.5,[[0.6,1.2,3.6],[-0.15,0.96,0.75]],0.12,0.45],       // contato de selo
 [N[5]+0.05,[[2.4,0.3,3.6],[1.0,0.05,0.35]],0.08,0.45],           // DESLIGA
 [K5[5]+0.5,[[-0.4,1.2,4.2],[-0.45,0.9,0.6]],0.1,0.45],           // selo cai
 [E.cai+0.1,[[-0.8,-1.5,5.6],[0.3,-1.97,1.4]],0.06,0.45],         // motor para
 [N[6]+0.05,[[0.3,0.0,3.9],[-0.5,-0.17,0.45]],0.1,0.45],          // relé térmico
 [E.desliga6-0.1,[[-1.9,0.1,3.6],[-0.5,-0.15,0.4]],0.1,0.45],
 [E.sobrecarregar-0.3,[[0.5,0.2,3.2],[-0.45,-0.1,0.5]],0.1,0.45],
 [N[7]+0.05,[[0.5,1.5,8.5],[0.15,0.8,0]],0.08,0.45],              // segredo
 [E.proprio7-0.2,[[-0.1,1.6,4.4],[-0.45,1.2,0.6]],0.1,0.45],
 [E.paralelo7-0.25,[[1.2,2.0,5.8],[0.25,1.25,0.4]],0.08,0.45],
 [N[8]+0.05,[[0.9,0.6,13.5],[0.35,0.2,0]],0.05,0.6],              // chamada (pill)
 [tF-2.6,P0,0,2.2],                                                // volta ao quadro 0
 [1e9,P0,0,0]]}
function camPose(c){const S=shots(c),t=c.tn;for(let q=1;q<S.length-1;q++)if(S[q][0]<S[q-1][0]+0.3)S[q][0]=S[q-1][0]+0.3;
 let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f),l}};
 const cur=at(i,t);if(i===0)return cur;const bl=S[i][3]||0.45;const prev=at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/bl));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
// ---------- mão: posição da ponta do dedo ----------
function handAt(t,c){const {N,TL}=c,tF=N[N.length-1],K5=TL.KW[5],ab=K5[5];
 const G=[BX,GY,CAPZ],R=[BX,RY,CAPZ];
 const pose=(B,s)=>{const pr=[B[0],B[1],B[2]-0.05],ho=[B[0]+0.05,B[1]-0.06,B[2]+0.3],aw=[B[0]+1.3,B[1]-1.7,B[2]+2.6];
  if(s<=1)return pr.map((v,j)=>lerp(v,ho[j],ease3(s)));return ho.map((v,j)=>lerp(v,aw[j],ease3(clamp01(s-1))))};
 // s: 0 = apertando, 1 = em cima do botão, 2 = fora do quadro
 if(t<1.6)return {B:G,p:pose(G,t<0.4?t/0.4:1+(t-0.4)/1.2)};
 if(t>=ab-1.0&&t<ab+1.4){const s=t<ab-0.3?2-(t-(ab-1.0))/0.7:t<ab-0.05?1-(t-(ab-0.3))/0.25:t<ab+0.35?0:t<ab+0.6?(t-(ab+0.35))/0.25:1+(t-(ab+0.6))/0.8;return {B:R,p:pose(R,Math.max(0,s))}}
 const tp=tF-1.0;if(t>=tp-1.6){const s=t<tp-0.5?2-(t-(tp-1.6))/1.1:t<tp?1-(t-(tp-0.5))/0.5:0;return {B:G,p:pose(G,Math.max(0,s))}}
 return null}
function render(c){
 const {THREE,N,E,TL,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[8],tF=N[N.length-1],K2=TL.KW[2],K5=TL.KW[5],ab=K5[5];
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 const dOn=t>=N[3]-0.15&&t<N[7]-0.1;const da=dOn?seg(t,N[3]-0.15,N[3]+0.2)*(1-seg(t,N[7]-0.4,N[7]-0.1)):0;
 if(da>0.001){camera.setViewOffset(1080,1920,0,-230*ease3(da),1080,1920)}else camera.clearViewOffset();camera.updateProjectionMatrix();
 // ---- mão e botões ----
 const hp=handAt(t,c);let gPress=0,rPress=0;
 if(hp){W.hand.visible=true;W.hand.position.set(...hp.p);const d=clamp01((hp.B[2]-hp.p[2])/0.05);if(hp.B[1]===GY)gPress=d;else rPress=d}else W.hand.visible=false;
 W.gB.cap.position.z=-0.05*gPress;W.rB.cap.position.z=-0.05*rPress;
 // ---- contator: ligado do início até o DESLIGA, e de novo no fim (loop) ----
 const tOn2=tF-1.0,on=(t<ab)||(t>=tOn2);
 W.carrier.position.z=KZ+0.02-(on?0.04:0);
 W.bridge.position.x=0.4+(on?0:0.07);W.bridge.position.z=KZ+(on?0.04:0.03);
 // destaque do 13-14
 let hl=0;if(t>=K2[1]-0.05&&t<N[3]+0.3)hl=t<K2[4]-0.1?1:0.8+0.2*Math.sin(t*12);
 if(t>=E.selo4-0.6&&t<N[5])hl=Math.max(hl,seg(t,E.selo4-0.6,E.selo4-0.2));
 if(t>=E.proprio7-0.3&&t<tEnd-0.3)hl=Math.max(hl,0.8);
 W.bridgeM.emissiveIntensity=on?0.4+1.6*hl:0;W.winGlow.material.opacity=0.3*hl;W.scrGlow.forEach(m=>m.material.opacity=0.5*hl);W.kglow.intensity=1.2*hl;
 W.sealM.forEach(m=>{m.emissive.set(hl>0.3&&t>N[3]?'#ffb300':'#000000');m.emissiveIntensity=hl>0.3?0.9:0});
 // bobina
 const coilHl=(t>=E.bobina-0.1&&t<E.energiza+0.4)||(t>=E.segura-0.1&&t<E.selo4-0.6)?1:0;W.coilGlow.material.opacity=on?(0.15+0.45*coilHl):0;
 ['A1','A2'].forEach(n=>W.kscr[n].children[0].material.emissive.set(coilHl&&on?'#ff9d2e':'#000000'));
 // relé térmico: aquecimento e desarme (explicação)
 const ov=(t>=E.desliga6&&t<N[7])?seg(t,E.desliga6,E.sobrecarregar):0;W.heatGlow.material.opacity=0.35*ov*(t<E.sobrecarregar+0.6?1:1-seg(t,E.sobrecarregar+0.6,N[7]-0.2));W.hglow.intensity=2.5*W.heatGlow.material.opacity;
 const tripped=t>=E.sobrecarregar&&t<N[7];W.trip.material.color.set(tripped?'#ff7a1a':'#2ecc71');W.trip.material.emissive.set(tripped?'#c24a00':'#1f8a4a');W.reset.position.z=FZ+0.03+(tripped?0.05:0);
 if(t>=E.sobrecarregar&&t<E.sobrecarregar+0.3){c.doFlash(E.sobrecarregar,0.18,0.3,'#ff7a1a');c.shake=0.4}
 // ---- motor: velocidade e ângulo (fecha a volta exata no fim) ----
 if(!W.theta){const Wm=13,dt=1/600,n=Math.ceil(tF/dt)+2,th=new Float32Array(n);const om=x=>x<ab?Wm:x<tOn2?Wm*Math.exp(-(x-ab)/0.75):Wm*ease3(clamp01((x-tOn2)/0.7));
  for(let i=1;i<n;i++)th[i]=th[i-1]+om((i-0.5)*dt)*dt;const end=th[Math.min(n-1,Math.round(tF/dt))];const corr=(Math.PI*2-(end%(Math.PI*2)))%(Math.PI*2);
  W.theta=x=>{const i=Math.min(n-1,Math.max(0,Math.round(x/dt)));return th[i]+corr*ease3(clamp01((x-ab)/2.2))}}
 W.disc.rotation.z=-W.theta(t);
 // ---- pulsos de corrente ----
 W.pulses.forEach((m,i)=>{const lane=i%W.pw.length;const k=((t*0.55+i*0.11)%1);m.position.copy(W.pw[lane].curve.getPoint(k));m.material.opacity=on?0.95:0});
 const cl=[W.cw.q2,W.cw.t96,W.cw.s13,W.cw.s14,W.cw.a1,W.cw.a2];
 W.cpulses.forEach((m,i)=>{const lane=i%cl.length;const k=((t*0.8+i*0.13)%1);m.position.copy(cl[lane].curve.getPoint(k));m.material.opacity=on?1:0;m.material.color.set((lane===2||lane===3)&&hl>0.3?'#ffd23f':'#7dffb0')});
 // ---- textos grandes ----
 const cov=t<N[1]?1-seg(t,N[1]-0.6,N[1]-0.2):seg(t,tF-0.75,tF-0.1);W.cover.style.opacity=cov;W.cover.style.transform=`scale(${t<1?1:0.96+0.04*cov})`;
 const eo=(t>=K2[1]-0.05&&t<N[3]-0.1)?seg(t,K2[1]-0.05,K2[1]+0.1)*(1-seg(t,N[3]-0.4,N[3]-0.1)):0;W.ele.style.opacity=eo;W.ele.style.transform=`scale(${0.6+0.4*eob((t-K2[1]+0.05)/0.25)})`;
 if(t>=K2[1]&&t<K2[1]+0.35)c.doFlash(K2[1],0.25,0.3,'#ffd23f');
 // ---- esquema ----
 W.card.style.opacity=da;W.card.style.transform=`translateY(${(1-da)*-30}px)`;
 if(da>0)drawDiagram(t,diag(c));
 // ---- rótulos 3D (na hora da fala) ----
 const Lb=(id,txt,pos,bg,fg,t0,t1)=>c.label(id,txt,pos,{bg,fg,a:(t>=t0&&t<t1)?seg(t,t0,t0+0.2)*(1-seg(t,t1-0.2,t1)):0,s:eob((t-t0)/0.3)});
 Lb('mot','MOTOR GIRANDO',new T.Vector3(MO[0],MO[1]-0.2,MO[2]+1.0),'#2f7bff','#fff',E.apertando,E.quem-0.25);
 Lb('liga','LIGA · NA',new T.Vector3(BX,GY+0.45,0.6),'#27b35f','#fff',E.aperta-0.1,E.bobina-0.25);
 Lb('bob','BOBINA A1 · A2',new T.Vector3(KX-0.1,KY+0.95,0.8),'#ffc400','#10151f',E.bobina-0.1,E.energiza+0.35);
 Lb('pow','1-3-5 → 2-4-6 → MOTOR',new T.Vector3(KX+0.3,-0.45,0.8),'#e53935','#fff',E.energiza+0.4,K2[0]-0.1);
 Lb('k1314','13-14',new T.Vector3(KX+0.4,KY-0.15,0.9),'#ffc400','#10151f',K2[4]-0.1,N[3]);
 Lb('solt','SOLTOU O LIGA',new T.Vector3(BX,GY-0.6,0.6),'#fff','#10151f',E.soltar,E.segura-0.25);
 Lb('selo','CONTATO DE SELO 13-14',new T.Vector3(KX+0.4,KY-0.6,0.9),'#7dffb0','#10151f',E.selo4-0.3,N[5]-0.1);
 Lb('desl','DESLIGA · NF',new T.Vector3(BX,RY-0.65,0.6),'#e53935','#fff',K5[1]-0.1,ab+0.6);
 Lb('cai','SELO ABRIU',new T.Vector3(KX+0.4,KY-0.55,0.9),'#fff','#10151f',ab+0.6,E.cai+0.1);
 Lb('para','MOTOR PARANDO',new T.Vector3(MO[0],MO[1]-0.2,MO[2]+1.0),'#2f7bff','#fff',E.cai+0.15,N[6]);
 Lb('rt','RELÉ TÉRMICO · 95-96 NF',new T.Vector3(KX,FY-0.75,0.8),'#ff7a1a','#fff',E.rele-0.1,E.sobrecarregar-0.3);
 Lb('sc','SOBRECARGA',new T.Vector3(KX,FY-0.7,0.8),'#e53935','#fff',E.sobrecarregar-0.1,N[7]-0.1);
 Lb('seg','O SEGREDO',new T.Vector3(0.2,2.3,0.6),'#ffc400','#10151f',E.segredo-0.15,E.proprio7-0.25);
 Lb('seg2','13-14 DO PRÓPRIO K1',new T.Vector3(KX+0.4,KY-0.75,0.9),'#ffc400','#10151f',E.proprio7-0.1,E.paralelo7-0.3);
 Lb('seg3','EM PARALELO COM O LIGA',new T.Vector3(0.5,0.45,0.7),'#7dffb0','#10151f',E.paralelo7-0.15,tEnd-0.2);
 c.vig=(t>=E.segredo-0.2&&t<tEnd-0.3)?0.5:0.25;
}
return{init,render,keywords,title,brand:'full'}})();
