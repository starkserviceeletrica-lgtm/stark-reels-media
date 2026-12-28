// Cena 3D "Ele vai subir com esse cinto" – inspeção do cinto antes de subir (NR-35), estilo QDC, vídeo em LOOP.
// Oficina: parede perfurada, piso de concreto, escada de alumínio encostada, bancada de madeira com ferramentas.
// Trabalhador (figura simples, sem rosto, capacete) começa a subir com cinto paraquedista e talabarte em Y com
// absorvedor. A cena "congela" e a câmera inspeciona 5 itens: fitas e costuras (uma costura rompida, revelada em
// vermelho), fivelas e ferragens, mosquetão (trava fecha sozinha), absorvedor de energia e etiqueta.
// Pausa de 4 s com o checklist. LOOP: no fim, câmera e trabalhador voltam ao estado do quadro 0. Sem marcas.
window.SCENE=(function(){
let W={tags:{}};
const keywords=['subir','errada','equipamento','inspecionado','cinco','itens','fitas','costuras','corte','fiapo','aberta','fivelas','ferragens','ferrugem','amassado','mosquetão','trava','sozinha','absorvedor','energia','inteiro','aberto','rasgado','etiqueta','legível','identificação','validade','alerta','falhar','suba','troque','nr35'];
const clamp01=x=>Math.min(1,Math.max(0,x)),ease3=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const WZ=1.42;                     // posição do trabalhador (z); ele olha para -z (para a parede)
const LZ0=1.15,LRUN=1.6,LH=7.2;    // escada: pé em z=LZ0, topo encostado na parede
const WALLZ=-0.55;
const railZ=y=>LZ0-LRUN*y/LH;
const HIPY=1.84,THI=0.86,SHN=0.84; // quadril e pernas
const UA=0.6,FA=0.58;              // braços
const TFZ=3.3;                     // momento em que a cena congela
const HO='#ff7a1a';                // cor da fita do cinto
function tex(T,w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(cv);t.anisotropy=8;return t}
function warn(g,cx,cy,s){g.fillStyle='#10151f';g.beginPath();g.moveTo(cx,cy-0.55*s);g.lineTo(cx+0.62*s,cy+0.5*s);g.lineTo(cx-0.62*s,cy+0.5*s);g.closePath();g.fill();g.fillStyle='#ffc400';g.beginPath();g.moveTo(cx,cy-0.42*s);g.lineTo(cx+0.5*s,cy+0.43*s);g.lineTo(cx-0.5*s,cy+0.43*s);g.closePath();g.fill();g.fillStyle='#10151f';g.font=`900 ${0.62*s}px Arial`;g.textAlign='center';g.fillText('!',cx,cy+0.36*s)}
function init(c){
 const {THREE,scene,renderer}=c,T=THREE;W.T=T;W.DOWN=new T.Vector3(0,-1,0);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color('#10151f');scene.fog=new T.Fog('#10151f',18,34);
 scene.add(new T.HemisphereLight('#dfe9ff','#2a2018',0.7));
 const key=new T.DirectionalLight('#fff4e0',1.35);key.position.set(4.5,10,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7,right:7,top:8,bottom:-6,near:1,far:30});key.shadow.bias=-0.0004;scene.add(key);
 const fill=new T.PointLight('#8fb4ff',0.65,18);fill.position.set(-4,3,6);scene.add(fill);
 const rim=new T.PointLight('#ffe2b0',0.45,12);rim.position.set(2.5,4.5,4.5);scene.add(rim);
 W.red=new T.PointLight('#ff3030',0,8);W.red.position.set(0.6,3.0,3.2);scene.add(W.red);
 const M=(col,o={})=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.5,metalness:.05},o));
 const MET={metalness:.75,roughness:.28};
 const box=(w,h,d,col,x=0,y=0,z=0,p=scene,o={},cast=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(col,o));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const cyl=(r,h,col,x=0,y=0,z=0,p=scene,s=20,o={},r2)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r2==null?r:r2,h,s),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const sph=(r,col,x=0,y=0,z=0,p=scene,o={})=>{const m=new T.Mesh(new T.SphereGeometry(r,24,16),M(col,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const plane=(w,h,t,x,y,z,p=scene,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial(Object.assign({map:t,roughness:.6},o)));m.position.set(x,y,z);m.receiveShadow=true;p.add(m);return m};
 function rbox(w,h,d,r,col,o={}){const sh=new T.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(sh,{depth:Math.max(0.005,d-0.03),bevelEnabled:true,bevelThickness:0.015,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2+0.015);const m=new T.Mesh(g,M(col,o));m.castShadow=true;m.receiveShadow=true;return m}
 W.rbox=rbox;
 // fita (webbing) com trama
 const webT=tex(T,64,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<h;y+=6)g.fillRect(0,y,w,2);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(4,0,3,h);g.fillRect(w-7,0,3,h)});webT.wrapS=webT.wrapT=T.RepeatWrapping;
 function ribbon(pts,col,wd=0.1,th=0.022,p=scene,closed=false,up){const sh=new T.Shape();sh.moveTo(-th/2,-wd/2);sh.lineTo(th/2,-wd/2);sh.lineTo(th/2,wd/2);sh.lineTo(-th/2,wd/2);sh.closePath();
  const cv=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)),closed);const g=new T.ExtrudeGeometry(sh,{steps:closed?64:40,bevelEnabled:false,extrudePath:cv});
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.62,map:webT}));m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
 function dring(p,x,y,z,s=1){const d=new T.Mesh(new T.TorusGeometry(0.075,0.016,12,30),M('#b8c0cc',MET));d.scale.set(1.2*s,1*s,1);d.position.set(x,y,z);d.castShadow=true;p.add(d);return d}

 // ---------- oficina: parede perfurada, piso, bancada ----------
 const wallTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#1d2636';g.fillRect(0,0,w,h);for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.fillStyle='#0f1520';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.strokeStyle='rgba(120,150,200,.12)';g.beginPath();g.arc(x-1,y-1,5,3.6,5.6);g.stroke()}});wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(7,5);
 const wall=new T.Mesh(new T.PlaneGeometry(26,15),new T.MeshStandardMaterial({map:wallTex,roughness:.9}));wall.position.set(1,5.5,WALLZ);wall.receiveShadow=true;scene.add(wall);
 const flT=tex(T,512,512,(g,w,h)=>{g.fillStyle='#5d6168';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rnd()<.5?30:200;g.fillStyle=`rgba(${v},${v},${v},${0.05+rnd()*0.07})`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*3,2+rnd()*3)}g.fillStyle='rgba(20,20,24,.5)';g.fillRect(0,0,w,3);g.fillRect(0,0,3,h)});flT.wrapS=flT.wrapT=T.RepeatWrapping;flT.repeat.set(6,4);
 const floor=new T.Mesh(new T.PlaneGeometry(26,16),new T.MeshStandardMaterial({map:flT,roughness:.85}));floor.rotation.x=-Math.PI/2;floor.position.set(1,0,6);floor.receiveShadow=true;scene.add(floor);
 box(26,0.25,0.06,'#ffc400',1,0.125,WALLZ+0.03,scene,{roughness:.5},false);   // rodapé amarelo
 // faixa zebrada no piso em volta da escada
 const zT=tex(T,512,64,(g,w,h)=>{g.fillStyle='#ffc400';g.fillRect(0,0,w,h);g.fillStyle='#10151f';for(let x=-64;x<w;x+=64){g.beginPath();g.moveTo(x,h);g.lineTo(x+32,0);g.lineTo(x+64,0);g.lineTo(x+32,h);g.closePath();g.fill()}});zT.wrapS=T.RepeatWrapping;zT.repeat.set(3,1);
 const zf=new T.Mesh(new T.PlaneGeometry(3.6,0.14),new T.MeshStandardMaterial({map:zT,roughness:.7}));zf.rotation.x=-Math.PI/2;zf.position.set(0,0.004,2.55);zf.receiveShadow=true;scene.add(zf);
 const woodTex=tex(T,512,512,(g,w,h)=>{g.fillStyle='#a8743f';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle=`rgba(${70+rnd()*40},${40+rnd()*25},20,${0.12+rnd()*0.15})`;g.fillRect(0,rnd()*h,w,1+rnd()*3)}for(let i=0;i<6;i++){g.fillStyle='rgba(60,35,15,.5)';g.fillRect(i*85,0,2,h)}});
 const BX=4.3,BTY=1.8;
 const bench=new T.Mesh(new T.BoxGeometry(4.0,0.14,1.5),new T.MeshStandardMaterial({map:woodTex,roughness:.7}));bench.position.set(BX,BTY-0.07,0.25);bench.castShadow=true;bench.receiveShadow=true;scene.add(bench);
 [[-1.85,-0.55],[1.85,-0.55],[-1.85,0.85],[1.85,0.85]].forEach(([x,z])=>box(0.12,BTY-0.14,0.12,'#2a2f3b',BX+x,(BTY-0.14)/2,0.25+z,scene,MET));
 box(3.8,0.08,1.3,'#2a2f3b',BX,0.45,0.25,scene,{roughness:.6});
 // ferramentas na bancada: caixa, rolo de corda, prancheta, alicate, chave de fenda
 const tb=rbox(1.0,0.42,0.5,0.05,'#c62828',{roughness:.45});tb.position.set(BX-1.2,BTY+0.21,0.1);scene.add(tb);
 box(0.9,0.04,0.44,'#8e1c1c',BX-1.2,BTY+0.44,0.1,scene,{roughness:.4});const hdl=new T.Mesh(new T.TorusGeometry(0.16,0.025,8,20,Math.PI),M('#1a1d24'));hdl.position.set(BX-1.2,BTY+0.46,0.1);scene.add(hdl);
 [[-0.3],[0.3]].forEach(([x])=>box(0.08,0.05,0.04,'#c9d0da',BX-1.2+x,BTY+0.36,0.36,scene,MET));
 const coil=new T.Mesh(new T.TorusGeometry(0.36,0.075,12,36),M('#2f6fd6',{roughness:.6}));coil.rotation.x=Math.PI/2;coil.position.set(BX+0.35,BTY+0.075,0.35);coil.castShadow=true;scene.add(coil);
 const coil2=new T.Mesh(new T.TorusGeometry(0.3,0.07,12,36),M('#2f6fd6',{roughness:.6}));coil2.rotation.x=Math.PI/2;coil2.position.set(BX+0.35,BTY+0.2,0.35);coil2.castShadow=true;scene.add(coil2);
 const sd=cyl(0.055,0.42,'#ff8a3d',BX+1.25,BTY+0.06,0.75);sd.rotation.z=Math.PI/2;sd.rotation.y=0.5;const sdb=cyl(0.016,0.4,'#c9d4f0',BX+1.6,BTY+0.06,0.55,scene,10,MET);sdb.rotation.z=Math.PI/2;sdb.rotation.y=0.5;
 const ckT=tex(T,512,640,(g,w,h)=>{g.fillStyle='#fbfbf7';g.fillRect(0,0,w,h);g.fillStyle='#e8742a';g.fillRect(0,0,w,140);g.fillStyle='#fff';g.font='900 50px Arial';g.textAlign='center';g.fillText('INSPEÇÃO',w/2,62);g.fillText('DO EPI',w/2,120);g.textAlign='left';g.fillStyle='#10151f';g.font='700 34px Arial';['FITAS/COSTURAS','FIVELAS','MOSQUETÃO','ABSORVEDOR','ETIQUETA'].forEach((s,i)=>{const y=215+i*86;g.strokeStyle='#10151f';g.lineWidth=4;g.strokeRect(30,y-30,34,34);g.fillText(s,84,y)})});
 W.clip=new T.Group();W.clip.position.set(BX+1.15,BTY+0.02,0.05);W.clip.rotation.set(-Math.PI/2+0.08,0,0.25);scene.add(W.clip);box(0.62,0.82,0.03,'#8a5a2f',0,0,0,W.clip,{roughness:.8});plane(0.55,0.68,ckT,0,-0.03,0.02,W.clip);box(0.24,0.08,0.05,'#aab4c8',0,0.38,0.03,W.clip,MET);
 // painel perfurado com ferramentas penduradas
 const pg=box(3.8,2.4,0.05,'#24324a',BX,3.6,WALLZ+0.04,scene,{roughness:.8});
 const pgT=tex(T,512,320,(g,w,h)=>{g.fillStyle='#24324a';g.fillRect(0,0,w,h);for(let y=10;y<h;y+=20)for(let x=10;x<w;x+=20){g.fillStyle='#121a28';g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}});plane(3.78,2.38,pgT,BX,3.6,WALLZ+0.07,scene,{roughness:.85});
 for(let i=0;i<4;i++){const x=BX-1.4+i*0.35;const h=cyl(0.045,0.38,['#ff8a3d','#ffc400','#2f6fd6','#c62828'][i],x,3.95,WALLZ+0.15);const b=cyl(0.012,0.3,'#c9d4f0',x,3.62,WALLZ+0.15,scene,8,MET)}
 [0,1].forEach(i=>{const g=new T.Group();g.position.set(BX+0.3+i*0.5,3.7,WALLZ+0.14);g.rotation.z=(i?-1:1)*0.12;scene.add(g);[-1,1].forEach(s=>{const a=rbox(0.06,0.5,0.04,0.02,'#c62828',{roughness:.5});a.position.set(s*0.04,-0.15,0);a.rotation.z=s*0.08;g.add(a)});const hd=rbox(0.12,0.16,0.05,0.02,'#8a929f',MET);hd.position.y=0.17;g.add(hd)});
 // capacete reserva no painel e mosquetões pendurados
 [BX+1.3,BX+1.55].forEach((x,i)=>{const o=new T.Mesh(new T.TorusGeometry(0.06,0.012,10,28),M('#c9d0da',MET));o.scale.set(1,1.6,1);o.position.set(x,3.9-i*0.05,WALLZ+0.14);o.castShadow=true;scene.add(o)});
 // placa NR-35 na parede (à esquerda da escada)
 const nrT=tex(T,512,640,(g,w,h)=>{g.fillStyle='#f3f5f9';g.fillRect(0,0,w,h);g.fillStyle='#e8742a';g.fillRect(0,0,w,230);g.fillStyle='#fff';g.font='900 150px Arial';g.textAlign='center';g.fillText('NR-35',w/2,170);g.fillStyle='#10151f';g.font='900 58px Arial';g.fillText('TRABALHO',w/2,320);g.fillText('EM ALTURA',w/2,388);warn(g,w/2,520,150);g.strokeStyle='#10151f';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10)});
 W.plaque=new T.Group();W.plaque.position.set(-2.4,4.0,WALLZ+0.04);scene.add(W.plaque);box(1.06,1.32,0.03,'#e9ecf1',0,0,0,W.plaque);plane(1.0,1.25,nrT,0,0,0.02,W.plaque);
 [[-0.44,0.56],[0.44,0.56],[-0.44,-0.56],[0.44,-0.56]].forEach(([x,y])=>{const s=cyl(0.025,0.02,'#c9d4f0',x,y,0.03,W.plaque,12,MET);s.rotation.x=Math.PI/2});
 // ponto de ancoragem na parede, no alto
 const anc=rbox(0.4,0.55,0.07,0.04,'#9aa3b0',MET);anc.position.set(1.0,7.3,WALLZ+0.05);scene.add(anc);
 const eye=new T.Mesh(new T.TorusGeometry(0.09,0.025,12,30),M('#c9d0da',MET));eye.position.set(1.0,7.2,WALLZ+0.14);eye.rotation.y=Math.PI/2;scene.add(eye);

 // ---------- escada de alumínio encostada ----------
 W.ladder=new T.Group();W.ladder.position.set(0,0,LZ0);W.ladder.rotation.x=-Math.atan2(LRUN,LH);scene.add(W.ladder);
 const LL=Math.hypot(LRUN,LH),cs=LH/LL;
 [-0.42,0.42].forEach(x=>{const r=rbox(0.07,LL,0.15,0.02,'#c3cad4',{metalness:.6,roughness:.32});r.position.set(x,LL/2,0);W.ladder.add(r);box(0.11,0.1,0.2,'#1a1d24',x,0.05,0,W.ladder,{roughness:.8})});
 for(let i=1;i*0.6<LH-0.2;i++){const r=cyl(0.035,0.84,'#aab3bf',0,i*0.6/cs,0,W.ladder,12,MET);r.rotation.z=Math.PI/2;
  const rib=tex(T,8,8,(g)=>{g.fillStyle='#aab3bf';g.fillRect(0,0,8,8)});void rib}
 const lbT=tex(T,256,128,(g,w,h)=>{g.fillStyle='#ffc400';g.fillRect(0,0,w,h);g.fillStyle='#10151f';g.font='900 34px Arial';g.textAlign='center';g.fillText('CONFIRA',w/2,52);g.fillText('ANTES DE SUBIR',w/2,98)});
 plane(0.34,0.17,lbT,0.42,1.6/cs,0.078,W.ladder,{roughness:.5});

 // ---------- trabalhador (sem rosto) ----------
 const SH=M('#2b3a5a',{roughness:.7}),PA=M('#3a3f4a',{roughness:.75}),SK=M('#c89a72',{roughness:.6}),GL=M('#3d4350',{roughness:.8});
 W.root=new T.Group();W.root.position.set(0,0,WZ);scene.add(W.root);W.up=new T.Group();W.up.position.set(0,HIPY+0.1,0);W.root.add(W.up);
 // pelve (fica no root) + fita subpélvica + etiqueta
 const pel=rbox(0.66,0.36,0.4,0.12,'#3a3f4a',{roughness:.75});pel.position.set(0,HIPY+0.06,0);W.root.add(pel);
 const belt=box(0.7,0.07,0.42,'#1a1d24',0,HIPY+0.21,0,W.root,{roughness:.6});
 ribbon([[-0.33,HIPY+0.02,0.12],[-0.2,HIPY-0.04,0.215],[0,HIPY-0.06,0.23],[0.2,HIPY-0.04,0.215],[0.33,HIPY+0.02,0.12]],HO,0.1,0.022,W.root);
 // etiqueta costurada na fita subpélvica (lado esquerdo)
 const tagT=tex(T,512,700,(g,w,h)=>{g.fillStyle='#f7f7f2';g.fillRect(0,0,w,h);g.strokeStyle='#10151f';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);
  g.fillStyle='#10151f';g.textAlign='center';g.font='900 50px Arial';g.fillText('CINTO TIPO',w/2,86);g.fillText('PARAQUEDISTA',w/2,144);g.fillRect(40,172,w-80,5);
  g.textAlign='left';const rows=[['IDENTIFICAÇÃO',240],['Nº DE SÉRIE',356],['FABRICAÇÃO',472],['VALIDADE',588]];
  rows.forEach(([s,y],i)=>{g.fillStyle=i===3?'#d61f2b':'#10151f';g.font='900 46px Arial';g.fillText(s,40,y);g.fillStyle='#8a929f';g.fillRect(40,y+22,w-80,30);g.fillStyle='#c4c9d1';for(let k=0;k<6;k++)g.fillRect(52+k*68,y+28,44,18)})});
 W.tag=new T.Group();W.tag.position.set(-0.255,0.4,0.229);W.tag.rotation.set(0,0,0.05);W.up.add(W.tag);
 const tg=new T.Mesh(new T.PlaneGeometry(0.17,0.232),new T.MeshStandardMaterial({map:tagT,roughness:.6,side:T.DoubleSide}));tg.castShadow=true;tg.receiveShadow=true;W.tag.add(tg);
 box(0.17,0.018,0.006,'#d9dde3',0,0.118,0,W.tag,{roughness:.7},false);
 // pernas (coxa e canela orientadas por IK; botas no root)
 W.legs=[-1,1].map(s=>{const th=new T.Group(),sn=new T.Group();W.root.add(th);W.root.add(sn);
  const tm=new T.Mesh(new T.CylinderGeometry(0.135,0.11,THI,16),PA);tm.position.y=-THI/2;tm.castShadow=true;tm.receiveShadow=true;th.add(tm);
  const kn=sph(0.11,'#3a3f4a',0,-THI,0,th,{roughness:.75});
  const sm=new T.Mesh(new T.CylinderGeometry(0.105,0.085,SHN,16),PA);sm.position.y=-SHN/2;sm.castShadow=true;sm.receiveShadow=true;sn.add(sm);
  // faixa refletiva na canela
  const rf=new T.Mesh(new T.CylinderGeometry(0.1,0.097,0.06,16),M('#dfe6ee',{roughness:.2,metalness:.3}));rf.position.y=-SHN*0.45;sn.add(rf);
  // perneira do cinto (laço em volta da coxa) com fivela do lado de fora
  const lp=[...Array(14)].map((_,i)=>{const a=i/14*Math.PI*2;return [Math.cos(a)*0.148,-0.24+0.03*Math.cos(a+0.6),Math.sin(a)*0.148]});ribbon(lp,HO,0.09,0.02,th,true);
  const bk=new T.Group();bk.position.set(s*0.162,-0.24,0.02);bk.rotation.y=s*Math.PI/2;th.add(bk);
  const bf=rbox(0.13,0.11,0.03,0.018,'#b8c0cc',MET);bk.add(bf);
  const bh=rbox(0.08,0.05,0.035,0.012,'#2a2f3b',{roughness:.5});bh.position.set(0,0,0.0);bk.add(bh);
  [-1,1].forEach(k=>{const bar=cyl(0.009,0.11,'#d9dde3',0,k*0.035,0.022,bk,8,MET);bar.rotation.z=Math.PI/2});
  // fita que sobe da perneira até a cintura (atrás)
  ribbon([[s*0.05,-0.12,0.14],[s*0.03,-0.03,0.15],[s*0.0,0.08,0.14]],HO,0.08,0.02,th);
  const boot=new T.Group();W.root.add(boot);const bt=rbox(0.22,0.17,0.38,0.06,'#1a1d24',{roughness:.7});bt.position.set(0,-0.075,-0.07);boot.add(bt);const sole=box(0.23,0.035,0.4,'#0b0d11',0,-0.15,-0.07,boot,{roughness:.9});
  return {s,th,sn,boot,bk}});
 // tronco (inclina a partir do quadril)
 const tor=rbox(0.76,1.04,0.42,0.16,'#2b3a5a',{roughness:.7});tor.position.set(0,0.52,0);W.up.add(tor);
 [-1,1].forEach(s=>{const b=box(0.04,0.95,0.44,'#dfe6ee',s*0.25,0.5,0,W.up,{roughness:.2,metalness:.3},false);b.scale.z=0.98;b.visible=false});
 [-1,1].forEach(s=>sph(0.14,'#2b3a5a',s*0.36,0.92,0,W.up,{roughness:.7}));
 cyl(0.075,0.16,'#c89a72',0,1.1,0,W.up,14,{roughness:.6});
 const head=sph(0.15,'#c89a72',0,1.3,0,W.up,{roughness:.6});head.scale.set(0.95,1.05,1);
 const ear=[-1,1].map(s=>sph(0.03,'#b98a63',s*0.145,1.29,0.0,W.up));
 // capacete com jugular
 const HM=M('#f5f6f8',{roughness:.28});W.helm=new T.Group();W.helm.position.set(0,1.36,0.0);W.up.add(W.helm);
 const dome=new T.Mesh(new T.SphereGeometry(0.19,32,18,0,Math.PI*2,0,Math.PI/2),HM);dome.scale.set(1,0.95,1.15);dome.castShadow=true;W.helm.add(dome);
 const ridge=new T.Mesh(new T.SphereGeometry(0.19,24,12,-0.12,0.24,0,Math.PI/2),HM);ridge.scale.set(1.05,1.0,1.2);W.helm.add(ridge);
 const brim=new T.Mesh(new T.CylinderGeometry(0.21,0.22,0.02,32),HM);brim.scale.set(1,1,1.2);brim.position.set(0,0.005,-0.02);brim.castShadow=true;W.helm.add(brim);
 const jug=new T.Mesh(new T.TorusGeometry(0.165,0.008,6,32,Math.PI),M('#1a1d24'));jug.rotation.set(0,Math.PI/2,Math.PI);jug.position.y=-0.02;W.helm.add(jug);
 // braços (IK no espaço do tronco)
 W.arms=[-1,1].map(s=>{const ua=new T.Group(),fa=new T.Group();W.up.add(ua);W.up.add(fa);
  const um=new T.Mesh(new T.CylinderGeometry(0.095,0.08,UA,14),SH);um.position.y=-UA/2;um.castShadow=true;ua.add(um);
  sph(0.08,'#2b3a5a',0,-UA,0,ua,{roughness:.7});
  const fm=new T.Mesh(new T.CylinderGeometry(0.078,0.065,FA,14),SH);fm.position.y=-FA/2;fm.castShadow=true;fa.add(fm);
  const cuff=new T.Mesh(new T.CylinderGeometry(0.075,0.075,0.07,14),GL);cuff.position.y=-FA+0.02;fa.add(cuff);
  const gl=rbox(0.11,0.17,0.08,0.035,'#3d4350',{roughness:.8});gl.position.y=-FA-0.07;fa.add(gl);
  return {s,ua,fa,S:new T.Vector3(s*0.38,0.92,0)}});
 // ---------- cinto paraquedista (nas costas: X com argola dorsal) ----------
 const BZ=0.215;
 W.strapsU=[-1,1].map(s=>ribbon([[s*0.22,0.9,-0.2],[s*0.23,1.02,-0.02],[s*0.22,0.98,0.17],[s*0.15,0.88,BZ+0.012],[0,0.62,BZ+0.03],[-s*0.16,0.3,BZ+0.012],[-s*0.26,0.02,BZ-0.02]],HO,0.1,0.022,W.up));
 // fitas da frente + peitoral com fivela
 [-1,1].forEach(s=>ribbon([[s*0.22,0.92,-0.2],[s*0.2,0.6,-0.222],[s*0.2,0.25,-0.222],[s*0.26,0.0,-0.19]],HO,0.1,0.022,W.up));
 ribbon([[-0.32,0.6,-0.2],[0,0.6,-0.235],[0.32,0.6,-0.2]],HO,0.09,0.02,W.up);
 const cbk=rbox(0.13,0.1,0.03,0.018,'#b8c0cc',MET);cbk.position.set(0,0.6,-0.25);W.up.add(cbk);
 // almofada dorsal + argola D
 const pad=rbox(0.24,0.22,0.035,0.05,'#1a1d24',{roughness:.7});pad.position.set(0,0.66,BZ+0.03);W.up.add(pad);
 W.dr=dring(W.up,0,0.66,BZ+0.06,1.05);
 const drp=box(0.08,0.06,0.025,'#9aa3b0',0,0.72,BZ+0.055,W.up,MET);
 // costuras (box-X): quatro boas e uma rompida (alça direita, perto do ombro)
 const stT=(broken)=>tex(T,128,176,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#1e1e1e';g.lineWidth=6;g.setLineDash([10,6]);g.lineCap='round';
  const seg2=(x1,y1,x2,y2)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  if(!broken){g.strokeRect(14,14,w-28,h-28);seg2(14,14,w-14,h-14);seg2(w-14,14,14,h-14)}
  else{seg2(14,14,w-14,14);seg2(14,14,14,h-14);seg2(14,h-14,w*0.45,h-14);seg2(14,14,w*0.5,h*0.5);seg2(14,h-14,w*0.42,h*0.58);
   g.setLineDash([]);g.lineWidth=3;g.strokeStyle='#3a3a3a';[[w*0.45,h-14,w*0.6,h-2],[w*0.5,h*0.5,w*0.66,h*0.44],[w*0.42,h*0.58,w*0.55,h*0.7],[w-14,14,w-4,30]].forEach(([a,b,cc,d])=>{g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+cc)/2+6,(b+d)/2-6,cc,d);g.stroke()});
   g.fillStyle='rgba(60,25,0,.35)';g.fillRect(w*0.58,18,w*0.3,h-36)}});
 const stOK=stT(false),stBAD=stT(true);
 const stitch=(x,y,ang,broken)=>{const m=new T.Mesh(new T.PlaneGeometry(0.085,0.118),new T.MeshStandardMaterial({map:broken?stBAD:stOK,transparent:true,roughness:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,BZ+0.03);m.rotation.z=ang;W.up.add(m);return m};
 const aU=Math.atan2(0.88-0.62,0.15)-Math.PI/2;
 stitch(-0.115,0.8,-aU,false);W.st=stitch(0.115,0.8,aU,true);
 stitch(-0.2,0.2,aU,false);stitch(0.2,0.2,-aU,false);
 // fiapos da costura rompida (fios soltos)
 W.threads=new T.Group();W.threads.position.set(0.115,0.8,BZ+0.04);W.threads.rotation.z=aU;W.up.add(W.threads);
 [[0.005,-0.05,0.6],[0.02,0.0,-0.5],[0.03,0.04,0.9]].forEach(([x,y,r])=>{const cv=new T.CatmullRomCurve3([new T.Vector3(x,y,0),new T.Vector3(x+0.02,y-0.012,0.01),new T.Vector3(x+0.04,y-0.03+0.01*r,0.006)]);const m=new T.Mesh(new T.TubeGeometry(cv,8,0.0035,5,false),M('#2a2a2a',{roughness:.8}));W.threads.add(m)});
 // destaque vermelho da costura rompida
 W.stRing=new T.Mesh(new T.RingGeometry(0.085,0.1,40),new T.MeshBasicMaterial({color:'#ff2020',transparent:true,opacity:0,depthTest:false}));W.stRing.renderOrder=6;W.stRing.position.set(0.115,0.8,BZ+0.05);W.stRing.scale.set(1,1.25,1);W.up.add(W.stRing);
 W.stGlow=new T.Mesh(new T.PlaneGeometry(0.1,0.135),new T.MeshBasicMaterial({color:'#ff1a1a',transparent:true,opacity:0,depthWrite:false}));W.stGlow.position.set(0.115,0.8,BZ+0.045);W.stGlow.rotation.z=aU;W.up.add(W.stGlow);
 // ---------- talabarte em Y com absorvedor ----------
 // mosquetão oval com trava de rosca (abertura do lado +x)
 W.mq=new T.Group();W.mq.position.set(0,0.47,BZ+0.07);W.mq.scale.setScalar(0.8);W.up.add(W.mq);
 const GAP=0.9;const ov=new T.Mesh(new T.TorusGeometry(0.1,0.017,12,48,Math.PI*2-GAP),M('#c9d0da',MET));ov.rotation.z=GAP/2;ov.scale.set(1,1.65,1);ov.castShadow=true;
 const ovw=new T.Group();ovw.scale.set(1,1.65,1);W.mq.add(ovw);ov.scale.set(1,1,1);ovw.add(ov);
 const gx=0.1*Math.cos(GAP/2),gy=0.1*1.65*Math.sin(GAP/2);
 W.gate=new T.Group();W.gate.position.set(gx,gy,0);W.mq.add(W.gate);
 const gt=cyl(0.016,2*gy+0.01,'#c9d0da',0,-gy,0,W.gate,12,MET);
 W.sleeve=cyl(0.026,0.09,'#d9a520',0,-gy-0.03,0,W.gate,16,{metalness:.7,roughness:.3});
 const slr=[0,1,2].map(k=>{const r=new T.Mesh(new T.TorusGeometry(0.026,0.004,6,16),M('#a8801a',MET));r.rotation.x=Math.PI/2;r.position.y=-0.025+k*0.025;W.sleeve.add(r);return r});
 // fita curta do mosquetão até o absorvedor
 ribbon([[0,0.33,BZ+0.075],[0.005,0.28,BZ+0.08],[0,0.22,BZ+0.085]],'#ffb000',0.075,0.02,W.up);
 const abT=tex(T,256,448,(g,w,h)=>{g.fillStyle='#1a1d24';g.fillRect(0,0,w,h);g.fillStyle='#ffc400';g.fillRect(14,50,w-28,330);g.fillStyle='#10151f';g.textAlign='center';g.font='900 40px Arial';g.fillText('ABSOR-',w/2,128);g.fillText('VEDOR',w/2,176);g.font='800 27px Arial';g.fillText('DE ENERGIA',w/2,222);warn(g,w/2,300,82);g.fillStyle='#ffc400';g.font='800 22px Arial';g.fillText('NÃO ABRIR',w/2,420)});
 W.abs=new T.Group();W.abs.position.set(0,0.0,BZ+0.1);W.up.add(W.abs);
 const ab=rbox(0.24,0.44,0.12,0.05,'#1a1d24',{roughness:.6});W.abs.add(ab);plane(0.22,0.4,abT,0,0,0.061,W.abs,{roughness:.55});
 // costuras de fechamento do absorvedor
 [-1,1].forEach(k=>box(0.2,0.012,0.005,'#ffc400',0,k*0.205,0.062,W.abs,{roughness:.6},false));
 // pernas do talabarte e ganchos (penduradas)
 W.legsL=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*0.06,-0.22,BZ+0.1);W.up.add(g);
  ribbon([[0,0,0],[s*0.12,-0.2,0.02],[s*0.28,-0.42,0.03],[s*0.38,-0.62,0.02]],'#ffb000',0.07,0.03,g);
  const hk=new T.Group();hk.position.set(s*0.38,-0.8,0.02);g.add(hk);
  const hkm=new T.Mesh(new T.TorusGeometry(0.11,0.02,12,40,Math.PI*1.65),M('#c3cad4',MET));hkm.rotation.z=Math.PI*0.67;hkm.scale.set(1,1.45,1);hkm.castShadow=true;hk.add(hkm);
  const gate=cyl(0.014,0.22,'#d9a520',0.085,0.02,0,hk,10,{metalness:.7,roughness:.3});gate.rotation.z=0.25;
  return g});
 // âncoras (pontos que a câmera e os rótulos seguem)
 const mk=(p,x,y,z)=>{const o=new T.Object3D();o.position.set(x,y,z);p.add(o);return o};
 W.k={st:mk(W.up,0.115,0.8,BZ+0.04),back:mk(W.up,0,0.5,BZ),dr:mk(W.up,0,0.66,BZ+0.07),mq:mk(W.up,0,0.47,BZ+0.08),ab:mk(W.up,0,0.0,BZ+0.16),hip:mk(W.up,0.2,0.2,BZ),
  bk:mk(W.legs[1].th,0.2,-0.24,0.02),tag:mk(W.tag,0,0,0.01)};
 setPose(c,1);W.A={};const v=new T.Vector3();for(const k in W.k){W.k[k].getWorldPosition(v);W.A[k]=v.clone()}

 // ---------- textos de tela: faixa do topo, contagem, checklist ----------
 const stg=document.getElementById('stage');const css=document.createElement('style');css.textContent=`#bn{position:absolute;left:30px;width:1020px;top:240px;z-index:7;text-align:center;font-weight:900;color:#fff;text-transform:uppercase;-webkit-text-stroke:12px #0b0f1a;paint-order:stroke fill;text-shadow:0 7px 0 #0b0f1a;line-height:1.02;letter-spacing:1px;opacity:0}#bn .n{display:inline-block;background:#ffc400;color:#0b0f1a;-webkit-text-stroke:0;text-shadow:none;border-radius:22px;padding:6px 22px;margin-right:18px;box-shadow:0 7px 0 #0b0f1a;font-style:normal}#bn .y{color:#ffc400}#bn .r{color:#ff3b3b}
#cd{position:absolute;left:70px;top:520px;width:220px;height:220px;border-radius:50%;z-index:7;background:#ff2d2d;color:#fff;font-weight:900;font-size:160px;line-height:200px;text-align:center;border:12px solid #0b0f1a;box-shadow:0 10px 0 rgba(0,0,0,.45);opacity:0}
#ck{position:absolute;left:50px;width:980px;top:300px;z-index:9;background:rgba(11,15,26,.95);border:7px solid #ffc400;border-radius:38px;padding:36px 42px 40px;color:#fff;opacity:0;font-weight:900;box-shadow:0 18px 0 rgba(0,0,0,.4)}
#ck h2{font-size:62px;text-align:center;margin-bottom:22px;letter-spacing:1px;line-height:1.05}#ck h2 span{color:#ffc400}
#ck .r{display:flex;align-items:center;gap:26px;margin:0;padding:18px 0;border-top:3px solid rgba(255,255,255,.12)}
#ck .b{flex:none;width:92px;height:92px;border-radius:20px;background:#ffc400;color:#0b0f1a;font-size:62px;line-height:92px;text-align:center}
#ck .t{font-size:48px;line-height:1.04;text-transform:uppercase}#ck .t small{display:block;font-size:35px;color:#c9d4e8;font-weight:700;text-transform:none;margin-top:6px}
#ck .q{flex:none;margin-left:auto;width:62px;height:62px;border:6px solid #fff;border-radius:12px}
#ck .f{margin-top:22px;text-align:center;background:#d61f2b;border-radius:24px;padding:16px;font-size:46px}
.nd{position:absolute;width:74px;height:74px;border-radius:50%;background:#ffc400;color:#0b0f1a;font-weight:900;font-size:50px;line-height:66px;text-align:center;border:5px solid #0b0f1a;transform:translate(-50%,-50%);z-index:6;opacity:0;box-shadow:0 6px 0 rgba(0,0,0,.4)}`;document.head.appendChild(css);
 W.bn=document.createElement('div');W.bn.id='bn';stg.appendChild(W.bn);W.bnKey='';
 W.cd=document.createElement('div');W.cd.id='cd';stg.appendChild(W.cd);W.cdKey='';
 W.ck=document.createElement('div');W.ck.id='ck';
 const it=[['FITAS E COSTURAS','sem corte, sem fiapo, sem costura aberta'],['FIVELAS E FERRAGENS','sem ferrugem, sem amassado'],['MOSQUETÃO','com a trava fechando sozinha'],['ABSORVEDOR DE ENERGIA','inteiro, sem estar aberto ou rasgado'],['ETIQUETA','legível, com identificação e validade']];
 W.ck.innerHTML='<h2>CHECKLIST <span>ANTES DE SUBIR</span></h2>'+it.map(([a,b],i)=>`<div class="r"><div class="b">${i+1}</div><div class="t">${a}<small>${b}</small></div><div class="q"></div></div>`).join('')+'<div class="f">FALHOU UM ITEM? NÃO SUBA.</div>';stg.appendChild(W.ck);
 W.nd=[1,2,3,4,5].map(n=>{const d=document.createElement('div');d.className='nd';d.textContent=n;document.getElementById('labels').appendChild(d);return d});
}
// ---------- pose do trabalhador: u=0 parado no pé da escada (quadro 0), u=1 subindo (congelado) ----------
function ik2(S,Tg,a,b,pole){const d=Tg.clone().sub(S);const L=Math.min(Math.max(d.length(),0.05),a+b-1e-4);const dir=d.normalize();
 const cosA=(a*a+L*L-b*b)/(2*a*L),sinA=Math.sqrt(Math.max(0,1-cosA*cosA));const pp=pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
 const E=S.clone().add(dir.clone().multiplyScalar(a*cosA)).add(pp.multiplyScalar(a*sinA));return {E,H:S.clone().add(dir.multiplyScalar(L))}}
function orient(g,from,to){g.position.copy(from);g.quaternion.setFromUnitVectors(W.DOWN,to.clone().sub(from).normalize())}
function setPose(c,u){const T=W.T,V=(x,y,z)=>new T.Vector3(x,y,z);
 W.root.position.set(0,0.0,WZ-0.06*ease3(u));
 W.up.rotation.x=-0.1-0.1*ease3(u);
 // pernas: esquerda no chão, direita sobe para o 1º degrau
 const fp=ease3(clamp01((u-0.08)/0.7)),lift=Math.sin(Math.PI*fp);
 const rz=railZ(0.6)-W.root.position.z;
 const A=[V(-0.17,0.16,0),V(lerp(0.17,0.19,fp),lerp(0.16,0.6+0.035+0.15,fp)+0.3*lift,lerp(0,rz+0.12,fp)+0.12*lift)];
 W.legs.forEach((L,i)=>{const H=V(L.s*0.17,HIPY,0);const r=ik2(H,A[i],THI,SHN,V(0,0.2,-1));orient(L.th,H,r.E);orient(L.sn,r.E,r.H);L.boot.position.copy(r.H);L.boot.rotation.x=i?0.25*lift:0});
 // braços: mãos nos montantes da escada; a direita sobe
 W.root.updateMatrixWorld(true);
 const hy=[3.0+0.03*ease3(u),lerp(3.08,3.5,ease3(clamp01((u-0.4)/0.55)))];
 W.arms.forEach((ar,i)=>{const wy=hy[i];const tw=V(ar.s*0.42,wy,railZ(wy)+0.07);const tl=W.up.worldToLocal(tw);const r=ik2(ar.S,tl,UA,FA,V(ar.s*0.6,-1.0,0.35));orient(ar.ua,ar.S,r.E);orient(ar.fa,r.E,r.H)});
 // cabeça olha um pouco para cima
 W.root.updateMatrixWorld(true)}
function uAt(c,t){const tF=c.N[c.N.length-1];if(t<TFZ)return clamp01(t/TFZ);if(t<tF-2.6)return 1;return 1-ease3(clamp01((t-(tF-2.6))/2.15))}
// ---------- câmera ----------
const ZM=1.8;const near=(A,o,z=ZM)=>[[A.x+o[0]*z,A.y+o[1]*z,A.z+o[2]*z],[A.x,A.y,A.z]];
const P0=[[2.5,3.3,10.2],[0.25,2.55,0.9]];
function shots(c){const {N,E}=c,A=W.A,tEnd=N[8];return [
 [TFZ,             near(A.ab,[0.75,0.3,1.75],1.25),0.12],              // congelou: talabarte
 [E.ve-0.45,       near(A.back,[-0.95,0.45,2.0],1.25),0.1],             // "Você vê?" varre as costas
 [N[1]+0.02,       [[-4.0,3.3,7.2],[0.0,2.7,0.9]],0.08],          // antes de subir (geral, frente-esquerda)
 [E.insp-0.35,     [[1.6,4.9,4.6],[0.0,2.6,1.1]],0.1],            // de cima, por trás
 [E.cinco-0.25,    near(A.back,[0.3,0.1,3.6],1.45),0.04],             // 5 itens numerados
 [E.um-0.05,       near(A.st,[0.6,0.25,1.45]),0.1],               // 1/5 fitas e costuras
 [E.fitas+0.35,    near(A.hip,[1.15,0.35,1.5]),0.1],
 [E.corte-0.3,     near(A.hip,[-0.55,0.1,1.0]),0.1],
 [E.fiapo-0.3,     near(A.st,[-0.5,0.35,1.05]),0.1],
 [E.aberta-0.6,    near(A.st,[0.12,0.07,0.62],1.35),0.1],              // revelação (É ESSA)
 [E.fivelas-0.35,  near(A.bk,[0.95,0.3,1.0]),0.1],                // 2/5 fivelas
 [E.ferragens-0.25,near(A.dr,[0.4,0.22,0.9]),0.1],
 [E.ferrugem-0.25, near(A.bk,[0.45,0.1,0.55]),0.1],
 [E.amassado-0.25, near(A.dr,[-0.35,0.14,0.62]),0.1],
 [E.tres-0.1,      near(A.mq,[0.65,0.25,1.2]),0.1],               // 3/5 mosquetão
 [E.trava-0.5,     near(A.mq,[0.2,0.04,0.58]),0.06],
 [E.quatro-0.1,    near(A.ab,[0.9,0.3,1.55]),0.1],                // 4/5 absorvedor
 [E.inteiro-0.35,  near(A.ab,[-0.3,0.12,0.9]),0.1],
 [E.aberto-0.3,    near(A.ab,[0.45,-0.22,0.8]),0.1],
 [N[6]+0.02,       near(A.tag,[0.6,0.2,1.2]),0.1],                // 5/5 etiqueta
 [E.legivel-0.2,   [[A.tag.x+0.2,A.tag.y-0.06,A.tag.z+1.1],[A.tag.x,A.tag.y-0.1,A.tag.z]],0.08],
 [E.validade-0.45, [[A.tag.x-0.16,A.tag.y-0.09,A.tag.z+0.86],[A.tag.x,A.tag.y-0.08,A.tag.z]],0.06],
 [E.validade+0.75, [[2.6,3.2,8.8],[0.3,2.6,1.0]],0.03],           // pausa: checklist
 [N[7]+0.02,       [[-3.6,2.3,6.6],[0.0,2.7,1.0]],0.08],          // alerta
 [E.falhar-0.25,   near(A.st,[0.45,0.2,1.0]),0.1],
 [E.naosuba-0.35,  [[2.3,1.1,5.8],[0.0,4.3,0.4]],0.08],          // olhar para cima da escada
 [E.troque-0.1,    near(A.back,[0.7,0.35,2.4]),0.08],
 [N[8]+0.02,       [[4.8,3.0,8.4],[1.7,2.4,0.5]],0.06],           // bancada + trabalhador
 [N[8]+2.2,        [[-2.4,2.4,8.2],[0.0,2.6,1.0]],0.05],
 [tEnd,            [[-2.4,2.4,8.2],[0.0,2.6,1.0]],0],
 [1e9,             [[-2.4,2.4,8.2],[0.0,2.6,1.0]],0]]}
function hookCam(t){const u=clamp01(t/TFZ),f=0.45*u+0.55*ease3(u);const [p1,l1]=near(W.A.ab,[0.75,0.3,1.75],1.25);return {p:P0[0].map((v,j)=>lerp(v,p1[j],f)),l:P0[1].map((v,j)=>lerp(v,l1[j],f))}}
function camAt(c,t){if(t<TFZ)return hookCam(t);const S=shots(c);let i=0;while(i<S.length-2&&t>=S[i+1][0])i++;
 const at=(k,tt)=>{const s=S[k],nx=S[k+1]?S[k+1][0]:s[0]+3;const u=clamp01((tt-s[0])/Math.max(0.5,nx-s[0]));const [p,l]=s[1];const f=1-s[2]*ease3(u);return {p:p.map((v,j)=>l[j]+(v-l[j])*f+(j===0?s[2]*0.6*(u-0.5):0)),l}};
 const cur=at(i,t);const prev=i===0?hookCam(TFZ):at(i-1,S[i][0]);const k=ease3(clamp01((t-S[i][0])/0.45));
 return {p:prev.p.map((v,j)=>lerp(v,cur.p[j],k)),l:prev.l.map((v,j)=>lerp(v,cur.l[j],k))}}
function camPose(c){const t=c.tn,tF=c.N[c.N.length-1],L0=tF-2.6,L1=tF-0.45;
 if(t<L0)return camAt(c,t);const a=camAt(c,L0),b={p:P0[0],l:P0[1]},k=ease3(clamp01((t-L0)/(L1-L0)));
 return {p:a.p.map((v,j)=>lerp(v,b.p[j],k)),l:a.l.map((v,j)=>lerp(v,b.l[j],k))}}
function pulse(g,t,t0,amp=0.08,du=0.6,base=1){const k=t>=t0&&t<t0+du?1+amp*Math.sin(Math.PI*(t-t0)/du):1;g.scale.setScalar(base*k)}
function render(c){
 const {THREE,N,E,seg,eob,tn:t,camera}=c,T=THREE,tEnd=N[8],tF=N[N.length-1];
 setPose(c,uAt(c,t));
 const cp=camPose(c);camera.position.set(...cp.p);camera.lookAt(...cp.l);camera.updateMatrixWorld(true);
 const pauseA=c.TL.ST[6]+c.TL.DU[6]+0.05,pauseB=N[7]-0.05,inPause=t>=pauseA&&t<pauseB;
 // ganchos do talabarte balançam só antes de congelar e na volta
 const sw=(t<TFZ||t>tF-2.6)?Math.sin(t*5.2)*0.06:Math.sin(TFZ*5.2)*0.06;W.legsL.forEach((g,i)=>{g.rotation.z=sw*(i?1:-1);g.rotation.x=sw*0.5});
 // costura rompida: vermelho a partir de "aberta", fica até o fim do alerta
 const rv=t>=E.aberta-0.05&&t<tEnd+0.3?seg(t,E.aberta-0.05,E.aberta+0.2)*(1-seg(t,tEnd-0.1,tEnd+0.3)):0;
 W.stRing.material.opacity=rv*(0.75+0.25*Math.sin(t*10));W.stGlow.material.opacity=rv*0.42;
 W.stRing.scale.set(1+0.25*(1-seg(t,E.aberta,E.aberta+0.35)),1.25*(1+0.25*(1-seg(t,E.aberta,E.aberta+0.35))),1);
 // mosquetão: abre e fecha sozinho (trava de rosca gira)
 const op=seg(t,E.trava-0.35,E.trava-0.05)*(1-seg(t,E.sozinha-0.25,E.sozinha-0.08));
 const bounce=(t>=E.sozinha-0.08&&t<E.sozinha+0.25)?0.08*Math.sin((t-E.sozinha+0.08)*30)*(1-(t-E.sozinha+0.08)/0.33):0;
 W.gate.rotation.z=-0.62*op+bounce;
 const lock=seg(t,E.sozinha+0.15,E.sozinha+0.6);const unl=op>0.01||(t>=E.trava-0.5&&t<E.sozinha+0.15);
 W.sleeve.position.y=-0.03-0.0+((unl?-0.035:0)*(1-lock));W.sleeve.rotation.y=lock*3.2;
 // destaques (pulsos) em cada item
 pulse(W.abs,t,E.absorvedor-0.1,0.07);pulse(W.abs,t,E.inteiro,0.05);pulse(W.tag,t,E.etiqueta-0.1,0.12);
 pulse(W.mq,t,E.mosq-0.1,0.12,0.6,0.8);W.legs[1].bk.scale.setScalar(t>=E.fivelas&&t<E.fivelas+0.6?1+0.18*Math.sin(Math.PI*(t-E.fivelas)/0.6):1);
 W.dr.scale.set(1.26,1.05,1);if(t>=E.ferragens&&t<E.ferragens+0.6){const k=1+0.15*Math.sin(Math.PI*(t-E.ferragens)/0.6);W.dr.scale.set(1.26*k,1.05*k,1)}
 // números 1 a 5 nos itens ("cinco itens")
 const ndOn=t>=E.cinco&&t<N[2]-0.05;const nA=[W.k.st,W.k.bk,W.k.mq,W.k.ab,W.k.tag];
 W.nd.forEach((d,i)=>{const t0=E.cinco+0.12*i;if(!ndOn||t<t0){d.style.opacity=0;return}const v=new T.Vector3();nA[i].getWorldPosition(v);const p=v.project(camera);const dx=[60,60,-60,-70,-60][i],dy=[-30,0,-20,20,0][i];
  d.style.left=((p.x*0.5+0.5)*1080+dx)+'px';d.style.top=((-p.y*0.5+0.5)*1920+dy)+'px';d.style.opacity=seg(t,t0,t0+0.15);d.style.transform=`translate(-50%,-50%) scale(${eob((t-t0)/0.25)})`});
 // rótulos 3D na hora da fala
 const Lb=(id,txt,pos,bg,fg,show,t0,dy=0,dx=0)=>c.label(id,txt,pos,{bg,fg,a:show&&!inPause?seg(t,t0,t0+0.2):0,s:eob((t-t0)/0.3),dy,dx});
 const V3=(o,dx=0,dy=0,dz=0)=>{const v=new T.Vector3();o.getWorldPosition(v);v.x+=dx;v.y+=dy;v.z+=dz;return v};const K=W.k,G='#1fa85a',R='#d61f2b',Y='#ffc400';
 Lb('tal','TALABARTE',V3(K.ab,0,0.42,0),Y,'#10151f',t>=E.errada-0.2&&t<TFZ+0.6,E.errada-0.2);
 Lb('ant','ANTES DE SUBIR',V3(K.back,0,0.0,0),Y,'#10151f',t>=E.antes&&t<E.insp-0.4,E.antes,-120);
 Lb('ins','INSPEÇÃO DO EPI',V3(K.back,0,0.1,0),'#fff','#10151f',t>=E.insp&&t<E.cinco-0.3,E.insp,-140);
 Lb('cor','SEM CORTE ✓',V3(K.hip,0,0.18,0),G,'#fff',t>=E.corte&&t<E.fiapo-0.3,E.corte,-60);
 Lb('fia','SEM FIAPO ✓',V3(K.st,0,0.14,0),G,'#fff',t>=E.fiapo&&t<E.aberta-0.6,E.fiapo,-90);
 Lb('ess','É ESSA!',V3(K.st,0,0.1,0),R,'#fff',t>=E.aberta&&t<E.fivelas-0.4,E.aberta,-40);
 Lb('fer','SEM FERRUGEM ✓',V3(K.bk,0,0.1,0),G,'#fff',t>=E.ferrugem&&t<E.amassado-0.25,E.ferrugem,-130);
 Lb('ama','SEM AMASSADO ✓',V3(K.dr,0,0.06,0),G,'#fff',t>=E.amassado&&t<N[4]-0.05,E.amassado,-130);
 Lb('tra','TRAVA',V3(K.mq,0,0.1,0),'#fff','#10151f',t>=E.trava&&t<E.sozinha-0.05,E.trava,-170);
 Lb('soz','FECHA SOZINHA ✓',V3(K.mq,0,0.1,0),G,'#fff',t>=E.sozinha&&t<N[5]-0.05,E.sozinha,-170);
 Lb('int','INTEIRO ✓',V3(K.ab,0,-0.3,0),G,'#fff',t>=E.inteiro&&t<E.aberto-0.3,E.inteiro,40);
 Lb('rsg','SEM ABRIR OU RASGAR ✓',V3(K.ab,0,-0.3,0),G,'#fff',t>=E.aberto&&t<N[6]-0.05,E.aberto,40);
 Lb('leg','LEGÍVEL ✓',V3(K.tag,0,0.1,0),G,'#fff',t>=E.legivel&&t<E.validade-0.45,E.legivel,-160);
 Lb('val','VALIDADE ✓',V3(K.tag,0,0.1,0),G,'#fff',t>=E.validade&&t<pauseA,E.validade,-170);
 Lb('nsb','NÃO SUBA',V3(K.st,0,0.1,0),R,'#fff',t>=E.falhar&&t<E.naosuba-0.35,E.falhar,-120);
 // ---------- faixa do topo ----------
 let bn='',bc='#fff',bs=90;
 const cover='ELE VAI SUBIR<br>COM <span class="y">ESSE CINTO</span>';
 const step=(n,txt)=>`<span class="n">${n}/5</span>${txt}`;
 if(t<N[1]||t>=tF-0.75){bn=cover;bs=104}
 else if(t<N[2]){bn=t>=E.cinco?'<span class="n">5</span>ITENS':'ANTES DE SUBIR';if(t>=E.insp&&t<E.cinco)bn='INSPEÇÃO'}
 else if(t<N[3]){bn=t>=E.aberta?step(1,'<span class="r">COSTURA<br>ABERTA</span>'):step(1,'FITAS E<br>COSTURAS')}
 else if(t<N[4])bn=step(2,'FIVELAS E<br>FERRAGENS');
 else if(t<N[5])bn=step(3,'MOSQUETÃO');
 else if(t<N[6])bn=step(4,'ABSORVEDOR<br>DE ENERGIA');
 else if(t<pauseA)bn=step(5,'ETIQUETA');
 else if(t<N[7])bn='';
 else if(t<tEnd){bn='⚠ ALERTA';bc='#ff3b3b';if(t>=E.falhar)bn='FALHOU?<br><span class="y">NÃO SUBA</span>';if(t>=E.troque)bn='TROQUE O<br><span class="y">EQUIPAMENTO</span>'}
 const kk=bn+bc+bs;if(kk!==W.bnKey){W.bnKey=kk;W.bnT=t;W.bn.innerHTML=bn;W.bn.style.color=bc;W.bn.style.fontSize=bs+'px'}
 const since=t-(W.bnT!=null?W.bnT:0);const endIn=t>=tF-0.75;
 W.bn.style.opacity=bn?(endIn?seg(t,tF-0.75,tF-0.45):1):0;W.bn.style.transform=`scale(${(t<0.05||endIn)?1:0.8+0.2*eob(since/0.22)})`;
 // ---------- contagem 3, 2, 1 ----------
 let cd='',ca=0,cs=1;
 if(t<N[1]-0.25){const k=t<1.1?0:t<2.2?1:2;cd=String(3-k);ca=1;const st=k*1.1;cs=t<0.05?1:0.75+0.25*eob((t-st)/0.2);if(t>=TFZ)cs=1+0.04*Math.sin(t*20)}
 else if(t>=tF-0.5){cd='3';ca=seg(t,tF-0.5,tF-0.3);cs=1}
 if(cd!==W.cdKey){W.cdKey=cd;W.cd.textContent=cd}W.cd.style.opacity=ca;W.cd.style.transform=`scale(${cs})`;
 W.cd.style.background=(t>=TFZ&&t<N[1])?'#0b0f1a':'#ff2d2d';W.cd.style.borderColor=(t>=TFZ&&t<N[1])?'#ff2d2d':'#0b0f1a';
 // ---------- checklist (pausa de 4 s, sem fala) ----------
 W.ck.style.opacity=inPause?seg(t,pauseA,pauseA+0.25)*(1-seg(t,pauseB-0.2,pauseB)):0;W.ck.style.transform=`scale(${inPause?0.94+0.06*eob((t-pauseA)/0.3):1})`;
 if(inPause)c.capHide=true;
 // ---------- efeitos ----------
 if(t>=TFZ&&t<TFZ+0.25)c.doFlash(TFZ,0.18,0.25,'#ffffff');
 if(t>=E.aberta&&t<E.aberta+0.35){c.doFlash(E.aberta,0.32,0.35,'#ff3b3b');c.shake=0.5}
 if(t>=E.alerta&&t<E.alerta+0.35)c.doFlash(E.alerta,0.25,0.35,'#ff3b3b');
 if(t>=E.sozinha-0.08&&t<E.sozinha+0.15)c.shake=0.25;
 const al=t>=E.alerta&&t<tEnd-0.1;W.red.intensity=al?1.4*(0.55+0.45*Math.abs(Math.sin((t-E.alerta)*6))):rv*0.5;
 c.vig=inPause?0.85:(t>=TFZ&&t<N[1])?0.6:al?0.5:0.3;
}
return{init,render,keywords,brand:'full'}})();
