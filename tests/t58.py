# Full mock exam: Section A MCQ then Section B, estimated grade at the end, saved in "My mock exams"
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dS');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#exam'");pg.wait_for_timeout(1200)
    pg.click('#xall');pg.click('[data-xp="mock"]');pg.wait_for_timeout(200);pg.select_option('#xsize','60');pg.uncheck('#xtimer');pg.click('#xgo');pg.wait_for_timeout(1500)
    info=pg.locator('.hero p').first.inner_text();print(info)
    exec(open('/tmp/t5.py').read().split('with sync_playwright() as p:')[0])
    n=0
    while pg.locator('#skp').count() and n<120:
        try: answer(pg)
        except Exception as ex: pass
        pg.wait_for_timeout(120)
        if pg.locator('#skp').count(): pg.eval_on_selector('#skp','e=>e.click()')
        pg.wait_for_timeout(80);n+=1
    t=pg.locator('#eng').inner_text();print(t[:300].replace('\n',' | '))
    assert pg.locator('.mockg').count()==1 and 'Estimated grade' in t and 'Section A' in t
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(500);pg.evaluate("location.hash='#exam'");pg.wait_for_timeout(900)
    assert 'My mock exams' in pg.locator('#app').inner_text()
    assert not errs, errs
    print('t58 ok')
    b.close()
