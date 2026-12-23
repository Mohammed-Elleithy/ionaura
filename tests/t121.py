# Marking assistant: practice (check, clue, improve, mark scheme), exam mode has no assistant, all schemes work.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1100,390):
        pg=b.new_page(viewport={'width':w,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);J("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
        J("IonEngine?0:0") if False else None
        r=J("""()=>{const o=[];let ok=0,n=0;CHAPTERS.forEach(c=>c.questions.filter(q=>q.ty==='self').forEach(q=>{const T=q.scheme.map(p=>p[0]).join('. '),r=IonMark.check(q,T);q.scheme.forEach((p,i)=>{if(p[1].length){n++;ok+=r.ticks[i]?1:0;const c=IonMark.clue(p);if(!c||/undefined/.test(c))o.push(q.id);}});IonMark.show(T,r);IonMark.notes(q,r);if(IonMark.check(q,'I do not know').got)o.push('idk '+q.id);if(IonMark.check(q,'').got)o.push('empty '+q.id);}));return[ok/n,o];}""")
        assert r[0]>.97 and not r[1],r
        # find a written question in b4
        J("location.hash='#ch-b1'");pg.wait_for_selector('.qcard')
        for _ in range(80):
            if pg.locator('#mka').count() and 'car is not a living' in pg.inner_text('.qcard h3'): break
            pg.eval_on_selector('#skp','e=>e.click()')
            pg.wait_for_timeout(40)
        assert pg.locator('#mka').count(),pg.inner_text('.qcard')[:300]
        pg.fill('#ta','The car is not made of cells.');pg.click('#mka');t=pg.inner_text('#mkp');assert '1 of 2' in t,t
        pg.click('#mkc');assert '__' in pg.inner_text('.mkcl');pg.screenshot(path=f'/tmp/t121_{w}a.png',full_page=True)
        pg.fill('#ta','A car is not made of cells. It cannot reproduce or grow.');pg.click('#mka');t=pg.inner_text('#mkp');assert 'full marks' in t,t
        pg.click('#chk');assert not pg.locator('#mka').count();assert pg.locator('#ms input:checked').count()==2;pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/t121_{w}b.png',full_page=True)
        pg.click('#chk');pg.wait_for_timeout(300);assert '2/2' in pg.inner_text('#fb'),pg.inner_text('#fb')
        assert J("document.documentElement.scrollWidth-innerWidth")<=1
        a=J("JSON.stringify(Object.keys(localStorage).map(k=>localStorage[k]).filter(x=>/made of cells/.test(x)).length)");assert a!='0','draft saved'
        assert not errs,errs
    print('t121 ok')
