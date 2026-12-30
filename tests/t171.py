# Switch between the class tabs at random on a slow connection: no errors
import sys,random,re
from playwright.sync_api import sync_playwright
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
src=open('/tmp/t170.py').read();SLOW=re.search(r'SLOW="""(.*?)"""',src,re.S)[1]
found={};import time;T=time.time()
with sync_playwright() as p:
    b=p.chromium.launch();rounds=0
    while time.time()-T<230:
        rounds+=1;pg=b.new_page(viewport={'width':1200,'height':900});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)+' '+' < '.join(f'{x[0]}@{x[1]}:{x[2]}' for x in re.findall(r'at (\S+) \(?\S*?(\w+\.js)[^:]*:(\d+)',e.stack or '')[:3])))
        pg.goto('http://127.0.0.1:8765/index.html');pg.evaluate("localStorage.setItem('ion-tour-done','1')");pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(900);pg.evaluate(SLOW)
        seq=[]
        for _ in range(25):
            k=pg.evaluate("r=>{const t=[...document.querySelectorAll('[data-t]')].filter(e=>e.offsetParent);if(!t.length)return null;const e=t[Math.floor(r*t.length)];e.click();return e.dataset.t}",random.random());seq.append(k);pg.wait_for_timeout(random.choice([15,40,80,140,220,320,500]))
        pg.wait_for_timeout(1200)
        for e in set(errs): found.setdefault(e,0);found[e]+=1
        pg.close()
    b.close()
print('rounds',rounds)
for e,n in sorted(found.items(),key=lambda x:-x[1]): print(n,e[:260])
assert rounds>3 and not found,list(found);print('tabs ok')
