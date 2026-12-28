# B9 top-up (28 Dec 2026): counts, muscle simulator LACTIC, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b9t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b9'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b9.length,wk:WORKED.b9.length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max||x.ty==='sort'&&x.items.some(i=>!x.bins[i[1]])||x.ty==='label'&&x.keys&&x.keys.length!==x.ans.length||x.ty==='order'&&!(x.steps&&x.steps.length>2)).map(x=>x.id)}}");print(c)
    assert c['n']==60 and c['mcq']>=22 and c['dup']==0 and c['fl']>=16 and c['wk']>=5 and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t162';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b9').special.LACTIC;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(600);assert pg.inner_text('#lcR')=='aerobic only' and pg.text_content('#lcL')=='0'
    pg.click('[data-lc="1"]');pg.wait_for_timeout(3000);assert pg.text_content('#lcL')=='0' and int(pg.text_content('#lcH'))>90,'jog: aerobic only, faster heart'
    pg.click('[data-lc="2"]');pg.wait_for_timeout(8000);la=int(pg.text_content('#lcL'));print('sprint lactic',la,pg.text_content('#lcH'));assert la>=50 and 'anaerobic' in pg.inner_text('#lcR')
    pg.locator('#t162').screenshot(path=SH+'sprint.png')
    pg.click('[data-lc="0"]');pg.wait_for_timeout(2500);l2=int(pg.text_content('#lcL'));h2=int(pg.text_content('#lcH'));print('debt',l2,h2,pg.inner_text('#lcQ'))
    assert 0<l2<la and h2>100 and 'debt' in pg.inner_text('#lcQ') and pg.inner_text('#lcR')=='aerobic only'
    pg.locator('#t162').screenshot(path=SH+'debt.png')
    pg.wait_for_timeout(40000);print('later',pg.text_content('#lcL'),pg.text_content('#lcH'));assert pg.text_content('#lcL')=='0' and int(pg.text_content('#lcH'))<80
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='b9').questions;return ['v1','v6'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t162').innerHTML='<div style=\"background:#fff;padding:6px;width:560px\">'+a+'</div>'}",a);pg.locator('#t162').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
