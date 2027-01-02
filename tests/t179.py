# B8 top-up (2 Jan 2027): counts, hand-washing simulator HWSIM, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b8t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b8'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b8.length,wk:WORKED.b8.length,cut:q.filter(x=>x.grp==='cut').length,hand:q.filter(x=>x.grp==='hand').length,bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max).map(x=>x.id)}}")
    print(c);assert c['n']==60 and c['mcq']>=14 and c['dup']==0 and c['cut']==4 and c['hand']==4 and c['wk']>=4 and c['fl']>=20 and not c['bad'],c
    # the plate C drawing really has 11 colonies (the answer to w5)
    n=pg.evaluate("()=>{const a=CHAPTERS.find(c=>c.id==='b8').questions.find(x=>x.id==='w5').art,d=document.createElement('div');d.innerHTML=a;const cs=[...d.querySelectorAll('circle')].filter(e=>e.getAttribute('fill')==='#fffef4');return cs.filter(e=>Math.abs(+e.getAttribute('cx')-310)<50).length+'/'+cs.length}")
    assert n=='11/78',n
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t179';d.style.cssText='width:1000px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b8').special.HWSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    t=lambda:pg.inner_text('#hwT')+' | '+pg.inner_text('#hwN')
    assert 'Choose' in t(),t()
    pg.click('#hwGo');pg.wait_for_timeout(300);pg.locator('#t179').screenshot(path=SH+'touch.png');pg.wait_for_timeout(2200)
    assert 'Not washed:' in t() and 'colonies' in t(),t();pg.locator('#t179').screenshot(path=SH+'none.png')
    pg.click('[data-hw="2"]');
    for k in range(3):
        pg.click('#hwGo');pg.wait_for_timeout(2400)
    assert 'Soap and water:' in t() and 'mean' in t(),t()
    r=pg.inner_text('#hwR');assert 'Soap and water' in r and r.count('Mean')==1,r;pg.locator('#t179').screenshot(path=SH+'soap.png')
    vals=pg.evaluate("()=>[...document.querySelectorAll('#hwR tr')].slice(1).map(r=>r.cells[1].textContent)");print(vals)
    soap=[int(x) for x in vals[1].split(', ')];assert len(soap)==3 and all(6<=x<=16 for x in soap),soap
    pg.uncheck('#hwTp');pg.click('#hwGo');pg.wait_for_timeout(300);assert 'Not safe' in t() and 'not incubated' in t(),t()
    pg.check('#hwTp');pg.check('#hw37');pg.click('#hwGo');pg.wait_for_timeout(300);assert '37 °C is body temperature' in t(),t();pg.locator('#t179').screenshot(path=SH+'hot.png')
    pg.uncheck('#hw37');pg.click('[data-hw="3"]');pg.click('#hwGo');pg.wait_for_timeout(2400);assert 'Hand gel:' in t(),t()
    pg.click('#hwX');assert 'Choose' in t() and 'Results appear' in pg.inner_text('#hwR')
    arts=pg.evaluate("()=>{const q=CHAPTERS.find(c=>c.id==='b8').questions;return ['w1','w5'].map(i=>q.find(x=>x.id===i).art)}")
    for i,a in enumerate(arts):
        pg.evaluate("a=>{document.getElementById('t179').innerHTML='<div style=\"background:#fff;padding:6px;width:640px\">'+a+'</div>'}",a);pg.locator('#t179').screenshot(path=SH+'art%d.png'%i)
    assert not errs,errs
    print('ok')
