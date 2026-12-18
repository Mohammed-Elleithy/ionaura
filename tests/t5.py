from playwright.sync_api import sync_playwright
import os

def answer(pg):
    if pg.locator('[data-o]').count(): pg.locator('[data-o]').first.click(); pg.click('#chk')
    elif pg.locator('#pl').count():
        box=pg.locator('#pl').bounding_box()
        for x,y in [(0,20),(2,22),(4,30),(6,42),(8,55),(10,66)]:
            pg.mouse.click(box['x']+(50+x*27)/340*box['width'],box['y']+(220-y*2.857)/262*box['height'])
        pg.click('#chk')
    elif pg.locator('#ta').count(): pg.fill('#ta','energy respiration water cells'); pg.click('#chk'); pg.click('#chk')
    elif pg.locator('#pad').count():
        bb=pg.locator('#pad').bounding_box()
        for k in range(4):
            pg.mouse.move(bb['x']+50+k*30,bb['y']+60);pg.mouse.down();pg.mouse.move(bb['x']+200,bb['y']+200,steps=4);pg.mouse.up()
        pg.click('#chk');pg.click('#chk')
    elif pg.locator('[data-qc]').count():
        while pg.locator('[data-qc]').count():
            pg.locator('[data-qc]').first.click(); pg.click('[data-qn]')
    elif pg.locator('#nv').count(): pg.fill('#nv','5'); pg.click('#chk')
    elif pg.locator('.dt input').count():
        for x in pg.locator('.dt input').all(): x.fill('1')
        pg.click('#chk')
    else:
        for s_ in pg.locator('#eng select').all(): s_.select_option(index=1)
        for r in pg.locator('.srow').all(): r.locator('button').first.click()
        pg.click('#chk')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append('PAGE '+str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('file:///home/claude/site2/index.html');pg.wait_for_timeout(800)
    pg.screenshot(path='/tmp/s_login.png')
    pg.click('#dS');pg.wait_for_timeout(900);pg.screenshot(path='/tmp/s_home.png',full_page=True)
    # practice
    pg.click('a.chc');pg.wait_for_timeout(700)
    for k in range(3):
        answer(pg);pg.wait_for_timeout(800);pg.click('#chk');pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/s_prac.png')
    pg.click('a.back');pg.wait_for_timeout(700)
    # homework
    pg.click('a.hwc');pg.wait_for_timeout(800)
    for k in range(12):
        if pg.locator('#sub').count(): break
        answer(pg)
        pg.wait_for_timeout(750)
        if pg.locator('#chk').count(): pg.click('#chk')
        pg.wait_for_timeout(200)
    pg.screenshot(path='/tmp/s_hwend.png')
    if pg.locator('#sub').count(): pg.click('#sub')
    pg.wait_for_timeout(1200);pg.screenshot(path='/tmp/s_home2.png',full_page=True)
    # teacher
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(1000)
    pg.screenshot(path='/tmp/t_home.png',full_page=True)
    pg.click('[data-t="homework"]');pg.wait_for_timeout(700);pg.click('#nh');pg.wait_for_timeout(300);pg.click('[data-r="10"]');pg.screenshot(path='/tmp/t_hwform.png',full_page=True)
    pg.click('#hwf .btn.p');pg.wait_for_timeout(800)
    pg.locator('a.hwc').last.click();pg.wait_for_timeout(900);pg.screenshot(path='/tmp/t_hwr.png',full_page=True)
    pg.locator('tr.clk').first.click();pg.wait_for_timeout(500)
    pg.goto('file:///home/claude/site2/index.html#home');pg.wait_for_timeout(900)
    pg.click('[data-t="homework"]');pg.wait_for_timeout(900);pg.click('[data-t="written"]');pg.wait_for_timeout(800)
    inp=pg.locator('[data-a]').first;inp.fill('1');pg.locator('[data-save]').first.click();pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/t_written.png',full_page=True)
    pg.set_viewport_size({'width':390,'height':850});pg.click('[data-t="students"]');pg.wait_for_timeout(700);pg.screenshot(path='/tmp/t_mob.png',full_page=True)
    print(errs)
    b.close()
