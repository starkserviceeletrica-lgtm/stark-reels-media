// Cena 3D "O ar ligado e saindo quente" – ar-condicionado não gela: 4 checagens (Refrigeração, estilo QDC, vídeo em LOOP).
// Parede perfurada com split (display 16 °C), porta e janela; bancada de madeira com controle remoto (ícones de modo),
// unidade externa com ventilador girando e caixas na frente (obstáculo), manifold (alerta) e ferramentas.
// Mão com luva (figura simples, sem rosto) sentindo o ar quente. Sem marcas. Semente fixa (4 workers iguais).
// Falas (spec arnaogela3d.json): 0 gancho, 1 modo, 2 filtro, 3 unidade de fora, 4 ambiente (+ revelação: era o MODO),
// 5 alerta (+ 4 s de checklist parado, sem fala), 6 segredo, 7 chamada. LOOP: termina no estado do quadro 0.
window.SCENE=(function(){
let W={};
const keywords=['quente','modo','ventilar','seco','refrigera','filtro','sujo','unidade','ventilador','livre','obstáculo','ambiente','porta','sol','gás','defeito','técnico','segredo','simples','confira','refrigeração'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t,frac=x=>x-Math.floor(x);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const BENCH=-3.025,WZ=-0.62;              // tampo da bancada, parede
const UP=[0,1.0,-0.07],UW=4.2,UH=1.3,UD=0.95;   // unidade interna
const DOOR=[-3.45,1.6,-0.62],DW=1.5;      // porta (centro x, topo, z)
const WIN=[3.2,0.35],WWD=1.4,WHT=2.0;    // janela (centro x,y)
const RC=[-1.45,BENCH,2.45];              // controle remoto (base)
const OU=[2.35,BENCH,1.05];               // unidade externa (base)
const HAND=[0.75,-0.55,1.0];              // mão (palma) sob a saída de ar
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
// ícones de modo desenhados (sem emoji)
function iSnow(g,x,y,s,col){g.strokeStyle=col;g.lineWidth=s*0.12;g.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3;g.beginPath();g.moveTo(x-Math.cos(a)*s,y-Math.sin(a)*s);g.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);g.stroke();
 for(const sg of[-1,1]){const ex=x+sg*Math.cos(a)*s*0.62,ey=y+sg*Math.sin(a)*s*0.62;for(const d of[-1,1]){const b=a+d*0.7;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex+sg*Math.cos(b)*s*0.32,ey+sg*Math.sin(b)*s*0.32);g.stroke()}}}}
function iDrop(g,x,y,s,col){g.fillStyle=col;g.beginPath();g.moveTo(x,y-s);g.bezierCurveTo(x+s*0.2,y-s*0.5,x+s*0.75,y+s*0.05,x+s*0.68,y+s*0.4);g.arc(x,y+s*0.38,s*0.68,0,Math.PI);g.bezierCurveTo(x-s*0.75,y+s*0.05,x-s*0.2,y-s*0.5,x,y-s);g.fill()}
function iFan(g,x,y,s,col){g.fillStyle=col;for(let i=0;i<3;i++){g.save();g.translate(x,y);g.rotate(i*2.094+0.3);g.beginPath();g.ellipse(0,-s*0.5,s*0.28,s*0.5,0.35,0,7);g.fill();g.restore()}g.beginPath();g.arc(x,y,s*0.16,0,7);g.fill()}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',20,40);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7,right:7,top:5,bottom:-5,near:1,far:22});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,18);fill.position.set(-4,1,5);scene.add(fill);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),col.isMaterial?col:M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={},r2)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r2==null?r:r2,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const sph=(r,col,x,y,z,p,o={})=>{const m=new T.Mesh(new T.SphereGeometry(r,16,12),M(col,o));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
 function rbox(w,h,d,r,col,o={}){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:Math.max(0.005,d-0.03),bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:8});g.translate(0,0,-d/2+0.015);const m=new T.Mesh(g,col.isMaterial?col:M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 const add=(m,p,x=0,y=0,z=0)=>{m.position.set(x,y,z);p.add(m);return m};
 const plane=(w,h,map,p,x,y,z,basic)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),basic?new T.MeshBasicMaterial({map,transparent:true}):new T.MeshStandardMaterial({map,roughness:.5}));m.position.set(x,y,z);p.add(m);return m};
 W.M=M;

 // ---------- parede perfurada + bancada de madeira + ferramentas ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.strokeStyle='rgba(120,150,200,.12)';g.beginPath();g.arc(x-1,y-1,5,3.6,5.6);g.stroke()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(7,5);
 const wall=new T.Mesh(new T.PlaneGeometry(22,13),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.5,WZ);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+rnd()*40},${40+rnd()*25},20,${0.12+rnd()*0.15})`;g.fillRect(0,rnd()*h,w,1+rnd()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(15,0.25,4.6),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,-3.15,1.6);bench.receiveShadow=true;scene.add(bench);
 box(15,1.4,0.3,'#2a2f3b',0,-3.95,3.8);
 const tool=new T.Group();tool.position.set(0.6,-2.98,3.2);tool.rotation.y=0.5;scene.add(tool);cyl(0.07,0.7,'#ff8a3d',0,0.07,0,tool).rotation.z=Math.PI/2;cyl(0.02,0.7,'#c9d4f0',0.55,0.07,0,tool).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(-3.3,-2.97,2.9);pl.rotation.y=-0.4;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl);
 box(0.9,0.06,0.6,'#3f7aa8',-2.6,-2.99,1.3,scene,{roughness:.95});box(0.9,0.05,0.6,'#356b95',-2.58,-2.935,1.28,scene,{roughness:.95});
 // termômetro de bolso na bancada
 const th=new T.Group();th.position.set(-0.3,-2.98,3.0);th.rotation.y=-0.9;scene.add(th);cyl(0.03,0.9,'#d8dde6',0,0.03,0,th,12).rotation.z=Math.PI/2;cyl(0.05,0.18,'#2f7bff',-0.45,0.03,0,th,12).rotation.z=Math.PI/2;

 // ---------- lado de fora (visto pela porta e pela janela) ----------
 const outTex=tex(T,512,768,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7cc4ff');gr.addColorStop(0.62,'#d9f0ff');gr.addColorStop(0.63,'#9bc46a');gr.addColorStop(1,'#6f9a45');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.85)';[[120,150,60],[380,240,48]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.arc(x+r*0.9,y+8,r*0.75,0,7);g.arc(x-r*0.9,y+10,r*0.7,0,7);g.fill()});
  g.fillStyle='#5c8a3a';for(let i=0;i<7;i++){g.beginPath();g.arc(30+i*80,h*0.63,40+(i%3)*12,Math.PI,0);g.fill()}});
 // porta: batente, vão iluminado, folha articulada (abre para dentro)
 const dg=W.door=new T.Group();dg.position.set(DOOR[0],0,DOOR[2]);scene.add(dg);
 const DH=DOOR[1]-BENCH;const dyc=BENCH+DH/2;
 const vao=plane(DW,DH,outTex,dg,0,dyc,0.012,true);vao.material.transparent=false;
 box(0.14,DH+0.1,0.16,'#e8e2d6',-DW/2-0.07,dyc,0.06,dg);box(0.14,DH+0.1,0.16,'#e8e2d6',DW/2+0.07,dyc,0.06,dg);box(DW+0.28,0.14,0.16,'#e8e2d6',0,DOOR[1]+0.07,0.06,dg);
 W.leaf=new T.Group();W.leaf.position.set(-DW/2,0,0.06);dg.add(W.leaf);
 const lf=add(rbox(DW-0.02,DH-0.02,0.08,0.02,'#8a5a32',{roughness:.6}),W.leaf,DW/2,dyc,0);
 [[0.6,0.55],[-0.35,0.55]].forEach(([y,hh])=>box(DW-0.4,hh*1.6,0.02,'#7a4e2a',DW/2,dyc+y*1.6-0.3,0.05,W.leaf,{roughness:.6}));
 const knob=sph(0.06,'#c9a24a',DW-0.18,dyc-0.2,0.1,W.leaf,{metalness:.8,roughness:.3});void lf;void knob;
 // janela: batente, vidro, lado de fora, sol
 const wg=W.win=new T.Group();wg.position.set(WIN[0],WIN[1],WZ);scene.add(wg);
 plane(WWD,WHT,outTex,wg,0,0,0.012,true).material.transparent=false;
 [[0,WHT/2+0.06,WWD+0.24,0.12],[0,-WHT/2-0.06,WWD+0.34,0.14],[0,0,WWD,0.06]].forEach(([x,y,w,h])=>box(w,h,0.18,'#eef0f2',x,y,0.08,wg));
 [[-WWD/2-0.06],[WWD/2+0.06],[0]].forEach(([x])=>box(x?0.12:0.06,WHT+0.2,0.18,'#eef0f2',x,0,0.08,wg));
 box(WWD,WHT,0.01,new T.MeshStandardMaterial({color:'#bfe3ff',transparent:true,opacity:.18,roughness:.05,metalness:.3}),0,0,0.1,wg,{},false);
 W.sun=new T.Mesh(new T.CircleGeometry(0.26,32),new T.MeshBasicMaterial({color:'#fff1a8'}));W.sun.position.set(0.3,0.55,0.02);wg.add(W.sun);
 W.sunGlow=new T.Mesh(new T.CircleGeometry(0.5,32),new T.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.45}));W.sunGlow.position.set(0.3,0.55,0.016);wg.add(W.sunGlow);
 // feixe de sol (volume) da janela até a bancada + luz quente
 const bm=new T.Mesh(new T.CylinderGeometry(0.75,1.5,1,24,1,true),new T.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 const a=new T.Vector3(WIN[0],WIN[1]+0.1,WZ+0.1),b=new T.Vector3(1.9,BENCH+0.02,2.6);const mid=a.clone().add(b).multiplyScalar(0.5);bm.position.copy(mid);bm.scale.y=a.distanceTo(b);bm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.clone().sub(b).normalize());scene.add(bm);W.beam=bm;
 W.sunPatch=new T.Mesh(new T.CircleGeometry(1.4,40),new T.MeshBasicMaterial({color:'#ffcf3a',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));W.sunPatch.rotation.x=-Math.PI/2;W.sunPatch.scale.set(1.2,0.8,1);W.sunPatch.position.set(1.9,BENCH+0.01,2.6);scene.add(W.sunPatch);
 W.sunL=new T.SpotLight('#ffc566',0,14,0.5,0.6);W.sunL.position.set(WIN[0]+0.3,WIN[1]+0.9,WZ+0.3);W.sunL.target.position.set(1.9,BENCH,2.6);scene.add(W.sunL);scene.add(W.sunL.target);

 // ---------- unidade interna (split) ----------
 const U=W.U=new T.Group();U.position.set(...UP);scene.add(U);
 const white=M('#eef1f5',{roughness:.3});
 add(rbox(UW-0.1,UH-0.05,0.06,0.05,'#e3e7ee'),U,0,0,-0.44);
 add(rbox(UW-0.1,0.14,UD,0.06,white),U,0,UH/2-0.07,0);
 const grill=tex(T,1024,128,(g,w,h)=>{g.fillStyle='#e9edf2';g.fillRect(0,0,w,h);g.fillStyle='#3a4250';for(let x=14;x<w-14;x+=12)g.fillRect(x,18,6,h-36)});
 const gp=new T.Mesh(new T.PlaneGeometry(UW-0.5,0.6),new T.MeshStandardMaterial({map:grill,roughness:.5}));gp.rotation.x=-Math.PI/2;gp.position.set(0,UH/2+0.002,-0.05);U.add(gp);
 add(rbox(UW-0.1,0.2,0.7,0.07,white),U,0,-UH/2+0.1,-0.14);
 [-1,1].forEach(s=>{const cap=rbox(UD,UH,0.16,0.26,white);cap.rotation.y=Math.PI/2;add(cap,U,s*(UW/2-0.08),0,0)});
 box(UW-0.5,0.16,0.3,'#1a1f29',0,-UH/2+0.26,0.28,U,{roughness:.8},false);
 W.louver=new T.Group();W.louver.position.set(0,-UH/2+0.2,0.44);U.add(W.louver);add(rbox(UW-0.5,0.05,0.3,0.02,white),W.louver,0,0,-0.05);W.louver.rotation.x=0.55;
 // serpentina atrás do filtro
 const finTex=tex(T,1024,256,(g,w,h)=>{g.fillStyle='#aeb8c3';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=4){g.fillStyle=x%8?'#c9d2db':'#8f9aa6';g.fillRect(x,0,2,h)}for(let r=0;r<4;r++)for(let x=20;x<w;x+=56){g.fillStyle='#b86a3a';g.beginPath();g.arc(x+(r%2)*28,30+r*62,9,0,7);g.fill()}});
 add(new T.Mesh(new T.PlaneGeometry(UW-0.5,0.9),new T.MeshStandardMaterial({map:finTex,roughness:.4,metalness:.4})),U,0,0.06,-0.18);
 // filtros (malha + sujeira)
 const meshTex=tex(T,512,256,(g,w,h)=>{g.fillStyle='#dfe8f0';g.fillRect(0,0,w,h);g.strokeStyle='#9fb0c2';g.lineWidth=1;for(let x=0;x<w;x+=6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.fillStyle='#7f93a8';for(let x=0;x<w;x+=128)g.fillRect(x,0,6,h);g.fillRect(0,h/2-3,w,6)});
 const dirtTex=tex(T,512,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<300;i++){const x=rnd()*w,y=rnd()*h,r=6+rnd()*26;const gr=g.createRadialGradient(x,y,0,x,y,r);const a=0.4+rnd()*0.45;gr.addColorStop(0,`rgba(${70+rnd()*30},${55+rnd()*20},40,${a})`);gr.addColorStop(1,'rgba(70,55,40,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<1200;i++){g.fillStyle=`rgba(90,80,70,${rnd()*0.55})`;g.fillRect(rnd()*w,rnd()*h,2,2)}});
 function filter(){const g=new T.Group();add(rbox(1.86,0.9,0.05,0.03,'#c9d3de',{roughness:.5}),g);
  add(new T.Mesh(new T.PlaneGeometry(1.76,0.8),new T.MeshStandardMaterial({map:meshTex,roughness:.6})),g,0,0,0.03);
  add(new T.Mesh(new T.PlaneGeometry(1.76,0.8),new T.MeshStandardMaterial({map:dirtTex,transparent:true,roughness:.9,depthWrite:false})),g,0,0,0.035);
  add(rbox(0.18,0.08,0.06,0.03,'#c9d3de'),g,0,0.41,0.04);return g}
 W.fL=filter();U.add(W.fL);W.fL.position.set(-0.96,0.06,0.2);W.fR=filter();U.add(W.fR);W.fR.position.set(0.96,0.06,0.2);
 // painel frontal articulado + display 16 °C
 W.hinge=new T.Group();W.hinge.position.set(0,UH/2-0.12,0.5);U.add(W.hinge);
 add(rbox(UW-0.3,1.0,0.07,0.06,M('#f6f7f9',{roughness:.22})),W.hinge,0,-0.5,0);
 box(UW-0.6,0.012,0.01,'#dde2ea',0,-0.12,0.045,W.hinge,{},false);
 add(rbox(0.72,0.3,0.02,0.05,'#10151f',{roughness:.2}),W.hinge,1.32,-0.72,0.04);
 const dispT=tex(T,256,128,(g,w,h)=>{g.fillStyle='#0d1219';g.fillRect(0,0,w,h);g.fillStyle='#4fc3ff';g.shadowColor='#4fc3ff';g.shadowBlur=12;g.font='900 86px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('16°C',w/2,h/2+4)});
 W.disp=new T.Mesh(new T.PlaneGeometry(0.62,0.26),new T.MeshBasicMaterial({map:dispT}));W.disp.position.set(1.32,-0.72,0.072);W.hinge.add(W.disp);
 // fluxo de ar da saída (quente = laranja, frio = azul)
 W.air=[...Array(12)].map(()=>{const m=new T.Mesh(new T.ConeGeometry(0.07,0.24,10),new T.MeshBasicMaterial({color:'#ff6a2a',transparent:true,opacity:0,depthWrite:false}));scene.add(m);return m});
 W.wave=[...Array(5)].map(()=>{const cv=new T.CatmullRomCurve3([...Array(9)].map((_,k)=>new T.Vector3(Math.sin(k*1.3)*0.06,-k*0.11,k*0.06)));const m=new T.Mesh(new T.TubeGeometry(cv,30,0.016,6,false),new T.MeshBasicMaterial({color:'#ff7a3a',transparent:true,opacity:0,depthWrite:false}));scene.add(m);return m});

 // ---------- controle remoto (ícones de modo) em suporte na bancada ----------
 const R=W.rc=new T.Group();R.position.set(RC[0],RC[1]+0.95,RC[2]);R.rotation.set(-0.38,0.22,0);scene.add(R);
 add(rbox(0.68,1.9,0.14,0.14,'#e9ecf1',{roughness:.35}),R);
 add(rbox(0.56,0.62,0.02,0.05,'#2a2f3b',{roughness:.3}),R,0,0.52,0.075);
 W.lcd={};['fan','dry','cool'].forEach(md=>{W.lcd[md]=tex(T,512,512,(g0,w0,h0)=>{g0.scale(512/384,512/420);const g=g0,w=384,h=420;((g,w,h)=>{g.fillStyle='#b9c9a8';g.fillRect(0,0,w,h);g.fillStyle='#1b2418';g.font='900 150px Arial';g.textAlign='center';g.textBaseline='alphabetic';g.fillText('16',w/2-24,150);g.font='900 60px Arial';g.fillText('°C',w/2+120,98);
  const ic=[['cool',iSnow,'REFRIG.'],['dry',iDrop,'SECO'],['fan',iFan,'VENTILAR']];
  ic.forEach(([k,fn,lb],i)=>{const x=64+i*128,y=262;if(k===md){g.fillStyle='#1b2418';g.fillRect(x-60,y-58,120,160)}const col=k===md?'#b9c9a8':'rgba(27,36,24,.55)';fn(g,x,y,40,col);g.fillStyle=col;g.font='900 25px Arial';g.fillText(lb,x,y+84)})})(g0,384,420)})});
 W.lcdM=new T.MeshBasicMaterial({map:W.lcd.fan});add(new T.Mesh(new T.PlaneGeometry(0.5,0.55),W.lcdM),R,0,0.52,0.106);
 const btT=tex(T,256,128,(g,w,h)=>{g.fillStyle='#d3d8e0';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 52px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('MODO',w/2,h/2+2)});
 const pw=cyl(0.08,0.04,'#e03c3c',0.17,0.05,0.08,R,20,{roughness:.35});pw.rotation.x=Math.PI/2;
 W.modeBtn=add(rbox(0.3,0.15,0.05,0.05,'#d3d8e0'),R,-0.12,0.05,0.08);plane(0.26,0.12,btT,W.modeBtn,0,0,0.03,true);
 [[-0.15,-0.25,'+'],[0.15,-0.25,'−'],[-0.15,-0.5,''],[0.15,-0.5,''],[-0.15,-0.72,''],[0.15,-0.72,'']].forEach(([x,y,s])=>{const b=add(rbox(0.2,0.14,0.05,0.05,'#c7ccd5'),R,x,y,0.08);if(s){const tt=tex(T,64,64,(g,w,h)=>{g.fillStyle='#c7ccd5';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 54px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h/2+3)});plane(0.12,0.12,tt,b,0,0,0.03,true)}});
 box(0.08,0.03,0.02,'#20242c',0,0.9,0.07,R,{},false);
 const st=new T.Group();st.position.set(RC[0],RC[1],RC[2]);st.rotation.y=0.22;scene.add(st);add(rbox(0.8,0.1,0.7,0.04,'#2a2f3b'),st,0,0.05,0);add(rbox(0.8,0.5,0.08,0.03,'#2a2f3b'),st,0,0.3,-0.3).rotation.x=-0.38;

 // ---------- unidade externa (condensadora) + caixas na frente ----------
 const O=W.O=new T.Group();O.position.set(OU[0],OU[1]+0.28+0.68,OU[2]);scene.add(O);
 [-0.7,0.7].forEach(x=>box(0.18,0.28,0.85,'#2a2d33',x,-0.82,0,O,{roughness:.9}));
 add(rbox(2.0,1.36,0.8,0.06,'#e2e5e9',{roughness:.4}),O,0,0,0);
 const ring=new T.Mesh(new T.CylinderGeometry(0.5,0.5,0.04,40),M('#1b2028',{roughness:.7}));ring.rotation.x=Math.PI/2;add(ring,O,-0.3,0,0.4);
 for(let i=1;i<=5;i++){const tr=new T.Mesh(new T.TorusGeometry(i*0.095,0.008,6,48),M('#9aa3ae',{metalness:.6}));add(tr,O,-0.3,0,0.44)}
 box(0.98,0.012,0.01,'#9aa3ae',-0.3,0,0.445,O);box(0.012,0.98,0.01,'#9aa3ae',-0.3,0,0.445,O);
 W.ofan=new T.Group();W.ofan.position.set(-0.3,0,0.36);O.add(W.ofan);for(let i=0;i<3;i++){const b=new T.Mesh(new T.CircleGeometry(0.4,16,0,0.8),M('#3b4350',{side:T.DoubleSide}));b.rotation.z=i*2.094;W.ofan.add(b)}cyl(0.08,0.06,'#20242c',0,0,0.01,W.ofan).rotation.x=Math.PI/2;
 const louv=tex(T,128,256,(g,w,h)=>{g.fillStyle='#d6dade';g.fillRect(0,0,w,h);g.fillStyle='#8f98a3';for(let y=8;y<h;y+=14)g.fillRect(8,y,w-16,5)});
 add(new T.Mesh(new T.PlaneGeometry(0.62,1.1),new T.MeshStandardMaterial({map:louv,roughness:.6})),O,0.6,0,0.405);
 [[0.82,-0.25],[0.82,-0.45]].forEach(([x,y])=>{const v=cyl(0.05,0.18,'#c9a24a',x+0.18,y,0.2,O,14,{metalness:.8,roughness:.3});v.rotation.z=Math.PI/2});
 W.fanRing=new T.Mesh(new T.TorusGeometry(0.56,0.03,8,48),new T.MeshBasicMaterial({color:'#2fe07a',transparent:true,opacity:0,depthWrite:false}));W.fanRing.position.set(-0.3,0,0.47);O.add(W.fanRing);
 // caixas de papelão (obstáculo)
 const cbT=tex(T,256,256,(g,w,h)=>{g.fillStyle='#b8874f';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`rgba(90,60,30,${0.05+rnd()*0.1})`;g.fillRect(0,rnd()*h,w,1+rnd()*2)}g.fillStyle='#d9c08a';g.fillRect(w/2-18,0,36,h);g.strokeStyle='#6b4a26';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);
  g.strokeStyle='#3a2a16';g.lineWidth=5;g.beginPath();g.moveTo(40,200);g.lineTo(40,170);g.moveTo(30,180);g.lineTo(40,168);g.lineTo(50,180);g.stroke()});
 const cbM=new T.MeshStandardMaterial({map:cbT,roughness:.85});
 W.cbox=new T.Group();scene.add(W.cbox);
 [[0,0.45,0,1.3,0.9,0.75,0],[0.08,1.2,0.02,1.0,0.62,0.6,0.12]].forEach(([x,y,z,w,h,d,r])=>{const m=add(rbox(w,h,d,0.03,cbM),W.cbox,x,y,z);m.rotation.y=r});
 W.cboxHome=new T.Vector3(OU[0]-0.25,BENCH,OU[2]+1.05);
 // ar da unidade externa
 W.oair=[...Array(8)].map(()=>{const m=new T.Mesh(new T.ConeGeometry(0.075,0.24,10),new T.MeshBasicMaterial({color:'#ff8a3a',transparent:true,opacity:0,depthWrite:false}));scene.add(m);return m});
 // ar quente entrando pela porta
 W.dair=[...Array(10)].map(()=>{const m=new T.Mesh(new T.ConeGeometry(0.08,0.26,10),new T.MeshBasicMaterial({color:'#ff6a2a',transparent:true,opacity:0,depthWrite:false}));scene.add(m);return m});

 // ---------- manifold (alerta: sem mexer) ----------
 const mf=new T.Group();mf.position.set(-0.15,BENCH+0.95,2.35);scene.add(mf);W.mf=mf;
 add(rbox(1.15,0.24,0.24,0.05,'#2a2f3b'),mf,0,-0.28,0);
 const gauge=(x,col)=>{const g=new T.Group();g.position.set(x,0.12,0.02);mf.add(g);const b=new T.Mesh(new T.CylinderGeometry(0.3,0.3,0.12,36),M(col,{roughness:.4}));b.rotation.x=Math.PI/2;g.add(b);
  const ft=tex(T,256,256,(q,w,h)=>{q.fillStyle='#f6f7f9';q.beginPath();q.arc(128,128,124,0,7);q.fill();q.strokeStyle='#10151f';q.lineWidth=4;for(let i=0;i<=20;i++){const a=Math.PI*0.75+i*(Math.PI*1.5/20);q.beginPath();q.moveTo(128+Math.cos(a)*100,128+Math.sin(a)*100);q.lineTo(128+Math.cos(a)*(i%5?88:76),128+Math.sin(a)*(i%5?88:76));q.stroke()}});
  const fm=new T.Mesh(new T.CircleGeometry(0.25,36),new T.MeshBasicMaterial({map:ft}));fm.position.z=0.065;g.add(fm);
  const nd=new T.Group();nd.position.z=0.075;g.add(nd);box(0.02,0.2,0.01,'#e03c3c',0,0.08,0,nd,{},false);g.userData.nd=nd;return g};
 W.g1=gauge(-0.34,'#2f7bff');W.g2=gauge(0.34,'#e03c3c');
 [['#2f7bff',-0.4],['#ffc400',0],['#e03c3c',0.4]].forEach(([col,x])=>{const cv=new T.CatmullRomCurve3([new T.Vector3(x,-0.4,0),new T.Vector3(x*1.3,-0.75,0.15),new T.Vector3(x*1.6,-0.93,0.45)]);const m=new T.Mesh(new T.TubeGeometry(cv,20,0.03,8),M(col,{roughness:.5}));m.castShadow=true;mf.add(m)});
 mf.visible=false;

 // ---------- mão com luva (figura simples, sem rosto), palma para cima sob a saída de ar ----------
 function hand(AP){const g=new T.Group();
  const GL='#d4a85a',GD='#a87a36',CF='#7a5328',SL='#1f3a5f';
  g.add(rbox(0.84,0.92,0.3,0.14,GL,{roughness:.75}));
  box(0.6,0.02,0.02,GD,0,0.2,-0.155,g,{roughness:.8},false);box(0.02,0.5,0.02,GD,0.05,-0.05,-0.155,g,{roughness:.8},false);
  const fing=(x,len,curl)=>{const f=new T.Group();f.position.set(x,0.42,0);g.add(f);f.rotation.x=curl;cyl(0.088,len*0.55,GL,0,len*0.275,0,f,14,{roughness:.75});const k=new T.Group();k.position.y=len*0.55;f.add(k);k.rotation.x=curl*0.9;cyl(0.082,len*0.45,GL,0,len*0.225,0,k,14,{roughness:.75});sph(0.082,GL,0,len*0.45,0,k,{roughness:.75});sph(0.09,GL,0,0,0,k,{roughness:.75});return f};
  [[-0.3,0.72],[-0.1,0.8],[0.1,0.76],[0.3,0.62]].forEach(([x,l],i)=>fing(x,l,0.1+0.03*i));
  const tb=new T.Group();tb.position.set(0.4,-0.12,-0.02);tb.rotation.z=-0.75;tb.rotation.x=-0.15;g.add(tb);cyl(0.095,0.42,GL,0,0.21,0,tb,14,{roughness:.75});sph(0.095,GL,0,0.42,0,tb,{roughness:.75});
  cyl(0.46,0.5,CF,0,-0.7,0.05,g,24,{roughness:.8},0.44);
  const cr=new T.Mesh(new T.TorusGeometry(0.46,0.03,8,28),M(GD));cr.rotation.x=Math.PI/2;cr.position.set(0,-0.46,0.05);g.add(cr);
  const arm=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(AP.map(q=>new T.Vector3(...q))),40,0.4,16,false),M(SL,{roughness:.8}));arm.castShadow=true;g.add(arm);
  return g}
 const H=W.hand=new T.Group();scene.add(H);const hi=hand([[0,-0.85,0.08],[0,-1.6,0.45],[-0.1,-2.6,1.3],[-0.25,-3.8,2.2],[-0.4,-5.2,3.0]]);
 hi.rotation.y=Math.PI;H.add(hi);H.rotation.set(-Math.PI/2+0.55,-0.35,0);H.scale.setScalar(0.5);

 // ---------- textos de tela ----------
 const stg=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:30px;width:1020px;top:236px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.02;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:4px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal;vertical-align:middle}#bn .y{color:#ffc400}#bn .r{color:#ff6a3d}
#cd{position:absolute;left:70px;top:520px;width:200px;height:200px;border-radius:50%;z-index:7;background:#ff2d2d;color:#fff;font-weight:900;font-size:150px;line-height:178px;text-align:center;border:11px solid #0b0f1a;box-shadow:0 10px 0 rgba(0,0,0,.45);opacity:0}
#rv{position:absolute;left:90px;width:900px;top:370px;z-index:8;text-align:center;font-weight:900;opacity:0}#rv .a{display:inline-block;background:#0b0f1a;color:#ffc400;border:6px solid #ffc400;border-radius:24px;padding:6px 26px;font-size:46px}#rv .b{margin-top:14px;font-size:96px;color:#fff;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1}
#ck{position:absolute;left:110px;width:860px;top:470px;z-index:8;background:rgba(11,15,26,.93);border:8px solid #ffc400;border-radius:44px;padding:36px 54px 40px;opacity:0;box-shadow:0 20px 50px rgba(0,0,0,.6)}#ck h1{color:#ffc400;font-size:84px;font-weight:900;text-align:center;letter-spacing:3px;margin-bottom:22px}#ck .row{display:flex;align-items:center;gap:30px;margin:20px 0;color:#fff;font-weight:900;font-size:64px;line-height:1.05}#ck .bx{flex:0 0 92px;height:92px;border-radius:18px;background:#1fa85a;color:#fff;font-size:70px;text-align:center;line-height:92px}`;document.head.appendChild(css);
 W.bn=document.createElement('div');W.bn.id='bn';stg.appendChild(W.bn);W.bnKey='';
 W.cd=document.createElement('div');W.cd.id='cd';stg.appendChild(W.cd);W.cdKey='';
 W.rv=document.createElement('div');W.rv.id='rv';W.rv.innerHTML='<div class="a">RESPOSTA DO COMEÇO</div><div class="b">ERA O <span style="color:#ffc400">MODO</span>!</div>';stg.appendChild(W.rv);
 W.ck=document.createElement('div');W.ck.id='ck';W.ck.innerHTML='<h1>CHECKLIST</h1>'+['MODO','FILTRO','UNIDADE DE FORA','AMBIENTE'].map(x=>`<div class="row"><div class="bx">✓</div><div>${x}</div></div>`).join('');stg.appendChild(W.ck);
}
// ---------- câmera: [início, [posição, alvo], deriva] (troca de plano a cada 2-3 s) ----------
const V=(x,y,z)=>[x,y,z];
const HOOK=[V(2.6,-0.1,6.4),V(0.55,-0.15,0.4)];
function shots(c){const {N,E,TL}=c,tEnd=N[7];const u=(x,y,z)=>[UP[0]+x,UP[1]+y,UP[2]+z];
 const RCc=[V(RC[0]+0.55,RC[1]+1.55,RC[2]+2.4),V(RC[0],RC[1]+1.12,RC[2])];
 const RCw=[V(RC[0]+1.6,RC[1]+2.2,RC[2]+4.6),V(RC[0]+0.3,RC[1]+1.1,RC[2])];
 const OUc=[V(OU[0]-0.9,OU[1]+1.9,OU[2]+5.4),V(OU[0]-0.1,OU[1]+0.9,OU[2]+0.6)];
 const ROOM=[V(-0.3,0.0,23.5),V(-0.3,-0.4,0.2)];
 const ck0=TL.ST[5]+TL.DU[5];
 return [
  [0,              HOOK,0.12],                                            // split + mão + ar quente
  [E.quente-0.1,   [u(1.8,-0.3,3.6),u(1.32,-0.25,0.5)],0.1],             // display 16 °C
  [E.qual-0.1,     [V(0.4,-0.5,10.5),V(0.1,-0.7,0.3)],0.08],             // geral: 4 erros
  [N[1]+0.02,      RCw,0.1],                                             // 1/4 modo: controle
  [E.ventilar-0.3, RCc,0.12],                                            // close: ícones
  [E.refrigera-0.3,[u(1.4,-0.6,5.0),u(0.4,-0.9,0.4)],0.1],              // não refrigera: ar quente
  [N[2]+0.02,      [u(-0.4,0.2,6.4),u(-0.4,0.0,0.2)],0.1],               // 2/4 filtro: painel abre
  [E.sujo-0.2,     [u(-1.2,0.0,3.6),u(-1.0,-0.2,0.6)],0.12],             // filtro sujo
  [E.atrapalha+0.4,[u(0.8,-0.9,5.2),u(0.3,-0.9,0.6)],0.1],               // ar fraco
  [E.perde-0.2,    [u(-0.2,0.5,7.8),u(-0.2,-0.3,0.3)],0.08],             // perde rendimento
  [N[3]+0.02,      [V(OU[0]+1.6,OU[1]+2.4,OU[2]+7.2),V(OU[0]-0.1,OU[1]+0.9,OU[2]+0.6)],0.1], // 3/4 unidade externa
  [E.ventilador-0.25,[V(OU[0]-1.3,OU[1]+3.2,OU[2]+2.6),V(OU[0]-0.3,OU[1]+0.95,OU[2]+0.4)],0.1], // ventilador
  [E.livre-0.6,    OUc,0.1],                                             // caixa sai, ar livre
  [E.obstaculo-0.1,[V(OU[0]+0.6,OU[1]+1.4,OU[2]+4.6),V(OU[0]-0.1,OU[1]+0.8,OU[2]+1.0)],0.1], // sem obstáculo
  [N[4]-0.05,      RCc,0.1],                                             // REVELAÇÃO: era o modo
  [E.ambiente-0.05,ROOM,0.06],                                           // 4/4 ambiente: sala
  [E.porta-0.15,   [V(DOOR[0]+1.4,0.0,4.4),V(DOOR[0]+0.1,-0.6,0)],0.1],  // porta aberta
  [E.sol-0.1,      [V(WIN[0]-1.8,0.4,5.4),V(2.6,-0.7,0.4)],0.1],         // sol batendo
  [E.conta-0.6,    ROOM,0.07],                                           // dá conta de menos
  [N[5]+0.02,      [V(0.6,-0.6,8.6),V(0.3,-0.9,0.5)],0.08],               // alerta: continua quente
  [E.gas-0.35,     [V(-0.15,-0.9,5.0),V(-0.15,-2.0,2.35)],0.1],          // manifold
  [E.tecnico-0.4,  [V(0.3,-0.4,7.4),V(-0.1,-1.4,1.6)],0.06],             // é com técnico
  [ck0,            [V(0,-0.2,13.2),V(0,-0.6,0.3)],0],                     // CHECKLIST parado (4 s)
  [N[6]+0.02,      [V(1.8,-0.3,6.6),V(0.4,-0.4,0.4)],0.1],               // o segredo
  [E.simples-0.2,  [u(1.6,-0.4,3.8),u(0.5,-1.0,0.6)],0.1],               // ar gelado na mão
  [E.confira-0.2,  [V(0.2,-0.3,11.5),V(0.0,-0.6,0.4)],0.06],             // geral
  [tEnd,           [V(0.6,-0.3,10.0),V(0.2,-0.5,0.4)],0.05],             // chamada
  [1e9,            HOOK,0]]}
function camAt(c,t){const S=shots(c);let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const q=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(q);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.6*(q-0.5):0)),l}};
 const cur=at(i,t);if(i===0)return cur;const prev=at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/0.4));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
// loop: nos últimos 2,6 s a câmera volta à pose do quadro 0
function camPose(c){const t=c.tn,tF=c.N[c.N.length-1],L0=tF-2.6,L1=tF-0.4;
 if(t<L0)return camAt(c,t);const a=camAt(c,L0),b=camAt(c,0),k=ease3(clamp01((t-L0)/(L1-L0)));
 return {p:a.p.map((v,j)=>lerp(v,b.p[j],k)),l:a.l.map((v,j)=>lerp(v,b.l[j],k))}}
function render(c){
 const {THREE,N,E,TL,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[7],tF=N[N.length-1];
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 const ck0=TL.ST[5]+TL.DU[5]+0.08,ck1=N[6]-0.04;           // checklist parado (sem fala)
 const tCool=N[4]+0.55,tReset=tEnd+0.35;                   // controle vai para REFRIGERAR na revelação; volta a VENTILAR na chamada
 const cool=t>=tCool&&t<tReset;
 const hotAgain=t>=E.continua-0.1&&t<ck0;                  // "continua quente" (hipótese do alerta)
 const hot=!cool||hotAgain;
 // ---------- controle remoto ----------
 W.lcdM.map=cool?W.lcd.cool:(t>=E.seco-0.05&&t<E.refrigera-0.1?W.lcd.dry:W.lcd.fan);
 const press=(t0)=>clamp01(1-Math.abs(t-t0)/0.14);const pk=Math.max(press(E.seco-0.08),press(E.refrigera-0.13),press(tCool-0.05));W.modeBtn.position.z=0.08-0.03*pk;
 // ---------- split: painel abre no passo 2, filtro sai ----------
 const open=seg(t,N[2]+0.2,E.filtro+0.3)*(1-seg(t,N[3]-0.1,N[3]+0.45));W.hinge.rotation.x=-1.35*open;
 const fo=seg(t,E.filtro+0.2,E.sujo)*(1-seg(t,N[3]-0.3,N[3]+0.2));W.fL.position.set(-0.96,0.06-0.2*fo,0.2+0.85*fo);W.fL.rotation.x=-0.25*fo;
 const weak=(t>=E.atrapalha-0.1&&t<N[3])?1:0;
 // ---------- ar saindo do split ----------
 const airCol=hot?'#ff6a2a':'#9fdcff';
 W.air.forEach((m,i)=>{const k=frac(t*(weak?0.45:0.85)+i/W.air.length);const x=UP[0]-1.7+(i%6)*0.68,y=UP[1]-0.72-k*1.15,z=UP[2]+0.55+k*1.0;
  m.position.set(x+(hot?Math.sin(t*6+i)*0.04:0),y,z);m.rotation.set(Math.PI*0.72,0,0);m.material.color.set(airCol);m.material.opacity=(weak?0.3:0.75)*Math.sin(Math.PI*k);m.scale.setScalar(weak?0.6:1)});
 W.wave.forEach((m,i)=>{const k=frac(t*0.7+i/W.wave.length);m.position.set(HAND[0]-0.5+i*0.25,HAND[1]+0.95-0.3*k,HAND[2]-0.2+0.15*k);m.material.color.set(hot?'#ff7a3a':'#9fdcff');m.material.opacity=handOn(c,t)?0.8*Math.sin(Math.PI*k):0});
 // ---------- mão ----------
 const hv=handOn(c,t);W.hand.visible=hv;
 const hin=t<N[1]?1:(t>=E.simples-0.6&&t<E.confira+0.2)?seg(t,E.simples-0.6,E.simples-0.1)*(1-seg(t,E.confira-0.3,E.confira+0.2)):(t>=tF-2.6)?seg(t,tF-2.6,tF-0.6):0;
 W.hand.position.set(HAND[0]+0.0*(1-hin),HAND[1]-1.4*(1-hin),HAND[2]+1.6*(1-hin));
 W.hand.rotation.z=hot?0.05*Math.sin(t*5):0;
 // ---------- unidade externa ----------
 W.ofan.rotation.z=-t*11;
 const cbOut=seg(t,E.livre-0.35,E.livre+0.35)*(1-seg(t,tEnd+0.3,tEnd+1.0));
 W.cbox.position.set(W.cboxHome.x+2.6*cbOut,BENCH,W.cboxHome.z+0.6*cbOut);W.cbox.rotation.y=-0.4*cbOut;
 const blocked=cbOut<0.5;
 W.oair.forEach((m,i)=>{const k=frac(t*1.1+i/W.oair.length);const a=i*2.4;const r=0.25;const bx=OU[0]-0.3+Math.cos(a)*r,by=OU[1]+0.96+Math.sin(a)*r;
  let z=OU[2]+0.5+k*(blocked?1.1:3.0),y=by,x=bx;if(blocked&&k>0.55){const q=(k-0.55)/0.45;z=OU[2]+0.5+0.6*1.1-q*0.5;y=by+q*0.9;x=bx+(i%2?1:-1)*q*0.5}
  m.position.set(x,y,z);m.rotation.set(blocked&&k>0.55?-0.3:Math.PI/2,0,0);m.material.color.set(blocked?'#ff3b3b':'#ff9a3a');
  const on=t>=N[3]&&t<N[4];m.material.opacity=on?0.85*Math.sin(Math.PI*k):0});
 W.fanRing.material.opacity=(t>=E.girar-0.2&&t<E.livre-0.4)?0.6+0.4*Math.sin(t*10):0;
 // ---------- porta e sol ----------
 const dOpen=seg(t,E.porta-0.2,E.porta+0.4)*(1-seg(t,N[6]+0.1,N[6]+0.8));W.leaf.rotation.y=1.25*dOpen;
 W.dair.forEach((m,i)=>{const k=frac(t*0.8+i/W.dair.length);const y=-1.6+(i%5)*0.55;m.position.set(DOOR[0]+0.3*k,y+0.15*Math.sin(k*6+i),WZ+0.2+k*3.0);m.rotation.set(Math.PI/2,0,0);m.material.opacity=(dOpen>0.6&&t<N[5])?0.85*Math.sin(Math.PI*k):0});
 const sunK=seg(t,E.sol-0.2,E.sol+0.3)*(1-seg(t,N[5],N[5]+0.5));
 W.beam.material.opacity=0.16*sunK;W.sunPatch.material.opacity=0.35*sunK;W.sunL.intensity=2.2*sunK;W.sunGlow.material.opacity=0.3+0.4*sunK;W.sunGlow.scale.setScalar(1+0.25*sunK+0.05*Math.sin(t*4));
 // ---------- manifold ----------
 const mfk=eob((t-E.gas+0.3)/0.45);W.mf.visible=t>=E.gas-0.3&&t<N[6];W.mf.scale.setScalar(Math.max(0.01,Math.min(1.1,mfk)));
 W.g1.userData.nd.rotation.z=0.9;W.g2.userData.nd.rotation.z=-0.4;
 // ---------- rótulos 3D ----------
 const Lb=(id,txt,pos,bg,fg,a,t0)=>c.label(id,txt,pos,{bg,fg,a,s:eob((t-t0)/0.3)});
 const win=(t0,t1)=>(t>=t0&&t<t1)?seg(t,t0,t0+0.2)*(1-seg(t,t1-0.15,t1)):0;
 const P=(x,y,z)=>new T.Vector3(x,y,z),rcIcon=i=>P(RC[0]-0.17+i*0.17,RC[1]+1.32,RC[2]+0.2);
 Lb('aq','AR QUENTE',P(HAND[0]+0.3,HAND[1]-0.5,HAND[2]+0.4),'#ff5a2a','#fff',win(E.quente-0.05,E.qual-0.1),E.quente-0.05);
 Lb('ven','VENTILAR ✗',P(RC[0],RC[1]+0.62,RC[2]+0.5),'#e03c3c','#fff',win(E.ventilar-0.05,E.seco-0.1),E.ventilar-0.05);
 Lb('sec','SECO ✗',P(RC[0],RC[1]+0.62,RC[2]+0.5),'#e03c3c','#fff',win(E.seco-0.05,E.refrigera-0.15),E.seco-0.05);
 Lb('nre','NÃO REFRIGERA',P(UP[0]+0.4,UP[1]-0.35,0.8),'#e03c3c','#fff',win(E.refrigera,N[2]),E.refrigera);
 Lb('fs','FILTRO SUJO',P(UP[0]-0.96,UP[1]+0.65,1.0),'#ffb400','#10151f',win(E.sujo-0.1,E.atrapalha+0.35),E.sujo-0.1);
 Lb('pa','POUCO AR',P(UP[0]+0.3,UP[1]-1.5,1.0),'#ffb400','#10151f',win(E.atrapalha+0.4,E.perde-0.2),E.atrapalha+0.4);
 Lb('pr','PERDE RENDIMENTO',P(UP[0]-0.2,UP[1]+0.75,0.3),'#e03c3c','#fff',win(E.perde-0.1,N[3]),E.perde-0.1);
 Lb('vt','VENTILADOR GIRANDO',P(OU[0]-0.3,OU[1]+1.95,OU[2]+0.6),'#1fa85a','#fff',win(E.girar-0.2,E.livre-0.6),E.girar-0.2);
 Lb('ob','OBSTÁCULO ✗',P(W.cbox.position.x,BENCH+1.75,W.cbox.position.z),'#e03c3c','#fff',win(N[3]+0.4,E.ventilador-0.25),N[3]+0.4);
 Lb('al','AR SAINDO LIVRE ✓',P(OU[0]-0.1,OU[1]+1.95,OU[2]+0.6),'#1fa85a','#fff',win(E.livre+0.2,N[4]-0.05),E.livre+0.2);
 Lb('rf','REFRIGERAR ✓',P(RC[0],RC[1]+0.62,RC[2]+0.5),'#1fa85a','#fff',win(tCool,E.ambiente-0.05),tCool);
 Lb('po','PORTA ABERTA',P(DOOR[0]+0.2,0.7,0.4),'#e03c3c','#fff',win(E.porta,E.sol-0.1),E.porta);
 Lb('so','SOL BATENDO',P(2.2,-1.6,1.8),'#ffb400','#10151f',win(E.sol,E.conta-0.6),E.sol);
 Lb('dc','DÁ CONTA DE MENOS',P(-0.1,UP[1]+1.3,0.3),'#e03c3c','#fff',win(E.conta-0.5,N[5]),E.conta-0.5);
 Lb('cq','CONTINUA QUENTE?',P(UP[0]+0.4,UP[1]-1.3,0.8),'#ff5a2a','#fff',win(E.continua-0.1,E.gas-0.35),E.continua-0.1);
 Lb('gs','FALTA DE GÁS?',P(-0.15,BENCH+1.75,2.35),'#e03c3c','#fff',win(E.gas-0.1,E.defeito-0.1),E.gas-0.1);
 Lb('df','DEFEITO?',P(-0.15,BENCH+1.75,2.35),'#e03c3c','#fff',win(E.defeito-0.1,E.tecnico-0.4),E.defeito-0.1);
 Lb('tc','É COM TÉCNICO',P(-0.15,BENCH+1.9,2.35),'#e03c3c','#fff',win(E.tecnico-0.3,ck0),E.tecnico-0.3);
 Lb('nm','NÃO MEXA',P(-0.15,BENCH+0.25,2.6),'#0b0f1a','#ffc400',win(E.gas+0.3,ck0),E.gas+0.3);
 Lb('ag','AR GELADO ✓',P(HAND[0]+0.3,HAND[1]-0.5,HAND[2]+0.4),'#2f7bff','#fff',win(E.simples-0.1,E.confira-0.2),E.simples-0.1);
 Lb('qs','QUASE SEMPRE É SIMPLES',P(0.4,0.75,0.4),'#1fa85a','#fff',win(N[6]+0.5,E.simples+0.4)*(t<E.simples-0.25?1:0),N[6]+0.5);
 Lb('cf','CONFIRA ANTES DE CHAMAR',P(UP[0],UP[1]+1.1,0.4),'#ffc400','#10151f',win(E.confira-0.1,tEnd),E.confira-0.1);
 // ---------- faixa do topo ----------
 let bn='',bc='#fff',bs=90;
 const cover='O AR LIGADO E<br>SAINDO <span class="r">QUENTE</span>';
 if(t<N[1]||t>=tF-0.75){bn=cover;bs=104}
 else if(t<N[2])bn='<span class="n">1/4</span>MODO';
 else if(t<N[3])bn='<span class="n">2/4</span>FILTRO';
 else if(t<N[4]-0.05){bn='<span class="n">3/4</span>UNIDADE<br>EXTERNA';bs=84}
 else if(t<N[5])bn='<span class="n">4/4</span>AMBIENTE';
 else if(t<ck0-0.05){bn='⚠ ALERTA';bc='#ff3b3b';bs=100}
 else if(t<N[6])bn='';
 else if(t<tEnd){bn='O SEGREDO';bc='#ffc400';bs=110}
 const kk=bn+bc+bs;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bc;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0),endIn=t>=tF-0.75;
 W.bn.style.opacity=bn?(endIn?seg(t,tF-0.75,tF-0.45):1):0;W.bn.style.transform=`scale(${(t<0.05||endIn)?1:0.8+0.2*eob(since/0.22)})`;
 // ---------- contagem 4, 3, 2, 1 (os quatro erros) ----------
 let cd='',ca=0,cs=1;const cdEnd=N[1]-0.2,stp=cdEnd/4;
 if(t<cdEnd){const k=Math.min(3,Math.floor(t/stp));cd=String(4-k);ca=1;cs=t<0.05?1:0.75+0.25*eob((t-k*stp)/0.2)}
 else if(t>=tF-0.5){cd='4';ca=seg(t,tF-0.5,tF-0.3)}
 if(cd!==W.cdKey){W.cdKey=cd;W.cd.textContent=cd}W.cd.style.opacity=ca;W.cd.style.transform=`scale(${cs})`;
 // ---------- revelação (26 s) e checklist (4 s parado) ----------
 const rvA=(t>=N[4]-0.05&&t<E.ambiente-0.05)?seg(t,N[4]-0.05,N[4]+0.15)*(1-seg(t,E.ambiente-0.2,E.ambiente-0.05)):0;
 W.rv.style.opacity=rvA;W.rv.style.transform=`scale(${0.8+0.2*eob((t-N[4]+0.05)/0.25)})`;
 const ckA=(t>=ck0&&t<ck1)?seg(t,ck0,ck0+0.15)*(1-seg(t,ck1-0.12,ck1)):0;W.ck.style.opacity=ckA;
 if(t>=ck0&&t<ck1)c.capHide=true;
 // ---------- efeitos ----------
 if(t<0.4)c.shake=0.2;
 if(t>=N[4]-0.05&&t<N[4]+0.3){c.doFlash(N[4]-0.05,0.3,0.35,'#ffc400');c.shake=0.5}
 if(t>=tCool&&t<tCool+0.3)c.doFlash(tCool,0.18,0.3,'#bfe9ff');
 if(t>=E.livre-0.1&&t<E.livre+0.2)c.doFlash(E.livre-0.1,0.12,0.25,'#ffffff');
 if(t>=N[5]&&t<N[5]+0.35)c.doFlash(N[5],0.25,0.35,'#ff3b3b');
 if(t>=N[6]&&t<N[6]+0.3)c.doFlash(N[6],0.2,0.3,'#ffc400');
 c.vig=(t>=ck0&&t<ck1)?0.7:(t>=N[5]&&t<ck0)?0.45:0.28;
}
function handOn(c,t){const {N,E}=c,tF=N[N.length-1];return t<N[1]||(t>=E.simples-0.6&&t<E.confira+0.2)||t>=tF-2.6}
return{init,render,keywords,brand:'full'}})();
