# P3, B8 and C8: chapter data, simulators, new virtual labs and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/n_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    for ch,mn in [('p3',50),('b8',40),('c8',40)]:
        c=pg.evaluate("(id)=>{const c=CHAPTERS.find(c=>c.id===id);return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S[id+'/'+s[0]]),fl:FLASH[id].length,wk:WORKED[id].length}}",ch);print(ch,c);assert c['n']>=mn and c['mcq']>=12 and c['help'] and c['wk']>=3
    # Paper 6 sets: always 10 marks; generated MCQs always 4 different options
    r=pg.evaluate("()=>{const bad=[];for(let k=0;k<200;k++){P6.SETS.forEach(s=>{const [,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push(s.id+m);it.forEach(q=>{if(q.ty==='self'&&q.scheme.length<q.max)bad.push(s.id+q.p)});});P6.G2.forEach((g,i)=>{const q=g();if(new Set(q.o.map(String)).size!==4)bad.push('G2 '+i+q.o)});}return [...new Set(bad)]}");print('sets',r);assert not r
    def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
    lab('p3-rad');[pg.click('#vrg1') for _ in range(5)];t=pg.inner_text('#vrd');print(t.split('\n')[-1]);assert '46' in t and '59' in t;pg.screenshot(path=SH+'rad.png');pg.click('#vrs [data-k="1"]');[pg.click('#vrg1') for _ in range(5)];assert 'absorber' in pg.inner_text('#vrq');pg.screenshot(path=SH+'rad2.png')
    lab('p3-cond');pg.click('#vqg');pg.wait_for_timeout(8000);pg.screenshot(path=SH+'cond.png');assert 'aluminium' in pg.inner_text('#vqd')
    lab('b8-hand')
    for k in range(3):
        pg.click(f'#vhs [data-k="{k}"]');pg.click('#vhp');pg.click('#vhi');n=pg.locator('#vhc circle').count();pg.fill('#vhn',str(n));pg.click('#vhk')
        if k==0: pg.screenshot(path=SH+'hand.png')
    assert 'All three done' in pg.inner_text('#vhm')
    lab('p3-heat');pg.click('#hiG');pg.wait_for_timeout(9000);pg.screenshot(path=SH+'heat.png');assert pg.inner_text('#hiZ') in('liquid (water)','melting')
    lab('c8-halo');pg.select_option('#haS','2');pg.click('#haG');assert 'iodine has been displaced' in pg.inner_text('#haT');pg.wait_for_timeout(1100);pg.screenshot(path=SH+'halo.png');pg.select_option('#haX','2');pg.click('#haG');assert 'No reaction' in pg.inner_text('#haT')
    lab('b8-model');pg.click('#spG');pg.wait_for_function("document.querySelectorAll('#spT tr').length>1",timeout=60000);pg.screenshot(path=SH+'spread.png')
    def sim(ch,k): pg.evaluate("([c,k])=>{document.getElementById('t100')?.remove();const d=document.createElement('div');d.id='t100';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id===c).special[k];d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}",[ch,k]);pg.wait_for_timeout(300)
    sim('p3','GASBOX');pg.evaluate("()=>{gbV.value=50;gbV.oninput()}");assert '200 kPa' in pg.inner_text('#gbT') if False else '200 kPa' in pg.text_content('#gbT');pg.locator('#t100').screenshot(path=SH+'gas.png')
    sim('b8','MATCH')
    for s in 'trc': 
        pg.click(f'[data-ab={s}]')
        if 'It fits' in pg.inner_text('#abM'): break
    assert 'It fits' in pg.inner_text('#abM');pg.wait_for_timeout(1300);pg.locator('#t100').screenshot(path=SH+'match.png')
    sim('c8','ALK');pg.click('[data-al="2"]');pg.wait_for_timeout(900);pg.locator('#t100').screenshot(path=SH+'alk.png');pg.wait_for_timeout(2500);pg.click('[data-al="3"]');pg.wait_for_timeout(300)
    pg.set_viewport_size({'width':390,'height':800});sim('p3','HEATIT');pg.evaluate("t100.style.width='370px'");assert pg.evaluate("t100.scrollWidth<=t100.clientWidth+1")
    for ch in ['p3','b8','c8']:
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.set_viewport_size({'width':1300,'height':1150});pg.evaluate("(id)=>{const A=[...new Set(CHAPTERS.find(c=>c.id===id).questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}",ch);pg.screenshot(path=SH+'art_'+ch+'.png')
    print('errs',errs);assert not errs;print('T100 ok')
