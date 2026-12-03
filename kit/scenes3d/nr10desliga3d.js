// Cena 3D "Pode mexer na instalação sem desligar? A NR-10 responde." (estilo QDC, bancada realista).
// Quadro de força com porta aberta na parede perfurada: chave seccionadora com manopla e orelha para cadeado,
// barramento de cobre, disjuntores, barra de terra. Na bancada: detector de tensão, cadeado e etiqueta,
// prancheta de procedimento, crachá de autorização. Passos: seccionar, travar, testar, aterrar/proteger, sinalizar.
// Tudo sem marca. Aleatoriedade com semente fixa (os 4 workers precisam desenhar igual).
window.SCENE=(function(){
let W={};
const keywords=['desligar','nr10','regra','desenergizar','exceção','procedimento','autorizado','passo','seccione','desligue','religue','cadeado','etiqueta','detector','tensão','aterramento','proteja','energizado','sinalize','serviço','alerta','treinado','segredo','teste','toque'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const BY=-3.0;                 // tampo da bancada
const PY=0.6;                  // centro do quadro (mundo)
const SY=PY+0.85;              // centro da seccionadora / manopla
const BARS=[0.1,-0.12,-0.34];  // barramento (y local do quadro)
const TIPX=0.38;               // onde a ponta da chave/detector encosta na barra
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
function bolt(g,cx,cy,s,col){g.fillStyle=col;g.beginPath();g.moveTo(cx+0.1*s,cy-0.5*s);g.lineTo(cx-0.22*s,cy+0.06*s);g.lineTo(cx-0.01*s,cy+0.06*s);g.lineTo(cx-0.12*s,cy+0.5*s);g.lineTo(cx+0.24*s,cy-0.1*s);g.lineTo(cx+0.03*s,cy-0.1*s);g.closePath();g.fill()}
function tri(g,cx,cy,s){g.fillStyle='#10151f';g.beginPath();g.moveTo(cx,cy-0.55*s);g.lineTo(cx+0.62*s,cy+0.5*s);g.lineTo(cx-0.62*s,cy+0.5*s);g.closePath();g.fill();g.fillStyle='#ffc400';g.beginPath();g.moveTo(cx,cy-0.42*s);g.lineTo(cx+0.5*s,cy+0.43*s);g.lineTo(cx-0.5*s,cy+0.43*s);g.closePath();g.fill();bolt(g,cx,cy+0.08*s,0.62*s,'#10151f')}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',22,46);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.75));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(2.5,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.7,16);fill.position.set(-4,1,5);scene.add(fill);
 W.arcL=new T.PointLight('#bfe3ff',0,3);scene.add(W.arcL);
 W.redL=new T.PointLight('#ff3030',0,4);W.redL.position.set(0,PY+1.4,0.9);scene.add(W.redL);
 W.alL=new T.PointLight('#ff3030',0,14);W.alL.position.set(-1.5,2,4);scene.add(W.alL);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.45,metalness:.05},o));
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={},r2)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r2==null?r:r2,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const sph=(r,col,x=0,y=0,z=0,p=scene,o={})=>{const m=new T.Mesh(new T.SphereGeometry(r,20,14),M(col,o));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
 const plane=(w,h,t,x,y,z,p=scene,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial(Object.assign({map:t,roughness:.6},o)));m.position.set(x,y,z);m.receiveShadow=true;p.add(m);return m};
 function rbox(w,h,d,r,col,o={}){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:Math.max(0.005,d-0.03),bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);const m=new T.Mesh(g,M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 const radd=(p,m,x,y,z)=>{m.position.set(x,y,z);p.add(m);return m};
 const screw=(p,x,y,z,r=0.035)=>{const s=new T.Group();s.position.set(x,y,z);p.add(s);const h=cyl(r,0.03,'#d3d8e2',0,0,0,s,18,{metalness:.8,roughness:.3});h.rotation.x=Math.PI/2;box(r*1.6,r*0.32,0.012,'#2a303d',0,0,0.017,s,{},false);box(r*0.32,r*1.6,0.012,'#2a303d',0,0,0.017,s,{},false);return s};
 const tube=(pts,col,r,o={},p=scene)=>{const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)));const geo=new T.TubeGeometry(curve,90,r,10,false);const m=new T.Mesh(geo,M(col,Object.assign({roughness:.5},o)));m.castShadow=true;p.add(m);return {m,curve}};

 // ---------- parede perfurada + bancada + prateleira ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.strokeStyle='rgba(120,150,200,.12)';g.beginPath();g.arc(x-1,y-1,5,3.6,5.6);g.stroke()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(5,5);
 const wall=new T.Mesh(new T.PlaneGeometry(18,14),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(0,1.5,-0.62);wall.receiveShadow=true;scene.add(wall);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+rnd()*40},${40+rnd()*25},20,${0.12+rnd()*0.15})`;g.fillRect(0,rnd()*h,w,1+rnd()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const bench=new T.Mesh(new T.BoxGeometry(12,0.25,4.5),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(0,BY-0.125,1.55);bench.receiveShadow=true;scene.add(bench);
 box(12,1.4,0.3,'#2a2f3b',0,-3.95,3.7);box(0.3,3,4,'#2a2f3b',-5.6,-4.6,1.6);box(0.3,3,4,'#2a2f3b',5.6,-4.6,1.6);
 box(7,0.1,0.5,'#8a5a2f',0,4.7,-0.35);cyl(0.22,0.5,'#2a2f3b',2.6,5.05,-0.3,scene,20);
 // ferramentas penduradas no painel perfurado
 const hang=new T.Group();hang.position.set(-2.75,1.1,-0.5);scene.add(hang);cyl(0.06,0.8,'#ff8a3d',0,0,0.05,hang);cyl(0.018,0.6,'#c9d4f0',0,-0.7,0.05,hang,10,{metalness:.8});
 const hang2=new T.Group();hang2.position.set(-3.3,0.7,-0.5);scene.add(hang2);box(0.12,0.9,0.06,'#c93a3a',-0.08,0,0.05,hang2);box(0.12,0.9,0.06,'#c93a3a',0.08,0,0.05,hang2);box(0.1,0.35,0.07,'#aab4c8',0,0.6,0.05,hang2,{metalness:.6});
 // placa de risco elétrico na parede
 const dzT=tex(T,512,600,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d61f2b';g.fillRect(0,0,w,130);g.fillStyle='#fff';g.font='900 96px Arial';g.textAlign='center';g.fillText('PERIGO',w/2,100);tri(g,w/2,300,250);g.fillStyle='#10151f';g.font='900 50px Arial';g.fillText('RISCO DE',w/2,505);g.fillText('CHOQUE ELÉTRICO',w/2,562);g.strokeStyle='#10151f';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8)});
 const dz=new T.Group();dz.position.set(-2.55,-1.0,-0.57);scene.add(dz);box(1.06,1.24,0.03,'#e9ecf1',0,0,0,dz);plane(1.0,1.18,dzT,0,0,0.02,dz);

 // ---------- quadro de força (porta aberta) ----------
 const P=W.P=new T.Group();P.position.set(0,PY,0);scene.add(P);
 box(2.5,3.3,0.06,'#aeb6c3',0,0,-0.55,P,{metalness:.45,roughness:.38});
 box(2.3,3.1,0.03,'#e4e8ee',0,0,-0.5,P,{roughness:.5});                                  // placa de montagem
 [[0,1.62,2.5,0.08],[0,-1.62,2.5,0.08]].forEach(([x,y,w,h])=>box(w,h,0.78,'#b8bfca',x,y,-0.17,P,{metalness:.45,roughness:.38}));
 [-1.22,1.22].forEach(x=>box(0.08,3.3,0.78,'#b8bfca',x,0,-0.17,P,{metalness:.45,roughness:.38}));
 [[0,1.62],[0,-1.62]].forEach(([x,y])=>box(2.52,0.1,0.06,'#9aa3b4',x,y,0.22,P,{metalness:.5}));
 [-1.22,1.22].forEach(x=>box(0.1,3.32,0.06,'#9aa3b4',x,0,0.22,P,{metalness:.5}));
 // porta aberta (dobradiça à esquerda) com adesivo de risco
 const door=new T.Group();door.position.set(-1.27,0,0.24);door.rotation.y=-2.0;P.add(door);
 const dm=rbox(2.48,3.28,0.06,0.05,'#bcc3ce',{metalness:.45,roughness:.36});dm.position.set(1.24,0,0);door.add(dm);
 const stT=tex(T,256,240,(g,w,h)=>{g.clearRect(0,0,w,h);tri(g,w/2,h/2+6,220)});
 const st=new T.Mesh(new T.PlaneGeometry(0.7,0.66),new T.MeshBasicMaterial({map:stT,transparent:true}));st.position.set(1.24,0.6,-0.04);st.rotation.y=Math.PI;door.add(st);
 box(0.06,0.4,0.08,'#2a2f3b',2.3,0,-0.06,door);
 // cabos de entrada (vêm de cima, sempre energizados)
 [-0.3,0,0.3].forEach((x,i)=>tube([[x*1.6,6.5,-0.35],[x*1.4,3.0,-0.35],[x,PY+1.85,-0.15],[x,PY+1.42,-0.05]],['#7a4a2a','#1a1d24','#8a8f99'][i],0.06,{roughness:.55}));
 // ---- chave seccionadora (corpo, bornes de linha em cima, manopla na frente) ----
 const SB=rbox(1.1,0.8,0.45,0.05,'#3a3f4a',{roughness:.4});radd(P,SB,0,0.85,-0.27);
 for(let i=0;i<5;i++)box(1.0,0.012,0.02,'#2a2e37',0,0.85-0.3+i*0.15,-0.03,P,{},false);
 W.lineT=[];[-0.3,0,0.3].forEach(x=>{const b=box(0.2,0.16,0.3,'#c9933f',x,1.3,-0.2,P,{metalness:.8,roughness:.3});W.lineT.push(b);screw(P,x,1.3,-0.04,0.04)});
 [-0.3,0,0.3].forEach(x=>{box(0.2,0.14,0.3,'#c9933f',x,0.4,-0.2,P,{metalness:.8,roughness:.3});screw(P,x,0.4,-0.04,0.04)});
 // placa da manopla (impressa)
 const hpT=tex(T,512,512,(g,w,h)=>{g.fillStyle='#ffc400';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.textAlign='center';g.font='900 92px Arial';g.fillText('I',w/2,104);g.font='800 42px Arial';g.fillText('LIGA',w/2,150);g.font='900 92px Arial';g.fillText('O',w-80,h/2+20);g.font='800 34px Arial';g.fillText('DESL.',w-80,h/2+66);g.strokeStyle='#10151f';g.lineWidth=10;g.strokeRect(8,8,w-16,h-16);g.beginPath();g.arc(w/2,h/2,120,0,7);g.lineWidth=5;g.stroke()});
 plane(0.62,0.62,hpT,0,0.85,0.005,P,{roughness:.5});
 // orelha fixa (para o cadeado) à direita da placa
 const tab=rbox(0.16,0.1,0.06,0.03,'#9aa3b4',{metalness:.8,roughness:.3});radd(P,tab,0.38,0.85,0.06);
 const hole=cyl(0.025,0.08,'#1a1d24',0.41,0.85,0.06,P,12);hole.rotation.x=Math.PI/2;
 W.handle=new T.Group();W.handle.position.set(0,0.85,0.05);P.add(W.handle);
 const hb=cyl(0.15,0.08,'#c62828',0,0,0,W.handle,28,{roughness:.32});hb.rotation.x=Math.PI/2;
 const arm=rbox(0.13,0.46,0.1,0.05,'#d32f2f',{roughness:.32});radd(W.handle,arm,0,0.17,0.06);
 const ar2=rbox(0.08,0.06,0.06,0.02,'#a32020');radd(W.handle,ar2,0,0.36,0.11);
 const ahole=cyl(0.025,0.11,'#1a1d24',0,0.33,0.07,W.handle,12);ahole.rotation.x=Math.PI/2;
 // lâmpada piloto (vermelha ligado / verde desligado)
 W.pilotR=cyl(0.07,0.06,'#5a1010',-0.45,1.2,0.0,P,20,{emissive:'#ff2a2a',emissiveIntensity:1.6});W.pilotR.rotation.x=Math.PI/2;
 W.pilotG=cyl(0.07,0.06,'#0f3d1f',0.45,1.2,0.0,P,20,{emissive:'#2ecc71',emissiveIntensity:0});W.pilotG.rotation.x=Math.PI/2;
 // cabos de saída da seccionadora até o barramento
 [-0.3,0,0.3].forEach((x,i)=>tube([[x,0.33,-0.12],[x,0.25,-0.1],[x*1.6-0.7+i*0.0,BARS[i]+0.02,-0.06],[-0.8,BARS[i],-0.06]],['#7a4a2a','#1a1d24','#8a8f99'][i],0.035,{},P));
 // ---- barramento de cobre com isoladores ----
 const busT=['L1','L2','L3'].map(s=>tex(T,128,64,(g,w,h)=>{g.fillStyle='#d68a4a';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 40px Arial';g.textAlign='center';g.fillText(s,w/2,46)}));
 W.bars=BARS.map((y,i)=>{const m=box(1.9,0.09,0.06,'#d68a4a',0,y,-0.05,P,{metalness:.85,roughness:.28,emissive:'#ff9a3a',emissiveIntensity:0});const lb=new T.Mesh(new T.PlaneGeometry(0.2,0.09),new T.MeshStandardMaterial({map:busT[i],metalness:.6,roughness:.3}));lb.position.set(-0.75,y,-0.018);P.add(lb);for(let k=0;k<3;k++)screw(P,-0.3+k*0.45,y,-0.015,0.022);return m});
 [-0.95,0.95].forEach(x=>{const s=rbox(0.14,0.62,0.22,0.03,'#c62828',{roughness:.4});radd(P,s,x,-0.12,-0.2)});
 // ---- trilho DIN + disjuntores ----
 const MW=0.19,H=0.92,D=0.5;
 box(1.9,0.35,0.025,'#b9c1cf',0,-0.98,-0.47,P,{metalness:.7,roughness:.35});
 function lab(lines,w,h,{bg='#f3f5f9',band=null}={}){return tex(T,w,h,(g,W_,H_)=>{g.fillStyle=bg;g.fillRect(0,0,W_,H_);if(band){g.fillStyle=band;g.fillRect(0,0,W_,H_*0.1)}g.textAlign='center';let y=H_*0.16;lines.forEach(ln=>{const sz=ln.sz||H_*0.12;g.font=`${ln.b?'900':'600'} ${sz}px Arial`;g.fillStyle=ln.col||'#10151f';g.fillText(ln.t,W_/2,y+sz*0.8);y+=sz*1.18})})}
 function dev(r){const g=new T.Group();g.add(rbox(MW-0.006,H,D,0.018,'#e9ecf1',{roughness:.32}));box(MW*0.94,H*0.64,0.05,'#f6f7fa',0,0.13,D/2+0.012,g,{roughness:.25});
  const lp=new T.Mesh(new T.PlaneGeometry(MW*0.9,H*0.36),new T.MeshBasicMaterial({map:lab([{t:r,sz:104,b:1},{t:'1P',sz:34},{t:'230V~',sz:30}],256,256,{band:'#9aa3b4'})}));lp.position.set(0,0.27,D/2+0.043);g.add(lp);
  box(MW*0.82,0.26,0.04,'#161a22',0,-0.07,D/2+0.045,g);const lv=new T.Group();lv.position.set(0,-0.07,D/2+0.07);g.add(lv);box(MW*0.55,0.15,0.11,'#101319',0,0,0.03,lv,{roughness:.35});
  [-1,1].forEach(s=>{box(MW*0.7,0.1,0.07,'#8f97a8',0,s*0.41,D/2-0.01,g,{roughness:.6});screw(g,0,s*0.41,D/2+0.05,0.036)});g.userData.lv=lv;return g}
 W.cbs=['C16','C20','C20','C10','C25','C32'].map((r,i)=>{const d=dev(r);d.position.set(-0.47+i*MW,-0.98,-0.47+D/2+0.02);P.add(d);return d});
 // ---- barra de terra (PE) ----
 const peT=tex(T,256,128,(g,w,h)=>{const s=16;for(let x=-h;x<w;x+=s*2){g.fillStyle='#1fa85a';g.fillRect(0,0,0,0)}g.fillStyle='#22a04a';g.fillRect(0,0,w,h);g.fillStyle='#ffd400';for(let x=-h;x<w+h;x+=40){g.beginPath();g.moveTo(x,h);g.lineTo(x+20,h);g.lineTo(x+20+h,0);g.lineTo(x+h,0);g.fill()}});
 const peB=new T.Mesh(new T.BoxGeometry(0.9,0.14,0.12),new T.MeshStandardMaterial({map:peT,roughness:.45}));peB.position.set(-0.55,-1.43,-0.38);peB.castShadow=true;P.add(peB);
 box(0.86,0.06,0.08,'#c9933f',-0.55,-1.43,-0.29,P,{metalness:.85,roughness:.3});for(let k=0;k<5;k++)screw(P,-0.9+k*0.18,-1.43,-0.245,0.022);
 const gT=tex(T,128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#10151f';g.lineWidth=9;g.beginPath();g.moveTo(64,16);g.lineTo(64,62);g.moveTo(26,62);g.lineTo(102,62);g.moveTo(40,82);g.lineTo(88,82);g.moveTo(54,102);g.lineTo(74,102);g.stroke()});
 plane(0.16,0.16,gT,-1.1,-1.43,-0.32,P);
 // cabos de saída dos disjuntores (descem)
 W.cbs.forEach((d,i)=>{const x=-0.47+i*MW;tube([[x,-1.42,0.08],[x,-1.52,0.08],[x*0.6+0.25,-1.6,-0.1],[x*0.4+0.4,-2.0,-0.45],[x*0.4+0.4,-4.0,-0.5]],i%2?'#1a1d24':'#2f7bff',0.03)});

 // ---------- bancada: detector, cadeado, prancheta, crachá, ferramentas ----------
 // detector de tensão (caneta): eixo +y = ponta
 W.det=new T.Group();scene.add(W.det);
 cyl(0.065,0.55,'#ffc400',0,0,0,W.det,20,{roughness:.35});cyl(0.067,0.16,'#1a1d24',0,-0.3,0,W.det,20,{roughness:.5});cyl(0.05,0.22,'#e9ecf1',0,0.37,0,W.det,16,{roughness:.3},0.018);
 W.detLed=cyl(0.045,0.06,'#3a3f4a',0,0.25,0,W.det,16,{emissive:'#ff2020',emissiveIntensity:0,transparent:true,opacity:.95});
 box(0.02,0.14,0.03,'#1a1d24',0.065,0.0,0,W.det);
 W.detHome=[1.35,BY+0.07,1.7];
 // cadeado + etiqueta
 W.lock=new T.Group();scene.add(W.lock);
 const lb=rbox(0.2,0.24,0.1,0.03,'#d32f2f',{roughness:.35});lb.position.y=-0.15;W.lock.add(lb);
 const sk=new T.Mesh(new T.TorusGeometry(0.065,0.016,10,24,Math.PI),M('#cfd6e2',{metalness:.85,roughness:.25}));sk.position.y=0.02;W.lock.add(sk);
 cyl(0.016,0.06,'#cfd6e2',-0.065,-0.01,0,W.lock,10,{metalness:.85});cyl(0.016,0.06,'#cfd6e2',0.065,-0.01,0,W.lock,10,{metalness:.85});
 sph(0.02,'#1a1d24',0,-0.2,0.05,W.lock);
 const tgT=tex(T,256,420,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d61f2b';g.fillRect(0,0,w,140);g.fillStyle='#fff';g.font='900 54px Arial';g.textAlign='center';g.fillText('PERIGO',w/2,95);g.fillStyle='#10151f';g.font='900 50px Arial';g.fillText('NÃO',w/2,215);g.fillText('LIGUE',w/2,272);g.font='800 25px Arial';g.fillText('EM MANUTENÇÃO',w/2,340);g.font='600 22px Arial';g.fillText('BLOQUEIO',w/2,385);g.fillStyle='#10151f';g.beginPath();g.arc(w/2,24,12,0,7);g.fill()});
 W.tagG=new T.Group();W.tagG.position.set(0,-0.27,0.0);W.lock.add(W.tagG);
 W.tag=new T.Mesh(new T.PlaneGeometry(0.3,0.5),new T.MeshStandardMaterial({map:tgT,roughness:.6,side:T.DoubleSide}));W.tag.position.set(0,-0.27,0.03);W.tag.castShadow=true;W.tagG.add(W.tag);
 const cord=cyl(0.006,0.06,'#10151f',0,-0.01,0.03,W.tagG,6);
 W.lockHome=[2.05,BY+0.07,1.05];
 // prancheta com o procedimento
 const prT=tex(T,512,640,(g,w,h)=>{g.fillStyle='#fbfbf7';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 46px Arial';g.textAlign='center';g.fillText('PROCEDIMENTO',w/2,78);g.font='800 32px Arial';g.fillText('DESENERGIZAÇÃO',w/2,124);g.textAlign='left';g.font='700 38px Arial';['1 SECCIONAR','2 TRAVAR','3 TESTAR','4 ATERRAR','5 SINALIZAR'].forEach((s,i)=>{const y=215+i*84;g.strokeStyle='#10151f';g.lineWidth=4;g.strokeRect(40,y-32,36,36);g.fillText(s,96,y)})});
 W.clip=new T.Group();W.clip.position.set(-1.95,BY,0.35);W.clip.rotation.y=0.22;scene.add(W.clip);
 const cb=new T.Group();cb.rotation.x=-0.16;W.clip.add(cb);box(0.86,1.18,0.04,'#8a5a2f',0,0.59,0,cb,{roughness:.8});plane(0.76,0.95,prT,0,0.55,0.025,cb);box(0.36,0.12,0.06,'#aab4c8',0,1.14,0.03,cb,{metalness:.8,roughness:.3});
 // crachá de autorização (sem rosto: só capacete)
 const bdT=tex(T,320,460,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1f4fa3';g.fillRect(0,0,w,96);g.fillStyle='#fff';g.font='900 40px Arial';g.textAlign='center';g.fillText('NR-10',w/2,64);g.fillStyle='#dfe5ee';g.fillRect(85,120,150,150);g.fillStyle='#f5f6f8';g.strokeStyle='#8a93a5';g.lineWidth=5;g.beginPath();g.arc(160,215,52,Math.PI,0);g.closePath();g.fill();g.stroke();g.fillRect(96,212,128,12);g.strokeRect(96,212,128,12);g.fillStyle='#10151f';g.font='900 34px Arial';g.fillText('PROFISSIONAL',w/2,330);g.fillStyle='#1fa85a';g.fillRect(30,356,w-60,62);g.fillStyle='#fff';g.font='900 36px Arial';g.fillText('AUTORIZADO',w/2,400)});
 W.badge=new T.Group();W.badge.position.set(-0.75,BY,1.75);W.badge.rotation.y=-0.15;scene.add(W.badge);
 const bdg=new T.Group();bdg.rotation.x=-0.5;W.badge.add(bdg);box(0.64,0.9,0.03,'#e9ecf1',0,0.42,0,bdg);plane(0.6,0.86,bdT,0,0.42,0.017,bdg);box(0.1,0.06,0.1,'#2a2f3b',0,0.03,0.08,W.badge);
 // ferramentas e rolos (decoração)
 const tl=new T.Group();tl.position.set(-2.9,BY,2.45);tl.rotation.y=0.35;scene.add(tl);const sd=cyl(0.07,0.6,'#ff8a3d',0,0.07,0,tl);sd.rotation.z=Math.PI/2;const sdb=cyl(0.02,0.55,'#c9d4f0',0.55,0.07,0,tl,10,{metalness:.8});sdb.rotation.z=Math.PI/2;
 const pl=new T.Group();pl.position.set(2.95,BY+0.06,2.45);pl.rotation.y=-0.5;scene.add(pl);box(0.14,0.06,0.9,'#c93a3a',0.08,0.04,0,pl);box(0.14,0.06,0.9,'#c93a3a',-0.08,0.04,0,pl);box(0.4,0.07,0.1,'#aab4c8',0,0.04,-0.55,pl,{metalness:.7});
 const roll=new T.Mesh(new T.TorusGeometry(0.35,0.16,10,28),M('#22252b'));roll.rotation.x=Math.PI/2;roll.position.set(3.4,BY+0.15,0.6);roll.castShadow=true;scene.add(roll);
 const roll2=roll.clone();roll2.material=M('#4aa8ff');roll2.position.set(-3.5,BY+0.15,1.0);scene.add(roll2);

 // ---------- aterramento temporário: 3 garras + cabo verde-amarelo até a barra PE ----------
 const gyT=tex(T,64,256,(g,w,h)=>{g.fillStyle='#22a04a';g.fillRect(0,0,w,h);g.fillStyle='#ffd400';for(let y=0;y<h;y+=48)g.fillRect(0,y,w,24)});gyT.wrapS=gyT.wrapT=T.RepeatWrapping;gyT.repeat.set(1,8);
 const gyM=new T.MeshStandardMaterial({map:gyT,roughness:.5});
 W.clamps=BARS.map((y,i)=>{const g=new T.Group();P.add(g);const bd=rbox(0.16,0.2,0.16,0.04,'#8f97a8',{metalness:.75,roughness:.32});g.add(bd);const jaw=box(0.18,0.05,0.2,'#6a7280',0,-0.06,-0.04,g,{metalness:.8});const tb=cyl(0.03,0.3,'#d0d6e0',0,0.24,0,g,12,{metalness:.8,roughness:.25});const kn=cyl(0.06,0.06,'#ffc400',0,0.4,0,g,16);g.userData.home=[0.62,y+0.05,0.06];return g});
 W.gnd=[];BARS.forEach((y,i)=>{const pts=[[0.62,y-0.02,0.12],[0.75,y-0.25,0.4],[0.72,-0.95,0.55],[0.2,-1.32,0.45],[-0.3+i*0.18,-1.38,-0.18]].map(q=>new T.Vector3(q[0],q[1],q[2]));const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),80,0.028,8,false);const m=new T.Mesh(geo,gyM);m.castShadow=true;P.add(m);m.geometry.setDrawRange(0,0);W.gnd.push(m)});
 // proteção isolante (cobertura laranja) sobre os bornes que continuam energizados
 W.cover=new T.Group();P.add(W.cover);const cv=rbox(1.0,0.3,0.42,0.06,'#ff7a1a',{roughness:.4,transparent:true,opacity:.85});W.cover.add(cv);
 const cvT=tex(T,512,128,(g,w,h)=>{g.fillStyle='#ff7a1a';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 54px Arial';g.textAlign='center';g.fillText('⚡ ISOLADO ⚡',w/2,82)});
 plane(0.9,0.22,cvT,0,0,0.216,W.cover);W.cover.visible=false;
 // brilho vermelho de "energizado" nos bornes de linha
 const glT=tex(T,128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(255,70,50,.95)');gr.addColorStop(1,'rgba(255,40,20,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 W.glow=[-0.3,0,0.3].map(x=>{const m=new T.Mesh(new T.PlaneGeometry(0.5,0.5),new T.MeshBasicMaterial({map:glT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));m.position.set(x,1.3,0.0);P.add(m);return m});

 // ---------- placa de sinalização (passo 5) ----------
 const sgT=tex(T,600,720,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d61f2b';g.fillRect(0,0,w,150);g.fillStyle='#fff';g.font='900 112px Arial';g.textAlign='center';g.fillText('PERIGO',w/2,115);tri(g,w/2,300,190);g.fillStyle='#10151f';g.font='900 66px Arial';g.fillText('CIRCUITO',w/2,480);g.fillText('EM SERVIÇO',w/2,552);g.fillStyle='#d61f2b';g.font='900 56px Arial';g.fillText('NÃO LIGUE',w/2,650);g.strokeStyle='#10151f';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12)});
 W.sign=new T.Group();scene.add(W.sign);box(1.2,1.44,0.04,'#e9ecf1',0,0,0,W.sign);plane(1.14,1.37,sgT,0,0,0.025,W.sign);
 [[-0.5,0.62],[0.5,0.62]].forEach(([x,y])=>{const s=cyl(0.028,0.02,'#c9d4f0',x,y,0.03,W.sign,12,{metalness:.8});s.rotation.x=Math.PI/2});
 // corrente da placa
 W.sign.visible=false;

 // ---------- mão com chave de fenda (gancho: sem luva; segredo: com luva isolante) ----------
 function hand(glove){const g=new T.Group();scene.add(g);
  const skin=glove?'#e0442b':'#c98b62',sleeve='#1f3a5f';
  const sh=cyl(0.018,0.55,'#cfd6e2',0.275,0,0,g,10,{metalness:.85,roughness:.25});sh.rotation.z=Math.PI/2;box(0.012,0.05,0.035,'#cfd6e2',0.005,0,0,g,{metalness:.85});
  const hd=cyl(0.075,0.5,'#ff8a3d',0.8,0,0,g,20,{roughness:.4});hd.rotation.z=Math.PI/2;const hd2=cyl(0.08,0.12,'#1a1d24',0.58,0,0,g,20);hd2.rotation.z=Math.PI/2;
  const palm=rbox(0.34,0.24,0.26,0.1,skin,{roughness:.55});radd(g,palm,0.86,0.12,-0.04);
  for(let i=0;i<4;i++){const f=new T.Mesh(new T.TorusGeometry(0.1,0.045,10,18,Math.PI*1.25),M(skin,{roughness:.55}));f.position.set(0.68+i*0.085,0,0);f.rotation.y=Math.PI/2;f.rotation.x=Math.PI*0.55;f.castShadow=true;g.add(f)}
  const th=cyl(0.045,0.24,skin,0.62,0.09,0.07,g,12,{roughness:.55});th.rotation.z=Math.PI/2+0.25;
  if(glove){const cf=cyl(0.2,0.42,skin,1.18,0.16,0.0,g,20,{roughness:.55},0.15);cf.rotation.z=Math.PI/2+0.25;const rg=new T.Mesh(new T.TorusGeometry(0.19,0.02,8,24),M('#ffc400'));rg.position.set(1.38,0.21,0);rg.rotation.y=Math.PI/2;g.add(rg)}
  const fa=cyl(0.13,1.4,glove?sleeve:skin,1.7,0.3,0.0,g,18,{roughness:.6},0.11);fa.rotation.z=Math.PI/2+0.25;
  const sl=cyl(0.19,1.2,sleeve,2.85,0.6,0.0,g,18,{roughness:.7});sl.rotation.z=Math.PI/2+0.25;
  g.visible=false;return g}
 W.hand=hand(false);W.hand2=hand(true);
 // arco elétrico (linha quebrada) + faíscas
 W.arc=new T.Line(new T.BufferGeometry().setFromPoints([...Array(9)].map(()=>new T.Vector3())),new T.LineBasicMaterial({color:'#dff3ff',transparent:true,opacity:0}));scene.add(W.arc);
 W.arc2=W.arc.clone();W.arc2.material=new T.LineBasicMaterial({color:'#7cc8ff',transparent:true,opacity:0});W.arc2.geometry=new T.BufferGeometry().setFromPoints([...Array(9)].map(()=>new T.Vector3()));scene.add(W.arc2);
 W.sparks=[...Array(22)].map((_,i)=>{const m=new T.Mesh(new T.SphereGeometry(0.022,8,6),new T.MeshBasicMaterial({color:i%3?'#ffd36b':'#ffffff'}));m.userData.v=[0.5+rnd()*1.2,0.4+rnd()*1.4,(rnd()-0.3)*1.2];m.userData.o=rnd()*0.5;m.visible=false;scene.add(m);return m});

 // ---------- profissional (alerta): figura simples de costas, capacete e luvas ----------
 const F=W.fig=new T.Group();scene.add(F);F.visible=false;
 const navy='#1f3a5f',skinF='#b07a52';
 const torso=cyl(1.45,4.4,navy,0,-0.6,0,F,28,{roughness:.75},1.25);torso.scale.z=0.62;
 const stripe1=cyl(1.4,0.22,'#d9dde4',0,-0.9,0,F,28,{roughness:.3,emissive:'#9aa3b4',emissiveIntensity:.25},1.38);stripe1.scale.z=0.64;
 const stripe2=cyl(1.43,0.16,'#ffc400',0,-0.6,0,F,28,{roughness:.4},1.41);stripe2.scale.z=0.64;
 [-1,1].forEach(s=>{const sp=sph(0.68,navy,s*1.35,1.45,0,F,{roughness:.75});sp.scale.set(1,0.85,0.8)});
 cyl(0.42,0.6,skinF,0,1.95,0,F,18,{roughness:.6});
 const head=sph(0.85,skinF,0,2.75,0.05,F,{roughness:.6});head.scale.set(0.92,1.05,1.0);
 const hel=new T.Mesh(new T.SphereGeometry(1.0,32,18,0,Math.PI*2,0,Math.PI/2),M('#f5f6f8',{roughness:.28}));hel.scale.set(1,0.9,1.15);hel.position.set(0,2.98,0.05);hel.castShadow=true;F.add(hel);
 const ridge=new T.Mesh(new T.SphereGeometry(1.0,24,12,-0.12,0.24,0,Math.PI/2),M('#f5f6f8',{roughness:.28}));ridge.scale.set(1.05,0.96,1.19);ridge.position.copy(hel.position);F.add(ridge);
 const brim=cyl(1.12,0.07,'#f5f6f8',0,2.98,-0.12,F,32,{roughness:.28},1.14);brim.scale.z=1.25;
 const strap=new T.Mesh(new T.TorusGeometry(0.82,0.04,8,32,Math.PI),M('#2a2f3b'));strap.position.set(0,2.6,0.05);strap.rotation.y=Math.PI/2;strap.rotation.z=Math.PI;F.add(strap);
 function limb(pts,r,col){const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),30,r,14,false),M(col,{roughness:.7}));m.castShadow=true;F.add(m);return m}
 function gloveAt(p,dir,rot){const g=new T.Group();g.position.set(...p);F.add(g);const cf=cyl(0.38,0.7,'#e0442b',0,0,0,g,20,{roughness:.55},0.3);const rg=new T.Mesh(new T.TorusGeometry(0.38,0.04,8,24),M('#ffc400'));rg.rotation.x=Math.PI/2;rg.position.y=-0.34;g.add(rg);const pm=rbox(0.62,0.7,0.34,0.15,'#e0442b',{roughness:.55});pm.position.y=0.62;g.add(pm);for(let i=0;i<4;i++){const f=cyl(0.08,0.36,'#e0442b',-0.21+i*0.14,1.08,0.02,g,10,{roughness:.55});}const th=cyl(0.09,0.34,'#e0442b',0.36,0.68,0.12,g,10,{roughness:.55});th.rotation.z=-0.6;g.rotation.set(...rot);return g}
 limb([[1.35,1.4,0],[1.6,0.3,-1.2],[1.1,0.5,-2.6],[0.6,1.0,-3.4]],0.42,navy);           // braço direito (alcança o quadro)
 W.fGloveR=gloveAt([0.45,1.15,-3.6],null,[-1.25,0,0.35]);
 limb([[-1.35,1.4,0],[-1.7,-0.4,-0.9],[-1.5,-1.9,-1.9],[-1.3,-2.5,-2.4]],0.42,navy);    // braço esquerdo (apoiado)
 W.fGloveL=gloveAt([-1.25,-2.8,-2.75],null,[-1.45,0,0.15]);
 const legs=cyl(1.25,6,'#2a2f3b',0,-5.6,0,F,24,{roughness:.8},1.0);legs.scale.z=0.62;
 // detector na luva direita
 W.fDet=new T.Group();W.fGloveR.add(W.fDet);W.fDet.position.set(0.0,1.25,0.25);cyl(0.06,0.55,'#ffc400',0,0,0,W.fDet,16);cyl(0.045,0.2,'#e9ecf1',0,0.36,0,W.fDet,14,{},0.016);

 // ---------- texto grande no topo (gancho e passos) ----------
 const stg=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:40px;width:1000px;top:250px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.02;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:6px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal}`;document.head.appendChild(css);
 W.bn=document.createElement('div');W.bn.id='bn';stg.appendChild(W.bn);W.bnKey='';
}
// tomadas de câmera: [início, [posição, alvo], deriva]
function shots(c){const {N,E}=c,tEnd=N[8];
 const HS=[[0.0,SY-0.1,0]];
 return [
  [0,              [[1.9,1.5,3.6],[0.25,0.75,0]], 0.22],          // gancho: mão com chave perto do barramento, câmera se aproxima
  [E.desligar-0.35,[[-0.9,1.0,4.6],[0.1,0.75,0]], 0.12],          // faísca / sem desligar
  [E.responde-0.4, [[0.2,0.3,9.6],[0.0,0.2,0]], 0.08],            // quadro inteiro energizado
  [N[1]+0.05,      [[0.6,1.6,4.4],[0.0,SY-0.2,0]], 0.08],          // regra: desligar (manopla)
  [E.desenergizar+0.9,[[-0.4,-0.2,10.6],[0.0,-0.4,0]], 0.06],     // geral
  [E.excecao-0.35, [[1.2,0.9,5.2],[0.1,0.6,0]], 0.08],            // com energia = exceção
  [E.procedimento-0.35,[[-1.4,-1.1,4.6],[-1.95,-2.4,0.4]], 0.08], // prancheta
  [E.autorizado2-0.4,[[-0.4,-1.7,4.2],[-0.75,-2.65,1.6]], 0.07],  // crachá
  [N[2]+0.05,      [[1.0,1.9,3.4],[0.05,SY,0]], 0.12],             // 1/5 seccione: close na manopla
  [E.desligue-0.3, [[-0.7,1.2,4.6],[0.05,0.95,0]], 0.08],         // alavanca em OFF + lâmpada verde
  [N[3]+0.05,      [[0.9,1.8,3.9],[0.15,SY,0]], 0.08],             // 2/5 trave
  [E.cadeado-0.35, [[1.0,1.5,2.5],[0.35,SY-0.1,0]], 0.1],         // cadeado na orelha
  [E.etiqueta-0.1, [[0.1,1.0,2.9],[0.35,SY-0.4,0]], 0.08],        // etiqueta pendurada
  [N[4]+0.05,      [[1.6,0.2,5.4],[0.4,0.1,0.6]], 0.08],           // 3/5 teste: detector sai da bancada
  [E.detector-0.2, [[1.1,1.0,2.7],[0.3,0.5,0]], 0.1],             // ponta nas barras
  [E.tensao3-0.15, [[-0.5,0.8,2.9],[0.25,0.5,0]], 0.08],          // não acendeu
  [N[5]+0.05,      [[0.4,0.3,5.4],[0.15,0.1,0]], 0.07],            // 4/5 aterre
  [E.aterramento-0.2,[[1.2,0.8,3.2],[0.45,0.5,0]], 0.08],         // garras nas barras
  [(E.aterramento+E.proteja)/2,[[-0.7,-0.2,3.8],[-0.1,-0.5,0]],0.07],// cabo até a barra de terra
  [E.proteja-0.25, [[0.6,2.7,3.6],[0.0,PY+1.3,0]], 0.08],         // bornes de linha ainda energizados
  [E.energizado+0.1,[[-0.8,2.2,4.0],[0.0,PY+1.25,0]], 0.07],      // cobertura isolante
  [N[6]+0.05,      [[1.2,0.7,7.4],[0.9,0.5,0]], 0.07],             // 5/5 sinalize
  [E.sinalize+0.2, [[2.4,0.9,4.0],[1.95,0.55,0]], 0.08],          // close na placa
  [E.servico-0.35, [[0.5,0.4,9.8],[0.5,0.1,0]], 0.06],            // tudo pronto
  [N[7]+0.05,      [[4.7,3.4,12.4],[0.8,0.8,1.5]], 0.06],            // alerta: profissional de costas
  [E.treinado-0.2, [[4.4,3.5,10.3],[1.8,1.8,4.2]], 0.07],          // capacete e luvas
  [(E.treinado+E.segredo)/2+0.2,[[3.2,0.4,10.6],[0.8,0.2,2.0]],0.06],
  [E.segredo-0.15, [[1.3,1.2,3.4],[0.3,0.5,0]], 0.08],            // segredo: detector antes
  [E.antes-0.2,    [[-0.6,1.1,3.6],[0.3,0.6,0]], 0.08],           // depois a mão (com luva)
  [E.toque+0.2,    [[0.3,0.4,9.2],[0.2,0.2,0]], 0.06],
  [tEnd,[[0.0,0.3,15],[0,0,0]],0],
  [1e9,[[0.0,0.3,15],[0,0,0]],0]]}
function camPose(c){const S=shots(c),t=c.tn;let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.6*(u-0.5):0)),l}};
 const cur=at(i,t);let r=cur;if(i>0){const prev=at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/0.45));r={p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
 const Z=t<c.N[8]?1.6:1;return {p:r.p.map((v,j)=>r.l[j]+(v-r.l[j])*Z),l:r.l}}
// pose da caneta: ponta (eixo +y) encostando no ponto, inclinada
function detPose(c,t){const {E,N}=c;const T=W.T;
 const home=W.detHome;const tip=(y)=>[TIPX+0.05,PY+y,0.0];
 // 1ª ida (passo 3): toca L1, L2, L3; 2ª ida (segredo): toca L1
 const a0=E.detector-0.55,a1=E.tensao3+1.1,b0=E.teste-0.6,b1=E.antes-0.1;
 let p=[...home],rot=[0,0.9,Math.PI/2];
 const go=(t0,t1,seq)=>{const inn=ease3(clamp01((t-t0)/0.5)),out=ease3(clamp01((t-(t1-0.45))/0.45));
  const n=seq.length,u=clamp01((t-t0-0.5)/Math.max(0.1,t1-t0-0.95));const k=Math.min(n-1,Math.floor(u*n));const fr=u*n-k;
  const tp=tip(BARS[seq[k]]);const bob=0.06*Math.sin(Math.PI*clamp01(fr*1.4))*(fr>0.7?1:0);
  const tgt=[tp[0]+0.42,tp[1]-0.12+bob*0.4,tp[2]+0.28+bob];
  const w=inn*(1-out);const arc=Math.sin(Math.PI*clamp01((t-t0)/0.5))*(1-inn)*0.6+Math.sin(Math.PI*out)*0.6;
  p=[lerp(home[0],tgt[0],w),lerp(home[1],tgt[1],w)+arc,lerp(home[2],tgt[2],w)];
  rot=[lerp(0,-0.5,w),lerp(0.9,0,w),lerp(Math.PI/2,Math.PI*0.78,w)];return w>0.98&&fr<0.72};
 let touching=false;
 if(t>=a0&&t<a1)touching=go(a0,a1,[0,1,2]);else if(t>=b0&&t<b1)touching=go(b0,b1,[0]);
 return {p,rot,touching}}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[8];
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);
 const P=W.P;
 // ---- estado elétrico ----
 const tOff=E.desligue+0.1;const off=seg(t,tOff,tOff+0.35);
 W.handle.rotation.z=-off*Math.PI/2;
 const live=t<tOff+0.2;
 W.pilotR.material.emissiveIntensity=live?1.6:0;W.pilotR.material.color.set(live?'#ff4040':'#5a1010');
 W.pilotG.material.emissiveIntensity=live?0:1.6;W.pilotG.material.color.set(live?'#0f3d1f':'#3ae07a');
 W.bars.forEach((m,i)=>m.material.emissiveIntensity=live?0.12+0.08*Math.sin(t*9+i*2):0);
 // ---- mão sem luva (gancho) ----
 const h1in=ease3(clamp01(0.55+t/0.9)),h1out=ease3(clamp01((t-N[1]-0.2)/0.6));
 W.hand.visible=t<N[1]+0.85;
 const tipT=new T.Vector3(TIPX+0.09,PY+BARS[0],0.04);
 {const k=h1in*(1-h1out);W.hand.position.set(tipT.x+(1-k)*1.6+0.05*Math.sin(t*2.3),tipT.y+(1-k)*0.6+0.02*Math.sin(t*3.1),tipT.z+(1-k)*1.4);W.hand.rotation.set(0.08,-0.55,0.12)}
 // arco/faíscas: aparece quando a ponta chega perto (sem fogo, só faísca)
 const arcOn=t>=0.75&&t<E.desligar+0.7&&live;
 const flick=arcOn?(0.55+0.45*Math.abs(Math.sin(t*47)))*(Math.sin(t*13)>-0.6?1:0.2):0;
 [W.arc,W.arc2].forEach((ln,li)=>{ln.material.opacity=flick*(li?0.6:1);if(flick>0){const pos=ln.geometry.attributes.position;const a=new T.Vector3(W.hand.position.x,W.hand.position.y,W.hand.position.z),b=new T.Vector3(TIPX,PY+BARS[0],-0.01);for(let j=0;j<9;j++){const u=j/8;const jit=(j===0||j===8)?0:0.035;const s=Math.sin(t*97+j*12.9+li*5)*jit,s2=Math.cos(t*83+j*7.3+li*3)*jit;pos.setXYZ(j,lerp(a.x,b.x,u)+s2,lerp(a.y,b.y,u)+s,lerp(a.z,b.z,u)+s2*0.5)}pos.needsUpdate=true}});
 W.arcL.position.set(TIPX+0.05,PY+BARS[0],0.15);W.arcL.intensity=flick*3;
 W.sparks.forEach((m,i)=>{const lt=((t-0.75)*1.4+m.userData.o)%0.7;m.visible=arcOn&&t>0.8&&lt>=0;if(m.visible){const v=m.userData.v;m.position.set(TIPX+0.05+v[0]*lt*0.7,PY+BARS[0]+v[1]*lt*0.8-2.6*lt*lt,0.04+v[2]*lt*0.6);m.scale.setScalar(1-lt/0.7)}});
 if(arcOn&&Math.sin(t*13)>0.6)c.shake=0.35;
 if(t>=0.8&&t<1.1)c.doFlash(0.8,0.4,0.3,'#dff3ff');
 if(t>=E.desligar&&t<E.desligar+0.3)c.doFlash(E.desligar,0.25,0.3,'#ff3b3b');
 // ---- mão com luva (segredo: só depois do teste) ----
 const h2in=ease3(clamp01((t-E.antes-0.15)/0.7));W.hand2.visible=t>=E.antes&&t<tEnd;
 {const k=h2in;W.hand2.position.set(tipT.x+0.02+(1-k)*1.6,tipT.y+(1-k)*0.6,tipT.z+0.02+(1-k)*1.4);W.hand2.rotation.set(0.08,-0.55,0.12)}
 // ---- cadeado + etiqueta ----
 const tl=E.cadeado-0.55;const lk=seg(t,tl,tl+0.7);
 const hw=new T.Vector3(0.41,SY-0.0,0.12);const hh=W.lockHome;
 W.lock.position.set(lerp(hh[0],hw.x,lk),lerp(hh[1],hw.y-0.02,lk)+Math.sin(Math.PI*lk)*1.0,lerp(hh[2],hw.z,lk));
 W.lock.rotation.set(lerp(-Math.PI/2,0,lk),lerp(0.4,0,lk),0);
 const tagIn=seg(t,E.etiqueta-0.35,E.etiqueta+0.05);W.tagG.scale.setScalar(Math.max(0.01,tagIn<1?eob(tagIn):1));W.tagG.visible=t>=E.etiqueta-0.35;
 W.tagG.rotation.z=t>=E.etiqueta?0.18*Math.sin((t-E.etiqueta)*5)*Math.exp(-(t-E.etiqueta)*1.2):0;
 // ---- detector ----
 const dp=detPose(c,t);W.det.position.set(...dp.p);W.det.rotation.set(...dp.rot);
 W.detLed.material.color.set(dp.touching?'#9aa3b4':'#3a3f4a');
 // ---- aterramento ----
 W.clamps.forEach((g,i)=>{const t0=E.aterramento-0.15+i*0.22;const k=clamp01((t-t0)/0.4);const e=k<1?1-Math.pow(1-k,3):1;const h=g.userData.home;g.visible=t>=t0;g.position.set(h[0],h[1]+(1-e)*1.4,h[2]+(1-e)*0.6);g.rotation.z=(1-e)*0.6;
  const scr=t>=t0+0.4?Math.min(1,(t-t0-0.4)/0.4):0;g.children[2].position.y=0.24-0.06*scr;g.children[3].position.y=0.4-0.06*scr;g.children[3].rotation.y=scr*Math.PI*3});
 W.gnd.forEach((m,i)=>{const t0=E.aterramento+0.45+i*0.22;const k=ease3(clamp01((t-t0)/0.9));const cnt=m.geometry.index.count;m.geometry.setDrawRange(0,Math.floor(k*cnt/6)*6)});
 // bornes de linha energizados + cobertura isolante
 const glowA=(t<tOff+0.2?0.25:0)+seg(t,E.proteja-0.2,E.proteja+0.2)*(1-seg(t,E.energizado+0.4,E.energizado+0.9))*0.95;
 W.glow.forEach((m,i)=>{m.material.opacity=glowA*(0.65+0.35*Math.sin(t*10+i));m.lookAt(camera.position)});
 W.redL.intensity=glowA*1.6;
 const cvT0=E.energizado-0.15;const ck=clamp01((t-cvT0)/0.45);W.cover.visible=t>=cvT0;const ce=ck<1?1-Math.pow(1-ck,3):1;W.cover.position.set(0,1.32+(1-ce)*1.3,-0.08+(1-ce)*0.5);W.cover.rotation.x=(1-ce)*0.5;
 // ---- placa ----
 const sgT0=E.sinalize-0.35;W.sign.visible=t>=sgT0;const sk=clamp01((t-sgT0)/0.55);const se=1-Math.pow(1-sk,3);
 W.sign.position.set(1.95,0.45+(1-se)*1.8+(sk>=1?0.03*Math.sin((t-sgT0-0.55)*16)*Math.exp(-(t-sgT0-0.55)*5):0),-0.55);W.sign.rotation.z=(1-se)*0.3;
 // ---- profissional ----
 const fIn=seg(t,N[7]-0.1,N[7]+0.6),fOut=seg(t,E.segredo-0.4,E.segredo);
 W.fig.visible=t>=N[7]-0.1&&t<E.segredo;W.fig.position.set(2.5+(1-fIn)*3.5,0.15+0.04*Math.sin(t*2),5.6);W.fig.rotation.y=-0.42;
 // ---- rótulos 3D ----
 const Lb=(id,txt,pos,bg,fg,t0,t1,dy=0,dx=0)=>c.label(id,txt,pos,{bg,fg,a:(t>=t0&&t<t1)?seg(t,t0,t0+0.2):0,s:eob((t-t0)/0.3),dy,dx});
 const V3=(x,y,z)=>new T.Vector3(x,y,z);
 Lb('perigo','⚡ PERIGO',V3(0.4,PY+0.25,0.3),'#ff3b3b','#fff',0.95,E.responde-0.4,0,0);
 Lb('energ','ENERGIZADO',V3(0,PY-0.2,0.2),'#ff3b3b','#fff',E.responde-0.3,N[1]-0.05);
 Lb('regra','DESLIGAR ANTES',V3(0,SY+0.55,0.2),'#1fa85a','#fff',E.desenergizar,E.desenergizar+0.9+0.1);
 Lb('exc','EXCEÇÃO',V3(0.1,PY-0.5,0.3),'#ff8a2a','#10151f',E.excecao,E.procedimento-0.4);
 Lb('proc','PROCEDIMENTO',V3(-1.95,BY+1.55,0.4),'#fff','#10151f',E.procedimento,E.autorizado2-0.45);
 Lb('aut','AUTORIZADO',V3(-0.75,BY+1.15,1.7),'#1fa85a','#fff',E.autorizado2,N[2]-0.05);
 Lb('off','DESLIGADO',V3(0.1,SY+0.5,0.2),'#1fa85a','#fff',tOff+0.25,N[3]-0.05);
 Lb('cad','CADEADO',V3(0.42,SY+0.35,0.2),'#d61f2b','#fff',E.cadeado,E.etiqueta-0.15);
 Lb('etq','ETIQUETA',V3(0.42,SY-0.75,0.2),'#fff','#10151f',E.etiqueta,N[4]-0.05);
 Lb('det','DETECTOR',V3(0.9,PY+0.75,0.4),'#ffc400','#10151f',E.detector,E.tensao3-0.15);
 Lb('semv','SEM TENSÃO',V3(0.4,PY-0.65,0.3),'#1fa85a','#fff',E.tensao3,N[5]-0.05);
 Lb('ater','ATERRAMENTO',V3(0.4,PY+0.6,0.3),'#22a04a','#fff',E.aterramento,E.proteja-0.3);
 Lb('viva','AINDA ENERGIZADO',V3(0,PY+1.85,0.2),'#ff3b3b','#fff',E.proteja,E.energizado+0.05);
 Lb('isol','PROTEGIDO',V3(0,PY+1.85,0.2),'#ff7a1a','#10151f',E.energizado+0.3,N[6]-0.05);
 Lb('sig','EM SERVIÇO',V3(1.95,1.35,0),'#d61f2b','#fff',E.servico-0.1,N[7]-0.05);
 Lb('trein','SÓ TREINADO',V3(2.0,4.0,4.6),'#ffc400','#10151f',E.treinado,E.segredo-0.3);
 Lb('test1','1º TESTE',V3(0.6,PY+0.45,0.3),'#1fa85a','#fff',E.teste,E.antes-0.05);
 Lb('test2','DEPOIS O TOQUE',V3(0.6,PY-0.35,0.3),'#ffc400','#10151f',E.antes+0.4,tEnd-0.1);
 // ---- texto grande no topo ----
 let bn='',bcol='#fff',bs=98;
 if(t<N[1]){bn='SEM<br>DESLIGAR?';bcol='#ffc400';bs=124}
 else if(t<N[2]){bn='REGRA:<br>DESLIGAR';bcol='#fff';bs=104}
 else if(t<N[3])bn='<span class="n">1/5</span>DESLIGUE';
 else if(t<N[4])bn='<span class="n">2/5</span>TRAVE';
 else if(t<N[5])bn='<span class="n">3/5</span>TESTE';
 else if(t<N[6])bn='<span class="n">4/5</span>ATERRE';
 else if(t<N[7])bn='<span class="n">5/5</span>SINALIZE';
 else if(t<tEnd){if(t>=E.segredo-0.1){bn='O SEGREDO';bcol='#ffc400'}else{bn='⚠ ALERTA';bcol='#ff3b3b'}}
 const kk=bn+bcol;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bcol;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0);W.bn.style.opacity=bn&&t<tEnd-0.05?1:0;W.bn.style.transform=`scale(${t<0.05?1:0.8+0.2*eob(since/0.22)})`;
 // ---- efeitos ----
 if(t>=tOff&&t<tOff+0.3)c.doFlash(tOff,0.15,0.3,'#2ecc71');
 if(t>=E.cadeado-0.05&&t<E.cadeado+0.25)c.shake=Math.max(c.shake,0.25);
 if(t>=E.tensao3&&t<E.tensao3+0.3)c.doFlash(E.tensao3,0.15,0.3,'#2ecc71');
 if(t>=E.alerta&&t<E.alerta+0.35)c.doFlash(E.alerta,0.25,0.35,'#ff3b3b');
 const al=t>=E.alerta&&t<E.segredo-0.2;W.alL.intensity=al?1.2*(0.55+0.45*Math.abs(Math.sin((t-E.alerta)*6))):0;
 c.vig=al?0.5:(t<N[1]?0.42:0.3);
}
return{init,render,keywords,brand:'full'}})();
