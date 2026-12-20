# Students without email: teacher creates accounts, cards open, student logs in with username + code (and via the QR link), wrong code refused
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1200,'height':900});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    pg.click('.tabs [data-t="students"]');pg.wait_for_timeout(1200)
    pg.click('#mgb');pg.wait_for_selector('#mgf')
    pg.fill('#mgn','Maria Silva\nJoão Pereira\n\n')
    with ctx.expect_page() as pop: pg.click('#mgf button.p')
    cards=pop.value;cards.wait_for_load_state();t=cards.locator('body').inner_text();assert 'Maria Silva' in t and 'João Pereira' in t and cards.locator('.q svg').count()==2, t[:300]
    cards.close();pg.wait_for_timeout(800)
    assert pg.locator('#mgpanel tbody tr').count()==2
    pg.screenshot(path='/tmp/mg_panel.png')
    M=pg.evaluate("()=>JSON.parse(localStorage.getItem('triad-demo-db')).managed");m=[x for x in M.values() if x['username'].startswith('maria')][0]
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.me=null;localStorage.setItem('triad-demo-db',JSON.stringify(d));}");pg.reload();pg.wait_for_timeout(1200)
    pg.click('#cardlog summary');pg.fill('#cdu',m['username']);pg.fill('#cdc','WRONG9');pg.click('#cdf button');pg.wait_for_timeout(600)
    assert 'Check your username' in pg.locator('#cdm').inner_text()
    pg.fill('#cdc',m['code'].lower());pg.click('#cdf button');pg.wait_for_timeout(2500)
    assert 'Maria' in pg.locator('body').inner_text()[:2000], pg.locator('body').inner_text()[:300]
    pg.evaluate("location.hash='#account'");pg.wait_for_timeout(1200);assert 'Login card' in pg.locator('#app').inner_text() and pg.locator('#pwx').count()==0
    # QR link
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.me=null;localStorage.setItem('triad-demo-db',JSON.stringify(d));}")
    pg.goto(f"file:///tmp/demo/index.html#card={m['username']}.{m['code']}");pg.wait_for_timeout(2500)
    assert 'Maria' in pg.locator('body').inner_text()[:2000]
    assert not errs, errs
    print('t91 ok');b.close()
