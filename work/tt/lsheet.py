import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1860,'height':900});pg.goto('http://localhost:8099/demo/');pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(1500);pg.add_script_tag(path='/home/claude/ionaura/labsteps.js')
    L=pg.evaluate("()=>PRACTICALS.flatMap(p=>p.method.map((m,i)=>[p.id,i,String(m).replace(/<[^>]+>/g,''),LABSTEPS.svg(p.id,i,.99)]))")
    N=64
    if len(sys.argv)>1:L=[x for x in L if f'{x[0]} {x[1]}' in sys.argv[1:]]
    for k in range(0,len(L),N):
        h='<style>body{margin:0;font:11px/1.2 Arial;background:#fff}.g{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}svg{width:100%;display:block}</style><div class=g>'+''.join(f'<div><b>{a} {i+1}</b> {m[:110]}{s}</div>' for a,i,m,s in L[k:k+N])+'</div>'
        pg.evaluate("h=>{document.documentElement.innerHTML='<body></body>';document.body.innerHTML=h}",h);pg.locator('.g').screenshot(path=f'/tmp/ls_{k//N}.png')
