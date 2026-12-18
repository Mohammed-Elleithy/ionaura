# Assessment rubric: "what earns the marks" saved per question and shown on feedback sheets
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500);pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_timeout(2000)
    pg.click('#ed');pg.wait_for_timeout(500)
    pg.fill('#aq [data-k="d"][data-i="0"]','1 mark for each correct organelle with its function')
    pg.click('#af button.p');pg.wait_for_timeout(1500)
    q=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return d.assess.find(a=>a.id==='demo-as2').questions[0]})()")
    assert q.get('d','').startswith('1 mark for each'), q
    assert 'organelle' in pg.locator('#mg thead th').nth(1).get_attribute('title')
    pg.evaluate("window.print=()=>{}");pg.click('#fbk');pg.wait_for_timeout(500)
    assert 'What earns the marks' in pg.locator('#fbsx').inner_text()
    assert not errs, errs
    print('t68 ok');b.close()
