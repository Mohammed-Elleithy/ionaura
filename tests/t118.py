# Curriculum page (teacher and student): subjects, chapters, topics, search, set as homework. House points with reasons and ready comments: teacher gives, student and parent see them, totals, school list.
from playwright.sync_api import sync_playwright
import os
SH=os.environ.get('SHOT','/tmp/t118_')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    go=lambda h:(pg.evaluate(f"location.hash='{h}'"),pg.wait_for_timeout(700))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600)
    def role(r):
        if pg.locator('#out').count(): pg.evaluate("document.getElementById('out').click()")
        pg.wait_for_selector(r);pg.click(r);pg.wait_for_timeout(1500)
    role('#dS');role('#dT');assert pg.locator('.curhome [data-curgo]').count()==3;assert pg.locator('#nav a[href="#learn"] .nlb').is_visible();assert pg.evaluate("document.querySelector('header.top').offsetHeight")<80;pg.screenshot(path=SH+'home.png')
    pg.click('[data-curgo="Chemistry"]');pg.wait_for_selector('.curch');n=pg.locator('.curch').count();assert n>=12 and 'Chemistry' in pg.inner_text('[data-cs][aria-selected="true"]')
    pg.locator('.curch summary').first.click();assert pg.locator('.curch[open] .curt a').count()>=3;pg.screenshot(path=SH+'cur.png')
    tot=0
    for s in ['Biology','Chemistry','Physics']: pg.click(f'[data-cs="{s}"]');tot+=pg.locator('.curch').count()
    assert tot==36,tot
    pg.fill('#curq','osmosis');assert pg.locator('.curch').count()>=1 and pg.locator('.curt .hit').count()>=1;pg.fill('#curq','zzzz');assert 'Nothing found' in pg.inner_text('#curl')
    pg.fill('#curq','osmosis');pg.locator('.curt .hit').first.click();pg.wait_for_selector('#eng .qcard');assert 'Curriculum' in pg.inner_text('.back');pg.click('.back');pg.wait_for_selector('.curch')
    pg.fill('#curq','');pg.click('[data-cs="Physics"]');pg.locator('.curch summary').nth(1).click();pg.locator('.curch[open] a[href^="#bank-"]').click();pg.wait_for_selector('#bkch');assert pg.input_value('#bkch')=='p2',pg.input_value('#bkch')
    # every topic link opens questions
    go('#learn');L=[]
    for s in ['Biology','Chemistry','Physics']: pg.click(f'[data-cs="{s}"]');L+=pg.eval_on_selector_all('.curt a','x=>x.map(a=>a.getAttribute("href"))')
    print(len(L),'links');assert len(L)>200
    for h in L[::9]: go(h);assert pg.locator('#eng .qcard,.lsteps,.labt,.hero').count()>=1 and pg.locator('#app .err').count()==0,h
    # give house points
    go('#home');pg.wait_for_selector('#houb');pg.click('#houb');pg.wait_for_selector('.behd');assert pg.locator('.behrs button').count()==15
    pg.click('#bok');assert 'at least one student' in pg.inner_text('#berr');pg.click('#bsall');assert pg.locator('[data-bs][aria-pressed="false"]').count()==0;pg.click('#bsall')
    pg.click('[data-bs="demo-you"]');pg.click('.behrs button:has-text("Excellent practical work")');assert pg.locator('#bpts [aria-pressed="true"]').inner_text()=='2';pg.locator('.bcm button').first.click();assert 'took careful readings' in pg.input_value('#bnote');pg.screenshot(path=SH+'give.png')
    pg.click('#bok');pg.wait_for_selector('.behl.hou');assert 'took careful readings' in pg.inner_text('.behl');pg.screenshot(path=SH+'tab.png')
    pg.click('[data-t="students"] >> nth=0');pg.wait_for_selector('[data-st="demo-you"]');hp=pg.locator('[data-st="demo-you"] td').nth(1).inner_text();print('hp',hp);assert int(hp)>=4
    # behaviour has ready comments too
    pg.click('#behb');pg.click('.behrs button:has-text("Using a phone")');assert 'phone' in pg.inner_text('.bcm').lower();pg.click('#bno')
    role('#dS');go('#me');assert 'took careful readings' in pg.inner_text('#houx') and 'Take back' not in pg.inner_text('#houx');assert 'from your teachers' in pg.inner_text('#strip');pg.screenshot(path=SH+'me.png',full_page=True)
    go('#learn');assert pg.locator('.curch').count()>=9;pg.locator('.curch summary').first.click();pg.locator('.curt a').first.click();pg.wait_for_selector('#eng .qcard')
    role('#dPa');go('#child-demo-you');assert 'took careful readings' in pg.inner_text('#houx')
    # the parent reads the ready comment in Portuguese
    pg.evaluate("localStorage.setItem('ion-lang','pt')");pg.reload();pg.wait_for_timeout(1800);assert 'leituras' in pg.inner_text('#houx'),pg.inner_text('#houx')
    pg.evaluate("localStorage.setItem('ion-lang','en')");pg.reload();pg.wait_for_timeout(1500)
    role('#dSc');pg.wait_for_selector('#hhl',state='attached');pg.locator('#hous summary').click();assert '|' in pg.input_value('#hhl');pg.fill('#hhl','Star of the week, 3 | Our star of the week!\nTidy desk, 1');pg.click('#hhs');pg.wait_for_timeout(300);assert 'Saved' in pg.inner_text('#hhm')
    role('#dT');pg.click('#houb');pg.wait_for_selector('.behd');assert pg.locator('.behrs button').count()==3;pg.click('.behrs button:has-text("Star")');assert 'Our star of the week!' in pg.inner_text('.bcm')
    pg.click('#bno');pg.set_viewport_size({'width':390,'height':800});go('#learn');assert not pg.evaluate("document.documentElement.scrollWidth>innerWidth+1");pg.locator('.curch summary').first.click();pg.screenshot(path=SH+'phone.png');go('#home');pg.wait_for_timeout(600);assert not pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
    assert not errs,errs;print('t118 ok')
