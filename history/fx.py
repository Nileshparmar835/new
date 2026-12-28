s=open('web/main.js').read()
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)
r("window.renderFrame=f=>{","""// depth of field pass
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
window.renderFrame=f=>{""")
r(" R3.render(scene,cam);\n"," const fw=cam.getWorldDirection(new THREE.Vector3()),mid=cam.position.clone().addScaledVector(fw,6);\n dust.forEach(m=>{const[x,y,z,p]=m.userData;m.position.set(mid.x+((x+t*.7+18)%12)-6,y+Math.sin(t*1.4+p)*.2,mid.z+z);});\n let hit=0;for(const h of HITS){const a=t-h;if(a>=0&&a<.35)hit=Math.max(hit,1-a/.35);}\n cam.fov=52-hit*4;cam.updateProjectionMatrix();cam.position.y+=Math.sin(t*55)*.05*hit;\n const near=[milo,boss,tess,demo].map(o=>(o.m||o.g).position.distanceTo(cam.position)).filter(d=>d<14);\n dof.uniforms.focus.value=near.length?Math.max(2.5,Math.min(...near)):12;\n R3.setRenderTarget(rt);R3.render(scene,cam);R3.setRenderTarget(null);R3.render(quad,qc_);\n")
r("o2.globalCompositeOperation='source-over';","o2.globalCompositeOperation='source-over';\n const vg=o2.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(40,8,30,.38)');o2.fillStyle=vg;o2.fillRect(0,0,W,H);")
open('web/main.js','w').write(s)
