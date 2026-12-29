import * as THREE from './three.module.js';
import {rick} from './rick.js';
const W=1080,H=1920,out=document.getElementById('c'),o2=out.getContext('2d');
const R3=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R3.setSize(W,H);R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#f0b58a',45,170);
const cam=new THREE.PerspectiveCamera(52,W/H,0.1,500);
scene.add(new THREE.HemisphereLight('#dcecff','#b0603a',1.5));const sun=new THREE.DirectionalLight('#fff1d0',2);sun.position.set(8,14,6);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:80});sun.shadow.bias=-0.0008;sun.shadow.normalBias=.03;scene.add(sun.target);
const gm=new THREE.DataTexture(new Uint8Array([110,185,255]),3,1,THREE.RedFormat);gm.needsUpdate=true;
const M={};const mat=c=>M[c]||(M[c]=new THREE.MeshToonMaterial({color:c,gradientMap:gm}));
const INK=new THREE.LineBasicMaterial({color:'#2e1a16'}),HULL=new THREE.MeshBasicMaterial({color:'#2e1a16',side:THREE.BackSide});
function mesh(geo,c,parent=scene,ink=true){const m=new THREE.Mesh(geo,mat(c));if(ink){m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,35),INK));}parent.add(m);return m;}
const box=(w,h,d,c,p,x=0,y=0,z=0,ink=true)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),c,p,ink);m.position.set(x,y,z);return m;};
function cyl(r1,r2,h,c,p,x,y,z,axis='y',hull=1.05,seg=28){const g=new THREE.CylinderGeometry(r1,r2,h,seg);if(axis==='x')g.rotateZ(-Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);const m=mesh(g,c,p,true);m.position.set(x,y,z);if(hull){const k=new THREE.Mesh(g,HULL);k.scale.setScalar(hull);m.add(k);}return m;}
let seed=7;const rnd=(a=0,b=1)=>a+(b-a)*((seed=(seed*16807)%2147483647)/2147483647);
function paint(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;}
let q=11;const R=(a,b)=>a+(b-a)*((q=(q*48271)%2147483647)/2147483647);
const wood=paint(512,128,g=>{g.fillStyle='#96603f';g.fillRect(0,0,512,128);for(let i=0;i<90;i++){g.strokeStyle=R(0,1)<.5?'#6e412a':'#b98157';g.lineWidth=R(1,5);const y=R(0,128);g.beginPath();g.moveTo(R(0,200),y);g.bezierCurveTo(180,y+R(-9,9),330,y+R(-9,9),R(300,512),y);g.stroke();}for(const x of[60,120,392,452]){g.fillStyle='#35241d';g.beginPath();g.arc(x,64,11,0,7);g.fill();}});
const sand=paint(512,512,g=>{g.fillStyle='#d9844a';g.fillRect(0,0,512,512);for(let i=0;i<5000;i++){g.fillStyle=['#c56f3c','#eca467','#b8633a','#f2b57a'][i%4];g.beginPath();g.ellipse(R(0,512),R(0,512),R(1,4),R(1,3),0,0,7);g.fill();}},80,80);
const streak=paint(512,512,g=>{g.fillStyle='#fff';g.fillRect(0,0,512,512);for(let i=0;i<500;i++){g.fillStyle=`rgba(${R(0,1)<.6?'90,20,20':'255,225,170'},${R(.08,.4)})`;g.fillRect(R(-100,512),R(0,512),R(60,320),R(1,8));}for(let i=0;i<60;i++){g.fillStyle='rgba(60,10,20,.22)';g.fillRect(R(0,512),R(0,440),R(2,6),R(20,90));}});
const tmat=(map,c='#ffffff')=>new THREE.MeshToonMaterial({color:c,map,gradientMap:gm});
// ---- track path: straight, then a left curve ----
const S0=60,RAD=30;
function frame(s){let p,t;if(s<=S0){p=new THREE.Vector3(0,0,-s);t=new THREE.Vector3(0,0,-1);}else{const a=(s-S0)/RAD;p=new THREE.Vector3(-RAD*(1-Math.cos(a)),0,-S0-RAD*Math.sin(a));t=new THREE.Vector3(-Math.sin(a),0,-Math.cos(a));}
 const r=new THREE.Vector3(-t.z,0,t.x);return{p,t,r,yaw:Math.atan2(-t.x,-t.z)};}
const at=(s,x=0,y=0)=>{const f=frame(s);return f.p.addScaledVector(f.r,x).add(new THREE.Vector3(0,y,0));};
const put=(o,s,x=0,y=0)=>{o.position.copy(at(s,x,y));o.rotation.y=frame(s).yaw;return o;};
// ground
const gr=new THREE.Mesh(new THREE.PlaneGeometry(600,600),tmat(sand));gr.rotation.x=-Math.PI/2;gr.position.y=-0.32;scene.add(gr);
const WOOD=tmat(wood);
function track(off,s0,s1){for(let s=s0;s<s1;s+=0.9){const tie=box(2.7,0.14,0.42,'#6d4330',scene);tie.material=WOOD;put(tie,s,off,-0.12);for(const sd of[-1,1]){put(box(0.13,0.2,0.94,'#c4c9d4',scene,0,0,0,false),s,off+sd*0.78,0.05);put(box(0.3,0.04,0.92,'#8b8f9c',scene,0,0,0,false),s,off+sd*0.78,-0.04);put(box(0.1,0.02,0.94,'#f4f6fb',scene,0,0,0,false),s,off+sd*0.78,0.16);}}
 const n=Math.floor((s1-s0)*75),g=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.075,0),mat('#ffffff'),n),d=new THREE.Object3D(),C=['#b9785a','#d9a071','#8f6a5e','#c9b09a'];
 for(let i=0;i<n;i++){d.position.copy(at(rnd(s0,s1),off+rnd(-1.9,1.9),-0.24));d.rotation.set(rnd(0,6),rnd(0,6),0);d.scale.setScalar(rnd(0.6,1.4));d.updateMatrix();g.setMatrixAt(i,d.matrix);g.setColorAt(i,new THREE.Color(C[i%4]));}scene.add(g);}
track(0,-20,135);track(9,4,50);
// canyon walls with strata
const PAL=['#8e2c2a','#c4482c','#e0692f','#a83a2c','#f08f45','#b9402e','#d95a2c','#f4a55c','#7c2a33'].map(c=>new THREE.Color(c));
const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
for(const sd of[-1,1]){const NS=190,NY=30,pos=[],col=[],uv=[],idx=[],ink=[];const P3=[];
 for(let i=0;i<=NS;i++){const s=-35+i*1.1;P3[i]=[];for(let j=0;j<=NY;j++){const y=-.4+j*.55*(1+.35*noise(s*.09,sd*3));
  const x=sd*((sd>0?20:15)+Math.floor(j/6)*1.5+noise(s*.22,j*.18+sd*9)*4.5+noise(s*.9,j*.8)*.8+(j%6===5?-.5:0));const p=at(s,x,y);P3[i][j]=p;pos.push(p.x,p.y,p.z);uv.push(s/14,y/9);
  const c=PAL[Math.floor(hash(j,sd+4)*PAL.length)].clone().multiplyScalar(.9+.25*noise(s*.4,j));col.push(c.r,c.g,c.b);}}
 for(let i=0;i<NS;i++)for(let j=0;j<NY;j++){const a=i*(NY+1)+j,b=a+NY+1;idx.push(a,b,a+1,b,b+1,a+1);if(j%6===5||j===NY-1){const u=P3[i][j],v=P3[i+1][j];ink.push(u.x,u.y,u.z,v.x,v.y,v.z);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 scene.add(new THREE.Mesh(g,new THREE.MeshToonMaterial({vertexColors:true,map:streak,gradientMap:gm,side:THREE.DoubleSide})));
 const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(ink,3));scene.add(new THREE.LineSegments(e,INK));}
// scrub grass, fences, barrels, crates
for(let i=0;i<260;i++){const s=R(-10,120),sd=R(0,1)<.5?-1:1,x=sd*R(2.1,8);if(x>6.5&&s<56)continue;const g=new THREE.Group();for(let k=0;k<6;k++){const b=box(.035,R(.2,.5),.035,['#c9a23c','#8fa04a','#e0bd57'][i%3],g,R(-.12,.12),.12,R(-.12,.12),false);b.rotation.z=R(-.5,.5);}put(g,s,x,-.3);scene.add(g);}
for(let s=2;s<100;s+=2.4){const g=new THREE.Group();box(.14,1,.14,'#7a4b30',g,0,.5,0);box(.08,.12,2.4,'#96603f',g,0,.75,0);box(.08,.12,2.4,'#96603f',g,0,.4,0);put(g,s,-5.4,-.3);scene.add(g);}
for(let s=6;s<100;s+=14){const g=new THREE.Group();for(const[x,z]of[[0,0],[.75,.2]]){cyl(.34,.34,.9,'#a5673c',g,x,.45,z);for(const y of[.2,.7])cyl(.36,.36,.07,'#3a3440',g,x,y,z,'y',0);}box(.7,.7,.7,'#c58a4c',g,.2,.35,1);put(g,s,3.7,-.3);if(s>52||s<4)scene.add(g);}
// water tower
{const g=new THREE.Group();for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(.2,4,.2,'#6d4330',g,x,2,z);cyl(1.6,1.6,2.2,'#b5714a',g,0,5.1,0);cyl(.05,1.9,1,'#3560b0',g,0,6.7,0);for(const y of[4.4,5.8])cyl(1.65,1.65,.12,'#3a3440',g,0,y,0,'y',0);put(g,44,-8,-.3);scene.add(g);}
function cactus(s,x){const g=new THREE.Group();cyl(.28,.32,2.2,'#4f9a58',g,0,1.1,0);for(const k of[-1,1]){cyl(.15,.15,.6,'#4f9a58',g,k*.45,1.1+k*.2,0,'x');cyl(.15,.15,.8,'#4f9a58',g,k*.68,1.5+k*.2,0);}cyl(.1,.1,.12,'#ff6fa5',g,0,2.26,0);put(g,s,x,-0.3);scene.add(g);}
for(let s=-5;s<120;s+=8){cactus(s,-rnd(3.8,9));if(s>52||s<4)cactus(s+4,rnd(4,10));}
for(let i=0;i<150;i++){const r=rnd(.12,.55);const m=mesh(new THREE.DodecahedronGeometry(r,0),['#b4583a','#c9774b','#8c4a3c'][i%3]);m.position.copy(at(rnd(-10,110),(rnd()<.5?-1:1)*rnd(2.4,6.4),r*.4-.3));m.rotation.set(rnd(0,3),rnd(0,3),0);}
for(let s=0;s<120;s+=11){const g=new THREE.Group();cyl(.09,.12,4,'#5f3b2a',g,0,2,0);box(1.3,.1,.1,'#5f3b2a',g,0,3.6,0);for(const k of[-.5,.5])cyl(.07,.07,.16,'#3fb6c9',g,k,3.75,0);put(g,s,-3.2,-0.3);scene.add(g);}
// text signs
function textTex(txt,bg,fg,w=512,h=192){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#2e1a16';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=110;do{g.font=`${f--}px Lilita`;}while(g.measureText(txt).width>w-50);g.fillText(txt,w/2,h/2+6);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
await new FontFace('Lilita','url(LilitaOne.ttf)').load().then(f=>document.fonts.add(f));
function sign(txt,bg,fg,w,h){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:textTex(txt,bg,fg,512,Math.round(512*h/w)),side:THREE.FrontSide}));}
function post(txt,bg,fg,s,x){const g=new THREE.Group();cyl(.08,.08,2,'#5f3b2a',g,0,1,0);const p=sign(txt,bg,fg,2.2,.8);p.position.set(0,2.2,.1);g.add(p);const q=p.clone();q.position.z=-.1;q.rotation.y=Math.PI;g.add(q);put(g,s,x,-.3);g.rotation.y+= x>0?-.45:.45;scene.add(g);}
post('CURVE AHEAD!','#ffd23f','#2e1a16',34,-3);post('WHEEL LAB','#2fa3a0','#fff',15,12.2);post('NO HANDS!','#e4463b','#fff',66,3.6);
// ---- wheelset (cone tread, flange inside) ----
function wheelset(){const g=new THREE.Group(),spin=new THREE.Group();g.add(spin);cyl(.09,.09,1.9,'#8d94a6',spin,0,0,0,'x');const wheels=[];
 for(const sd of[-1,1]){const w=new THREE.Group();w.position.x=sd*.78;const inner=.56,outer=.38;cyl(sd>0?outer:inner,sd>0?inner:outer,.36,sd>0?'#e4463b':'#2f7fd6',w,0,0,0,'x');cyl(.66,.66,.08,'#ffd23f',w,-sd*.22,0,0,'x');
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;cyl(.055,.055,.04,'#fff',w,sd*.2,Math.sin(a)*.22,Math.cos(a)*.22,'x',0,10);}cyl(.1,.1,.1,'#2e1a16',w,sd*.22,0,0,'x',0);spin.add(w);wheels.push(w);}
 return{g,spin};}
// ---- train ----
const loco=new THREE.Group();scene.add(loco);const sets=[];
for(const z of[-1.5,.2,1.8]){const w=wheelset();w.g.position.set(0,.66,z);loco.add(w.g);sets.push(w);}
box(1.3,.25,5.6,'#2b3550',loco,0,1.05,.2);box(2.3,.2,1.5,'#8a5a3a',loco,0,1.25,-2.6);
cyl(.82,.82,3,'#1f8a7a',loco,0,2.05,-.35,'z');for(const z of[-1.7,-.5,.7])cyl(.86,.86,.14,'#ffd23f',loco,0,2.05,z,'z',0);cyl(.6,.6,.16,'#2b3550',loco,0,2.05,-1.9,'z');
cyl(.34,.2,.9,'#2b3550',loco,0,3.2,-1.3);cyl(.4,.4,.14,'#e4463b',loco,0,3.7,-1.3);cyl(.24,.3,.4,'#ffd23f',loco,0,2.95,-.2);
box(2.1,2,1.6,'#d8453a',loco,0,2.25,2);box(2.4,.2,2,'#2b3550',loco,0,3.35,2);for(const k of[-1.06,1.06])box(.04,.7,.9,'#aee3ff',loco,k,2.65,2);
for(let i=-2;i<=2;i++){const b=box(.1,.9,.1,'#ffd23f',loco,i*.45,.75,-3.45);b.rotation.x=.5;}
const car=new THREE.Group();scene.add(car);box(2.2,1.7,4.2,'#3560b0',car,0,1.95,0);box(2.4,.18,4.4,'#2b3550',car,0,2.9,0);for(const k of[-1.12,1.12])for(const z of[-1.3,0,1.3])box(.04,.7,.8,'#ffe9a8',car,k,2.2,z);for(const z of[-1.3,1.3]){const w=wheelset();w.g.position.set(0,.66,z);car.add(w.g);sets.push(w);}
// smoke
const smoke=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.4,1),new THREE.MeshToonMaterial({color:'#f4ece4',gradientMap:gm,transparent:true}));scene.add(m);smoke.push(m);}
// demo wheelset + rings
const demo=wheelset();scene.add(demo.g);
const rings=[-1,1].map(sd=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.05,8,48),new THREE.MeshBasicMaterial({color:'#fff200'}));m.rotation.y=Math.PI/2;demo.g.add(m);return m;});
const tags=[['SMALL CIRCLE','#2f7fd6'],['BIG CIRCLE','#e4463b']].map(([t,c],i)=>{const s=sign(t,c,'#fff',1.25,.34);demo.g.add(s);return s;});
const safety=sign('SAFETY LIP','#ffd23f','#2e1a16',.9,.26);demo.g.add(safety);
const arrow=new THREE.Group();demo.g.add(arrow);box(.16,.08,.8,'#fff200',arrow,0,0,0);const tip=mesh(new THREE.ConeGeometry(.24,.4,4),'#fff200',arrow);tip.rotation.x=-Math.PI/2;tip.position.z=-.55;
// birds, clouds, confetti
const birds=[];for(let i=0;i<6;i++){const g=new THREE.Group();for(const k of[-1,1])box(.6,.05,.18,'#3a2a33',g,k*.3,0,0,false);scene.add(g);birds.push(g);}
const puff=paint(512,256,g=>{for(let i=0;i<70;i++){const x=R(90,420),y=170-R(0,100)*Math.sin((x-60)/400*Math.PI),r=R(22,58),gr=g.createRadialGradient(x,y,r*.3,x,y,r);gr.addColorStop(0,'rgba(255,246,236,.85)');gr.addColorStop(1,'rgba(255,230,220,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}});
for(let i=0;i<26;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,fog:false}));m.scale.set(R(30,60),R(14,24),1);m.position.set(R(-160,110),R(24,75),R(-230,30));scene.add(m);}
const conf=[];for(let i=0;i<220;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.16,.26),new THREE.MeshBasicMaterial({color:['#ffd23f','#e4463b','#2fa3a0','#fff','#b56be0'][i%5],side:THREE.DoubleSide}));m.userData=[rnd(-7,7),rnd(2,11),rnd(-7,7),rnd(1,3),rnd(0,6)];scene.add(m);conf.push(m);}
const c2=document.createElement('canvas');c2.width=4;c2.height=256;{const g=c2.getContext('2d'),l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#1d62c9');l.addColorStop(.55,'#6fc0f5');l.addColorStop(1,'#ffe0b8');g.fillStyle=l;g.fillRect(0,0,4,256);}
scene.background=new THREE.CanvasTexture(c2);scene.background.colorSpace=THREE.SRGBColorSpace;
// ---- characters (new cast) ----
function actor(o){const c=document.createElement('canvas');c.width=900;c.height=1500;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.5),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3,fog:false,side:THREE.DoubleSide}));m.geometry.translate(0,1.1,0);scene.add(m);const sh=new THREE.Mesh(new THREE.CircleGeometry(.42,24),new THREE.MeshBasicMaterial({color:'#2a1018',transparent:true,opacity:.35,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.015;m.add(sh);
 return{m,draw(opts){const g=c.getContext('2d');g.clearRect(0,0,900,1500);g.save();g.translate(450,1462);g.scale(1.8,1.8);rick(g,o,{weight:1.35,...opts});g.restore();t.needsUpdate=true;}};}
const milo=actor({outfit:'overalls',top:'#f2b733',hat:'cap',hatCol:'#2f7fd6'});
const boss=actor({outfit:'kurta',hairStyle:'bald',hair:'#f4f2ec',beard:'#f4f2ec',moustache:'#e9e6de',glasses:'round'});
const tess=actor({outfit:'tee',top:'#2fa3a0',pants:'#8a4f7d',hairStyle:'pigtails',hair:'#8a4a2a',glasses:'round'});
// ---- timeline ----
const CAP=[[0,4,"This train has no steering wheel"],[4,6.2,"So how does it turn?"],[6.2,8,"\"Magic!\" laughs Chacha"],[8,10.2,"You see, the wheels are cones"],[10.2,12.2,"It drifts to the right"],[12.2,14.4,"That wheel rolls a bigger circle"],[14.4,17,"So it steers itself back left"],[17,19.8,"The lip is only for emergencies"],[19.8,22.4,"So on a curve"],[22.4,25,"the shape does the driving!"]];
const trainS=t=>6+2.7*t,demoS=t=>13+1.7*(t-8);
const demoX=t=>{const K=[[8,0],[10.2,0],[12.2,.2],[14.4,.2],[15.8,-.08],[17,.03],[17.8,.14],[25,.14]];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const u=Math.max(0,(t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i-1][1]+(K[i][1]-K[i-1][1])*u*u*(3-2*u);}return .2;};
// camera keys: [time, position, look]
const T=(t,ds,x,y,ls,lx,ly)=>[t,()=>at(trainS(t)+ds,x,y),()=>at(trainS(t)+ls,lx,ly)];
const D=(t,ds,x,y,ls,lx,ly)=>[t,()=>at(demoS(t)+ds,9+x,y),()=>at(demoS(t)+ls,9+lx,ly)];
const KEY=[T(0,13.5,2.2,1.2,6,0,1.5),T(1.8,11.8,.4,2,6.5,0,1.5),T(4,10.8,1.3,1.9,7,0,1.55),T(5.4,10,.1,1.7,6.8,0,1.6),T(6.2,10.2,-1.8,1.8,6.5,-.3,1.55),T(7.8,10.8,-1.2,2.2,6.5,-.3,1.5),
D(9,6,-2.2,2.9,-.3,-.3,.8),D(10.2,4.8,-.6,2.4,0,-.1,.8),D(12,2.8,.2,4.8,-.3,0,.3),D(13,4.8,2.6,1.9,-.3,-.1,.9),D(14.3,5.1,1.2,2.1,-.3,-.1,.9),D(15,0,3.2,5.2,0,0,.7),D(15.7,-5,-.8,3.4,2,-.3,.5),D(17,-3,2.4,2.3,.6,0,.7),D(18,3.2,-.4,1.3,0,.1,.7),D(19.6,3.6,-.8,1.6,0,0,.7),
 [20.8,()=>at(79,5,3),()=>at(68,.5,1.6)],[22.4,()=>at(80,3.6,2),()=>at(72,1.8,1.5)],[23.6,()=>at(80.5,2.6,1.9),()=>at(73,2.4,1.5)],[25,()=>at(83,4.5,4.2),()=>at(71,.5,1.6)]];
const smooth=u=>u*u*u*(u*(u*6-15)+10);
function camera(t){let i=1;while(i<KEY.length-1&&t>KEY[i][0])i++;const a=KEY[i-1],b=KEY[i],u=smooth(Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))))*.82+.18*Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));
 const A=[a[1](),a[2]()],B=[b[1](),b[2]()];
 cam.position.copy(A[0].lerp(B[0],u));const l=A[1].lerp(B[1],u);cam.position.x+=Math.sin(t*3.1)*.04;cam.position.y+=Math.sin(t*4.3)*.03;cam.lookAt(l);cam.rotateZ(Math.sin(t*1.3)*.028);}
const face=a=>{a.m.rotation.y=Math.atan2(cam.position.x-a.m.position.x,cam.position.z-a.m.position.z);};
scene.traverse(o=>{if(o.isMesh&&o.material.isMeshToonMaterial){o.receiveShadow=true;o.castShadow=o!==gr&&!o.material.transparent&&!o.material.vertexColors;}});
const glow=document.createElement('canvas');glow.width=W/4;glow.height=H/4;const gg=glow.getContext('2d');
// keyed acting: [time, left arm, right arm, face, hop]
const ACT={
milo:[[0,'hold','hold','nervous',0],[1.2,'hip','up','shock',1],[2.6,'mouth','hip','nervous',0],[4,'chin','hang','think',0],[5.2,'up','up','shock',1],[6.2,'hip','hip','stern',0],[7.2,'cross','cross','angry',1],[19.8,'up','wave','grin',1],[21.2,'thumb','hip','wink',0],[22.4,'up','up','laugh',1]],
boss:[[0,'hip','cross','smirk',0],[1.6,'hip','chin','sly',0],[3,'cross','cross','smug',0],[4.4,'hip','point','sly',1],[6.2,'point','mouth','laugh',1],[8,'hip','cross','bored',0],[19.8,'hip','up','bored',0],[22.4,'up','up','shock',1]],
tess:[[0,'hip','point','grin',0],[9,'hip','wave','beam',1],[10.2,'hip','mouth','nervous',0],[12.2,'hip','point','shock',1],[13.4,'up','point','grin',0],[14.4,'up','wave','beam',1],[17,'hip','chin','think',0],[18.4,'hip','thumb','wink',1]]};
function act(name,a,t,opts){const K=ACT[name];let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const[t0,L,R,e,hop]=K[i],p=K[Math.max(0,i-1)],age=t-t0;
 const u=Math.min(1,age/.28),k=1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2);
 const jump=hop&&age<.45?Math.sin(age/.45*Math.PI)*.22:0;a.m.position.y+=jump;
 const squash=(age<.1?.09:age<.45?-.05*hop:age<.6?.08*hop:0)+Math.sin(t*5+name.length)*.012;
 const waving=R==='wave'?{a:'wave',b:'up',t:.5+.5*Math.sin(t*11)}:null;
 a.draw({...opts,L:u<1?{a:p[1],b:L,t:k}:L,R:u<1?{a:p[2],b:R,t:k}:waving||R,expr:e,squash});}
// depth of field pass
const rt=new THREE.WebGLRenderTarget(W,H,{samples:4,type:THREE.HalfFloatType});rt.depthTexture=new THREE.DepthTexture(W,H);
const dof=new THREE.ShaderMaterial({uniforms:{c:{value:rt.texture},d:{value:rt.depthTexture},focus:{value:6},px:{value:new THREE.Vector2(1/W,1/H)}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D c,d;uniform float focus;uniform vec2 px;varying vec2 v;
float dist(vec2 p){float z=texture2D(d,p).x*2.-1.;return 100./(500.1-z*499.9);}
float coc(float z){return clamp((z-focus*1.6)/(focus*3.),0.,1.)*9.+clamp((focus*.45-z)/(focus*.45),0.,1.)*7.;}
void main(){float r=coc(dist(v));vec3 s=texture2D(c,v).rgb;float n=1.;if(r>.5){for(int i=1;i<=32;i++){float a=float(i)*2.39996,q=sqrt(float(i)/32.)*r;vec2 p=v+vec2(cos(a),sin(a))*q*px;s+=texture2D(c,p).rgb;n+=1.;}}
s/=n;s*=mix(vec3(1.),vec3(1.07,1.,.93),.8);gl_FragColor=vec4(s,1.);
#include <colorspace_fragment>
}`});
const quad=new THREE.Scene();quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),dof));const qc_=new THREE.Camera();
const dust=[];for(let i=0;i<160;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(R(.012,.035),0),new THREE.MeshBasicMaterial({color:'#ffe2b0',transparent:true,opacity:.75}));m.userData=[R(-6,6),R(.1,4),R(-9,3),R(0,6)];scene.add(m);dust.push(m);}
const HITS=[0,1.2,4,5.2,7.2,12.2,14.4,19.8,22.4];
window.renderFrame=f=>{const t=f/30,s=trainS(t);camera(t);
 put(loco,s,0,0);put(car,s-6.2,0,0);for(const w of sets)w.spin.rotation.x=-s/.47;
 const blink=(f%76)<4,talk=(Math.floor(f/4)%2)?.8:.3;
 // on the track ahead of the train, then trackside for the finale
 const fin=t>19.8;
 milo.m.position.copy(fin?at(74.5,2.3,-.25):at(s+7,.55,.14));boss.m.position.copy(fin?at(73.7,3.3,-.25):at(s+6.5,-.65,.14));milo.m.scale.setScalar(1);boss.m.scale.setScalar(1);
 const late=t>19.8;
 act('milo',milo,t,{walk:fin?null:(t*1.9)%1,blink,look:Math.sin(t*2)*.8,talk:t>4&&t<6.2?talk:0,headTilt:Math.sin(t*3)*5});
 act('boss',boss,t,{walk:fin?null:(t*1.9+.5)%1,blink,look:-.6,talk:t>6.2&&t<8?talk:0,headTilt:t>6.2&&t<8?Math.sin(t*14)*8:Math.sin(t*2)*4});
 // demo
 const ds=demoS(t),dx=demoX(t);put(demo.g,ds,9+dx,.66);demo.spin.rotation.x=-ds/.47;
 // contact radius follows the sideways shift
 [-1,1].forEach((sd,i)=>{const r=.47+sd*dx*.5;rings[i].position.x=sd*.78-dx;rings[i].scale.setScalar(r+.012);rings[i].visible=t>10&&t<17;});
 tags.forEach((g,i)=>{const sd=i?1:-1;g.position.set(sd*.42,(i?1.62:1.18)+Math.sin(t*5+i)*.03,0);g.scale.setScalar(.8);g.visible=t>12.2&&t<17;g.lookAt(cam.position);});
 safety.position.set(.45,.78,0);safety.lookAt(cam.position);safety.visible=t>17.3&&t<19.8;
 arrow.visible=t>10.4&&t<17;arrow.position.set(0,.3,-1);arrow.scale.setScalar(.6);arrow.rotation.y=t<14.4?-.55:.55;
 tess.m.scale.setScalar(1.05);tess.m.position.copy(at(ds-1.1,9-1.35,-.2));
 act('tess',tess,t,{walk:(t*1.6)%1,blink,talk:t<10.2?talk:0,look:.8,headTilt:Math.sin(t*2.6)*6});
 [milo,boss,tess].forEach(face);
 smoke.forEach((m,i)=>{const age=(t*1.1+i/14*1.6)%1.6;const born=t-age/1.1;m.position.copy(at(trainS(born)+1.3,Math.sin(i*3)*age*.5,3.9+age*2));m.scale.setScalar(.5+age*1.3);m.material.opacity=Math.max(0,1-age/1.6);});
 birds.forEach((g,i)=>{const c=at(s+8,0,0);g.position.set(c.x+Math.sin(t*.5+i*2)*10-3,9+i*.8+Math.sin(t*2+i),c.z-14-i*3);g.children.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(t*9+i)*.6);});
 const cc=at(trainS(t),0,0);conf.forEach(m=>{const[x,y,z,v,p]=m.userData;const a=t-22.6;m.visible=a>0;m.position.set(cc.x+x+Math.sin(a*3+p)*.4,y+3-v*a,cc.z+z);m.rotation.set(a*4+p,a*3,p);});
 sun.target.position.copy(cam.position).add(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(8));sun.position.copy(sun.target.position).add(new THREE.Vector3(9,15,7));
 const fw=cam.getWorldDirection(new THREE.Vector3()),mid=cam.position.clone().addScaledVector(fw,6);
 dust.forEach(m=>{const[x,y,z,p]=m.userData;m.position.set(mid.x+((x+t*.7+18)%12)-6,y+Math.sin(t*1.4+p)*.2,mid.z+z);});
 let hit=0;for(const h of HITS){const a=t-h;if(a>=0&&a<.35)hit=Math.max(hit,1-a/.35);}
 cam.fov=52-hit*4;cam.updateProjectionMatrix();cam.position.y+=Math.sin(t*55)*.05*hit;
 const near=[milo,boss,tess,demo].map(o=>(o.m||o.g).position.distanceTo(cam.position)).filter(d=>d<14);
 dof.uniforms.focus.value=near.length?Math.max(2.5,Math.min(...near)):12;
 R3.setRenderTarget(rt);R3.render(scene,cam);R3.setRenderTarget(null);R3.render(quad,qc_);
 // grade and soft glow
 o2.filter='saturate(1.18) contrast(1.06)';o2.drawImage(R3.domElement,0,0);
 gg.filter='blur(6px) brightness(.9) contrast(1.5)';gg.drawImage(R3.domElement,0,0,W/4,H/4);o2.filter='none';o2.globalCompositeOperation='screen';o2.globalAlpha=.22;o2.drawImage(glow,0,0,W,H);o2.globalAlpha=1;o2.globalCompositeOperation='source-over';
 const vg=o2.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(40,8,30,.38)');o2.fillStyle=vg;o2.fillRect(0,0,W,H);
 // captions: two words at a time
 const c=CAP.find(c=>t>=c[0]&&t<c[1])||CAP[CAP.length-1],words=c[2].split(' '),chunks=[];for(let i=0;i<words.length;i+=2)chunks.push(words.slice(i,i+2).join(' '));
 const u=(t-c[0])/(c[1]-c[0])*.999*chunks.length,k=Math.floor(u),pop=Math.min(1,.86+(u-k)*1.2);
 o2.save();o2.translate(W/2,1310);o2.scale(pop,pop);let fs=116;do{o2.font=`${fs--}px Lilita`;}while(o2.measureText(chunks[k]).width>W-100);o2.textAlign='center';o2.lineJoin='round';o2.lineWidth=24;o2.strokeStyle='#140c0a';o2.strokeText(chunks[k],0,0);o2.fillStyle='#fff';o2.fillText(chunks[k],0,0);o2.restore();};
window.ready=true;
