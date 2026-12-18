# Import marks from pasted spreadsheet cells into an assessment grid
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500);pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_timeout(2000)
    pg.click('#imx');pg.wait_for_timeout(200)
    pg.fill('#imt','Name\tQ1\tQ2\t3\tAbsent\tComment\nAisha K\t10\t9\t12\tno\tSuper work\nben t.\t5\t5\t5\t\t\nDev Patel\t\t\t\tyes\t\nZoe Nobody\t1\t1\t1\t\t')
    pg.click('#img');pg.wait_for_timeout(400)
    t=pg.locator('#imo').inner_text();print(t)
    assert 'Filled marks for 3' in t and 'Zoe Nobody' in t and 'capped' in t
    tr=pg.locator('#mg tr[data-s="demo-s0"]')
    assert tr.locator('.mk[data-i="0"]').input_value()=='10' and tr.locator('.mk[data-i="2"]').input_value()=='10'
    assert pg.locator('#mg tr[data-s="demo-s3"] .ab').is_checked()
    assert 'Super work' in pg.locator('#mg tr[data-c="demo-s0"] textarea').input_value()
    pg.click('#sv');pg.wait_for_timeout(500)
    tot=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return d.ares.find(r=>r.assessment_id==='demo-as2'&&r.student_id==='demo-s0').total})()")
    assert tot==29, tot
    assert not errs, errs
    print('t63 ok');b.close()
