# Teacher trial: a new teacher is inside at once, sees the trial strip and first steps, cannot make real classes, can ask for access; three languages, phone and computer.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
W={'en':('Add my real students','school email'),'pt':('Adicionar os meus alunos','email da escola'),'es':('Añadir a mis alumnos','email del colegio')}
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,lang in ((1240,'en'),(390,'pt'),(390,'es')):
        cx=b.new_context(viewport={'width':w,'height':850});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1')")
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.evaluate("document.body.classList.remove('demo');for(const e of document.querySelectorAll('.tabs,#af'))e.style.setProperty('display','block','important');document.getElementById('tR').click()");pg.click('[data-r=teacher]')
        pg.fill('#nm','New Teacher');pg.fill('#em','new.teacher@gmail.com');pg.fill('#sn','Some School');pg.fill('#sj','Biology');pg.fill('#pw','long-enough-1');pg.click('#go')
        pg.click('#wsk');pg.wait_for_selector('#trst');pg.wait_for_timeout(700)
        assert W[lang][0] in pg.inner_text('#tribar'),pg.inner_text('#tribar')
        assert not pg.locator('#ncf').is_visible() and not pg.locator('#ncb').count() and not pg.locator('#cpy').count() and not pg.locator('#rmpr').count(),'Error: real-class tools shown'
        pg.screenshot(path=f'/tmp/trial_{w}_{lang}.png')
        for t in ('assess','help','homework','reports'):
            pg.click(f'[data-trt={t}]');pg.wait_for_timeout(700);assert pg.locator(f'[data-t={t}][aria-selected=true]').count(),'Error: tab '+t
        assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: page too wide'
        pg.click('#tribar a');pg.wait_for_selector('#acx',state='attached');pg.wait_for_timeout(400);assert W[lang][1] in pg.inner_text('.psum'),pg.inner_text('.psum');pg.screenshot(path=f'/tmp/access_{w}_{lang}.png')
        # approved: the strip goes, classes can be made, the practice class can be removed
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.users[d.me].trial=false;localStorage.setItem('triad-demo-db',JSON.stringify(d));location.hash='#home';location.reload()}")
        pg.wait_for_selector('#rmpr');assert not pg.locator('#tribar').count() and pg.locator('#ncb').count()
        pg.click('#rmpr');pg.click('#rmpr');pg.wait_for_timeout(900);assert not pg.locator('#rmpr').count(),'Error: practice class still there'
        # chosen by mistake
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.users[d.me].trial=true;localStorage.setItem('triad-demo-db',JSON.stringify(d));location.hash='#access';location.reload()}")
        pg.wait_for_selector('#acx',state='attached');pg.click('details:has(#acx) summary');pg.click('#acx');pg.click('#acx');pg.wait_for_timeout(1500);assert not pg.locator('#tribar').count() and not pg.locator('#trst').count(),'Error: still a teacher'
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T149 ok');b.close()
