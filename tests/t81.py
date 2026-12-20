# Homework level: Foundation only gives recall command words; Challenge gives explain/suggest or long answers
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    pg.click('.tabs [data-t="homework"]');pg.wait_for_timeout(800);pg.click('#nh');pg.wait_for_timeout(500)
    pg.locator('[data-wch="b1"]').check();pg.locator('[data-wch="p1"]').check();pg.wait_for_timeout(200)
    def run(lv,title):
        pg.fill('#ht',title);pg.select_option('#hlv',lv);pg.click('#gen');pg.wait_for_timeout(500);pg.click('#hwf button.p >> nth=-1');pg.wait_for_timeout(1200)
        return pg.evaluate("""(t)=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));const h=d.homework.find(x=>x.title===t);const Q={};window.CHAPTERS.forEach(c=>c.questions.forEach(q=>Q[c.id+'/'+q.id]=q));return h.question_ids.map(k=>Q[k]&&Q[k].cw||'')}""",title)
    f=run('f','LvF');print('f',set(f));assert f and set(f)<= {'Identify','State','Define'}
    pg.click('#nh');pg.wait_for_timeout(500);pg.locator('[data-wch="b1"]').check();pg.locator('[data-wch="p1"]').check()
    c=run('c','LvC');print('c',set(c));assert c and (set(c)-{'Identify','State','Define'}) and 'Identify' not in set(c) and 'Define' not in set(c)
    assert not errs, errs
    print('t81 ok');b.close()
