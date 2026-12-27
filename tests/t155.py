# B12 top-up (27 Dec 2026): counts, family simulator, new diagrams
from playwright.sync_api import sync_playwright
SH='/tmp/b12t_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    c=pg.evaluate("()=>{const c=CHAPTERS.find(c=>c.id==='b12'),q=c.questions,ids=q.map(x=>x.id),S=c.sections.map(s=>s[0]);return {n:q.length,mcq:q.filter(x=>x.ty==='mcq').length,dup:ids.length-new Set(ids).size,fl:FLASH.b12.length,wk:WORKED.b12.length,order:q.every((x,i)=>!i||S.indexOf(q[i-1].s)<=S.indexOf(x.s)),bad:q.filter(x=>!S.includes(x.s)||x.ty==='mcq'&&!(x.o&&x.o[x.a])||x.ty==='self'&&x.scheme.length<x.max||x.ty==='sort'&&x.items.some(i=>!x.bins[i[1]])||x.ty==='match'&&!(x.pairs&&x.pairs.length)).map(x=>x.id)}}");print(c)
    assert c['n']>=58 and c['mcq']>=28 and c['dup']==0 and c['fl']>=20 and c['wk']>=5 and c['order'] and not c['bad'],c
    pg.evaluate("()=>{const d=document.createElement('div');d.id='t155';d.style.cssText='width:700px;background:#111a2e;color:#fff';document.body.prepend(d);const s=CHAPTERS.find(x=>x.id==='b12').special.FAMILY;d.innerHTML=s.html();s.setup(d);window.scrollTo(0,0)}")
    pg.wait_for_timeout(300);assert pg.inner_text('#fmn')=='0' and '25%' in pg.inner_text('#fmE')
    pg.click('#fmN');pg.wait_for_timeout(250);pg.locator('#t155').screenshot(path=SH+'fly.png');pg.wait_for_timeout(700)
    assert pg.inner_text('#fmn')=='1' and 'genotype' in pg.inner_text('#fmM')
    for i in range(10): pg.click('#fmT')
    n=int(pg.inner_text('#fmn'));cc=int(pg.inner_text('#fmc'));bo=int(pg.inner_text('#fmb'));print(n,cc,bo);assert n==101 and 8<cc<45 and 25<bo<76
    pg.locator('#t155').screenshot(path=SH+'sim.png')
    pg.select_option('#fmA','cc');pg.select_option('#fmB','cc');assert pg.inner_text('#fmn')=='0' and '100%' in pg.inner_text('#fmE')
    pg.click('#fmT');assert pg.inner_text('#fmc')=='10'
    pg.select_option('#fmA','CC');pg.click('#fmT');assert pg.inner_text('#fmc')=='0' and 'none' in pg.inner_text('#fmE')
    pg.click('#fmR');assert pg.inner_text('#fmn')=='0'
    pg.set_viewport_size({'width':1300,'height':1000});pg.evaluate("()=>{const A=[...new Set(CHAPTERS.find(c=>c.id==='b12').questions.filter(q=>/^g/.test(q.id)).map(q=>q.art).filter(a=>/<svg/.test(a||'')))];document.body.innerHTML='<div style=\"display:grid;grid-template-columns:repeat(2,1fr);gap:12px;background:#ddd;padding:10px\">'+A.map(a=>'<div>'+a+'</div>').join('')+'</div>'}");pg.screenshot(path=SH+'art.png',full_page=True)
    print('errs',errs);assert not errs;print('T155 ok')
