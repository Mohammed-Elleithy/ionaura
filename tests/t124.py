# Mark once for many, comments for students, ready for the test, worksheets at three levels.
from playwright.sync_api import sync_playwright
import datetime as dt
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1200,390):
        cx=b.new_context(viewport={'width':w,'height':860});pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate;side=lambda:J("document.documentElement.scrollWidth-innerWidth")
        def role(i): J("document.getElementById('out')&&document.getElementById('out').click()");pg.wait_for_selector(i);pg.click(i);pg.wait_for_timeout(1700)
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);J("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
        # the demo student and two classmates answer the same question
        key=J("Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage[k]).attempts}catch(e){}})")
        J("""k=>{const d=JSON.parse(localStorage[k]);d.attempts.forEach(a=>{if(a.user_id==='demo-you')a.x=1;});const T=['A car is not made of cells.','The car is not made of cells','a car is not made of cells and it cannot grow'];['demo-you','demo-s1','demo-s3'].forEach((u,i)=>d.attempts.push({id:d.n++,user_id:u,chapter:'b1',question_id:'c5',got:1,out_of:2,first_try:true,kind:'l',mode:'practice',homework_id:null,answer:{text:T[i],ticks:[false,false,true]},teacher_got:null,created_at:new Date().toISOString()}));localStorage[k]=JSON.stringify(d);}""",key)
        pg.reload();pg.wait_for_timeout(1500);role('#dT')
        pg.click('[data-t="homework"]');pg.wait_for_timeout(300);pg.click('[data-t="written"]');pg.wait_for_selector('.wq')
        g=pg.locator('.wg[data-k="b1/c5"]');d=J("(()=>{const x=document.querySelector('.wg[data-k=\"b1/c5\"]').closest('details');x.open=true;return document.querySelectorAll('.wg[data-k=\"b1/c5\"]').length})()");assert d>=2,d
        s=J("[...document.querySelectorAll('.wg[data-k=\"b1/c5\"]')].findIndex(x=>x.dataset.s==='001')");G=g.nth(s);t=G.inner_text();assert '2 students' in t,t
        G.locator('[data-t]').first.click();assert 'You still need this idea' in G.locator('[data-c]').input_value();assert side()<=1;G.scroll_into_view_if_needed();pg.screenshot(path=f'/tmp/t124_{w}m.png')
        G.locator('[data-sv]').click();pg.wait_for_timeout(300);assert '✓ 1' in G.inner_text(),G.inner_text()
        pg.click('#wone');assert pg.locator('.ansc').count()>3
        # plan a test
        pg.click('[data-t="assess"]');pg.wait_for_selector('#rdbox details summary');pg.click('#rdbox details summary') if not pg.locator('#rdf').is_visible() else 0;pg.fill('#rdd',(dt.date.today()+dt.timedelta(days=20)).isoformat());pg.click('#rdf .btn.p');assert 'between 1 and 12' in pg.inner_text('#rdm')
        for c in ('b1','c2'): pg.check(f'#rdf input[value="{c}"]')
        pg.click('#rdf .btn.p');pg.wait_for_selector('.rdt:has-text("Topic test: B1, C2")');r=pg.locator('.rdt:has-text("Topic test: B1, C2")');assert r.locator('tbody tr').count()>=6 and '%' in r.inner_text();assert side()<=1;r.scroll_into_view_if_needed();pg.screenshot(path=f'/tmp/t124_{w}r.png')
        with cx.expect_page() as np: r.locator('[data-ws]').click()
        ws=np.value;ws.wait_for_timeout(700);t=ws.inner_text('body');assert ws.locator('.pg').count()==7 and 'do not give to students' in t and 'undefined' not in t and t.count('1.')>=6,t[:400]
        n=[ws.locator('.pg').nth(i).locator('.q').count() for i in range(1,4)];assert min(n)>=7,n;ws.set_viewport_size({'width':800,'height':1100});ws.screenshot(path=f'/tmp/t124_{w}w.png',full_page=True);ws.close()
        r.locator('[data-hw]').click();pg.wait_for_timeout(500);assert 'Practice set' in r.inner_text()
        role('#dS');pg.wait_for_timeout(500);pg.click('#tdm') if pg.locator('#tdm').is_visible() else 0;t=pg.inner_text('#today');assert 'marked 1 of your answers' in t and 'Topic test: B1, C2' in t,t
        pg.click('#today a[href="#feedback"]');pg.wait_for_selector('.tnote');assert 'You still need this idea' in pg.inner_text('.tnote');assert side()<=1;pg.screenshot(path=f'/tmp/t124_{w}f.png')
        J("location.hash='#home'");pg.wait_for_timeout(1300);pg.click('#tdm') if pg.locator('#tdm').is_visible() else 0;assert 'marked 1 of' not in pg.inner_text('#today');pg.locator('#today a[href^="#ready-"]').last.click();pg.wait_for_selector('.rdt');assert side()<=1;pg.screenshot(path=f'/tmp/t124_{w}y.png')
        assert not errs,errs
    print('t124 ok')
