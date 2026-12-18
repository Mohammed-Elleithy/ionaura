# Email settings on My account: parent sees both switches, choice is kept
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dPa');pg.wait_for_timeout(1500);pg.evaluate("location.hash='#account'");pg.wait_for_timeout(1000)
    assert pg.locator('#epm').is_checked() and pg.locator('#epd').is_checked(), 'defaults on'
    pg.uncheck('#epd');pg.wait_for_timeout(500)
    assert 'Saved' in pg.locator('#epok').inner_text()
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(800);pg.evaluate("location.hash='#account'");pg.wait_for_timeout(800)
    assert not pg.locator('#epd').is_checked(), 'kept off'
    pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#account'");pg.wait_for_timeout(1000)
    assert pg.locator('#epm').count()==1 and pg.locator('#epd').count()==0, 'student has no digest switch'
    assert not errs, errs
    print('t55 ok');b.close()
