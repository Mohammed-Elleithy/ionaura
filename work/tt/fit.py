# lay.py id [WxH]: finds labels that touch, are cut off or are too small, in every sentence of a film
import sys,json
from playwright.sync_api import sync_playwright
id=sys.argv[1];W,H=map(int,(sys.argv[2] if len(sys.argv)>2 else '1700x630').split('x'))
html='<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href=film.css><style>body{margin:0;background:#000}.fmb{display:none!important}*{transition:none!important}.fms{height:%dpx!important;max-height:none!important;aspect-ratio:auto!important}</style></head><body><div id=z></div><script src="m3d.js"></script><script src="films/times.js"></script><script src="film.js"></script></body></html>'%H
fn=f'_l{id}.html';open('/home/claude/ionaura/'+fn,'w').write(html)
JS='''async ([w,h])=>{const f=window.f,T=await Ion3D.engine(),out=[];const V=new T.Vector3(),B=new T.Box3();
for(let k=0;k<f.N;k++){const S=f.S[k];if(!S.cj)continue;const s=f.TT.s[k]||[],e=k<f.N-1?f.at[k+1]:f.END;f.step(f.at[k]+.05);
 for(let j=0;j<s.length;j++){const a=s[j],b=(j+1<s.length?s[j+1]:e);if(b-a<.8)continue;const C=S.cj[j+1]||S.cj[S.cj.length-1],u=[1e9,1e9,-1e9,-1e9],ad=q=>{u[0]=Math.min(u[0],q[0]);u[1]=Math.min(u[1],q[1]);u[2]=Math.max(u[2],q[2]);u[3]=Math.max(u[3],q[3]);};let big=0,n=0,cut=0,off=0,mi=1e9,t=a,ql=0;const nn=Math.max(2,Math.ceil((b-a)/1.3)),W=f.W[S.w].S;
 for(let c=1;c<=nn;c++){t=Math.min(b-.35,a+(b-a)*c/nn);for(let i=5;i>=0;i--)f.step(Math.max(f.at[k]+.05,t-i*.1));
 f.cam.position.set(C[0],C[1],C[2]);f.cam.lookAt(C[3],C[4],C[5]);f.cam.updateMatrixWorld(true);f.cam.matrixWorldInverse.copy(f.cam.matrixWorld).invert();
 const Q=f.boxes().filter(q=>q[5]==='t'||q[5]==='l'&&c===nn);ql+=Q.length;if(Q.some(q=>q[0]<-3||q[2]>w+3||q[1]<-3))off=1;Q.forEach(q=>{ad(q);if(q[5]==='t')mi=Math.min(mi,(q[3]-q[1])/1.4);});
 W.updateMatrixWorld(true);W.traverseVisible(m=>{if(!m.isMesh||!m.geometry)return;const mt=Array.isArray(m.material)?m.material[0]:m.material;if(!mt||mt.opacity<.1&&mt.transparent)return;if(m.isInstancedMesh){m.computeBoundingBox();B.copy(m.boundingBox);}else{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();B.copy(m.geometry.boundingBox);}if(B.isEmpty())return;B.applyMatrix4(m.matrixWorld);const r=[1e9,1e9,-1e9,-1e9];let bh=0;for(let i=0;i<8;i++){V.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).project(f.cam);if(V.z>1)bh=1;const X=(V.x*.5+.5)*w,Y=(-V.y*.5+.5)*h;r[0]=Math.min(r[0],X);r[2]=Math.max(r[2],X);r[1]=Math.min(r[1],Y);r[3]=Math.max(r[3],Y);}if(!isFinite(r[0])||bh||r[2]-r[0]>h*1.05||r[3]-r[1]>h*1.1){big++;return;}if(r[2]<0||r[0]>w||r[3]<0||r[1]>h)return;if(r[0]<-5||r[2]>w+5||r[1]<-5||r[3]>h+5)cut++;n++;ad(r);});}
 if(!n&&!ql)continue;const bd=[...document.querySelectorAll('.fbo.in')].length,L=w*.03,Rr=bd?w*.6:w*.97,Tp=h*.07,Bt=h*.8,z=Math.min((Rr-L)/(u[2]-u[0]),(Bt-Tp)/(u[3]-u[1]));
 const d=Math.hypot(C[0]-C[3],C[1]-C[4],C[2]-C[5]),F=h/2*f.cam.projectionMatrix.elements[5];V.set(C[3],C[4],C[5]).project(f.cam);const tx=(V.x*.5+.5)*w,ty=(-V.y*.5+.5)*h,Z=Math.min(1.7,z*.97),cx=(u[0]+u[2])/2,cy=(u[1]+u[3])/2;const px=(L+Rr)/2-(tx+(cx-tx)*Z),py=(Tp+Bt)/2-(ty+(cy-ty)*Z),R=new T.Vector3(),U=new T.Vector3(),Bk=new T.Vector3();f.cam.matrixWorld.extractBasis(R,U,Bk);const sx=-px*d/Z/F,sy=py*d/Z/F,tg=[C[3]+R.x*sx+U.x*sy,C[4]+R.y*sx+U.y*sy,C[5]+R.z*sx+U.z*sy],cj=[tg[0]+(C[0]-C[3])/Z,tg[1]+(C[1]-C[4])/Z,tg[2]+(C[2]-C[5])/Z,...tg].map(v=>+v.toFixed(2));
 out.push({k,j,w:S.w,id:S.id||'',z:+z.toFixed(2),off,cut,n,bd,mi:mi<1e9?+mi.toFixed(0):0,t:+t.toFixed(2),cj});
 }}return out;}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':W,'height':H+90});pg.set_default_timeout(560000);pg.on('pageerror',lambda e:print('ERR',str(e)[:200]));pg.on('requestfailed',lambda e:print('RF',e.url))
    pg.goto('http://localhost:8099/'+fn);n=pg.evaluate("async id=>{window.f=await IonFilm.mount(document.getElementById('z'),id,{shot:1,nr:1});return f?f.N:document.getElementById('z').innerText}",id)
    r=pg.evaluate(JS,[W,H]) if not isinstance(n,str) else [n]
    json.dump(r,open(f'/tmp/fit_{id}.json','w'));print(id,n,len(r),[(x['k'],x['j'],x['z'],x['mi'],x['bd']) for x in r if x['z']>1.25 and not x['off'] and not x['cut']] if not isinstance(r[0],str) else r)
import os;os.remove('/home/claude/ionaura/'+fn)
