# Slides for every chapter: all 36 build, every slide fits a classroom screen, clicks reveal answers, PowerPoint opens as a valid file, student and phone view.
from playwright.sync_api import sync_playwright
import zipfile,sys
FULL=len(sys.argv)>1
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1366,'height':768},accept_downloads=True);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(700);pg.click('#dT');pg.wait_for_timeout(1500)
    C=J("CHAPTERS.map(c=>c.id)");tot=0;bad=[]
    for ch in ([x for x in sys.argv[1:] if x in C] or C) if FULL else ['b1','b7','c3','c12','p2','p5']:
        J(f"location.hash='#slides-{ch}'");pg.wait_for_function(f"document.querySelector('.back')&&document.querySelector('.back').getAttribute('href')==='#ch-{ch}'&&document.getElementById('dcn')&&document.getElementById('dcn').textContent");pg.click('#dgo');n=pg.locator('#djm option').count();tot+=n;assert n>=12,(ch,n)
        r=J("""async()=>{const o=[];const s=document.getElementById('djm');for(let i=0;i<s.options.length;i++){s.value=i;s.onchange({target:s});await new Promise(r=>setTimeout(r,20));const e=document.getElementById('dst');if(e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3||!e.innerText.trim())o.push([i+1,e.className.slice(15),e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth]);if(/undefined|NaN|\\[object/.test(e.innerText))o.push([i+1,'text',e.innerText.slice(0,80)]);}return o;}""")
        if r: bad.append((ch,r))
        pg.click('#dcl')
    print(tot,'slides',bad);assert not bad
    J("location.hash='#slides-b5~eq'");pg.wait_for_timeout(700);assert 'Photosynthesis' in pg.inner_text('#dol') and 'Leaf structure' not in pg.inner_text('#dol')
    pg.locator('[data-on]').nth(1).uncheck();k=pg.locator('#dol li').count();pg.click('#dgo');assert pg.locator('#djm option').count()<k
    pg.keyboard.press('ArrowRight');pg.keyboard.press('ArrowRight');pg.wait_for_timeout(100);a=J("document.querySelectorAll('.rv.off').length")
    while a==0: pg.keyboard.press('ArrowRight');pg.wait_for_timeout(50);a=J("document.querySelectorAll('.rv.off').length")
    pg.keyboard.press('ArrowRight');assert J("document.querySelectorAll('.rv.off').length")==a-1;pg.keyboard.press('ArrowLeft');assert J("document.querySelectorAll('.rv.off').length")==a;pg.click('#dcl')
    with pg.expect_download(timeout=90000) as d: pg.click('#dpp')
    d.value.save_as('/tmp/t130.pptx');z=zipfile.ZipFile('/tmp/t130.pptx');assert len([x for x in z.namelist() if x.startswith('ppt/slides/slide')])>=5 and not [x for x in z.namelist() if x.endswith('/')]
    J("document.getElementById('out').click()");pg.wait_for_timeout(700);pg.set_viewport_size({'width':390,'height':800});pg.click('#dS');pg.wait_for_timeout(1500);J("location.hash='#slides-p6'");pg.wait_for_timeout(900);assert not pg.locator('[data-on]').count() and J("document.documentElement.scrollWidth-innerWidth")<=1
    pg.click('#dgo');
    for i in range(12): pg.click('#dnx');pg.wait_for_timeout(30);assert J("document.getElementById('dst').scrollWidth-document.getElementById('dst').clientWidth")<=3,i
    assert not errs,errs
print('t130 ok')
