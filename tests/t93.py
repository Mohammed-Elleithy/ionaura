# Reading settings, extra time (access arrangements), random student picker, exit ticket
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2200)
    # picker
    pg.click('#pickb');pg.wait_for_timeout(2500);n1=pg.locator('#pickn').inner_text();assert n1 and pg.locator('#pickn.done').count()==1
    pg.click('#pkagain');pg.wait_for_timeout(2500);n2=pg.locator('#pickn').inner_text();assert n2!=n1, (n1,n2)
    pg.click('#pkx')
    # exit ticket
    pg.click('#exitb');pg.select_option('#etn','3');pg.click('#etf button.p');pg.wait_for_timeout(1500)
    hw=pg.evaluate("()=>JSON.parse(localStorage.getItem('triad-demo-db')).homework.filter(h=>h.title.startsWith('Exit ticket'))")
    assert len(hw)==1 and len(hw[0]['question_ids'])==3, hw
    # extra time for the demo student: set it on their report, then a timed homework shows more minutes
    sid=pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return Object.entries(d.users).find(([k,u])=>u.role==='student'&&k!=='demo-you'&&u.class_id)[0]}")
    pg.evaluate(f"location.hash='#st-{sid}'");pg.wait_for_selector('#accs');pg.click('#accs [data-v="50"]');pg.click('#accok');pg.wait_for_timeout(400)
    assert pg.evaluate(f"()=>JSON.parse(localStorage.getItem('triad-demo-db')).acc['{sid}'].extra_time_pct")==50
    # reading settings
    pg.evaluate("location.hash='#account'");pg.wait_for_selector('#axbox');pg.click('#axbox [data-ax="size"] [data-v="xl"]');pg.click('#axbox [data-ax="calm"] [data-v="1"]')
    assert pg.evaluate("document.documentElement.classList.contains('ax-xl')&&document.documentElement.classList.contains('ax-calm')")
    pg.reload();pg.wait_for_timeout(1200);assert pg.evaluate("document.documentElement.classList.contains('ax-xl')")
    pg.click('#axbox [data-ax="size"] [data-v=""]') if pg.locator('#axbox').count() else None
    assert not errs, errs
    print('t93 ok');b.close()
