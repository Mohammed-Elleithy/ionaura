# P9 top-up (29 Dec 2026): counts, orbit simulator ORBSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/p9t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='p9'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.p9.length,wk:WORKED.p9.length,grv:q.filter(x=>x.grp==='grv').length,spd:q.filter(x=>x.grp==='spd').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=20 and c['dup']==0 and c['grv']==2 and c['spd']==4 and c['fl']>=19 and c['wk']>=5 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t167';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='p9').special.ORBSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(300)
    V=lambda i:pg.inner_text('#ob'+i)
    assert V('1')=='150' and V('2')=='29.8' and V('3')=='1.00' and V('4')=='1.00',(V('1'),V('2'),V('3'))
    pg.evaluate("()=>{const r=document.getElementById('obR');r.value=600;r.dispatchEvent(new Event('input'))}");pg.wait_for_timeout(200)
    print(V('2'),V('3'),V('4'));assert V('2')=='14.9' and V('3')=='8.00' and V('4')=='0.06' and 'weaker' in pg.inner_text('#obM')
    assert pg.locator('#obG circle').count()==1
    pg.wait_for_timeout(500);pg.locator('#t167').screenshot(path=SH+'orbit.png')
    pg.click('#obX');pg.wait_for_timeout(800)
    assert 'straight line' in pg.inner_text('#obM') and pg.inner_text('#obX')=='Switch gravity on'
    pg.locator('#t167').screenshot(path=SH+'off.png')
    pg.click('#obX');assert pg.inner_text('#obX')=='Switch gravity off'
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='p9').questions;return ['z1','z3'].map(i=>{const x=q.find(x=>x.id===i);return (x.stem||'')+x.art})}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t167').innerHTML='<div style=\"background:#fff;color:#000;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t167').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
