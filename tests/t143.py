# Every page link the app shows must open a real page: main site and demo, all four roles, three languages.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
GET="()=>[...document.querySelectorAll('a[href]')].filter(a=>a.origin===location.origin&&!(a.pathname===location.pathname)).map(a=>a.href.split('#')[0])"
found={};
with sync_playwright() as p:
    b=p.chromium.launch()
    for lang in ['en','pt','es']:
        for role in ['dS','dT','dSc','dPa']:
            cx=b.new_context(viewport={'width':1200,'height':900});cx.route('https://**',lambda r:r.abort());pg=cx.new_page()
            pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1')")
            def grab(w):
                for u in pg.evaluate(GET):found.setdefault(u,f'{lang} {role} {w}')
            pg.goto(B+'/demo/');pg.wait_for_selector('#'+role);pg.wait_for_timeout(500);grab('front page')
            pg.click('#'+role);pg.wait_for_timeout(1200);grab('home')
            for h in ['#learn','#account','#school','#me','#homework']:
                pg.evaluate('h=>{location.hash=h}',h);pg.wait_for_timeout(500);grab(h)
            pg.evaluate("location.hash='#home'");pg.wait_for_timeout(500)
            if pg.locator('#helpbtn').count():pg.click('#helpbtn');pg.wait_for_timeout(400);grab('help')
            cx.close()
    rq=b.new_context().request
    bad=[(u.replace(B,''),w) for u,w in found.items() if rq.get(u).status!=200]
    print(len(found),'links checked; broken:',bad)
    assert any('school-guide' in u for u in found),'Error: the school guide link was not seen'
    assert not bad,'Error: broken links'
    print('T143 ok');b.close()
