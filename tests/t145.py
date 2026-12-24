# 3D lab: Previous and Next both work, undo each other, and visit every model of the subject. Phone and computer, three languages.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
def link(pg,k):return pg.locator('.m3n a[href^="#m3d-"]').nth(k)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for w,lang,word in ((1200,'en','Previous model:'),(390,'en','Previous model:'),(1200,'pt','Modelo anterior:'),(390,'es','Modelo anterior:')):
        cx=b.new_context(viewport={'width':w,'height':850});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1')")
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(1000)
        for sub in 'bcp':
            ids=pg.evaluate("async s=>{for(let i=0;i<40&&!(window.Ion3D);i++)await new Promise(r=>setTimeout(r,100));const m=window.Ion3D;return m?m.LIST.filter(x=>x.ch[0]===s).map(x=>x.id):[]}",sub)
            assert ids,'Error: model list not found'
            go=lambda i:(pg.evaluate("h=>{location.hash=h}",'#m3d-'+i),pg.wait_for_timeout(500))
            for i in ([0,1,len(ids)-1] if w==1200 and lang=='en' else [1]):
                go(ids[i]);pg.wait_for_selector('.m3n')
                assert link(pg,0).get_attribute('href')=='#m3d-'+ids[i-1],'Error: wrong previous model '+ids[i]
                assert link(pg,1).get_attribute('href')=='#m3d-'+ids[(i+1)%len(ids)],'Error: wrong next model '+ids[i]
                assert word in link(pg,0).inner_text(),'Error: not translated: '+link(pg,0).inner_text()
                link(pg,0).click();pg.wait_for_timeout(500);assert pg.url.endswith('#m3d-'+ids[i-1]),'Error: previous did not open'
                link(pg,1).click();pg.wait_for_timeout(500);assert pg.url.endswith('#m3d-'+ids[i]),'Error: next did not come back'
            assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: page too wide'
        pg.locator('.m3n').scroll_into_view_if_needed();pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/m3_{w}_{lang}.png')
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T145 ok');b.close()
