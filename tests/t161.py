# P7 top-up (27 Dec 2026): counts, rod on rails simulator, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/p7t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='p7'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.p7.length,wk:WORKED.p7.length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max||x.ty==='sort'&&x.items.some(i=>!x.bins[i[1]])||x.ty==='quick'&&x.items.some(i=>!x.choices[i[1]])||x.ty==='label'&&x.keys&&x.keys.length!==x.ans.length||x.ty==='match'&&!(x.pairs&&x.pairs.length)).map(x=>x.id)}}");print(c)
    assert c['n']==60 and c['mcq']>=26 and c['dup']==0 and c['fl']>=4 and c['wk']>=3 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t161';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='p7').special.RAILSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(500);assert pg.inner_text('#rlF')=='none'
    pg.click('#rlO');pg.wait_for_timeout(250);print('closed',pg.inner_text('#rlF'));assert pg.inner_text('#rlF')=='to the right'
    pg.wait_for_timeout(500);x1=int(pg.inner_text('#rlx'));print('x after',x1);assert x1>195
    pg.locator('#t161').screenshot(path=SH+'right.png')
    pg.click('#rlB');pg.click('#rlR');pg.wait_for_timeout(250);assert pg.inner_text('#rlF')=='to the left'
    pg.wait_for_timeout(500);assert int(pg.inner_text('#rlx'))<185
    pg.click('#rlB');pg.click('#rlM');pg.wait_for_timeout(250);assert pg.inner_text('#rlF')=='to the right','two reversals cancel'
    pg.locator('#t161').screenshot(path=SH+'both.png')
    pg.click('#rlB');pg.click('#rlR');pg.wait_for_timeout(3500);xo=int(pg.inner_text('#rlx'));print('rolled out to',xo,pg.inner_text('#rlQ'));assert (xo>264 or xo<136) and pg.inner_text('#rlF')=='none' and 'outside' in pg.inner_text('#rlQ')
    a1=pg.inner_text('#rlx');pg.wait_for_timeout(600);assert pg.inner_text('#rlx')==a1,'rod stopped'
    pg.click('#rlB');pg.click('#rlO');pg.wait_for_timeout(300);assert pg.inner_text('#rlF')=='none' and 'open' in pg.inner_text('#rlQ')
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='p7').questions;return ['e1','e4','e6','e9','e13'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t161').innerHTML='<div style=\"background:#fff;padding:6px;width:560px\">'+a+'</div>'}",a);pg.locator('#t161').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
