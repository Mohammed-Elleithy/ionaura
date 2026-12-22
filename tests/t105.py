# P8, B13 and P9: chapter data, simulators, new virtual labs and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/h_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    for ch,mn in [('p8',38),('b13',38),('p9',38)]:
        c=pg.evaluate("(id)=>{const c=CHAPTERS.find(c=>c.id===id);return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S[id+'/'+s[0]]),fl:FLASH[id].length,wk:WORKED[id].length}}",ch);print(ch,c);assert c['n']>=mn and c['mcq']>=12 and c['help'] and c['wk']>=2
    # Paper 6 sets: always 10 marks; generated MCQs always 4 different options
    r=pg.evaluate("()=>{const bad=[];for(let k=0;k<200;k++){P6.SETS.forEach(s=>{const [,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push(s.id+m);it.forEach(q=>{if(q.ty==='self'&&q.scheme.length<q.max)bad.push(s.id+q.p)});});P6.G2.forEach((g,i)=>{const q=g();if(new Set(q.o.map(String)).size!==4)bad.push('G2 '+i+q.o)});}return [...new Set(bad)]}");print('sets',r);assert not r
    def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
    lab('p9-crater')
    for h in '20','60','100':
        pg.evaluate("v=>{const s=document.querySelector('#vxr');s.value=v;s.oninput()}",h);n=pg.locator('#vxt tr').count();pg.click('#vxg');pg.wait_for_function(f"document.querySelectorAll('#vxt tr').length>{n}",timeout=9000)
    print(pg.inner_text('#vxt').split('\n')[1:]);pg.screenshot(path=SH+'crater.png')
    lab('p8-dice');pg.click('#hfG');pg.wait_for_function("+document.querySelector('#hfL').textContent<=40",timeout=30000);assert 'one half-life' in pg.inner_text('#hfM');pg.screenshot(path=SH+'half.png')
    lab('p8-abs')
    for src,ab in [('a','0'),('a','1'),('b','1'),('b','2'),('g','2'),('g','3'),('n','0')]: pg.select_option('#asX',src);pg.select_option('#asY',ab);pg.click('#asG')
    v=[int(x.split('\t')[-1]) for x in pg.inner_text('#asD').split('\n')[1:]];print(v);assert v[0]>500 and v[1]<45 and v[2]>450 and v[3]<60 and v[4]>450 and v[5]<120 and v[6]<45
    pg.select_option('#asX','b');pg.select_option('#asY','1');pg.wait_for_timeout(1500);pg.screenshot(path=SH+'abs.png')
    lab('p9-scale');pg.select_option('#slX','7');assert '5.4' in pg.inner_text('#sl3');pg.wait_for_timeout(600);pg.screenshot(path=SH+'solar.png')
    lab('b13-hunt')
    for _ in range(4): pg.click('#huA')
    rows=pg.inner_text('#huD').split('\n')[1:];print(rows);assert int(rows[-1].split('\t')[2])>=12;pg.screenshot(path=SH+'hunt.png')
    pg.locator('[data-hu] circle').first.dispatch_event('click');assert pg.inner_text('#hue')=='1'
    lab('b13-var');[pg.click('#vaA') for _ in range(10)];assert 'Continuous' in pg.inner_text('#vaM');pg.screenshot(path=SH+'vari.png')
    def sim(ch,k): pg.evaluate("([c,k])=>{document.getElementById('t105')?.remove();const d=document.createElement('div');d.id='t105';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id===c).special[k];d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}",[ch,k]);pg.wait_for_timeout(300)
    for ch,k in [('p8','ATOMB'),('b13','COURSE'),('p9','STAR'),('p9','LIGHT')]:
        sim(ch,k)
        if k=='ATOMB': pg.evaluate("()=>{abN.value=8;abN.oninput()}");assert pg.inner_text('#abT')=='carbon-14 atom'
        if k=='COURSE':
            [pg.click('#coT') for _ in range(7)];assert any(x in pg.inner_text('#coM') for x in ('dead','over'));pg.click('#coX');[pg.click('#coT') for _ in range(3)];[pg.click('#coS') for _ in range(2)];print(pg.inner_text('#coM'));o=pg.locator('#coG [fill="#f97316"]').count();t=pg.locator('#coG rect').count();assert t==0 or o/t>.5,(o,t)
        if k=='STAR':
            pg.select_option('#stM','v');[pg.click('#stN') for _ in range(5)];assert 'Black hole' in pg.inner_text('#stT')
        if k=='LIGHT': pg.select_option('#lgX','1');pg.click('#lgG');pg.wait_for_timeout(4000);assert '8.3 minutes' in pg.inner_text('#lgT'),pg.inner_text('#lgT')
        pg.locator('#t105').screenshot(path=SH+k+'.png')
    for ch in ['p8','b13','p9']:
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.set_viewport_size({'width':1300,'height':1150});pg.evaluate("(id)=>{const A=[...new Set(CHAPTERS.find(c=>c.id===id).questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}",ch);pg.screenshot(path=SH+'art_'+ch+'.png')
    print('errs',errs);assert not errs;print('T105 ok')
