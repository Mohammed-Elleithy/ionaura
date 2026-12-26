# C10 top-up (26 Dec 2026): counts, catalytic converter simulator, acid rain Paper 6 set, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/c10t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='c10'),q=c.questions,ids=q.map(x=>x.id);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.c10.length,wk:WORKED.c10.length,xt:q.filter(x=>x.xt&&!/^Extra \\(not examinable\\)/.test(x.p+x.ex)&&!/Extra \\(not examinable\\)/.test(x.ex)).length,bad:q.filter(x=>x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max||x.ty==='label'&&!x.ans).map(x=>x.id)}}");print(c)
    assert c['n']>=55 and c['mcq']>=25 and c['dup']==0 and c['fl']>=22 and c['wk']>=4 and c['xt']==0 and not c['bad'],c
    r=pg.evaluate("()=>{const s=P6.SETS.find(s=>s.id==='rainph'),bad=[];for(let k=0;k<300;k++){const[st,it]=s.make();const m=it.reduce((a,q)=>a+(q.max?q.max:(q.m||(q.ty==='plot'?2:1))),0);if(m!==10)bad.push('marks '+m);const d=it[0].data;if(d.some((p,i)=>i&&p[1]<=d[i-1][1])||d.some(p=>p[1]<4||p[1]>6))bad.push('data '+JSON.stringify(d));if(/NaN|undefined/.test(st+JSON.stringify(it)))bad.push('NaN')}return[...new Set(bad)]}");print('rainph',r);assert not r
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t153';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='c10').special.CATSIM;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}");pg.wait_for_timeout(7000)
    cold=int(pg.inner_text('#ctP'));print('cold',cold);assert cold<=20 and 'Cold' in pg.inner_text('#ctM')
    pg.locator('#t153').screenshot(path=SH+'cold.png')
    pg.evaluate("()=>{ctT.value=550;ctT.oninput()}");pg.wait_for_timeout(9000)
    hot=int(pg.inner_text('#ctP'));print('hot',hot);assert hot>=80 and 'Hot catalyst' in pg.inner_text('#ctM')
    pg.locator('#t153').screenshot(path=SH+'hot.png')
    pg.set_viewport_size({'width':1300,'height':1000});pg.evaluate("()=>{const A=[...new Set(CHAPTERS.find(c=>c.id==='c10').questions.filter(q=>/^k/.test(q.id)).map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(2,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}");pg.screenshot(path=SH+'art.png')
    print('errs',errs);assert not errs;print('T153 ok')
