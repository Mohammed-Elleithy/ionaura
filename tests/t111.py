# Ionaura Challenge in teams: balanced teams, moving and mixing in the lobby, team bars on the host screen, team colour on the phone, team winner
from playwright.sync_api import sync_playwright
SH='/tmp/tm_'
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1280,'height':860});pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html'
    pg.goto(U);pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dT');pg.wait_for_timeout(1500);pg.evaluate("location.hash='#live'");pg.wait_for_timeout(1200)
    pg.click('[data-gm="boss"]');assert pg.locator('[data-not="boss"]').is_hidden()
    pg.click('[data-gm="power"]');pg.click('[data-gch="b1"]');pg.click('[data-seg="teams"] [data-v="3"]');pg.click('[data-seg="mins"] [data-v="3"]');pg.click('#gcreate');pg.wait_for_selector('.g2code');code=pg.inner_text('.g2code').strip()
    ph=cx.new_page();ph.set_viewport_size({'width':390,'height':800});ph.on('pageerror',lambda e:errs.append('phone '+str(e)));ph.goto(U);ph.wait_for_timeout(1200);ph.click('#drs') if ph.locator('#drs').count() else None;ph.wait_for_timeout(900);ph.click('#dS');ph.wait_for_timeout(1500);ph.evaluate("c=>{location.hash='#play-'+c}",code);ph.wait_for_selector('.g2in')
    pg.click('#g2bots');pg.wait_for_function("document.querySelectorAll('.gtc .lobp').length===7",timeout=9000)
    N=lambda:[int(x) for x in pg.locator('.gtc h3 small').all_inner_texts()]
    n=N();print(n);assert len(n)==3 and max(n)-min(n)<=1;pg.screenshot(path=SH+'lobby.png')
    ph.wait_for_selector('#g2mt .gtag');t0=ph.inner_text('#g2mt');assert 'team' in t0;print(t0);ph.screenshot(path=SH+'wait.png')
    a=pg.locator('.gtc').nth(0).locator('.lobp').count();pg.locator('.gtc').nth(0).locator('[data-mv]').first.click();pg.wait_for_timeout(2200);assert N()[0]==a-1
    pg.click('#g2mix');pg.wait_for_timeout(2200);n=N();assert max(n)-min(n)<=1
    pg.click('#g2start');pg.wait_for_selector('.gtb');ph.wait_for_selector('.gopt',timeout=15000);
    for _ in range(4):
        ph.wait_for_selector('.gopt:not([disabled])',timeout=9000);ph.locator('.gopt').first.click();ph.wait_for_timeout(1300)
        x=ph.locator('#g2nx, #g2fb .btn');x.first.click() if x.count() else None;ph.wait_for_timeout(500)
    pg.wait_for_timeout(5000);assert pg.locator('.gtb > div').count()==3 and '👑' in pg.inner_text('.gtb');pg.screenshot(path=SH+'live.png');assert ph.locator('.g2hud .gtag').count()==1;ph.screenshot(path=SH+'phone.png')
    pg.click('#g2end');pg.click('#g2end');pg.wait_for_selector('.gtw');t=pg.inner_text('.gtw');assert 'team' in t and 'average' in t;assert 'Team' in pg.locator('.dz table').inner_text(timeout=3000) if pg.locator('.dz summary').click() is None else True;pg.screenshot(path=SH+'end.png')
    ph.wait_for_selector('.kpis',timeout=20000);assert 'team' in ph.inner_text('.gjoin h2') and ph.locator('.gtb .mine').count()==1;ph.screenshot(path=SH+'pend.png')
    # without teams nothing changes
    pg.click('#gnew');pg.wait_for_selector('[data-seg="teams"]');assert pg.get_attribute('[data-seg="teams"] [data-v="3"]','aria-pressed')=='true';pg.click('[data-seg="teams"] [data-v="0"]');pg.click('#gcreate');pg.wait_for_selector('.g2code');pg.click('#g2bots');pg.wait_for_timeout(2500);assert pg.locator('.gtc').count()==0 and pg.locator('.lobp').count()==6;pg.click('#g2start');pg.wait_for_timeout(3000);assert pg.locator('.gtb').count()==0
    assert not errs,errs;print('t111 ok');b.close()
