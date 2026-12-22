# Behaviour points: teacher gives and takes back; student and parent see their own; school sees totals and edits the reasons; never on leaderboards
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html'
    def role(r): pg.evaluate("()=>{location.hash='#home'}");pg.wait_for_timeout(300);pg.click('#drs');pg.wait_for_timeout(900);pg.click(r);pg.wait_for_timeout(1800)
    pg.goto(U);pg.wait_for_timeout(300);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500);role('#dT')
    pg.click('#behb');pg.wait_for_selector('.behd');pg.click('#bok');assert 'at least one student' in pg.inner_text('#berr')
    pg.click('[data-bs="demo-you"]');pg.locator('[data-bs]').nth(1 if pg.locator('[data-bs]').nth(0).get_attribute('data-bs')=='demo-you' else 0).click();pg.click('.behrs button:has-text("Unsafe in the lab")');assert pg.get_attribute('#bpts [data-v="3"]','aria-pressed')=='true'
    pg.fill('#bnote','Ran with a beaker');pg.screenshot(path='/tmp/beh1.png');pg.click('#bok');pg.wait_for_selector('.behl');assert pg.locator('.behl li:has-text("Unsafe in the lab")').count()==2;pg.screenshot(path='/tmp/beh2.png')
    r=pg.locator('.behl li:has-text("Unsafe in the lab")').filter(has_not_text='xx').first.locator('[data-bprm]');r.click();r.click();pg.wait_for_timeout(1200);assert pg.locator('.behl li.rm').count()==1
    # own reason
    pg.click('#behb');pg.click('[data-bs="demo-you"]');pg.click('[data-br=o]');pg.fill('#boti','Left the gas tap on');pg.click('#bpts [data-v="2"]');pg.click('#bok');pg.wait_for_timeout(1000)
    pg.evaluate("location.hash='#st-demo-you'");pg.wait_for_timeout(1500);assert 'Left the gas tap on' in pg.inner_text('#behx')
    role('#dS');pg.evaluate("location.hash='#me'");pg.wait_for_timeout(1500);t=pg.inner_text('#behx');assert 'Left the gas tap on' in t and 'Take back' not in t,t;assert pg.locator('#bgv1').count()==0;pg.screenshot(path='/tmp/beh3.png')
    lb=pg.locator('.lb').all_inner_texts();assert not any('ehaviour' in x for x in lb)
    role('#dPa');pg.evaluate("location.hash='#child-demo-you'");pg.wait_for_timeout(1500);assert 'Left the gas tap on' in pg.inner_text('#behx')
    role('#dSc');pg.wait_for_selector('#bhl',state='attached');assert 'times given this term' in pg.inner_text('#behs');pg.locator('#behs summary').click();pg.fill('#bhl','Late, 1\nPhone out, 2');pg.click('#bhs');pg.wait_for_timeout(400);assert 'Saved' in pg.inner_text('#bhm')
    role('#dT');pg.click('#behb');pg.wait_for_selector('.behd');assert pg.locator('.behrs button').count()==3 and 'Phone out' in pg.inner_text('.behrs')
    assert not errs,errs;print('t97 ok');b.close()
