from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();print(b.version)
    for motor in (0,1):
        pg=b.new_page(viewport={'width':1200,'height':900});pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:300]))
        def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
        def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
        if motor: lab('p7-motor');pg.wait_for_timeout(700)
        lab('b12-model')
        print('motor first',motor,pg.evaluate("()=>{const b=document.getElementById('bdN'),r=b.getBoundingClientRect(),d=document.querySelector('.demorib').getBoundingClientRect();return [document.querySelectorAll('#bdN').length,!!b.onclick,[r.left,r.top,r.right,r.bottom].map(Math.round),[d.left,d.top,d.right,d.bottom].map(Math.round),scrollY]}"))
        pg.evaluate("()=>{window.LG=[];['mousedown','mouseup','click'].forEach(t=>addEventListener(t,e=>LG.push(t+':'+(e.target.id||e.target.className||e.target.tagName)+'@'+Math.round(e.clientX)+','+Math.round(e.clientY)+' y'+Math.round(scrollY)),true))}")
        for i in range(3):pg.click('#bdN');print(pg.inner_text('#bdp'),pg.inner_text('#bdw'),pg.evaluate("LG.splice(0)"),pg.evaluate("location.hash"))
        pg.evaluate("document.getElementById('bdN').click()");print('direct',pg.inner_text('#bdp'),pg.inner_text('#bdw'));pg.close()
