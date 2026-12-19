# Misconceptions: the same wrong number from two students is listed
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));const q=window.CHAPTERS.find(c=>c.id==='p1').questions.find(q=>q.ty==='num');
     ['demo-s1','demo-s2'].forEach((u,k)=>d.attempts.push({id:'mx'+k,user_id:u,chapter:'p1',question_id:q.id,got:0,out_of:1,first_try:true,kind:'s',mode:'practice',answer:4.6,created_at:new Date().toISOString()}));
     localStorage.setItem('triad-demo-db',JSON.stringify(d));}""")
    pg.reload();pg.wait_for_timeout(2000)
    pg.click('.tabs [data-t="progress"]');pg.wait_for_timeout(600);pg.click('.stabs [data-t="misc"]');pg.wait_for_timeout(2000)
    t=pg.locator('#tb').inner_text();print(t[-400:])
    assert 'Same wrong answer on typed' in t and '“4.6”' in t
    assert not errs, errs
    print('t80 ok');b.close()
