// Cena 3D "Pode ligar vários aparelhos no benjamim?" (estilo QDC, bancada realista).
// Tomada de embutir na parede perfurada com benjamim (adaptador T) lotado de plugues, três aparelhos na bancada
// (fritadeira 1500 W, micro-ondas 1200 W, sanduicheira 800 W = 3500 W), quadro branco com a conta escrita,
// quadrinho de disjuntores (alerta) e barra de limite (segredo). Peças sem marca.
window.SCENE=(function(){
let W={};
const keywords=['benjamim','tomada','watts','potência','etiqueta','some','tensão','volts','corrente','amperes','dezesseis','compare','passou','alerta','quente','queimado','disjuntor','eletricista','segredo','divide','limite','elétrica'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
const BT=-3.025;                          // topo da bancada
const OY=-1.63,OZ=-0.58;                  // tomada (centro do furo) e face da parede
const BJ=[0,OY,-0.32];                    // centro do benjamim
const BD=[2.55,-0.75,-0.55];              // quadro branco
const QD=[-2.6,-0.35,-0.5];               // quadrinho de disjuntores
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',15,32);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,16);fill.position.set(-4,1,5);scene.add(fill);
 W.glow=new T.PointLight('#ff6a1a',0,2.2);W.glow.position.set(0,OY,0.1);scene.add(W.glow);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 function rgeo(w,h,d,r){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:d-0.03,bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);return g}
 function rbox(w,h,d,r,col,o={}){const m=new T.Mesh(rgeo(w,h,d,r),M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 const radd=(p,m,x,y,z)=>{m.position.set(x,y,z);p.add(m);return m};
 // deforma uma geometria como plástico derretido (escorre para baixo, ondula)
 function melt(geo,h,amt){const g=geo.clone();const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const low=clamp01(0.5-y/h);
  p.setY(i,y-amt*low*low*(0.55+0.45*Math.sin(x*9+1.3))-0.02*amt*Math.sin(x*14+y*6));p.setZ(i,z+0.05*amt*Math.sin(x*11+y*9)*(0.4+low));p.setX(i,x*(1+0.08*amt*low))}g.computeVertexNormals();return g}

 // ---------- bancada (parede perfurada + madeira + ferramentas) ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(5,5);
 const wall=new T.Mesh(new T.PlaneGeometry(16,12),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.0,-0.62);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+Math.random()*40},${40+Math.random()*25},20,${0.12+Math.random()*0.15})`;g.fillRect(0,Math.random()*h,w,1+Math.random()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(12,0.25,4.5),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,-3.15,1.55);bench.receiveShadow=true;scene.add(bench);
 box(12,1.4,0.3,'#2a2f3b',0,-3.95,3.7);
 box(2.4,0.1,0.5,'#8a5a2f',-0.4,0.85,-0.35);cyl(0.22,0.5,'#2a2f3b',-1.1,1.2,-0.3,scene,20);const rl=new T.Mesh(new T.TorusGeometry(0.26,0.11,10,28),M('#e03c3c'));rl.position.set(0.1,1.15,-0.3);rl.castShadow=true;scene.add(rl);
 const tool=new T.Group();tool.position.set(-2.7,BT+0.05,2.3);tool.rotation.y=0.4;scene.add(tool);cyl(0.07,0.7,'#ff8a3d',0,0.07,0,tool).rotation.z=Math.PI/2;cyl(0.02,0.7,'#c9d4f0',0.55,0.07,0,tool).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(2.75,BT+0.06,2.5);pl.rotation.y=-0.5;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl);
 const roll=new T.Mesh(new T.TorusGeometry(0.35,0.16,10,28),M('#22252b'));roll.rotation.x=Math.PI/2;roll.position.set(3.4,BT+0.13,0.9);roll.castShadow=true;scene.add(roll);const roll2=roll.clone();roll2.material=M('#4aa8ff');roll2.position.set(-3.3,BT+0.13,0.9);scene.add(roll2);
 const tst=new T.Group();tst.position.set(1.7,BT+0.04,2.75);tst.rotation.y=0.3;scene.add(tst);cyl(0.05,0.8,'#ffc400',0,0.05,0,tst).rotation.z=Math.PI/2;cyl(0.015,0.2,'#c9d4f0',0.5,0.05,0,tst).rotation.z=Math.PI/2;

 // ---------- tomada de embutir 2P+T, 10 A ----------
 const sockT=tex(T,128,128,(g,w,h)=>{g.fillStyle='#e9ebef';g.fillRect(0,0,w,h);g.fillStyle='#d3d6dc';g.beginPath();g.arc(64,64,52,0,7);g.fill();g.fillStyle='#c5c9d0';g.beginPath();g.arc(64,64,40,0,7);g.fill();g.fillStyle='#23262d';[[44,72],[84,72],[64,44]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,7,0,7);g.fill()})});
 const plateT=tex(T,256,384,(g,w,h)=>{g.fillStyle='#f4f5f7';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.textAlign='center';g.font='900 92px Arial';g.fillText('10 A',w/2,h*0.25);g.font='700 34px Arial';g.fillStyle='#3a4152';g.fillText('250 V~',w/2,h*0.345)});
 W.out=new T.Group();W.out.position.set(0,OY+0.15,OZ+0.04);scene.add(W.out);
 W.plateM=M('#f4f5f7',{roughness:.35});const plateG=rgeo(0.66,1.1,0.08,0.07);const plate=new T.Mesh(plateG,W.plateM);plate.castShadow=true;plate.receiveShadow=true;W.out.add(plate);
 W.faceM=new T.MeshStandardMaterial({map:plateT,roughness:.4});const face=new T.Mesh(new T.PlaneGeometry(0.6,0.9*1.0),W.faceM);face.position.y=0.03;face.position.z=0.042;W.out.add(face);
 const sk=new T.Mesh(new T.CircleGeometry(0.2,32),new T.MeshStandardMaterial({map:sockT,roughness:.4}));sk.position.set(0,-0.15,0.044);W.out.add(sk);
 [-0.5,0.5].forEach(y=>{const s=cyl(0.025,0.012,'#c0c6d0',0,y,0.045,W.out,12,{metalness:.7});s.rotation.x=Math.PI/2});
 // tomada derretida (alerta)
 const burnT=tex(T,256,384,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h*0.3,10,w/2,h*0.35,h*0.6);gr.addColorStop(0,'#1a120c');gr.addColorStop(0.35,'#5a3a22');gr.addColorStop(0.7,'#b8915e');gr.addColorStop(1,'#d9cdb4');g.fillStyle=gr;g.fillRect(0,0,w,h);g.globalAlpha=0.45;g.fillStyle='#10151f';g.textAlign='center';g.font='900 92px Arial';g.fillText('10 A',w/2,h*0.25)});
 W.outM=new T.Group();W.outM.position.copy(W.out.position);scene.add(W.outM);W.outM.visible=false;
 const mp=new T.Mesh(melt(plateG,1.1,0.18),M('#8a6a45',{roughness:.7}));mp.castShadow=true;W.outM.add(mp);
 const mf=new T.Mesh(melt(new T.PlaneGeometry(0.6,0.9,12,18),0.9,0.18),new T.MeshStandardMaterial({map:burnT,roughness:.8}));mf.position.set(0,0.03,0.045);W.outM.add(mf);
 const sootT=tex(T,256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h*0.6,4,w/2,h*0.55,w/2);gr.addColorStop(0,'rgba(10,8,6,.85)');gr.addColorStop(1,'rgba(10,8,6,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 W.soot=new T.Mesh(new T.PlaneGeometry(1.5,2.0),new T.MeshBasicMaterial({map:sootT,transparent:true,depthWrite:false,opacity:0}));W.soot.position.set(0,OY+0.6,-0.615);scene.add(W.soot);

 // ---------- benjamim (adaptador T: frente + dois lados) ----------
 const bjG=rgeo(0.38,0.38,0.44,0.07);W.bjM=M('#eef0f3',{roughness:.33});
 W.bj=new T.Mesh(bjG,W.bjM);W.bj.position.set(...BJ);W.bj.castShadow=true;scene.add(W.bj);
 box(0.3,0.04,0.3,'#d8dce3',BJ[0],BJ[1]+0.17,BJ[2],scene,{roughness:.4},false);
 W.bjMelt=new T.Mesh(melt(bjG,0.38,0.22),M('#5a4030',{roughness:.75}));W.bjMelt.position.set(...BJ);W.bjMelt.castShadow=true;W.bjMelt.visible=false;scene.add(W.bjMelt);
 const bs=(x,z,ry)=>{const m=new T.Mesh(new T.CircleGeometry(0.15,28),new T.MeshStandardMaterial({map:sockT,roughness:.4}));m.position.set(BJ[0]+x,BJ[1],BJ[2]+z);m.rotation.y=ry;scene.add(m);return m};
 bs(0,0.226,0);bs(-0.196,0,-Math.PI/2);bs(0.196,0,Math.PI/2);

 // ---------- aparelhos na bancada (com etiqueta de potência) ----------
 function sticker(wt){return tex(T,384,256,(g,w,h)=>{g.fillStyle='#f7f7f2';g.fillRect(0,0,w,h);g.strokeStyle='#10151f';g.lineWidth=10;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#10151f';g.textAlign='center';g.font='800 40px Arial';g.fillText('POTÊNCIA',w/2,62);g.font='900 104px Arial';g.fillText(wt+' W',w/2,166);g.font='700 34px Arial';g.fillStyle='#3a4152';g.fillText('220 V~  60 Hz',w/2,222)})}
 const stk=(p,wt,w,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,w*2/3),new T.MeshBasicMaterial({map:sticker(wt)}));m.position.set(x,y,z);p.add(m);return m};
 const AP=W.ap=[];
 // fritadeira (air fryer) 1500 W
 {const g=new T.Group();g.position.set(-1.4,BT,1.0);g.rotation.y=0.2;scene.add(g);
  const b=rbox(0.78,0.95,0.72,0.16,'#1d2027',{roughness:.38});b.position.y=0.475;g.add(b);
  const bk=rbox(0.66,0.36,0.08,0.06,'#2a2e37',{roughness:.4});bk.position.set(0,0.26,0.38);g.add(bk);box(0.3,0.09,0.16,'#15171c',0,0.33,0.46,g);
  const scr=box(0.3,0.09,0.02,'#111',0,0.86,0.365,g,{emissive:'#ff7a1a',emissiveIntensity:0});
  stk(g,1500,0.36,0,0.62,0.367);
  const vents=tex(T,128,32,(gg,w,h)=>{gg.fillStyle='#1d2027';gg.fillRect(0,0,w,h);gg.fillStyle='#0c0d10';for(let i=0;i<10;i++)gg.fillRect(8+i*12,8,6,16)});const vm=new T.Mesh(new T.PlaneGeometry(0.4,0.1),new T.MeshStandardMaterial({map:vents}));vm.position.set(0,0.97,0.1);vm.rotation.x=-Math.PI/2;g.add(vm);
  AP.push({g,leds:[scr],top:new T.Vector3(-1.4,BT+1.35,1.0),cord:[-1.45,BT+0.06,0.62],side:-1,w:1500})}
 // micro-ondas 1200 W
 {const g=new T.Group();g.position.set(1.45,BT,0.75);g.rotation.y=-0.2;scene.add(g);
  const b=rbox(1.35,0.8,0.95,0.06,'#d9dde4',{roughness:.35});b.position.y=0.42;g.add(b);
  box(0.82,0.56,0.02,'#14171d',-0.2,0.42,0.48,g,{roughness:.1,metalness:.3});const inner=box(0.7,0.44,0.01,'#2a2a2a',-0.2,0.42,0.483,g,{emissive:'#ffcf6b',emissiveIntensity:0});
  box(0.04,0.4,0.05,'#aab0bb',0.25,0.42,0.5,g,{metalness:.6});
  const disp=box(0.26,0.09,0.015,'#0d1010',0.46,0.7,0.48,g,{emissive:'#38ff8a',emissiveIntensity:0});
  for(let r=0;r<2;r++)for(let k=0;k<3;k++)box(0.06,0.04,0.015,'#b9bec8',0.39+k*0.07,0.58-r*0.07,0.48,g);
  stk(g,1200,0.26,0.46,0.28,0.489);
  AP.push({g,leds:[inner,disp],top:new T.Vector3(1.45,BT+1.2,0.75),cord:[1.25,BT+0.06,0.24],side:1,w:1200})}
 // sanduicheira 800 W
 {const g=new T.Group();g.position.set(0.2,BT,2.0);scene.add(g);
  const b=rbox(0.85,0.2,0.75,0.07,'#22252b',{roughness:.4});b.position.y=0.1;g.add(b);
  const lid=rbox(0.85,0.17,0.75,0.08,'#c9ced6',{roughness:.25,metalness:.5});lid.position.y=0.29;g.add(lid);
  box(0.36,0.06,0.16,'#22252b',0,0.32,0.43,g);box(0.36,0.05,0.04,'#22252b',0,0.27,0.5,g);
  const led=box(0.05,0.03,0.02,'#331',0.32,0.13,0.381,g,{emissive:'#ff3b2b',emissiveIntensity:0});
  stk(g,800,0.3,-0.16,0.1,0.385).scale.y=0.75;
  AP.push({g,leds:[led],top:new T.Vector3(0.2,BT+0.85,2.0),cord:[0.2,BT+0.06,1.6],side:0,w:800})}
 // plugues + cabos (refeitos quando o plugue se move)
 const PL=[[-0.19,0,-Math.PI/2],[0.19,0,Math.PI/2],[0,0.22,0]];   // fritadeira (esq), micro-ondas (dir), sanduicheira (frente)
 const cordCols=['#23262d','#23262d','#23262d'];
 AP.forEach((a,i)=>{const p=new T.Group();scene.add(p);const pb=rbox(0.22,0.26,0.2,0.06,'#2b2f38',{roughness:.45});pb.position.z=0.1;p.add(pb);for(let k=0;k<3;k++)box(0.235,0.02,0.03,'#1c1f26',0,-0.06+k*0.06,0.13,p,{},false);cyl(0.05,0.12,'#1c1f26',0,0,0.26,p,14).rotation.x=Math.PI/2;
  a.plug=p;a.base=PL[i];a.cordMesh=null;a.key=null;a.mat=M(cordCols[i],{roughness:.5,emissive:'#000000'});a.curve=null});
 // pontos de corrente nos cabos
 W.dots=[];AP.forEach((a,i)=>{for(let k=0;k<6;k++){const m=new T.Mesh(new T.SphereGeometry(0.03,10,8),new T.MeshBasicMaterial({color:'#ffe066',transparent:true}));m.visible=false;scene.add(m);W.dots.push({m,a,k})}});
 // ondas de calor e fumaça leve (sem fogo)
 const heatTex=tex(T,64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,'rgba(255,140,40,0.9)');gr.addColorStop(1,'rgba(255,90,20,0)');g.strokeStyle=gr;g.lineWidth=7;g.beginPath();for(let y=h;y>=0;y-=4){const x=w/2+Math.sin(y/22)*14;y===h?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()});
 W.heat=[...Array(8)].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(0.14,0.55),new T.MeshBasicMaterial({map:heatTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));scene.add(m);return m});
 const smokeT=tex(T,128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(190,190,190,.8)');gr.addColorStop(1,'rgba(190,190,190,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 W.smoke=[...Array(7)].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(0.5,0.5),new T.MeshBasicMaterial({map:smokeT,transparent:true,depthWrite:false,opacity:0}));scene.add(m);return m});

 // ---------- quadro branco (a conta escrita) ----------
 const bd=new T.Group();bd.position.set(...BD);scene.add(bd);
 bd.add(rbox(1.62,2.12,0.06,0.04,'#b9c1cf',{metalness:.6,roughness:.35}));
 W.bcv=document.createElement('canvas');W.bcv.width=768;W.bcv.height=1024;W.btex=new T.CanvasTexture(W.bcv);W.btex.anisotropy=4;W.bkey=null;
 const bf=new T.Mesh(new T.PlaneGeometry(1.5,2.0),new T.MeshStandardMaterial({map:W.btex,roughness:.25}));bf.position.z=0.035;bd.add(bf);
 box(1.4,0.05,0.12,'#b9c1cf',0,-1.09,0.07,bd,{metalness:.6});const mk=cyl(0.025,0.3,'#1f4fd1',-0.3,-1.04,0.09,bd,12);mk.rotation.z=Math.PI/2;
 // ---------- quadrinho de disjuntores (alerta) ----------
 const qd=new T.Group();qd.position.set(...QD);scene.add(qd);
 qd.add(rbox(1.05,1.25,0.22,0.05,'#e6e9ef',{roughness:.4}));box(0.85,0.28,0.04,'#b9c1cf',0,0.02,0.12,qd,{metalness:.6});
 W.levers=[];['ILUM.','TOMADAS','CHUV.'].forEach((n,i)=>{const x=-0.26+i*0.26;const d=rbox(0.22,0.6,0.2,0.03,'#f2f4f8',{roughness:.32});d.position.set(x,0.02,0.2);qd.add(d);
  const lt=tex(T,128,64,(g,w,h)=>{g.fillStyle='#ffd400';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 '+(n.length>5?24:30)+'px Arial';g.textAlign='center';g.fillText(n,w/2,h*0.66)});const lm=new T.Mesh(new T.PlaneGeometry(0.22,0.11),new T.MeshBasicMaterial({map:lt}));lm.position.set(x,-0.4,0.115);qd.add(lm);
  const lv=new T.Group();lv.position.set(x,0.02,0.31);qd.add(lv);box(0.1,0.16,0.08,'#101319',0,0,0.02,lv,{roughness:.35});W.levers.push(lv)});
 // placa "CHAME UM ELETRICISTA"
 const signT=tex(T,512,384,(g,w,h)=>{g.fillStyle='#ffc400';g.fillRect(0,0,w,h);g.strokeStyle='#10151f';g.lineWidth=16;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#10151f';g.beginPath();g.moveTo(w/2,40);g.lineTo(w/2+80,180);g.lineTo(w/2-80,180);g.closePath();g.fill();g.fillStyle='#ffc400';g.font='900 100px Arial';g.textAlign='center';g.fillText('!',w/2,170);g.fillStyle='#10151f';g.font='900 54px Arial';g.fillText('CHAME UM',w/2,262);g.fillText('ELETRICISTA',w/2,330)});
 W.sign=new T.Group();scene.add(W.sign);W.sign.add(rbox(1.1,0.82,0.05,0.04,'#ffc400'));const sf=new T.Mesh(new T.PlaneGeometry(1.04,0.76),new T.MeshBasicMaterial({map:signT}));sf.position.z=0.03;W.sign.add(sf);W.sign.visible=false;
 // ---------- barra do limite (segredo) ----------
 W.bar=new T.Group();W.bar.position.set(0,OY+0.95,-0.42);scene.add(W.bar);W.bar.visible=false;
 W.bar.add(rbox(1.5,0.3,0.1,0.06,'#2a303d',{roughness:.4}));
 W.segs=['#ffc400','#4fa8ff','#2ecc71'].map((col,i)=>{const m=rbox(0.44,0.2,0.06,0.04,col,{emissive:col,emissiveIntensity:.35});m.position.set(-0.47+i*0.47,0,0.05);W.bar.add(m);return m});
 W.full=rbox(1.4,0.2,0.06,0.05,'#ffc400',{emissive:'#ffc400',emissiveIntensity:.3});W.full.position.z=0.05;W.bar.add(W.full);

 // ---------- texto grande no topo ----------
 const st=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:30px;width:1020px;top:250px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.04;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:6px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal}`;document.head.appendChild(css);
 W.bn=document.createElement('div');W.bn.id='bn';st.appendChild(W.bn);W.bnKey='';
}
// quadro branco: linhas [texto, cor, inicio, fim] escritas aos poucos
function boardRows(E,N){return [
 ['1500 + 1200 + 800','#1f3fb8',E.some-0.1,E.tudo+0.9],
 ['= 3500 W','#10151f',E.tudo+0.9,E.mesmo+0.4],
 ['W ÷ V = A','#1f3fb8',E.divida,E.tensao+0.5],
 ['3500 W ÷ 220 V','#10151f',E.duzentos,E.watts5+0.35],
 ['≈ 16 A','#d42020',E.dezesseis-0.05,E.dezesseis+0.35],
 ['16 A > 10 A','#d42020',E.escrito,E.escrito+0.8]]}
function drawBoard(t,E,N){const rows=boardRows(E,N);
 // "= A" da fórmula entra na palavra "corrente"
 const parts=rows.map(([s,col,a,b],i)=>{let n=Math.round(s.length*clamp01((t-a)/(b-a)));if(i===2){const k=t<E.corrente?5:5+Math.round(4*clamp01((t-E.corrente)/0.4));n=Math.min(n,k)}return s.slice(0,n)});
 const key=parts.join('|');if(key===W.bkey)return;W.bkey=key;
 const g=W.bcv.getContext('2d'),w=768,h=1024;g.fillStyle='#f5f7fa';g.fillRect(0,0,w,h);g.fillStyle='rgba(150,160,180,.12)';for(let i=0;i<5;i++)g.fillRect(40+i*140,30+i*170,260,18);
 g.textAlign='left';rows.forEach(([s,col],i)=>{const txt=parts[i];if(!txt)return;const big=i===4;let fs=big?118:86;g.font=`900 ${fs}px Arial`;const full=g.measureText(s).width;if(full>690){fs=Math.floor(fs*690/full);g.font=`900 ${fs}px Arial`}
  const x=(w-g.measureText(s).width)/2;const y=[150,290,450,630,790,950][i];g.fillStyle=col;g.fillText(txt,x,y);if(big&&txt===s){g.strokeStyle='#d42020';g.lineWidth=8;g.beginPath();g.ellipse(w/2,y-38,250,82,0,0,7);g.stroke()}});
 g.strokeStyle='rgba(16,21,31,.25)';g.lineWidth=4;g.beginPath();g.moveTo(60,355);g.lineTo(w-60,355);g.moveTo(60,520);g.lineTo(w-60,520);g.moveTo(60,860);g.lineTo(w-60,860);g.stroke();
 W.btex.needsUpdate=true}
function shots(c){const {N,E}=c,tEnd=N[8];
 const WIDE=[[0.25,-0.55,10.2],[0.2,-2.0,0.8]],BJC=[[0.45,-1.45,1.45],[0,-1.7,-0.35]];
 const BRD=[[2.35,-0.7,4.0],[2.55,-0.78,-0.55]];
 const row=(k,z)=>{const y=BD[1]+1.0-[150,290,450,630,790,950][k]/1024*2.0-0.12;return [[2.4,y+0.12,z],[2.55,y,-0.55]]};
 return [
  [0,       [[0.75,-0.95,3.4],[0,-1.6,-0.3]], 0.4],                 // gancho: benjamim lotado, câmera aproxima
  [E.aparelhos-0.15,[[0.35,-0.9,6.6],[0.05,-2.2,0.7]], 0.1],         // os aparelhos na bancada
  [E.esquentar-0.3,[[-0.9,-1.05,2.3],[0,-1.5,-0.4]], 0.25],        // tomada esquentando
  [E.tomada1-0.25,[[0.25,-1.3,2.4],[0,-1.5,-0.4]], 0.2],
  [N[1]+0.05,WIDE,0.06],                                             // 1/4
  [E.potencia-0.2,[[-1.0,-2.2,2.55],[-1.3,-2.42,1.36]],0.12],       // etiqueta fritadeira
  [E.cada+0.55,[[1.55,-2.62,2.35],[1.8,-2.83,1.31]],0.12],          // etiqueta micro-ondas
  [E.etiqueta-0.3,[[0.25,-2.62,3.3],[0.02,-2.93,2.38]],0.12],       // etiqueta sanduicheira
  [N[2]+0.05,[[0.1,-1.1,6.2],[0.1,-2.3,0.9]],0.06],                  // 2/4 soma
  [E.some+0.05,BRD,0.1],
  [E.mesmo-0.3,[[1.0,-1.35,2.6],[0,-2.0,-0.1]],0.12],                // cabos no mesmo benjamim
  [N[3]+0.05,BRD,0.08],                                              // 3/4
  [E.tensao-0.2,[[-0.35,-1.25,2.4],[0,-1.55,-0.45]],0.1],            // 220 V na tomada
  [E.watts4-0.2,row(2,2.6),0.1],
  [E.corrente-0.3,[[0.9,-1.7,2.0],[0,-2.1,0.0]],0.12],              // corrente nos cabos
  [N[4]+0.05,[[1.6,-0.6,4.4],[2.4,-0.9,-0.55]],0.06],               // exemplo 220 V
  [E.tres-0.1,row(3,3.6),0.08],
  [E.quase-0.25,row(4,2.6),0.18],                                        // ≈ 16 A
  [N[5]+0.05,[[0.3,-1.25,3.4],[0,-1.75,-0.4]],0.06],                  // 4/4 compare
  [E.valor-0.2,[[0.1,-1.25,1.7],[0,-1.45,-0.5]],0.15],               // 10 A escrito na tomada
  [E.passou-0.35,[[2.3,-0.45,3.2],[2.55,-0.75,-0.55]],0.1],          // 16 A > 10 A
  [E.tire-0.2,[[0.6,-1.6,2.6],[0.1,-2.2,0.3]],0.1],                  // tira um aparelho
  [N[6]+0.05,[[0.6,-1.3,2.2],[0,-1.7,-0.4]],0.22],                 // alerta: tomada derretida
  [E.plastico-0.15,[[-0.7,-1.6,1.8],[0,-1.65,-0.4]],0.15],
  [E.cheiro-0.2,[[0.2,-1.0,2.9],[0,-1.3,-0.4]],0.1],
  [E.desligue-0.25,[[-2.35,-0.2,2.4],[-2.6,-0.35,-0.4]],0.12],      // disjuntor
  [E.eletricista-0.45,[[-0.7,-0.95,3.8],[-0.85,-1.2,-0.4]],0.08],   // placa
  [N[7]+0.05,[[0.3,-0.5,4.4],[0,-1.05,-0.4]],0.08],                   // segredo
  [E.aumenta-0.25,[[0.35,-0.6,3.3],[0,-1.0,-0.4]],0.12],
  [E.divide-0.25,[[-0.5,-0.65,3.6],[0,-1.05,-0.35]],0.1],
  [tEnd,[[0.0,0.3,15],[0,0,0]],0],
  [1e9,[[0.0,0.3,15],[0,0,0]],0]]}
function camPose(c){const S=shots(c),t=c.tn;let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.6*(u-0.5):0)),l}};
 const cur=at(i,t);if(i===0)return cur;const prev=at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/0.45));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[8];
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 const alert=t>=N[6]&&t<N[7];
 // calor da tomada (0 a 1)
 let heat=0;
 if(t<N[1])heat=0.12+0.88*seg(t,0.2,E.derreter);
 else if(t<N[5])heat=lerp(1,0.1,seg(t,N[1],N[1]+0.8));
 else if(t<N[6])heat=Math.max(0.1+0.8*seg(t,E.passou-0.2,E.passou+0.4)-0.9*seg(t,E.tire+0.3,E.tire+1.3),0);
 else if(alert)heat=0.75;
 const cw=new T.Color('#f4f5f7');if(heat>0){cw.lerp(new T.Color('#ffb36b'),clamp01(heat*1.5));if(heat>0.6)cw.lerp(new T.Color('#ff5a2a'),(heat-0.6)/0.4*0.8)}
 const em=new T.Color('#ff5a1a');[W.plateM,W.bjM].forEach(m=>{m.color.copy(cw);m.emissive.copy(em);m.emissiveIntensity=heat*0.35});W.faceM.color.copy(cw);W.faceM.emissive=W.faceM.emissive||new T.Color();W.faceM.emissive.copy(em);W.faceM.emissiveIntensity=heat*0.25;
 W.glow.intensity=alert?0.6:heat*1.4;
 W.out.visible=!alert;W.outM.visible=alert;W.bj.visible=!alert;W.bjMelt.visible=alert;W.soot.material.opacity=alert?0.9:0;
 W.heat.forEach((m,i)=>{const k=((t*0.6+i/W.heat.length)%1);m.position.set(BJ[0]-0.3+((i*0.37)%1)*0.6+Math.sin(i*2.3+t*2)*0.04,OY+0.2+k*0.6,-0.12);m.material.opacity=(heat>0.35?heat:0)*0.55*Math.sin(k*Math.PI);m.lookAt(camera.position)});
 const smk=alert?seg(t,E.cheiro-0.6,E.cheiro):0;
 W.smoke.forEach((m,i)=>{const k=((t*0.22+i/W.smoke.length)%1);m.position.set(BJ[0]+Math.sin(i*1.7+t*0.8)*0.18*k,OY+0.25+k*1.4,-0.2);m.scale.setScalar(0.6+k*1.6);m.material.opacity=smk*0.3*Math.sin(k*Math.PI);m.lookAt(camera.position)});
 if(heat>0.85&&t<N[1])c.shake=0.12;
 // plugues: frente (sanduicheira) sai em "Tire"
 W.ap.forEach((a,i)=>{const [bx,bz,ry]=a.base;let off=0;if(i===2&&t>=E.tire-0.05&&t<N[6])off=seg(t,E.tire-0.05,E.tire+0.55);
  const pz=BJ[2]+bz+(i===2?0.5*ease3(clamp01(off*1.6)):0),py=BJ[1]-(i===2?1.25*ease3(clamp01(off*1.6-0.6)):0),px=BJ[0]+bx;
  a.plug.position.set(px,py,pz);a.plug.rotation.set(i===2?-off*1.3:0,ry,0);
  const key=Math.round(off*60);if(key!==a.key){a.key=key;if(a.cordMesh){a.cordMesh.geometry.dispose();c.scene.remove(a.cordMesh)}
   const dir=new T.Vector3(0,0,1).applyEuler(a.plug.rotation),ex=a.plug.position.clone().add(dir.clone().multiplyScalar(0.32));const [cx,cy,cz]=a.cord;
   const p1=ex.clone().add(dir.clone().multiplyScalar(0.2)).add(new T.Vector3(0,-0.15,0));
   const pts=[ex,p1,new T.Vector3(lerp(p1.x,cx,0.3),Math.max(BT+0.03,lerp(p1.y,BT,0.75)),Math.max(-0.35,lerp(p1.z,cz,0.15))),new T.Vector3(lerp(p1.x,cx,0.6),BT+0.03,lerp(p1.z,cz,0.5)+(i===2?0:0.05)),new T.Vector3(cx,BT+0.03,cz-(i===2?0.15:0.18)*Math.sign(cz-p1.z||1)),new T.Vector3(cx,cy,cz)];
   a.curve=new T.CatmullRomCurve3(pts);a.cordMesh=new T.Mesh(new T.TubeGeometry(a.curve,48,0.024,8,false),a.mat);a.cordMesh.castShadow=true;c.scene.add(a.cordMesh)}
  const on=off<0.02;a.leds.forEach(m=>m.material.emissiveIntensity=on&&!(t>=E.disjuntor&&t<N[7])?1.3:0)});
 // corrente correndo nos cabos (gancho e "corrente")
 const fl=t<N[1]?seg(t,0.2,0.8):(t>=E.corrente-0.2&&t<N[4]+0.3?1:0);
 W.dots.forEach(({m,a,k})=>{if(!fl||!a.curve||a.key){m.visible=false;return}const u=((t*0.35+k/6)%1);m.position.copy(a.curve.getPointAt(u));m.visible=true;m.material.opacity=fl});
 // cores dos cabos no segredo
 const dv=seg(t,E.divide-0.1,E.divide+0.4)*(t<tEnd?1:0);['#ffc400','#4fa8ff','#2ecc71'].forEach((col,i)=>{const a=W.ap[i];a.mat.color.set('#23262d').lerp(new T.Color(col),dv*0.85);a.mat.emissive.set(col);a.mat.emissiveIntensity=dv*0.35});
 // quadro branco
 drawBoard(t,E,N);
 // disjuntor TOMADAS desliga no alerta
 const lk=(t>=E.disjuntor&&t<N[7])?seg(t,E.disjuntor,E.disjuntor+0.25):0;W.levers[1].rotation.x=lerp(-0.5,0.5,lk);W.levers[1].position.y=0.02+lerp(0.07,-0.07,lk);W.levers.forEach((l,i)=>{if(i!==1){l.rotation.x=-0.5;l.position.y=0.09}});
 // placa
 W.sign.visible=t>=E.eletricista-0.2&&t<N[7];const sk=clamp01((t-E.eletricista+0.2)/0.5);const se=1-Math.pow(1-sk,3);W.sign.position.set(-1.15,-0.75+(1-se)*1.8+(sk>=1?0.03*Math.sin((t-E.eletricista-0.3)*16)*Math.exp(-(t-E.eletricista-0.3)*6):0),-0.55);W.sign.rotation.z=(1-se)*0.25;
 // barra do limite (segredo)
 const bIn=seg(t,N[7]+0.2,N[7]+0.7);W.bar.visible=t>=N[7]+0.2&&t<tEnd;W.bar.scale.setScalar(Math.max(0.01,eob((t-N[7]-0.2)/0.4)));
 const tryG=seg(t,E.aumenta-0.1,E.aumenta+0.3)*(1-seg(t,E.aumenta+0.5,E.aumenta+0.9));W.full.scale.x=1+0.25*tryG;W.full.material.color.set(tryG>0.05?'#ff3b3b':'#ffc400');W.full.material.emissive.copy(W.full.material.color);
 W.full.visible=dv<0.5;W.segs.forEach((m,i)=>{m.visible=dv>=0.5;m.position.y=-0.0;m.scale.setScalar(Math.max(0.01,eob((t-E.divide-0.05-i*0.08)/0.3)))});
 // ---------- rótulos 3D ----------
 const Lb=(id,txt,pos,bg,fg,on,t0)=>c.label(id,txt,pos,{bg,fg,a:on?seg(t,t0,t0+0.2):0,s:eob((t-t0)/0.3)});
 const V3=(x,y,z)=>new T.Vector3(x,y,z),OL=V3(0.55,OY+0.1,-0.3);
 Lb('esq','ESQUENTA',OL,'#ff8a2a','#fff',t>=E.esquentar&&t<E.derreter-0.05,E.esquentar);
 Lb('der','DERRETE',OL,'#ff3b3b','#fff',t>=E.derreter&&t<N[1]-0.05,E.derreter);
 W.ap.forEach((a,i)=>{const t0=[E.potencia,E.cada+0.6,E.etiqueta][i];Lb('w'+i,a.w+' W',a.top,'#fff','#10151f',t>=t0&&t<N[2]+(i===2?1.2:0.8)+i*0.0,t0)});
 Lb('mes','MESMO BENJAMIM',V3(0,OY+0.45,-0.2),'#ffc400','#10151f',t>=E.mesmo&&t<N[3]-0.05,E.mesmo);
 Lb('v220','220 V',V3(0.5,OY-0.15,-0.3),'#ffc400','#10151f',t>=E.tensao&&t<E.watts4-0.25,E.tensao);
 Lb('cor','CORRENTE (A)',V3(0.4,-2.4,0.3),'#ffe066','#10151f',t>=E.corrente&&t<N[4]-0.05,E.corrente);
 Lb('a10','TOMADA: 10 A',V3(0.0,OY-0.6,-0.1),'#ffc400','#10151f',t>=E.valor&&t<E.passou-0.4,E.valor);
 Lb('pas','PASSOU!',V3(2.55,-1.55,-0.4),'#ff3b3b','#fff',t>=E.passou&&t<E.tire-0.25,E.passou);
 Lb('tire','TIRE UM',V3(0.1,-2.5,0.6),'#1fa85a','#fff',t>=E.tire&&t<N[6]-0.05,E.tire);
 Lb('qte','QUENTE',OL,'#ff8a2a','#fff',t>=E.quente&&t<E.plastico-0.05,E.quente);
 Lb('pla','PLÁSTICO MOLE',V3(0,OY-0.55,-0.3),'#ff3b3b','#fff',t>=E.plastico&&t<E.cheiro-0.05,E.plastico);
 Lb('chq','CHEIRO DE QUEIMADO',V3(0,OY+1.0,-0.3),'#5a5f6b','#fff',t>=E.cheiro&&t<E.desligue-0.3,E.cheiro);
 Lb('dsl','DESLIGUE',V3(QD[0],QD[1]+0.85,-0.3),'#1fa85a','#fff',t>=E.desligue&&t<E.eletricista-0.45,E.desligue);
 Lb('lim','LIMITE: 10 A',V3(0,OY+1.3,-0.4),'#fff','#10151f',t>=N[7]+0.5&&t<E.aumenta-0.1,N[7]+0.5);
 Lb('nau','NÃO AUMENTA',V3(0,OY+1.3,-0.4),'#ff3b3b','#fff',t>=E.aumenta&&t<E.divide-0.1,E.aumenta);
 Lb('div','SÓ DIVIDE OS 10 A',V3(0,OY+1.3,-0.4),'#ffc400','#10151f',t>=E.divide&&t<tEnd-0.05,E.divide);
 // ---------- texto grande no topo ----------
 const n=(k,s)=>`<span class="n">${k}/4</span>${s}`;
 let bn='',bc='#fff',bs=96;
 if(t<N[1]){bn='BENJAMIM?';bc='#ffc400';bs=150}
 else if(t<N[2])bn=n(1,'WATTS');
 else if(t<N[3])bn=n(2,'SOME');
 else if(t<N[4])bn=n(3,'W ÷ V = A');
 else if(t<N[5]){bn='3500 W ÷ 220 V<br><span style="color:#ff5a3a">≈ 16 A</span>';bs=88}
 else if(t<N[6])bn=n(4,'COMPARE');
 else if(t<N[7]){bn='⚠ ALERTA';bc='#ff3b3b';bs=110}
 else if(t<tEnd){bn='O SEGREDO';bc='#ffc400';bs=110}
 const kk=bn+bc;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bc;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0);W.bn.style.opacity=bn&&t<tEnd-0.05?1:0;W.bn.style.transform=`scale(${t<0.05?1:0.8+0.2*eob(since/0.22)})`;
 // efeitos
 if(t>=E.derreter&&t<E.derreter+0.3)c.doFlash(E.derreter,0.18,0.3,'#ff6a2a');
 if(t>=E.passou&&t<E.passou+0.3)c.doFlash(E.passou,0.2,0.3,'#ff3b3b');
 if(t>=N[6]&&t<N[6]+0.35){c.doFlash(N[6],0.3,0.35,'#ff3b3b');c.shake=0.6}
 if(t>=E.dezesseis&&t<E.dezesseis+0.3)c.shake=Math.max(c.shake,0.4);
 c.vig=alert?0.5:0.3;
}
return{init,render,keywords,brand:'full'}})();
