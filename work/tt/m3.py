# m3.py WxH : a picture of every 3D lab model and a list of labels that touch, are cut or are small
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
W,H=map(int,sys.argv[1].split('x'));only=sys.argv[2].split(',') if len(sys.argv)>2 else None
open('/home/claude/ionaura/_m.html','w').write('<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href=style.css><link rel=stylesheet href=m3d.css><style>body{margin:0;background:#fff}</style></head><body><div id=z></div><script src="m3d.js"></script></body></html>')
JS='''async id=>{const d=document.getElementById('z');d.innerHTML='';const a=await Ion3D.mount(d,id,{});if(!a)return d.innerText;window.A=a;a.stopLoop();for(let i=0;i<90;i++)a.api.tick&&(a.st.t+=1/30,a.api.tick(a.st.t,1/30));a.render();a.render();const T=await Ion3D.engine(),s=document.querySelector('.v3s'),w=s.clientWidth,h=s.clientHeight,R0=s.getBoundingClientRect(),Q=[];
s.querySelectorAll('.v3n>*').forEach(e=>{const r=e.getBoundingClientRect();Q.push([r.left-R0.left,r.top-R0.top,r.right-R0.left,r.bottom-R0.top,e.textContent,'l']);});s.querySelectorAll('.v3b>*,.v3b').forEach(e=>{const r=e.getBoundingClientRect();if(e.tagName==='BUTTON')Q.push([r.left-R0.left,r.top-R0.top,r.right-R0.left,r.bottom-R0.top,'btn','b']);});
const V=new T.Vector3(),Z=new T.Vector3();a.cam.updateMatrixWorld();a.S.traverseVisible(m=>{if(!m.isSprite||!m.userData.tx||m.material.opacity<.2)return;m.getWorldPosition(V);m.getWorldScale(Z);const dd=-V.clone().applyMatrix4(a.cam.matrixWorldInverse).z,f=h/2*a.cam.projectionMatrix.elements[5];V.project(a.cam);const X=(V.x+1)/2*w,Y=(1-V.y)/2*h,p=Z.x*f/dd/2,q=Z.y*f/dd/2;Q.push([X-p,Y-q,X+p,Y+q,m.userData.tx,'t']);});
const o=[];Q.forEach((A,i)=>{const ah=A[3]-A[1];if(A[5]!=='b'){if(A[0]<-3||A[2]>w+3||A[1]<-3||A[3]>h+3)o.push('CUT '+A[4]);if(A[5]==='t'&&ah/1.4<11)o.push('SMALL '+A[4]+' '+(ah/1.4).toFixed(0));}for(let j=i+1;j<Q.length;j++){const B=Q[j];if(A[5]==='b'&&B[5]==='b')continue;const x=Math.min(A[2],B[2])-Math.max(A[0],B[0]),y=Math.min(A[3],B[3])-Math.max(A[1],B[1]);if(x>2&&y>2){const r=x*y/Math.min((A[2]-A[0])*ah,(B[2]-B[0])*(B[3]-B[1]));if(r>.08)o.push('TOUCH '+A[5]+':'+A[4]+' | '+B[5]+':'+B[4]+' '+(r*100|0)+'%');}}});return [w,h,o];}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':W,'height':H});pg.on('pageerror',lambda e:print('ERR',str(e)[:150]))
    pg.goto('http://localhost:8099/_m.html');ids=pg.evaluate('Ion3D.LIST.map(x=>x.id)');I=[]
    for i in ids:
        if only and i not in only: continue
        r=pg.evaluate(JS,i);print(i,r[:2] if isinstance(r,list) else r,len(r[2]) if isinstance(r,list) else '',' ; '.join(r[2][:12]) if isinstance(r,list) else '');pg.locator('.v3s').screenshot(path='/tmp/_s.png',timeout=100000);I.append((i,Image.open('/tmp/_s.png').convert('RGB')))
    c=3 if W>700 else 6;tw=1860//c;k=0
    from PIL import ImageDraw
    th=max(int(x.height*tw/x.width) for _,x in I);per=c*(4 if W>700 else 3)
    for s in range(0,len(I),per):
        P=I[s:s+per];o=Image.new('RGB',(1860,th*((len(P)+c-1)//c)))
        for j,(n,x) in enumerate(P):
            o.paste(x.resize((tw,int(x.height*tw/x.width)),Image.LANCZOS),(j%c*tw,j//c*th));ImageDraw.Draw(o).text((j%c*tw+4,j//c*th+4),n,fill='#f0f')
        o.save(f'/tmp/m3_{k}.png');k+=1
    print(k,len(I))
import os;os.remove('/home/claude/ionaura/_m.html')
