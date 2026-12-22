# A full exam paper for a class: the teacher makes it, students sit the same paper in real exam mode, marks are saved, the teacher corrects them
from playwright.sync_api import sync_playwright
SH='/tmp/cp_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1240,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html'
    def role(r): pg.evaluate("()=>{location.hash='#home'}");pg.wait_for_timeout(300);pg.click('#drs');pg.wait_for_timeout(900);pg.click(r);pg.wait_for_timeout(1500)
    def go(h): pg.evaluate("h=>{location.hash=h}",h);pg.wait_for_timeout(900)
    DB=lambda e:pg.evaluate("e=>{const db=JSON.parse(localStorage.getItem('triad-demo-db'));return eval(e)}",e)
    pg.goto(U);pg.wait_for_timeout(300);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500);role('#dT')
    def setp(paper,k='1',due=False,reveal='now',title=None):
        go('#home');pg.click('[data-t="homework"]');pg.wait_for_selector('#npp');pg.click('#npp');pg.select_option('#spp',paper);pg.select_option('#spk',k)
        if title: pg.fill('#spn',title)
        if due: pg.fill('#spd','2030-01-10T10:00')
        pg.select_option('#spr',reveal);t=pg.inner_text('#spi');pg.click('#spv');pg.wait_for_selector('.pvw .xq');pg.screenshot(path=SH+'set'+paper+'.png',full_page=True);a=pg.inner_text('.pvw')
        pg.click('#spm');assert pg.inner_text('.pvw')!=a
        pg.click('#sp .btn.p');pg.wait_for_timeout(1200);assert pg.locator('a.hwc[href^="#hwr-"]').first.count();return t,DB("db.homework[db.homework.length-1].id")
    t2,h2=setp('2');print(t2);assert '40 questions' in t2 and '45 minutes' in t2
    t4,h4=setp('4','0.25',title='Theory quarter');t6,h6=setp('6','0.5',due=True,reveal='due')
    pg.select_option('#sps','cov') if pg.locator('#sps').count() else None
    sz=DB("Object.values(db.papers).map(x=>JSON.stringify(x.items).length)");print('sizes',sz);assert max(sz)<900000
    role('#dS');go('#homework');assert pg.locator(f'a[href="#hw-{h2}"]').count();pg.click(f'a[href="#hw-{h2}"]');pg.wait_for_selector('#pgo');assert '45 minutes' in pg.inner_text('.cover');pg.screenshot(path=SH+'cover.png');pg.click('#pgo');pg.wait_for_selector('.xpaper')
    X=lambda h:pg.evaluate("h=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('ion-exam-')&&k.endsWith(h))))",h)
    x=X(h2);assert len(x['items'])==40
    for i,q in enumerate(x['items'][:30]): pg.click(f'[data-bq="{i}"][data-j="{q["a"] if i<20 else (q["a"]+1)%4}"]')
    pg.reload();pg.wait_for_timeout(1500);go('#home');go('#paper-'+h2);pg.wait_for_selector('.xpaper');assert pg.inner_text('#xcn').startswith('30/40'),pg.inner_text('#xcn')
    pg.click('#xfin');pg.click('#xyes');pg.wait_for_selector('#xres .big');assert pg.inner_text('.xsum .big b').replace('\n','').startswith('20/40');assert pg.locator('#xsv').count()==0;pg.screenshot(path=SH+'done2.png')
    assert DB("db.submissions.find(s=>s.homework_id==='%s').score"%h2)==20
    go('#hw-'+h4);pg.wait_for_selector('#pgo');pg.click('#pgo');pg.wait_for_selector('.xpaper');x=X(h4)
    for f in pg.locator('.xpaper textarea').all(): f.fill('energy cell water light')
    pg.click('#xfin');pg.click('#xyes');pg.wait_for_selector('#xres .big')
    if pg.locator('[data-ms]:not(:checked)').count(): pg.locator('[data-ms]:not(:checked)').first.check();pg.click('#xsv');pg.wait_for_timeout(900);assert pg.locator('#xsv').count()==0 and pg.locator('[data-ms]:not([disabled])').count()==0
    pg.screenshot(path=SH+'done4.png')
    go('#hw-'+h6);pg.click('#pgo');pg.wait_for_selector('.xpaper');pg.click('#xfin');pg.click('#xyes');pg.wait_for_selector('.psum');assert 'handed in' in pg.inner_text('.psum') and pg.locator('.xpaper').count()==0
    # my own practice exam is separate
    go('#pe-2');pg.click('#pgo');pg.wait_for_selector('.xpaper');assert pg.evaluate("location.hash")=='#sit';go('#papers');assert pg.locator('.presume').count()==1
    role('#dPa');go('#child-demo-you');assert 'Theory quarter' in pg.inner_text('body')
    role('#dT');go('#hwr-'+h4);pg.wait_for_selector('[data-op]');t=pg.inner_text('body');assert '1/' in t and 'Not started' in t;pg.screenshot(path=SH+'res.png',full_page=True)
    pg.click('#ppv');assert pg.locator('#pvw .xq').count()>3
    pg.click('[data-op]');pg.wait_for_selector('.xgi');pg.locator('.xgi').first.fill('0');n=pg.locator('.xgi').last;n.fill('99');assert pg.inner_text('.xsum .big');pg.check('#onw');pg.screenshot(path=SH+'mark.png',full_page=True);g=int(pg.inner_text('.xsum .big b').replace('\n','').split('/')[0]);pg.locator('[data-sv="0"]').first.click();pg.wait_for_selector('[data-op]');assert 'Marked by you' in pg.inner_text('table') and DB("db.submissions.find(s=>s.homework_id==='%s').score"%h4)==g
    role('#dS');go('#paper-'+h4);assert 'Your teacher has marked this paper' in pg.inner_text('body')
    role('#dT');go('#hwr-'+h2);r=pg.locator('[data-rs]').first;r.click();r.click();pg.wait_for_timeout(700);assert pg.locator('[data-op]').count()==0
    role('#dS');go('#paper-'+h2);pg.wait_for_selector('#pgo')
    assert not errs,errs;print('t108 ok');b.close()
