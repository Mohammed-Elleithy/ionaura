# The real (signed-in) site without internet: opens from the device, practice and homework work, answers and the hand-in are sent when the internet is back. Supabase is replaced by a small fake.
from playwright.sync_api import sync_playwright
import os,json,base64,time,threading,http.server,functools,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R=os.environ.get('IONAURA_ROOT',R)  # tests/run.sh copies the tests to /tmp and says where the site is
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{srv.server_port}';SB='https://lahcoepvizlawgoijzfn.supabase.co'
U='11111111-1111-1111-1111-111111111111';CL='22222222-2222-2222-2222-222222222222';HW='33333333-3333-3333-3333-333333333333'
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
def sess(exp): return {'access_token':b64({'alg':'HS256','typ':'JWT'})+'.'+b64({'sub':U,'exp':int(time.time())+exp,'role':'authenticated'})+'.x','refresh_token':'r','token_type':'bearer','expires_in':3600,'expires_at':int(time.time())+exp,'user':{'id':U,'email':'s@example.org','aud':'authenticated','app_metadata':{},'user_metadata':{'role':'student'},'created_at':'2026-01-01T00:00:00Z'}}
LOG=[];sent=[];subs=[]
bank=json.loads(os.popen(f"node -e \"global.window=global;require('{R}/chapters/b1.js');const c=(window.TRIAD_CHAPTERS||window.CHAPTERS||[])[0]||Object.values(window).find(x=>x&&x[0]&&x[0].questions)[0];console.log(JSON.stringify(c.questions.filter(q=>q.ty==='mcq').slice(0,2).map(q=>q.id)))\"").read() or '[]')
def fake(r):
    LOG.append(r.request.method+' '+r.request.url[40:120]);u=r.request.url;m=r.request.method;h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    if m=='OPTIONS':return r.fulfill(status=200,headers=h)
    out=[];one='vnd.pgrst.object' in (r.request.headers.get('accept') or '')
    if '/auth/v1/token' in u: out=sess(3600);one=False
    elif '/auth/v1/user' in u: out=sess(3600)['user'];one=False
    elif '/rest/v1/profiles' in u: out=[{'id':U,'full_name':'Ana Silva','role':'student','class_id':CL,'school_id':None,'pending_class_id':None,'subject':None}]
    elif '/rest/v1/classes' in u: out=[{'id':CL,'name':'10A','subject':'Science','covered':None,'teacher_id':'t','join_code':'X'}]
    elif '/rest/v1/homework' in u: out=[{'id':HW,'class_id':CL,'title':'Cells homework','chapter':'b1','question_ids':bank,'due_at':None,'created_at':'2026-12-20T10:00:00Z','kind':'normal','questions':None}]
    elif '/rest/v1/attempts' in u:
        if m=='POST': d=json.loads(r.request.post_data);sent.append(d);out=[{'id':len(sent),'created_at':'2026-12-22T10:00:00Z'}]
        else: out=[{**d,'id':i,'created_at':d.get('created_at') or '2026-12-22T10:00:00Z'} for i,d in enumerate(sent)]
        if 'homework_id=eq' in u: out=[d for d in out if d.get('homework_id')==HW]
    elif '/rest/v1/submissions' in u:
        if m=='POST': subs.append(json.loads(r.request.post_data));out=[]
        else: out=[{**d,'submitted_at':'2026-12-22T10:00:00Z'} for d in subs]
    elif '/rpc/is_owner' in u: return r.fulfill(status=200,headers=h,json=False)
    elif '/rpc/my_unread' in u: return r.fulfill(status=200,headers=h,json=0)
    elif '/rpc/' in u: return r.fulfill(status=200,headers=h,json=None)
    if one: return r.fulfill(status=200,headers=h,json=out[0]) if out else r.fulfill(status=406,headers=h,json={'code':'PGRST116','message':'no rows'})
    r.fulfill(status=200,headers=h,json=out)
def answer(pg):
    for i in range(4):
        o=pg.locator('[data-o]:not([disabled])')
        if not o.count():break
        pg.locator('[data-o]').nth(i).click();pg.click('#chk');pg.wait_for_timeout(900)
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':390,'height':800});cx.route(SB+'/**',fake);cx.route('https://fonts.*/**',lambda r:r.abort())
    pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(B+'/faq.html');pg.evaluate("s=>localStorage.setItem('sb-lahcoepvizlawgoijzfn-auth-token',JSON.stringify(s))",sess(3600))
    pg.goto(B+'/');pg.wait_for_selector('#today');assert 'Ana' in pg.inner_text('#app h1')
    pg.evaluate("location.hash='#homework'");pg.wait_for_timeout(700);pg.evaluate("location.hash='#hw-"+HW+"'");pg.wait_for_selector('#eng [data-o]')
    for _ in range(60):
        pg.wait_for_timeout(500)
        if pg.evaluate("caches.open('ion-page-1').then(c=>c.match('/index.html')).then(r=>!!r)"):break
    else: raise AssertionError('page not kept')
    n=pg.evaluate("caches.open('ion-assets-1').then(c=>c.keys()).then(k=>k.length)");assert n>50,n
    # no internet, and the sign-in has expired meanwhile
    pg.evaluate("s=>localStorage.setItem('sb-lahcoepvizlawgoijzfn-auth-token',JSON.stringify(s))",sess(-60))
    cx.unroute(SB+'/**');cx.route(SB+'/**',lambda r:r.abort('internetdisconnected'));cx.set_offline(True)
    pg.goto(B+'/?app=1');pg.wait_for_selector('#today',timeout=15000);assert 'Ana' in pg.inner_text('#app h1');pg.wait_for_timeout(1500);assert pg.locator('#offbar').is_visible(),(pg.evaluate('navigator.onLine'),pg.locator('#bnav').count())
    assert 'Cells homework' in pg.inner_text('#today')
    pg.evaluate("location.hash='#ch-c1'");pg.wait_for_selector('#eng #skp')
    for _ in range(40):
        if pg.locator('[data-o]').count():break
        pg.eval_on_selector('#skp','e=>e.click()');pg.wait_for_timeout(150)
    answer(pg);assert len(pg.evaluate("JSON.parse(localStorage.getItem('triad-outbox'))"))==1
    # homework: answer both questions, reload in the middle, finish
    pg.evaluate("location.hash='#hw-"+HW+"'");pg.wait_for_selector('#eng [data-o]');answer(pg);pg.reload();pg.wait_for_selector('#eng');pg.wait_for_timeout(1500)
    for _ in range(8):
        if pg.evaluate("location.hash")=='#home':break
        if pg.locator('[data-o]:not([disabled])').count(): answer(pg)
        else: pg.locator('#chk,#fin,#eng .btn.p').first.click()
        pg.wait_for_timeout(1000)
    o=pg.evaluate("JSON.parse(localStorage.getItem('triad-outbox'))");assert [bool(x.get('s')) for x in o]==[False,False,False,True],(o,pg.inner_text('#app')[:600])
    pg.evaluate("location.hash='#homework'");pg.wait_for_timeout(700);pg.evaluate("location.hash='#hw-"+HW+"'");pg.wait_for_timeout(900);assert 'handed in when you are back online' in pg.inner_text('#app'),pg.inner_text('#app')[:300]
    pg.evaluate("location.hash='#messages'");pg.wait_for_timeout(900);assert 'You are offline' in pg.inner_text('#app'),pg.inner_text('#app')[:300]
    assert not sent and not subs
    # back online
    cx.unroute(SB+'/**');cx.route(SB+'/**',fake);cx.set_offline(False)
    for s in range(60):
        pg.wait_for_timeout(1000)
        if len(sent)==3 and subs:break
    print('sent after',s+1,'s')
    assert len(sent)==3 and len(subs)==1,(sent,subs,LOG[-12:]);assert all(s.get('created_at') and s['user_id']==U for s in sent);assert sent==sorted(sent,key=lambda s:s['created_at'])
    assert pg.evaluate("localStorage.getItem('triad-outbox')")=='[]'
    # still signed in; logging out removes what was kept
    pg.evaluate("location.hash='#home'");pg.wait_for_selector('#today');pg.click('#bmoreb');pg.click('.bmo');pg.wait_for_selector('#tL')
    k=pg.evaluate("new Promise(y=>{const r=indexedDB.open('ion-offline',1);r.onsuccess=()=>{const q=r.result.transaction('k').objectStore('k').count();q.onsuccess=()=>y(q.result)}})");assert k==0,k
    # word lists load only when needed; the log-in page does not wait for the lessons
    pg.evaluate("localStorage.setItem('ion-lang','pt')");pg.goto(B+'/');pg.wait_for_selector('#tL');assert pg.inner_text('#tL')!='Log in' and pg.evaluate("document.documentElement.lang")=='pt-PT'
    cx2=b.new_context(service_workers='block');cx2.route(SB+'/**',fake);cx2.route('https://fonts.*/**',lambda r:r.abort());got=[];hold=[]
    p2=cx2.new_page();p2.on('request',lambda r:got.append(r.url));cx2.route('**/chapters/b1.js*',lambda r:hold.append(r));p2.goto(B+'/',wait_until='commit');p2.wait_for_selector('#tL',timeout=8000);assert not any('i18n_dict' in u for u in got)
    p2.evaluate("s=>localStorage.setItem('sb-lahcoepvizlawgoijzfn-auth-token',JSON.stringify(s))",sess(3600));p2.wait_for_timeout(300);assert hold;[h.abort() for h in hold]
    # a lesson file that cannot be loaded gives a clear message with a button, not an endless wait
    cx2.unroute('**/chapters/b1.js*');cx2.route('**/chapters/b1.js*',lambda r:r.abort());p2.goto(B+'/');p2.wait_for_selector('#app .loading button',timeout=9000);cx2.unroute('**/chapters/b1.js*');p2.goto(B+'/');p2.wait_for_selector('#today',timeout=9000);assert p2.evaluate("CHAPTERS.length")>=36
    # the demo opens at once too; its made-up class is ready when a role is chosen
    slow=[];cx3=b.new_context(service_workers='block');cx3.route('https://fonts.*/**',lambda r:r.abort());cx3.route('**/chapters/b1.js*',lambda r:slow.append(r));p3=cx3.new_page();e3=[];p3.on('pageerror',lambda e:e3.append(str(e)))
    p3.goto(B+'/demo/index.html',wait_until='commit');p3.wait_for_selector('#dT',timeout=8000);p3.click('#dT');p3.wait_for_timeout(500);assert p3.locator('#dT').is_disabled();[r.continue_() for r in slow];p3.wait_for_selector('.tabs [data-t="students"]',timeout=15000);assert not e3,e3
    assert not errs,errs;print('t114 OK')
