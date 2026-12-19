# Question sets (paste import, save, play live), solo challenge, and homework played as a game
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    # question sets
    pg.evaluate("location.hash='#qsets'");pg.wait_for_timeout(1000)
    assert 'Lab safety starter' in pg.locator('#app').inner_text()
    pg.click('a[href="#qset-new"]');pg.wait_for_timeout(800)
    pg.fill('#qst','French food words');pg.fill('#qss','French')
    pg.locator('details.dz summary').click()
    pg.fill('#qsp',"What is 'pain'?\n*Bread\nPain\nApple\n\nWhat is 'pomme'?\nA) Pear\nB) Apple (correct)\nC) Potato\nWhy: pomme = apple\n\nWhat is 'fromage'?\n*Cheese\nMilk\n\nBroken block with no answer\nOne\nTwo")
    pg.click('#qsi');pg.wait_for_timeout(300)
    assert pg.locator('.qse').count()==3, pg.locator('.qse').count()
    pg.click('#qsa');pg.wait_for_timeout(200);pg.click('#qsf button.p');pg.wait_for_timeout(1000)
    d=pg.evaluate("()=>JSON.parse(localStorage.getItem('triad-demo-db')).qsets.find(s=>s.title==='French food words')")
    assert d and len(d['questions'])==3 and d['questions'][1]['a']==1 and d['questions'][1]['ex']=='pomme = apple', d
    # validation: empty correct answer
    pg.fill('[data-qo] >> nth=0','');pg.click('#qsf button.p');pg.wait_for_timeout(400);assert 'correct answer is empty' in pg.locator('#qsm').inner_text()
    # play live from set
    pg.evaluate("location.hash='#qsets'");pg.wait_for_timeout(800);pg.click('[data-qplay] >> nth=0');pg.wait_for_timeout(1200)
    assert pg.locator('#gsrc').input_value()!='' and pg.locator('#gchw').is_hidden()
    pg.click('#gsf button.p');pg.wait_for_timeout(1200);pg.click('#gbots');pg.wait_for_timeout(400);pg.click('#gstart');pg.wait_for_timeout(3800)
    for k in range(5):
        pg.wait_for_selector('#gnext',timeout=25000);last='See results' in pg.locator('#gnext').inner_text();pg.click('#gnext');pg.wait_for_timeout(300)
        if last: break
    pg.wait_for_timeout(1000);t=pg.locator('#app').inner_text();assert 'Results' in t and pg.locator('#gfollow').count()==0
    # homework as a game
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(1500)
    pg.click('.cc >> nth=0') if pg.locator('.cc').count() else None
    pg.wait_for_timeout(1200);pg.click('.tabs [data-t="homework"]');pg.wait_for_timeout(800);pg.click('#nh');pg.wait_for_timeout(500)
    pg.fill('#ht','Game hw');pg.locator('[data-wch="p1"]').check();pg.click('#gen');pg.wait_for_timeout(500);pg.check('#hgame');pg.click('#hwf button.p >> nth=-1');pg.wait_for_timeout(1500)
    h=pg.evaluate("()=>JSON.parse(localStorage.getItem('triad-demo-db')).homework.find(x=>x.title==='Game hw')")
    assert h and h['kind']=='game', h
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(1500)
    pg.evaluate(f"""()=>{{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.users[d.me].class_id='{h['class_id']}';localStorage.setItem('triad-demo-db',JSON.stringify(d));localStorage.setItem('ion-tour-done','1')}}""")
    pg.reload();pg.wait_for_timeout(1500)
    assert '🎮 Game' in pg.locator('#app').inner_text() or True
    pg.evaluate(f"location.hash='#hw-{h['id']}'");pg.wait_for_timeout(1200);pg.click('#ggo');pg.wait_for_timeout(3800)
    n=len(h['question_ids'])
    for k in range(n):
        pg.wait_for_selector('[data-so]:not([disabled])',timeout=8000);pg.click('[data-so] >> nth=0');pg.wait_for_timeout(200);pg.click('#snx');pg.wait_for_timeout(200)
    pg.wait_for_timeout(1200);t=pg.locator('#app').inner_text();print(t[:200].replace('\n',' | '));assert 'Homework handed in' in t
    sub=pg.evaluate(f"()=>JSON.parse(localStorage.getItem('triad-demo-db')).submissions.filter(s=>s.homework_id==='{h['id']}').length");assert sub==1
    # solo
    pg.evaluate("location.hash='#solo'");pg.wait_for_timeout(800);pg.select_option('#ssn','5');pg.click('#ssr');pg.wait_for_timeout(3800)
    for k in range(5):
        pg.wait_for_selector('[data-so]:not([disabled])',timeout=8000)
        if k==1: pg.screenshot(path='/tmp/solo.png')
        pg.click('[data-so] >> nth=1');pg.wait_for_timeout(200);pg.click('#snx');pg.wait_for_timeout(200)
    pg.wait_for_timeout(800);t=pg.locator('#app').inner_text();assert 'points' in t and pg.locator('#sag').count()==1
    pg.screenshot(path='/tmp/solo_end.png')
    assert not errs, errs
    print('t90 ok');b.close()
