# P6, B11 and C11: chapter data, simulators, new virtual labs and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/j_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    for ch,mn in [('p6',38),('b11',38),('c11',38)]:
        c=pg.evaluate("(id)=>{const c=CHAPTERS.find(c=>c.id===id);return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S[id+'/'+s[0]]),fl:FLASH[id].length,wk:WORKED[id].length}}",ch);print(ch,c);assert c['n']>=mn and c['mcq']>=12 and c['help'] and c['wk']>=3
    # Paper 6 sets: always 10 marks; generated MCQs always 4 different options
    r=pg.evaluate("()=>{const bad=[];for(let k=0;k<200;k++){P6.SETS.forEach(s=>{const [,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push(s.id+m);it.forEach(q=>{if(q.ty==='self'&&q.scheme.length<q.max)bad.push(s.id+q.p)});});P6.G2.forEach((g,i)=>{const q=g();if(new Set(q.o.map(String)).size!==4)bad.push('G2 '+i+q.o)});}return [...new Set(bad)]}");print('sets',r);assert not r
    def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
    lab('c11-fuel')
    for u in '02':
        pg.select_option('#vzu',u);pg.click('#vzg');pg.wait_for_timeout(5000);pg.click('#vzx')
    t=pg.inner_text('#vzr');print(t.split('\n')[1:]);assert t.count('no')>=2;pg.screenshot(path=SH+'fuel.png')
    lab('c11-brom');pg.select_option('#brH','1');pg.click('#brG');assert 'colourless' in pg.inner_text('#brM');pg.wait_for_timeout(1700);pg.screenshot(path=SH+'brom.png');pg.select_option('#brH','0');pg.click('#brG');assert 'Stays orange' in pg.inner_text('#brM')
    lab('b11-germ');[pg.click('#gmD') for _ in range(5)];assert 'dish 1.' in pg.inner_text('#gmM');pg.screenshot(path=SH+'germ.png')
    lab('b11-flower')
    for kk in ['petal','sepal','ovary','style','stig','fil','anther','ovule']: pg.evaluate("k=>document.querySelector(`[data-fl=${k}]`).dispatchEvent(new MouseEvent('click',{bubbles:true}))",kk)
    assert pg.inner_text('#flN')=='8';pg.screenshot(path=SH+'flower.png');pg.click('#flQ');assert 'Tap the' in pg.inner_text('#flT')
    lab('p6-ser');assert '0.50' in pg.inner_text('#bcT');pg.click('#bcB');assert '2.00' in pg.inner_text('#bcT');pg.screenshot(path=SH+'par.png');pg.check('#bcK');assert 'stay on' in pg.inner_text('#bcM')
    lab('p6-fuse');pg.click('#fuO');assert 'Correct fuse' in pg.inner_text('#fuM');pg.select_option('#fuA','3');pg.click('#fuO');assert 'melts' in pg.inner_text('#fuM');pg.select_option('#fuS','13');pg.uncheck('#fuC');pg.click('#fuX');assert 'Danger' in pg.inner_text('#fuM');pg.screenshot(path=SH+'fuse.png')
    def sim(ch,k): pg.evaluate("([c,k])=>{document.getElementById('t103')?.remove();const d=document.createElement('div');d.id='t103';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id===c).special[k];d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}",[ch,k]);pg.wait_for_timeout(300)
    for ch,k in [('p6','BUILD'),('b11','CYCLE'),('c11','BUILDM'),('c11','FRAC'),('c11','POLY')]:
        sim(ch,k)
        if k=='CYCLE': pg.evaluate("()=>{cyD.value=14;cyD.oninput()}");assert pg.inner_text('#cyT')=='Ovulation'
        if k=='BUILDM':
            for f,n,w in [('a',4,'butane'),('e',3,'propene'),('o',2,'ethanol')]: pg.select_option('#moF',f);pg.evaluate("n=>{moN.value=n;moN.oninput()}",n);assert pg.inner_text('#moT')==w,pg.inner_text('#moT')
            pg.select_option('#moF','e');pg.evaluate("n=>{moN.value=n;moN.oninput()}",4)
        if k=='FRAC': pg.select_option('#fcF','2');pg.click('#fcG');pg.wait_for_timeout(3600)
        if k=='POLY': pg.click('#poG');pg.click('#poG')
        pg.locator('#t103').screenshot(path=SH+k+'.png')
    for ch in ['p6','b11','c11']:
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.set_viewport_size({'width':1300,'height':1150});pg.evaluate("(id)=>{const A=[...new Set(CHAPTERS.find(c=>c.id===id).questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}",ch);pg.screenshot(path=SH+'art_'+ch+'.png')
    print('errs',errs);assert not errs;print('T103 ok')
