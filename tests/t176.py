# C8 top-up (1 Jan 2027): counts, ion simulator IONSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c8t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c8'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c8.length,wk:WORKED.c8.length,per3:q.filter(x=>x.grp==='per3').length,fe:q.filter(x=>x.grp==='fe').length,alt:q.filter(x=>x.grp==='alt').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=14 and c['dup']==0 and c['per3']==4 and c['fe']==3 and c['alt']==3 and c['wk']>=4 and c['fl']>=20 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t176';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c8').special.IONSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    t=lambda:pg.inner_text('#ioT')+' | '+pg.inner_text('#ioM')
    assert 'Sodium atom: 2,8,1' in t(),t()
    pg.click('#ioF');pg.wait_for_timeout(500);pg.locator('#t176').screenshot(path=SH+'mid.png');pg.wait_for_timeout(1000)
    assert 'loses 1 electron' in t() and '1+' in t(),t();pg.locator('#t176').screenshot(path=SH+'na.png')
    for sym,want in [('Mg','2+'),('Al','3+'),('S','2−'),('Cl','1−'),('N','3−')]:
        pg.click('[data-io]:text-is("%s")'%sym);pg.click('#ioF');pg.wait_for_timeout(1400);assert 'charge '+want in t(),(sym,t())
    pg.locator('#t176').screenshot(path=SH+'n.png')
    g=pg.evaluate("document.getElementById('ioG').textContent")
    for w in ['1+','2+','3+','3−','2−','1−']: assert w in g,(w,g)
    pg.click('[data-io]:text-is("Ar")');pg.click('#ioF');pg.wait_for_timeout(200);assert 'full outer shell' in t(),t()
    pg.click('[data-io]:text-is("Si")');pg.click('#ioF');pg.wait_for_timeout(200);assert 'covalent' in t(),t();pg.locator('#t176').screenshot(path=SH+'si.png')
    pg.click('[data-io]:text-is("O")');pg.click('#ioF');pg.wait_for_timeout(1400);assert '2,8)' in t(),t();pg.locator('#t176').screenshot(path=SH+'o.png')
    pg.click('#ioX');assert 'atom' in t()
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c8').questions;return ['w1','w5','w8'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t176').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t176').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
