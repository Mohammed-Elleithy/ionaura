# Calmer student home: house points fold on phones, Today keeps the most important cards, compact tiles on phones.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in ((1200,900),(390,844)):
        cx=b.new_context(viewport={'width':w,'height':h});pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);J("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_selector('#today');pg.wait_for_timeout(1500)
        phone=w<700
        # house points: open on a computer, folded on a phone, with the count in the summary
        assert J("document.querySelector('details.wk').open")==(not phone)
        if phone:
            assert pg.locator('details.wk .wr').first.is_visible()==False
            assert pg.locator('details.wk .wks').is_visible() and '2' in pg.inner_text('details.wk .wks')
            pg.click('details.wk summary');assert pg.locator('details.wk .wr').first.is_visible() and not pg.locator('details.wk .wks').is_visible()
        # Today: add cards like the other parts do; only 3 (phone) or 4 show, the button shows the rest
        cap=3 if phone else 4
        J("""()=>{const t=document.getElementById('today');for(let i=0;i<4;i++)t.insertAdjacentHTML('beforeend',`<a class="tdo x" href="#learn"><span>🧪</span><div><b>Extra card ${i}</b><small>test</small></div></a>`);}""");pg.wait_for_timeout(200)
        n=J("document.querySelectorAll('#today>.tdo').length");vis=J("[...document.querySelectorAll('#today>.tdo')].filter(x=>x.offsetParent).length")
        assert vis==cap,(vis,cap,n);t=pg.inner_text('#tdm');assert t==f'Show {n-cap} more',t
        # an urgent card put at the top stays visible
        J("document.getElementById('today').insertAdjacentHTML('afterbegin','<a class=\"tdo urgent plnow\" href=\"#poll\"><span>📊</span><div><b>Now</b></div></a>')");pg.wait_for_timeout(200)
        assert pg.locator('.plnow').is_visible() and pg.inner_text('#tdm')==f'Show {n+1-cap} more'
        pg.click('#tdm');assert J("[...document.querySelectorAll('#today>.tdo')].filter(x=>x.offsetParent).length")==n+1 and not pg.locator('#tdm').is_visible()
        # tiles: two columns on a phone, at least 4 across on a computer; nothing sideways
        cols=J("getComputedStyle(document.getElementById('tiles')).gridTemplateColumns.split(' ').length")
        assert (cols==2) if phone else (cols>=4),cols
        assert J("document.documentElement.scrollWidth-innerWidth")<=1
        if phone:
            th=J("Math.max(...[...document.querySelectorAll('#tiles .tile')].map(x=>x.getBoundingClientRect().height))");assert th<=90,th
            assert pg.locator('#t-hw small').is_visible() and not pg.locator('#t-learn small').is_visible()
            pg.reload();pg.wait_for_selector('#today');pg.wait_for_timeout(1500);H=J("document.documentElement.scrollHeight");assert H<1900,H
            # tiles do not overlap one another
            r=J("[...document.querySelectorAll('#tiles .tile')].map(x=>{const b=x.getBoundingClientRect();return[b.left,b.top,b.right,b.bottom]})")
            for i in range(len(r)):
                for j in range(i+1,len(r)):
                    a,c=r[i],r[j];assert a[2]<=c[0]+1 or c[2]<=a[0]+1 or a[3]<=c[1]+1 or c[3]<=a[1]+1,(i,j)
            # Portuguese
            J("localStorage.setItem('ion-lang','pt')");pg.reload();pg.wait_for_selector('#today');pg.wait_for_timeout(1500)
            J("""()=>{const t=document.getElementById('today');for(let i=0;i<4;i++)t.insertAdjacentHTML('beforeend','<a class="tdo" href="#learn"><span>🧪</span><div><b>x</b></div></a>');}""");pg.wait_for_timeout(200)
            assert 'Mostrar mais' in pg.inner_text('#tdm'),pg.inner_text('#tdm')
            J("localStorage.setItem('ion-lang','en')")
        pg.screenshot(path=f'/tmp/t125_{w}.png')
        assert not errs,errs
    print('t125 ok')
