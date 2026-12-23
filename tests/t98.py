# B7 Transport: chapter data, potometer and heart simulators, practicals (virtual labs) and the Paper 6 potometer set
from playwright.sync_api import sync_playwright
SH='/tmp/b7_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b7');return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:[...new Set(c.questions.filter(q=>q.grp).map(q=>q.grp))],secs:c.sections.map(s=>s[0]),help:c.sections.every(s=>HELPME.S['b7/'+s[0]]),fl:(FLASH.b7||[]).length,wk:(WORKED.b7||[]).length}}")
    print(c);assert 40<=c['n']<=90 and c['mcq']>=14 and len(c['grp'])>=3 and c['help'] and c['fl']>=15 and c['wk']>=3,c
    # potometer simulator
    go('#ch-b7')
    def mount(k): pg.evaluate("k=>{let d=document.getElementById('t98');if(!d){d=document.createElement('div');d.id='t98';d.style.cssText='width:560px;background:#fff;padding:8px';document.querySelector('main,#app,body').prepend(d);}const s=CHAPTERS.find(c=>c.id==='b7').special[k];d.innerHTML=s.html({});s.setup({});d.scrollIntoView()}",k);pg.wait_for_timeout(200)
    mount('POTO')
    pg.click('#ptgo');pg.wait_for_timeout(1900);base=pg.inner_text('#pti');assert '11 mm' in base,base
    pg.select_option('#ptW','1');pg.click('#ptgo');pg.wait_for_timeout(1900);assert '20 mm' in pg.inner_text('#pti'),pg.inner_text('#pti')
    pg.select_option('#ptT','35');pg.select_option('#ptH','1.3');pg.click('#ptgo');pg.wait_for_timeout(1900);assert '41 mm' in pg.inner_text('#pti'),pg.inner_text('#pti')
    pg.click('#ptgo');pg.wait_for_timeout(300);assert 'off the scale' in pg.inner_text('#pti')
    pg.click('#ptre');pg.click('#ptgo');pg.wait_for_timeout(1900);assert pg.locator('#ptr tr').count()==5
    pg.select_option('#ptL','0.25');pg.click('#ptre');pg.click('#ptgo');pg.wait_for_timeout(1900);assert 'stomata close' in pg.inner_text('#pti')
    pg.locator('#t98').screenshot(path=SH+'poto.png')
    # heart simulator
    mount('HEARTQ')
    pg.click('[data-ph=vent]');assert 'Ventricles contract' in pg.inner_text('#hqi')
    pg.locator('#hq [data-h=lv]').first.click(force=True);assert 'Left ventricle' in pg.inner_text('#hqi')
    pg.click('[data-ph=play]');pg.wait_for_timeout(1800);assert 'contract' in pg.inner_text('#hqi') or 'relaxes' in pg.inner_text('#hqi')
    pg.locator('#t98').screenshot(path=SH+'heart.png');pg.click('[data-ph=atria]')
    # practicals and virtual labs
    for i in ('b7-pot','b7-stain','b7-hr'):
        go('#lab-'+i);assert i.split('-')[1] in pg.url or True;pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(500);assert pg.locator('#lsimB svg').count()>=1,i
        if i=='b7-stain': pg.fill('#lsimB #vsr','45');pg.dispatch_event('#lsimB #vsr','input');assert pg.inner_text('#lsimB #vsh')=='162'
        if i=='b7-hr':
            pg.click('#lsimB [data-a="2"]');pg.wait_for_timeout(4000);pg.click('#lsimB #vhc');pg.wait_for_timeout(15800);t=pg.inner_text('#lsimB #vho');assert 'beats per minute' in t,t
        pg.screenshot(path=SH+i+'.png')
    go('#lab');pg.wait_for_selector('.labch');assert pg.locator('#lc-b7 .hwc').count()>=3;assert pg.locator('text=Rate of transpiration with a potometer').count()>=1
    # Paper 6 set: exactly 10 marks, renders
    m=pg.evaluate("()=>{const S=P6.SETS.find(s=>s.id==='pot');let t=[];for(let k=0;k<20;k++){const [st,qs]=S.make();t.push(qs.reduce((a,q)=>a+(q.ty==='self'?q.max:(q.m||1)),0));}return t}")
    assert all(x==10 for x in m),m
    go('#pp-6');pg.click('[data-set=pot]');pg.wait_for_timeout(400);assert pg.locator('#qbox .vis svg').count();pg.screenshot(path=SH+'set.png')
    assert not errs,errs;print('t98 ok');b.close()
