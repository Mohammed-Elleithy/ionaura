# The demo can always be left, never shows a pretend log-in, and never touches the real account saved in the same browser.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1200,390):
        for lang,txt in (('en','Leave the demo'),('pt','Sair da demonstração'),('es','Salir de la demo')):
            cx=b.new_context(viewport={'width':w,'height':850});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            pg.goto(B+'/faq.html');pg.evaluate("l=>{localStorage.setItem('ion-lang',l);localStorage.setItem('ion-tour-done','1');localStorage.setItem('sb-real-auth-token','keep');localStorage.setItem('ion-queue-real','keep')}",lang)
            pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.wait_for_timeout(500)
            assert pg.is_visible('.demotop a') and pg.inner_text('.demotop a')==txt,'Error: no way out on the front page '+lang
            assert not pg.is_visible('#af') and not pg.is_visible('#tR') and pg.is_visible('.demoreal a'),'Error: pretend log-in is showing'
            for role in ('#dT','#dS','#dSc','#dPa'):
                pg.click(role);pg.wait_for_timeout(1100);assert pg.is_visible('.demotop a'),'Error: no way out '+role
                assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: page too wide'
                if role!='#dPa':pg.evaluate("document.getElementById('drs').click()");pg.wait_for_selector('#dT')
            pg.screenshot(path=f'/tmp/demo_{w}_{lang}.png')
            pg.evaluate("document.getElementById('drr').click()");pg.wait_for_selector('#dT');pg.wait_for_timeout(300)
            k=pg.evaluate("[localStorage.getItem('sb-real-auth-token'),localStorage.getItem('ion-queue-real'),localStorage.getItem('ion-lang')]");assert k==['keep','keep',lang],'Error: restart wiped the real account '+str(k)
            pg.click('.demotop a');pg.wait_for_timeout(700);assert pg.url.rstrip('/')==B,'Error: still at '+pg.url
            assert not pg.locator('.demotop').count(),'Error: demo strip on the real site'
            pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(1000);pg.click('a.brand');pg.wait_for_timeout(700);assert pg.url.rstrip('/').rstrip('#')==B,'Error: the logo stays in the demo '+pg.url
            assert not errs,'Error: '+str(errs);cx.close()
    print('T144 ok');b.close()
