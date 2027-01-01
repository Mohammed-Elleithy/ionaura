# C5 top-up (1 Jan 2027): counts, energy simulator ENSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c5t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c5'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c5.length,wk:WORKED.c5.length,rock:q.filter(x=>x.grp==='rock').length,pack:q.filter(x=>x.grp==='pack').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=14 and c['dup']==0 and c['rock']==5 and c['pack']==4 and c['wk']>=3 and c['fl']>=12 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t178';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c5').special.ENSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    t=lambda:pg.inner_text('#enT')+' | '+pg.inner_text('#enN')
    assert 'Magnesium' in t() and '21.0' in t(),t()
    pg.click('#enM');pg.wait_for_timeout(900);pg.locator('#t178').screenshot(path=SH+'mid.png');pg.wait_for_timeout(1500)
    assert '35.0' in t() and 'Exothermic' in t() and 'hydrogen' in t(),t();pg.locator('#t178').screenshot(path=SH+'mg.png')
    pg.click('[data-en="3"]');pg.click('#enM');pg.wait_for_timeout(2400);assert '10.0' in t() and 'Endothermic' in t() and 'positive' in t(),t();pg.locator('#t178').screenshot(path=SH+'nh4.png')
    pg.click('[data-en="2"]');pg.click('#enM');pg.wait_for_timeout(2400);assert '21.5' in t() and 'Tick' in t(),t();pg.locator('#t178').screenshot(path=SH+'h2o2.png')
    pg.check('#enC');pg.click('#enM');pg.wait_for_timeout(1400);assert '30.0' in t() and 'lower activation energy' in t(),t();pg.locator('#t178').screenshot(path=SH+'cat.png')
    assert 'with catalyst' in pg.evaluate("document.getElementById('enG').textContent")
    pg.click('[data-en="1"]');pg.click('#enM');pg.wait_for_timeout(2400);assert 'No catalyst is used' in t(),t()
    pg.click('[data-en="4"]');pg.uncheck('#enC');pg.click('#enM');pg.wait_for_timeout(2400);assert '16.0' in t() and 'carbon dioxide' in t(),t();pg.locator('#t178').screenshot(path=SH+'cit.png')
    r=pg.inner_text('#enR');assert r.count('·')==4,r
    pg.click('#enX');assert 'Press' in t()
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c5').questions;return ['v1','v6'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t178').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t178').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
