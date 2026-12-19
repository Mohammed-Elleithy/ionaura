# Parent meeting request adds suggested times to the message
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dPa');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#new-msg'");pg.wait_for_timeout(1500)
    pg.click('#mtg summary');pg.locator('.mtt').first.fill('2027-01-12T17:30');pg.select_option('#mtk','Video call');pg.fill('#mta','science progress');pg.click('#mtgo');pg.wait_for_timeout(200)
    v=pg.locator('#nmb').input_value();print(v)
    assert v.startswith('Meeting request: science progress') and 'Video call' in v and '1.' in v
    assert not errs, errs
    print('t71 ok');b.close()
