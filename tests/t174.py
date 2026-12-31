# C12 top-up (31 Dec 2026): counts, chromatography simulator CHROMSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c12t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c12'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c12.length,wk:WORKED.c12.length,neut:q.filter(x=>x.grp==='neut').length,swt:q.filter(x=>x.grp==='swt').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=30 and c['dup']==0 and c['neut']==5 and c['swt']==4 and c['wk']>=3 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t174';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c12').special.CHROMSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(200);assert 'start line' in pg.inner_text('#crT')
    pg.click('#crR');pg.wait_for_timeout(1500);pg.locator('#t174').screenshot(path=SH+'mid.png');assert 'rising' in pg.inner_text('#crT')
    pg.wait_for_function("document.getElementById('crM').textContent.length>0",timeout=20000)
    t=pg.inner_text('#crT');print(t);assert 'Solvent front: 7.0 cm' in t and '2.1, 4.2, 4.9' in t and '0.30, 0.60, 0.70' in t and 'contains R and B' in pg.inner_text('#crM')
    pg.locator('#t174').screenshot(path=SH+'end.png')
    pg.check('#crI');pg.click('#crR');pg.wait_for_timeout(1500);pg.click('#crS');assert 'pencil' in pg.inner_text('#crM');pg.locator('#t174').screenshot(path=SH+'ink.png')
    pg.uncheck('#crI');pg.check('#crH');pg.click('#crR');pg.wait_for_timeout(2500);pg.click('#crS');assert 'below the start line' in pg.inner_text('#crM');pg.locator('#t174').screenshot(path=SH+'high.png')
    pg.click('#crX');assert 'Put the paper' in pg.inner_text('#crT')
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c12').questions;return ['w1','w2','w6','w10','w11'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t174').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t174').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
