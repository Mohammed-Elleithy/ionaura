# Structured questions with data in C5, C6 and P2: right answers earn full marks, tables fit on a phone.
from playwright.sync_api import sync_playwright
import sys,subprocess,os
G={'c5':['cold','warm'],'c6':['cat','loss','cuo'],'p2':['mot','wind','ball']}
mk=os.path.join(os.path.dirname(os.path.abspath(__file__)),'marks.js')
if os.path.exists(mk): r=subprocess.run(['node',mk],capture_output=True,text=True);assert r.returncode==0,r.stdout
op=os.path.join(os.path.dirname(os.path.abspath(__file__)),'options.js')
if os.path.exists(op): r=subprocess.run(['node',op],capture_output=True,text=True);assert r.returncode==0,r.stdout
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1100,390):
        pg=b.new_page(viewport={'width':w,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);J("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1000)
        J("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.classes.forEach(c=>c.covered=null);localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.reload();pg.wait_for_timeout(1200)
        for ch,gs in G.items():
            J(f"location.hash='#ch-{ch}'");pg.wait_for_selector('.qcard');n=J(f"CHAPTERS.find(c=>c.id==='{ch}').questions.length");seen=set()
            for _ in range(n+3):
                t=pg.inner_text('.qcard')
                for g in gs:
                    if g in seen: continue
                    k=J(f"(()=>{{const q=CHAPTERS.find(c=>c.id==='{ch}').questions.find(q=>q.grp==='{g}');const d=document.createElement('div');d.innerHTML=q.p;return d.textContent.slice(0,60)}})()")
                    if k in t:
                        seen.add(g);assert J("document.documentElement.scrollWidth-innerWidth")<=1 and J("[...document.querySelectorAll('.qcard .dt')].every(t=>t.scrollWidth<=t.clientWidth+1)"),(ch,g);pg.locator('.qcard').screenshot(path=f'/tmp/t126_{w}_{g}.png')
                if len(seen)==len(gs) or not pg.locator('#skp').count(): break
                pg.eval_on_selector('#skp','e=>e.click()');pg.wait_for_timeout(40)
            assert len(seen)==len(gs),(ch,seen)
        assert not errs,errs
        pg.close()
print('t126 ok')
