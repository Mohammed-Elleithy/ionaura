# B13 top-up (30 Dec 2026): counts, breeding simulator BREEDSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b13t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b13'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b13.length,wk:WORKED.b13.length,leaf:q.filter(x=>x.grp==='leaf').length,mrsa:q.filter(x=>x.grp==='mrsa').length,wheat:q.filter(x=>x.grp==='wheat').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=30 and c['dup']==0 and c['leaf']==5 and c['mrsa']==4 and c['wheat']==4 and c['wk']>=4 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t168';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b13').special.BREEDSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(200)
    mean=lambda:int(pg.inner_text('#brT2').split('mean height ')[1].split(' cm')[0])
    m0=mean();assert pg.inner_text('#brT2').startswith('Generation 1')
    for k in range(5):
        pg.click('#brS');pg.wait_for_timeout(650)
    m5=mean();print('short',m0,m5);assert pg.inner_text('#brT2').startswith('Generation 6') and m5<m0-25 and 'shorter' in pg.inner_text('#brM')
    pg.locator('#t168').screenshot(path=SH+'short.png')
    pg.click('#brX');pg.wait_for_timeout(100);assert mean()==m0
    for k in range(5):
        pg.click('#brR');pg.wait_for_timeout(650)
    mr=mean();print('random',mr);assert abs(mr-m0)<abs(m5-m0) and 'random' in pg.inner_text('#brM')
    pg.click('#brX');pg.click('#brT');pg.wait_for_timeout(650);assert 'taller' in pg.inner_text('#brM')
    pg.locator('#t168').screenshot(path=SH+'rand.png')
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='b13').questions;return ['w1','w2','w6','w10'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t168').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t168').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
