# A new teacher on a phone: first class, then first homework in a few taps.
from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch();g=b.new_page(viewport={'width':375,'height':740});g.set_default_timeout(6000);errs=[];g.on('pageerror',lambda e:errs.append(str(e)));J=g.evaluate;n=[0]
 def s(w=1200,full=False): g.wait_for_timeout(w)
 g.goto('file:///tmp/demo/index.html');g.wait_for_timeout(1000);g.click('#dT');g.wait_for_timeout(1000)
 J("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.classes=[];d.homework=[];d.submissions=[];d.attempts=[];d.assess=[];d.ares=[];d.cal=[];Object.keys(d.users).forEach(k=>{if(d.users[k].role==='student')delete d.users[k]});localStorage.setItem('triad-demo-db',JSON.stringify(d));}")
 g.reload();s(1500,True);g.click('#wsk');s(900)
 g.fill('#cn','10A Science');assert not g.locator('#st3').count() and g.locator('#obk .btn.p').count()==1
 g.click('text=Create class');s(2800);y=J("document.querySelector('#ctabs').getBoundingClientRect().top");assert 0<=y<200,y
 g.click('.tabs [data-t=homework]');g.wait_for_timeout(500);g.click('#nh');s(1500)
 g.click('[data-ws=Biology]>summary');g.check('[data-wch=b5]');s(500);assert g.input_value('#ht')=='B5 Plant nutrition'
 g.click('#hwf .btn.p:has-text("Set homework")');s(1500);g.click('#hwf .btn.p:has-text("Set homework")');s(1500);t=g.inner_text('#cbody');assert 'B5 Plant nutrition' in t and '15 questions' in t,t[:400]
 assert not errs,errs
print('t127 ok')
