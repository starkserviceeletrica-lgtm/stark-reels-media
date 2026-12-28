// Cena 3D "Esse fio vai derreter" – qual fio usar (estilo QDC, bancada realista, vídeo em LOOP).
// Chuveiro elétrico na parede perfurada ligado por um par de fios finos até um quadrinho com disjuntor.
// Gancho: a capa do fio fino esquenta (laranja), contagem 3-2-1 e congela. Aos ~22 s ("O fio fino não aguentou")
// a capa abre, aparece o cobre e sobe fumaça leve (sem fogo). Passo 3: par de fios grossos desenhado ao lado.
// Passo 4: tabela de bolso na parede (pausa de 4 s parada e legível). Quadro branco com W ÷ V = A.
// LOOP: nos últimos segundos fio fino volta inteiro, câmera volta à pose do quadro 0. Peças sem marca.
window.SCENE=(function(){
let W={};
const keywords=['fio','chuveiro','derreter','bitola','cor','preço','corrente','potência','etiqueta','watts','tensão','volts','amperes','fino','aguentou','disjuntor','tabela','iluminação','tomadas','milímetros','quadrados','alerta','capa','incêndio','elétrica','apostila'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
const BT=-3.025;                           // topo da bancada
const SX=-1.6,SZ=-0.05;                    // chuveiro (eixo)
const WY=1.45;                             // altura do par de fios finos na parede
const HX=-0.25;                            // ponto quente (onde a capa abre)
const QD=[1.35,1.8,-0.5];                  // quadrinho do disjuntor
const BD=[2.55,-0.7,-0.55];                // quadro branco
const CD=[-0.3,-1.0,-0.52];                // tabela de bolso (na parede)
const FREEZE=3.0;                          // congela a contagem
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
// caminho de um fio (offset diagonal para formar o par)
function finePath(T,o){const P=[[SX+0.12,0.97,SZ+0.02],[SX+0.15,1.12,SZ-0.02],[SX+0.24,1.36,-0.38],[SX+0.45,WY,-0.555],[SX+0.9,WY,-0.56],[HX,WY,-0.56],[0.6,WY,-0.56],[0.9,WY+0.02,-0.555],[QD[0]-0.32,WY+0.06,-0.5]];
 return new T.CatmullRomCurve3(P.map(([x,y,z])=>new T.Vector3(x+o,y+o,z)),false,'catmullrom',0.2)}
function thickPath(T,o){const Y=1.12;const P=[[SX+0.05,0.97,SZ+0.12],[SX+0.2,1.02,SZ],[SX+0.36,Y-0.02,-0.4],[SX+0.6,Y,-0.53],[0.2,Y,-0.53],[0.9,Y,-0.53],[QD[0]-0.05,Y+0.08,-0.5],[QD[0],QD[1]-0.42,-0.48]];
 return new T.CatmullRomCurve3(P.map(([x,y,z])=>new T.Vector3(x+o,y+(x>QD[0]-0.3?0:o),z+(x>QD[0]-0.3?0:0))),false,'catmullrom',0.2)}
// u do ponto mais próximo de x=HX no trecho reto
function uAtX(curve,x){let best=0,bd=1e9;for(let i=0;i<=600;i++){const u=i/600,p=curve.getPointAt(u);const d=Math.abs(p.x-x)+Math.abs(p.y-WY)*3;if(d<bd){bd=d;best=u}}return best}
function init(c){
 const {THREE,scene,renderer,E,TL}=c,T=THREE;W.T=T;
 // eventos tirados direto da legenda (o Whisper juntou palavras nesse trecho)
 const K5=TL.KW[5];if(K5&&K5.length===21){E.disjuntor=K5[14];E.protege=K5[15];E.fio5=K5[17];E.aparelho=K5[20]}
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',15,32);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,16);fill.position.set(-4,1,5);scene.add(fill);
 W.glow=new T.PointLight('#ff6a1a',0,2.0);W.glow.position.set(HX,WY,-0.25);scene.add(W.glow);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 function rgeo(w,h,d,r){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:d-0.03,bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);return g}
 function rbox(w,h,d,r,col,o={}){const m=new T.Mesh(rgeo(w,h,d,r),M(col,o));m.castShadow=true;m.receiveShadow=true;return m}

 // ---------- bancada (parede perfurada + madeira + ferramentas) ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(5,5);
 const wall=new T.Mesh(new T.PlaneGeometry(16,12),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.0,-0.62);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+Math.random()*40},${40+Math.random()*25},20,${0.12+Math.random()*0.15})`;g.fillRect(0,Math.random()*h,w,1+Math.random()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(12,0.25,4.5),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,-3.15,1.55);bench.receiveShadow=true;scene.add(bench);
 box(12,1.4,0.3,'#2a2f3b',0,-3.95,3.7);
 box(2.4,0.1,0.5,'#8a5a2f',-2.9,2.45,-0.35);cyl(0.22,0.5,'#2a2f3b',-3.5,2.8,-0.3,scene,20);
 const tool=new T.Group();tool.position.set(-2.7,BT+0.05,2.3);tool.rotation.y=0.4;scene.add(tool);cyl(0.07,0.7,'#ff8a3d',0,0.07,0,tool).rotation.z=Math.PI/2;cyl(0.02,0.7,'#c9d4f0',0.55,0.07,0,tool).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(2.75,BT+0.06,2.5);pl.rotation.y=-0.5;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl);
 const tst=new T.Group();tst.position.set(1.7,BT+0.04,2.75);tst.rotation.y=0.3;scene.add(tst);cyl(0.05,0.8,'#ffc400',0,0.05,0,tst).rotation.z=Math.PI/2;cyl(0.015,0.2,'#c9d4f0',0.5,0.05,0,tst).rotation.z=Math.PI/2;
 // rolos de fio de cores diferentes (com etiqueta de preço sem valor)
 const tagT=tex(T,256,160,(g,w,h)=>{g.fillStyle='#fffbe8';g.fillRect(0,0,w,h);g.strokeStyle='#c9a64a';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#10151f';g.font='900 92px Arial';g.textAlign='center';g.fillText('R$',w/2,h*0.68);g.fillStyle='#c93a3a';g.beginPath();g.arc(26,26,10,0,7);g.fill()});
 W.rolls=[['#c93a3a',0.15,-1.35],['#2f6fd6',0.12,-0.45],['#22252b',0.17,0.45],['#2e9e4f',0.13,1.35]].map(([col,tr,x],i)=>{const g=new T.Group();g.position.set(x,BT,1.25+(i%2)*0.25);scene.add(g);
  const r=new T.Mesh(new T.TorusGeometry(0.33,tr,14,40),M(col,{roughness:.42}));r.rotation.x=Math.PI/2;r.position.y=tr;r.castShadow=true;r.receiveShadow=true;g.add(r);
  const r2=new T.Mesh(new T.TorusGeometry(0.33,tr*0.85,14,40),M(col,{roughness:.42}));r2.rotation.x=Math.PI/2;r2.position.y=tr*2.4;r2.castShadow=true;g.add(r2);
  const tg=new T.Mesh(new T.PlaneGeometry(0.34,0.21),new T.MeshStandardMaterial({map:tagT,roughness:.6}));tg.position.set(0.0,tr*3.1+0.13,0.35);tg.rotation.x=-0.5;g.add(tg);
  const str=box(0.01,0.16,0.01,'#ddd',0,tr*3.1+0.24,0.3,g,{},false);return g});

 // ---------- chuveiro elétrico (sem marca) ----------
 const white=M('#f1f2f4',{roughness:.3});
 const arm=new T.Mesh(new T.CylinderGeometry(0.075,0.075,0.6,20),white);arm.rotation.x=Math.PI/2;arm.position.set(SX,1.3,-0.33);arm.castShadow=true;scene.add(arm);
 const elb=new T.Mesh(new T.SphereGeometry(0.085,20,14),white);elb.position.set(SX,1.3,SZ);scene.add(elb);
 const down=new T.Mesh(new T.CylinderGeometry(0.075,0.075,0.34,20),white);down.position.set(SX,1.13,SZ);down.castShadow=true;scene.add(down);
 const flange=new T.Mesh(new T.CylinderGeometry(0.14,0.14,0.04,24),white);flange.rotation.x=Math.PI/2;flange.position.set(SX,1.3,-0.6);scene.add(flange);
 const prof=[[0,1.0],[0.3,1.0],[0.4,0.985],[0.445,0.95],[0.52,0.62],[0.595,0.5],[0.62,0.465],[0.605,0.43],[0.4,0.425],[0,0.425]].map(([r,y])=>new T.Vector2(r,y-0.25));
 const body=new T.Mesh(new T.LatheGeometry(prof,64),white);body.position.set(SX,0,SZ);body.castShadow=true;body.receiveShadow=true;scene.add(body);
 const holesT=tex(T,256,256,(g,w,h)=>{g.fillStyle='#d9dce2';g.fillRect(0,0,w,h);g.fillStyle='#6b7080';for(let r=20;r<120;r+=18)for(let a=0;a<6.28;a+=12/r){g.beginPath();g.arc(128+r*Math.cos(a),128+r*Math.sin(a),3,0,7);g.fill()}});
 const plate=new T.Mesh(new T.CircleGeometry(0.56,48),new T.MeshStandardMaterial({map:holesT,roughness:.5}));plate.rotation.x=Math.PI/2;plate.position.set(SX,0.17,SZ);scene.add(plate);
 // seletor de temperatura
 const sel=rbox(0.08,0.16,0.08,0.03,'#3a3f4a');sel.position.set(SX+0.5,0.43,SZ+0.12);sel.rotation.z=-0.35;scene.add(sel);
 // etiqueta curva com a potência
 const labT=tex(T,512,256,(g,w,h)=>{g.fillStyle='#f7f7f2';g.fillRect(0,0,w,h);g.strokeStyle='#10151f';g.lineWidth=12;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#10151f';g.textAlign='center';g.font='800 44px Arial';g.fillText('POTÊNCIA',w/2,62);g.font='900 112px Arial';g.fillText('5.500 W',w/2,170);g.font='800 46px Arial';g.fillStyle='#3a4152';g.fillText('220 V~',w/2,230)});
 const lab=new T.Mesh(new T.CylinderGeometry(0.47,0.512,0.2,24,1,true,-0.62,1.24),new T.MeshStandardMaterial({map:labT,roughness:.5}));lab.position.set(SX,0.51,SZ);scene.add(lab);

 // ---------- quadrinho com disjuntor bipolar ----------
 const qd=new T.Group();qd.position.set(...QD);scene.add(qd);
 qd.add(rbox(0.78,0.86,0.22,0.05,'#e6e9ef',{roughness:.4}));box(0.62,0.24,0.04,'#b9c1cf',0,0.0,0.12,qd,{metalness:.6});
 const dj=rbox(0.36,0.6,0.2,0.03,'#f2f4f8',{roughness:.32});dj.position.set(0,0,0.2);qd.add(dj);
 const djT=tex(T,256,128,(g,w,h)=>{g.fillStyle='#f2f4f8';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 34px Arial';g.textAlign='center';g.fillText('I  ON',w/2,48);g.fillStyle='#3a4152';g.font='700 26px Arial';g.fillText('O  OFF',w/2,96)});
 const djl=new T.Mesh(new T.PlaneGeometry(0.3,0.15),new T.MeshBasicMaterial({map:djT}));djl.position.set(0,0.2,0.302);qd.add(djl);
 W.lever=new T.Group();W.lever.position.set(0,-0.02,0.31);qd.add(W.lever);box(0.22,0.14,0.08,'#101319',0,0.0,0.02,W.lever,{roughness:.35});W.lever.rotation.x=-0.5;W.lever.position.y=0.05;
 [-0.12,0.12].forEach(x=>{const s=cyl(0.022,0.02,'#c0c6d0',x,-0.25,0.3,qd,12,{metalness:.7});s.rotation.x=Math.PI/2});

 // ---------- par de fios finos (capa que esquenta e derrete) ----------
 W.fine=[];
 [[0.032,'#1d1f25'],[-0.032,'#2f6fd6']].forEach(([o,col],k)=>{
  const curve=finePath(T,o),SEG=420,RAD=12,r=0.026,hu=uAtX(curve,HX+k*0.1);
  const geo=new T.TubeGeometry(curve,SEG,r,RAD,false);
  const cv=document.createElement('canvas');cv.width=512;cv.height=4;const mapT=new T.CanvasTexture(cv);
  const ce=document.createElement('canvas');ce.width=512;ce.height=4;const emT=new T.CanvasTexture(ce);
  const mat=new T.MeshStandardMaterial({map:mapT,emissiveMap:emT,emissive:new T.Color('#ffffff'),emissiveIntensity:1,roughness:.42,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=true;scene.add(mesh);
  // capa derretida: vértices perto do ponto quente incham e escorrem; faces da frente somem (a capa abre)
  const mg=geo.clone(),P=mg.attributes.position,P0=Float32Array.from(P.array),P1=Float32Array.from(P.array);
  const wOf=i=>Math.exp(-Math.pow((i/SEG-hu)/0.022,2)),cen=new T.Vector3(),v=new T.Vector3();
  const nz=(a,b)=>0.5+0.5*Math.sin(a*12.9898+b*78.233)*Math.cos(a*3.1+b*1.7);
  for(let i=0;i<=SEG;i++){const w=wOf(i);if(w<0.02)continue;curve.getPointAt(i/SEG,cen);
   for(let j=0;j<=RAD;j++){const vi=i*(RAD+1)+j;v.set(P0[vi*3],P0[vi*3+1],P0[vi*3+2]).sub(cen);const n=nz(i*0.37,j);
    const s=1+w*(0.55+0.7*n);v.multiplyScalar(s);if(v.y<0)v.y-=0.05*w*w*(0.4+n);v.z+=0.012*w;P1[vi*3]=cen.x+v.x;P1[vi*3+1]=cen.y+v.y;P1[vi*3+2]=cen.z+v.z}}
  const idx=geo.index.array,keep=[];
  for(let f=0;f<idx.length;f+=3){const a=idx[f],b=idx[f+1],cc=idx[f+2];const ia=Math.floor(a/(RAD+1)),ja=a%(RAD+1);const w=wOf(ia);
   const dz=P0[a*3+2]-curve.getPointAt(ia/SEG).z,dy=P0[a*3+1]-curve.getPointAt(ia/SEG).y;
   const open=w>0.35&&(dz>-0.004||dy>0.012)&&nz(ia*0.21,ja*0.5)>0.18*(1-w);if(!open)keep.push(a,b,cc)}
  mg.setIndex(keep);
  const cm=document.createElement('canvas');cm.width=512;cm.height=4;const mm=cm.getContext('2d');
  for(let x=0;x<512;x++){const w=Math.exp(-Math.pow((x/512-hu)/0.05,2));const base=new T.Color(col).lerp(new T.Color('#ff8a3a'),0.35*Math.exp(-Math.pow((x/512-hu)/0.12,2))).lerp(new T.Color('#1a120c'),clamp01(w*1.3));mm.fillStyle='#'+base.getHexString();mm.fillRect(x,0,1,4)}
  const ceM=document.createElement('canvas');ceM.width=512;ceM.height=4;const em2=ceM.getContext('2d');
  for(let x=0;x<512;x++){const d=Math.abs(x/512-hu);const w=Math.exp(-Math.pow((d-0.03)/0.012,2))+0.4*Math.exp(-Math.pow(d/0.015,2));const cl=new T.Color('#ff5a10').multiplyScalar(clamp01(w));em2.fillStyle='#'+cl.getHexString();em2.fillRect(x,0,1,4)}
  const mmat=new T.MeshStandardMaterial({map:new T.CanvasTexture(cm),emissiveMap:new T.CanvasTexture(ceM),emissive:new T.Color('#ffffff'),emissiveIntensity:0,roughness:.75,side:T.DoubleSide});
  const melted=new T.Mesh(mg,mmat);melted.castShadow=true;melted.visible=false;scene.add(melted);
  // cobre por dentro
  const core=new T.Mesh(new T.TubeGeometry(curve,200,r*0.55,8,false),M('#d9823b',{metalness:.85,roughness:.3,emissive:'#ff4a10',emissiveIntensity:0}));scene.add(core);
  W.fine.push({curve,mesh,mat,cv,ce,mapT,emT,col,hu,melted,mmat,mg,P0,P1,core,key:null,mk:null});
 });
 // terra (verde, não esquenta)
 {const curve=finePath(T,-0.1);scene.add(Object.assign(new T.Mesh(new T.TubeGeometry(curve,300,0.026,10,false),M('#2e9e4f',{roughness:.42})),{castShadow:true}))}
 // fuligem na parede atrás do ponto quente
 const sootT=tex(T,256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h*0.62,4,w/2,h*0.55,w/2);gr.addColorStop(0,'rgba(10,8,6,.85)');gr.addColorStop(1,'rgba(10,8,6,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 W.soot=new T.Mesh(new T.PlaneGeometry(0.9,1.1),new T.MeshBasicMaterial({map:sootT,transparent:true,depthWrite:false,opacity:0}));W.soot.position.set(HX+0.05,WY+0.32,-0.612);scene.add(W.soot);

 // ---------- par de fios grossos (passo 3), desenhado aos poucos ----------
 W.thick=[[0.06,'#1d1f25'],[-0.06,'#2f6fd6']].map(([o,col])=>{const curve=thickPath(T,o);const g=new T.TubeGeometry(curve,300,0.052,14,false);const m=new T.Mesh(g,M(col,{roughness:.4}));m.castShadow=true;m.receiveShadow=true;m.visible=false;scene.add(m);return {m,g,n:g.index.count}});

 // pontos de corrente no fio fino
 W.dots=[];W.fine.forEach(f=>{for(let k=0;k<8;k++){const m=new T.Mesh(new T.SphereGeometry(0.028,10,8),new T.MeshBasicMaterial({color:'#ffe066',transparent:true}));m.visible=false;scene.add(m);W.dots.push({m,f,k})}});
 // ondas de calor e fumaça leve (sem fogo)
 const heatTex=tex(T,64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,'rgba(255,140,40,0.9)');gr.addColorStop(1,'rgba(255,90,20,0)');g.strokeStyle=gr;g.lineWidth=7;g.beginPath();for(let y=h;y>=0;y-=4){const x=w/2+Math.sin(y/22)*14;y===h?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()});
 W.heat=[...Array(9)].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(0.12,0.5),new T.MeshBasicMaterial({map:heatTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));scene.add(m);return m});
 const smokeT=tex(T,128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(200,200,200,.8)');gr.addColorStop(1,'rgba(200,200,200,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 W.smoke=[...Array(9)].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(0.45,0.45),new T.MeshBasicMaterial({map:smokeT,transparent:true,depthWrite:false,opacity:0}));scene.add(m);return m});

 // ---------- quadro branco (a conta) ----------
 const bd=new T.Group();bd.position.set(...BD);scene.add(bd);
 bd.add(rbox(1.62,2.12,0.06,0.04,'#b9c1cf',{metalness:.6,roughness:.35}));
 W.bcv=document.createElement('canvas');W.bcv.width=768;W.bcv.height=1024;W.btex=new T.CanvasTexture(W.bcv);W.btex.anisotropy=4;W.bkey=null;
 const bf=new T.Mesh(new T.PlaneGeometry(1.5,2.0),new T.MeshStandardMaterial({map:W.btex,roughness:.25}));bf.position.z=0.035;bd.add(bf);
 box(1.4,0.05,0.12,'#b9c1cf',0,-1.09,0.07,bd,{metalness:.6});const mk=cyl(0.025,0.3,'#1f4fd1',-0.3,-1.04,0.09,bd,12);mk.rotation.z=Math.PI/2;

 // ---------- tabela de bolso (placa plastificada na parede) ----------
 W.ccv=document.createElement('canvas');W.ccv.width=1024;W.ccv.height=800;W.ctex=new T.CanvasTexture(W.ccv);W.ctex.anisotropy=8;W.ckey=null;
 W.card=new T.Group();scene.add(W.card);
 W.card.add(rbox(1.86,1.46,0.05,0.06,'#ffc400',{roughness:.35}));
 const cf=new T.Mesh(new T.PlaneGeometry(1.78,1.39),new T.MeshBasicMaterial({map:W.ctex}));cf.position.z=0.03;W.card.add(cf);
 [-0.8,0.8].forEach(x=>{const s=cyl(0.025,0.02,'#c0c6d0',x,0.62,0.04,W.card,12,{metalness:.7});s.rotation.x=Math.PI/2});
 W.card.visible=false;

 // ---------- texto grande no topo + contagem ----------
 const st=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:30px;width:1020px;top:250px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.04;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:6px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal}#bn .y{color:#ffc400}#bn .o{color:#ff7a2a}
 #cd{position:absolute;left:390px;top:560px;width:300px;height:300px;z-index:7;border-radius:50%;background:rgba(11,15,26,.78);border:12px solid #ff7a2a;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:210px;color:#fff;opacity:0;box-shadow:0 10px 0 rgba(0,0,0,.35)}`;document.head.appendChild(css);
 W.bn=document.createElement('div');W.bn.id='bn';st.appendChild(W.bn);W.bnKey='';
 W.cd=document.createElement('div');W.cd.id='cd';st.appendChild(W.cd);
}
// calor da capa: mapa de cor e de brilho ao longo do fio (concentrado no ponto quente)
function paintHeat(f,heat){const k=Math.round(heat*120);if(k===f.key)return;f.key=k;const T=W.T;
 const g=f.cv.getContext('2d'),e=f.ce.getContext('2d'),base=new T.Color(f.col),hot=new T.Color('#ff7a1a'),hot2=new T.Color('#ffc070');
 for(let x=0;x<512;x++){const u=x/512,w=0.3+0.7*Math.exp(-Math.pow((u-f.hu)/0.14,2)),h=clamp01(heat*w);
  const c=base.clone().lerp(hot,clamp01(h*1.25));if(h>0.75)c.lerp(hot2,(h-0.75)*1.6);g.fillStyle='#'+c.getHexString();g.fillRect(x,0,1,4);
  const ec=new T.Color('#ff5a10').multiplyScalar(clamp01((h-0.15)*0.9));e.fillStyle='#'+ec.getHexString();e.fillRect(x,0,1,4)}
 f.mapT.needsUpdate=true;f.emT.needsUpdate=true}
function setMelt(f,m){const k=Math.round(m*40);if(k===f.mk)return;f.mk=k;const P=f.mg.attributes.position.array;for(let i=0;i<P.length;i++)P[i]=lerp(f.P0[i],f.P1[i],m);f.mg.attributes.position.needsUpdate=true;f.mg.computeVertexNormals()}
// quadro branco: linhas [texto, cor, inicio, fim]
function boardRows(E){return [['W ÷ V = A','#1f3fb8',E.divida-0.1,E.divida+0.6],['5.500 W ÷ 220 V','#10151f',E.tensao,E.volts3+0.3],['= 25 A','#d42020',E.resultado,E.resultado+0.7]]}
function drawBoard(t,E,clear){const rows=boardRows(E);const parts=rows.map(([s,col,a,b])=>clear?'':s.slice(0,Math.round(s.length*clamp01((t-a)/(b-a)))));
 const key=parts.join('|');if(key===W.bkey)return;W.bkey=key;
 const g=W.bcv.getContext('2d'),w=768,h=1024;g.fillStyle='#f5f7fa';g.fillRect(0,0,w,h);g.fillStyle='rgba(150,160,180,.12)';for(let i=0;i<5;i++)g.fillRect(40+i*140,30+i*170,260,18);
 g.textAlign='left';rows.forEach(([s,col],i)=>{const txt=parts[i];if(!txt)return;const big=i===2;let fs=big?150:104;g.font=`900 ${fs}px Arial`;const full=g.measureText(s).width;if(full>700){fs=Math.floor(fs*700/full);g.font=`900 ${fs}px Arial`}
  const x=(w-g.measureText(s).width)/2;const y=[240,520,830][i];g.fillStyle=col;g.fillText(txt,x,y);if(big&&txt===s){g.strokeStyle='#d42020';g.lineWidth=9;g.beginPath();g.ellipse(w/2,y-52,270,110,0,0,7);g.stroke()}});
 g.strokeStyle='rgba(16,21,31,.25)';g.lineWidth=4;g.beginPath();g.moveTo(60,345);g.lineTo(w-60,345);g.moveTo(60,630);g.lineTo(w-60,630);g.stroke();
 W.btex.needsUpdate=true}
// tabela de bolso: linhas aparecem na hora da fala
function drawCard(n){if(n===W.ckey)return;W.ckey=n;const g=W.ccv.getContext('2d'),w=1024,h=800;
 g.fillStyle='#fdfcf6';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.fillRect(0,0,w,150);g.fillStyle='#ffc400';g.font='900 78px Arial';g.textAlign='center';g.fillText('TABELA DE BOLSO',w/2,104);
 g.fillStyle='#5a6070';g.font='800 34px Arial';g.textAlign='left';g.fillText('CIRCUITO',50,205);g.textAlign='right';g.fillText('FIO MÍNIMO',w-50,205);
 const R=[['ILUMINAÇÃO','1,5 mm²','#10151f'],['TOMADAS','2,5 mm²','#10151f'],['CHUVEIRO:','CALCULE W ÷ V','#d42020']];
 R.forEach(([a,b,col],i)=>{const y=330+i*190;g.strokeStyle='rgba(16,21,31,.18)';g.lineWidth=4;g.beginPath();g.moveTo(40,y-118);g.lineTo(w-40,y-118);g.stroke();if(i>=n)return;
  g.fillStyle='#10151f';g.textAlign='left';g.font='900 '+(i===2?66:76)+'px Arial';g.fillText(a,50,y);g.fillStyle=col;g.textAlign='right';g.font='900 '+(i===2?60:92)+'px Arial';g.fillText(b,w-50,y+4)});
 W.ctex.needsUpdate=true}
function shots(c){const {N,E}=c,tEnd=N[8];
 const P0=[[-0.35,0.95,3.3],[-0.75,1.05,-0.45]];
 const WIDE=[[0.3,-0.3,10.6],[0.1,-0.7,0]];
 const BRD=[[2.35,-0.6,4.1],[2.55,-0.7,-0.55]];
 const row=(k,z)=>{const y=BD[1]+1.0-[240,520,830][k]/1024*2.0+0.12;return [[2.45,y+0.12,z],[2.55,y,-0.55]]};
 const CARD=[[CD[0],CD[1]-0.12,2.5],[CD[0],CD[1]-0.12,-0.52]];
 const sp=c.TL.ST[6]+c.TL.DU[6];
 return [
  [0,               P0,0.3],                                            // gancho: fio fino no chuveiro, esquentando
  [1.55,            [[0.05,1.3,1.75],[HX,WY-0.02,-0.55]],0.16],        // close no ponto quente
  [N[1]+0.02,       [[0.0,-1.5,4.3],[0,-2.75,1.25]],0.1],              // rolos de cores diferentes
  [E.cor-0.2,       [[-1.3,-2.25,2.9],[-0.9,-2.85,1.3]],0.12],
  [E.preco-0.25,    [[0.7,-2.35,2.7],[0.5,-2.75,1.45]],0.12],          // etiqueta R$
  [E.corrente1-0.3, [[0.6,1.25,3.6],[-0.2,1.3,-0.5]],0.12],            // corrente no fio
  [N[2]+0.02,       WIDE,0.06],                                         // 1/4 (geral)
  [E.potencia-0.35, [[-1.05,0.75,2.5],[SX,0.6,SZ]],0.12],               // chuveiro
  [E.etiqueta+0.25, [[SX+0.12,0.55,1.55],[SX,0.5,SZ+0.3]],0.12],        // etiqueta 5.500 W
  [N[3]+0.02,       BRD,0.1],                                           // 2/4 quadro
  [E.tensao-0.15,   row(1,2.7),0.1],
  [E.resultado-0.2, [[2.45,BD[1]-0.5,2.0],[2.55,BD[1]-0.6,-0.55]],0.1],
  [E.corrente3+0.05,[[0.35,1.6,2.4],[HX,WY,-0.55]],0.12],               // fio no limite
  [N[4]-0.05,       [[-0.05,1.55,1.35],[HX,WY-0.02,-0.55]],0.14],      // DERRETE
  [N[5]+0.02,       [[0.0,0.8,4.7],[-0.1,1.1,-0.5]],0.08],              // 3/4 parede inteira
  [E.escolha-0.1,   [[-0.9,0.95,2.5],[-0.6,1.15,-0.5]],0.1],            // fio grosso sendo desenhado
  [E.corrente5-0.45,[[0.55,1.05,2.1],[0.3,1.15,-0.55]],0.1],
  [E.disjuntor-0.3, [[1.55,1.85,2.3],[QD[0],QD[1]-0.05,-0.5]],0.12],   // disjuntor
  [E.aparelho-0.35, [[-0.9,0.45,2.9],[SX,0.6,SZ]],0.1],                 // não o aparelho
  [N[6]+0.02,       [[CD[0]+0.3,CD[1]+0.3,6.2],[CD[0],CD[1]-0.1,-0.5]],0.1],   // 4/4 tabela cai
  [E.iluminacao-0.25,[[CD[0]-0.3,CD[1]+0.25,2.0],[CD[0]-0.1,CD[1]+0.15,-0.52]],0.08],
  [E.tomadas-0.25,  [[CD[0]+0.35,CD[1]-0.05,2.0],[CD[0]+0.1,CD[1]-0.1,-0.52]],0.08],
  [E.milimetros-0.3,[[CD[0]+0.25,CD[1]-0.15,2.3],[CD[0]+0.2,CD[1]-0.15,-0.52]],0.06],
  [sp+0.05,         CARD,0],                                            // PAUSA: tabela parada e legível
  [N[7]+0.02,       [[0.35,1.65,1.9],[HX,WY,-0.55]],0.1],               // alerta: capa derretida
  [E.esquenta-0.2,  [[-0.85,1.15,1.6],[HX,WY,-0.55]],0.1],
  [E.capa-0.3,      [[-0.1,1.5,1.05],[HX,WY-0.03,-0.56]],0.1],
  [E.incendio-0.35, [[0.5,1.2,3.4],[-0.3,1.3,-0.5]],0.08],
  [tEnd,            WIDE,0.05],
  [tEnd+2.0,        [[0.9,0.3,7.6],[-0.2,0.4,-0.3]],0.06],
  [1e9,             WIDE,0]]}
function camAt(c,t){const S=shots(c);let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.6*(u-0.5):0)),l}};
 const cur=at(i,t);if(i===0)return cur;const prev=at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/0.45));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
const ZOOM=1.7;
function camPose(c,tv){const r=camPose0(c,tv);return {p:r.p.map((v,j)=>r.l[j]+(v-r.l[j])*ZOOM),l:r.l}}
function camPose0(c,tv){const tF=c.N[c.N.length-1],L0=tF-2.6,L1=tF-0.45;
 if(tv<L0)return camAt(c,tv);const a=camAt(c,L0),b=camAt(c,0),k=ease3(clamp01((tv-L0)/(L1-L0)));
 return {p:a.p.map((v,j)=>lerp(v,b.p[j],k)),l:a.l.map((v,j)=>lerp(v,b.l[j],k))}}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera,TL}=c,T=THREE,tEnd=N[8],tF=N[N.length-1],tR=tF-2.6;
 const tv=(t>=FREEZE&&t<N[1])?FREEZE:t;          // congela a imagem do gancho
 const cp=camPose(c,tv);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 const meltT=TL.ST[4]+0.28,melted=t>=meltT&&t<tR+0.15,alert=t>=N[7]&&t<tEnd;
 const sp=TL.ST[6]+TL.DU[6];
 // calor (0 a 1)
 let heat;
 if(t<N[1])heat=0.12+0.68*seg(tv,0,FREEZE);
 else if(t<meltT)heat=0.8+0.2*seg(t,N[1],meltT-0.2);
 else if(t<tR)heat=1;
 else heat=lerp(0.6,0.12,seg(t,tR,tR+0.15));
 if(t>=tR+0.15)heat=0.12;
 const m=melted?clamp01((t-meltT)/0.55):0;
 const glowM=melted?(alert?0.55+0.2*Math.sin(t*7):lerp(1,0.25,seg(t,meltT+0.3,meltT+3))):0;
 W.fine.forEach(f=>{paintHeat(f,Math.min(heat,0.999));f.mesh.visible=!melted;f.melted.visible=melted;if(melted){setMelt(f,0.3+0.7*ease3(m));f.mmat.emissiveIntensity=glowM*1.4}
  f.core.material.emissiveIntensity=melted?glowM*0.9:0});
 W.soot.material.opacity=melted?0.75*seg(t,meltT,meltT+1.5):0;
 W.glow.intensity=melted?glowM*1.6:clamp01(heat-0.2)*1.5;
 const tw=tv;   // tempo visual (congelado no gancho)
 W.heat.forEach((mm,i)=>{const k=((tw*0.6+i/W.heat.length)%1);mm.position.set(HX-0.5+((i*0.37)%1)*1.0+Math.sin(i*2.3+tw*2)*0.04,WY+0.12+k*0.55,-0.45);mm.material.opacity=(!melted&&heat>0.45?heat:0)*0.5*Math.sin(k*Math.PI);mm.lookAt(camera.position)});
 const smk=melted?(alert?0.7:Math.max(seg(t,meltT,meltT+0.4)*(1-0.85*seg(t,meltT+1.2,meltT+3.5)),0)):0;
 W.smoke.forEach((mm,i)=>{const k=((t*0.25+i/W.smoke.length)%1);mm.position.set(HX+0.05+Math.sin(i*1.7+t*0.8)*0.15*k,WY+0.1+k*1.3,-0.4+0.1*k);mm.scale.setScalar(0.4+k*1.3);mm.material.opacity=smk*0.3*Math.sin(k*Math.PI);mm.lookAt(camera.position)});
 if(t>=meltT&&t<meltT+0.5)c.shake=0.5;
 // corrente correndo (gancho e "corrente")
 const fl=t<N[1]?seg(tv,0.3,0.9):((t>=E.corrente1-0.2&&t<N[2]+0.2)||(t>=E.corrente3-0.1&&t<meltT))?1:0;
 W.dots.forEach(({m:mm,f,k})=>{if(!fl||melted){mm.visible=false;return}const u=((tw*0.22+k/8)%1);mm.position.copy(f.curve.getPointAt(u));mm.visible=true;mm.material.opacity=fl});
 // fio grosso desenhado aos poucos (some no fim do loop)
 const dr=seg(t,E.escolha-0.1,E.aguente+0.5)*(1-seg(t,tR,tR+0.9));
 W.thick.forEach(({m:mm,g,n})=>{mm.visible=dr>0.005;g.setDrawRange(0,Math.floor(n*dr/6)*6)});
 // disjuntor: alavanca pisca de leve quando é citado
 const pulse=(t>=E.disjuntor&&t<E.disjuntor+0.6)?Math.sin((t-E.disjuntor)/0.6*Math.PI):0;W.lever.scale.setScalar(1+0.25*pulse);
 // quadro e tabela
 drawBoard(t,E,t>=tR);
 const nrow=t<E.iluminacao?0:t<E.tomadas?1:t<E.milimetros+0.4?2:3;drawCard(nrow);
 const cIn=clamp01((t-N[6]-0.1)/0.5),cOut=seg(t,tR,tR+0.6);W.card.visible=t>=N[6]+0.1&&t<tR+0.6;
 const ce=1-Math.pow(1-cIn,3);W.card.position.set(CD[0],CD[1]+(1-ce)*2.2+cOut*3.2+(cIn>=1&&t<N[6]+1.2?0.03*Math.sin((t-N[6]-0.6)*16)*Math.exp(-(t-N[6]-0.6)*6):0),CD[2]);W.card.rotation.z=(1-ce)*0.2;
 // ---------- rótulos 3D ----------
 const Lb=(id,txt,pos,bg,fg,on,t0)=>c.label(id,txt,pos,{bg,fg,a:on?seg(t,t0,t0+0.2):0,s:eob((t-t0)/0.3)});
 const V3=(x,y,z)=>new T.Vector3(x,y,z),HP=V3(HX,WY+0.35,-0.4);
 Lb('cor','NÃO É A COR',V3(-0.9,-2.3,1.3),'#fff','#10151f',t>=E.cor&&t<E.preco-0.3,E.cor);
 Lb('pre','NEM O PREÇO',V3(0.5,-2.35,1.5),'#fff','#10151f',t>=E.preco&&t<E.corrente1-0.35,E.preco);
 Lb('cor1','CORRENTE',V3(-0.2,WY+0.3,-0.4),'#ffe066','#10151f',t>=E.corrente1&&t<N[2]-0.05,E.corrente1);
 Lb('w','5.500 W',V3(SX,0.95,0.3),'#fff','#10151f',t>=E.potencia+0.1&&t<N[3]-0.05,E.potencia+0.1);
 Lb('a25','25 A',HP,'#ff3b3b','#fff',t>=E.corrente3+0.3&&t<meltT-0.05,E.corrente3+0.3);
 Lb('der','DERRETEU',V3(HX,WY-0.3,-0.4),'#ff3b3b','#fff',t>=meltT&&t<N[5]-0.05,meltT);
 Lb('gro','FIO MAIS GROSSO',V3(0.25,0.8,-0.4),'#2fe07a','#0b0f1a',t>=E.aguente&&t<E.disjuntor-0.35,E.aguente);
 Lb('pro','PROTEGE O FIO',V3(QD[0],QD[1]-0.65,-0.3),'#ffc400','#10151f',t>=E.protege&&t<E.aparelho-0.4,E.protege);
 Lb('apa','NÃO O APARELHO',V3(SX,1.05,0.2),'#5a5f6b','#fff',t>=E.aparelho&&t<N[6]-0.05,E.aparelho);
 Lb('esq','ESQUENTA',HP,'#ff8a2a','#fff',t>=E.esquenta&&t<E.capa-0.3,E.esquenta);
 Lb('cap','CAPA DERRETIDA',V3(HX,WY-0.3,-0.4),'#ff3b3b','#fff',t>=E.capa&&t<E.incendio-0.35,E.capa);
 Lb('inc','RISCO DE INCÊNDIO',V3(HX,WY+0.6,-0.4),'#ff3b3b','#fff',t>=E.incendio&&t<tEnd-0.05,E.incendio);
 // ---------- texto grande no topo ----------
 const n=(k,s)=>`<span class="n">${k}/4</span>${s}`,cover='ESSE FIO VAI<br><span class="o">DERRETER</span>';
 let bn='',bc='#fff',bs=96;
 if(t<N[1]||t>=tF-0.75){bn=cover;bs=118}
 else if(t<N[2]){bn=t>=E.corrente1?'É A <span class="y">CORRENTE</span>':t>=E.preco?'NEM O PREÇO':'NÃO É A COR'}
 else if(t<N[3])bn=n(1,'WATTS');
 else if(t<N[4])bn=t>=E.resultado-0.2?'':n(2,'W ÷ V = A');
 else if(t<N[5]){bn=t>=meltT?'NÃO AGUENTOU!':'O FIO FINO...';bc=t>=meltT?'#ff3b3b':'#fff';bs=104}
 else if(t<N[6]){bn=t>=E.disjuntor?'DISJUNTOR <span class="y">PROTEGE O FIO</span>':n(3,'FIO > CORRENTE');bs=t>=E.disjuntor?68:80}
 else if(t<N[7])bn=t>=sp?'':n(4,'TABELA');
 else if(t<tEnd){bn='⚠ ALERTA';bc='#ff3b3b';bs=110}
 const kk=bn+bc;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bc;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0);W.bn.style.opacity=bn?1:0;W.bn.style.transform=`scale(${(t<0.05||t>=tF-0.75)?1:0.8+0.2*eob(since/0.22)})`;
 // contagem 3, 2, 1 (congela no 1)
 let cd='',cs=1;
 if(t<N[1]){const k=t<1?3:t<2?2:1;cd=String(k);cs=k===3?1:0.75+0.25*eob((tv-(3-k))/0.25)}
 else if(t>=tF-0.5){cd='3';cs=1}
 W.cd.textContent=cd;W.cd.style.opacity=cd?1:0;W.cd.style.transform=`scale(${cs})`;W.cd.style.borderColor=(t>=FREEZE&&t<N[1])?'#7fc4ff':'#ff7a2a';
 // pausa sem fala: legenda escondida
 if(t>=sp+0.1&&t<N[7])c.capHide=true;
 // efeitos
 if(t>=FREEZE&&t<FREEZE+0.25)c.doFlash(FREEZE,0.22,0.25,'#ffffff');
 if(t>=meltT&&t<meltT+0.35)c.doFlash(meltT,0.3,0.35,'#ff6a2a');
 if(t>=N[7]&&t<N[7]+0.35){c.doFlash(N[7],0.25,0.35,'#ff3b3b');c.shake=Math.max(c.shake,0.4)}
 c.vig=(t>=FREEZE&&t<N[1])?0.55:alert?0.5:0.3;
}
return{init,render,keywords,brand:'full'}})();
