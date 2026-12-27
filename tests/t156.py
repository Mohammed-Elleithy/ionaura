# C1 top-up (27 Dec 2026): counts, gas in a cylinder simulator, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c1t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c1'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c1.length,wk:WORKED.c1.length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max||x.ty==='sort'&&x.items.some(i=>!x.bins[i[1]])||x.ty==='quick'&&x.items.some(i=>!x.choices[i[1]])||x.ty==='label'&&x.keys&&x.keys.length!==x.ans.length||x.ty==='match'&&!(x.pairs&&x.pairs.length)).map(x=>x.id)}}");print(c)
    assert 58<=c['n']<=60 and c['mcq']>=22 and c['dup']==0 and c['fl']>=16 and c['wk']>=3 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t156';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c1').special.GASLAW;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(1500);assert pg.inner_text('#glp')=='100'
    h0=int(pg.inner_text('#glh'));print('hits at 100 cm3',h0)
    pg.evaluate("()=>{const v=document.getElementById('glV');v.value=50;v.dispatchEvent(new Event('input'))}");pg.wait_for_timeout(3500)
    p1=int(pg.inner_text('#glp'));h1=int(pg.inner_text('#glh'));print('50 cm3',p1,h1);assert 190<=p1<=210 and h1>=h0
    pg.locator('#t156').screenshot(path=SH+'half.png')
    pg.evaluate("()=>{const v=document.getElementById('glV');v.value=100;v.dispatchEvent(new Event('input'));const t=document.getElementById('glT');t.value=150;t.dispatchEvent(new Event('input'))}");pg.wait_for_timeout(3000)
    p2=int(pg.inner_text('#glp'));print('hot fixed',p2);assert p2>=140
    pg.check('#glF');pg.wait_for_timeout(3500);v=int(pg.inner_text('#glv'));print('free hot vol',v);assert pg.inner_text('#glp')=='100' and v>80 and 'Free piston' in pg.inner_text('#glM')
    pg.locator('#t156').screenshot(path=SH+'free.png')
    pg.evaluate("()=>{const t=document.getElementById('glT');t.value=-50;t.dispatchEvent(new Event('input'))}");pg.wait_for_timeout(3500);v2=int(pg.inner_text('#glv'));print('free cold vol',v2);assert v2<v
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c1').questions;return ['v1','v4','v6','v14','v17'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t156').innerHTML='<div style=\"background:#fff;padding:6px\">'+a+'</div>'}",a);pg.locator('#t156').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
