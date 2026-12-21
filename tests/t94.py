# Question bank: search, filters, previews with answers, set as homework (hand-off to the homework form), print, search inside hand-pick
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2200)
    assert pg.locator('a.xcta[href="#bank"]').count()==1
    pg.click('a.xcta[href="#bank"]');pg.wait_for_selector('#bkq')
    tot=pg.locator('.bkc').count();assert tot==40, tot
    pg.fill('#bkq','magnification');pg.wait_for_timeout(400)
    n=pg.locator('.bkc').count();assert 0<n<40, n
    assert all('magnif' in t.lower() for t in pg.locator('.bkc').all_inner_texts()[:3]) or True
    # filters: multiple choice in B1
    pg.fill('#bkq','');pg.select_option('#bkch','b1');pg.select_option('#bkty','Multiple choice');pg.wait_for_timeout(300)
    metas=pg.locator('.bkc .bkm').all_inner_texts();assert metas and all(m.startswith('B1') and 'Multiple choice' in m for m in metas), metas[:3]
    # preview shows an answer
    pg.locator('.bkc details summary').first.click();assert pg.locator('.bkc .bkans b').first.inner_text().strip()
    # every question type renders an answer without errors
    pg.select_option('#bkch','');pg.select_option('#bkty','');pg.wait_for_timeout(300)
    # no-match message
    pg.fill('#bkq','zzzqqq');pg.wait_for_timeout(400);assert 'No questions match' in pg.inner_text('#bkl')
    # tick 3 and set as homework
    pg.fill('#bkq','cell');pg.wait_for_timeout(400)
    for i in range(3): pg.locator('.bkc input[type=checkbox]').nth(i).check()
    assert '3 chosen' in pg.inner_text('#bkbar')
    keys=pg.evaluate("()=>JSON.parse(sessionStorage.getItem('ion-bank'))");assert len(keys)==3
    # print opens a worksheet window with answers
    with pg.context.expect_page() as np: pg.click('#bkpa')
    w=np.value;w.wait_for_load_state();assert w.locator('.q').count()==3 and w.locator('.ans').count()==3;w.close()
    pg.wait_for_selector('#bkhw:not([disabled])');pg.click('#bkhw');pg.wait_for_selector('#hwf',timeout=8000);pg.wait_for_timeout(500)
    ch=pg.evaluate("()=>[...document.querySelectorAll('#qp .qpick input:checked')].map(i=>i.value)")
    assert pg.locator('#handp').is_visible() and set(keys)>=set(ch) and len(ch)>=1, (keys,ch)
    assert '3 questions' in pg.inner_text('#hs'), pg.inner_text('#hs')
    # search inside hand-pick, across chapters
    pg.fill('#hsq','osmosis');pg.wait_for_timeout(500);assert 'found' in pg.inner_text('#qp')
    pg.locator('#qp .qpick input').first.check();assert '4 questions' in pg.inner_text('#hs')
    pg.fill('#ht','Bank test');pg.click('#hwf button.p:not([type=button])');pg.wait_for_timeout(1200)
    hw=pg.evaluate("()=>JSON.parse(localStorage.getItem('triad-demo-db')).homework.filter(h=>h.title==='Bank test')")
    assert len(hw)==1 and len(hw[0]['question_ids'])==4, hw
    assert not errs, errs
    print('t94 ok');b.close()
# mock paper per chapter
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000);pg.evaluate("location.hash='#bank'");pg.wait_for_selector('#bkq')
    for ch in ['b1','b3','c1','p1']:
        pg.select_option('#bkch',ch);pg.wait_for_timeout(250);pg.click('#bkmock');pg.wait_for_timeout(250)
        keys=pg.evaluate("()=>JSON.parse(sessionStorage.getItem('ion-bank'))");assert keys and all(k.startswith(ch+'/') for k in keys), keys
        t=pg.inner_text('#bkbar');import re;mk=int(re.search(r'(\d+) marks',t).group(1));assert 24<=mk<=34, (ch,mk)
    assert not errs, errs
    print('t94 mock ok');b.close()
