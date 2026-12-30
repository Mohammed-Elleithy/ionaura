# C9 top-up (30 Dec 2026): counts, rusting simulator RUSTSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c9t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c9'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c9.length,wk:WORKED.c9.length,cw:q.filter(x=>x.grp==='cw').length,tile:q.filter(x=>x.grp==='tile').length,ship:q.filter(x=>x.grp==='ship').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=14 and c['dup']==0 and c['cw']==4 and c['tile']==4 and c['ship']==2 and c['wk']>=3 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t169';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c9').special.RUSTSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(200)
    T=lambda:pg.inner_text('#ruT');M=lambda:pg.inner_text('#ruM')
    def run(coat,env,scr,weeks=4):
        pg.select_option('#ruC',str(coat));pg.select_option('#ruE',str(env))
        if pg.is_checked('#ruS')!=scr: pg.click('#ruS')
        for k in range(weeks): pg.click('#ruW')
        return T(),M()
    t,m=run(0,0,False);print(t);assert 'rust has formed' in t and 'Week 4' in t and 'rust on the nail: 100' in pg.text_content('#ruG')
    pg.locator('#t169').screenshot(path=SH+'bare.png')
    t,m=run(0,1,False);assert 'no rust' in t and 'oxygen' in m
    t,m=run(0,2,False);assert 'no rust' in t and 'water' in m
    t,m=run(1,0,True);assert 'rust has formed' in t and 'scratch' in m
    pg.locator('#t169').screenshot(path=SH+'paint.png')
    t,m=run(4,0,True);assert 'no rust' in t and 'sacrificial' in m and 'zinc corrodes instead' in pg.text_content('#ruG')
    pg.locator('#t169').screenshot(path=SH+'galv.png')
    t,m=run(3,0,False);assert 'no rust' in t and 'barrier' in m
    pg.click('#ruW');assert 'Four weeks' in M()
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c9').questions;return ['w1','w5','w9'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t169').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t169').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
