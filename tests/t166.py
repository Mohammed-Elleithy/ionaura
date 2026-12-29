# C4 top-up (29 Dec 2026): counts, copper(II) sulfate simulator CUSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c4t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c4'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c4.length,wk:WORKED.c4.length,pbb:q.filter(x=>x.grp==='pbb').length,cuv:q.filter(x=>x.grp==='cuv').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=20 and c['dup']==0 and c['pbb']==4 and c['cuv']==5 and c['fl']>=16 and c['wk']>=3 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t166';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c4').special.CUSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(200)
    T=lambda:pg.inner_text('#cuT');M=lambda:pg.inner_text('#cuM')
    assert T().startswith('0 min · cathode 12.40 g · anode 12.55 g'),T()
    for i in range(4): pg.click('#cuR')
    print(T());assert T()=='20 min · cathode 12.60 g · anode 12.55 g' and 'paler' in M(),T()
    assert pg.locator('#cuP svg path').count()==1+5
    pg.locator('#t166').screenshot(path=SH+'carbon.png')
    pg.select_option('#cuE','copper');assert T().startswith('0 min')
    for i in range(6): pg.click('#cuR')
    print(T());assert T()=='30 min · cathode 12.70 g · anode 12.25 g' and 'stays the same' in M(),T()
    pg.click('#cuR');assert '30 minutes have passed' in M()
    pg.locator('#t166').screenshot(path=SH+'copper.png')
    pg.select_option('#cuI','1');pg.click('#cuR');assert T()=='5 min · cathode 12.50 g · anode 12.45 g',T()
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c4').questions;return ['w1','w5','w10','w15'].map(i=>{const x=q.find(x=>x.id===i);return (x.stem||'')+x.art})}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t166').innerHTML='<div style=\"background:#fff;color:#000;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t166').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
