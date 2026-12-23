# P4, B9 and C9: chapter data, simulators, new virtual labs and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/m_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    for ch,mn in [('p4',50),('b9',39),('c9',40)]:
        c=pg.evaluate("(id)=>{const c=CHAPTERS.find(c=>c.id===id);return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S[id+'/'+s[0]]),fl:FLASH[id].length,wk:WORKED[id].length}}",ch);print(ch,c);assert c['n']>=mn and c['mcq']>=12 and c['help'] and c['wk']>=3
    # Paper 6 sets: always 10 marks; generated MCQs always 4 different options
    r=pg.evaluate("()=>{const bad=[];for(let k=0;k<200;k++){P6.SETS.forEach(s=>{const [,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push(s.id+m);it.forEach(q=>{if(q.ty==='self'&&q.scheme.length<q.max)bad.push(s.id+q.p)});});P6.G2.forEach((g,i)=>{const q=g();if(new Set(q.o.map(String)).size!==4)bad.push('G2 '+i+q.o)});}return [...new Set(bad)]}");print('sets',r);assert not r
    def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
    lab('p4-echo');pg.click('#veg');pg.wait_for_function("document.querySelector('#veq').textContent.includes('Finished')",timeout=30000);t=float(pg.inner_text('#vet'));D=int(__import__('re').search(r'× 2 × (\d+) m',pg.inner_text('#veq')).group(1));pg.fill('#vea',str(round(20*D/t)));pg.click('#vek');assert 'Correct' in pg.inner_text('#veq');pg.screenshot(path=SH+'echo.png')
    lab('p4-refr');pg.click('#ryB');pg.evaluate("()=>{ryI.value=42;ryI.oninput()}");assert 'Total internal' in pg.inner_text('#ryT');pg.evaluate("()=>{ryI.value=41;ryI.oninput()}");assert 'refraction' in pg.inner_text('#ryT');pg.screenshot(path=SH+'refr.png')
    lab('p4-lens');pg.evaluate("()=>{lnU.value=15;lnU.oninput()}");assert '30 cm' in pg.inner_text('#lnT');pg.screenshot(path=SH+'lens.png')
    lab('b9-lime')
    for _ in range(5): pg.click('#vii');pg.wait_for_timeout(4200)
    assert 'S turned cloudy first' in pg.inner_text('#viq');pg.screenshot(path=SH+'lime.png')
    lab('b9-yeast');pg.evaluate("()=>{vyr.value=40;vyr.oninput()}");pg.click('#vyg');pg.wait_for_timeout(6000);pg.screenshot(path=SH+'yeast.png');pg.wait_for_function("document.querySelectorAll('#vyd tr').length>1",timeout=20000);print(pg.inner_text('#vyd').split('\n')[-1])
    lab('b9-exer');pg.click('[data-br="2"]');pg.screenshot(path=SH+'exer.png')
    lab('c9-rust');[pg.click('#vud') for _ in range(7)];assert 'Rust in tube 1.' in pg.inner_text('#vuq');pg.screenshot(path=SH+'rust.png')
    lab('c9-acid');pg.click('#maG');pg.wait_for_timeout(4000);pg.screenshot(path=SH+'acid.png');pg.wait_for_function("document.querySelector('#maV0').textContent=='58'",timeout=20000)
    lab('c9-disp');pg.select_option('#dpA','1');pg.click('#dpG');assert 'Displacement!' in pg.inner_text('#dpT');pg.wait_for_timeout(1700);pg.screenshot(path=SH+'disp.png');pg.select_option('#dpA','3');pg.click('#dpG');assert 'No reaction' in pg.inner_text('#dpT')
    def sim(ch,k): pg.evaluate("([c,k])=>{document.getElementById('t101')?.remove();const d=document.createElement('div');d.id='t101';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id===c).special[k];d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}",[ch,k]);pg.wait_for_timeout(300)
    for ch,k in [('p4','WAVES'),('p4','SOUND'),('b9','DIFF'),('c9','FURN')]:
        sim(ch,k)
        if k=='WAVES': pg.evaluate("()=>{wvF.value=2;wvF.oninput()}")
        if k=='FURN': [pg.click('#fuF') for _ in range(5)];assert '6 of 6' in pg.inner_text('#fuT')
        if k=='DIFF':
            pg.wait_for_timeout(11000);a=int(pg.inner_text('#dfN'));pg.uncheck('#dfF');pg.wait_for_timeout(25000);b2=int(pg.inner_text('#dfN'));print('oxygen',a,b2);assert b2<a*.6
        if k=='SOUND': pg.click('#soG');pg.wait_for_timeout(300);pg.click('#soX')
        pg.locator('#t101').screenshot(path=SH+k+'.png')
    for ch in ['p4','b9','c9']:
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.set_viewport_size({'width':1300,'height':1150});pg.evaluate("(id)=>{const A=[...new Set(CHAPTERS.find(c=>c.id===id).questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}",ch);pg.screenshot(path=SH+'art_'+ch+'.png')
    print('errs',errs);assert not errs;print('T101 ok')
