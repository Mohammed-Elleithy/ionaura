# Spaced review: a mistake fixed 4 days ago comes back; one fixed yesterday does not yet
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dS');pg.wait_for_timeout(1500)
    pg.evaluate("""(()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));const me=d.me;
     const uid=typeof me==='string'?me:(me.id||'demo-you');const q=window.CHAPTERS.find(c=>c.id==='b1').questions.filter(q=>q.ty==='mcq').slice(0,2);
     const D=k=>new Date(Date.now()-k*864e5).toISOString();let n=0;const add=(qq,got,k)=>d.attempts.push({id:'t'+(n++),user_id:uid,chapter:'b1',question_id:qq.id,got,out_of:1,first_try:true,kind:'s',mode:'practice',created_at:D(k)});
     add(q[0],0,10);add(q[0],1,4);add(q[1],0,10);add(q[1],1,1);localStorage.setItem('triad-demo-db',JSON.stringify(d));window.__uid=uid;})()""")
    pg.reload();pg.wait_for_timeout(1200);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#fix'");pg.wait_for_timeout(1500)
    t=pg.locator('.hero p').first.inner_text();print(t)
    assert t.startswith('1 question to fix or review'), t
    assert not errs, errs
    print('t70 ok');b.close()
