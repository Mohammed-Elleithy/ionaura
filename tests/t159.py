# Quick task with real speech: the owner's own words from 27 Dec 2026. Right class, chapters 5 and 7, a mock test from covered topics, and a passed date is never accepted.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}';DB="JSON.parse(localStorage.getItem('triad-demo-db'))"
SAY="hey I want to make homework for great times on chapter 5 and chapter 7 in biology  the homework needs to be about 5 :00 maybe to  pages each page as a   like five questions on each chapter just make the five questions or the thing questions on all chapters covering everything in the chapter as much as possible  and  I also want to do a mock test for year 11s that's due on Friday  the 7th of December  it will be covering everything we have covered throughout this term "
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1240,390):
        cx=b.new_context(viewport={'width':w,'height':900});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+' '+(e.stack or '')[:260]))
        pg.clock.install(time='2026-12-27T06:20:00');pg.clock.resume()
        pg.add_init_script("localStorage.setItem('ion-tour-done','1');localStorage.setItem('ion-look','aura')")
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(900)
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.classes[0].covered=['b1','c2'];d.classes.push({id:'y11',name:'Year 11 Science',teacher_id:d.me,join_code:'Y11AAA',covered:['b1','b2','c1','c2','p1','p2']});localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.reload();pg.wait_for_selector('#ctabs')
        pg.click('#qkb');pg.wait_for_function("!document.getElementById('qks').disabled");pg.fill('#qki',SAY);pg.click('#qks');pg.wait_for_selector('.qkc');pg.wait_for_timeout(300)
        c=pg.locator('.qkc');assert c.count()==2,c.count();t=c.nth(0).inner_text();assert 'great times' in t,t
        assert 'Year 10' in c.nth(0).locator('[data-f=cid] option:checked').inner_text() and 'B5' in c.nth(0).locator('[data-f=ch] option:checked').inner_text() and 'B7' in c.nth(0).locator('[data-f=ch] option:checked').inner_text()
        assert 'mock' in c.nth(1).inner_text().lower() and 'already passed' in c.nth(1).inner_text() and c.nth(1).locator('[data-f=due]').input_value()=='' and c.nth(1).locator('[data-f=cov]').input_value()=='1'
        pg.evaluate("document.querySelector('#qkr').scrollIntoView()");pg.wait_for_timeout(200);pg.locator('.qkp').screenshot(path=f'/tmp/mo_{w}.png')
        n=len(pg.evaluate(DB)['homework']);pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');h=pg.evaluate(DB)['homework'][n];K=h['question_ids'];assert len(K)==10 and sum(k.startswith('b5/') for k in K)==5 and sum(k.startswith('b7/') for k in K)==5,h
        s=pg.evaluate("K=>new Set(K.map(k=>{const[c,i]=k.split('/');return c+CHAPTERS.find(x=>x.id===c).questions.find(q=>q.id===i).s})).size",K);assert s>=6,f'Error: only {s} sections'
        pg.locator('[data-f=due]').fill('2027-01-08T20:00');pg.locator('[data-f=due]').dispatch_event('change');assert 'Friday' in pg.locator('.qkc').nth(1).inner_text() and 'already passed' not in pg.locator('.qkc').nth(1).inner_text()
        pg.click('[data-go="1"]');pg.wait_for_selector('#sp',timeout=15000);pg.wait_for_function("document.getElementById('sps')&&document.getElementById('sps').value==='cov'&&document.getElementById('spd').value==='2027-01-08T20:00'");assert 'questions' in pg.inner_text('#spi'),pg.inner_text('#spi');assert len(pg.evaluate(DB)['homework'])==n+1,'Error: paper set without a tap'
        # with two classes and no class said, it asks and does not guess
        pg.click('#qkb');pg.wait_for_function("!document.getElementById('qks').disabled");pg.fill('#qki','homework on enzymes due tomorrow');pg.click('#qks');pg.wait_for_timeout(500);assert 'Which class' in pg.inner_text('#qkr');pg.click('[data-go="0"]');assert 'Choose a class' in pg.inner_text('.qke')
        # one tap corrects a wrong or unknown job and keeps the words
        pg.click('[data-no="0"]');pg.click('[data-as="help"]');pg.wait_for_timeout(200);assert 'Who needs help' in pg.inner_text('.qkc');pg.fill('#qki','bla bla for year 11');pg.click('#qks');pg.wait_for_selector('.qkc.unk');pg.click('.unk [data-as="report"]');pg.wait_for_timeout(200);assert 'Draft reports' in pg.inner_text('.qkc') and 'Year 11' in pg.locator('[data-f=cid] option:checked').inner_text()
        assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: too wide'
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T159 ok');b.close()
