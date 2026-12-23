import sys
exec(open('/tmp/t5.py').read().split('with sync_playwright() as p:')[0])
from playwright.sync_api import sync_playwright
ch=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append('PAGE '+str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(800)
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.classes.forEach(c=>c.covered=null);localStorage.setItem('triad-demo-db',JSON.stringify(d))}")
    pg.reload();pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html#ch-'+ch);pg.wait_for_timeout(900)
    n=0;shots=0
    while pg.locator('#skp').count() and n<120:
        t=pg.locator('.qcard h3').inner_text()
        try: answer(pg)
        except Exception as ex: errs.append('ANS '+t[:50]+' '+str(ex)[:80])
        pg.wait_for_timeout(250)
        if n in (2,12,17,23,30,36): pg.screenshot(path=f'/tmp/{ch}_{n}.png')
        n+=1
        pg.eval_on_selector('#skp','e=>e.click()') if pg.locator('#skp').count() else None
        pg.wait_for_timeout(150)
    print('answered',n,'errors',errs[:8]);b.close()
    assert n>0, 'Error: no questions answered in '+ch
