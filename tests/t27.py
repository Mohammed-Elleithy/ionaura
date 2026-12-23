from playwright.sync_api import sync_playwright
import sys
sys.path.insert(0,'/tmp')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(800)
    pg.goto('file:///tmp/demo/index.html#exam');pg.wait_for_timeout(600);pg.screenshot(path='/tmp/x0.png',full_page=True);pg.click('#xall');pg.click('#xgo');pg.wait_for_timeout(800)
    for paper,ch in [('mcq',['b1','c2','p1']),('theory',['c2','c1']),('mixed',None)]:
        pg.goto('file:///tmp/demo/index.html#home');pg.wait_for_timeout(400);pg.goto('file:///tmp/demo/index.html#exam');pg.wait_for_timeout(700)
        pg.click('#xnone')
        if ch:
            for c in ch: pg.check(f'[data-xc="{c}"]')
        else: pg.click('#xall')
        pg.click(f'[data-xp="{paper}"]');pg.wait_for_timeout(200)
        info=pg.locator('#xinfo').inner_text()
        pg.click('#xgo');pg.wait_for_timeout(1200)
        hdr=pg.locator('.hero').inner_text().replace('\n',' | ')
        print(paper,info,'::',hdr[:160])
        if paper=='theory': pg.screenshot(path='/tmp/x1.png')
        n=0
        exec(open('/tmp/t5.py').read().split('with sync_playwright() as p:')[0])
        while pg.locator('#skp').count() and n<80:
            try: answer(pg)
            except Exception as ex: errs.append('ANS '+str(ex)[:60])
            pg.wait_for_timeout(150)
            if pg.locator('#skp').count(): pg.eval_on_selector('#skp','e=>e.click()')
            pg.wait_for_timeout(100);n+=1
        print(' answered',n, pg.locator('#eng').inner_text()[:120].replace('\n',' '))
    print(errs[:5]);b.close()
