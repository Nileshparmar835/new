s=open('web/main.js').read()
code='''// keyed acting: [time, left arm, right arm, face, hop]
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
window.renderFrame'''
s=s.replace('window.renderFrame',code,1)
i=s.index(' milo.draw(');j=s.index(' // demo',i)
s=s[:i]+''' act('milo',milo,t,{walk:fin?null:(t*1.9)%1,blink,look:Math.sin(t*2)*.8,talk:t>4&&t<6.2?talk:0,headTilt:Math.sin(t*3)*5});
 act('boss',boss,t,{walk:fin?null:(t*1.9+.5)%1,blink,look:-.6,talk:t>6.2&&t<8?talk:0,headTilt:t>6.2&&t<8?Math.sin(t*14)*8:Math.sin(t*2)*4});
'''+s[j:]
i=s.index(' tess.draw(');j=s.index(' [milo,boss,tess].forEach(face);',i)
s=s[:i]+" act('tess',tess,t,{walk:(t*1.6)%1,blink,talk:t<10.2?talk:0,look:.8,headTilt:Math.sin(t*2.6)*6});\n"+s[j:]
open('web/main.js','w').write(s)
