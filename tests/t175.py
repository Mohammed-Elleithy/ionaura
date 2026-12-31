# B3 top-up (31 Dec 2026): counts, molecule builder MOLBUILD, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b3t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b3'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b3.length,wk:(WORKED.b3||[]).length,car:q.filter(x=>x.grp==='car').length,unk:q.filter(x=>x.grp==='unk').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=14 and c['dup']==0 and c['car']==3 and c['unk']==5 and c['wk']>=2 and c['fl']>=16 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t175';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b3').special.MOLBUILD;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    t=lambda:pg.evaluate("document.getElementById('mbG').textContent")+' | '+pg.inner_text('#mbM')
    for i in range(7): pg.click('#mbJ')
    assert 'starch' in t() and 'blue-black' in t(),t();pg.locator('#t175').screenshot(path=SH+'starch.png')
    pg.click('#mbB');assert 'glucose molecules' in t() and 'brick-red' in t(),t();pg.locator('#t175').screenshot(path=SH+'broken.png')
    pg.select_option('#mbW','liver')
    for i in range(30): pg.click('#mbJ')
    assert 'glycogen' in t(),t();pg.locator('#t175').screenshot(path=SH+'glycogen.png')
    pg.select_option('#mbW','wall')
    for i in range(34): pg.click('#mbJ')
    assert 'cellulose' in t(),t();pg.locator('#t175').screenshot(path=SH+'cellulose.png')
    pg.select_option('#mbK','aa')
    assert not pg.is_visible('#mbW')
    for i in range(9): pg.click('#mbJ')
    assert 'a protein' in t() and 'violet' in t(),t();pg.locator('#t175').screenshot(path=SH+'protein.png')
    pg.click('#mbB');assert 'stays blue' in t(),t()
    pg.select_option('#mbK','fat')
    for i in range(5): pg.click('#mbJ')
    assert 'a fat' in t() and 'cloudy white' in t(),t();pg.locator('#t175').screenshot(path=SH+'fat.png')
    pg.click('#mbX');assert 'glycerol with 0' in t(),t()
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='b3').questions;return ['n1','n4','n9','n10','n11'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t175').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t175').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
