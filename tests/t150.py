# every sentence of every film is drawn once: finds errors in scenes, labels and arrows. t150.py [ids]
import sys,json
from playwright.sync_api import sync_playwright
ids=sys.argv[1:] or list(json.load(open('/tmp/fl.json')))
html='<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href=film.css></head><body style="width:480px"><div id=z></div><script src="m3d.js"></script><script src="film.js"></script></body></html>'
open('/home/claude/ionaura/_f.html','w').write(html)
with sync_playwright() as p:
    for id in ids:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':300,'height':260});er=[];pg.on('pageerror',lambda e:er.append(str(e)))
        pg.goto('http://localhost:8099/_f.html')
        try:r=pg.evaluate("""async id=>{const f=await IonFilm.mount(document.getElementById('z'),id,{shot:1});if(!f)return 'not loaded';const bad=[];let n=0;f.S.forEach((s,k)=>(f.TT.s[k]||[0]).forEach((x,j)=>{const e=(f.TT.s[k][j+1]??(k<f.N-1?f.at[k+1]:f.END-1));n++;for(const u of[.05,.9])try{f.step(x+(e-x)*u)}catch(e){bad.push(k+'.'+j+' '+e.message)}}));return [n,bad]}""",id)
        except Exception as e:r=str(e)[:200]
        print(id,r,er[:3],flush=True);b.close()
