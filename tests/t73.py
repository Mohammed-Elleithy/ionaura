# Parents' evening sheet for a student
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000);pg.evaluate("location.hash='#st-demo-s0'");pg.wait_for_timeout(2500)
    pg.evaluate("()=>{window.print=()=>{window.__printed=document.getElementById('pesx').innerText}}");pg.click('#pes');pg.wait_for_timeout(300)
    t=pg.evaluate("window.__printed");print(t[:400])
    assert "Parents' evening" in t and 'Talking points' in t and 'Agreed next steps' in t and 'December mock' in t
    assert not errs, errs
    print('t73 ok');b.close()
