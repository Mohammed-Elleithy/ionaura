# Short labels, tooltips and screen-reader names: nothing that has a translation may still be shown in English (Portuguese and Spanish, every role)
from playwright.sync_api import sync_playwright
import collections
JS="""()=>{const out=new Set();const chk=s=>{s=s.trim();if(!/[A-Za-z]{2}/.test(s))return;const r=I18N.t(s);if(r!==s&&I18N.t(r)!==s)out.add(s+' -> '+r)};const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('script,style,svg,textarea,.kbd,.stem,.prompt,.eng .opts,.lopt,.mcards,.vitems,.sfg,.bub p,.inbox span,.noi18n,[contenteditable]'))continue;chk(n.nodeValue)}
document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e=>{if(e.closest('.stem,.prompt,.opts,.noi18n,svg'))return;for(const a of ['placeholder','title','aria-label']){const v=e.getAttribute(a);if(v)chk(v)}});return [...out]}"""
P={'#dS':['#home','#learn','#homework','#me','#plan','#fix','#exam','#account','#messages','#cal','#ch-b1','#ch-c7','#diag','#lab','#papers','#pp-2','#pp-6','#pe-4','#poll','#solo','#play','#materials','#getapp'],
'#dT':['#home','#as-demo-as2','#hwr-demo-hw','#st-demo-s0','#library','#poll-demo-class','#account','#messages','#cal','#owner','#dept','#bank','#live','#qsets','#qset-new'],'#dSc':['#home','#account','#library','#cal'],'#dPa':['#home','#child-demo-you','#account','#new-msg','#cal']}
bad=collections.OrderedDict()
with sync_playwright() as p:
    b=p.chromium.launch()
    for L in ['pt','es']:
        pg=b.new_page(viewport={'width':1200,'height':900})
        for r,hs in P.items():
            pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(300);pg.evaluate(f"localStorage.clear();localStorage.setItem('ion-tour-done','1');localStorage.setItem('ion-lang','{L}')");pg.reload();pg.wait_for_timeout(700)
            for t in pg.evaluate(JS): bad.setdefault((L,t),'login')
            pg.click(r);pg.wait_for_timeout(1500)
            for h in hs:
                pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(1000)
                for t in pg.evaluate(JS): bad.setdefault((L,t),r+h)
for k,v in bad.items(): print(v,k)
assert not bad;print('t116 ok')
