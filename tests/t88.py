# Ionaura Challenge 2 (host): setup with chapter chips and covered topics, instant create, lobby, demo players, live board, end screen
from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000);pg.evaluate("location.hash='#live'");pg.wait_for_timeout(1200)
    pg.screenshot(path='/tmp/c2_setup.png',full_page=True)
    pg.click('#gcreate');pg.wait_for_timeout(300);assert 'Tap at least one chapter' in pg.locator('#gsm').inner_text()
    pg.click('[data-gch="b1"]');pg.wait_for_timeout(200);assert pg.locator('[data-gch="b1"]').get_attribute('aria-pressed')=='true'
    assert 'questions ready' in pg.locator('#gqn').inner_text()
    pg.click('[data-gm="treasure"]');pg.click('[data-seg="mins"] [data-v="3"]')
    t0=time.time();pg.click('#gcreate');pg.wait_for_selector('.g2code',timeout=3000);print('create took',round(time.time()-t0,2),'s')
    code=pg.locator('.g2code').inner_text().strip();assert len(code)==6
    assert pg.locator('#g2start').is_disabled()
    pg.click('#g2bots');pg.wait_for_timeout(2500);n=pg.locator('.lobp').count();print('lobby',n);assert n==6
    pg.screenshot(path='/tmp/c2_lobby.png')
    pg.click('#g2start');pg.wait_for_timeout(9000)
    assert pg.locator('.g2board li').count()>=3, pg.locator('#app').inner_text()[:300]
    pg.screenshot(path='/tmp/c2_live.png')
    feed=pg.locator('#g2fl li').count();print('feed',feed)
    pg.click('#g2end');pg.click('#g2end');pg.wait_for_timeout(2500)
    t=pg.locator('#app').inner_text();assert 'Results' in t and 'All players' in t, t[:300]
    pg.screenshot(path='/tmp/c2_end.png')
    pg.click('#gagain');pg.wait_for_selector('.g2code',timeout=3000);c2=pg.locator('.g2code').inner_text().strip();assert c2!=code, 'play again should make a new game'
    pg.click('#g2bots');pg.wait_for_timeout(1700);pg.click('#g2start');pg.wait_for_timeout(3000);pg.click('#g2end');pg.click('#g2end');pg.wait_for_timeout(2500)
    pg.click('#gnew');pg.wait_for_timeout(1500);assert pg.locator('#gcreate').count()==1 and pg.locator('[data-gch="b1"]').get_attribute('aria-pressed')=='true'
    assert not errs, errs
    print('t88 ok');b.close()
