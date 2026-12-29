# B10 top-up (29 Dec 2026): counts, drawing-pin reflex simulator PINSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b10t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b10'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b10.length,wk:WORKED.b10.length,pin:q.filter(x=>x.grp==='pin').length,drop:q.filter(x=>x.grp==='drop').length,run:q.filter(x=>x.grp==='run').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=25 and c['dup']==0 and c['pin']==4 and c['drop']==4 and c['run']==4 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t165';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b10').special.PINSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(200)
    T=lambda:pg.inner_text('#pnT');X=lambda:pg.inner_text('#pnX')
    def step():
        pg.click('#pnGo');pg.wait_for_function("()=>{const t=document.getElementById('pnT').textContent;return t&&t!=='…'}",timeout=6000)
    step();print(T());assert T()=='Foot lifted · pain felt' and 'spinal cord' in X(),X()
    pg.locator('#t165').screenshot(path=SH+'pin.png')
    pg.check('#pnK1');step();print(T());assert T()=='Foot NOT lifted · pain felt' and 'motor neurone is cut' in X()
    pg.uncheck('#pnK1');pg.check('#pnK2');step();assert T()=='Foot lifted · no pain felt' and 'still lifted' in X(),X()
    pg.locator('#t165').screenshot(path=SH+'spine.png')
    pg.uncheck('#pnK2');pg.check('#pnK0');step();assert T()=='Foot NOT lifted · no pain felt' and 'sensory' in X()
    assert pg.locator('#pnC path').count()==2
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='b10').questions;return ['w1','w6','w10','w15'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t165').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t165').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
