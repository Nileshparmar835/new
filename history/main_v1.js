import * as THREE from './three.module.js';
import {rick} from './rick.js';
const W=720,H=1280,out=document.getElementById('c'),o2=out.getContext('2d');
const R3=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R3.setSize(W,H);
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#f3c9a0',60,190);
const cam=new THREE.PerspectiveCamera(52,W/H,0.1,500);
scene.add(new THREE.HemisphereLight('#dcecff','#b0603a',1.5));const sun=new THREE.DirectionalLight('#fff1d0',2);sun.position.set(8,14,6);scene.add(sun);
const gm=new THREE.DataTexture(new Uint8Array([110,185,255]),3,1,THREE.RedFormat);gm.needsUpdate=true;
const M={};const mat=c=>M[c]||(M[c]=new THREE.MeshToonMaterial({color:c,gradientMap:gm}));
const INK=new THREE.LineBasicMaterial({color:'#2e1a16'}),HULL=new THREE.MeshBasicMaterial({color:'#2e1a16',side:THREE.BackSide});
function mesh(geo,c,parent=scene,ink=true){const m=new THREE.Mesh(geo,mat(c));if(ink){m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,35),INK));}parent.add(m);return m;}
const box=(w,h,d,c,p,x=0,y=0,z=0,ink=true)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),c,p,ink);m.position.set(x,y,z);return m;};
function cyl(r1,r2,h,c,p,x,y,z,axis='y',hull=1.05,seg=28){const g=new THREE.CylinderGeometry(r1,r2,h,seg);if(axis==='x')g.rotateZ(-Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);const m=mesh(g,c,p,true);m.position.set(x,y,z);if(hull){const k=new THREE.Mesh(g,HULL);k.scale.setScalar(hull);m.add(k);}return m;}
let seed=7;const rnd=(a=0,b=1)=>a+(b-a)*((seed=(seed*16807)%2147483647)/2147483647);
// ---- track path: straight, then a left curve ----
const S0=60,RAD=30;
function frame(s){let p,t;if(s<=S0){p=new THREE.Vector3(0,0,-s);t=new THREE.Vector3(0,0,-1);}else{const a=(s-S0)/RAD;p=new THREE.Vector3(-RAD*(1-Math.cos(a)),0,-S0-RAD*Math.sin(a));t=new THREE.Vector3(-Math.sin(a),0,-Math.cos(a));}
 const r=new THREE.Vector3(-t.z,0,t.x);return{p,t,r,yaw:Math.atan2(-t.x,-t.z)};}
const at=(s,x=0,y=0)=>{const f=frame(s);return f.p.addScaledVector(f.r,x).add(new THREE.Vector3(0,y,0));};
const put=(o,s,x=0,y=0)=>{o.position.copy(at(s,x,y));o.rotation.y=frame(s).yaw;return o;};
// ground
const gr=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat('#dc8a4c'));gr.rotation.x=-Math.PI/2;gr.position.y=-0.32;scene.add(gr);
function track(off,s0,s1){for(let s=s0;s<s1;s+=0.9){put(box(2.7,0.14,0.36,'#6d4330'),s,off,-0.12);for(const sd of[-1,1]){put(box(0.13,0.2,0.94,'#c4c9d4',scene,0,0,0,false),s,off+sd*0.78,0.05);put(box(0.3,0.04,0.92,'#8b8f9c',scene,0,0,0,false),s,off+sd*0.78,-0.04);put(box(0.1,0.02,0.94,'#f4f6fb',scene,0,0,0,false),s,off+sd*0.78,0.16);}}
 const n=Math.floor((s1-s0)*34),g=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.09,0),mat('#ffffff'),n),d=new THREE.Object3D(),C=['#b9785a','#d9a071','#8f6a5e','#c9b09a'];
 for(let i=0;i<n;i++){d.position.copy(at(rnd(s0,s1),off+rnd(-1.9,1.9),-0.24));d.rotation.set(rnd(0,6),rnd(0,6),0);d.scale.setScalar(rnd(0.6,1.4));d.updateMatrix();g.setMatrixAt(i,d.matrix);g.setColorAt(i,new THREE.Color(C[i%4]));}scene.add(g);}
track(0,-20,135);track(9,4,50);
// canyon walls with strata
for(let s=-25;s<150;s+=6.5)for(const sd of[-1,1]){const x=sd*(sd>0?22:18)+rnd(-2,2);let y=-0.3;const n=4+Math.floor(rnd(0,3));for(let i=0;i<n;i++){const h=rnd(1.4,2.8);put(box(rnd(5,7)-i*0.5,h,rnd(5.5,7.5),['#a93f2c','#d5663a','#b84d30','#e88a4a','#963626'][(i+Math.floor(rnd(0,2)))%5]),s,x+sd*i*0.7,y+h/2);y+=h;}}
function cactus(s,x){const g=new THREE.Group();cyl(.28,.32,2.2,'#4f9a58',g,0,1.1,0);for(const k of[-1,1]){cyl(.15,.15,.6,'#4f9a58',g,k*.45,1.1+k*.2,0,'x');cyl(.15,.15,.8,'#4f9a58',g,k*.68,1.5+k*.2,0);}cyl(.1,.1,.12,'#ff6fa5',g,0,2.26,0);put(g,s,x,-0.3);scene.add(g);}
for(let s=-5;s<120;s+=8){cactus(s,-rnd(3.8,9));if(s>52||s<4)cactus(s+4,rnd(4,10));}
for(let i=0;i<150;i++){const r=rnd(.12,.55);const m=mesh(new THREE.DodecahedronGeometry(r,0),['#b4583a','#c9774b','#8c4a3c'][i%3]);m.position.copy(at(rnd(-10,110),(rnd()<.5?-1:1)*rnd(2.4,6.4),r*.4-.3));m.rotation.set(rnd(0,3),rnd(0,3),0);}
for(let s=0;s<120;s+=11){const g=new THREE.Group();cyl(.09,.12,4,'#5f3b2a',g,0,2,0);box(1.3,.1,.1,'#5f3b2a',g,0,3.6,0);for(const k of[-.5,.5])cyl(.07,.07,.16,'#3fb6c9',g,k,3.75,0);put(g,s,-3.2,-0.3);scene.add(g);}
// text signs
function textTex(txt,bg,fg,w=512,h=192){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#2e1a16';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=110;do{g.font=`${f--}px Lilita`;}while(g.measureText(txt).width>w-50);g.fillText(txt,w/2,h/2+6);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
await new FontFace('Lilita','url(LilitaOne.ttf)').load().then(f=>document.fonts.add(f));
function sign(txt,bg,fg,w,h){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:textTex(txt,bg,fg,512,Math.round(512*h/w)),side:THREE.FrontSide}));}
function post(txt,bg,fg,s,x){const g=new THREE.Group();cyl(.08,.08,2,'#5f3b2a',g,0,1,0);const p=sign(txt,bg,fg,2.2,.8);p.position.set(0,2.2,.1);g.add(p);const q=p.clone();q.position.z=-.1;q.rotation.y=Math.PI;g.add(q);put(g,s,x,-.3);g.rotation.y+= x>0?-.45:.45;scene.add(g);}
post('CURVE AHEAD!','#ffd23f','#2e1a16',34,-3);post('WHEEL LAB','#2fa3a0','#fff',15,12.2);post('NO HANDS!','#e4463b','#fff',77,3.2);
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
for(let i=0;i<22;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const m=new THREE.Mesh(new THREE.SphereGeometry(rnd(2,4),12,8),new THREE.MeshBasicMaterial({color:'#fff6ee',fog:false}));m.position.set(j*3-4.5,rnd(-.5,.8),0);m.scale.y=.6;g.add(m);}g.position.set(rnd(-130,90),rnd(26,60),rnd(-220,40));scene.add(g);}
const conf=[];for(let i=0;i<220;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.16,.26),new THREE.MeshBasicMaterial({color:['#ffd23f','#e4463b','#2fa3a0','#fff','#b56be0'][i%5],side:THREE.DoubleSide}));m.userData=[rnd(-7,7),rnd(2,11),rnd(-7,7),rnd(1,3),rnd(0,6)];scene.add(m);conf.push(m);}
const c2=document.createElement('canvas');c2.width=4;c2.height=256;{const g=c2.getContext('2d'),l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#1d62c9');l.addColorStop(.55,'#6fc0f5');l.addColorStop(1,'#ffe0b8');g.fillStyle=l;g.fillRect(0,0,4,256);}
scene.background=new THREE.CanvasTexture(c2);scene.background.colorSpace=THREE.SRGBColorSpace;
// ---- characters (new cast) ----
function actor(o){const c=document.createElement('canvas');c.width=600;c.height=1000;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.35,2.25),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3,fog:false,side:THREE.DoubleSide}));m.geometry.translate(0,1.1,0);scene.add(m);
 return{m,draw(opts){const g=c.getContext('2d');g.clearRect(0,0,600,1000);g.save();g.translate(300,975);g.scale(1.15,1.15);rick(g,o,opts);g.restore();t.needsUpdate=true;}};}
const milo=actor({outfit:'overalls',top:'#f2b733',hat:'cap',hatCol:'#2f7fd6'});
const boss=actor({outfit:'suit',top:'#6b3c8f',tie:'#ffd23f',hat:'bowler',moustache:'#5a3b2a'});
const tess=actor({outfit:'tee',top:'#2fa3a0',pants:'#8a4f7d',hairStyle:'pigtails',hair:'#8a4a2a',glasses:'round'});
// ---- timeline ----
const CAP=[[0,4,"This train has no steering wheel"],[4,6.2,"So how does it turn?"],[6.2,8,"\"Magic!\" laughs the boss"],[8,10.2,"You see, the wheels are cones"],[10.2,12.2,"It drifts to the right"],[12.2,14.4,"That wheel rolls a bigger circle"],[14.4,17,"So it steers itself back left"],[17,19.8,"The lip is only for emergencies"],[19.8,22.4,"So on a curve"],[22.4,25,"the shape does the driving!"]];
const trainS=t=>6+2.7*t,demoS=t=>13+1.7*(t-8);
const demoX=t=>{const K=[[8,0],[10.2,0],[12.2,.2],[14.4,.2],[15.8,-.08],[17,.03],[17.8,.14],[25,.14]];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const u=Math.max(0,(t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i-1][1]+(K[i][1]-K[i-1][1])*u*u*(3-2*u);}return .2;};
// camera keys: [time, position, look]
const T=(t,ds,x,y,ls,lx,ly)=>[t,()=>at(trainS(t)+ds,x,y),()=>at(trainS(t)+ls,lx,ly)];
const D=(t,ds,x,y,ls,lx,ly)=>[t,()=>at(demoS(t)+ds,9+x,y),()=>at(demoS(t)+ls,9+lx,ly)];
const KEY=[T(0,14,4.5,1.6,1,0,2.2),T(1.8,9,2.6,2.8,2,0,2.6),T(4,8.6,-.6,3.1,2.8,0,2.5),T(5.4,7.2,1.6,2.9,2.8,.5,2.5),T(6.2,7,-1.4,2.8,2.8,-.5,2.5),T(7.8,7.6,-1.8,3,2.8,-.4,2.4),
 D(9,6,-2.2,2.9,-.3,-.3,.8),D(10.2,4.8,-.6,2.4,0,-.1,.8),D(12,2.8,.2,4.8,-.3,0,.3),D(13,4.8,2.6,1.9,-.3,-.1,.9),D(14.3,5.1,1.2,2.1,-.3,-.1,.9),D(15,0,3.2,5.2,0,0,.7),D(15.7,-5,-.8,3.4,2,-.3,.5),D(17,-3,2.4,2.3,.6,0,.7),D(18,3.2,-.4,1.3,0,.1,.7),D(19.6,3.6,-.8,1.6,0,0,.7),
 T(20.8,-13,7,7,6,-1,1),T(22.4,8,6,4,0,0,2),T(23.6,12,7,5,0,0,2),T(25,16,10,9,-1,0,2)];
const smooth=u=>u*u*u*(u*(u*6-15)+10);
function camera(t){let i=1;while(i<KEY.length-1&&t>KEY[i][0])i++;const a=KEY[i-1],b=KEY[i],u=smooth(Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))))*.82+.18*Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));
 const A=[a[1](),a[2]()],B=[b[1](),b[2]()];
 cam.position.copy(A[0].lerp(B[0],u));const l=A[1].lerp(B[1],u);cam.position.x+=Math.sin(t*3.1)*.04;cam.position.y+=Math.sin(t*4.3)*.03;cam.lookAt(l);cam.rotateZ(Math.sin(t*1.3)*.028);}
const face=a=>{a.m.rotation.y=Math.atan2(cam.position.x-a.m.position.x,cam.position.z-a.m.position.z);};
window.renderFrame=f=>{const t=f/24,s=trainS(t);camera(t);
 put(loco,s,0,0);put(car,s-6.2,0,0);for(const w of sets)w.spin.rotation.x=-s/.47;
 const blink=(f%61)<3,talk=(Math.floor(f/3)%2)?.8:.3;
 // riders on the front deck
 milo.m.position.copy(at(s+2.75,-.55,1.32));boss.m.position.copy(at(s+2.75,.65,1.32));milo.m.scale.setScalar(.82);boss.m.scale.setScalar(.82);
 const late=t>19.8;
 milo.draw({blink,expr:late?(t>22.4?'laugh':'grin'):t<1.5?'nervous':t<4?'shock':t<6.2?'think':'stern',L:late?'up':t<4?'hold':t<6.2?'chin':'hip',R:late?'wave':t<2?'hold':t<4?'up':'hang',look:Math.sin(t*2)*.8,talk:t>4&&t<6.2?talk:0,headTilt:Math.sin(t*3)*4});
 boss.draw({blink,expr:late?(t>22.4?'shock':'bored'):t<4?'smirk':t<6.2?'sly':'laugh',L:t>6.2&&t<8?'point':'hip',R:late?'up':t>6.2&&t<8?'mouth':'cross',talk:t>6.2&&t<8?talk:0,headTilt:t>6.2&&t<8?Math.sin(t*14)*7:Math.sin(t*2)*3,look:-.6});
 // demo
 const ds=demoS(t),dx=demoX(t);put(demo.g,ds,9+dx,.66);demo.spin.rotation.x=-ds/.47;
 // contact radius follows the sideways shift
 [-1,1].forEach((sd,i)=>{const r=.47+sd*dx*.5;rings[i].position.x=sd*.78-dx;rings[i].scale.setScalar(r+.012);rings[i].visible=t>10&&t<17;});
 tags.forEach((g,i)=>{const sd=i?1:-1;g.position.set(sd*.42,(i?1.62:1.18)+Math.sin(t*5+i)*.03,0);g.scale.setScalar(.8);g.visible=t>12.2&&t<17;g.lookAt(cam.position);});
 safety.position.set(.45,.78,0);safety.lookAt(cam.position);safety.visible=t>17.3&&t<19.8;
 arrow.visible=t>10.4&&t<17;arrow.position.set(0,.3,-1);arrow.scale.setScalar(.6);arrow.rotation.y=t<14.4?-.55:.55;
 tess.m.position.copy(at(ds-1.1,9-1.35,-.2));
 tess.draw({blink,expr:t<10.2?'grin':t<12.2?'nervous':t<14.4?'shock':t<17?'beam':t<18.4?'think':'wink',R:t<10.2?'point':t<12.2?'mouth':t<14.4?'point':t<17?'wave':'point',L:t>14.4&&t<17?'up':'hip',walk:(t*1.6)%1,talk:t<10.2?talk:0,look:.8,headTilt:Math.sin(t*2.6)*5});
 [milo,boss,tess].forEach(face);
 smoke.forEach((m,i)=>{const age=(t*1.1+i/14*1.6)%1.6;const born=t-age/1.1;m.position.copy(at(trainS(born)+1.3,Math.sin(i*3)*age*.5,3.9+age*2));m.scale.setScalar(.5+age*1.3);m.material.opacity=Math.max(0,1-age/1.6);});
 birds.forEach((g,i)=>{const c=at(s+8,0,0);g.position.set(c.x+Math.sin(t*.5+i*2)*10-3,9+i*.8+Math.sin(t*2+i),c.z-14-i*3);g.children.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(t*9+i)*.6);});
 const cc=at(trainS(t),0,0);conf.forEach(m=>{const[x,y,z,v,p]=m.userData;const a=t-22.6;m.visible=a>0;m.position.set(cc.x+x+Math.sin(a*3+p)*.4,y+3-v*a,cc.z+z);m.rotation.set(a*4+p,a*3,p);});
 R3.render(scene,cam);
 o2.drawImage(R3.domElement,0,0);
 // captions: two words at a time
 const c=CAP.find(c=>t>=c[0]&&t<c[1])||CAP[CAP.length-1],words=c[2].split(' '),chunks=[];for(let i=0;i<words.length;i+=2)chunks.push(words.slice(i,i+2).join(' '));
 const u=(t-c[0])/(c[1]-c[0])*.999*chunks.length,k=Math.floor(u),pop=Math.min(1,.86+(u-k)*1.2);
 o2.save();o2.translate(W/2,875);o2.scale(pop,pop);let fs=78;do{o2.font=`${fs--}px Lilita`;}while(o2.measureText(chunks[k]).width>W-70);o2.textAlign='center';o2.lineJoin='round';o2.lineWidth=16;o2.strokeStyle='#140c0a';o2.strokeText(chunks[k],0,0);o2.fillStyle='#fff';o2.fillText(chunks[k],0,0);o2.restore();};
window.ready=true;
