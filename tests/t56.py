# Accessibility (WCAG 2 A/AA, axe-core) on public pages and main app screens
import os,sys,subprocess
from playwright.sync_api import sync_playwright
AX='/tmp/node_modules/axe-core/axe.min.js'
if not os.path.exists(AX): subprocess.run('cd /tmp && npm i -s axe-core',shell=True)
axe=open(AX).read()
BAD=[]
def check(pg,label):
    pg.add_script_tag(content=axe)
    r=pg.evaluate("async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,2).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').slice(0,150))}))}")
    [BAD.append((label,v['id'],v['ex'])) for v in r]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    for f in ['schools','trust','dpa.pt','parents.es','privacy']:
        pg.goto(f'file:///tmp/demo/{f}.html');pg.wait_for_timeout(500);check(pg,f)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(2000)
    for h in ['#ch-b1','#homework','#messages','#account','#calendar','#materials']:
        pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(1500);check(pg,h)
    pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dT');pg.wait_for_timeout(2000)
    links=pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')).filter((v,i,a)=>a.indexOf(v)==i).slice(0,12)")
    for h in links:
        pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(1500);check(pg,'T '+h)
    b.close()

assert not BAD, BAD
print('t56 ok')
