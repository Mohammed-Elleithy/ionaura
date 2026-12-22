# P5, B10 and C10: chapter data, simulators, new virtual labs and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/k_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    for ch,mn in [('p5',40),('b10',38),('c10',39)]:
        c=pg.evaluate("(id)=>{const c=CHAPTERS.find(c=>c.id===id);return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S[id+'/'+s[0]]),fl:FLASH[id].length,wk:WORKED[id].length}}",ch);print(ch,c);assert c['n']>=mn and c['mcq']>=12 and c['help'] and c['wk']>=3
    # Paper 6 sets: always 10 marks; generated MCQs always 4 different options
    r=pg.evaluate("()=>{const bad=[];for(let k=0;k<200;k++){P6.SETS.forEach(s=>{const [,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push(s.id+m);it.forEach(q=>{if(q.ty==='self'&&q.scheme.length<q.max)bad.push(s.id+q.p)});});P6.G2.forEach((g,i)=>{const q=g();if(new Set(q.o.map(String)).size!==4)bad.push('G2 '+i+q.o)});}return [...new Set(bad)]}");print('sets',r);assert not r
    def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
    lab('c10-oxy');pg.click('#vkh')
    for _ in range(4): pg.click('#vkm');pg.wait_for_timeout(700)
    pg.click('#vkl');assert '79 cm³ is left' in pg.inner_text('#vkq2');pg.screenshot(path=SH+'oxy.png')
    lab('b10-sweat');[pg.click('#vwg') for _ in range(6)];assert 'wet tube cooled more' in pg.inner_text('#vwq');pg.screenshot(path=SH+'sweat.png')
    lab('c10-water');pg.click('#wxG');pg.wait_for_timeout(1900);assert 'Water is present' in pg.inner_text('#wxT');pg.screenshot(path=SH+'water.png');pg.select_option('#wxL','s');pg.click('#wxP');assert 'not pure' in pg.inner_text('#wxT')
    lab('c10-clean');[pg.click('#wtN') for _ in range(4)];assert 'kills microbes' in pg.inner_text('#wtP')
    lab('b10-react')
    for _ in range(5): pg.click('#rtB');pg.wait_for_function("rtB.textContent==='TAP!'",timeout=9000);pg.click('#rtB')
    assert 'Mean' in pg.inner_text('#rtM');pg.screenshot(path=SH+'react.png')
    lab('p5-ohm');pg.click('#omG');assert '5.0' in pg.inner_text('#omD');pg.evaluate("()=>{omK.value=2;omK.oninput()}");pg.click('#omG');assert '2.5' in pg.inner_text('#omD');pg.screenshot(path=SH+'ohm.png')
    lab('p5-charge');pg.click('#chU');pg.click('#chB');assert 'Repel' in pg.inner_text('#chT');pg.wait_for_timeout(1100);pg.screenshot(path=SH+'charge.png')
    lab('p5-field')
    bx=pg.locator('#fdS').bounding_box()
    for X,Y in [(180,95),(180,70),(180,165),(262,130),(180,200)]:
        pg.mouse.click(bx['x']+X/360*bx['width'],bx['y']+Y/260*bx['height']);pg.click('#fdL')
    assert pg.locator('#fdT path').count()==10;pg.locator('#fdS').screenshot(path=SH+'field.png')
    def sim(ch,k): pg.evaluate("([c,k])=>{document.getElementById('t102')?.remove();const d=document.createElement('div');d.id='t102';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id===c).special[k];d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}",[ch,k]);pg.wait_for_timeout(300)
    for ch,k in [('b10','REFLEX'),('b10','GLUC'),('b10','THERM'),('c10','GREEN'),('c10','WTR')]:
        sim(ch,k)
        if k=='REFLEX': pg.click('#rfN');pg.wait_for_timeout(1000)
        if k=='GLUC': pg.wait_for_timeout(1500);pg.click('#glE');pg.wait_for_timeout(2500);assert pg.inner_text('#gli')=='high';pg.wait_for_timeout(9000);pg.click('#glR');pg.wait_for_timeout(2300);assert pg.inner_text('#glg')=='high'
        if k=='THERM': pg.click('#thC');pg.wait_for_timeout(1200)
        if k=='GREEN': pg.wait_for_timeout(2000);pg.evaluate("()=>{gnC.value=10;gnC.oninput()}");pg.wait_for_timeout(8000);assert float(pg.inner_text('#gnT'))>16
        pg.locator('#t102').screenshot(path=SH+k+'.png')
    for ch in ['p5','b10','c10']:
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.set_viewport_size({'width':1300,'height':1150});pg.evaluate("(id)=>{const A=[...new Set(CHAPTERS.find(c=>c.id===id).questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}",ch);pg.screenshot(path=SH+'art_'+ch+'.png')
    print('errs',errs);assert not errs;print('T102 ok')
