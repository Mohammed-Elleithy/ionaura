# Paper 6 sets: every chapter has at least one, each is 10 marks whatever the readings, plotted points are inside the grid, model answers score full marks
from playwright.sync_api import sync_playwright
import os
SH=os.environ.get('SHOT','/tmp/t115_')
NEW=['foodt','sugar','pond','leafst','lipase','visk','coolc','gasdif','mgo','hydrate','cuplate','brine','stairs','bounce','insul','block','parres','trans','absorb','planets']
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':900,'height':1000});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(700)
    r=pg.evaluate("""()=>{const bad=new Set(),miss=(window.CHAPTERS||[]).filter(c=>/^[bcp]\\d+$/.test(c.id)&&!P6.SETS.some(s=>s.ch===c.id)).map(c=>c.id);
     for(let k=0;k<300;k++)P6.SETS.forEach(s=>{const[st,it]=s.make();const m=it.reduce((a,q)=>a+(q.max||q.m||1),0);if(m!==10)bad.add(s.id+' marks '+m);const all=st+JSON.stringify(it);if(/NaN|undefined|Infinity/.test(all))bad.add(s.id+' NaN');if(/\\d\\.\\d{5,}/.test(all.replace(/<svg.*?<\\/svg>/g,'').replace(/"tol":[\\d.e-]+/g,'')))bad.add(s.id+' long decimal');
      it.forEach(q=>{if(q.ty==='plot')q.data.forEach(([x,y])=>{if(x<q.ax.x0||x>q.ax.x1||y<q.ax.y0||y>q.ax.y1)bad.add(s.id+' off grid '+x+','+y)});if(q.ty==='num'&&!(q.a>0||q.a<0||q.a===0))bad.add(s.id+' answer '+q.p);if(q.ty==='self'&&q.scheme.length<q.max)bad.add(s.id+' scheme '+q.p);
       if(q.ty==='self')q.scheme.slice(0,q.max).forEach(p=>{const t=(q.ex+' '+p[0]).toLowerCase();if(!p[1].some(w=>t.includes(w)))bad.add(s.id+' key words '+p[0])});});});
     return{bad:[...bad],miss}}""");print(r,len(pg.evaluate("P6.SETS.map(s=>s.id)")));assert not r['bad'] and not r['miss'],r
    pg.click('#dS');pg.wait_for_timeout(1500)
    for s in NEW:
        pg.evaluate("location.hash='#home'");pg.wait_for_timeout(300);pg.evaluate("location.hash='#pp-6'");pg.wait_for_selector(f'[data-set="{s}"]');pg.click(f'[data-set="{s}"]');pg.wait_for_selector('#eng .qcard')
        assert not pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"),s
        k=0
        while k<11:
            k+=1;assert not pg.locator('#skp').count() or len(pg.locator('#eng .qcard').inner_text())>150,(s,k)
            if pg.locator('#pl').count(): assert pg.locator('#eng .qcard table.dt').count()==1,(s,'table not shown with the graph')
            if k>1 and pg.locator('#pl').count(): pg.wait_for_timeout(500)
            if k==1 or pg.locator('#pl').count() and not os.path.exists(SH+s+'_g.png'): pg.screenshot(path=SH+s+('_g.png' if pg.locator('#pl').count() and k>1 else '.png'))
            if not pg.locator('#skp').count() or not pg.locator('#skp').is_visible():break
            pg.eval_on_selector('#skp','e=>e.click()');pg.wait_for_timeout(80)
        assert k>=7,(s,k)
    assert not errs,errs;print('t115 ok')
