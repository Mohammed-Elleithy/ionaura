# every step of every practical has a picture that can be played, the same for students and teachers
import re,sys
from playwright.sync_api import sync_playwright as P
U='file:///tmp/demo/index.html'
with P() as p:
    b=p.chromium.launch();err=[]
    for role in ('student','teacher'):
        pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:err.append(str(e)))
        pg.goto(U);x='#dS' if role=='student' else '#dT';pg.wait_for_selector(x);pg.click(x);pg.wait_for_timeout(1500)
        if role=='student':
            bad=pg.evaluate("""()=>{const o=[];PRACTICALS.forEach(p=>{if(LABSTEPS.n(p.id)!==p.method.length)o.push(p.id+' count');p.method.forEach((m,i)=>[0,.2,.5,.8,1].forEach(t=>{const s=LABSTEPS.svg(p.id,i,t);if(!s||/NaN|undefined|Infinity|\\[object/.test(s))o.push(p.id+' '+i+' '+t);}));});return o;}""")
            assert not bad,bad
        pg.evaluate("localStorage.setItem('x','1');location.hash='#lab-c7-titr'");pg.wait_for_selector('[data-ls="3"]');pg.click('[data-ls="1"]')
        assert pg.locator('.kitc .kpic svg').count()>3
        pg.click('[data-ls="3"]');pg.wait_for_selector('#mpic svg');a=pg.inner_html('#mpic svg');pg.click('#mrun');pg.wait_for_timeout(700);m=pg.inner_html('#mpic svg');assert a!=m
        pg.wait_for_function("document.getElementById('mrng').value==='100'",timeout=9000);pg.wait_for_timeout(150);assert 'Play again' in pg.inner_text('#mrun')
        n=pg.locator('[data-mv]').count();assert n==6
        pg.screenshot(path=f'/tmp/steps_{role}.png',full_page=True)
        for _ in range(n): pg.click('#mdone');pg.wait_for_timeout(40)
        assert 'Method complete' in pg.inner_text('#lbody') and pg.locator('.mall svg').count()==6
        assert pg.evaluate('document.documentElement.scrollWidth')<=391
        if role=='teacher':
            pg.click('#lfull');assert pg.locator('.mall svg').count()==6;pg.screenshot(path='/tmp/steps_sheet.png',full_page=True)
        pg.close()
    assert not err,err
    print('ok t119')
