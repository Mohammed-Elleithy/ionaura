# The app: bottom menu for each role on a phone, More sheet, Get the app page, offline bar, answers and homework kept offline and sent later
from playwright.sync_api import sync_playwright
import os
SH=os.environ.get('SHOT','/tmp/t113_')
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':390,'height':800},has_touch=True);pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html';pg.goto(U);pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(700)
    assert pg.locator('#bnav').count()==0
    want={'dS':['Home','Curriculum','Homework','Messages','More'],'dT':['Classes','Curriculum','Questions','Messages','More'],'dPa':['Home','Calendar','Messages','Account','More'],'dSc':['School','Library','Calendar','Account','More']}
    for r,w in want.items():
        pg.click('#'+r);pg.wait_for_selector('#bnav');pg.wait_for_timeout(1800)
        got=[t.strip() for t in pg.locator('#bnav .bt').all_inner_texts()];assert got==w,(r,got)
        assert not pg.locator('#nav').is_visible();pg.screenshot(path=SH+r+'.png')
        assert pg.locator('#getcard').count()==1,r
        for a in pg.eval_on_selector_all('#bnav a','x=>x.map(a=>a.getAttribute("href"))'):
            pg.click(f'#bnav a[href="{a}"]');pg.wait_for_timeout(900)
            assert pg.locator(f'#bnav a[href="{a}"].on').count()==1,(r,a);assert pg.locator('#app .err').count()==0,(r,a,pg.inner_text('#app .err'))
            assert not pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"),(r,a)
        pg.click('#bmoreb');assert pg.locator('.bms').is_visible();pg.screenshot(path=SH+r+'_more.png')
        for a in pg.eval_on_selector_all('.bmg a','x=>x.map(a=>a.getAttribute("href"))'):
            if pg.locator('#bmore').count()==0: pg.evaluate("location.hash='#home'");pg.wait_for_timeout(500);pg.click('#bmoreb')
            pg.click(f'.bmg a[href="{a}"]');pg.wait_for_timeout(800);assert pg.locator('#bmore').count()==0;assert pg.locator('#app .err').count()==0,(r,a)
        pg.evaluate("location.hash='#home'");pg.wait_for_timeout(500);pg.click('#bmoreb');pg.keyboard.press('Escape');assert pg.locator('#bmore').count()==0
        pg.click('#bmoreb');pg.click('.bmo');pg.wait_for_selector('#dS');assert pg.locator('#bnav').count()==0
    # get the app page; card can be dismissed
    pg.click('#dS');pg.wait_for_selector('#getcard');pg.click('#gcx');assert pg.locator('#getcard').count()==0
    pg.evaluate("location.hash='#getapp'");pg.wait_for_selector('.gsteps');assert pg.locator('#gqr svg').count()==1;assert not pg.locator('#ginst').is_visible()
    pg.evaluate("()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__p=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e);}");pg.click('#ginst');assert pg.evaluate("window.__p")==1
    pg.screenshot(path=SH+'app.png',full_page=True)
    # offline: bar, answers wait on the device, count straight away, and are sent once
    n0=pg.evaluate("TriadDB_n=()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage.getItem(k)).attempts}catch(e){return 0}}))).attempts.length,TriadDB_n()")
    cx.set_offline(True);pg.wait_for_timeout(300);assert 'You are offline' in pg.inner_text('#offbar')
    pg.evaluate("location.hash='#ch-b1'");pg.wait_for_selector('#eng button');pg.wait_for_timeout(600);pg.screenshot(path=SH+'off.png')
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(500)
    q=pg.evaluate("()=>localStorage.getItem('triad-outbox')");assert q in(None,'[]'),q
    pg.evaluate("location.hash='#ch-b1'");pg.wait_for_timeout(800)
    # answer the first multiple-choice question
    for i in range(12):
        o=pg.locator('#eng .opts button')
        if o.count(): o.nth(i%o.count()).click();pg.wait_for_timeout(300);c=pg.locator('#chk');(c.first.click() if c.count() and c.first.is_enabled() else None);pg.wait_for_timeout(500)
        if pg.evaluate("JSON.parse(localStorage.getItem('triad-outbox')||'[]').length"):break
    w=pg.evaluate("JSON.parse(localStorage.getItem('triad-outbox'))");assert len(w)>=1 and w[0]['u'] and w[0]['r']['question_id'] and w[0]['t'],w
    assert pg.evaluate("TriadDB_n()")==n0
    cx.set_offline(False);pg.wait_for_timeout(3000);assert pg.locator('#offbar').count()==0;assert pg.evaluate("localStorage.getItem('triad-outbox')")=='[]'
    n1=pg.evaluate("TriadDB_n()");assert n1==n0+len(w),(n0,n1,len(w))
    # an answer waiting for another student on the same device is never sent as this one
    pg.evaluate("localStorage.setItem('triad-outbox',JSON.stringify([{k:'z',u:'someone-else',t:Date.now(),r:{chapter:'b1',question_id:'x',got:1,out_of:1}}]))");pg.reload();pg.wait_for_timeout(2500)
    assert pg.evaluate("TriadDB_n=()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage.getItem(k)).attempts}catch(e){return 0}}))).attempts.length,TriadDB_n()")==n1;assert 'someone-else' in pg.evaluate("localStorage.getItem('triad-outbox')")
    pg.evaluate("localStorage.setItem('triad-outbox','[]')")
    # exam room hides the menu; desktop keeps the top menu
    pg.evaluate("document.body.classList.add('sitting')");assert not pg.locator('#bnav').is_visible();pg.evaluate("document.body.classList.remove('sitting')")
    pg.set_viewport_size({'width':1200,'height':800});assert pg.locator('#nav').is_visible() and not pg.locator('#bnav').is_visible()
    assert not errs,errs;print('t113 OK')
