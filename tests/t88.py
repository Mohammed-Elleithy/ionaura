# Ionaura Challenge: host creates a game, demo players join and answer, results and follow-up homework; player screen
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000);pg.click('a[href="#live"]');pg.wait_for_timeout(1200)
    pg.click('[data-gm="boss"]');pg.click('[data-gm="quickfire"]')
    pg.locator('[data-gch="b1"]').check();pg.select_option('#gnames','nick');pg.select_option('#gn','10');pg.select_option('#gt','15');pg.uncheck('#gcov')
    pg.click('#gsf button.p');pg.wait_for_timeout(1500)
    code=pg.locator('.gcode').first.inner_text().strip();print('code',code);assert len(code)==6
    pg.click('#gbots');pg.wait_for_timeout(500)
    assert pg.locator('.gplayers span').count()==5
    pg.screenshot(path='/tmp/g_lobby.png')
    pg.click('#gstart');pg.wait_for_timeout(4000)
    assert 'Question 1 of 10' in pg.locator('.ghead').inner_text()
    pg.screenshot(path='/tmp/g_q.png')
    for k in range(10):
        pg.wait_for_selector('#gnext',timeout=25000)
        if k==0: pg.screenshot(path='/tmp/g_rev.png')
        pg.click('#gnext');pg.wait_for_timeout(300)
    pg.wait_for_timeout(1200)
    t=pg.locator('#app').inner_text();print(t[:300].replace('\n',' | '))
    assert 'Results' in t and 'players' in t
    pg.screenshot(path='/tmp/g_end.png')
    if pg.locator('#gfollow').count():
        pg.click('#gfollow');pg.wait_for_timeout(600);assert 'Follow-up homework set' in pg.locator('#gfm').inner_text()
    n=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return [(d.gres||[]).length,(d.games||[])[0].state]})()");print(n);assert n==[5,'ended']
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(800);pg.evaluate("location.hash='#live'");pg.wait_for_timeout(1200);assert 'Recent games' in pg.locator('#app').inner_text()
    # player screen driven by a fake host on the same channel
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1')")
    pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.games.push({id:'gx',code:'PLAY22',mode:'streak',host_id:'demo-teacher',state:'lobby',settings:{n:2,t:20},created_at:new Date().toISOString()});localStorage.setItem('triad-demo-db',JSON.stringify(d));}""")
    pg.reload();pg.wait_for_timeout(1200);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#play'");pg.wait_for_timeout(800)
    pg.fill('#gjc','play22');pg.click('#gjf button');pg.wait_for_timeout(1200)
    assert pg.locator('.avgrid button').count()==24
    pg.click('[data-av="7"]');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/g_avatar.png');pg.click('#gjgo');pg.wait_for_timeout(800)
    assert "You're in" in pg.locator('#app').inner_text()
    pg.evaluate("()=>{window.__h=new BroadcastChannel('ionaura-game-PLAY22');window.__got=[];__h.onmessage=e=>__got.push(e.data);__h.postMessage({t:'q',i:0,q:{p:'Which gas do plants take in for photosynthesis?',o:['Oxygen','Carbon dioxide','Nitrogen','Hydrogen']},left:20000,n:2});}")
    pg.wait_for_timeout(500);pg.click('[data-gc="1"]');pg.wait_for_timeout(400)
    got=pg.evaluate("window.__got.map(m=>m.t).join(',')");print(got);assert 'ans' in got
    me=pg.evaluate("JSON.parse(localStorage.getItem('triad-demo-db')).me")
    pg.evaluate(f"()=>__h.postMessage({{t:'rev',to:'{me}',i:0,a:1,mine:1,pts:100,score:100,streak:1,ex:'Plants take in carbon dioxide.'}})");pg.wait_for_timeout(400)
    assert 'Correct' in pg.locator('#app').inner_text()
    pg.screenshot(path='/tmp/g_player.png')
    assert not errs, errs
    print('t88 ok');b.close()
