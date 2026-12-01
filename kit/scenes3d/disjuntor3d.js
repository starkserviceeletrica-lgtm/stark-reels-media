// Cena 3D "Seu disjuntor desarma sozinho? Não troque por um maior." (estilo QDC, bancada realista).
// Quadro de distribuição na parede da bancada, circuito de TOMADAS descendo até uma tomada de sobrepor,
// três aparelhos na bancada (chaleira, fritadeira, micro-ondas). Peças sem marca.
window.SCENE=(function(){
let W={};
const keywords=['disjuntor','maior','fio','esquenta','corrente','aguenta','passo','quando','desligue','desconecte','vez','defeito','sobrecarga','eletricista','alerta','ligado','segredo','protege','elétrica','eletrica'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
const MW=0.19,H=0.92,D=0.5;
const QY=0.95,ROW1=0.95,ROW2=-0.45,ROW3=-1.25;          // linhas locais do quadro (mundo = QY + linha)
const BT=-3.025;                                         // topo da bancada
const SOCK=[-0.36,0,0.36],OUTY=-2.4,OUTZ=-0.53;          // tomada de sobrepor (3 tomadas)
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
// alavanca: eventos [[t, estado(1 ligado/0 desligado), duração]]
function lever(t,evs,init=1){let prev=init,cur=null;for(const e of evs){if(t>=e[0]){prev=cur?cur[1]:prev;cur=e}else break}
 if(!cur)return init;const k=clamp01((t-cur[0])/cur[2]);if(cur[2]<0.2&&cur[1]===0){const x=k-1;return prev+(cur[1]-prev)*(1+2.70158*x*x*x+1.70158*x*x)}return prev+(cur[1]-prev)*ease3(k)}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',15,32);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,16);fill.position.set(-4,1,5);scene.add(fill);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 function rbox(w,h,d,r,col,o={}){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:d-0.03,bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);const m=new T.Mesh(g,M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 const radd=(p,m,x,y,z)=>{m.position.set(x,y,z);p.add(m);return m};

 // ---------- bancada (parede perfurada + madeira + ferramentas) ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(5,5);
 const wall=new T.Mesh(new T.PlaneGeometry(16,12),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.0,-0.62);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+Math.random()*40},${40+Math.random()*25},20,${0.12+Math.random()*0.15})`;g.fillRect(0,Math.random()*h,w,1+Math.random()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(12,0.25,4.5),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,-3.15,1.55);bench.receiveShadow=true;scene.add(bench);
 box(12,1.4,0.3,'#2a2f3b',0,-3.95,3.7);
 box(7,0.1,0.5,'#8a5a2f',0,3.6,-0.35);cyl(0.22,0.5,'#2a2f3b',2.2,3.95,-0.3,scene,20);
 const tool=new T.Group();tool.position.set(-2.7,BT+0.05,2.3);tool.rotation.y=0.4;scene.add(tool);cyl(0.07,0.7,'#ff8a3d',0,0.07,0,tool).rotation.z=Math.PI/2;cyl(0.02,0.7,'#c9d4f0',0.55,0.07,0,tool).rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(2.7,BT+0.06,2.4);pl.rotation.y=-0.5;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl);
 const roll=new T.Mesh(new T.TorusGeometry(0.35,0.16,10,28),M('#22252b'));roll.rotation.x=Math.PI/2;roll.position.set(3.4,BT+0.13,0.7);roll.castShadow=true;scene.add(roll);const roll2=roll.clone();roll2.material=M('#4aa8ff');roll2.position.set(-3.5,BT+0.13,0.9);scene.add(roll2);
 const tst=new T.Group();tst.position.set(0.9,BT+0.04,2.6);tst.rotation.y=1.1;scene.add(tst);cyl(0.05,0.8,'#ffc400',0,0.05,0,tst).rotation.z=Math.PI/2;cyl(0.015,0.2,'#c9d4f0',0.5,0.05,0,tst).rotation.z=Math.PI/2;

 // ---------- quadro de distribuição (porta aberta) ----------
 const Q=W.Q=new T.Group();Q.position.set(0,QY,0);scene.add(Q);
 box(2.9,3.5,0.12,'#cfd5e0',0,0,-0.1,Q);box(2.5,3.1,0.04,'#e6eaf1',0,0,-0.02,Q);
 box(2.95,0.18,0.62,'#f2f4f8',0,1.8,0.2,Q);box(2.95,0.18,0.62,'#f2f4f8',0,-1.8,0.2,Q);box(0.18,3.6,0.62,'#f2f4f8',-1.47,0,0.2,Q);box(0.18,3.6,0.62,'#f2f4f8',1.47,0,0.2,Q);
 const door=new T.Group();door.position.set(-1.52,0,0.5);door.rotation.y=-1.9;Q.add(door);
 box(3.0,3.6,0.05,'#aebed6',1.5,0,0,door,{transparent:true,opacity:.28,roughness:.1,metalness:.2},false);box(3.0,0.1,0.07,'#f2f4f8',1.5,1.8,0,door,{},false);box(3.0,0.1,0.07,'#f2f4f8',1.5,-1.8,0,door,{},false);box(0.1,3.6,0.07,'#f2f4f8',2.95,0,0,door,{},false);
 [ROW1,ROW2].forEach(y=>{const g=new T.Group();g.position.set(0,y,0.04);Q.add(g);box(2.3,0.35,0.025,'#b9c1cf',0,0,0,g,{metalness:.7,roughness:.35});box(2.3,0.04,0.035,'#9aa3b4',0,0.11,0.01,g,{metalness:.7});box(2.3,0.04,0.035,'#9aa3b4',0,-0.11,0.01,g,{metalness:.7});for(let i=-9;i<=9;i++)box(0.14,0.06,0.03,'#6a7280',i*0.12,0,0.02,g,{},false)});
 function lab(lines,w,h,{bg='#f3f5f9',band=null}={}){return tex(T,w,h,(g,W_,H_)=>{g.fillStyle=bg;g.fillRect(0,0,W_,H_);if(band){g.fillStyle=band;g.fillRect(0,0,W_,H_*0.1)}g.textAlign='center';let y=H_*0.16;lines.forEach(ln=>{const sz=ln.sz||H_*0.12;g.font=`${ln.b?'900':'600'} ${sz}px Arial`;g.fillStyle=ln.col||'#10151f';g.fillText(ln.t,W_/2,y+sz*0.8);y+=sz*1.18});g.font='600 '+H_*0.07+'px Arial';g.fillStyle='#4a5266';g.textAlign='left';g.fillText('IEC 60898-1',W_*0.08,H_*0.96);g.textAlign='right';g.fillText('IP20',W_*0.92,H_*0.96)})}
 function dev(mods,kind,lines,opts={}){
  const w=MW*mods;const g=new T.Group();
  g.add(rbox(w-0.006,H,D,0.018,opts.body||'#e9ecf1',{roughness:.32}));box(w*0.9,0.06,0.04,'#c9ced8',0,-H/2+0.03,D/2-0.02,g,{roughness:.6});box(0.1,0.05,0.12,'#f08a2c',0,-H/2-0.015,-0.05,g,{roughness:.5});for(let i=0;i<4;i++)box(w*0.5,0.006,0.02,'#b9bfcb',0,H*0.5-0.1-i*0.02,D/2-0.015,g,{},false);
  box(w*0.94,H*0.64,0.05,'#f6f7fa',0,0.13,D/2+0.012,g,{roughness:.25});
  const lp=new T.Mesh(new T.PlaneGeometry(w*0.9,H*0.36),new T.MeshBasicMaterial({map:lab(lines,Math.round(256*mods),256,{band:opts.band})}));lp.position.set(0,0.27,D/2+0.043);g.add(lp);
  box(w*0.82,0.26,0.04,'#161a22',0,-0.07,D/2+0.045,g);
  // bandeirinha de estado (vermelha = ligado, verde = desligado)
  const flag=box(w*0.5,0.035,0.01,'#e03c3c',0,0.085,D/2+0.07,g,{emissive:'#e03c3c',emissiveIntensity:.35},false);
  const levers=[];for(let i=0;i<mods;i++){const lv=new T.Group();lv.position.set((i-(mods-1)/2)*MW,-0.07,D/2+0.07);g.add(lv);box(MW*0.55,0.15,0.11,'#101319',0,0.0,0.03,lv,{roughness:.35});box(MW*0.4,0.03,0.04,'#2a303d',0,0.045,0.09,lv);levers.push(lv)}
  if(mods>1)box(w*0.8,0.03,0.03,'#101319',0,0.1,D/2+0.1,g);
  const screws=[];[-1,1].forEach(s=>{for(let i=0;i<mods;i++){const x=(i-(mods-1)/2)*MW;box(MW*0.7,0.1,0.07,'#8f97a8',x,s*0.41,D/2-0.01,g,{roughness:.6});box(MW*0.5,0.05,0.07,'#10131a',x,s*0.41,D/2+0.015,g);const sc=new T.Group();sc.position.set(x,s*0.41,D/2+0.05);g.add(sc);const sh=cyl(0.038,0.03,'#d3d8e2',0,0,0,sc,18,{metalness:.8,roughness:.3});sh.rotation.x=Math.PI/2;box(0.06,0.012,0.012,'#2a303d',0,0,0.017,sc);box(0.012,0.06,0.012,'#2a303d',0,0,0.017,sc);screws.push(sc)}});
  if(kind==='dr'){box(0.07,0.05,0.04,'#ffc400',0.05,0.0,D/2+0.09,g);box(0.9*w,0.03,0.02,'#2f7bff',0,0.46,D/2+0.043,g)}
  if(kind==='dps'){box(0.12,0.07,0.03,'#2ecc71',0,0.02,D/2+0.09,g,{emissive:'#2ecc71',emissiveIntensity:.9})}
  g.userData={levers,screws,flag,w};
  g.userData.set=(k)=>{levers.forEach(lv=>{lv.rotation.x=lerp(0.55,-0.45,k);lv.position.y=-0.07+lerp(-0.055,0.045,k)});const on=k>0.5;flag.material.color.set(on?'#e03c3c':'#2ecc71');flag.material.emissive.set(on?'#e03c3c':'#2ecc71')};
  g.userData.set(1);return g}
 W.dg=dev(2,'dg',[{t:'C63',sz:104,b:1},{t:'2P  230V~',sz:34},{t:'GERAL',sz:30,b:1}],{band:'#e03c5a'});
 W.dr=dev(2,'dr',[{t:'DR 40A',sz:80,b:1},{t:'30 mA  2P',sz:36},{t:'TEST ▸',sz:30}],{band:'#2f7bff'});
 W.dps=dev(2,'dps',[{t:'DPS',sz:92,b:1},{t:'275V~',sz:34},{t:'Classe II',sz:30}],{body:'#c4cad6',band:'#ffc400'});
 [[W.dg,-0.40],[W.dr,0.0],[W.dps,0.40]].forEach(([d,x])=>{d.position.set(x,ROW1,0.19);Q.add(d)});
 const cb=[['ILUMINAÇÃO','C10'],['TOMADAS','C20'],['COZINHA','C20'],['AR COND.','C16'],['CHUVEIRO','C32']];
 W.cb=cb.map(([n,r],i)=>{const d=dev(1,'cb',[{t:r,sz:112,b:1},{t:'1P',sz:36},{t:'230V~',sz:30}],{band:i===1?'#ffc400':'#9aa3b4'});const x=-0.4+0.2*i;d.position.set(x,ROW2,0.19);Q.add(d);return d});
 // etiquetas dos circuitos (adesivos amarelos, já identificados)
 cb.forEach(([n],i)=>{const t=tex(T,256,96,(g,w,h)=>{g.fillStyle='#ffd400';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 34px Arial';g.textAlign='center';g.fillText(n,w/2,h*0.62)});const m=new T.Mesh(new T.PlaneGeometry(0.34,0.13),new T.MeshBasicMaterial({map:t}));m.position.set(-0.4+0.2*i,ROW2-0.62,0.46);m.rotation.z=Math.PI/2;Q.add(m)});
 box(1.06,0.07,0.06,'#d93a3a',0,ROW2+0.46,0.43,Q,{roughness:.4});
 // disjuntor MAIOR (C40), solto
 W.big=dev(1,'cb',[{t:'C40',sz:112,b:1},{t:'1P',sz:36},{t:'230V~',sz:30}],{band:'#e03c3c'});Q.add(W.big);W.big.visible=false;
 W.xm=new T.Group();W.big.add(W.xm);W.xm.position.set(0,0,0.42);[0.78,-0.78].forEach(a=>{const b=rbox(0.62,0.09,0.06,0.03,'#ff2d2d',{emissive:'#ff2d2d',emissiveIntensity:.6});b.rotation.z=a;W.xm.add(b)});
 // barramentos
 function bar(x,color){const g=new T.Group();g.position.set(x,ROW3,0.19);Q.add(g);box(0.95,0.2,0.16,color,0,0,0,g,{roughness:.35});box(0.95,0.05,0.2,'#d2a05a',0,0,0.03,g,{metalness:.8,roughness:.3});for(let i=0;i<7;i++){const s=new T.Group();s.position.set(-0.4+i*(0.8/6),0,0.1);g.add(s);const sh=cyl(0.04,0.04,'#d3d8e2',0,0,0,s,16,{metalness:.8,roughness:.3});sh.rotation.x=Math.PI/2;box(0.07,0.014,0.014,'#2a303d',0,0,0.022,s)}return g}
 bar(-0.57,'#2f7bff');bar(0.57,'#1fa85a');

 // ---------- fios do circuito de tomadas (mundo) ----------
 const tube=(pts,col,r,o={})=>{const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const geo=new T.TubeGeometry(curve,90,r,10,false);const m=new T.Mesh(geo,M(col,Object.assign({roughness:.5},o)));m.castShadow=true;scene.add(m);return {m,curve}};
 const ty=QY+ROW2-0.41;
 W.fase=tube([[-0.2,ty,0.5],[-0.2,ty-0.3,0.5],[-0.05,ty-0.55,0.36],[0.02,-0.66,0.02],[0.03,-0.9,-0.38],[0.03,-1.5,-0.47],[0.02,-1.95,-0.47],[0.0,OUTY+0.2,-0.47]],'#22252b',0.04,{emissive:'#000000'});
 tube([[-0.45,QY+ROW3,0.4],[-0.3,-0.55,0.32],[-0.08,-0.86,-0.3],[-0.09,-1.5,-0.5],[-0.1,OUTY+0.2,-0.5]],'#2f7bff',0.03);
 tube([[0.45,QY+ROW3,0.4],[0.3,-0.55,0.32],[0.13,-0.86,-0.3],[0.13,-1.5,-0.5],[0.12,OUTY+0.2,-0.5]],'#1fa85a',0.03);
 // pontos de corrente correndo no fio fase
 W.dots=[...Array(14)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(0.034,10,8),new T.MeshBasicMaterial({color:'#ffe066',transparent:true}));scene.add(m);return m});
 // ondas de calor (sem fogo)
 const heatTex=tex(T,64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,'rgba(255,140,40,0.9)');gr.addColorStop(1,'rgba(255,90,20,0)');g.strokeStyle=gr;g.lineWidth=7;g.beginPath();for(let y=h;y>=0;y-=4){const x=w/2+Math.sin(y/22)*14;y===h?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()});
 W.heat=[...Array(8)].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(0.14,0.55),new T.MeshBasicMaterial({map:heatTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));scene.add(m);return m});
 // escudo (segredo): anel azul que corre o fio
 W.shield=new T.Mesh(new T.TorusGeometry(0.09,0.02,10,28),new T.MeshBasicMaterial({color:'#4fd1ff',transparent:true,opacity:0}));scene.add(W.shield);

 // ---------- tomada de sobrepor (3 tomadas) ----------
 const out=rbox(1.15,0.42,0.14,0.06,'#f4f5f7',{roughness:.35});radd(scene,out,0,OUTY,OUTZ);
 const sockT=tex(T,128,128,(g,w,h)=>{g.fillStyle='#e9ebef';g.fillRect(0,0,w,h);g.fillStyle='#d3d6dc';g.beginPath();g.arc(64,64,52,0,7);g.fill();g.fillStyle='#c5c9d0';g.beginPath();g.arc(64,64,40,0,7);g.fill();g.fillStyle='#23262d';[[44,72],[84,72],[64,44]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,7,0,7);g.fill()})});
 SOCK.forEach(x=>{const m=new T.Mesh(new T.CircleGeometry(0.15,28),new T.MeshStandardMaterial({map:sockT,roughness:.4}));m.position.set(x,OUTY,OUTZ+0.075);scene.add(m)});
 cyl(0.025,0.01,'#c0c6d0',-0.52,OUTY,OUTZ+0.075,scene,12).rotation.x=Math.PI/2;cyl(0.025,0.01,'#c0c6d0',0.52,OUTY,OUTZ+0.075,scene,12).rotation.x=Math.PI/2;

 // ---------- aparelhos na bancada ----------
 const AP=W.ap=[];
 // chaleira elétrica
 {const g=new T.Group();g.position.set(-1.7,BT,1.0);scene.add(g);
  const prof=[];for(let i=0;i<=12;i++){const v=i/12;prof.push(new T.Vector2(0.36-0.08*v+0.02*Math.sin(v*3.1),0.08+v*0.82))}prof.push(new T.Vector2(0.0,0.92));
  const body=new T.Mesh(new T.LatheGeometry(prof,40),M('#d7dbe2',{metalness:.55,roughness:.28}));body.castShadow=true;g.add(body);
  cyl(0.38,0.08,'#23262d',0,0.04,0,g,40);cyl(0.24,0.05,'#23262d',0,0.93,0,g,32);box(0.12,0.05,0.08,'#23262d',0,0.98,0,g);
  const h=new T.Mesh(new T.TorusGeometry(0.26,0.045,10,24,Math.PI),M('#23262d'));h.position.set(0.32,0.52,0);h.rotation.z=-Math.PI/2;h.castShadow=true;g.add(h);
  const sp=new T.Mesh(new T.ConeGeometry(0.08,0.28,16,1,true),M('#d7dbe2',{metalness:.55,roughness:.28,side:T.DoubleSide}));sp.position.set(-0.36,0.75,0);sp.rotation.z=1.0;g.add(sp);
  const led=box(0.1,0.04,0.02,'#334',0.0,0.05,0.385,g,{emissive:'#3fa9ff',emissiveIntensity:0});const sw=box(0.07,0.1,0.06,'#23262d',0.3,0.12,0.12,g);
  AP.push({g,leds:[led],top:new T.Vector3(-1.7,BT+1.25,1.0),cord:[-1.7+0.3,BT+0.04,1.0-0.25],sock:0,name:'CHALEIRA'})}
 // fritadeira (air fryer)
 {const g=new T.Group();g.position.set(-0.85,BT,1.65);scene.add(g);
  const b=rbox(0.78,0.95,0.72,0.16,'#1d2027',{roughness:.38});b.position.y=0.475;g.add(b);
  const bk=rbox(0.66,0.36,0.08,0.06,'#2a2e37',{roughness:.4});bk.position.set(0,0.26,0.38);g.add(bk);box(0.3,0.09,0.16,'#15171c',0,0.33,0.46,g);
  const scr=box(0.3,0.12,0.02,'#111',0,0.8,0.365,g,{emissive:'#ff7a1a',emissiveIntensity:0});const dial=cyl(0.07,0.04,'#3a3f4a',0,0.62,0.37,g,24);dial.rotation.x=Math.PI/2;
  const vents=tex(T,128,32,(gg,w,h)=>{gg.fillStyle='#1d2027';gg.fillRect(0,0,w,h);gg.fillStyle='#0c0d10';for(let i=0;i<10;i++)gg.fillRect(8+i*12,8,6,16)});const vm=new T.Mesh(new T.PlaneGeometry(0.4,0.1),new T.MeshStandardMaterial({map:vents}));vm.position.set(0,0.97,0.1);vm.rotation.x=-Math.PI/2;g.add(vm);
  AP.push({g,leds:[scr],top:new T.Vector3(-0.85,BT+1.3,1.65),cord:[-0.85,BT+0.06,1.65-0.36],sock:1,name:'FRITADEIRA'})}
 // micro-ondas
 {const g=new T.Group();g.position.set(1.4,BT,0.75);scene.add(g);
  const b=rbox(1.35,0.8,0.95,0.06,'#d9dde4',{roughness:.35});b.position.y=0.42;g.add(b);
  box(0.82,0.56,0.02,'#14171d',-0.2,0.42,0.48,g,{roughness:.1,metalness:.3});const inner=box(0.7,0.44,0.01,'#2a2a2a',-0.2,0.42,0.483,g,{emissive:'#ffcf6b',emissiveIntensity:0});
  box(0.04,0.4,0.05,'#aab0bb',0.25,0.42,0.5,g,{metalness:.6});
  const disp=box(0.26,0.09,0.015,'#0d1010',0.46,0.66,0.48,g,{emissive:'#38ff8a',emissiveIntensity:0});
  for(let r=0;r<3;r++)for(let k=0;k<3;k++)box(0.06,0.04,0.015,'#b9bec8',0.39+k*0.07,0.52-r*0.07,0.48,g);
  AP.push({g,leds:[inner,disp],top:new T.Vector3(1.4,BT+1.15,0.75),cord:[1.4-0.4,BT+0.05,0.75-0.45],sock:2,name:'MICRO-ONDAS'})}
 // plugues + cabos (refeitos quando o plugue sai)
 AP.forEach(a=>{const p=new T.Group();scene.add(p);const pb=rbox(0.16,0.2,0.18,0.05,'#23262d',{roughness:.45});pb.position.z=0.09;p.add(pb);box(0.08,0.08,0.06,'#2b2f38',0,0,0.2,p);a.plug=p;a.cordMesh=null;a.lastOff=-1});
 W.cordMat=M('#23262d',{roughness:.5});
 // placa "CHAME UM ELETRICISTA"
 const signT=tex(T,512,384,(g,w,h)=>{g.fillStyle='#ffc400';g.fillRect(0,0,w,h);g.strokeStyle='#10151f';g.lineWidth=16;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#10151f';g.beginPath();g.moveTo(w/2,40);g.lineTo(w/2+80,180);g.lineTo(w/2-80,180);g.closePath();g.fill();g.fillStyle='#ffc400';g.font='900 100px Arial';g.textAlign='center';g.fillText('!',w/2,170);g.fillStyle='#10151f';g.font='900 54px Arial';g.fillText('CHAME UM',w/2,262);g.fillText('ELETRICISTA',w/2,330)});
 W.sign=new T.Group();scene.add(W.sign);const sp=rbox(1.1,0.82,0.05,0.04,'#ffc400');W.sign.add(sp);const sf=new T.Mesh(new T.PlaneGeometry(1.04,0.76),new T.MeshBasicMaterial({map:signT}));sf.position.z=0.03;W.sign.add(sf);W.sign.visible=false;

 // ---------- texto grande no topo (gancho e passos) ----------
 const st=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:40px;width:1000px;top:250px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.02;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:6px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal}`;document.head.appendChild(css);
 W.bn=document.createElement('div');W.bn.id='bn';st.appendChild(W.bn);W.bnKey='';
}
const V=(...a)=>a;
function shots(c){const {N,E}=c,tEnd=N[8];
 const TOM=[-0.2,QY+ROW2,0.4],WIDE=[[0.1,-0.2,13.6],[0.1,-0.75,0]],BENCH=[[-0.1,-1.1,7.4],[-0.15,-2.45,0.9]],BRK=[[0.35,QY+ROW2+0.25,3.0],[-0.15,QY+ROW2,0]];
 const ligarT=E.ligar;
 return [
  [0,       [[-0.55,0.62,2.5],[-0.2,0.47,0]], 0.25],              // gancho: close no disjuntor, câmera recua
  [1.55,    [[0.75,0.75,5.0],[0.35,0.5,0.2]], 0.06],                // C40 com X ao lado
  [N[1]+0.05,[[0.75,0.7,4.2],[0.3,0.5,0.2]], 0.06],               // troca pelo maior
  [E.corrente+0.15,[[1.0,-0.2,6.2],[0.0,-1.0,-0.3]], 0.08],     // corrente no fio
  [E.esquenta-0.35,[[0.55,-1.25,2.6],[0.03,-1.35,-0.45]], 0.1],   // close do fio esquentando
  [N[2]+0.05,WIDE,0.05],
  [ligarT-0.55,[[-1.1,-1.6,4.3],[-1.7,-2.45,1.0]], 0.06],         // chaleira liga
  [ligarT+0.45,BRK,0.06],                                         // desarmou
  [E.desligado-0.3,BENCH,0.05],                                   // tudo desligado?
  [N[3]+0.05,[[0.0,1.0,6.6],[0.0,0.9,0]],0.05],                  // quadro inteiro
  [E.desligue-0.25,BRK,0.06],                                     // desliga o disjuntor
  [E.desconecte-0.2,[[0.55,-1.75,2.9],[0.0,-2.4,-0.4]],0.06],     // plugues saem
  [N[4]+0.05,BENCH,0.04],
  [(E.p3+E.desarmou)/2,[[0.6,-1.2,6.6],[0.2,-2.45,0.9]],0.04],
  [E.desarmou-0.35,BRK,0.06],
  [E.defeito-0.25,[[-0.45,-1.85,4.4],[-0.85,-2.55,1.65]],0.07],   // defeito na fritadeira
  [N[5]+0.05,WIDE,0.05],
  [E.sobrecarga-0.5,BRK,0.06],
  [E.nada-0.35,BENCH,0.05],
  [E.chame-0.3,[[1.25,-0.95,3.7],[1.6,-1.25,-0.5]],0.06],         // placa chame eletricista
  [N[6]+0.05,[[-0.1,QY+ROW1+0.25,3.2],[-0.4,QY+ROW1,0]],0.06],    // alerta: geral
  [E.abra-0.2,[[0.2,1.0,6.4],[0.0,0.9,0]],0.04],
  [E.mexa-0.2,[[-0.6,QY+ROW1+0.15,2.6],[-0.4,QY+ROW1,0]],0.06],
  [N[7]+0.05,[[0.0,0.9,6.2],[0.0,0.8,0]],0.05],                   // segredo
  [E.protege-0.3,[[0.8,-0.7,4.2],[0.0,-1.0,-0.3]],0.07],
  [E.aparelho-0.2,WIDE,0.05],
  [tEnd,[[0.0,0.3,15],[0,0,0]],0],
  [1e9,[[0.0,0.3,15],[0,0,0]],0]].filter(Boolean)}
function camPose(c){const S=shots(c),t=c.tn;let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.6*(u-0.5):0)),l}};
 const cur=at(i,t);if(i===0)return cur;const prev=at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/0.5));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
function timeline(c){const {N,E}=c;
 const s1=E.p3+0.35,s3=E.desarmou-0.6,s2=(s1+s3)/2;
 const trip2=Math.max(E.varios+0.4,E.sobrecarga-0.3);
 const tom=[[0.45,0,0.14],[N[1],1,0.05],[E.ligar+0.55,0,0.14],[N[3]+0.05,1,0.25],[E.desligue+0.05,0,0.35],[E.p3,1,0.25],[E.desarmou-0.15,0,0.14],[N[5]+0.05,1,0.25],[trip2,0,0.14],[E.nada-0.5,1,0.25],[E.nada+0.35,0,0.14],[N[6]+0.05,1,0.25]];
 const dg=[[E.alerta+0.35,0,0.35],[N[7]+0.1,1,0.25]];
 // interruptor dos aparelhos
 const sw=[[],[],[]];[0,1,2].forEach(i=>sw[i].push([N[1]+0.25+i*0.15,N[2]]));sw[0].push([E.ligar-0.1,E.desligado-0.25]);
 sw[0].push([s1,s2-0.05]);sw[2].push([s2,s3-0.05]);sw[1].push([s3,N[5]]);
 [0,1,2].forEach(i=>{sw[i].push([E.varios-0.15+i*0.15,E.nada-0.6]);sw[i].push([N[7]+0.4+i*0.15,1e9])});
 // plugado (eventos 1/0)
 const pg=[0,1,2].map(i=>[[E.desconecte+i*0.2,0,0.25]]);
 pg[0].push([s1-0.25,1,0.25],[s2-0.25,0,0.25]);pg[2].push([s2-0.25,1,0.25],[s3-0.25,0,0.25]);pg[1].push([s3-0.25,1,0.25]);
 pg[0].push([N[5]+0.05,1,0.25]);pg[2].push([N[5]+0.05,1,0.25]);
 [0,1,2].forEach(i=>{pg[i].push([E.nada-0.45+i*0.1,0,0.25],[N[7]+0.1,1,0.25]);pg[i].sort((a,b)=>a[0]-b[0])});
 return {tom,dg,sw,pg,s1,s2,s3,trip2}}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[8];
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 const TLs=timeline(c);
 // disjuntor C20 / C40 (troca na fala 2)
 const swap0=Math.max(N[1]+0.2,E.corrente-1.0);
 const out1=seg(t,swap0,swap0+0.45),back=seg(t,N[2]+0.2,N[2]+0.65);
 const c20=W.cb[1];const inL1=t>=swap0&&t<N[2]+0.2;
 c20.visible=!(t>=swap0+0.45&&t<N[2]+0.2);
 if(t<N[2]){c20.position.set(-0.2+out1*1.6,ROW2+out1*0.9,0.19+out1*1.2)}else{const e=1-Math.pow(1-back,3);c20.position.set(-0.2,ROW2+(1-e)*1.2,0.19+(1-e)*0.8)}
 const bigIn=seg(t,swap0+0.3,swap0+0.8),bigOut=seg(t,N[2],N[2]+0.35);
 W.big.visible=t>=E.maior-0.15&&t<N[2]+0.35;
 const fx=0.9,fy=ROW2-0.05,fz=0.85;const bob=0.03*Math.sin(t*3);
 if(t<N[2]){const e=1-Math.pow(1-bigIn,3);W.big.position.set(lerp(fx,-0.2,e),lerp(fy+bob,ROW2,e),lerp(fz,0.19,e));W.big.rotation.y=lerp(-0.35,0,e)}
 else{W.big.position.set(lerp(-0.2,1.8,bigOut),ROW2+bigOut*1.0,0.19+bigOut*1.2)}
 W.big.scale.setScalar(t<E.maior+0.3?Math.max(0.01,eob((t-E.maior+0.15)/0.35)):1);
 W.xm.visible=t<swap0+0.25;W.xm.scale.setScalar(Math.max(0.01,eob((t-E.maior)/0.3)));
 W.big.userData.set(1);
 // alavancas
 const kTom=lever(t,TLs.tom),kDg=lever(t,TLs.dg);c20.userData.set(kTom);W.dg.userData.set(kDg);
 const power=(inL1&&t>=swap0+0.8)?1:(kTom>0.5&&kDg>0.5&&c20.visible?1:0);
 // aparelhos
 let flow=0;
 W.ap.forEach((a,i)=>{const sOn=TLs.sw[i].some(([x,y])=>t>=x&&t<y);const pk=lever(t,TLs.pg[i],1);const on=sOn&&pk>0.95&&power;if(on)flow++;
  a.leds.forEach(m=>m.material.emissiveIntensity=on?1.3:0);
  // plugue
  const sx=SOCK[a.sock],off=1-pk;const px=sx+off*0.05*(i-1),py=OUTY-off*0.42,pz=OUTZ+0.075+off*0.38;a.plug.position.set(px,py,pz);a.plug.rotation.x=off*0.9;
  const key=Math.round(off*100);if(key!==a.lastOff){a.lastOff=key;if(a.cordMesh){a.cordMesh.geometry.dispose();W.T&&c.scene.remove(a.cordMesh)}
   const back=new T.Vector3(0,0,0.24).applyEuler(a.plug.rotation).add(a.plug.position);const [cx,cy,cz]=a.cord;
   const pts=[back,new T.Vector3(px,Math.max(BT+0.03,py-0.15),pz+0.28),new T.Vector3((px*0.6+cx*0.4),BT+0.025,Math.max(pz+0.4,0.2)),new T.Vector3(cx,BT+0.025,cz-0.18),new T.Vector3(cx,cy,cz)];
   const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,0.022,8,false);a.cordMesh=new T.Mesh(geo,W.cordMat);a.cordMesh.castShadow=true;c.scene.add(a.cordMesh)}});
 // corrente no fio
 const big=inL1&&t>=swap0+0.8;const fl=big?3:flow;
 W.dots.forEach((m,i)=>{const sp=0.18+0.16*fl;const u=((t*sp+i/W.dots.length)%1);m.position.copy(W.fase.curve.getPointAt(1-u));m.material.opacity=fl>0?0.9:0;m.visible=fl>0;m.scale.setScalar(big?1.35:1)});
 // aquecimento do fio (só na fala 2)
 const hgt=seg(t,E.aguenta-0.5,E.esquenta+0.25)*(1-seg(t,N[2],N[2]+0.7));
 const col=new T.Color('#22252b');if(hgt>0){const o=new T.Color('#ff7a1a'),r=new T.Color('#ff2a12');col.lerp(o,clamp01(hgt*1.6));if(hgt>0.6)col.lerp(r,(hgt-0.6)/0.4)}
 W.fase.m.material.color.copy(col);W.fase.m.material.emissive.copy(col);W.fase.m.material.emissiveIntensity=hgt*0.85;
 W.heat.forEach((m,i)=>{const k=((t*0.6+i/W.heat.length)%1);const y=-0.95-((i*0.37)%1)*1.0;m.position.set(0.03+Math.sin(i*2.3+t*2)*0.04,y+k*0.45,-0.35);m.material.opacity=hgt*0.55*Math.sin(k*Math.PI);m.lookAt(camera.position)});
 if(hgt>0.5)c.shake=0.15;
 // segredo: anel de proteção corre o fio
 const sh=seg(t,E.protege-0.1,E.protege+1.1);W.shield.material.opacity=(sh>0&&sh<1)?0.9*Math.sin(sh*Math.PI):0;
 if(sh>0&&sh<1){const p=W.fase.curve.getPointAt(sh);const tg=W.fase.curve.getTangentAt(sh);W.shield.position.copy(p);W.shield.lookAt(p.clone().add(tg));W.shield.scale.setScalar(1+0.3*Math.sin(t*20))}
 // placa
 W.sign.visible=t>=E.chame-0.15&&t<N[6];const sk=clamp01((t-E.chame+0.15)/0.5);const se=1-Math.pow(1-sk,3);W.sign.position.set(1.6,-1.25+(1-se)*1.6+(sk>=1?0.03*Math.sin((t-E.chame-0.35)*16)*Math.exp(-(t-E.chame-0.35)*6):0),-0.55);W.sign.rotation.z=(1-se)*0.25;
 // ---------- rótulos 3D ----------
 const Lb=(id,txt,pos,bg,fg,on,t0)=>c.label(id,txt,pos,{bg,fg,a:on?seg(t,t0,t0+0.2):0,s:eob((t-t0)/0.3)});
 const V3=(x,y,z)=>new T.Vector3(x,y,z),brkL=V3(-0.2,QY+ROW2+0.75,0.5);
 const trips=[0.45,TLs.tom[2][0],TLs.tom[6][0],TLs.trip2,TLs.tom[10][0]];let tr=-1;trips.forEach(x=>{if(t>=x&&t<x+1.0)tr=x});
 Lb('trip','DESARMOU!',brkL,'#ff3b3b','#fff',tr>=0&&tr!==0.45,tr);
 Lb('maior','C40 MAIOR',V3(0.9,QY+ROW2+0.7,0.9),'#ff3b3b','#fff',t>=E.maior&&t<N[1]+0.1,E.maior);
 Lb('cor','MAIS CORRENTE',V3(0.03,-0.65,-0.2),'#ffc400','#10151f',t>=E.corrente+0.3&&t<E.esquenta-0.4,E.corrente+0.3);
 Lb('lig','LIGOU',W.ap[0].top,'#fff','#10151f',t>=E.ligar&&t<E.ligar+0.6,E.ligar);
 Lb('des','TUDO DESLIGADO?',V3(-0.2,BT+1.5,1.2),'#fff','#10151f',t>=E.desligado&&t<N[3]-0.1,E.desligado);
 Lb('off','DESLIGADO',brkL,'#1fa85a','#fff',t>=E.desligue+0.35&&t<E.desconecte-0.2,E.desligue+0.35);
 Lb('dc','DESCONECTE',V3(0,OUTY+0.45,-0.3),'#fff','#10151f',t>=E.desconecte&&t<N[4]-0.1,E.desconecte);
 [0,2].forEach((i,k)=>{const t0=(k===0?TLs.s1:TLs.s2)+0.35,t1=(k===0?TLs.s2:TLs.s3)-0.1;Lb('ok'+i,'OK ✓',W.ap[i].top,'#1fa85a','#fff',t>=t0&&t<t1,t0)});
 Lb('def','DEFEITO NELE',W.ap[1].top,'#ff3b3b','#fff',t>=E.defeito&&t<N[5]-0.05,E.defeito);
 Lb('var','VÁRIOS JUNTOS',V3(-0.2,BT+1.5,1.2),'#fff','#10151f',t>=E.varios&&t<TLs.trip2-0.05,E.varios);
 Lb('nada','NADA LIGADO',V3(-0.2,BT+1.5,1.2),'#fff','#10151f',t>=E.nada&&t<E.chame-0.3,E.nada);
 Lb('dgo','GERAL DESLIGADO',V3(-0.4,QY+ROW1+0.75,0.5),'#1fa85a','#fff',t>=E.alerta+0.6&&t<N[7]-0.05,E.alerta+0.6);
 Lb('prot','PROTEGE O FIO',V3(0.03,-1.2,-0.3),'#4fd1ff','#10151f',t>=E.protege&&t<E.aparelho-0.25,E.protege);
 // ---------- texto grande no topo ----------
 let bn='',bc='#fff',bs=96;
 if(t<N[1]){bn='NÃO TROQUE<br>POR UM MAIOR';bc='#ffc400';bs=104}
 else if(t<N[2]){if(t>=E.esquenta){bn='FIO ESQUENTA';bc='#ff6a2a'}}
 else if(t<N[3])bn='<span class="n">1/3</span>QUANDO?';
 else if(t<N[4])bn='<span class="n">2/3</span>DESLIGUE';
 else if(t<N[5])bn='<span class="n">3/3</span>UM POR VEZ';
 else if(t<N[6]){if(t>=E.chame){bn='CHAME UM<br>ELETRICISTA';bc='#ffc400'}else if(t>=E.sobrecarga){bn='SOBRECARGA';bc='#ff8a2a'}}
 else if(t<N[7]){if(t>=E.alerta){bn='⚠ ALERTA';bc='#ff3b3b'}}
 else if(t<tEnd){if(t>=E.segredo){bn='O SEGREDO';bc='#ffc400'}}
 const kk=bn+bc;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bc;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0);W.bn.style.opacity=bn&&t<tEnd-0.05?1:0;W.bn.style.transform=`scale(${t<0.05?1:0.8+0.2*eob(since/0.22)})`;
 // efeitos
 trips.forEach(x=>{if(t>=x&&t<x+0.3)c.doFlash(x,0.22,0.3,'#ff3b3b')});
 if(trips.some(x=>t>=x&&t<x+0.35))c.shake=Math.max(c.shake,0.8);
 if(t>=E.alerta&&t<E.alerta+0.35)c.doFlash(E.alerta,0.25,0.35,'#ff3b3b');
 if(t>=E.chame-0.15+0.5&&t<E.chame+0.6)c.shake=Math.max(c.shake,0.4);
 c.vig=(t>=E.alerta&&t<N[7])?0.5:0.3;
}
return{init,render,keywords,brand:'full'}})();
