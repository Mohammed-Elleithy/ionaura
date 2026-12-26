# P8 top-up (27 Dec 2026): counts, decay simulator, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/p8t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='p8'),q=c.questions,ids=q.map(x=>x.id);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.p8.length,wk:WORKED.p8.length,bad:q.filter(x=>x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max||x.ty==='sort'&&x.items.some(i=>!x.bins[i[1]])).map(x=>x.id)}}");print(c)
    assert c['n']>=58 and c['mcq']>=24 and c['dup']==0 and c['fl']>=20 and c['wk']>=5 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t154';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='p8').special.DECAY;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(300);assert pg.inner_text('#dkZ')=='92' and pg.inner_text('#dkAn')=='238'
    pg.click('#dkA');pg.wait_for_timeout(500);pg.locator('#t154').screenshot(path=SH+'alpha.png');pg.wait_for_timeout(1200)
    assert pg.inner_text('#dkZ')=='90' and pg.inner_text('#dkAn')=='234','alpha'
    pg.click('#dkB');pg.wait_for_timeout(1700);pg.click('#dkB');pg.wait_for_timeout(1700)
    z,a,m=pg.inner_text('#dkZ'),pg.inner_text('#dkAn'),pg.inner_text('#dkM');print(z,a,m);assert z=='92' and a=='234' and 'isotope' in m
    pg.click('#dkG');pg.wait_for_timeout(400);pg.locator('#t154').screenshot(path=SH+'gamma.png');pg.wait_for_timeout(1400);assert pg.inner_text('#dkZ')=='92' and pg.inner_text('#dkAn')=='234'
    pg.click('#dkR');pg.wait_for_timeout(300);assert pg.inner_text('#dkAn')=='238'
    pg.set_viewport_size({'width':1300,'height':1000});pg.evaluate("()=>{const A=[...new Set(CHAPTERS.find(c=>c.id==='p8').questions.filter(q=>/^n/.test(q.id)).map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(2,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}");pg.screenshot(path=SH+'art.png')
    print('errs',errs);assert not errs;print('T154 ok')
