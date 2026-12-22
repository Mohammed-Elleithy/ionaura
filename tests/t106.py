# B14 and B15: chapter data, simulators, new virtual labs and Paper 6 sets
from playwright.sync_api import sync_playwright
SH='/tmp/g_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    for ch,mn in [('b14',37),('b15',38)]:
        c=pg.evaluate("(id)=>{const c=CHAPTERS.find(c=>c.id===id);return {n:c.questions.length,mcq:c.questions.filter(q=>q.ty==='mcq').length,grp:new Set(c.questions.filter(q=>q.grp).map(q=>q.grp)).size,help:c.sections.every(s=>HELPME.S[id+'/'+s[0]]),fl:FLASH[id].length,wk:WORKED[id].length}}",ch);print(ch,c);assert c['n']>=mn and c['mcq']>=12 and c['help'] and c['wk']>=2
    # Paper 6 sets: always 10 marks; generated MCQs always 4 different options
    r=pg.evaluate("()=>{const bad=[];for(let k=0;k<200;k++){P6.SETS.forEach(s=>{const [,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push(s.id+m);it.forEach(q=>{if(q.ty==='self'&&q.scheme.length<q.max)bad.push(s.id+q.p)});});P6.G2.forEach((g,i)=>{const q=g();if(new Set(q.o.map(String)).size!==4)bad.push('G2 '+i+q.o)});}return [...new Set(bad)]}");print('sets',r);assert not r
    def lab(i): go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(400)
    lab('b15-soil')
    for v,sl in [('500','1'),('900','1.8')]:
        pg.evaluate("v=>{const s=document.querySelector('#vsr');s.value=v;s.oninput()}",v);pg.select_option('#vss',sl);n=pg.locator('#vst tr').count();pg.click('#vsg');pg.wait_for_function(f"document.querySelectorAll('#vst tr').length>{n}",timeout=12000)
    print(pg.inner_text('#vst').split('\n')[1:]);pg.screenshot(path=SH+'soil.png')
    lab('b14-web');pg.locator('[data-wb=rabbit]').click();assert 'rabbit' in pg.inner_text('#wbN') and 'mice' in pg.inner_text('#wbM');pg.screenshot(path=SH+'web.png')
    lab('b14-litter')
    for t,w,o in [('30','1','1'),('5','1','1'),('30','0.15','1'),('30','1','0.5')]:
        pg.evaluate("v=>{const s=document.querySelector('#ltT');s.value=v;s.oninput()}",t);pg.select_option('#ltW',w);pg.select_option('#ltO',o);pg.click('#ltG')
    v=[int(x.split('\t')[-1]) for x in pg.inner_text('#ltD').split('\n')[1:]];print(v);assert v[0]==min(v);pg.screenshot(path=SH+'litter.png')
    lab('b15-quad');[pg.click('#quG') for _ in range(30)];pg.click('#quV');print(pg.inner_text('#quM'));assert 'daisies' in pg.inner_text('#quM');pg.screenshot(path=SH+'quad.png')
    def sim(ch,k): pg.evaluate("([c,k])=>{document.getElementById('t106')?.remove();const d=document.createElement('div');d.id='t106';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id===c).special[k];d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}",[ch,k]);pg.wait_for_timeout(300)
    for ch,k in [('b14','ENERGY'),('b14','CYCLE'),('b15','FOREST'),('b15','SAVE')]:
        sim(ch,k)
        if k=='ENERGY': pg.select_option('#enC','2');assert pg.inner_text('#enP')=='1';pg.select_option('#enC','1');assert pg.inner_text('#enP')=='10'
        if k=='CYCLE': assert pg.inner_text('#cyT')=='steady';pg.check('#cyC');pg.wait_for_timeout(1500);assert pg.inner_text('#cyT')=='increasing' and int(pg.inner_text('#cyN'))>400
        if k=='FOREST':
            a=int(pg.inner_text('#foS'));[pg.click('#foC') for _ in range(3)];[pg.click('#foP') for _ in range(3)];c=int(pg.inner_text('#foS'));assert c<a;[pg.click('#foC') for _ in range(5)];assert int(pg.inner_text('#foS'))<c;pg.click('#foR');assert 'erosion' in pg.inner_text('#foM')
        if k=='SAVE':
            res={}
            for a in 'ABCD':
                for d in 'ABCD':
                    if a<d:
                        [pg.uncheck('#sv'+z) for z in 'ABCD'];pg.check('#sv'+a);pg.check('#sv'+d)
                        pg.click('#svG');res[a+d]=int(pg.inner_text('#svN').split(': ')[1])
            print(res);assert max(res,key=res.get)=='AB'
        pg.locator('#t106').screenshot(path=SH+k+'.png')
    for ch in ['b14','b15']:
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.set_viewport_size({'width':1300,'height':1150});pg.evaluate("(id)=>{const A=[...new Set(CHAPTERS.find(c=>c.id===id).questions.map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}",ch);pg.screenshot(path=SH+'art_'+ch+'.png')
    print('errs',errs);assert not errs;print('T106 ok')
