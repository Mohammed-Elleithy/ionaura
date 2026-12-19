# Ionaura Challenge: Atom Race, Team Battle and Lab Mystery run to the end with demo players
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    for mode,check in [('race','Results'),('team','wins'),('mystery','Results')]:
        pg.evaluate("location.hash='#home'");pg.wait_for_timeout(600);pg.evaluate("location.hash='#live'");pg.wait_for_timeout(1200)
        pg.click(f'[data-gm="{mode}"]');pg.locator('[data-gch="p1"]').check();pg.select_option('#gn','10');pg.select_option('#gt','15');pg.uncheck('#gcov')
        if mode=='team': pg.select_option('#gteams','3')
        pg.click('#gsf button.p');pg.wait_for_timeout(1200);pg.click('#gbots');pg.wait_for_timeout(400);pg.click('#gstart');pg.wait_for_timeout(3800)
        for k in range(12):
            pg.wait_for_selector('#gnext',timeout=25000)
            if k==2: pg.screenshot(path=f'/tmp/g_{mode}.png')
            pg.wait_for_timeout(900 if mode=='mystery' else 100)
            last='See results' in pg.locator('#gnext').inner_text()
            pg.click('#gnext');pg.wait_for_timeout(250)
            if last: break
        pg.wait_for_timeout(1200);t=pg.locator('#app').inner_text();print(mode,t[:120].replace('\n',' | '))
        assert check in t, t[:300]
        if mode=='race': assert pg.locator('.gtrack .lane').count()==5
        if mode=='team': assert pg.locator('.gteams > div').count()==3
        if mode=='mystery':
            import re;sc=[int(x) for x in re.findall(r'\b(\d{3,4})\b',pg.locator('.gpod').inner_text())];assert any(x%100 for x in sc), sc
        pg.screenshot(path=f'/tmp/g_{mode}_end.png')
    assert not errs, errs
    print('t89 ok');b.close()
