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
    pg.goto('http://localhost:8099/_f.html');
    print(pg.evaluate("""async id=>{try{await IonFilm.mount(document.getElementById('z'),id,{shot:1});return 'ok'}catch(e){return e.stack.split('\\n').slice(0,6).map(l=>l.slice(0,160)).join('\\n')}}""",id))
