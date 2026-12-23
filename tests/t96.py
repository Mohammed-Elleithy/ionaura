# "I don't understand" helper on every question type, every section; never gives the answer; not in exam papers
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':950});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html';pg.goto(U);pg.wait_for_timeout(300);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(900)
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.classes.forEach(c=>c.covered=null);localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.reload();pg.wait_for_timeout(1200)
    miss=pg.evaluate("()=>CHAPTERS.flatMap(c=>c.sections.map(s=>c.id+'/'+s[0])).filter(k=>!HELPME.S[k])");assert not miss,('sections with no simple explanation',miss)
    n=0
    for ch in pg.evaluate("CHAPTERS.map(c=>c.id)"):
        pg.evaluate(f"location.hash='#ch-{ch}'");pg.wait_for_selector('#qbox .qcard');pg.wait_for_timeout(500)
        for _ in range(6):
            pg.click('#huh');assert pg.locator('#kid .kst li').count()>=2,ch;t=''
            for _ in range(8):
                t+=pg.inner_text('#kid');
                if pg.locator('#kid [data-k="1"]').count(): pg.click('#kid [data-k="1"]')
                else: break
            assert 'What do I have to do' in t
            if n==3: pg.screenshot(path='/tmp/kid2.png')
            pg.click('#kid [data-k="0"]');assert not pg.is_visible('#kid');n+=1
            if n==1: pg.click('#huh');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/kid1.png')
            pg.eval_on_selector('#skp','e=>e.click()');pg.wait_for_timeout(80)
    pg.evaluate("location.hash='#pp-6'");pg.wait_for_timeout(700);pg.locator('[data-sk]').first.click();pg.click('#huh');assert pg.locator('#kid .kst li').count()>=2
    pg.evaluate("location.hash='#ch-b1'");pg.wait_for_timeout(700);pg.click('#mE');assert pg.locator('#huh').count()==0
    assert not errs,errs;print('t96 ok',n);b.close()
