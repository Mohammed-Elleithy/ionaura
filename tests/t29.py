from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1200,'height':900},permissions=['clipboard-read','clipboard-write']);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(900)
    pg.goto('file:///tmp/demo/index.html#me');pg.wait_for_timeout(900);print('ladder:',pg.locator('.ladder summary').inner_text())
    pg.goto('file:///tmp/demo/index.html#ch-b1');pg.wait_for_timeout(900)
    # FAST mcq
    pg.locator('[data-o]').nth(0).click();pg.click('#chk');pg.wait_for_timeout(300)
    t=pg.locator('#qbox').inner_text();i=t.find('First try');print('FAST:',t[i:i+130].replace('\n',' '))
    pg.click('#chk');pg.wait_for_timeout(300)
    # SLOW mcq
    pg.wait_for_timeout(3000);pg.locator('[data-o]').nth(0).click();pg.click('#chk');pg.wait_for_timeout(300)
    t=pg.locator('#qbox').inner_text();i=t.find('First try');i=i if i>=0 else t.find('You scored');print('SLOW:',t[i:i+130].replace('\n',' '))
    # copy block
    copied=pg.evaluate("""()=>{const p=document.querySelector('#qbox .qcard h2, #qbox .qcard p');const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);const ev=new ClipboardEvent('copy',{bubbles:true,cancelable:true,clipboardData:new DataTransfer()});p.dispatchEvent(ev);return ev.defaultPrevented}""")
    print('copy blocked:',copied)
    # paste block on a self question
    for k in range(80):
        if pg.locator('#ta').count():break
        pg.eval_on_selector('#skp','e=>e.click()');pg.wait_for_timeout(80)
    blocked=pg.evaluate("""()=>{const t=document.getElementById('ta');const dt=new DataTransfer();dt.setData('text/plain','AI answer');const ev=new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:dt});t.dispatchEvent(ev);return [ev.defaultPrevented,t.value,window.ionPaste]}""")
    print('paste blocked:',blocked)
    print(errs);b.close()
