# "Who needs help" also uses the latest test; the demo never offers the owner's approvals page; the footer word is right in three languages
from playwright.sync_api import sync_playwright
W={'en':('Weak topics in the latest test','About'),'pt':('Temas fracos no último teste','Sobre'),'es':('Temas débiles en el último examen','Acerca de')}
with sync_playwright() as p:
    b=p.chromium.launch()
    for lang,(h,ab) in W.items():
        pg=b.new_page(viewport={'width':390 if lang=='pt' else 1200,'height':850});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1')")
        pg.goto('http://127.0.0.1:8765/index.html');pg.wait_for_selector('#dT');pg.wait_for_function("w=>[...document.querySelectorAll('a')].some(a=>/about/.test(a.getAttribute('href')||'')&&a.textContent.trim()===w)",arg=ab,timeout=9000)
        pg.click('#dT');pg.wait_for_selector('.tabs [data-t="progress"]')
        assert not pg.locator('a.nl[href="#owner"]').count(),'Error: approvals shown in the demo'
        pg.click('.tabs [data-t="progress"]');pg.wait_for_timeout(600);pg.click('[data-t="help"]');pg.wait_for_function("h=>document.getElementById('app').innerText.includes(h)",arg=h,timeout=9000)
        t=pg.inner_text('#app');assert 'Dev P.' in t and 'C2 ' in t,'Error: weak student missing '+t[:900]
        assert pg.locator('a[href="#as-demo-as2"]').count(),'Error: no link to the test'
        assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: too wide';pg.screenshot(path=f'/tmp/help_{lang}.png')
        assert not errs,'Error: '+str(errs);pg.close()
print('ok')
