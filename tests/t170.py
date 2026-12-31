# Leave, or log out of, every page while it is still loading on a slow connection: no errors, and the right page must be showing
import os;os.chdir('/tmp')
import sys,random,re
from playwright.sync_api import sync_playwright
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
SLOW="""()=>{const B=window.Backend;for(const k in B){const f=B[k];if(typeof f!=='function'||k==='session'||k==='onAuth'||k==='signOut')continue;
 if(f.constructor.name!=='AsyncFunction')continue;B[k]=async function(...a){await new Promise(r=>setTimeout(r,20+Math.random()*160));return f.apply(this,a);};}}"""
R={'#dT':['home','cal','messages','live','bank','library','materials','plan','papers','exam-paper','curriculum','account','feedback','fix','qsets','dept','labreq','card-x','ready-b1','ch-b1','st-demo-you','homework','poll','welcome','new-msg','slides-b1','lab','getapp'],
 '#dS':['home','me','messages','live','learn','ch-b1','play-b1','fc-b1','solo','exam','diag','homework','lab','account','cal','ten','sit','papers','qsets'],
 '#dPa':['home','child-demo-you','messages','cal','account'],'#dSc':['home','school','messages','cal','account','dept','labreq']}
found={}
with sync_playwright() as p:
    b=p.chromium.launch()
    # pages that need a real item: take one of each from the demo data
    pg=b.new_page();pg.goto('http://127.0.0.1:8765/index.html');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(1500)
    X=pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db')),f=k=>((d[k]||[])[0]||{}).id;return{as:f('assess'),hw:f('homework'),keys:Object.keys(d)}}");pg.close();print(X)
    assert X['as'] and X['hw'],X
    R['#dT']+=['as-'+str(X['as']),'card-'+str(X['as']),'hwr-'+str(X['hw'])];R['#dS']+=['hw-'+str(X['hw']),'fix','plan']
    R['#dT'].remove('card-x')
    for role,pages in R.items():
        if len(sys.argv)>2 and role not in sys.argv[2:]: continue
        for how in ('leave','out'):
            for h in pages:
                pg=b.new_page(viewport={'width':1200,'height':900});errs=[]
                pg.on('pageerror',lambda e:errs.append(str(e)+' '+' < '.join(re.findall(r'at (\S+) .*?js[^:]*:(\d+)',e.stack or '') and [f'{x[0]}:{x[1]}' for x in re.findall(r'at (\S+) .*?js[^:]*:(\d+)',e.stack or '')[:3]])))
                try:
                    pg.goto('http://127.0.0.1:8765/index.html');pg.evaluate("localStorage.setItem('ion-tour-done','1')");pg.wait_for_selector(role,timeout=8000);pg.click(role);pg.wait_for_timeout(500);pg.evaluate(SLOW)
                    for d in random.sample([30,90,160,240,330,450,600,800],3):
                        pg.evaluate("h=>{location.hash='#zz';location.hash='#'+h}",h);pg.wait_for_timeout(d)
                        if h=='home' and how=='leave' and role=='#dT':
                            t=pg.locator('[data-t]');n=t.count()
                            for i in random.sample(range(n),min(3,n)):
                                try:t.nth(i).click(timeout=500,force=True);pg.wait_for_timeout(random.choice([20,80,200]))
                                except Exception:pass
                        pg.evaluate("location.hash='#cal'");pg.wait_for_timeout(30)
                    if how=='out':
                        pg.evaluate("h=>{location.hash='#'+h}",h);pg.wait_for_timeout(random.choice([40,120,220,350]));pg.evaluate("document.getElementById('out')&&document.getElementById('out').click()")
                    pg.wait_for_timeout(900)
                    if how=='leave':
                        try: pg.wait_for_function("document.querySelector('h1')&&/calendar/i.test(document.querySelector('h1').innerText)",timeout=6000)
                        except Exception: errs.append('WRONG PAGE after leaving')
                        pg.wait_for_timeout(500)
                        if not pg.evaluate("/calendar/i.test((document.querySelector('h1')||{}).innerText||'')"): errs.append('REPLACED after leaving')
                    if how=='out' and pg.locator('#out').count(): errs.append('LOGOUT page has menu')
                except Exception as e: errs.append('RUN '+str(e)[:120])
                for e in set(errs): found.setdefault(e,set()).add(f'{role}/{h}/{how}')
                pg.close()
    b.close()
for e,w in found.items(): print(e[:330],'|',sorted(w)[:4])
assert not found,list(found);print('leave ok')
