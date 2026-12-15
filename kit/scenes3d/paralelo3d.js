// Cena 3D "Interruptor paralelo (desafio)" — estilo QDC: parede perfurada, bancada de madeira, peças arredondadas e sem marca.
// Dois interruptores paralelos (comum em cima, dois retornos embaixo), quadrinho com disjuntor e barra de neutro, soquete com lâmpada.
// Fios: FASE preto, RETORNOS (entre interruptores) amarelos, RETORNO DA LÂMPADA branco, NEUTRO azul.
// LOOP: o quadro final volta ao estado do quadro 0 (fios soltos, lâmpada piscando, mesma câmera, texto da capa).
window.SCENE=(function(){
let W={};
const keywords=['lâmpada','interruptores','interruptor','pausa','tenta','comum','retornos','retorno','bornes','borne','fase','neutro','direto','alerta','disjuntor','detector','tensão','segredo','elétrica'];
const cl=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
const BT=-2.35;                                 // topo da bancada
const S1=[-1.1,-0.55],S2=[1.1,-0.55];           // centros dos interruptores
const ZW=-0.6,ZF=-0.4;                          // parede, plano dos fios
const C1=[S1[0],S1[1]+0.6],C2=[S2[0],S2[1]+0.6];
const RA1=[S1[0]-0.17,S1[1]-0.6],RB1=[S1[0]+0.17,S1[1]-0.6],RA2=[S2[0]-0.17,S2[1]-0.6],RB2=[S2[0]+0.17,S2[1]-0.6];
const QD=[-1.22,1.62],FO=[-1.4,1.13],NO=[-0.98,1.13];
const LP=[0.55,1.72],NL=[0.27,1.72],RL=[0.83,1.72];
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
function flick(x){const v=Math.sin(x*31)+Math.sin(x*17.3+1.1)+Math.sin(x*53.7+2.3);return v>0.9?1:(v>-0.4?0.35:0.06)}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',14,30);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,16);fill.position.set(-4,1,5);scene.add(fill);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));W.M=M;
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={})=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 function rgeo(w,h,d,r){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:d-0.03,bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);return g}
 const rbox=(w,h,d,r,col,o={})=>{const m=new T.Mesh(rgeo(w,h,d,r),M(col,o));m.castShadow=true;m.receiveShadow=true;return m};
 const put=(p,m,x,y,z)=>{m.position.set(x,y,z);p.add(m);return m};
 // ---------- parede perfurada, bancada e ferramentas ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(5,5);
 const wall=new T.Mesh(new T.PlaneGeometry(16,12),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.5,ZW-0.02);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+Math.random()*40},${40+Math.random()*25},20,${0.12+Math.random()*0.15})`;g.fillRect(0,Math.random()*h,w,1+Math.random()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(12,0.25,4.5),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,BT-0.125,1.6);bench.receiveShadow=true;scene.add(bench);
 box(12,1.4,0.3,'#2a2f3b',0,BT-0.95,3.75);
 // prateleira com rolos de cabo (cores dos fios do vídeo)
 box(2.2,0.08,0.45,'#8a5a2f',2.4,2.55,-0.38);
 ['#1b1d22','#f2c413','#f2f2ee','#1f8fe0'].forEach((col,i)=>{const r=new T.Mesh(new T.TorusGeometry(0.17,0.08,10,26),M(col,{roughness:.5}));r.position.set(1.65+i*0.5,2.84,-0.35);r.castShadow=true;scene.add(r)});
 // ferramentas na bancada
 const sd=new T.Group();sd.position.set(-1.9,BT+0.06,1.2);sd.rotation.y=0.35;scene.add(sd);cyl(0.07,0.6,'#ff8a3d',0,0.0,0,sd).rotation.z=Math.PI/2;cyl(0.02,0.6,'#c9d4f0',0.6,0.0,0,sd,10,{metalness:.8,roughness:.3}).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(1.95,BT+0.05,1.4);pl.rotation.y=-0.5;scene.add(pl);box(0.14,0.06,0.8,'#c93a3a',0.08,0.0,0,pl);box(0.14,0.06,0.8,'#c93a3a',-0.08,0.0,0,pl);box(0.36,0.07,0.1,'#aab4c8',0,0.0,-0.5,pl,{metalness:.7,roughness:.3});
 const roll=new T.Mesh(new T.TorusGeometry(0.3,0.13,10,28),M('#22252b'));roll.rotation.x=Math.PI/2;roll.position.set(-2.6,BT+0.11,0.5);roll.castShadow=true;scene.add(roll);
 // detector de tensão (caneta) — fica na bancada e sobe no alerta
 const D=W.det=new T.Group();scene.add(D);
 cyl(0.06,0.75,'#f2c413',0,0,0,D,20,{roughness:.35});cyl(0.062,0.2,'#1d1d1f',0,0.22,0,D);const tip=new T.Mesh(new T.ConeGeometry(0.06,0.2,20),M('#1d1d1f'));tip.position.y=-0.47;tip.rotation.x=Math.PI;D.add(tip);
 W.detLed=cyl(0.03,0.02,'#2a3a2a',0,-0.25,0.06,D,12,{emissive:'#2ecc71',emissiveIntensity:0});W.detLed.rotation.x=Math.PI/2;
 // ---------- quadrinho: disjuntor + barra de neutro ----------
 const q=new T.Group();q.position.set(QD[0],QD[1],ZW+0.12);scene.add(q);
 q.add(rbox(0.95,0.9,0.22,0.05,'#e6e9ef',{roughness:.4}));
 box(0.75,0.08,0.04,'#b9c1cf',0,0.0,0.12,q,{metalness:.7,roughness:.3});
 const dj=rbox(0.2,0.56,0.2,0.03,'#f2f4f8',{roughness:.32});put(q,dj,-0.18,0.0,0.2);
 const djl=tex(T,128,64,(g,w,h)=>{g.fillStyle='#f2f4f8';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 34px Arial';g.textAlign='center';g.fillText('10',w/2,h*0.66)});const djm=new T.Mesh(new T.PlaneGeometry(0.16,0.08),new T.MeshBasicMaterial({map:djl}));djm.position.set(-0.18,-0.17,0.302);q.add(djm);
 W.lever=new T.Group();W.lever.position.set(-0.18,0.05,0.3);q.add(W.lever);box(0.09,0.15,0.08,'#101319',0,0,0.02,W.lever,{roughness:.35});
 const nb=box(0.32,0.09,0.08,'#c9a24a',0.24,-0.25,0.12,q,{metalness:.8,roughness:.3});
 for(let i=0;i<3;i++)cyl(0.025,0.03,'#d8dde6',0.14+i*0.1,-0.25,0.17,q,12,{metalness:.8,roughness:.3}).rotation.x=Math.PI/2;
 const nbl=tex(T,128,64,(g,w,h)=>{g.fillStyle='#1f8fe0';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='900 40px Arial';g.textAlign='center';g.fillText('N',w/2,h*0.72)});const nbm=new T.Mesh(new T.PlaneGeometry(0.14,0.07),new T.MeshBasicMaterial({map:nbl}));nbm.position.set(0.24,-0.12,0.13);q.add(nbm);
 // ---------- interruptores paralelos (módulo sem espelho, caixa 4x2 atrás) ----------
 const screwT=tex(T,64,64,(g,w,h)=>{const gr=g.createRadialGradient(28,26,4,32,32,32);gr.addColorStop(0,'#f6dd8a');gr.addColorStop(1,'#b08a2e');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='#5a4512';g.lineWidth=7;g.beginPath();g.moveTo(14,32);g.lineTo(50,32);g.moveTo(32,14);g.lineTo(32,50);g.stroke()});
 W.rings={};W.keys=[];W.term={};
 function terminal(p,x,y,top,id){const g=new T.Group();g.position.set(x,y,0);p.add(g);
  g.add(rbox(0.17,0.14,0.16,0.03,'#2b2f38',{roughness:.5}));
  const s=new T.Mesh(new T.CylinderGeometry(0.048,0.048,0.03,20),[M('#b08a2e',{metalness:.85,roughness:.3}),new T.MeshStandardMaterial({map:screwT,metalness:.7,roughness:.3}),M('#b08a2e')]);s.rotation.x=Math.PI/2;s.position.z=0.09;s.castShadow=true;g.add(s);
  box(0.09,0.05,0.12,'#c9a24a',0,top?0.08:-0.08,0,g,{metalness:.8,roughness:.3});
  const r=new T.Mesh(new T.TorusGeometry(0.1,0.018,10,30),new T.MeshBasicMaterial({color:'#ffc400',transparent:true,opacity:0}));r.position.z=0.11;g.add(r);W.rings[id]=r;W.term[id]=g;return g}
 [[S1,'1'],[S2,'2']].forEach(([S,k])=>{const g=new T.Group();g.position.set(S[0],S[1],ZW+0.15);scene.add(g);
  const bx=rbox(0.78,1.3,0.06,0.04,'#f08a1c',{roughness:.55});put(g,bx,0,0,-0.08);       // caixa 4x2 (borda)
  box(0.62,1.12,0.02,'#7a4510',0,0,-0.045,g,{roughness:.8});
  const body=rbox(0.56,0.98,0.26,0.06,'#f4f5f7',{roughness:.32});put(g,body,0,0,0.06);
  [-0.42,0.42].forEach(y=>{box(0.66,0.07,0.04,'#c3c8d0',0,y,0.2,g,{metalness:.6,roughness:.35});cyl(0.03,0.02,'#d8dde6',0,y,0.225,g,12,{metalness:.8}).rotation.x=Math.PI/2});
  const kg=new T.Group();kg.position.set(0,0,0.2);g.add(kg);const kb=rbox(0.36,0.56,0.08,0.05,'#fbfbfc',{roughness:.25});put(kg,kb,0,0,0.02);box(0.16,0.012,0.012,'#c8ccd3',0,0.2,0.065,kg);W.keys.push(kg);
  terminal(g,0,0.6,true,'C'+k);terminal(g,-0.17,-0.6,false,'A'+k);terminal(g,0.17,-0.6,false,'B'+k)});
 // ---------- soquete de parede + lâmpada ----------
 const L=new T.Group();L.position.set(LP[0],LP[1],ZW+0.04);scene.add(L);
 const base=cyl(0.36,0.08,'#eceff2',0,0,0,L,40,{roughness:.3});base.rotation.x=Math.PI/2;
 [[NL[0]-LP[0],'#c9a24a'],[RL[0]-LP[0],'#c9a24a']].forEach(([x,col])=>{box(0.13,0.12,0.06,'#2b2f38',x,0,0.05,L);const s=new T.Mesh(new T.CylinderGeometry(0.04,0.04,0.03,18),[M(col,{metalness:.85,roughness:.3}),new T.MeshStandardMaterial({map:screwT,metalness:.7,roughness:.3}),M(col)]);s.rotation.x=Math.PI/2;s.position.set(x,0,0.09);L.add(s)});
 const sk=cyl(0.15,0.34,'#f4f5f7',0,0,0.2,L,28,{roughness:.3});sk.rotation.x=Math.PI/2;
 W.bulb=new T.Group();W.bulb.position.set(0,0,0.37);W.bulb.rotation.x=0.0;L.add(W.bulb);
 const bb=cyl(0.12,0.14,'#c9ccd2',0,0,0.07,W.bulb,24,{metalness:.85,roughness:.3});bb.rotation.x=Math.PI/2;
 for(let i=0;i<3;i++){const m=new T.Mesh(new T.TorusGeometry(0.122,0.012,8,24),M('#d8dbe0',{metalness:.85,roughness:.3}));m.position.z=0.02+i*0.045;W.bulb.add(m)}
 W.glassM=M('#f4f7fb',{roughness:.15,transparent:true,opacity:0.7,emissive:'#ffd86b',emissiveIntensity:0});
 const neck=new T.Mesh(new T.CylinderGeometry(0.12,0.2,0.16,24),W.glassM);neck.rotation.x=Math.PI/2;neck.position.z=0.22;W.bulb.add(neck);
 const gl=new T.Mesh(new T.SphereGeometry(0.34,32,24),W.glassM);gl.position.z=0.5;gl.castShadow=true;W.bulb.add(gl);
 W.fil=new T.Mesh(new T.TorusGeometry(0.06,0.01,6,20,Math.PI),new T.MeshBasicMaterial({color:'#5a3a10'}));W.fil.position.z=0.48;W.bulb.add(W.fil);
 const haloT=tex(T,128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,'rgba(255,220,130,.9)');gr.addColorStop(0.4,'rgba(255,200,90,.35)');gr.addColorStop(1,'rgba(255,190,80,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 W.halo=new T.Sprite(new T.SpriteMaterial({map:haloT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));W.halo.scale.set(2.2,2.2,1);W.halo.position.set(LP[0],LP[1],ZW+0.95);scene.add(W.halo);
 W.lampL=new T.PointLight('#ffd27a',0,6,1.6);W.lampL.position.set(LP[0],LP[1]-0.2,ZW+1.2);scene.add(W.lampL);
 // ---------- fios (pontos: solto / ligado; a fase tem também o borne errado) ----------
 const V=(x,y,z=ZF)=>new T.Vector3(x,y,z);
 const termTop=(p)=>V(p[0],p[1]+0.13,-0.33),termBot=(p)=>V(p[0],p[1]-0.13,-0.33);
 W.wires={
  fase:{col:'#1b1d22',r:0.034,
   on:[V(FO[0],FO[1]),V(-1.47,0.8),V(-1.28,0.42),V(C1[0],C1[1]+0.28,-0.36),termTop(C1)],
   bad:[V(FO[0],FO[1]),V(-1.66,0.55),V(-1.66,-0.95),V(RA1[0],RA1[1]-0.38,-0.36),termBot(RA1)],
   loose:[V(FO[0],FO[1]),V(-1.47,0.8),V(-1.4,0.42),V(-1.44,0.22,-0.3),V(-1.32,0.12,-0.25)]},
  retA:{col:'#f2c413',r:0.032,
   on:[termBot(RA1),V(RA1[0],RA1[1]-0.4,-0.36),V(-0.1,-1.82,-0.36),V(RA2[0],RA2[1]-0.45,-0.36),termBot(RA2)],
   loose:[V(RA1[0]-0.12,RA1[1]-0.32,-0.28),V(RA1[0]-0.05,RA1[1]-0.5,-0.36),V(-0.1,-1.84,-0.36),V(RA2[0]-0.05,RA2[1]-0.5,-0.36),V(RA2[0]-0.15,RA2[1]-0.33,-0.27)]},
  retB:{col:'#f2c413',r:0.032,
   on:[termBot(RB1),V(RB1[0],RB1[1]-0.25,-0.44),V(0.1,-1.47,-0.44),V(RB2[0],RB2[1]-0.25,-0.44),termBot(RB2)],
   loose:[V(RB1[0]+0.14,RB1[1]-0.3,-0.3),V(RB1[0]+0.05,RB1[1]-0.42,-0.44),V(0.1,-1.52,-0.44),V(RB2[0]+0.06,RB2[1]-0.42,-0.44),V(RB2[0]+0.16,RB2[1]-0.3,-0.3)]},
  lamp:{col:'#f2f2ee',r:0.034,
   on:[V(RL[0],RL[1],-0.4),V(1.12,1.62),V(1.3,1.0),V(C2[0]+0.02,C2[1]+0.32,-0.36),termTop(C2)],
   loose:[V(RL[0],RL[1],-0.4),V(1.12,1.62),V(1.34,1.0),V(1.38,0.3,-0.32),V(1.3,0.14,-0.25)]},
  neutro:{col:'#1f8fe0',r:0.034,
   on:[V(NO[0],NO[1]),V(-0.72,0.92),V(-0.15,1.2),V(0.05,1.62,-0.42),V(NL[0],NL[1],-0.4)],
   loose:[V(NO[0],NO[1]),V(-0.72,0.92),V(-0.25,1.05),V(-0.02,1.28,-0.32),V(0.08,1.34,-0.25)]}};
 const tipG=new T.CylinderGeometry(0.02,0.02,0.1,10);
 Object.values(W.wires).forEach(w=>{w.mat=M(w.col,{roughness:.38,emissive:'#000000'});w.mesh=null;w.key=null;
  w.tips=[0,1].map(()=>{const m=new T.Mesh(tipG,M('#d48a4a',{metalness:.8,roughness:.3}));scene.add(m);return m})});
 // pontos de corrente (quando a lâmpada acende)
 W.dots=[...Array(18)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(0.035,10,8),new T.MeshBasicMaterial({color:'#ffe066'}));m.visible=false;scene.add(m);return m});
 // X vermelho / visto verde (borne errado / certo)
 W.X=new T.Group();scene.add(W.X);[0.785,-0.785].forEach(a=>{const b=box(0.42,0.07,0.04,'#ff2d2d',0,0,0,W.X,{emissive:'#ff2d2d',emissiveIntensity:0.7});b.rotation.z=a});
 W.OK=new T.Group();scene.add(W.OK);{const a=box(0.16,0.06,0.04,'#2ecc71',-0.07,-0.03,0,W.OK,{emissive:'#2ecc71',emissiveIntensity:0.7});a.rotation.z=-0.8;const b=box(0.34,0.06,0.04,'#2ecc71',0.07,0.03,0,W.OK,{emissive:'#2ecc71',emissiveIntensity:0.7});b.rotation.z=0.9;b.position.set(0.06,0.05,0)}
 // ---------- texto grande no topo ----------
 const st=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:30px;width:1020px;top:250px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.04;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:6px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal}#bn .y{color:#ffc400}`;document.head.appendChild(css);
 document.getElementById('cap').style.top='1420px';
 W.bn=document.createElement('div');W.bn.id='bn';st.appendChild(W.bn);W.bnKey='';
}
// ---------- linha do tempo ----------
function plan(c){const {N,E,TL}=c,tEnd=N[8],tFin=N[N.length-1];
 const P0=TL.ST[0]+TL.DU[0]+0.05;                 // fim da fala 1 = começo da pausa de 3 s
 const tR=tFin-1.75,tR1=tFin-0.45;               // volta ao quadro 0 (loop)
 return {tEnd,tFin,P0,tR,tR1,
  bad0:N[1]+0.15,bad1:N[1]+0.95,good0:E.comum1-0.25,good1:E.comum1+0.45,
  fase:[E.fase2-0.1,E.comum2+0.2],retA:[E.fios3-0.2,E.retornos3a+0.6],retB:[E.retornos3b-0.35,E.outro+0.2],lamp:[E.leva-0.2,E.lampada4],neutro:[E.neutro-0.1,E.direto+0.35],
  tg:[[E.direto+0.85,0],[E.lampada5+0.55,1],[N[8]+0.75,0],[N[8]+1.45,1],[N[8]+2.15,0],[N[8]+2.85,1],[N[8]+3.55,0],[N[8]+4.25,1]],
  brkOff:E.disjuntor,brkOn:N[8]+0.1}}
// estado dos interruptores (0/1) e progresso do clique
function sw(P,t){const s=[0,0],k=[0,0];P.tg.forEach(([t0,i])=>{if(t>=t0){s[i]^=1}});
 // anima a tecla
 P.tg.forEach(([t0,i])=>{if(t>=t0&&t<t0+0.18)k[i]=1});return {s,k}}
// pose de cada fio: [de, para, mistura]
function wirePose(P,t,id){const E=null;
 const back=seg2(t,P.tR,P.tR+0.9);                 // fios voltam a ficar soltos no fim (loop)
 if(id==='fase'){
  if(t<P.bad0)return ['loose','loose',0];
  if(t<P.good0)return t<P.bad1?['loose','bad',ease3(cl((t-P.bad0)/(P.bad1-P.bad0)))]:['bad','bad',1];
  if(t<P.good1)return ['bad','on',ease3(cl((t-P.good0)/(P.good1-P.good0)))];
  return ['on','loose',back]}
 const [a,b]=P[id];if(t<a)return ['loose','loose',0];if(t<b)return ['loose','on',ease3(cl((t-a)/(b-a)))];return ['on','loose',back]}
function seg2(t,a,b){return ease3(cl((t-a)/(b-a)))}
function connected(P,t,id){const [f,to,k]=wirePose(P,t,id);return (f==='on'&&k<0.02)||(to==='on'&&k>0.98)}
// ---------- câmera: [tempo, [pos, alvo], aproximação] ----------
const P0CAM=[[0.25,0.25,9.9],[0.05,0.14,ZW+0.1]];
const CL=(x,y,d,dx=0,dy=0.12)=>[[x+dx,y+dy,ZW+0.1+d],[x,y,ZW+0.1]];
function shots(c,P){const {N,E}=c;
 const WIDE=P0CAM,LOW=CL(0,-0.8,7.0,0,0.2);
 const S1C=CL(S1[0],S1[1]-0.1,4.6,0.3),S2C=CL(S2[0],S2[1]-0.1,4.6,-0.3);
 const S1T=CL(C1[0],C1[1]-0.25,3.6,0.25),S1B=CL(S1[0],RA1[1]-0.1,3.6,0.3,0.05),S2B=CL(S2[0],RA2[1]-0.1,3.6,-0.3,0.05),S2T=CL(C2[0],C2[1]-0.25,3.6,-0.25);
 const LAMP=CL(LP[0],LP[1]-0.35,4.0,0.25),QDC=CL(QD[0]+0.1,QD[1]-0.4,4.2,0.3);
 const TRV=CL(0,-1.35,5.4,0,0.3),UPR=CL(0.0,1.15,5.6,0.3),MID=CL(0,0.1,8.4,0.1,0.1);
 return [
  [0,WIDE,0.12],                                   // gancho: tudo solto, lâmpada piscando
  [E.lampada0-0.25,LAMP,0.15],
  [E.interruptores0-0.2,CL(0,-0.7,6.6,0,0.15),0.12],
  [E.esquema-0.35,S1C,0.1],
  [E.pausa-0.2,WIDE,0.06],
  [P.P0,WIDE,0],                                   // pausa: tela parada
  [N[1],S1C,0.1],                                  // borne errado
  [P.bad1+0.1,S1B,0.1],
  [E.comum1-0.35,S1T,0.1],                         // ligação certa no comum
  [E.retornos1-0.25,S2C,0.1],
  [N[2]+0.02,QDC,0.12],                            // 1/4 fase sai do disjuntor
  [E.entra-0.15,S1T,0.12],
  [E.primeiro+0.25,CL(-0.9,0.3,5.6,0.3),0.1],
  [N[3]+0.02,LOW,0.1],                             // 2/4 retornos
  [E.retornos3a-0.2,S1B,0.1],
  [E.retornos3b-0.3,S2B,0.1],
  [E.outro+0.2,TRV,0.12],
  [N[4]+0.02,S2T,0.1],                             // 3/4 comum do 2º → lâmpada
  [E.leva-0.3,CL(1.0,0.75,5.0,-0.3),0.1],
  [E.lampada4-0.3,LAMP,0.1],
  [N[5]+0.02,QDC,0.1],                             // 4/4 neutro
  [E.direto-0.25,UPR,0.1],
  [E.direto+0.7,MID,0.06],                         // acende dos dois lados
  [N[6]+0.02,QDC,0.15],                            // alerta: disjuntor
  [E.confira-0.15,S1T,0.12],                       // detector
  [N[7]+0.02,MID,0.08],                            // segredo
  [E.comum7-0.2,S1T,0.1],
  [E.fase7-0.25,CL(-1.1,0.6,5.0,0.3),0.1],
  [E.lampada7-0.25,CL(0.9,0.6,5.0,-0.3),0.1],
  [N[8]+0.05,MID,0.05],                            // chamada: liga/desliga pelos dois
  [N[8]+2.0,CL(0,0.2,7.6,0,0.1),0.06],
  [P.tR,WIDE,0],                                   // volta ao quadro 0
  [1e9,WIDE,0]]}
function camPose(c,P){const S=shots(c,P),t=c.tn;let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=cl((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.5*u:0)),l}};
 const cur=at(i,t);if(i===0)return cur;const prev=at(i-1,S[i][0]);const blend=(S[i][0]===P.tR)?1.2:0.42;const k=ease3(cl((t-S[i][0])/blend));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
function buildWire(c,w,pts,key){const T=W.T;if(key===w.key)return;w.key=key;if(w.mesh){w.mesh.geometry.dispose();c.scene.remove(w.mesh)}
 w.curve=new T.CatmullRomCurve3(pts);w.mesh=new T.Mesh(new T.TubeGeometry(w.curve,60,w.r,8,false),w.mat);w.mesh.castShadow=true;c.scene.add(w.mesh)}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera}=c,T=THREE,P=plan(c);
 const cp=camPose(c,P);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 const pause=t>=P.P0&&t<N[1],loopZ=t>=P.tR;
 // ---- fios ----
 const red=(t>=P.bad1-0.05&&t<P.good0+0.2);
 Object.entries(W.wires).forEach(([id,w])=>{const [f,to,k]=wirePose(P,t,id);const A=w[f],B=w[to];
  const pts=A.map((p,j)=>p.clone().lerp(B[j],k));
  // fio "caindo" um pouco quando solto (balanço leve)
  if(f==='loose'&&to==='loose'||(to==='loose'&&k>0.98)){const sw=0.025*Math.sin(t*2.2+id.length);pts[pts.length-1].x+=sw;if(id.startsWith('ret'))pts[0].x-=sw}
  buildWire(c,w,pts,id+f+to+Math.round(k*40)+(k<0.001||k>0.999?'':'')+(f==='loose'&&to==='loose'||(to==='loose'&&k>0.98)?Math.round(t*15):''));
  // pontas descascadas: só aparecem enquanto a ponta está solta
  const ends=[pts.length-1,0];
  const att=k>0.6?to!=='loose':f!=='loose';
  w.tips.forEach((m,e)=>{m.visible=!att&&(e===0||id.startsWith('ret'));
   if(m.visible){const u=e===0?1:0;const p=w.curve.getPointAt(u),tg=w.curve.getTangentAt(u);if(e===1)tg.negate();m.position.copy(p).add(tg.clone().multiplyScalar(0.05));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tg)}});
  // cores: erro (vermelho), destaque do passo, segredo
  let col=new T.Color(w.col),em=0,ec='#000000';
  if(id==='fase'&&red){col=new T.Color('#ff2d2d');em=0.6+0.3*Math.sin(t*14);ec='#ff2d2d'}
  const hl=(a,b)=>t>=a&&t<b?0.35+0.25*Math.sin(t*9):0;
  let h=0;if(id==='fase')h=Math.max(hl(N[2],N[3]-0.1),hl(E.fase7-0.1,E.lampada7-0.2));if(id==='retA'||id==='retB')h=hl(N[3],N[4]-0.1);if(id==='lamp')h=Math.max(hl(N[4],N[5]-0.1),hl(E.lampada7-0.1,N[8]-0.1));if(id==='neutro')h=hl(N[5],E.direto+0.8);
  if(h>0&&!red){em=h;ec=id==='fase'?'#ffffff':w.col}
  w.mat.color.copy(col);w.mat.emissive.set(ec);w.mat.emissiveIntensity=em});
 // ---- interruptores ----
 const S=sw(P,t);
 W.keys.forEach((kg,i)=>{let a=S.s[i]?0.16:-0.16;if(loopZ)a=lerp(a,-0.16,seg2(t,P.tR,P.tR+0.4));kg.rotation.x=a;kg.position.z=0.2-0.02*S.k[i];});
 // ---- disjuntor ----
 const brk=!(t>=P.brkOff&&t<P.brkOn);const bk=(t>=P.brkOff&&t<P.brkOn)?seg(t,P.brkOff,P.brkOff+0.25):(t>=P.brkOn&&t<P.brkOn+0.3?1-seg(t,P.brkOn,P.brkOn+0.25):0);
 W.lever.rotation.x=lerp(-0.5,0.5,bk);W.lever.position.y=0.05+lerp(0.06,-0.06,bk);
 // ---- lâmpada ----
 const allOn=['fase','retA','retB','lamp','neutro'].every(id=>connected(P,t,id));
 let lit=0;
 if(t<P.P0)lit=flick(t);                           // gancho: pisca
 else if(pause)lit=0.06;                           // pausa: tela parada
 else if(loopZ)lit=lerp(allOn&&brk&&S.s[0]===S.s[1]?1:0.06,flick(t-P.tFin),seg2(t,P.tR+0.3,P.tR+0.8));
 else lit=(allOn&&brk&&S.s[0]===S.s[1])?1:0;
 W.glassM.emissiveIntensity=1.9*lit;W.glassM.opacity=0.7+0.25*lit;W.halo.material.opacity=0.85*lit;W.lampL.intensity=5*lit;W.fil.material.color.set(lit>0.5?'#fff2b0':'#5a3a10');
 // ---- corrente (pontos) no caminho ativo ----
 const path=lit>0.9&&!loopZ&&t>=P.P0?['fase',S.s[0]?'retB':'retA','lamp','neutro']:[];
 W.dots.forEach((m,i)=>{const id=path[i%4];if(!id||i>=16){m.visible=false;return}const w=W.wires[id];let u=((t*0.5+Math.floor(i/4)/4)%1);
  const rev=(id==='lamp'||(id==='retA'||id==='retB')&&false);m.position.copy(w.curve.getPointAt(rev?1-u:u));m.position.z+=0.03;m.visible=true});
 // ---- detector (alerta) ----
 const dIn=seg(t,E.confira-0.3,E.confira+0.5)*(1-seg(t,N[7]-0.2,N[7]+0.4));
 const home=new T.Vector3(0.95,BT+0.07,1.2),tgt=new T.Vector3(C1[0]+0.28,C1[1]+0.42,-0.1);
 W.det.position.copy(home.clone().lerp(tgt,dIn));W.det.rotation.set(lerp(0,0.15,dIn),0,lerp(Math.PI/2,0.62,dIn));
 W.detLed.material.emissiveIntensity=dIn>0.95?1.4:0;
 // ---- anéis nos bornes ----
 const ring=(id,col,a)=>{const r=W.rings[id];r.material.color.set(col);r.material.opacity=a;r.scale.setScalar(1+0.12*Math.sin(t*8))};
 Object.keys(W.rings).forEach(id=>ring(id,'#ffc400',0));
 const show=(a,b)=>t>=a&&t<b?seg(t,a,a+0.25):0;
 const cA=Math.max(show(E.comum1,N[2]),show(E.comum7,E.fase7),show(E.segredo,N[8]-0.1)*0.0);
 ['C1','C2'].forEach(id=>ring(id,'#2ecc71',Math.max(cA,show(E.comum7,N[8]-0.1))));
 const rA=Math.max(show(E.retornos1,N[2]),show(E.retornos3a-0.2,N[4]-0.1));['A1','B1','A2','B2'].forEach(id=>ring(id,'#ffc400',rA));
 if(red)ring('A1','#ff2d2d',1);
 if(t>=E.fase2&&t<N[3]-0.1)ring('C1','#2ecc71',show(E.comum2-0.1,N[3]-0.1));
 if(t>=E.comum4&&t<N[5]-0.1)ring('C2','#2ecc71',show(E.comum4,N[5]-0.1));
 // ---- X / visto ----
 W.X.visible=red;W.X.position.set(RA1[0]-0.42,RA1[1]+0.2,-0.05);W.X.scale.setScalar(Math.max(0.01,eob((t-P.bad1)/0.25)));
 const okOn=t>=P.good1-0.05&&t<N[2];W.OK.visible=okOn;W.OK.position.set(C1[0]-0.42,C1[1]+0.12,-0.05);W.OK.scale.setScalar(Math.max(0.01,eob((t-P.good1+0.05)/0.25)));
 // ---- rótulos ----
 const V3=(x,y,z=-0.2)=>new T.Vector3(x,y,z);
 const Lb=(id,txt,pos,bg,fg,on,t0,s=1)=>{const v=pos.clone().project(camera);if(Math.abs(v.x)>0.92||Math.abs(v.y)>0.95)on=false;c.label(id,txt,pos,{bg,fg,a:on?seg(t,t0,t0+0.2):0,s:s*eob((t-t0)/0.3)})};
 Lb('err','BORNE ERRADO',V3(S1[0],S1[1]-0.1,0),'#ff2d2d','#fff',red&&t>=P.bad1,P.bad1);
 Lb('c1','COMUM',V3(C1[0],C1[1]+0.32),'#2ecc71','#10151f',(t>=E.comum1&&t<N[2]-0.05)||(t>=E.comum7&&t<N[8]-0.1)||(t>=E.comum2-0.1&&t<N[3]-0.1),t<N[2]?E.comum1:(t<N[3]?E.comum2-0.1:E.comum7),0.85);
 Lb('c2','COMUM',V3(C2[0],C2[1]+0.32),'#2ecc71','#10151f',(t>=E.comum1+0.1&&t<N[2]-0.05)||(t>=E.comum7&&t<N[8]-0.1)||(t>=E.comum4&&t<N[5]-0.1),t<N[2]?E.comum1+0.1:(t<N[5]?E.comum4:E.comum7),0.85);
 Lb('r1','RETORNOS',V3(S1[0],RA1[1]-0.32),'#ffc400','#10151f',(t>=E.retornos1&&t<N[2]-0.05)||(t>=E.retornos3a-0.1&&t<N[4]-0.1),t<N[2]?E.retornos1:E.retornos3a-0.1,0.85);
 Lb('r2','RETORNOS',V3(S2[0],RA2[1]-0.32),'#ffc400','#10151f',(t>=E.retornos1+0.1&&t<N[2]-0.05)||(t>=E.retornos3b-0.1&&t<N[4]-0.1),t<N[2]?E.retornos1+0.1:E.retornos3b-0.1,0.85);
 Lb('fa','FASE',V3(-1.5,0.95),'#1b1d22','#fff',t>=E.fase2&&t<N[3]-0.1,E.fase2);
 Lb('rl','RETORNO DA LÂMPADA',V3(1.3,1.15),'#f2f2ee','#10151f',t>=E.retorno4&&t<N[5]-0.1,E.retorno4,0.9);
 Lb('ne','NEUTRO',V3(-0.3,1.25),'#1f8fe0','#fff',t>=E.neutro&&t<N[6]-0.1,E.neutro);
 Lb('ac','ACENDE NOS DOIS',V3(LP[0],LP[1]+0.75),'#ffc400','#10151f',t>=E.direto+0.85&&t<N[6]-0.05,E.direto+0.85);
 Lb('dj','DISJUNTOR: DESLIGUE',V3(QD[0],QD[1]+0.65),'#ffc400','#10151f',t>=E.desligue&&t<E.confira-0.2,E.desligue);
 Lb('dt','SEM TENSÃO ✓',V3(C1[0]+0.5,C1[1]+0.95),'#2ecc71','#10151f',t>=E.tensao&&t<N[7]-0.1,E.tensao);
 Lb('sf','COMUM → FASE',V3(C1[0]-0.1,C1[1]+0.9),'#1b1d22','#fff',t>=E.fase7&&t<N[8]-0.1,E.fase7,0.9);
 Lb('sl','COMUM → LÂMPADA',V3(C2[0]+0.05,C2[1]+0.9),'#f2f2ee','#10151f',t>=E.lampada7&&t<N[8]-0.1,E.lampada7,0.9);
 // ---- texto grande no topo ----
 const n=(k,s)=>`<span class="n">${k}/4</span>${s}`;
 const HOOK='<span class="y">90%</span> TRAVA NESSA<br>LIGAÇÃO. E TU?';
 let bn='',bc='#fff',bs=96,bop=1;
 if(t<P.P0){bn=HOOK;bs=98}
 else if(pause){const k=3-Math.min(2,Math.floor((t-P.P0)/((N[1]-P.P0)/3)));bn=`PAUSA E TENTA<br><span class="y" style="font-size:230px">${k}</span>`;bs=100}
 else if(t<N[2]){bn='3 BORNES';bs=110}
 else if(t<N[3])bn=n(1,'FASE NO COMUM');
 else if(t<N[4]){bn=n(2,'RETORNO COM RETORNO');bs=84}
 else if(t<N[5]){bn=n(3,'COMUM → LÂMPADA');bs=88}
 else if(t<N[6]){bn=n(4,'NEUTRO NA LÂMPADA');bs=86}
 else if(t<N[7]){bn='⚠ ALERTA';bc='#ff3b3b';bs=110}
 else if(t<P.tEnd){bn='O SEGREDO';bc='#ffc400';bs=110}
 else if(t>=P.tFin-0.45){bn=HOOK;bs=98;bop=seg(t,P.tFin-0.45,P.tFin-0.08)}
 const kk=bn+bc;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bc;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0);W.bn.style.opacity=bn?bop:0;W.bn.style.transform=`scale(${(t<0.05||t>=P.tFin-0.45)?1:0.8+0.2*eob(since/0.22)})`;
 c.capHide=pause;
 // ---- efeitos ----
 if(t>=P.bad1&&t<P.bad1+0.3){c.doFlash(P.bad1,0.22,0.3,'#ff3b3b');c.shake=0.5}
 if(t>=N[6]&&t<N[6]+0.35){c.doFlash(N[6],0.25,0.35,'#ff8a00')}
 if(t>=P.good1-0.05&&t<P.good1+0.25)c.doFlash(P.good1-0.05,0.12,0.3,'#2ecc71');
 c.vig=pause?0.6:0.35;
}
return{init,render,keywords,brand:'full'}})();
