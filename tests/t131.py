# Next lesson page, cover pack, and files grouped by chapter (teacher and student).
from playwright.sync_api import sync_playwright
import zipfile
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1200,390):
        pg=b.new_page(viewport={'width':w,'height':800},accept_downloads=True);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate;side=lambda:J("document.documentElement.scrollWidth-innerWidth")
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1300);J("document.getElementById('out').click()");pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(1500)
        pg.click('#nextb');pg.wait_for_selector('.nlsn');assert pg.locator('.nlsn>li').count()==4 and side()<=1;assert all(x['height']<330 for x in [e.bounding_box() for e in pg.locator('.nlsn>li').all()])
        pg.select_option('#nll','45');assert '35–45' in pg.inner_text('.nlsn')
        pg.click('#nlt summary');pg.click('#nlb summary:has-text("Biology")');pg.click('.tch summary:has-text("B5 Plant")');[x.uncheck() for x in pg.locator('#nlb [data-k]:checked').all()];pg.check('[data-k="b5|test"]');pg.click('#nlo');t=pg.inner_text('.nlsn');assert 'Starch tests' in t and 'Testing a leaf' in t,t
        pg.click('#nl3');pg.wait_for_timeout(300);assert 'Sent' in pg.inner_text('#nl3');pg.click('#nl5');pg.wait_for_timeout(300);assert 'Sent' in pg.inner_text('#nl5')
        h=J("JSON.parse(localStorage.getItem('triad-demo-db')).homework.slice(-2)");assert len(h[0]['question_ids'])>=6 and len(h[1]['question_ids'])>=8 and len(set(h[1]['question_ids'])-set(h[0]['question_ids']))>=4,h
        if w==1200:
            with pg.expect_download(timeout=60000) as d: pg.click('#cv1')
            d.value.save_as('/tmp/t131.pptx');z=zipfile.ZipFile('/tmp/t131.pptx');assert b'Cover lesson' in z.read('ppt/slides/slide1.xml')
            with pg.expect_popup() as q: pg.click('#cv2')
            t=q.value.inner_text('body');assert 'Cover lesson' in t and 'Answers: for the teacher only' in t and 'who was absent' in t;q.value.close()
        pg.click('#nl1');pg.wait_for_selector('#lgo');pg.click('.lx')
        J("location.hash='#home'");pg.wait_for_timeout(900);pg.click('[data-t=materials]');pg.wait_for_selector('#mf',state='attached')
        pg.set_input_files('#mf',[{'name':n,'mimeType':'application/pdf','buffer':b'x'} for n in('B5 Photosynthesis slides.pdf','Osmosis worksheet.pdf','class rules.pdf','P1.pdf')]);pg.wait_for_timeout(1500)
        g=pg.locator('.mgr').all_inner_texts();assert [x[:2] for x in g][:3]==['B2','B5','P1'] and 'All chapters' in g[-1],g
        pg.locator('li:has-text("class rules") .mch').select_option('b1');pg.wait_for_timeout(500);assert pg.locator('.mgr').first.inner_text().startswith('B1') and side()<=1
        J("document.getElementById('out').click()");pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(1400);J("location.hash='#materials'");pg.wait_for_timeout(700);assert pg.locator('.mgr').count()==4 and side()<=1
        J("location.hash='#ch-b5'");pg.wait_for_timeout(1200);assert 'Photosynthesis slides' in pg.inner_text('.chmat'),errs;assert not errs,errs;pg.close()
print('t131 ok')
