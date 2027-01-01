# film.py id "k:p,k:p" [WxH] -> /tmp/film.png  (one picture for each shot k at the part p of the shot)
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
id=sys.argv[1];Q=sys.argv[2] if len(sys.argv)>2 else 'all';W,H=map(int,(sys.argv[3] if len(sys.argv)>3 else '960x540').split('x'))
html='<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href=film.css><style>body{margin:0;background:#000}.fmb{display:none!important}.fmo{display:none!important}.fmn{transition:none!important}.fms{height:%dpx!important;max-height:none!important;aspect-ratio:auto!important}</style></head><body><div id=z></div><script src="m3d.js"></script><script src="films/_x.js"></script><script src="film.js"></script></body></html>'%H
import os
if os.environ.get('THUMB'):html=html.replace('</style>','.fmc,.fmwh,.fwd,.fml{display:none!important}</style>')
open('/home/claude/ionaura/_f.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':W,'height':H+90});er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:er.append(m.text) if m.type in('error','warning') and 'GPU stall' not in m.text and '404' not in m.text else None)
    pg.goto('http://localhost:8099/_f.html');n=pg.evaluate("async id=>{const t=performance.now();window.f=await IonFilm.mount(document.getElementById('z'),id,{shot:1});return f?[f.N,Math.round(performance.now()-t),f.at,f.END]:document.getElementById('z').innerText}",id);print(n,er[:5]);
    if isinstance(n,str):sys.exit()
    L=[(k,.75) for k in range(n[0])] if Q=='all' else [(int(a.split(':')[0]),float(a.split(':')[1])) for a in Q.split(',')];I=[]
    for k,q in L:
        ms=pg.evaluate("([k,q])=>{const a=f.at[k],b=k<f.N-1?f.at[k+1]:f.END,t=a+(b-a)*q;f.step(Math.max(a,t-.3));const t0=performance.now();f.step(t);return performance.now()-t0}",[k,q]);pg.wait_for_timeout(700);print(k,pg.evaluate("(k)=>{let n=0,sh=0;const W=f.W[f.S[k].w];(W.Sc||W.sc||W.scene||Object.values(W).find(v=>v&&v.isScene)).traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry,c=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);n+=c;if(o.castShadow)sh+=c;});return [Math.round(n/1000),Math.round(sh/1000)]}",k));pg.locator('.fms').screenshot(path='/tmp/_s.png',timeout=200000);I.append(Image.open('/tmp/_s.png').convert('RGB'))
    c=min(len(I),3 if len(I)>4 else 2);s=.62 if len(I)>4 else 1;w,h=int(W*s),int(H*s);o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
    for i,m in enumerate(I):o.paste(m.resize((w,h),Image.LANCZOS),(i%c*w,i//c*h))
    o.save('/tmp/film.png');print(er[:5])
