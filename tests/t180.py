# C6 top-up (2 Jan 2027): counts, rate simulator RATESIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c6t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c6'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,chg:q.filter(x=>x.s==='chg').length,fl:FLASH.c6.length,wk:WORKED.c6.length,cand:q.filter(x=>x.grp==='cand').length,mgs:q.filter(x=>x.grp==='mgs').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==69 and c['mcq']>=14 and c['dup']==0 and c['chg']>=8 and c['cand']==4 and c['mgs']==6 and c['wk']>=2 and c['fl']>=3 and not c['bad'],c
    # the syringe close-up really shows the plunger at 39 (answer to w5)
    x=pg.evaluate("()=>{const a=CHAPTERS.find(c=>c.id==='c6').questions.find(x=>x.id==='w5').art,d=document.createElement('div');d.innerHTML=a;return +[...d.querySelectorAll('path')].find(e=>e.getAttribute('stroke')==='#d7263d').getAttribute('d').match(/M([\\d.]+)/)[1]}")
    assert abs(x-(328+9*9))<0.1,x
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t180';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c6').special.RATESIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    n=lambda:pg.inner_text('#raN')
    assert 'one large lump' in n() and '1.0 mol' in n(),n()
    pg.click('#raGo');pg.wait_for_timeout(4000);pg.locator('#t180').screenshot(path=SH+'mid.png')
    assert 'Clock' in n() and 'collisions with the surface' in pg.inner_text('#raH'),n()
    pg.wait_for_timeout(9500);assert 'Finished' in n() and 'after 30 s = 43 cm³' in n() and '115 s' in n(),n()
    pg.click('[data-rs="powder"]');pg.click('#raGo');pg.wait_for_timeout(13000);assert 'Finished' in n() and '= 95 cm³' in n() and '96 cm³' in n(),n()
    pg.click('[data-rs="lump"]');pg.click('[data-rc="0.5"]');pg.click('#raGo');pg.wait_for_timeout(13000);assert '= 25 cm³' in n() and '230 s' in n(),n()
    pg.click('[data-rc="1"]');pg.click('[data-rt="50"]');assert 'Supplement' in pg.inner_text('#raH')
    pg.click('#raGo');pg.wait_for_timeout(13000);assert 'Finished' in n(),n();pg.locator('#t180').screenshot(path=SH+'end.png')
    rows=pg.locator('#raD tr').count();assert rows==5,rows
    hot=pg.evaluate("[...document.querySelectorAll('#raG circle')].filter(e=>e.getAttribute('fill')==='#f97316').length");assert hot>=2,hot
    pg.click('#raX');assert pg.locator('#raD tr').count()==1
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c6').questions;return ['w1','w5'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t180').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t180').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
