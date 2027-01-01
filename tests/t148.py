# B11 film "Making new life": it is listed, stands at the top of the B11 chapter page, opens, every shot draws without errors, labels appear, and its voice and music files exist.
import os,threading,functools,http.server,json
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
http.server.ThreadingHTTPServer.handle_error=lambda *a:None
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
T=json.loads(open(R+'/films/times.js').read().split('FILM_TIMES=',1)[1].rstrip(';\n'))['repro']
assert os.path.exists(R+f"/audio/film-repro-{T['h']}.mp3"),'Error: voice file missing'
assert T.get('m') and os.path.exists(R+f"/audio/film-repro-m-{T['m']}.mp3"),'Error: music file missing'
assert os.path.exists(R+'/img/film/repro.webp'),'Error: thumbnail missing'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for w in (1200,390):
        cx=b.new_context(viewport={'width':w,'height':850});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('ion-tour-done','1')")
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(1200)
        pg.evaluate("location.hash='#films'");pg.wait_for_selector('a.fmcd[href="#film-repro"]',timeout=15000)
        pg.evaluate("location.hash='#ch-b11'");pg.wait_for_selector('a.fmch[href="#film-repro"]',timeout=15000)
        pg.evaluate("location.hash='#film-repro'");pg.wait_for_selector('.fm canvas.fmg',timeout=15000);pg.wait_for_selector('.fmw',state='detached',timeout=240000)
        if w==1200:
            n=pg.evaluate("async()=>{const c=await IonFilm.view(document.getElementById('app'),'repro',{shot:1});let L=0;for(let k=0;k<c.N;k++){const e=k<c.N-1?c.at[k+1]:c.END;c.setT(c.at[k]+(e-c.at[k])*.7);await new Promise(r=>setTimeout(r,120));L+=document.querySelectorAll('.fml > *').length?1:0;}return{N:c.N,L}}")
            assert n['N']==len(T['at'])>=14,'Error: shots '+str(n)
            assert n['L']>=8,'Error: too few shots with labels '+str(n)
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T148 ok');b.close()
