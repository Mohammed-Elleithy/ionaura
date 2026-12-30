# P5 top-up (30 Dec 2026): counts, meter range simulator METERSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/p5t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='p5'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.p5.length,wk:WORKED.p5.length,mtr:q.filter(x=>x.grp==='mtr').length,emf:q.filter(x=>x.grp==='emf').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=20 and c['dup']==0 and c['mtr']==5 and c['emf']==3 and c['fl']>=27 and c['wk']>=6 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t172';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='p5').special.METERSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(300)
    D=lambda:pg.evaluate("()=>[...document.querySelectorAll('#msD text')].map(t=>t.textContent).join('|')")
    M=lambda:pg.inner_text('#msM')
    assert '4.80' in D() and 'Good choice' in M(),(D(),M())
    pg.locator('#t172').screenshot(path=SH+'sim.png')
    pg.click('#ms2');assert 'OL' in D() and 'overload' in M()
    pg.click('#msK');assert pg.locator('#msT tr').count()==1 and 'cannot be recorded' in M()
    pg.click('#ms200');assert '4.8|' in D() and 'fewer digits' in M()
    pg.click('#ms20');pg.click('#msK');row=pg.evaluate("()=>[...document.querySelectorAll('#msT tr')][1].innerText");print(row);assert '4.80' in row and '0.64' in row and '7.5' in row
    pg.evaluate("()=>{const r=document.getElementById('msV');r.value=9;r.dispatchEvent(new Event('input'))}");assert '1 A' in M() and 'end of the scale' in M()
    pg.locator('#t172').screenshot(path=SH+'off.png')
    pg.click('#msA5');assert 'Good choice' in M(),M();pg.click('#msK');row=pg.evaluate("()=>[...document.querySelectorAll('#msT tr')][2].innerText");print(row);assert '9.00' in row and '1.2' in row
    pg.locator('#t172').screenshot(path=SH+'five.png')
    pg.click('#msC');assert pg.locator('#msT tr').count()==1
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='p5').questions;return ['w1','w6'].map(i=>{const x=q.find(x=>x.id===i);return x.art})}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t172').innerHTML='<div style=\"background:#fff;color:#000;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t172').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
