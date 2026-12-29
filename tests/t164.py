# P6 top-up (28 Dec 2026): counts, trip switch simulator TRIPSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/p6t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='p6'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.p6.length,wk:WORKED.p6.length,grp:q.filter(x=>x.grp==='mix').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=22 and c['dup']==0 and c['fl']>=20 and c['wk']>=5 and c['grp']==5 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t164';d.style.cssText='width:900px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='p6').special.TRIPSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(200)
    T=lambda:pg.inner_text('#trT');M=lambda:pg.inner_text('#trM')
    assert 'Switch on' in M()
    pg.check('#trA0');assert T()=='Total current: 10 A',T()
    pg.check('#trA2');assert T()=='Total current: 15 A' and '10 + 5 = 15 A' in M(),M()
    pg.check('#trA3');print(M());assert 'Trip!' in M() and '19 A' in M() and T()=='Total current: 0 A'
    assert 'OFF' in pg.inner_html('#trG')
    pg.locator('#t164').screenshot(path=SH+'trip.png')
    pg.click('#trR');assert 'trips again' in M()
    pg.uncheck('#trA3');pg.click('#trR');assert 'closed again' in M() and T()=='Total current: 15 A',M()
    # too high a setting: the cable overheats
    pg.select_option('#trS','32');pg.check('#trA1');pg.check('#trA3');print(M());assert 'Danger' in M() and '28 A' in M() and T()=='Total current: 28 A'
    pg.locator('#t164').screenshot(path=SH+'hot.png')
    # too low a setting: the kettle alone trips it
    for i in range(5): pg.uncheck('#trA%d'%i)
    pg.select_option('#trS','6');pg.check('#trA0');print(M());assert 'too low' in M()
    pg.uncheck('#trA0');pg.check('#trA4');pg.click('#trR');assert T()=='Total current: 0.5 A',T()
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='p6').questions;return ['w1','w7','w11','w14'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t164').innerHTML='<div style=\"background:#fff;padding:6px;width:600px\">'+a+'</div>'}",a);pg.locator('#t164').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
