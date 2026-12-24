# Ionaura Challenge and Solo challenge: pick a whole subject with one tap (add, combine, remove), three languages, phone and computer.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,lang,word in ((1240,'en','All Biology'),(390,'pt','Toda a Biologia'),(390,'es','Toda la Biología')):
        cx=b.new_context(viewport={'width':w,'height':850});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1')")
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(1000);pg.evaluate("location.hash='#live'");pg.wait_for_selector('[data-gsub]');pg.wait_for_timeout(400)
        on=lambda:pg.evaluate("[...document.querySelectorAll('[data-gch][aria-pressed=true]')].map(b=>b.dataset.gch[0])")
        n={k:pg.evaluate("k=>[...document.querySelectorAll('[data-gch]')].filter(b=>b.dataset.gch[0]===k).length",k) for k in 'bcp'};assert all(v>5 for v in n.values()),n
        assert word in pg.inner_text('[data-gsub=Biology]'),pg.inner_text('[data-gsub=Biology]')
        pg.click('#gnob');assert on()==[]
        pg.click('[data-gsub=Biology]');assert on()==['b']*n['b'] and pg.get_attribute('[data-gsub=Biology]','aria-pressed')=='true';q=int(pg.inner_text('#gqn b'));assert q>50,q
        pg.click('[data-gsub=Physics]');assert sorted(on())==['b']*n['b']+['p']*n['p'] and int(pg.inner_text('#gqn b'))>q
        pg.click('[data-gsub=Biology]');assert on()==['p']*n['p']
        pg.locator('[data-gch^=p]').first.click();assert pg.get_attribute('[data-gsub=Physics]','aria-pressed')=='false';pg.click('[data-gsub=Physics]');assert on()==['p']*n['p']
        pg.click('#gallb');assert len(on())==sum(n.values()) and pg.locator('[data-gsub][aria-pressed=true]').count()==3
        pg.click('#gcovb');pg.click('[data-gsub=Chemistry]');assert on().count('c')==n['c']
        pg.click('#gnob');pg.click('[data-gsub=Chemistry]');pg.locator('.gsubs').scroll_into_view_if_needed();pg.screenshot(path=f'/tmp/chal_{w}_{lang}.png')
        assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: page too wide'
        pg.click('#gcreate');pg.wait_for_timeout(1500);assert not pg.locator('#gcreate').count(),'Error: game not created'
        pg.goto(B+'/demo/');pg.wait_for_timeout(900);pg.evaluate("document.getElementById('drs').click()");pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(900);pg.evaluate("location.hash='#solo'");pg.wait_for_selector('[data-ssub]')
        pg.click('[data-ssub=Physics]');c=pg.evaluate("[...document.querySelectorAll('[data-sch]:checked')].map(x=>x.dataset.sch[0])");assert c and set(c)=={'p'} and len(c)==n['p'],c
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T147 ok');b.close()
