# C7 Acids, bases and salts: chapter data, three simulators (pH, titration, name the salt), practicals and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/c7_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c7');return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S['c7/'+s[0]]),fl:FLASH.c7.length}}")
    assert c['n']>=50 and c['mcq']>=14 and c['grp']>=5 and c['help'] and c['fl']>=15,c
    # titration: careful run, end-point colour, concordant results
    go('#lab-c7-titr');pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400);
    def run():
        for _ in range(60):
            t=pg.inner_text('#tiM')
            if 'Orange' in t or 'Red' in t: break
            pg.click('[data-t="1"]' if 'Slow' not in t and pg.evaluate("1") and 'flashes' not in t else '[data-t="0.1"]')
        return pg.inner_text('#tiM')
    m=run();assert 'Orange' in m,m;pg.screenshot(path=SH+'titr.png');pg.click('#tiR')
    for _ in range(2): pg.click('#tiX');m=run();assert 'Orange' in m,m;pg.click('#tiR')
    assert 'Mean titre' in pg.inner_text('#tiA'),pg.inner_text('#tiA');assert pg.locator('#tiT tr').count()==4
    pg.click('#tiX');[pg.click('[data-t="1"]') for _ in range(30)];assert 'gone past' in pg.inner_text('#tiM')
    # pH
    go('#lab-c7-ph');pg.click('[data-ls="5"]');pg.wait_for_timeout(300);pg.select_option('#phI','u');pg.select_option('#phS','1');pg.click('#phG');pg.wait_for_timeout(900);assert 'pH 2' in pg.inner_text('#phT');pg.screenshot(path=SH+'ph.png')
    # crystals: good route and bad route
    go('#lab-c7-cuso4');pg.click('[data-ls="5"]');pg.wait_for_timeout(300);pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(200);[pg.click('[data-u=ox]') for _ in range(6)];pg.screenshot(path=SH+'cu1.png');pg.click('[data-u=fil]');pg.click('[data-u=bas]');[pg.click('[data-u=heat]') for _ in range(3)];pg.screenshot(path=SH+'cu2.png');pg.click('[data-u=cool]');assert 'Good blue crystals' in pg.inner_text('#vui') and 'pure' in pg.inner_text('#vui');pg.screenshot(path=SH+'cu3.png')
    pg.click('[data-u=re]');[pg.click('[data-u=ox]') for _ in range(2)];pg.click('[data-u=fil]');pg.click('[data-u=bas]');pg.click('[data-u=cool]');assert 'not pure' in pg.inner_text('#vui')
    # name the salt
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t99';d.style.cssText='width:640px;background:#fff;color:#111';document.body.prepend(d);const s=CHAPTERS.find(c=>c.id==='c7').special.SALTS;d.innerHTML=s.html();s.setup(d);}")
    def mix(a,r): pg.select_option('#saA',str(a));pg.select_option('#saR',str(r));pg.click('#saG');return pg.inner_text('#saO')
    exp={(0,0):'MgCl₂',(1,1):'ZnSO₄',(2,3):'Cu(NO₃)₂',(0,4):'NaCl',(1,4):'Na₂SO₄',(2,5):'Ca(NO₃)₂',(0,6):'CuCl₂'}
    for k,v in exp.items(): t=mix(*k);assert 'Salt: '+v+'.' in t,(k,t)
    assert 'No reaction' in mix(0,2) and 'stops' in mix(1,5)
    pg.evaluate("document.getElementById('t99').remove()")
    go('#pp-6');assert pg.locator('[data-set=titr]').count()==1 and pg.locator('[data-set=cusalt]').count()==1;pg.click('[data-set=titr]');pg.wait_for_timeout(400);pg.screenshot(path=SH+'set.png')
    # diagrams sheet
    pg.set_viewport_size({'width':1300,'height':1000});pg.evaluate("()=>{const A=[...new Set(CHAPTERS.find(c=>c.id==='c7').questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}");pg.screenshot(path=SH+'art.png')
    assert not errs,errs;print('t99 ok');b.close()
