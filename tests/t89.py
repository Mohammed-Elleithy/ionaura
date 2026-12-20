# Ionaura Challenge 2 (player): a student joins from a second page, picks an Ionling, and plays each mode at their own pace
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1200,'height':860});h=ctx.new_page();errs=[];h.on('pageerror',lambda e:errs.append('host '+str(e)))
    h.goto('file:///tmp/demo/index.html');h.wait_for_timeout(400);h.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");h.reload();h.wait_for_timeout(700)
    h.click('#dT');h.wait_for_timeout(2000)
    s=ctx.new_page();s.set_viewport_size({'width':420,'height':860});s.on('pageerror',lambda e:errs.append('student '+str(e)))
    s.goto('file:///tmp/demo/index.html');s.wait_for_timeout(500);s.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.me=null;localStorage.setItem('triad-demo-db',JSON.stringify(d));}");s.reload();s.wait_for_timeout(800);s.click('#dS');s.wait_for_timeout(2000)
    right="""()=>{const q=document.querySelector('.gq').textContent.trim();const S=JSON.parse(localStorage.getItem('ion-g2'));const g=Object.values(S.games).find(x=>x.state==='live');const k=g.pool.find(x=>x.p.trim()===q);return k?k.a:0}"""
    for mode in ['treasure','hack','fish','power','race','boss']:
        h.evaluate("location.hash='#home'");h.wait_for_timeout(500);h.evaluate("location.hash='#live'");h.wait_for_timeout(1200)
        h.click(f'[data-gm="{mode}"]');h.click('#gallb');h.click('[data-seg="mins"] [data-v="3"]')
        if mode=='race': h.click('[data-seg="goal"] [data-v="10"]')
        h.click('#gcreate');h.wait_for_selector('.g2code');code=h.locator('.g2code').inner_text().strip()
        s.evaluate(f"location.hash='#play-{code}'");s.wait_for_selector('.g2in',timeout=5000)
        s.click('[data-av="7"]');s.wait_for_timeout(300)
        h.wait_for_selector('.lobp',timeout=5000);assert h.locator('.lobp').count()==1
        if mode=='treasure': s.screenshot(path='/tmp/c2p_wait.png')
        h.click('#g2bots');h.wait_for_timeout(1700);h.click('#g2start')
        s.wait_for_selector('[data-c]',timeout=10000)
        for k in range(6):
            s.wait_for_selector('[data-c]:not([disabled])',timeout=8000)
            if k==0: s.screenshot(path=f'/tmp/c2p_{mode}_q.png')
            a=s.evaluate(right);s.click(f'[data-c="{a}"]');s.wait_for_timeout(700)
            if mode=='treasure':
                s.wait_for_selector('.chest',timeout=4000);s.locator('.chest').nth(1).click(force=True);s.wait_for_selector('.cres',timeout=4000)
                if k==0: s.screenshot(path='/tmp/c2p_chest.png')
                s.click('#g2nx')
            elif mode=='hack':
                s.wait_for_selector('.dchip',timeout=4000);s.locator('.dchip').nth(0).click(force=True);s.wait_for_timeout(900)
                if s.locator('.hkt').count():
                    s.screenshot(path='/tmp/c2p_hack.png');s.click('.hkt >> nth=0');s.wait_for_selector('[data-w]',timeout=4000);s.click('[data-w] >> nth=0');s.wait_for_timeout(500)
                s.wait_for_selector('#g2nx',timeout=4000);s.click('#g2nx')
            elif mode=='fish':
                s.wait_for_selector('#g2cast',timeout=4000);s.click('#g2cast');s.wait_for_selector('.fishc',timeout=6000)
                if k==1: s.screenshot(path='/tmp/c2p_fish.png')
                s.click('#g2nx')
            elif mode=='power':
                s.wait_for_selector('.shop',timeout=4000)
                if s.locator('.upg:not([disabled])').count(): s.click('.upg:not([disabled]) >> nth=0');s.wait_for_timeout(400)
                if k==4: s.screenshot(path='/tmp/c2p_shop.png')
                s.click('#g2nx')
            else:
                s.wait_for_timeout(900)
        st=s.evaluate("JSON.parse(localStorage.getItem('ion-g2'))")
        g=[x for x in st['games'].values() if x['code']==code][0];me=[x for x in g['players'].values() if not x['user_id'].startswith('bot')][0]
        print(mode,'me',me['score'],me['correct'],me['answered'],me['st'].get('lv'))
        assert me['correct']==6
        if mode=='power': assert me['st'].get('lv'), me
        h.wait_for_timeout(1500)
        if mode=='race': h.screenshot(path='/tmp/c2_race.png')
        if mode=='boss': h.screenshot(path='/tmp/c2_boss.png')
        if mode in('hack','fish'): h.screenshot(path=f'/tmp/c2_{mode}.png')
        h.click('#g2end');h.click('#g2end');h.wait_for_timeout(2500)
        s.wait_for_selector('text=Game over' if mode=='boss' else '.kpis',timeout=12000);s.wait_for_timeout(500)
        if mode=='treasure': s.screenshot(path='/tmp/c2p_end.png')
    assert not errs, errs
    print('t89 ok');b.close()
