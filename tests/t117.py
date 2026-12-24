# Hands-on labs: a robot does all nine experiments from plan to report, takes every reading, and the results land in the results table. Also: wrong readings, bad plan, phone width.
from playwright.sync_api import sync_playwright
import os,sys,time,json
SH=os.environ.get('SHOT','/tmp/t117_')
QUAL=['b3-food','c12-ions','b6-amy','c9-disp','c8-halo','c12-gas']
PREP=['c7-cuso4','c2-salt','c3-mgo','b1-onion','c12-dist','c9-carb']
ALL=['p1-spring','p5-ohm','b2-osm','c1-cool','p4-lens','c7-titr','b4-temp','p1-pend','b5-light','b7-pot','p3-rad','c4-cu','p1-dens','p7-emag','c2-chrom','p4-refr','b4-ph','c9-acid','p3-heat','p6-ser','c6-thio','c6-marble','b9-lime','p7-ind','b15-quad','c1-ions','c6-cat','c7-tabs','p4-rip','b2-sa','c5-temp']
IDS=sys.argv[1:] or ALL
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1300)
    J=pg.evaluate
    def rd():
        for _ in range(3):
            pg.wait_for_selector('#bi',timeout=8000);t=J("document.getElementById('lbench').dataset.t");pg.fill('#bi',t);pg.click('#bf .btn');pg.wait_for_timeout(60)
            if not pg.locator('#bpan #bi').count():return
    for id in QUAL if not sys.argv[1:] else [i for i in IDS if i in QUAL]:
      for good in (1,0):
        J("location.hash='#lab'");pg.wait_for_timeout(300);J(f"location.hash='#lab-{id}'");pg.wait_for_selector('.lsteps');pg.click('[data-ls="5"]');pg.wait_for_selector('.bplan')
        for i in range(2):
            a=J(f"IonBench.X[`{id}`].plan[{i}].a");pg.click(f'[data-p="{i}~{a if good else 1-a}"]')
        pg.click('#bgo');n=0
        while pg.locator('#brun').count():
            pg.click('#brun');pg.wait_for_selector('#bex,[data-o]',timeout=6000)
            if n==0 and id=='c12-ions' or n==1: pg.screenshot(path=SH+id+'_2.png')
            if pg.locator('#bex').count(): pg.click('#bex');pg.wait_for_selector('[data-o]')
            v=J("document.getElementById('lbench').dataset.t")
            if n==0: pg.locator(f'[data-o]:not([data-o="{v}"])').first.click();assert 'again' in pg.inner_text('#bmsg')
            pg.click(f'[data-o="{v}"]');n+=1;pg.wait_for_timeout(50)
            if n==3: pg.screenshot(path=SH+id+'_3.png')
        assert n=={'b3-food':12,'c12-ions':10,'b6-amy':14,'c9-disp':16,'c8-halo':9,'c12-gas':16}[id],n;pg.click('#bnx');assert pg.locator('#bnx').is_disabled()
        for s in pg.locator('[data-q]').all(): s.select_option(index=1)
        pg.click('#bnx');t=pg.inner_text('.brep');print(id,good,pg.inner_text('.bsco'));assert ('Both decisions were right' in t)==bool(good) and 'undefined' not in t,t
        if good: pg.screenshot(path=SH+id+'_4.png');pg.click('#bsv');pg.wait_for_selector('.rin');assert sum(1 for r in pg.eval_on_selector_all('.rin','x=>x.map(i=>i.value)') if r)>=4
    for id in PREP if not sys.argv[1:] else [i for i in IDS if i in PREP]:
      for good in (1,0):
        J("location.hash='#lab'");pg.wait_for_timeout(300);J(f"location.hash='#lab-{id}'");pg.wait_for_selector('.lsteps');pg.click('[data-ls="5"]')
        for i in range(6):
            pg.wait_for_selector(f'[data-p="{i}~0"]');a=J(f"IonBench.X[`{id}`].st[{i}].a");pg.click(f'[data-p="{i}~{a if good else 1-a}"]');pg.wait_for_selector('#bnx',timeout=8000)
            if i==1: pg.screenshot(path=SH+id+'_1.png')
            pg.click('#bnx')
        for _ in range(3): pg.wait_for_selector('#bi');pg.fill('#bi',J("document.getElementById('lbench').dataset.t"));pg.click('#bf .btn');pg.wait_for_timeout(60)
        assert 'Correct' in pg.inner_text('#bmsg');pg.click('#bnx');sc=pg.inner_text('.bsco');print(id,good,sc);assert (sc=='100%')==bool(good);pg.screenshot(path=SH+id+f'_{good}.png')
        pg.click('#bsv');pg.wait_for_selector('.rin');assert all(pg.eval_on_selector_all('.rin','x=>x.map(i=>i.value)'))
    for id in [i for i in IDS if i not in QUAL+PREP]:
        J(f"location.hash='#lab-{id}'");pg.wait_for_selector('.lsteps');pg.click('[data-ls="5"]');pg.wait_for_selector('.bplan')
        n=pg.locator('.bplan').count();assert pg.locator('#bgo').is_disabled()
        for i in range(n): pg.click(f'[data-p="{i}~{J(f"IonBench.X[`{id}`].plan[{i}].a")}"]')
        pg.screenshot(path=SH+id+'_1.png');pg.click('#bgo')
        X=J(f"(()=>{{const c=IonBench.X['{id}'];return{{mode:c.mode,vals:c.vals,min:c.min,seq:!!c.seq,split:!!c.split,fade:!!c.fade,minR:c.minR||1,ni:c.inst?c.inst.length:0}}}})()")
        vals=X['vals'] if X['seq'] or X['mode']!='count' else X['vals'][:X['min']]
        for k,v in enumerate([v for v in vals for _ in range(X['minR'])]):
            if not X['seq']: pg.click(f'[data-v="{v}"]')
            if X['mode']=='tap':
                rd() if False else None
                pg.wait_for_selector('#bi');pg.fill('#bi',J("document.getElementById('lbench').dataset.t"));pg.click('#bf .btn');E=float(J("document.getElementById('lbench').dataset.e"))
                pg.click('#bop');pg.wait_for_timeout(int((E-1.0)/2.4*1000) if k else int(E/2.4*1000)+300);pg.click('#bop')
                if k==1: pg.screenshot(path=SH+id+'_2.png')
                for _ in range(120):
                    if 'colour changed' in pg.text_content('#bsc svg'):break
                    pg.click('#bdr')
                pg.click('#bst');pg.wait_for_selector('#bi');pg.fill('#bi',J("document.getElementById('lbench').dataset.t"));pg.click('#bf .btn');pg.wait_for_timeout(100);continue
            if X['mode']=='focus':
                V=J(f"IonBench.X['{id}'].V({v})")
                if k==0: pg.click('#brun');assert 'Not sharp' in pg.inner_text('#bmsg')
                pg.fill('#bsl',str(round(V,1)));pg.wait_for_timeout(60)
                if k==1: pg.screenshot(path=SH+id+'_2.png')
                pg.click('#brun');pg.wait_for_timeout(80);continue
            pg.click('#brun')
            if X['mode']=='read':
                if k==1: pg.wait_for_selector('#bi');pg.fill('#bi','999');pg.click('#bf .btn');assert 'Look again' in pg.inner_text('#bmsg');pg.screenshot(path=SH+id+'_2.png')
                for i in range(4):
                    try: pg.wait_for_function("document.querySelector('#bi')||document.querySelector('#bmsg.ok')",timeout=8000)
                    except Exception: break
                    if not pg.locator('#bi').count():break
                    pg.wait_for_selector('#bi',timeout=8000);pg.fill('#bi',J("document.getElementById('lbench').dataset.t"));pg.click('#bf .btn');pg.wait_for_timeout(60)
            elif X['mode']=='time':
                T=J(f"IonBench.X['{id}'].T({json.dumps(v)})")
                if X['fade']:
                    if T>300: pg.wait_for_function("!document.querySelector('#brun')||document.querySelector('#brun').textContent!=='Stop the clock'",timeout=30000)
                    else: pg.wait_for_function(f"parseInt(document.querySelector('#bsc svg .bck').textContent)>={T*1.03}",timeout=30000);pg.click('#brun')
                else:
                    pg.wait_for_timeout(300);pg.click('#brun');pg.wait_for_function(f"parseFloat(document.querySelector('#bsc svg .bck').textContent)>={10*T-.05}",timeout=30000)
                    pg.screenshot(path=SH+id+'_2.png') if False else None;pg.click('#brun')
                pg.wait_for_timeout(120)
            elif X['mode']=='count':
                if k==0: pg.wait_for_timeout(3000);pg.screenshot(path=SH+id+'_2.png')
                pg.wait_for_selector('#bi',timeout=30000);pg.fill('#bi',J("document.getElementById('lbench').dataset.t"));pg.click('#bf .btn');pg.wait_for_timeout(80)
        assert pg.locator('#bnx').is_enabled(),(id,pg.inner_text('#lbench')[:900])
        if X['minR']==3:  # leave out the odd result
            for v in X['vals']:
                q=[float(x) for x in pg.locator(f'[data-ax^="{v}~"]').all_inner_texts()];m=sorted(q)[1]
                for i,x in enumerate(q):
                    if x>m*1.35: pg.click(f'[data-ax="{v}~{i}"]')
            assert pg.locator('.brd.out').count()==1
        pg.click('#bnx');pg.wait_for_selector('#bcon');pg.screenshot(path=SH+id+'_3.png',full_page=True)
        if pg.locator('#bf').count(): pg.fill('#bi','1');pg.click('#bf .btn');assert pg.inner_text('#bmsg')
        pg.locator(f'[data-c="{J(f"IonBench.X[`{id}`].con.a")}"]').click();pg.click('#bnx');pg.wait_for_selector('.brep');sc=pg.inner_text('.bsco');pg.screenshot(path=SH+id+'_4.png')
        t=pg.inner_text('#lbench');assert X['minR']<3 or 'You left it out' in t,t;assert 'NaN' not in t and 'undefined' not in t,t
        pg.click('#bsv');pg.wait_for_selector('.rin');R=pg.eval_on_selector_all('.rin','x=>x.map(i=>i.value)');f=sum(1 for r in R if r);print(id,sc,f,'/',len(R));assert f>=len(R)*.5 and not any('NaN' in r or 'undefined' in r for r in R),R
        assert pg.locator('#lgr svg').count() or id in('c7-titr','b7-pot','c4-cu','p1-dens','c2-chrom','c9-acid','p6-ser','b9-lime','p7-ind','b15-quad','c7-tabs','c5-temp'),id
    # phone: no sideways scroll in any phase
    pg.set_viewport_size({'width':390,'height':800});J("location.hash='#lab-p1-spring'");pg.wait_for_timeout(500);pg.click('[data-ls="5"]');pg.wait_for_selector('.bplan')
    for i in range(2): pg.click(f'[data-p="{i}~1"]')
    pg.click('#bgo');assert not J("document.documentElement.scrollWidth>innerWidth+1");pg.click('#brun');pg.wait_for_selector('#bi');pg.screenshot(path=SH+'phone.png');assert not J("document.documentElement.scrollWidth>innerWidth+1")
    assert not errs,errs;print('t117 ok')
