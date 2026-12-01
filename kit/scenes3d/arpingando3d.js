// Cena 3D "Seu ar-condicionado está pingando? É normal?" (Refrigeração, estilo QDC).
// Bancada realista: parede perfurada, bancada de madeira, unidade interna (split) na parede com painel que abre,
// filtros, serpentina (gelo), bandeja e mangueira do dreno, tomada e disjuntor, unidade externa pingando (normal),
// bacia para lavar o filtro, nível de bolha e manifold (alerta do gás). Sem marcas de fabricantes.
// Falas (spec ar-pingando3d.json): 0 gancho, 1 fora/dentro, 2 passo 1, 3 passo 2, 4 passo 3, 5 passo 4, 6 alerta, 7 segredo, 8 chamada.
window.SCENE=(function(){
let W={};
const keywords=['pingando','normal','dentro','desligue','tomada','disjuntor','filtro','sujo','gelo','pinga','dreno','dobrada','entupida','nivelado','descida','alerta','gás','técnico','segredo','refrigeração'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t,frac=x=>x-Math.floor(x);
const BENCH=-3.025;                       // topo da bancada
const UP=[-0.6,1.0,-0.07];                // centro da unidade interna
const UW=4.6,UH=1.44,UD=1.0;
const WATER='#7cc8ff';
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',16,32);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:1,far:20});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,18);fill.position.set(-4,1,5);scene.add(fill);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 function rbox(w,h,d,r,col,o={}){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:Math.max(0.005,d-0.03),bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:8});g.translate(0,0,-d/2+0.015);const m=new T.Mesh(g,col.isMaterial?col:M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 const add=(m,p,x=0,y=0,z=0)=>{m.position.set(x,y,z);p.add(m);return m};
 W.M=M;

 // ---------- bancada (parede perfurada + bancada de madeira + ferramentas) ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.strokeStyle='rgba(120,150,200,.12)';g.beginPath();g.arc(x-1,y-1,5,3.6,5.6);g.stroke()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(6,5);
 const wall=new T.Mesh(new T.PlaneGeometry(20,13),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.5,-0.62);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+Math.random()*40},${40+Math.random()*25},20,${0.12+Math.random()*0.15})`;g.fillRect(0,Math.random()*h,w,1+Math.random()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(14,0.25,4.6),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,-3.15,1.6);bench.receiveShadow=true;scene.add(bench);
 box(14,1.4,0.3,'#2a2f3b',0,-3.95,3.8);
 box(8,0.1,0.5,'#8a5a2f',-0.6,3.2,-0.35);cyl(0.22,0.5,'#2a2f3b',2.2,3.55,-0.3,scene,20);
 // ferramentas
 const tool=new T.Group();tool.position.set(2.7,-2.98,2.7);tool.rotation.y=0.5;scene.add(tool);cyl(0.07,0.7,'#ff8a3d',0,0.07,0,tool).rotation.z=Math.PI/2;cyl(0.02,0.7,'#c9d4f0',0.55,0.07,0,tool).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(3.3,-2.97,1.5);pl.rotation.y=-0.4;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl);
 const tst=new T.Group();tst.position.set(-1.0,-2.99,3.2);tst.rotation.y=1.1;scene.add(tst);cyl(0.05,0.8,'#ffc400',0,0.05,0,tst).rotation.z=Math.PI/2;cyl(0.015,0.2,'#c9d4f0',0.5,0.05,0,tst).rotation.z=Math.PI/2;
 // pano dobrado
 box(0.9,0.06,0.6,'#3f7aa8',-4.4,-2.99,2.6,scene,{roughness:.95});box(0.9,0.05,0.6,'#356b95',-4.38,-2.935,2.58,scene,{roughness:.95});

 // ---------- unidade interna (split) ----------
 const U=W.U=new T.Group();U.position.set(...UP);scene.add(U);
 const white=M('#eef1f5',{roughness:.3});
 add(rbox(UW-0.1,UH-0.05,0.06,0.05,'#e3e7ee'),U,0,0,-0.46);                      // fundo
 const topG=add(rbox(UW-0.1,0.14,UD,0.06,white),U,0,UH/2-0.07,0);                 // tampo
 const grill=tex(T,1024,128,(g,w,h)=>{g.fillStyle='#e9edf2';g.fillRect(0,0,w,h);g.fillStyle='#3a4250';for(let x=14;x<w-14;x+=12)g.fillRect(x,18,6,h-36)});
 const gp=new T.Mesh(new T.PlaneGeometry(UW-0.5,0.62),new T.MeshStandardMaterial({map:grill,roughness:.5}));gp.rotation.x=-Math.PI/2;gp.position.set(0,UH/2+0.002,-0.05);U.add(gp);
 add(rbox(UW-0.1,0.2,0.7,0.07,white),U,0,-UH/2+0.1,-0.14);                       // base
 [-1,1].forEach(s=>{const cap=rbox(UD,UH,0.16,0.26,white);cap.rotation.y=Math.PI/2;add(cap,U,s*(UW/2-0.08),0,0)});
 // saída de ar escura + aleta
 box(UW-0.5,0.16,0.3,'#1a1f29',0,-UH/2+0.26,0.28,U,{roughness:.8},false);
 W.louver=new T.Group();W.louver.position.set(0,-UH/2+0.2,0.46);U.add(W.louver);add(rbox(UW-0.5,0.05,0.3,0.02,white),W.louver,0,0,-0.05);
 // serpentina (aletas de alumínio + tubos de cobre)
 const finTex=tex(T,1024,256,(g,w,h)=>{g.fillStyle='#aeb8c3';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=4){g.fillStyle=x%8?'#c9d2db':'#8f9aa6';g.fillRect(x,0,2,h)}for(let r=0;r<4;r++)for(let x=20;x<w;x+=56){g.fillStyle='#b86a3a';g.beginPath();g.arc(x+(r%2)*28,30+r*62,9,0,7);g.fill()}});
 W.coil=new T.Group();W.coil.position.set(0,0.06,-0.18);U.add(W.coil);
 add(new T.Mesh(new T.PlaneGeometry(UW-0.5,0.98),new T.MeshStandardMaterial({map:finTex,roughness:.4,metalness:.4})),W.coil,0,0,0);
 [-1,1].forEach(s=>{for(let i=0;i<4;i++){const tb=new T.Mesh(new T.TorusGeometry(0.06,0.018,8,16,Math.PI),M('#c47a45',{metalness:.7,roughness:.3}));tb.rotation.z=s>0?-Math.PI/2:Math.PI/2;tb.position.set(s*(UW/2-0.23),0.36-i*0.24,0.02);W.coil.add(tb)}});
 // gelo: camada branca + pingentes
 const frostTex=tex(T,512,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(225,242,255,.55)';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(250,253,255,${0.3+Math.random()*0.6})`;const r=0.4+Math.random()*1.3;g.beginPath();g.arc(Math.random()*w,Math.random()*h,r,0,7);g.fill()}});
 W.frost=add(new T.Mesh(new T.PlaneGeometry(UW-0.5,0.98),new T.MeshStandardMaterial({map:frostTex,transparent:true,opacity:0,roughness:.2,emissive:'#cfeeff',emissiveIntensity:.25})),W.coil,0,0,0.02);
 W.ice=[];for(let i=0;i<20;i++){const m=new T.Mesh(new T.ConeGeometry(0.035,0.2,8),M('#eaf8ff',{roughness:.1,transparent:true,opacity:.9,emissive:'#bfe3fb',emissiveIntensity:.3}));m.rotation.x=Math.PI;m.position.set(-1.95+i*0.205,-0.49,0.03);m.scale.set(1,0.001,1);W.coil.add(m);W.ice.push(m)}
 // bandeja de condensado + água
 W.tray=new T.Group();W.tray.position.set(0,-0.47,0.08);U.add(W.tray);
 box(UW-0.5,0.03,0.42,'#4a5160',0,-0.06,0,W.tray);box(UW-0.5,0.14,0.03,'#5a6272',0,0,0.2,W.tray);box(UW-0.5,0.14,0.03,'#5a6272',0,0,-0.2,W.tray);
 W.wat=box(UW-0.55,0.1,0.36,WATER,0,-0.02,0,W.tray,{transparent:true,opacity:.85,roughness:.05,metalness:.2,emissive:'#1f6fb8',emissiveIntensity:.35},false);W.wat.scale.y=0.05;
 // filtros (malha + sujeira)
 const meshTex=tex(T,512,256,(g,w,h)=>{g.fillStyle='#dfe8f0';g.fillRect(0,0,w,h);g.strokeStyle='#9fb0c2';g.lineWidth=1;for(let x=0;x<w;x+=6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.fillStyle='#7f93a8';for(let x=0;x<w;x+=128)g.fillRect(x,0,6,h);g.fillRect(0,h/2-3,w,6)});
 const dirtTex=()=>tex(T,512,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<260;i++){const x=Math.random()*w,y=Math.random()*h,r=6+Math.random()*26;const gr=g.createRadialGradient(x,y,0,x,y,r);const a=0.35+Math.random()*0.4;gr.addColorStop(0,`rgba(${70+Math.random()*30},${55+Math.random()*20},40,${a})`);gr.addColorStop(1,'rgba(70,55,40,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<900;i++){g.fillStyle=`rgba(90,80,70,${Math.random()*0.5})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}});
 function filter(){const g=new T.Group();add(rbox(2.02,0.98,0.05,0.03,'#c9d3de',{roughness:.5}),g);
  add(new T.Mesh(new T.PlaneGeometry(1.9,0.86),new T.MeshStandardMaterial({map:meshTex,roughness:.6})),g,0,0,0.03);
  const dm=new T.MeshStandardMaterial({map:dirtTex(),transparent:true,opacity:1,roughness:.9,depthWrite:false});add(new T.Mesh(new T.PlaneGeometry(1.9,0.86),dm),g,0,0,0.035);
  add(rbox(0.18,0.08,0.06,0.03,'#c9d3de'),g,0,0.44,0.04);g.userData.dirt=dm;return g}
 W.fL=filter();W.fR=filter();scene.add(W.fL);U.add(W.fR);W.fR.position.set(1.04,0.06,0.2);
 W.fLhome=new T.Vector3(UP[0]-1.04,UP[1]+0.06,UP[2]+0.2);
 // painel frontal articulado no alto
 W.hinge=new T.Group();W.hinge.position.set(0,UH/2-0.12,0.5);U.add(W.hinge);
 const panel=add(rbox(UW-0.3,1.06,0.07,0.06,M('#f6f7f9',{roughness:.22})),W.hinge,0,-0.53,0);
 box(UW-0.6,0.012,0.01,'#dde2ea',0,-0.12,0.045,W.hinge,{},false);
 add(rbox(0.5,0.16,0.02,0.04,'#151a24',{roughness:.2}),W.hinge,1.55,-0.78,0.04);
 W.led=box(0.05,0.05,0.02,'#3fb4ff',1.42,-0.78,0.055,W.hinge,{emissive:'#3fb4ff',emissiveIntensity:1.6},false);
 W.led2=box(0.18,0.06,0.02,'#3fb4ff',1.62,-0.78,0.055,W.hinge,{emissive:'#3fb4ff',emissiveIntensity:1.0},false);
 // ar frio saindo (setas)
 W.air=[...Array(8)].map(()=>{const m=new T.Mesh(new T.ConeGeometry(0.06,0.2,10),new T.MeshBasicMaterial({color:'#bfe9ff',transparent:true,opacity:0,depthWrite:false}));scene.add(m);return m});

 // ---------- dreno: mangueira corrugada até o balde ----------
 const corr=tex(T,64,16,(g,w,h)=>{g.fillStyle='#b9c0c9';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle='#7d8693';g.fillRect(x,0,3,h)}});corr.wrapS=corr.wrapT=T.RepeatWrapping;corr.repeat.set(90,1);
 const hoseMat=new T.MeshStandardMaterial({map:corr,roughness:.55});
 const mkHose=pts=>{const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(cv,120,0.075,12,false),hoseMat);m.castShadow=true;scene.add(m);return m};
 const H0=[[0.9,0.5,-0.47],[1.55,0.42,-0.5],[1.95,0.1,-0.5],[2.15,-0.6,-0.48]];
 W.hoseOK=mkHose([...H0,[2.2,-1.4,-0.45],[2.2,-2.0,-0.3],[2.2,-2.3,0.05],[2.2,-2.5,0.28]]);
 W.hoseKink=mkHose([...H0,[2.2,-0.95,-0.4],[2.55,-1.2,-0.05],[1.85,-1.28,-0.02],[2.2,-1.55,-0.4],[2.2,-2.0,-0.3],[2.2,-2.3,0.05],[2.2,-2.5,0.28]]);
 W.kinkPos=new T.Vector3(2.2,-1.22,0.0);
 for(let i=0;i<3;i++){const cl=cyl(0.1,0.04,'#e8ebf0',2.15,-0.3-i*0.0,-0.52);cl.visible=false}
 [[1.98,0.0],[2.2,-1.8]].forEach(([x,y])=>{box(0.22,0.06,0.08,'#e8ebf0',x,y,-0.5)});
 // balde
 const bk=new T.Group();bk.position.set(2.2,BENCH,0.3);scene.add(bk);
 const bm=new T.Mesh(new T.CylinderGeometry(0.42,0.34,0.75,32,1,true),M('#3d6fb3',{side:T.DoubleSide,roughness:.4}));bm.position.y=0.375;bm.castShadow=true;bm.receiveShadow=true;bk.add(bm);
 const rim=new T.Mesh(new T.TorusGeometry(0.42,0.025,8,32),M('#335f9c'));rim.rotation.x=Math.PI/2;rim.position.y=0.75;bk.add(rim);
 W.bucketW=new T.Mesh(new T.CircleGeometry(0.36,32),M(WATER,{roughness:.05,metalness:.2,transparent:true,opacity:.85,emissive:'#1f6fb8',emissiveIntensity:.3}));W.bucketW.rotation.x=-Math.PI/2;W.bucketW.position.y=0.12;bk.add(W.bucketW);
 // sujeira entupindo a ponta da mangueira
 W.clog=new T.Mesh(new T.IcosahedronGeometry(0.1,1),M('#5a4632',{roughness:.95}));W.clog.position.set(2.2,-2.56,0.31);W.clog.castShadow=true;scene.add(W.clog);

 // ---------- tomada + disjuntor na parede ----------
 const pw=new T.Group();pw.position.set(-3.75,0.75,-0.58);scene.add(pw);
 add(rbox(0.62,0.62,0.06,0.08,'#f4f5f7'),pw,0,0,0.03);const face=new T.Mesh(new T.CylinderGeometry(0.2,0.2,0.05,32),M('#e8eaee'));face.rotation.x=Math.PI/2;add(face,pw,0,0,0.08);
 [[-0.07,-0.02],[0.07,-0.02],[0,0.08]].forEach(([x,y])=>{const h=new T.Mesh(new T.CylinderGeometry(0.022,0.022,0.02,12),M('#20242c'));h.rotation.x=Math.PI/2;add(h,pw,x,y,0.105)});
 W.plug=new T.Group();pw.add(W.plug);W.plug.position.set(0,0,0.11);
 const pb=rbox(0.28,0.34,0.2,0.08,'#f2f2f2',{roughness:.35});add(pb,W.plug,0,0,0.1);box(0.05,0.12,0.06,'#e0e0e0',0,-0.2,0.1,W.plug);
 [[-0.07,-0.02],[0.07,-0.02],[0,0.08]].forEach(([x,y])=>{const p=new T.Mesh(new T.CylinderGeometry(0.018,0.018,0.08,10),M('#c9cfd8',{metalness:.8,roughness:.3}));p.rotation.x=Math.PI/2;add(p,W.plug,x,y,-0.03)});
 W.cordMat=M('#f0f0f0',{roughness:.5});W.cord=null;
 // disjuntor (caixinha com 1 módulo)
 const bx=new T.Group();bx.position.set(-3.75,-0.55,-0.55);scene.add(bx);W.brk=bx;
 add(rbox(0.6,0.95,0.2,0.05,'#d9dde4'),bx,0,0,0.1);add(rbox(0.5,0.85,0.06,0.04,'#c3c9d3'),bx,0,0,0.2);
 add(rbox(0.19,0.7,0.3,0.02,'#eceff3',{roughness:.3}),bx,0,0,0.25);
 const bl=tex(T,128,96,(g,w,h)=>{g.fillStyle='#f3f5f9';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 30px Arial';g.textAlign='center';g.fillText('I  ON',w/2,36);g.fillText('O OFF',w/2,78)});
 add(new T.Mesh(new T.PlaneGeometry(0.16,0.13),new T.MeshBasicMaterial({map:bl})),bx,0,0.22,0.41);
 W.lever=new T.Group();W.lever.position.set(0,-0.08,0.42);bx.add(W.lever);box(0.09,0.16,0.08,'#14181f',0,0.04,0.03,W.lever);

 // ---------- unidade externa (condensadora) na bancada ----------
 const O=W.O=new T.Group();O.position.set(-3.1,BENCH+0.28+0.68,1.15);scene.add(O);
 [-0.7,0.7].forEach(x=>box(0.18,0.28,0.85,'#2a2d33',x,-0.82,0,O,{roughness:.9}));
 add(rbox(2.0,1.36,0.8,0.06,'#e2e5e9',{roughness:.4}),O,0,0,0);
 const ring=new T.Mesh(new T.CylinderGeometry(0.5,0.5,0.04,40),M('#1b2028',{roughness:.7}));ring.rotation.x=Math.PI/2;add(ring,O,-0.3,0,0.4);
 for(let i=1;i<=5;i++){const tr=new T.Mesh(new T.TorusGeometry(i*0.095,0.008,6,48),M('#9aa3ae',{metalness:.6}));add(tr,O,-0.3,0,0.44)}
 box(0.98,0.012,0.01,'#9aa3ae',-0.3,0,0.445,O);box(0.012,0.98,0.01,'#9aa3ae',-0.3,0,0.445,O);
 W.ofan=new T.Group();W.ofan.position.set(-0.3,0,0.36);O.add(W.ofan);for(let i=0;i<3;i++){const b=new T.Mesh(new T.CircleGeometry(0.36,16,0,0.8),M('#3b4350',{side:T.DoubleSide}));b.rotation.z=i*2.094;W.ofan.add(b)}
 const louv=tex(T,128,256,(g,w,h)=>{g.fillStyle='#d6dade';g.fillRect(0,0,w,h);g.fillStyle='#8f98a3';for(let y=8;y<h;y+=14)g.fillRect(8,y,w-16,5)});
 add(new T.Mesh(new T.PlaneGeometry(0.62,1.1),new T.MeshStandardMaterial({map:louv,roughness:.6})),O,0.6,0,0.405);
 [[0.82,-0.25],[0.82,-0.45]].forEach(([x,y])=>{const v=cyl(0.05,0.18,'#c9a24a',x+0.18,y,0.2,O,14,{metalness:.8,roughness:.3});v.rotation.z=Math.PI/2});
 W.ospout=cyl(0.035,0.12,'#2a2d33',0.3,-0.74,0.2,O,12);
 // gotas, poças e respingos
 const dropMat=()=>new T.MeshStandardMaterial({color:WATER,transparent:true,opacity:0,roughness:.05,metalness:.1,emissive:'#2f86d6',emissiveIntensity:.55,depthWrite:false});
 const pool=n=>[...Array(n)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(0.06,12,10),dropMat());scene.add(m);return m});
 W.dIn=pool(4);W.dOut=pool(3);W.dCoil=pool(6);W.dTray=pool(4);W.dHose=pool(4);W.dWash=pool(14);
 const pud=(r)=>{const m=new T.Mesh(new T.CircleGeometry(r,40),new T.MeshStandardMaterial({color:'#5aa8e6',transparent:true,opacity:.75,roughness:.03,metalness:.4,emissive:'#1d5d99',emissiveIntensity:.25,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=2;scene.add(m);return m};
 W.pudIn=pud(0.6);W.pudIn.position.set(0.55,BENCH+0.004,0.55);W.pudOut=pud(0.35);W.pudOut.position.set(-2.8,BENCH+0.004,1.35);
 W.rings=[...Array(2)].map(()=>{const m=new T.Mesh(new T.RingGeometry(0.8,1,32),new T.MeshBasicMaterial({color:'#d8f0ff',transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;scene.add(m);return m});

 // ---------- bacia + ducha (lavar o filtro) ----------
 const bs=new T.Group();bs.position.set(0.9,BENCH,2.35);scene.add(bs);W.basin=bs;
 const lp=[[0,0],[0.62,0],[0.78,0.2],[0.86,0.32],[0.88,0.34]].map(([x,y])=>new T.Vector2(x,y));
 const bsm=new T.Mesh(new T.LatheGeometry(lp,40),M('#e0663a',{side:T.DoubleSide,roughness:.45}));bsm.castShadow=true;bsm.receiveShadow=true;bs.add(bsm);
 W.basinW=new T.Mesh(new T.CircleGeometry(0.72,40),M(WATER,{roughness:.05,metalness:.2,transparent:true,opacity:.8,emissive:'#1f6fb8',emissiveIntensity:.3}));W.basinW.rotation.x=-Math.PI/2;W.basinW.position.y=0.2;bs.add(W.basinW);
 W.shower=new T.Group();scene.add(W.shower);
 cyl(0.045,0.55,'#b9c1cc',0,0.3,0,W.shower,16,{metalness:.7,roughness:.3});const sh=cyl(0.16,0.06,'#c9d0da',0,0.02,0,W.shower,24,{metalness:.7,roughness:.25});
 const hs=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,0.58,0),new T.Vector3(0.1,1.0,-0.2),new T.Vector3(0.6,1.5,-0.6)]),20,0.025,8),M('#b9c1cc',{metalness:.7,roughness:.3}));W.shower.add(hs);
 W.shower.visible=false;

 // ---------- nível de bolha ----------
 W.level=new T.Group();U.add(W.level);
 add(rbox(1.8,0.16,0.14,0.02,'#ffc400',{roughness:.35}),W.level,0,0,0);
 const vial=new T.Mesh(new T.CylinderGeometry(0.045,0.045,0.42,16),M('#c8f070',{transparent:true,opacity:.8,emissive:'#8fcf2f',emissiveIntensity:.5,roughness:.1}));vial.rotation.z=Math.PI/2;add(vial,W.level,0,0,0.075);
 box(0.01,0.1,0.01,'#10151f',-0.06,0,0.12,W.level,{},false);box(0.01,0.1,0.01,'#10151f',0.06,0,0.12,W.level,{},false);
 W.bubble=new T.Mesh(new T.SphereGeometry(0.035,12,10),new T.MeshBasicMaterial({color:'#ffffff'}));W.bubble.scale.set(1.5,0.9,0.9);add(W.bubble,W.level,0,0.01,0.11);
 W.level.visible=false;

 // ---------- manifold (alerta do gás) ----------
 const mf=new T.Group();mf.position.set(-1.05,BENCH+0.95,2.25);scene.add(mf);W.mf=mf;
 add(rbox(1.15,0.24,0.24,0.05,'#2a2f3b'),mf,0,-0.28,0);
 const gauge=(x,col)=>{const g=new T.Group();g.position.set(x,0.12,0.02);mf.add(g);const b=new T.Mesh(new T.CylinderGeometry(0.3,0.3,0.12,36),M(col,{roughness:.4}));b.rotation.x=Math.PI/2;g.add(b);
  const ft=tex(T,256,256,(q,w,h)=>{q.fillStyle='#f6f7f9';q.beginPath();q.arc(128,128,124,0,7);q.fill();q.strokeStyle='#10151f';q.lineWidth=4;for(let i=0;i<=20;i++){const a=Math.PI*0.75+i*(Math.PI*1.5/20);q.beginPath();q.moveTo(128+Math.cos(a)*100,128+Math.sin(a)*100);q.lineTo(128+Math.cos(a)*(i%5?88:76),128+Math.sin(a)*(i%5?88:76));q.stroke()}});
  const fm=new T.Mesh(new T.CircleGeometry(0.25,36),new T.MeshBasicMaterial({map:ft}));fm.position.z=0.065;g.add(fm);
  const nd=new T.Group();nd.position.z=0.075;g.add(nd);box(0.02,0.2,0.01,'#e03c3c',0,0.08,0,nd,{},false);g.userData.nd=nd;return g};
 W.g1=gauge(-0.34,'#2f7bff');W.g2=gauge(0.34,'#e03c3c');
 [['#2f7bff',-0.4],['#ffc400',0],['#e03c3c',0.4]].forEach(([col,x])=>{const cv=new T.CatmullRomCurve3([new T.Vector3(x,-0.4,0),new T.Vector3(x*1.3,-0.75,0.15),new T.Vector3(x*1.6,-0.93,0.45)]);const m=new T.Mesh(new T.TubeGeometry(cv,20,0.03,8),M(col,{roughness:.5}));m.castShadow=true;mf.add(m)});
 mf.visible=false;

 // ---------- textos grandes (HTML) ----------
 const st=document.getElementById('stage');
 W.big=document.createElement('div');Object.assign(W.big.style,{position:'absolute',left:'0',width:'1080px',top:'225px',textAlign:'center',zIndex:7,fontWeight:900,fontFamily:'Inter,Arial,sans-serif',fontSize:'150px',lineHeight:'1',color:'#ffc400',letterSpacing:'2px',webkitTextStroke:'16px #0b0f1a',paintOrder:'stroke fill',textShadow:'0 8px 0 #0b0f1a',opacity:0});st.appendChild(W.big);
 W.step=document.createElement('div');Object.assign(W.step.style,{position:'absolute',left:'0',width:'1080px',top:'225px',display:'flex',justifyContent:'center',alignItems:'center',gap:'22px',zIndex:7,fontWeight:900,fontFamily:'Inter,Arial,sans-serif',opacity:0});st.appendChild(W.step);
 W.stepKey='';
 if(window.END_IMG){document.getElementById('endsub').style.top='1175px';document.getElementById('endsub').style.fontSize='42px';document.getElementById('pill').style.top='1330px'}
}
// ---------- câmera: planos (corte a cada 2-3 s) com movimento suave dentro de cada plano ----------
function shots(c){const {N,E}=c;const u=(x,y,z)=>[UP[0]+x,UP[1]+y,UP[2]+z];return [
 // gancho: unidade pingando + poça na bancada
 [0,            [1.0,-0.2,8.6],[0.3,-0.8,0.3],   [0.7,-0.5,7.4],[0.35,-1.0,0.3]],
 [E.pingando+0.25,[1.9,-1.9,3.4],[0.5,-2.8,0.5], [1.6,-2.1,2.9],[0.5,-2.85,0.5]],
 [N[1],         [-0.2,0.0,13.6],[-0.8,-0.8,0.3], [-0.4,-0.1,12.8],[-0.8,-0.8,0.3]],
 [E.fora-0.15,  [-1.6,-1.7,5.0],[-2.9,-2.4,1.1], [-1.9,-1.8,4.4],[-2.9,-2.5,1.1]],
 [E.dentro-0.15,[1.4,0.0,7.2],[0.2,-0.9,0.2],    [1.0,-0.2,6.6],[0.2,-1.0,0.2]],
 // passo 1: tomada e disjuntor
 [N[2],         [-1.4,0.6,8.2],[-2.4,0.0,0],     [-1.8,0.5,7.0],[-2.8,0.0,0]],
 [E.tomada-0.5, [-2.9,1.0,3.0],[-3.75,0.75,-0.5],[-3.0,0.95,2.6],[-3.75,0.75,-0.5]],
 [E.disjuntor-0.3,[-2.95,-0.4,2.8],[-3.75,-0.55,-0.5],[-3.05,-0.45,2.4],[-3.75,-0.55,-0.5]],
 // passo 2: filtro, lavagem, serpentina, gelo
 [N[3],         u(0.6,0.5,7.6),u(0,0.1,0),       u(0.2,0.4,6.6),u(-0.3,0.1,0)],
 [E.tire-0.2,   u(-0.4,0.3,5.4),u(-1.0,0.0,0.3), u(-0.7,0.2,4.8),u(-1.1,-0.1,0.4)],
 [E.lave-0.2,   [1.6,-1.6,5.2],[0.9,-2.6,2.3],   [1.3,-1.8,4.6],[0.9,-2.65,2.3]],
 [E.atrapalha-0.15,u(1.6,0.2,5.6),u(0.6,0.0,0),  u(1.3,0.1,5.0),u(0.5,0.0,0)],
 [E.serpentina-0.15,u(-0.6,0.3,4.0),u(-1.1,0.05,0),u(-0.9,0.25,3.4),u(-1.1,0.0,0)],
 [E.derrete-0.15,u(-0.4,-0.9,5.0),u(-0.9,-1.0,0.2),u(-0.6,-1.2,4.6),u(-0.9,-1.4,0.3)],
 // passo 3: dreno
 [N[4],         [3.2,0.6,6.6],[1.6,-0.3,-0.3],   [2.9,0.3,6.0],[1.8,-0.6,-0.3]],
 [E.dobrada-0.2,[2.9,-0.7,2.9],[2.2,-1.2,-0.1],  [2.7,-0.8,2.5],[2.2,-1.25,-0.1]],
 [E.entupida-0.15,[2.9,-2.0,2.5],[2.2,-2.5,0.3], [2.7,-2.1,2.2],[2.2,-2.55,0.3]],
 [E.sair-0.6,   u(1.6,-0.3,4.2),u(0.9,-0.5,0.1), u(1.3,-0.4,3.7),u(0.9,-0.6,0.1)],
 // passo 4: nível
 [N[5],         u(0.3,1.9,6.2),u(0,0.6,0),       u(0.0,1.7,5.4),u(0,0.65,0)],
 [E.descida-0.2,u(0.2,0.4,9.0),u(0,-0.1,0),      u(0.0,0.3,8.4),u(0,-0.15,0)],
 [E.dreno4-0.2, [3.0,0.1,4.4],[1.8,-0.6,0],      [2.8,-0.3,4.0],[2.0,-1.2,0]],
 // alerta: gás só com técnico
 [N[6],         [-0.1,-1.3,5.6],[-1.3,-2.2,1.8], [-0.4,-1.5,4.9],[-1.3,-2.3,1.9]],
 [E.tecnico-0.2,[-0.6,-0.2,9.5],[-1.6,-1.4,0.8], [-0.4,-0.3,8.8],[-1.4,-1.4,0.8]],
 [E.chame-0.2,  [0.0,-0.2,13.0],[-0.7,-0.7,0.4], [0.0,-0.3,12.2],[-0.6,-0.7,0.4]],
 // segredo
 [N[7],         u(0.2,0.6,8.6),u(0,0.1,0),       u(0.0,0.5,7.8),u(0,0.1,0)],
 [E.filtro8-0.15,u(1.5,0.3,4.6),u(1.0,0.05,0.2), u(1.3,0.25,4.1),u(1.0,0.05,0.2)],
 [E.dreno8-0.15,[3.2,-0.2,7.0],[1.9,-1.2,-0.2],  [3.0,-0.3,6.4],[2.0,-1.3,-0.2]],
 [N[8],         [0,-0.3,13.0],[-0.6,-0.7,0],     [0,-0.3,13.0],[-0.6,-0.7,0]],
 [1e9,[0,0,13],[0,0,0],[0,0,13],[0,0,0]]]}
function camPose(c){const S=shots(c),t=c.tn;let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;const a=S[i],t1=S[i+1][0];const f=ease3(clamp01((t-a[0])/Math.max(0.3,t1-a[0])));const l=a[2].map((v,j)=>lerp(v,a[4][j],f)),p=a[1].map((v,j)=>lerp(v,a[3][j],f));const k=t<c.N[8]?1.2:1;return {p:p.map((v,j)=>l[j]+(v-l[j])*k),l}}
// emissor de gotas: queda de y0 até y1, n gotas por ciclo
function drip(pool,t,on,x,y0,z,y1,rate,spread=0,op=0.92){const n=pool.length;pool.forEach((m,i)=>{const k=frac(t*rate+i/n);const jx=spread?(frac(Math.sin(i*12.9+Math.floor(t*rate+i/n)*7.3)*43758)-0.5)*spread:0;
 m.position.set(x+jx,y0-(y0-y1)*k*k,z);const v=k;m.scale.set(1,1+1.4*v,1);m.material.opacity=on?op*(k<0.97?1:0):0;m.visible=on})}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[8];
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 // logo/marca d'água escondida no gancho
 document.getElementById('wm').style.visibility=t<N[1]?'hidden':'visible';
 // ---------- estados ----------
 const offT=E.tomada+0.15;                             // aparelho desligado na tomada
 const running=t<offT||t>=N[7]+0.3;
 // plugue sai da tomada
 const pull=seg(t,E.tomada-0.05,E.tomada+0.45);W.plug.position.set(0,-0.05*pull,0.11+0.55*pull);W.plug.rotation.x=0.25*pull;
 // cabo do aparelho até o plugue (refeito a cada quadro)
 const pp=new T.Vector3();W.plug.getWorldPosition(pp);
 if(W.cord){W.cord.geometry.dispose();c.scene.remove(W.cord)}
 const cv=new T.CatmullRomCurve3([new T.Vector3(UP[0]-UW/2+0.35,UP[1]-0.55,-0.45),new T.Vector3(-3.0,0.2,-0.5),new T.Vector3(-3.6,0.05,-0.45+0.3*pull),new T.Vector3(pp.x,pp.y-0.35,pp.z+0.08),new T.Vector3(pp.x,pp.y-0.2,pp.z+0.1)]);
 W.cord=new T.Mesh(new T.TubeGeometry(cv,40,0.028,8,false),W.cordMat);W.cord.castShadow=true;c.scene.add(W.cord);
 W.lever.rotation.x=0.9*seg(t,E.disjuntor,E.disjuntor+0.25)*(1-seg(t,N[7],N[7]+0.3));
 const ledOn=running?1:0;W.led.material.emissiveIntensity=1.6*ledOn;W.led2.material.emissiveIntensity=1.0*ledOn;W.led.material.color.set(ledOn?'#3fb4ff':'#39404c');W.led2.material.color.set(ledOn?'#3fb4ff':'#39404c');
 W.louver.rotation.x=running?0.55:0.0;
 W.ofan.rotation.z=-(running?t*9:Math.min(t,offT)*9);
 // painel abre no passo 2 e fecha no fim do segredo
 const open=seg(t,N[3]+0.3,E.tire)*(1-seg(t,E.dreno8+0.6,E.dreno8+1.3));W.hinge.rotation.x=-1.35*open;
 // filtro esquerdo: sai, vai para a bacia, é lavado e volta limpo no início do passo 3
 const fOut=seg(t,E.tire,E.tire+0.6),fGo=seg(t,E.lave-0.45,E.lave+0.1),back=t>=N[4];
 const home=W.fLhome,out=home.clone().add(new T.Vector3(0,-0.25,0.9));const bpos=new T.Vector3(0.9,BENCH+0.62,2.35);
 let fp=home.clone().lerp(out,fOut);if(fGo>0)fp=out.clone().lerp(bpos,fGo);if(back)fp=home.clone();
 W.fL.position.copy(fp);W.fL.rotation.set(back?0:-1.15*fGo,0,0);
 const washK=seg(t,E.lave+0.2,E.atrapalha-0.2);
 W.fL.userData.dirt.opacity=back?0:(1-washK);
 W.basin.visible=t>=N[3]&&t<N[8];W.basin.scale.setScalar(Math.max(0.01,Math.min(1,eob((t-N[3])/0.4))));
 W.shower.visible=t>=E.lave-0.1&&t<N[4];W.shower.position.set(0.9,BENCH+1.95,2.2);W.shower.rotation.set(0.25,0,0);
 drip(W.dWash,t,t>=E.lave&&t<E.atrapalha+0.6,0.9,BENCH+1.9,2.25,BENCH+0.65,2.4,0.7);W.dWash.forEach(m=>m.scale.multiplyScalar(0.45));
 // ar frio saindo da aleta (fraco com filtro sujo)
 const weak=(t>=E.atrapalha&&t<N[4])?1:0;
 W.air.forEach((m,i)=>{const k=frac(t*(weak?0.5:0.9)+i/W.air.length);const on=running&&!(t>=N[1]&&t<N[3])?1:(weak?1:0);
  const x=UP[0]-1.8+(i%4)*1.2+(weak?0:0),y=UP[1]-0.75-k*0.9,z=UP[2]+0.55+k*0.9;m.position.set(x,y,z);m.rotation.set(Math.PI*0.75,0,0);m.material.opacity=on?(weak?0.25:0.5)*(1-k):0;m.scale.setScalar(weak?0.6:1)});
 // gelo na serpentina: forma no 'gelo', derrete no 'derrete'
 const iceK=seg(t,E.gelo-0.2,E.gelo+0.6)*(1-seg(t,E.derrete+0.3,E.derrete+2.2))*(t<N[4]?1:0);
 W.frost.material.opacity=0.9*iceK;W.ice.forEach((m,i)=>m.scale.set(1,Math.max(0.001,iceK*(0.6+0.4*Math.abs(Math.sin(i*2.1)))),1));
 drip(W.dCoil,t,t>=E.derrete&&t<N[4],UP[0]-1.2,UP[1]+0.06-0.62,UP[2]-0.15,UP[1]-0.52,1.3,1.6);
 // água na bandeja: sobe com dreno entupido, sai pelo dreno no passo 4
 const fill=seg(t,E.derrete,E.pinga+1.0)*0.35+seg(t,E.dreno,E.sair)*0.65;const drain=seg(t,E.descida,E.dreno4+0.8);
 const lev=Math.max(0.05,(fill*(1-drain))*(t<N[7]+0.1?1:0));W.wat.scale.y=lev;W.wat.position.y=-0.065+0.05*lev;
 const over=t>=E.sair-0.1&&t<N[5];
 drip(W.dTray,t,over,UP[0]+0.9,UP[1]-0.62,UP[2]+0.42,BENCH,1.0,1.2);
 // mangueira: dobrada e entupida até o passo 4; no passo 4 fica reta e a água sai no balde
 const fixed=t>=N[5]+0.2;W.hoseOK.visible=fixed;W.hoseKink.visible=!fixed;W.clog.visible=!fixed;
 drip(W.dHose,t,t>=E.dreno4-0.3&&t<N[6],2.2,-2.6,0.3,BENCH+0.12,1.6,0.04);
 W.bucketW.position.y=0.12+0.15*seg(t,E.dreno4,N[6]);
 // nível de bolha em cima da unidade; leve descida para o lado do dreno (direita)
 const lvIn=eob((t-E.nivelado+0.35)/0.45);W.level.visible=t>=E.nivelado-0.35&&t<N[6];W.level.position.set(0.2,UH/2+0.09+(1-Math.min(1,lvIn))*0.6,0.1);
 const tilt=seg(t,E.descida-0.1,E.descida+0.7)*(1-seg(t,N[6],N[6]+0.3));W.U.rotation.z=-0.045*tilt;W.bubble.position.x=-0.09*tilt;
 // gotas da unidade interna (gancho, 'dentro', 'pinga', 'continuar pingando') e da externa (normal)
 const inDrip=(t<N[1]+0.0)||(t>=E.dentro-0.3&&t<offT)||(t>=E.pinga-0.1&&t<N[4])||(t>=E.chame-1.6&&t<E.chame+1.0);
 drip(W.dIn,t,inDrip,UP[0]+1.15,UP[1]-0.72,UP[2]+0.55,BENCH,1.05,0.05);
 const outDrip=t<offT||t>=N[7];drip(W.dOut,t,outDrip,-2.8,BENCH+0.28-0.12,1.35,BENCH,1.3,0.02,0.8);
 const pIn=0.55+0.45*seg(t,0,N[1]);W.pudIn.scale.set(pIn,pIn,1);W.pudIn.material.opacity=0.75*(1-seg(t,N[7],N[7]+0.6));
 W.rings.forEach((m,i)=>{const k=frac(t*1.05*2+i*0.5);m.position.set(UP[0]+1.15,BENCH+0.006,UP[2]+0.55);m.scale.setScalar(0.05+0.25*k);m.material.opacity=inDrip?0.7*(1-k):0});
 // manifold aparece no alerta
 const mfk=eob((t-E.gas+0.25)/0.45);W.mf.visible=t>=E.gas-0.25&&t<N[7];W.mf.scale.setScalar(Math.max(0.01,Math.min(1.1,mfk)));
 W.g1.userData.nd.rotation.z=0.9-0.1*Math.sin(t*3);W.g2.userData.nd.rotation.z=-0.4-0.1*Math.sin(t*2.3);
 // ---------- rótulos 3D ----------
 const Lb=(id,txt,pos,bg,fg,a,t0)=>c.label(id,txt,pos,{bg,fg,a,s:eob((t-t0)/0.3)});
 const win=(t0,t1)=>(t>=t0&&t<t1)?seg(t,t0,t0+0.2)*(1-seg(t,t1-0.15,t1)):0;
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 Lb('fora','FORA: NORMAL',V(-3.1,-1.1,1.2),'#1fa85a','#fff',win(E.fora,E.dentro-0.15),E.fora);
 Lb('dentro','DENTRO: PROBLEMA',V(0.1,-0.2,0.4),'#e03c3c','#fff',win(E.dentro,N[2]),E.dentro);
 Lb('tom','TOMADA',V(-3.75,1.15,-0.4),'#fff','#10151f',win(E.tomada,E.disjuntor-0.3),E.tomada);
 Lb('dis','DISJUNTOR',V(-3.75,0.05,-0.4),'#fff','#10151f',win(E.disjuntor,N[3]),E.disjuntor);
 Lb('fil','FILTRO',V(UP[0]-1.0,UP[1]+0.75,0.5),'#fff','#10151f',win(E.tire,E.lave-0.2),E.tire);
 Lb('lav','LAVE O FILTRO',V(0.9,-1.9,2.3),'#2f7bff','#fff',win(E.lave,E.atrapalha-0.15),E.lave);
 Lb('suj','FILTRO SUJO: POUCO AR',V(UP[0]+0.3,UP[1]+0.75,0.4),'#ffb400','#10151f',win(E.atrapalha,E.serpentina-0.15),E.atrapalha);
 Lb('ser','SERPENTINA',V(UP[0]-1.1,UP[1]+0.62,0.1),'#fff','#10151f',win(E.serpentina,E.gelo),E.serpentina);
 Lb('gel','GELO',V(UP[0]-1.1,UP[1]+0.62,0.1),'#bfe9ff','#10151f',win(E.gelo,E.derrete-0.15),E.gelo);
 Lb('der','DERRETE E PINGA',V(UP[0]-0.9,UP[1]-1.3,0.4),'#2f7bff','#fff',win(E.derrete,N[4]),E.derrete);
 Lb('dre','DRENO',V(2.0,0.6,-0.3),'#fff','#10151f',win(E.dreno,E.dobrada-0.2),E.dreno);
 Lb('dob','DOBRADA',V(2.2,-0.75,0),'#e03c3c','#fff',win(E.dobrada,E.entupida-0.15),E.dobrada);
 Lb('ent','ENTUPIDA',V(2.2,-2.15,0.3),'#e03c3c','#fff',win(E.entupida,E.sair-0.6),E.entupida);
 Lb('sai','A ÁGUA NÃO SAI',V(UP[0]+0.9,UP[1]+0.15,0.4),'#2f7bff','#fff',win(E.sair-0.4,N[5]),E.sair-0.4);
 Lb('niv','NÍVEL',V(UP[0]+0.2,UP[1]+1.15,0.1),'#ffc400','#10151f',win(E.nivelado,E.descida-0.2),E.nivelado);
 Lb('des','LEVE DESCIDA ➜ DRENO',V(UP[0]-0.4,UP[1]-1.15,0.5),'#ffc400','#10151f',win(E.descida,E.dreno4-0.2),E.descida);
 Lb('sai2','ÁGUA SAINDO',V(2.0,-1.5,0.2),'#1fa85a','#fff',win(E.dreno4,N[6]),E.dreno4);
 Lb('gas','GÁS: SÓ COM TÉCNICO',V(-0.6,-1.75,2.2),'#e03c3c','#fff',win(E.gas,E.tecnico-0.2),E.gas);
 Lb('tec','CHAME UM TÉCNICO',V(-1.2,-0.6,0.8),'#e03c3c','#fff',win(E.tecnico,N[7]),E.tecnico);
 Lb('s1','FILTRO SUJO',V(UP[0]+1.0,UP[1]+0.75,0.4),'#ffb400','#10151f',win(E.filtro8,E.dreno8-0.15),E.filtro8);
 Lb('s2','DRENO ENTUPIDO',V(2.2,-0.6,0),'#e03c3c','#fff',win(E.dreno8,tEnd),E.dreno8);
 // ---------- textos grandes no topo ----------
 const big=t<N[1]?'PINGANDO?':(t>=E.alerta-0.1&&t<N[7])?'ALERTA':(t>=N[7]&&t<tEnd)?'O SEGREDO':'';
 const bigCol=big==='ALERTA'?'#ff4a4a':'#ffc400';
 const t0big=t<N[1]?0:(big==='ALERTA'?E.alerta-0.1:N[7]);
 W.big.textContent=big;W.big.style.color=bigCol;W.big.style.opacity=big?1:0;W.big.style.transform=`scale(${big?0.75+0.25*eob((t-t0big)/0.25):1})`;
 const steps=[[N[2],N[3],'1/4','DESLIGUE'],[N[3],N[4],'2/4','FILTRO'],[N[4],N[5],'3/4','DRENO'],[N[5],N[6],'4/4','NÍVEL']];
 const s=steps.find(([a,b])=>t>=a+0.15&&t<b-0.05);
 if(s){const key=s[2];if(W.stepKey!==key){W.stepKey=key;W.step.innerHTML=`<span style="background:#ffc400;color:#0b0f1a;border-radius:28px;padding:10px 26px;font-size:84px;box-shadow:0 8px 0 rgba(0,0,0,.4)">${s[2]}</span><span style="color:#fff;font-size:104px;-webkit-text-stroke:14px #0b0f1a;paint-order:stroke fill;text-shadow:0 8px 0 #0b0f1a">${s[3]}</span>`}
  W.step.style.opacity=1;W.step.style.transform=`scale(${0.8+0.2*eob((t-s[0]-0.15)/0.25)})`}else{W.step.style.opacity=0}
 // ---------- efeitos ----------
 if(t<0.5)c.shake=0.25;
 if(t>=E.tomada&&t<E.tomada+0.3)c.doFlash(E.tomada,0.15,0.25,'#fff');
 if(t>=E.disjuntor&&t<E.disjuntor+0.3)c.doFlash(E.disjuntor,0.15,0.25,'#fff');
 if(t>=E.gelo&&t<E.gelo+0.4)c.doFlash(E.gelo,0.2,0.3,'#bfe9ff');
 if(t>=E.dobrada&&t<E.dobrada+0.3)c.doFlash(E.dobrada,0.18,0.25,'#ff3b3b');
 if(t>=E.alerta-0.1&&t<E.alerta+0.4){c.doFlash(E.alerta-0.1,0.3,0.4,'#ff3b3b');c.shake=0.5}
 if(t>=N[7]&&t<N[7]+0.3)c.doFlash(N[7],0.2,0.3,'#ffc400');
 c.vig=0.28;
}
return{init,render,keywords}})();
