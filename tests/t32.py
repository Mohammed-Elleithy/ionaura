from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1150,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('dialog',lambda d:d.accept())
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(900)
    pg.click('[data-t="assess"]');pg.wait_for_timeout(700);pg.click('#nas');pg.wait_for_timeout(300)
    pg.fill('#at','Mock exam Paper 4');pg.select_option('#ak','mock');pg.click('#aq5');pg.wait_for_timeout(200)
    mx=[6,8,5,10,7,4,6,4]
    for i,m in enumerate(mx): pg.fill(f'#aq [data-k="max"][data-i="{i}"]',str(m))
    pg.select_option('#aq [data-k="t"][data-i="0"]','b4');pg.select_option('#aq [data-k="t"][data-i="3"]','p1');pg.select_option('#aq [data-k="t"][data-i="5"]','c2')
    pg.check('#ar');pg.click('#af button.p');pg.wait_for_timeout(1200)
    rows=pg.locator('#mg tbody tr[data-s]');n=rows.count();print('students',n)
    import random;random.seed(3)
    for r in range(n):
        if r==3: rows.nth(r).locator('.ab').check();continue
        for i,m in enumerate(mx): rows.nth(r).locator(f'.mk[data-i="{i}"]').fill(str(random.randint(m//3,m)))
    rows.nth(0).locator('.mk[data-i="0"]').fill('99')
    pg.click('#dc');pg.wait_for_timeout(300);pg.click('#sv');pg.wait_for_timeout(700)
    pg.screenshot(path='/tmp/as1.png',full_page=True)
    print(pg.locator('#mg tbody tr[data-s]').nth(0).locator('.tt').inner_text(), pg.input_value('#mg tbody tr[data-s]:first-child .mk[data-i="0"]'))
    print(pg.locator('#mg tr.cr textarea').first.input_value())
    with pg.expect_download() as d: pg.click('#xl')
    d.value.save_as('/tmp/m.csv')
    # reload persist
    pg.reload();pg.wait_for_timeout(1200);print('after reload total',pg.locator('#mg tbody tr[data-s]').nth(0).locator('.tt').inner_text())
    # student profile
    pg.locator('#mg tbody tr[data-s] a').first.click();pg.wait_for_timeout(1500)
    pg.fill('#nb','Very focused in the enzymes practical; asked good questions.');pg.click('#nf button');pg.wait_for_timeout(900)
    pg.select_option('#nk','parent');pg.fill('#nb','Spoke with mother at parents evening about revision plan.');pg.click('#nf button');pg.wait_for_timeout(900)
    pg.click('#rdr');pg.wait_for_timeout(400);print(pg.input_value('#rtx')[:600]);pg.click('#rsv');pg.wait_for_timeout(900)
    pg.screenshot(path='/tmp/as2.png',full_page=True)
    # student view
    pg.click('#out');pg.wait_for_timeout(800)
    pg.evaluate("""(()=>{const K='triad-demo-db';const db=JSON.parse(localStorage.getItem(K));db.me='demo-s0';localStorage.setItem(K,JSON.stringify(db));})()""");pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(1200);pg.evaluate("location.hash='#me'");pg.wait_for_timeout(1500)
    print('student sees notes?', 'parents evening' in pg.content(), 'Mock exam' in pg.content(), 'Lost most' in pg.content())
    pg.screenshot(path='/tmp/as3.png',full_page=True)
    print(errs);b.close()
