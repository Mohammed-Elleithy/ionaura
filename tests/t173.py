# B11 top-up (31 Dec 2026): counts, pollination simulator POLLSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b11t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b11'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b11.length,wk:WORKED.b11.length,temp:q.filter(x=>x.grp==='temp').length,cy:q.filter(x=>x.grp==='cy32').length,pol:q.filter(x=>x.grp==='pol').length,xt:q.filter(x=>x.xt&&x.id[0]==='n'&&!/^Extra \\(not examinable\\)/.test(x.p)).map(x=>x.id),bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=20 and c['dup']==0 and c['temp']==5 and c['cy']==3 and c['pol']==3 and c['wk']>=3 and not c['bad'] and not c['xt'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t173';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b11').special.POLLSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(200)
    pg.click('#plR');pg.wait_for_timeout(1200);pg.locator('#t173').screenshot(path=SH+'wind_mid.png')
    pg.wait_for_function("document.getElementById('plM').textContent.length>0",timeout=20000)
    tw=pg.inner_text('#plT');print(tw);assert 'released 400' in tw and 'wasted' in pg.inner_text('#plM')
    hw=int(tw.split('landed on a stigma ')[1].split(' ')[0]);assert 0<hw<60,hw
    pg.locator('#t173').screenshot(path=SH+'wind.png')
    pg.click('#plI');pg.wait_for_timeout(100);pg.click('#plR');pg.wait_for_timeout(1500);pg.locator('#t173').screenshot(path=SH+'bee_mid.png')
    pg.wait_for_function("document.getElementById('plM').textContent.length>0",timeout=20000)
    ti=pg.inner_text('#plT');print(ti);assert 'released 30' in ti and 'landed on a stigma 18' in ti and 'still on the bee 12' in ti
    pg.locator('#t173').screenshot(path=SH+'bee.png')
    pg.click('#plX');pg.wait_for_timeout(100);assert 'released 0' in pg.inner_text('#plT')
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='b11').questions;return ['n1','n2','n6'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t173').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t173').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
