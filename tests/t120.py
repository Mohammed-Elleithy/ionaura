# Science tools: periodic table, calculation gym, balancing lab, search. For student and teacher, desktop and phone.
from playwright.sync_api import sync_playwright
import os
SH=os.environ.get('SHOT','/tmp/t120_')
with sync_playwright() as p:
    b=p.chromium.launch()
    for role,w in (('dS',1200),('dT',390),('dPa',390)):
        pg=b.new_page(viewport={'width':w,'height':850});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);J("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#'+role);pg.wait_for_timeout(1500)
        side=lambda:J("document.documentElement.scrollWidth-innerWidth")
        # search
        pg.keyboard.press('Control+k');pg.wait_for_selector('#smq')
        if role=='dPa':
            pg.fill('#smq','osmosis');assert 'Nothing found' in pg.inner_text('#smr');pg.fill('#smq','calen');pg.keyboard.press('Enter');pg.wait_for_timeout(300);assert J("location.hash")=='#cal';assert not errs,errs;continue
        pg.fill('#smq','osmosis');t=pg.inner_text('#smr');assert 'B2' in t or 'Osmosis' in t,t;pg.screenshot(path=SH+role+'_s.png')
        pg.fill('#smq','photosinthesis');assert 'hotosynthesis' in pg.inner_text('#smr'),'typo';pg.keyboard.press('Escape');assert not pg.locator('#smsd').count()
        pg.click('#srchb' if w>700 else '#srchm');pg.fill('#smq','iron (fe)' if 0 else 'periodic');pg.keyboard.press('Enter');pg.wait_for_selector('.el')
        assert pg.locator('.el').count()==118 and pg.locator('.t-om[data-z="8"]').count()==0;assert side()<=1,side()
        pg.click('[data-z="17"]');t=pg.inner_text('#ptd');assert '2,8,7' in t and 'Halogens'.lower() in pg.inner_text('.smbar').lower();pg.wait_for_timeout(500);pg.screenshot(path=SH+role+'_pt.png',full_page=True)
        pg.click('#ptq')
        for i in range(12):
            z=J("document.getElementById('app').dataset.ans")
            if i%4==3: pg.click(f'[data-z="{119-int(z)}"]');assert 'Try once more' in pg.inner_text('#ptm')
            pg.click(f'[data-z="{z}"]');assert 'Correct' in pg.inner_text('#ptm'),(i,z,pg.inner_text('#ptm'));pg.click('#ptn')
        assert '9 of 12' in pg.inner_text('#ptm'),pg.inner_text('#ptm')
        # gym
        J("location.hash='#eq'");pg.wait_for_selector('.eqc');assert side()<=1;pg.screenshot(path=SH+role+'_eq0.png')
        for q in J("IonSmart.ALL.map(q=>q.id)"):
            J(f"location.hash='#eq-{q}'");pg.wait_for_timeout(120)
            for i in range(4):
                f=J("document.getElementById('app').dataset.form")
                if pg.locator('[data-f]').count():
                    if i==0: pg.locator(f'[data-f]:not([data-f="{f}"])').first.click();assert 'Not this one' in pg.inner_text('#eqfb')
                    pg.click(f'[data-f="{f}"]')
                a=float(J("document.getElementById('app').dataset.num"))
                if i==0: pg.fill('#eqi',str(a*1000));pg.click('#eqa .btn');assert 'size is wrong' in pg.inner_text('#eqfb')
                if i==0: pg.click('#eqh')
                pg.fill('#eqi',f'{a:.4g}');pg.click('#eqa .btn');t=pg.inner_text('#eqfb');assert 'Correct' in t and 'NaN' not in t,(q,t)
                if i==1 and q in('spd','trn'): pg.screenshot(path=SH+role+'_eq_'+q+'.png')
                pg.click('#eqn')
            assert side()<=1,(q,side())
        J("location.hash='#eq-spd'");pg.wait_for_timeout(200);assert 'Level' in pg.inner_text('.smtop')
        J("location.hash='#eq-mixp'");pg.wait_for_timeout(200);assert 'Mixed' in pg.inner_text('h1')
        # balancing
        J("location.hash='#bal'");pg.wait_for_selector('.beq')
        for i in range(31):
            C=[int(x) for x in J("document.getElementById('app').dataset.coef").split(',')]
            if not all(c==1 for c in C): pg.click('#bh');assert 'Look at' in pg.inner_text('#bfb')
            for k,n in enumerate(C):
                for _ in range(n-1): pg.click(f'[data-d="{k}~1"]')
            assert 'Balanced' in pg.inner_text('#bfb'),(i,C);assert side()<=1,(i,side())
            if i in (1,9,22,25): pg.screenshot(path=SH+role+f'_b{i}.png')
            pg.click('#bnn')
        assert '11/11' in pg.inner_text('.smbar') ,pg.inner_text('.smbar')
        assert not errs,errs
        print('ok',role)
    print('t120 ok')
