# "I don't understand": the student sees the notice, the teacher sees the question, can set it as homework and mark it as explained
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html'
    def role(r): pg.evaluate("()=>{location.hash='#home'}");pg.wait_for_timeout(300);pg.click('#drs');pg.wait_for_timeout(900);pg.click(r);pg.wait_for_timeout(1800)
    pg.goto(U);pg.wait_for_timeout(300);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    pg.evaluate("location.hash='#ch-b1~mag'");pg.wait_for_selector('#huh');q=pg.inner_text('.qcard h3, #eng h3').strip();pg.click('#huh');pg.wait_for_selector('.kbd');assert 'Your teacher can see' in pg.inner_text('.knt');pg.click('[data-k="1"]');assert pg.locator('.knt').count()==0
    pg.wait_for_timeout(400);assert pg.evaluate("JSON.parse(localStorage.getItem('triad-demo-db')).conf.length")==1
    role('#dT');pg.click('[data-t="progress"]');pg.wait_for_timeout(900);pg.click('[data-t="puz"]');pg.wait_for_selector('[data-pz]');n=pg.locator('[data-pz]').count();t=pg.inner_text('#tb');assert n==4 and 'Hardest topics' in t,(n,t);print(n,q[:60])
    k=pg.evaluate("(()=>{const x=JSON.parse(localStorage.getItem('triad-demo-db')).conf[0];return x.chapter+'/'+x.question_id})()");c=pg.locator(f'[data-pz="{k}"]');assert c.count()==1 and 'You' in c.inner_text();assert pg.locator('[data-pz]').first.get_attribute('data-pz').startswith('b1/')
    c.locator('summary').click();pg.screenshot(path='/tmp/puz.png',full_page=True)
    c.locator('[data-pd]').click();pg.wait_for_timeout(500);assert pg.locator('[data-pz]').count()==3
    pg.locator('[data-pc]').nth(0).check();pg.locator('[data-pc]').nth(1).check();pg.click('#pzhw');pg.wait_for_timeout(1500);assert pg.locator('#hf form, #hf .hwf').count()>=1;pg.screenshot(path='/tmp/puz2.png')
    assert not errs,errs;print('t107 ok');b.close()
