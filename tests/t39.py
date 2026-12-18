from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1150,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600)
    pg.click('#tR');pg.click('[data-r="teacher"]');pg.wait_for_timeout(200);print('labels',pg.locator('#emL').inner_text(),pg.locator('#snW').is_visible(),pg.locator('#ccW').is_visible())
    pg.fill('#nm','Test Teacher');pg.fill('#em','t@gmail.com');pg.fill('#pw','password123');pg.fill('#sn','My School');pg.click('#go');pg.wait_for_timeout(400);print('generic:',pg.locator('#am').inner_text()[:90])
    pg.screenshot(path='/tmp/su.png')
    # teacher: pending students
    pg.click('#dT');pg.wait_for_timeout(1200);print('pending box:',pg.locator('.pend').inner_text()[:120].replace('\n',' | ') if pg.locator('.pend').count() else 'none')
    pg.locator('.prow [data-ok="1"]').first.click();pg.wait_for_timeout(1000);print('students now',pg.locator('table.rt tbody tr').count(),'pend',pg.locator('.pend').count())
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dSc');pg.wait_for_timeout(2500)
    print(pg.locator('.hero h1').inner_text(),'|',pg.locator('#nav').inner_text().replace('\n',' '))
    pg.screenshot(path='/tmp/sch.png',full_page=True)
    pg.locator('[data-t] [data-ok="1"]').first.click();pg.wait_for_timeout(1500);print('teachers',pg.locator('[data-rm]').count())
    pg.locator('#sov a').first.click();pg.wait_for_timeout(2500);print(pg.locator('.hero h1').inner_text(),pg.locator('.hero p').inner_text())
    # student join -> pending
    pg.evaluate("location.hash=''");pg.click('#out');pg.wait_for_timeout(600)
    pg.evaluate("(()=>{const K='triad-demo-db';const db=JSON.parse(localStorage.getItem(K));db.users['demo-new']={email:'n@x.com',name:'New Kid',role:'student',class_id:null};db.me='demo-new';localStorage.setItem(K,JSON.stringify(db));})()");pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(1200)
    pg.fill('#jc','DEMO10');pg.click('#jf button');pg.wait_for_timeout(1200);print('student:',pg.locator('.hero p').first.inner_text(),'|',pg.locator('.psum').first.inner_text()[:100])
    print(errs);b.close()
