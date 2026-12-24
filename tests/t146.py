# The site calculator: appears where sums are needed (questions, homework, exams, labs, equation practice), works by touch and keyboard, never by itself elsewhere.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
def keys(pg,L):
    for k in L:pg.locator(f'.calcp [data-c="{k}"]').click()
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,lang in ((1240,900,'en'),(390,844,'pt'),(360,640,'es')):
        cx=b.new_context(viewport={'width':w,'height':h});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1')")
        def go(x,t=900):pg.evaluate('h=>{location.hash=h}',x);pg.wait_for_timeout(t)
        pg.goto(B+'/demo/');pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(1000)
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.classes.forEach(c=>c.covered=null);localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.reload();pg.wait_for_timeout(1200)
        go('#ch-p1',1500)
        seen={'with':0,'without':0};opened=0
        for n in range(45):
            q=pg.locator('#eng .qcard');need=q.get_attribute('data-calc')=='1';has=q.locator('.calcb').count()
            assert has==(1 if need else 0),f'Error: calculator button wrong on question {n}: need {need}, buttons {has}';seen['with' if need else 'without']+=1
            if pg.locator('#nv').count():assert need,'Error: number box without a calculator: '+q.inner_text()[:300]
            if need and pg.locator('#nv').count() and not opened:
                opened=1;pg.locator('.calcb').click();pg.wait_for_selector('.calcp');pg.wait_for_timeout(250)
                r=pg.locator('.calcp').bounding_box();assert r['x']>=0 and r['x']+r['width']<=w+1 and r['y']>=0 and r['y']+r['height']<=h+1,'Error: calculator off the screen '+str(r)
                f=pg.locator('#nv').bounding_box()
                if w>620:assert r['x']+r['width']<=f['x'],'Error: calculator covers the answer box'
                if w<620:assert f['y']+f['height']<=r['y'],'Error: calculator covers the answer box'
                keys(pg,['2','×','(','3','+','4',')','=']);assert pg.inner_text('#cx')=='14'
                keys(pg,['÷','4','=']);assert pg.inner_text('#cx')=='3.5','Error: continue from the last answer'
                keys(pg,['5','⌫','6','C','5','÷','0','=']);assert pg.is_visible('#cmsg') and pg.inner_text('#cmsg')!='' ;assert lang=='en' or 'cannot' not in pg.inner_text('#cmsg'),'Error: message not translated'
                pg.screenshot(path=f'/tmp/calc_{w}.png')
                keys(pg,['C'])
                if pg.get_attribute('#cmore','aria-expanded')=='false':pg.click('#cmore')
                pg.wait_for_timeout(150);r=pg.locator('.calcp').bounding_box();assert r['y']>=0 and r['y']+r['height']<=h+1,'Error: too tall with all keys '+str(r)
                keys(pg,['sin(','3','0',')','=']);assert pg.inner_text('#cx')=='0.5'
                pg.screenshot(path=f'/tmp/calcmore_{w}.png')
                pg.locator('.calcp').focus();pg.keyboard.press('Delete');pg.keyboard.type('12*3.5-2');pg.keyboard.press('Enter');assert pg.inner_text('#cx')=='40','Error: keyboard '+pg.inner_text('#cx')
                pg.fill('#nv','7');assert pg.input_value('#nv')=='7' and pg.inner_text('#cx')=='40','Error: typing an answer reached the calculator'
                if w>620:
                    a=pg.locator('.calcp').bounding_box();pg.mouse.move(a['x']+60,a['y']+20);pg.mouse.down();pg.mouse.move(200,150,steps=5);pg.mouse.up();c=pg.locator('.calcp').bounding_box();assert c['x']<a['x']-100,'Error: does not move'
                pg.keyboard.press('Escape') if pg.evaluate("document.activeElement.closest('.calcp')!==null") else pg.click('.calcx');assert not pg.locator('.calcp').count()
            pg.eval_on_selector('#skp','e=>e.click()');pg.wait_for_timeout(110)
            if not pg.locator('#eng .qcard #skp').count():break
        print(w,lang,seen);assert opened and seen['with']>5 and seen['without']>3
        for role in ('student','teacher'):
            if role=='teacher':
                pg.evaluate("document.getElementById('drs').click()");pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(1200)
            go('#eq',1000);opts=pg.evaluate("[...document.querySelectorAll('a[href^=\"#eq-\"]')].map(a=>a.getAttribute('href'))");assert opts,'Error: no formulas in the gym'
            done=0
            for o in opts[:6]:
                go(o,700);assert pg.locator('.calcb:visible').count()==1,f'Error: no calculator in the gym before the arrangement is chosen {role} {o}'
                if pg.locator('[data-f]').count():
                    f=pg.evaluate("document.getElementById('app').dataset.form");pg.evaluate("f=>[...document.querySelectorAll('[data-f]')].find(b=>b.dataset.f===f).click()",f);pg.wait_for_timeout(300)
                pg.wait_for_selector('#eqi');assert pg.locator('.calcb:visible').count()==1,f'Error: gym answer box without a calculator {role} {o}'
                if not done:
                    pg.locator('.calcb:visible').click();pg.wait_for_selector('.calcp');keys(pg,['6','×','7','=']);assert pg.inner_text('#cx')=='42';pg.screenshot(path=f'/tmp/gym_{role}_{w}.png');pg.click('.calcx')
                done+=1
            assert done>=4,'Error: too few gym questions checked'
        pg.evaluate("document.getElementById('drs').click()");pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(1000)
        go('#learn');assert not pg.locator('.calcb').count()
        pg.click('a[href="#calc"]');pg.wait_for_selector('.calcp');go('#home');assert not pg.locator('.calcp').count(),'Error: stays open on another page'
        if w<620:pg.click('#bmoreb');pg.wait_for_timeout(200);pg.click('#bmcalc');pg.wait_for_selector('.calcp');pg.click('.calcx')
        go('#pe-4',1200);pg.click('#pgo');pg.wait_for_selector('.xpaper');pg.click('[data-tool=calc]');pg.wait_for_selector('.calcp');keys(pg,['7','×','8','=']);assert pg.inner_text('#cx')=='56';pg.click('[data-tool=calc]');assert not pg.locator('.calcp').count()
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T146 ok');b.close()
