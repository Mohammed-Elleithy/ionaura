# C11 top-up (28 Dec 2026): counts, addition simulator ADDSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c11t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c11'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c11.length,wk:WORKED.c11.length,nyl:q.find(x=>x.id==='k15').art.length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max||x.ty==='sort'&&x.items.some(i=>!x.bins[i[1]])||x.ty==='label'&&x.keys&&x.keys.length!==x.ans.length).map(x=>x.id)}}");print(c)
    assert c['n']==60 and c['mcq']>=29 and c['dup']==0 and c['fl']>=25 and c['wk']>=5 and c['nyl']>500 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t163';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c11').special.ADDSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(300)
    # bromine with ethene: no catalyst needed, product C2H4Br2
    assert pg.is_disabled('#adC') and 'No catalyst' in pg.inner_text('#adCl')
    pg.click('#adG');pg.wait_for_timeout(2200);t=pg.inner_text('#adT');print(t);assert '1,2-dibromoethane' in t and 'C₂H₄Br₂' in t and 'colourless' in pg.inner_text('#adM')
    pg.locator('#t163').screenshot(path=SH+'bromine.png')
    # hydrogen without catalyst: nothing; with nickel: ethane
    pg.select_option('#adR','1');assert not pg.is_disabled('#adC') and 'nickel' in pg.inner_text('#adCl')
    pg.click('#adG');pg.wait_for_timeout(900);assert pg.inner_text('#adT')=='No product' and 'nickel' in pg.inner_text('#adM')
    pg.check('#adC');pg.click('#adG');pg.wait_for_timeout(1200);t=pg.inner_text('#adT');print(t);assert 'ethane' in t and 'C₂H₆' in t
    # steam with propene and but-1-ene
    pg.select_option('#adR','2');pg.select_option('#adA','3');pg.check('#adC');pg.click('#adG');pg.wait_for_timeout(1200);t=pg.inner_text('#adT');print(t);assert 'propanol' in t and 'C₃H₇OH' in t
    pg.locator('#t163').screenshot(path=SH+'steam.png')
    pg.select_option('#adA','4');pg.select_option('#adR','0');pg.click('#adG');pg.wait_for_timeout(1200);assert 'C₄H₈Br₂' in pg.inner_text('#adT')
    pg.select_option('#adA','2');pg.select_option('#adR','2');pg.check('#adC');pg.click('#adG');pg.wait_for_timeout(1200);assert 'ethanol' in pg.inner_text('#adT') and 'ethanol is made from ethene' in pg.inner_text('#adM')
    rows=pg.locator('#adD tr').count();print('rows',rows);assert rows==6
    pg.locator('#t163').screenshot(path=SH+'table.png')
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='c11').questions;return ['k1','k5','k10','k14'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t163').innerHTML='<div style=\"background:#fff;padding:6px;width:600px\">'+a+'</div>'}",a);pg.locator('#t163').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
