# Live polls: ask, vote, change, results hidden until shown, discuss and vote again, own question, bank question
from playwright.sync_api import sync_playwright
SH='/tmp/pl_'
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1240,'height':860});pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html'
    def role(r): pg.evaluate("()=>{location.hash='#home'}");pg.wait_for_timeout(300);pg.click('#drs');pg.wait_for_timeout(900);pg.click(r);pg.wait_for_timeout(1500)
    pg.goto(U);pg.wait_for_timeout(300);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500);pg.evaluate("location.hash='#poll'");pg.wait_for_selector('.plwait');role('#dT')
    pg.click('#pollb');pg.wait_for_selector('.plk');assert pg.locator('.plk button').count()==6;pg.screenshot(path=SH+'menu.png')
    pg.click('[data-k=own]');pg.fill('#plt','Which gas do plants take in?');o=pg.locator('[data-o]');o.nth(0).fill('Oxygen');o.nth(2).fill('Carbon dioxide');o.nth(3).fill('<b>Nitrogen</b>');pg.locator('[name=plr]').nth(1).check();pg.click('#plg .btn.p');assert 'empty' in pg.inner_text('#ple');pg.locator('[name=plr]').nth(2).check();pg.click('#plg .btn.p')
    pg.wait_for_selector('.plbig');assert '<b>Nitrogen</b>' in pg.inner_text('.plopt');assert pg.locator('.plbars').count()==0
    role('#dS');assert 'asking a question now' in pg.inner_text('#today');pg.click('.plnow');pg.wait_for_selector('.plbtn button');assert pg.locator('.plbtn button').count()==3;pg.locator('[data-v]').nth(0).click();pg.wait_for_timeout(300);pg.locator('[data-v]').nth(1).click();pg.wait_for_timeout(2600);assert pg.get_attribute('[data-v="1"]','aria-pressed')=='true' and 'Sent' in pg.inner_text('.plme');assert pg.locator('.plbars').count()==0;pg.set_viewport_size({'width':390,'height':800});pg.screenshot(path=SH+'stu.png');assert pg.evaluate("document.documentElement.scrollWidth")<=390;pg.set_viewport_size({'width':1240,'height':860})
    role('#dT');pg.click('#pollb');pg.wait_for_selector('.plbig');pg.click('[data-a=bots]');pg.wait_for_function("document.querySelector('.plbig b').textContent>=6",timeout=6000);pg.click('[data-a=names]');assert 'You' in pg.inner_text('.plnames');pg.click('[data-a=names]')
    pg.click('[data-a=show]');pg.wait_for_selector('.plbars');assert pg.locator('.plb.ok').count()==1 and 'Carbon dioxide' in pg.inner_text('.plb.ok');pg.wait_for_timeout(800);pg.screenshot(path=SH+'res.png')
    pg.click('[data-a=again]');pg.wait_for_selector('.plbig');pg.click('[data-a=bots]');pg.wait_for_timeout(1800);pg.click('[data-a=show]');pg.wait_for_selector('.plt u',state='attached');pg.screenshot(path=SH+'again.png')
    role('#dS');pg.evaluate("location.hash='#poll'");pg.wait_for_selector('.plbars');assert 'did not answer' in pg.inner_text('.plme')
    role('#dT');pg.click('#pollb');pg.wait_for_selector('.plk');assert pg.locator('.plold').count()==2;pg.click('[data-k=bank]');pg.select_option('#plc','b14');a=pg.inner_text('#plp');pg.click('#pln');assert pg.inner_text('#plp')!=a;pg.click('#plg .btn.p');pg.wait_for_selector('.plopt li');assert pg.locator('.plopt li').count()==4;pg.screenshot(path=SH+'bank.png')
    pg.click('[data-a=new]');pg.wait_for_selector('.plk')
    for k,n in (('abcd',4),('tf',2),('yn',2),('sure',4)):
        pg.click(f'[data-k={k}]');pg.click('#plg .btn.p');pg.wait_for_selector('.plbig');pg.click('[data-a=show]');pg.wait_for_selector('.plbars');assert pg.locator('.plb').count()==n;pg.click('[data-a=new]');pg.wait_for_selector('.plk')
    d=pg.locator('[data-dl]').first;n=pg.locator('.plold').count();d.click();d.click();pg.wait_for_timeout(300);assert pg.locator('.plold').count()==n-1
    assert not errs,errs;print('t109 ok');b.close()
