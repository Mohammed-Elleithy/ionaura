# Weekly homework plan: one homework a week, new topic + revision, holidays skipped, no question twice, scheduled
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(300);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dT');pg.wait_for_timeout(1500)
    n0=pg.evaluate("JSON.parse(localStorage.getItem('triad-demo-db')).homework.length")
    pg.click('[data-t="homework"]');pg.wait_for_selector('#nwp');pg.click('#nwp');pg.click('#wpg');assert 'at least one chapter' in pg.inner_text('#wpm')
    for s in pg.locator('#wpf summary').all(): s.click()
    for c in ('b5','b6','c4','p7','p8'): pg.check(f'[data-wp="{c}"]')
    brk=pg.evaluate("(window.IONAURA_CALENDAR||{breaks:[]}).breaks");print(brk[:3]);f=[x for x in brk if x['from']>='2027-02']
    pg.fill('#wpd','2027-01-15T20:00');pg.select_option('#wpw','2');pg.click('#wpg');pg.wait_for_selector('#wps');rows=pg.locator('#wpv tbody tr').count();assert rows==10,rows
    t=pg.inner_text('#wpv');print(t[:900]);pg.locator('[data-wl]').nth(1).click();assert pg.locator('.pvl li').count()>=10;pg.screenshot(path='/tmp/wp.png',full_page=True);a=pg.inner_text('.pvl');
    for _ in range(12):  # "New questions" never gives the same ones twice in a row
        pg.locator('[data-wn]').nth(1).click();z=pg.inner_text('.pvl');assert z!=a,'same questions again';a=z
    pg.locator('[data-wx]').nth(9).click();assert pg.locator('[data-wx]').count()==9
    pg.click('#wps');pg.wait_for_timeout(2500);H=pg.evaluate("JSON.parse(localStorage.getItem('triad-demo-db')).homework")[n0:];assert len(H)==9,len(H)
    ks=[k for h in H for k in h['question_ids']];assert len(ks)==len(set(ks));print([len(h['question_ids']) for h in H]);assert all(h['publish_at'] and 8<=len(h['question_ids'])<=18 for h in H)
    from datetime import datetime
    ds=[h['due_at'][:10] for h in H];print(ds);assert not any(x['from']<=d<=x['to'] for d in ds for x in brk);assert ds==sorted(ds)
    assert any(k.split('/')[0]!=H[4]['title'].split(': ')[1].split()[0].lower() for k in H[4]['question_ids'])
    assert not errs,errs;print('t110 ok');b.close()
