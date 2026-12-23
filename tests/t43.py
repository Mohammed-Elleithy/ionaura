import asyncio
from playwright.async_api import async_playwright
open('/tmp/Cells_worksheet.pdf','w').write('Cells worksheet\n')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/pagead2**',lambda r:r.abort())
    await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(800)
    await pg.click('#tR');await pg.click('[data-r="teacher"]');print('subject field visible:',await pg.is_visible('#sj'))
    await pg.click('#dT');await pg.wait_for_timeout(1500)
    await pg.click('[data-t="materials"]');await pg.wait_for_timeout(800)
    await pg.set_input_files('#mf','/tmp/Cells_worksheet.pdf');await pg.wait_for_timeout(1200)
    await pg.click('.addl summary:has-text("Add a link")');await pg.fill('#lu','https://www.youtube.com/watch?v=abc');await pg.fill('#lt','Video: cells');await pg.click('#lf button');await pg.wait_for_timeout(800)
    await pg.fill('.mdue >> nth=0','2026-12-17');await pg.dispatch_event('.mdue >> nth=0','change');await pg.wait_for_timeout(500)
    print('T:',(await pg.inner_text('#tb'))[:400].replace('\n',' | '))
    await pg.screenshot(path='/tmp/mat_t.png',full_page=True)
    await pg.evaluate("Backend.setSubject('History')");await pg.reload();await pg.wait_for_timeout(1500)
    print('History nav:',(await pg.inner_text('#nav')).replace('\n',' '),'| preview shown:',await pg.query_selector('details.prev') is not None)
    await pg.click('#out');await pg.wait_for_timeout(800);await pg.click('#dS');await pg.wait_for_timeout(1500)
    await pg.click('#t-mat');await pg.wait_for_timeout(1000)
    print('S:',(await pg.inner_text('#app'))[:300].replace('\n',' | '))
    await pg.check('.mchk input >> nth=0');await pg.wait_for_timeout(400)
    await pg.screenshot(path='/tmp/mat_s.png',full_page=True)
    await pg.goto('http://localhost:8765/#cal');await pg.wait_for_timeout(1200);print('cal has material:', 'Material:' in await pg.inner_text('#app'))
    await pg.click('#out');await pg.wait_for_timeout(800);await pg.click('#dT');await pg.wait_for_timeout(1500);await pg.click('[data-t="materials"]');await pg.wait_for_timeout(800)
    print('done count:', 'done' in await pg.inner_text('#tb'), (await pg.inner_text('.mats')).split('\n')[1:3])
    print('errs',errs);await b.close()
asyncio.run(main())
