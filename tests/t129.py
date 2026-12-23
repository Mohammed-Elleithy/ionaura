# Lesson starter: ready in two clicks, mixed question types about the chosen topics, everything fits the board, answers, clock, PowerPoint, send to students, phone.
from playwright.sync_api import sync_playwright
import json,zipfile
FIT="(()=>{const g=document.getElementById('lqgr');return g.scrollHeight<=g.clientHeight+2&&[...g.querySelectorAll('.lqc')].every(c=>c.scrollWidth<=c.clientWidth+2)})()"
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((1366,768),(1920,1080),(390,800)):
        pg=b.new_page(viewport={'width':w,'height':h},accept_downloads=True);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(700);pg.click('#dT');pg.wait_for_timeout(1500)
        sets=[None,['b7|heart','b7|blood'],['c4|ely'],['p6|ser','p6|par'],['b2|osm','b2|diff'],['c3|form'],['p9|sol','p9|sun']] if w==1366 else [None,['p2|res']]
        for ks in sets:
            if ks: J(f"localStorage.setItem('ion-lst-demo-class','{json.dumps(ks)}')")
            pg.click('#startb');pg.wait_for_selector('#lgo');assert pg.locator('.tchip').count();pg.click('#lgo');pg.wait_for_selector('#lqgr .lqc')
            n=0;kinds=set();marks=0;small=99
            while True:
                pg.wait_for_timeout(80)
                if w>800: assert J(FIT),(w,ks,'does not fit');small=min(small,J("parseFloat(getComputedStyle(document.getElementById('lqgr')).fontSize)"))
                n+=pg.locator('#lqgr .lqc').count();marks+=sum(int(t.strip('[]')) for t in pg.locator('#lqgr header em').all_inner_texts());assert not pg.locator('.lqa').count()
                if pg.inner_text('#lnx').startswith('Next'): pg.click('#lnx')
                else: break
            assert 3<=n<=7 and 8<=marks<=10,(ks,n,marks)
            if w>800: assert small>=w/95,(ks,small)
            if ks: 
                tags=' '.join(pg.locator('#lqgr header small').all_inner_texts()).upper();assert ks[0][:2].upper() in tags,tags
            pg.click('#lnx');pg.wait_for_timeout(80);assert pg.locator('.lqa').count()
            if w>800: assert J(FIT),(w,ks,'answers do not fit')
            if ks is None:
                while not pg.locator('#lbk').is_disabled(): pg.click('#lbk')
                q=pg.inner_text('.lqc >> nth=0');pg.click('[data-w="0"]');assert pg.inner_text('.lqc >> nth=0')!=q
                pg.click('#lps');t=pg.inner_text('#lck');pg.wait_for_timeout(1300);assert pg.inner_text('#lck')==t;pg.click('#lpl');assert pg.inner_text('#lck')>t or t.startswith('9')
                pg.click('#lob');assert J("[...document.querySelectorAll('.lqhid')].length")>=1;pg.keyboard.press('ArrowRight')
                if w==1366:
                    with pg.expect_download() as d: pg.click('#lpp')
                    d.value.save_as('/tmp/t129.pptx');z=zipfile.ZipFile('/tmp/t129.pptx');assert len([x for x in z.namelist() if x.startswith('ppt/slides/slide')])>=2
                    pg.click('#ldv');pg.wait_for_timeout(500);assert 'Sent' in pg.inner_text('#ldv')
            pg.click('#lcl');assert not pg.locator('.lsov').count()
        assert J("document.documentElement.scrollWidth-innerWidth")<=1;assert not errs,errs;pg.close()
print('t129 ok')
