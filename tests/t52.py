from playwright.sync_api import sync_playwright
U='file:///tmp/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1250,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append('PAGE '+str(e)))
    pg.goto(U);pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(1200)
    # inject wrong mcq answers for two students
    pg.evaluate("""()=>{const k=Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage[k]).classes}catch(e){}});const d=JSON.parse(localStorage[k]);const st=Object.entries(d.users).filter(([i,u])=>u.role==='student'&&u.class_id).slice(0,3);st.forEach(([i])=>d.attempts.push({id:Math.random(),user_id:i,chapter:'b1',question_id:'c1',got:0,out_of:1,first_try:true,kind:'s',mode:'practice',answer:'C',created_at:new Date().toISOString()}));localStorage[k]=JSON.stringify(d);}""")
    pg.reload();pg.wait_for_timeout(1200)
    pg.click('.tabs [data-t="progress"]');pg.wait_for_timeout(600)
    pg.click('.stabs [data-t="misc"]');pg.wait_for_timeout(1200);print('MISC:',pg.locator('#tb').inner_text()[:500].replace('\n',' | '))
    pg.click('.stabs [data-t="help"]');pg.wait_for_timeout(1500);print('HELP:',pg.locator('#tb').inner_text()[:700].replace('\n',' | '))
    pg.screenshot(path='/tmp/help.png',full_page=True)
    b2=pg.locator('#tb [data-gt]')
    if b2.count(): b2.first.click();pg.wait_for_timeout(1200);print('pers form open:',pg.locator('#pf').count())
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dPa');pg.wait_for_timeout(1200);pg.click('a[href^="#child-"]');pg.wait_for_timeout(1200)
    print('PARENT:',pg.locator('.psum').first.inner_text())
    print(errs);b.close()
