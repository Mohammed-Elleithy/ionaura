# B4 top-up (1 Jan 2027): counts, collision simulator COLLSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b4t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b4'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b4.length,wk:WORKED.b4.length,lock:q.filter(x=>x.grp==='lock').length,ph3:q.filter(x=>x.grp==='ph3').length,tile:q.filter(x=>x.grp==='tile').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=14 and c['dup']==0 and c['lock']==4 and c['ph3']==3 and c['tile']==4 and c['wk']>=2 and c['fl']>=15 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t177';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b4').special.COLLSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    t=lambda:pg.inner_text('#coR')+' | '+pg.inner_text('#coM')
    done=lambda:int(pg.inner_text('#coR').split(' ')[0])
    setT=lambda v:pg.evaluate("v=>{const e=document.getElementById('coT');e.value=v;e.dispatchEvent(new Event('input'))}",v)
    setT(35);pg.click('#coX');pg.wait_for_timeout(5000);n35=done();print('35C',t());assert n35>0 and 'optimum' in t(),t()
    pg.locator('#t177').screenshot(path=SH+'35.png')
    setT(15);pg.click('#coX');pg.wait_for_timeout(5000);n15=done();print('15C',n15);assert n15<n35,(n15,n35);assert 'less kinetic energy' in t(),t()
    pg.click('[data-co="1"]');pg.wait_for_timeout(3000);assert done()==0 and 'specific' in t(),t();pg.locator('#t177').screenshot(path=SH+'prot.png')
    pg.click('[data-co="0"]');setT(70);pg.click('#coX');pg.wait_for_timeout(6000);print('70C',t());assert 'denatured' in t(),t();assert done()<n35,t()
    pg.locator('#t177').screenshot(path=SH+'70.png')
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='b4').questions;return ['n1','n7','n10'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t177').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t177').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
