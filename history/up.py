s=open('web/main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b,n)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b); s=s[:i]+new+s[j:]
r("const W=720,H=1280","const W=1080,H=1920")
r("R3.setSize(W,H);","R3.setSize(W,H);R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;")
r("Fog('#f3c9a0',60,190)","Fog('#f0b58a',45,170)")
r("sun.position.set(8,14,6);scene.add(sun);","sun.position.set(8,14,6);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:80});sun.shadow.bias=-0.0008;sun.shadow.normalBias=.03;scene.add(sun.target);")
# painted textures
r("// ---- track path","""function paint(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;}
let q=11;const R=(a,b)=>a+(b-a)*((q=(q*48271)%2147483647)/2147483647);
const wood=paint(512,128,g=>{g.fillStyle='#96603f';g.fillRect(0,0,512,128);for(let i=0;i<90;i++){g.strokeStyle=R(0,1)<.5?'#6e412a':'#b98157';g.lineWidth=R(1,5);const y=R(0,128);g.beginPath();g.moveTo(R(0,200),y);g.bezierCurveTo(180,y+R(-9,9),330,y+R(-9,9),R(300,512),y);g.stroke();}for(const x of[60,120,392,452]){g.fillStyle='#35241d';g.beginPath();g.arc(x,64,11,0,7);g.fill();}});
const sand=paint(512,512,g=>{g.fillStyle='#d9844a';g.fillRect(0,0,512,512);for(let i=0;i<5000;i++){g.fillStyle=['#c56f3c','#eca467','#b8633a','#f2b57a'][i%4];g.beginPath();g.ellipse(R(0,512),R(0,512),R(1,4),R(1,3),0,0,7);g.fill();}},80,80);
const streak=paint(512,512,g=>{g.fillStyle='#fff';g.fillRect(0,0,512,512);for(let i=0;i<500;i++){g.fillStyle=`rgba(${R(0,1)<.6?'90,20,20':'255,225,170'},${R(.08,.4)})`;g.fillRect(R(-100,512),R(0,512),R(60,320),R(1,8));}for(let i=0;i<60;i++){g.fillStyle='rgba(60,10,20,.22)';g.fillRect(R(0,512),R(0,440),R(2,6),R(20,90));}});
const tmat=(map,c='#ffffff')=>new THREE.MeshToonMaterial({color:c,map,gradientMap:gm});
// ---- track path""")
r("const gr=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat('#dc8a4c'))","const gr=new THREE.Mesh(new THREE.PlaneGeometry(600,600),tmat(sand))")
r("put(box(2.7,0.14,0.36,'#6d4330'),s,off,-0.12);","const tie=box(2.7,0.14,0.42,'#6d4330',scene);tie.material=WOOD;put(tie,s,off,-0.12);")
r("function track(","const WOOD=tmat(wood);\nfunction track(")
r("(s1-s0)*34","(s1-s0)*75")
r("DodecahedronGeometry(0.09,0)","DodecahedronGeometry(0.075,0)")
# canyon walls
cut("// canyon walls with strata","function cactus","""// canyon walls with strata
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
""")
# clouds
cut("for(let i=0;i<22;i++){const g=new THREE.Group();for(let j","const conf=[]","""const puff=paint(512,256,g=>{for(let i=0;i<70;i++){const x=R(90,420),y=170-R(0,100)*Math.sin((x-60)/400*Math.PI),r=R(22,58),gr=g.createRadialGradient(x,y,r*.3,x,y,r);gr.addColorStop(0,'rgba(255,246,236,.85)');gr.addColorStop(1,'rgba(255,230,220,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}});
for(let i=0;i<26;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,fog:false}));m.scale.set(R(30,60),R(14,24),1);m.position.set(R(-160,110),R(24,75),R(-230,30));scene.add(m);}
""")
# characters: bigger, crisper, thicker line, ground shadow
r("c.width=600;c.height=1000;","c.width=900;c.height=1500;")
r("PlaneGeometry(1.35,2.25)","PlaneGeometry(1.5,2.5)")
r("g.clearRect(0,0,600,1000);g.save();g.translate(300,975);g.scale(1.15,1.15);rick(g,o,opts);","g.clearRect(0,0,900,1500);g.save();g.translate(450,1462);g.scale(1.8,1.8);rick(g,o,{weight:1.35,...opts});")
r("scene.add(m);\n return{m,","scene.add(m);const sh=new THREE.Mesh(new THREE.CircleGeometry(.42,24),new THREE.MeshBasicMaterial({color:'#2a1018',transparent:true,opacity:.35,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.015;m.add(sh);\n return{m,")
cut(" // riders on the front deck"," const late=t>19.8;"," // on the track ahead of the train, then trackside for the finale\n const fin=t>19.8;\n milo.m.position.copy(fin?at(74.5,2.3,-.25):at(s+7,.55,.14));boss.m.position.copy(fin?at(74,3.7,-.25):at(s+6.5,-.65,.14));milo.m.scale.setScalar(1);boss.m.scale.setScalar(1);\n")
r("milo.draw({blink,","milo.draw({walk:fin?null:(t*1.9)%1,squash:fin&&t>22.4?Math.sin(t*12)*.04:0,blink,")
r("boss.draw({blink,","boss.draw({walk:fin?null:(t*1.9+.5)%1,blink,")
r("tess.m.position.copy","tess.m.scale.setScalar(1.05);tess.m.position.copy")
# camera for the new blocking
cut("const KEY=[","D(9,","const KEY=[T(0,13.5,2.2,1.2,6,0,1.5),T(1.8,11.8,.4,2,6.5,0,1.5),T(4,10.6,1.6,1.9,7,.3,1.55),T(5.4,10,.2,1.7,6.8,.3,1.6),T(6.2,10.2,-1.8,1.8,6.5,-.3,1.55),T(7.8,10.8,-1.2,2.2,6.5,-.3,1.5),\n")
i=s.index(" T(20.8,");j=s.index("];\nconst smooth")
s=s[:i]+" [20.8,()=>at(79,5,3),()=>at(68,.5,1.6)],[22.4,()=>at(80,3.6,2),()=>at(72,1.8,1.5)],[23.6,()=>at(80.5,2.6,1.9),()=>at(73,2.4,1.5)],[25,()=>at(83,4.5,4.2),()=>at(71,.5,1.6)]"+s[j:]
r("R3.render(scene,cam);\n o2.drawImage(R3.domElement,0,0);","""sun.target.position.copy(cam.position).add(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(8));sun.position.copy(sun.target.position).add(new THREE.Vector3(9,15,7));
 R3.render(scene,cam);
 // grade and soft glow
 o2.filter='saturate(1.18) contrast(1.06)';o2.drawImage(R3.domElement,0,0);
 gg.filter='blur(6px) brightness(.9) contrast(1.5)';gg.drawImage(R3.domElement,0,0,W/4,H/4);o2.filter='none';o2.globalCompositeOperation='screen';o2.globalAlpha=.22;o2.drawImage(glow,0,0,W,H);o2.globalAlpha=1;o2.globalCompositeOperation='source-over';""")
r("window.renderFrame=f=>{const t=f/24,","scene.traverse(o=>{if(o.isMesh&&o.material.isMeshToonMaterial){o.receiveShadow=true;o.castShadow=o!==gr&&!o.material.transparent&&!o.material.vertexColors;}});\nconst glow=document.createElement('canvas');glow.width=W/4;glow.height=H/4;const gg=glow.getContext('2d');\nwindow.renderFrame=f=>{const t=f/30,")
r("(f%61)<3","(f%76)<4")
r("Math.floor(f/3)%2","Math.floor(f/4)%2")
r("o2.translate(W/2,875);","o2.translate(W/2,1310);")
r("let fs=78","let fs=116");r("W-70","W-100");r("o2.lineWidth=16","o2.lineWidth=24")
open('web/main.js','w').write(s)
