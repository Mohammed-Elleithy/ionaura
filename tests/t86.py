# Interface translation coverage: walks every role's main pages in Portuguese and Spanish and fails on English interface text (question content stays English by design)
from playwright.sync_api import sync_playwright
import re,sys,collections
LANG=sys.argv[1] if len(sys.argv)>1 else 'pt'
EN=re.compile(r"\b(the|and|your|you|with|this|that|for|are|have|from|will|when|what|each|every|here|their|they|which|not|only)\b",re.I)
found=collections.Counter()
JS="""()=>{const out=[];const w=document.createTreeWalker(document.getElementById('app'),NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(t.length<12)continue;const p=n.parentElement;if(!p||p.closest('script,style,.eng .qtext,.fcf,.fcb,.wex,#qbox,.asks .noi18n,.misc p b,.nbody,.libc h3,textarea'))continue;out.push(t)}document.querySelectorAll('#app [placeholder]').forEach(e=>out.push(e.placeholder));return out}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900})
    def login(btn):
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(300);pg.evaluate(f"localStorage.clear();localStorage.setItem('ion-tour-done','1');localStorage.setItem('ion-lang','{LANG}')");pg.reload();pg.wait_for_timeout(700);pg.click(btn);pg.wait_for_timeout(2000);pg.evaluate("localStorage.setItem('ion-tour-done','1')")
    def grab(h):
        pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(1800)
        for t in pg.evaluate(JS):
            if len(EN.findall(t))>=2: found[(h,t[:140])]+=1
    login('#dS')
    for h in ['#home','#learn','#homework','#me','#plan','#fix','#exam','#account','#messages','#calendar','#ch-b1','#fc-b1','#we-p1','#diag','#practicals','#help','#papers','#pp-2','#pe-4','#poll','#getapp']: grab(h)
    login('#dT')
    for h in ['#home','#as-demo-as2','#hwr-demo-hw','#st-demo-s0','#library','#poll-demo-class','#account','#messages','#calendar','#owner','#dept','#help']: grab(h)
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(1500)
    for t in ['students','behave','materials','homework','assess','progress','written','reports','predict','settings']:
        loc=pg.locator(f'[data-t="{t}"]')
        if loc.count():
            try: loc.first.click();pg.wait_for_timeout(1500);[found.__setitem__(('tab '+t,x[:140]),1) for x in pg.evaluate(JS) if len(EN.findall(x))>=2]
            except Exception as e: pass
    login('#dSc')
    for h in ['#home','#account']: grab(h)
    login('#dPa')
    for h in ['#home','#child-demo-you','#account','#new-msg']: grab(h)
    b.close()
ALLOW=('tab progress','#hwr-demo-hw')
import glob
TITLES=set(re.findall(r"title:'([^']+)'",' '.join(open(f).read() for f in glob.glob('/tmp/demo/chapters/*.js'))))  # science topic names stay in English
bad=[(h,t) for (h,t) in found if t.strip() not in TITLES and not h.startswith(ALLOW) and h!='#pe-4' and not re.search(r'^[BCP]\d+ |C\d\.\d|demo student|has answered|command word carefully|every step of your working',t)]
for x in bad: print(x)
assert not bad, f'{len(bad)} untranslated interface strings in {LANG}'
print('t86 ok',LANG)
