# lay.py id [WxH]: finds labels that touch, are cut off or are too small, in every sentence of a film
import sys,json
from playwright.sync_api import sync_playwright
id=sys.argv[1];W,H=map(int,(sys.argv[2] if len(sys.argv)>2 else '1700x630').split('x'))
html='<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href=film.css><style>body{margin:0;background:#000}.fmb{display:none!important}*{transition:none!important}.fms{height:%dpx!important;max-height:none!important;aspect-ratio:auto!important}</style></head><body><div id=z></div><script src="m3d.js"></script><script src="films/times.js"></script><script src="film.js"></script></body></html>'%H
fn=f'_l{id}.html';open('/home/claude/ionaura/'+fn,'w').write(html)
JS='''async ([w,h])=>{const f=window.f,st=document.querySelector('.fms'),R0=st.getBoundingClientRect(),out={};const add=(k,j,m)=>{const q=k+' '+m;if(!out[q])out[q]=j;};
for(let k=0;k<f.N;k++){const s=f.TT.s[k]||[],e=k<f.N-1?f.at[k+1]:f.END;f.step(f.at[k]+.05);
 for(let j=0;j<s.length;j++){const a=s[j],b=(j+1<s.length?s[j+1]:e);for(const q of [.6,.93]){const t=a+(b-a)*q;for(let i=9;i>=0;i--)f.step(Math.max(f.at[k]+.05,t-i*.1));
 const Q=f.boxes(),D=(sel,z)=>document.querySelectorAll(sel).forEach(x=>{const r=x.getBoundingClientRect();if(r.width&&getComputedStyle(x).opacity>.3)Q.push([r.left-R0.left,r.top-R0.top,r.right-R0.left,r.bottom-R0.top,x.textContent.slice(0,22),z]);});D('.fwd div.in','card');D('.fbo.in','board');D('.fmc.in','sub');
 for(let x=0;x<Q.length;x++){const A=Q[x],aw=A[2]-A[0],ah=A[3]-A[1];if(A[5]==='l'||A[5]==='t'){const cx=(A[0]+A[2])/2;if((A[0]<-4||A[2]>w+4)&&cx>aw*.0&&cx<w&&A[5]==='l'||A[1]<-4&&A[3]>ah*.3&&cx>0&&cx<w)add(k,j,'CUT '+A[4]);if(A[5]==='t'&&ah/1.4<14&&cx>0&&cx<w)add(k,j,'SMALL '+A[4]+' '+(ah/1.4).toFixed(0));}
  for(let y=x+1;y<Q.length;y++){const B=Q[y];if(A[5]==='h'||B[5]==='h')continue;const ix=Math.min(A[2],B[2])-Math.max(A[0],B[0]),iy=Math.min(A[3],B[3])-Math.max(A[1],B[1]);if(ix>3&&iy>3){const r=ix*iy/Math.min(aw*ah,(B[2]-B[0])*(B[3]-B[1]));if(r>.06)add(k,j,'TOUCH '+A[5]+':'+A[4]+' | '+B[5]+':'+B[4]+' '+(r*100|0)+'%');}}}
 }}}return Object.entries(out).map(([a,b])=>a.replace(' ','.'+b+' '));}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':W,'height':H+90});pg.set_default_timeout(560000);pg.on('pageerror',lambda e:print('ERR',str(e)[:200]));pg.on('requestfailed',lambda e:print('RF',e.url))
    pg.goto('http://localhost:8099/'+fn);n=pg.evaluate("async id=>{window.f=await IonFilm.mount(document.getElementById('z'),id,{shot:1,nr:1});return f?f.N:document.getElementById('z').innerText}",id)
    r=pg.evaluate(JS,[W,H]) if not isinstance(n,str) else [n]
    open(f'/tmp/lay_{id}.txt','w').write('\n'.join(r));print(id,n,len(r),'touch',sum('TOUCH' in x for x in r),'cut',sum('CUT' in x for x in r),'small',sum('SMALL' in x for x in r))
import os;os.remove('/home/claude/ionaura/'+fn)
