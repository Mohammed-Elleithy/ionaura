# Classroom helpers: starter, groups, catch-up (teacher, student, parent), questions for parents.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1200,390):
        pg=b.new_page(viewport={'width':w,'height':860});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate;side=lambda:J("document.documentElement.scrollWidth-innerWidth")
        def role(i): J("document.getElementById('out')&&document.getElementById('out').click()");pg.wait_for_selector(i);pg.click(i);pg.wait_for_timeout(1700)
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);J("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500);role('#dT')
        pg.click('#startb');pg.wait_for_selector('.sto');seen=set()
        for i in range(5):
            assert f'{i+1} / 5' in pg.inner_text('.sth'),(i,pg.inner_text('.stc')[:300]);assert not pg.locator('.sto .ok').count();q=pg.inner_text('.stq h2');assert q not in seen;seen.add(q)
            if i==1: pg.click('#sts');assert pg.inner_text('.stq h2') not in seen-{q}
            pg.click('#stg') if i%2 else pg.keyboard.press('ArrowRight');assert pg.locator('.sto .ok').count()==1
            if i==2: pg.screenshot(path=f'/tmp/t123_{w}s.png')
            pg.click('#stg')
        assert 'Starter finished' in pg.inner_text('.stc');pg.click('#stx');assert not pg.locator('.pickov').count()
        pg.click('#pickb');pg.wait_for_timeout(300);pg.click('#pkg');pg.wait_for_selector('.ggs');names=pg.locator('.ggs span').all_inner_texts();assert len(names)==len(set(names))>=5
        pg.select_option('#ggn','2');pg.select_option('#ggm','same');assert len(pg.locator('.ggs span').all_inner_texts())==len(names);pg.screenshot(path=f'/tmp/t123_{w}g.png');pg.click('#ggb');assert not pg.locator('.pickov').count()
        # catch-up
        pg.click('[data-t="tplan"]');pg.wait_for_selector('#cuf');pg.click('#cuf .btn.p');assert 'who was away' in pg.inner_text('#cum')
        me=J("(()=>{const l=[...document.querySelectorAll('.cust label')];return l.map(x=>x.textContent.trim())})()")
        for x in pg.locator('.cust input').all(): x.check()
        o=pg.locator('#cul option');pg.select_option('#cul',index=min(3,o.count()-1));pg.click('#cuf .btn.p');pg.wait_for_timeout(500);t=pg.inner_text('#cubox');assert ' of ' in pg.inner_text('#cubox table'),t[-300:];assert side()<=1;pg.screenshot(path=f'/tmp/t123_{w}c.png',full_page=True)
        role('#dS');n=pg.locator('#today a[href^="#cu-"]').count()
        if n:
            pg.locator('#today a[href^="#cu-"]').first.click();pg.wait_for_selector('.cuv');t=pg.inner_text('.cuv');assert 'simple words' in t and 'Words to know' in t;assert side()<=1;pg.screenshot(path=f'/tmp/t123_{w}u.png',full_page=True)
        assert n>=1,me
        role('#dPa');pg.locator('a[href^="#child-"]').first.click();pg.wait_for_timeout(900);t=pg.inner_text('#app');assert pg.locator('.asks details').count()==3 and 'Missed lessons' in t,t[:900]
        if pg.locator('.asks summary').count(): pg.locator('.asks summary').first.click();assert 'A good answer' in pg.inner_text('.asks');pg.locator('.asks').scroll_into_view_if_needed();pg.screenshot(path=f'/tmp/t123_{w}p.png')
        assert side()<=1;assert not errs,errs
    print('t123 ok')
