# First visits on a phone: a parent links a child and writes to the teacher; a new school sees what to do first.
from playwright.sync_api import sync_playwright
DB="()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));%s;localStorage.setItem('triad-demo-db',JSON.stringify(d))}"
with sync_playwright() as p:
    b=p.chromium.launch()
    def start(btn,js):
        g=b.new_context(viewport={'width':375,'height':740}).new_page();g.set_default_timeout(8000);g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)))
        g.goto('file:///tmp/demo/index.html');g.wait_for_timeout(900);g.click(btn);g.wait_for_timeout(1200);g.evaluate(DB%js);g.reload();g.wait_for_timeout(1500);return g
    g=start('#dPa',"let n=0;for(const k in d.users){const u=d.users[k];if(u.kids)u.kids=[];if(u.role==='student'&&u.class_id&&!n++)u.pcode='7F3A9C21'}")
    g.evaluate("location.hash='#new-msg'");g.wait_for_timeout(700);g.click('#app a.btn:has-text("Link your child")');g.fill('#lkc','7f3a9c21');g.click('#lkf .btn.p');g.wait_for_selector('.tile.kid')
    assert g.locator('.tile.kid').bounding_box()['width']>300
    g.click('.tile.kid');g.wait_for_timeout(900);assert 'In short' in g.inner_text('#app')
    g.evaluate("location.hash='#new-msg'");g.wait_for_selector('#nmto');assert g.input_value('#nmto'),'the only teacher is chosen already'
    g.fill('#nmb','Hello, how is she doing?');g.click('#nmf .btn.p');g.wait_for_timeout(1200);assert 'how is she doing' in g.inner_text('#app')
    assert not g.errs,g.errs
    g=start('#dSc',"d.classes=[]");t=g.inner_text('#app');o=[t.index(x) for x in('Teacher requests','Invite your teachers','School guide','School overview','Teachers\n','Settings and help')]
    assert o==sorted(o),o
    v=g.input_value('#invt');assert '@demo.school' in v and 'ionaura.app' in v,v
    g.click('#invc');g.click('[data-t] [data-ok="1"]');g.wait_for_timeout(1500);assert g.locator('#invz').count()==1 and not g.locator('#invz[open]').count()
    assert not g.locator('#hous').is_visible();g.click('.sfold:has(#hous)>summary');assert 'times given' in g.inner_text('#hous')
    assert not g.errs,g.errs
print('t128 ok')
