from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1150,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(1200)
    pg.screenshot(path='/tmp/shome.png',clip={'x':0,'y':0,'width':1150,'height':900})
    ids=pg.evaluate("window.PRACTICALS.map(p=>p.id)")
    if len(sys.argv)>1: k,n=map(int,sys.argv[1].split('/'));ids=ids[k-1::n]   # e.g. "1/3" does a third of the practicals
    for pid in ids:
        pg.evaluate(f"location.hash='#lab-{pid}'");pg.wait_for_timeout(500)
        pg.locator('[data-pr="0"]').click();pg.wait_for_timeout(150)
        pg.click('#lnext');
        n=pg.locator('[data-kit]').count()
        for k in range(n): pg.locator(f'[data-kit="{k}"]').click();pg.wait_for_timeout(40)
        pg.click('#lnext');m=pg.locator('[data-sh]').count()
        for k in range(m): pg.locator(f'[data-sh="{k}"]').click();pg.locator(f'[data-sc="{k}"]').click();pg.wait_for_timeout(40)
        pg.click('#lnext')
        n=pg.locator('[data-mv]').count()
        for _ in range(n): pg.click('#mdone');pg.wait_for_timeout(30)
        pg.click('#lnext');cnt=pg.evaluate(f"(()=>{{const p=window.PRACTICALS.find(x=>x.id==='{pid}');return [0,1,...p.vars.cv.map(()=>2)];}})()")
        for i,k in enumerate(cnt): pg.locator(f'[data-vi="{i}"]').click();pg.locator(f'[data-vb="{k}"]').click();pg.wait_for_timeout(30)
        pg.click('#lnext');pg.wait_for_timeout(400)
        if pid=='b4-temp': pg.screenshot(path='/tmp/lsim.png',full_page=True)
        pg.locator('#simok').count() and pg.click('#simok');pg.click('#lnext')
        rows=pg.locator('.rin');
        for k in range(min(rows.count(),40)): rows.nth(k).fill(str(k+1))
        pg.click('#resok');pg.click('#lnext');pg.wait_for_timeout(200)
        print(pid,pg.locator('.hero p').inner_text().split('·')[-1].strip())
        if pid=='b2-osm': pg.screenshot(path='/tmp/lend.png',full_page=True)
    pg.evaluate("location.hash='#lab-b3-food'");pg.wait_for_timeout(500);pg.click('[data-ls="2"]');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/lsaf.png',full_page=True)
    pg.click('[data-ls="6"]');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/lres.png',full_page=True)
    print(errs);b.close()
