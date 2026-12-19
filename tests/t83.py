# Timed homework: start screen, countdown, auto hand-in when time is up
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    pg.click('.tabs [data-t="homework"]');pg.wait_for_timeout(800);pg.click('#nh');pg.wait_for_timeout(500)
    pg.fill('#ht','Timed quiz');pg.fill('#htl','2');pg.locator('[data-wch="b1"]').check();pg.click('#gen');pg.wait_for_timeout(500);pg.click('#hwf button.p >> nth=-1');pg.wait_for_timeout(1500)
    assert '⏱ 2 min' in pg.locator('.hwl').inner_text()
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(1500)
    hid=pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));const h=d.homework.find(x=>x.title==='Timed quiz');d.users[d.me].class_id=h.class_id;localStorage.setItem('triad-demo-db',JSON.stringify(d));localStorage.setItem('ion-tour-done','1');return h.id}""")
    pg.reload();pg.wait_for_timeout(1500);pg.evaluate(f"location.hash='#hw-{hid}'");pg.wait_for_timeout(1500)
    assert pg.locator('#tst').count()==1
    pg.click('#tst');pg.wait_for_timeout(1500)
    t=pg.locator('#tlim').inner_text();print(t);assert 'left' in t
    pg.evaluate(f"()=>{{const k=Object.keys(localStorage).find(k=>k.startsWith('ion-hwt-'));localStorage.setItem(k,String(Date.now()-125000));}}")
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(800);pg.evaluate(f"location.hash='#hw-{hid}'");pg.wait_for_timeout(3500)
    sub=pg.evaluate(f"""()=>{{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return (d.subs||d.submissions||[]).filter(s=>s.homework_id==='{hid}').length}}""")
    print('subs',sub, pg.url);assert sub==1
    assert not errs, errs
    print('t83 ok');b.close()
