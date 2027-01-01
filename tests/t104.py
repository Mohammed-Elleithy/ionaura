# P7, B12 and C12: chapter data, simulators, new virtual labs and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/i_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    for ch,mn in [('p7',38),('b12',38),('c12',38)]:
        c=pg.evaluate("(id)=>{const c=CHAPTERS.find(c=>c.id===id);return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S[id+'/'+s[0]]),fl:FLASH[id].length,wk:WORKED[id].length}}",ch);print(ch,c);assert c['n']>=mn and c['mcq']>=12 and c['help'] and c['wk']>=3
    # Paper 6 sets: always 10 marks; generated MCQs always 4 different options
    r=pg.evaluate("()=>{const bad=[];for(let k=0;k<200;k++){P6.SETS.forEach(s=>{const [,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push(s.id+m);it.forEach(q=>{if(q.ty==='self'&&q.scheme.length<q.max)bad.push(s.id+q.p)});});P6.G2.forEach((g,i)=>{const q=g();if(new Set(q.o.map(String)).size!==4)bad.push('G2 '+i+q.o)});}return [...new Set(bad)]}");print('sets',r);assert not r
    def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
    lab('p7-emag')
    for c,m in [('2','1'),('2','2')]:
        pg.select_option('#vem',m);pg.evaluate("v=>{const s=document.querySelector('#ves');s.value=v;s.oninput()}",c);pg.click('#veg');pg.wait_for_timeout(1700)
        if m=='1': pg.screenshot(path=SH+'emag.png')
        pg.click('#veo');assert ('All the clips fall' if m=='1' else 'Some clips stay') in pg.inner_text('#veq')
    print(pg.inner_text('#ver').split('\n')[1:])
    lab('p7-ind')
    for v in '14':
        pg.select_option('#inV',v);pg.click('#inI');n=pg.locator('#inD tr').count();pg.wait_for_function(f"document.querySelectorAll('#inD tr').length>{n}",timeout=9000)
        if v=='1': pg.screenshot(path=SH+'ind.png')
        pg.click('#inO');pg.wait_for_function(f"document.querySelectorAll('#inD tr').length>{n+1}",timeout=9000)
    print(pg.inner_text('#inD').split('\n')[1:])
    lab('p7-motor');pg.wait_for_timeout(700);pg.screenshot(path=SH+'motor.png');d1=pg.inner_text('#mtd');pg.click('#mtR');assert pg.inner_text('#mtd')!=d1;pg.click('#mtM');assert pg.inner_text('#mtd')==d1
    lab('b12-model')
    for h in (900,860,820): pg.set_viewport_size({'width':1200,'height':h});assert pg.evaluate("()=>{const d=document.getElementById('demorib');return !d||getComputedStyle(d).position==='static'}"),'Error: the demo bar lies over the page'
    pg.set_viewport_size({'width':1200,'height':900})
    for _ in range(10): pg.click('#bdN')
    p1=int(pg.inner_text('#bdp'));w1=int(pg.inner_text('#bdw'));print('purple of 200',p1);assert p1+w1==200 and 120<=p1<=178,f'purple {p1} white {w1} parents '+pg.input_value('#bdA')+' '+pg.input_value('#bdB')+' '+pg.inner_text('#bdQ');pg.screenshot(path=SH+'breed.png')
    lab('c12-ions')
    for q in range(6):
        c,a=pg.evaluate("document.querySelector('[data-salt]').dataset.salt").split('|')
        for t in 'nafsbt': pg.click(f'[data-io={t}]')
        pg.click('[data-io=n]')
        if q==0: pg.wait_for_timeout(900);pg.screenshot(path=SH+'ions.png')
        pg.select_option('#ioC',c);pg.select_option('#ioA',a);pg.click('#ioK');assert 'Correct' in pg.inner_text('#ioM');pg.click('#ioN')
    lab('c12-gas')
    for q in range(5):
        g=pg.evaluate("document.querySelector('[data-gas]').dataset.gas");[pg.click(f'[data-gs="{t}"]') for t in (1,3,4,0,2)]
        if g=='carbon dioxide': pg.screenshot(path=SH+'gas.png')
        pg.select_option('#gsA',g);pg.click('#gsK');assert 'Correct' in pg.inner_text('#gsR');pg.click('#gsN')
    def sim(ch,k): pg.evaluate("([c,k])=>{document.getElementById('t104')?.remove();const d=document.createElement('div');d.id='t104';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id===c).special[k];d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}",[ch,k]);pg.wait_for_timeout(300)
    for ch,k in [('p7','GENR'),('p7','TRANS'),('b12','CELLD')]:
        sim(ch,k)
        if k=='GENR': pg.wait_for_timeout(3500)
        if k=='TRANS': pg.evaluate("()=>{trB.value=300;trB.oninput()}");assert pg.inner_text('#trQ').endswith('36 V');pg.check('#trD');assert 'does not change' in pg.inner_text('#trQ');pg.uncheck('#trD')
        if k=='CELLD': pg.click('#cdB');[pg.click('#cdN') for _ in range(3)];assert 'haploid' in pg.inner_text('#cdP')
        pg.locator('#t104').screenshot(path=SH+k+'.png')
    for ch in ['p7','b12','c12']:
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.set_viewport_size({'width':1300,'height':1150});pg.evaluate("(id)=>{const A=[...new Set(CHAPTERS.find(c=>c.id===id).questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}",ch);pg.screenshot(path=SH+'art_'+ch+'.png')
    print('errs',errs);assert not errs;print('T104 ok')
