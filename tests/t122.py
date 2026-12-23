# Teaching planner: set up, dates skip holidays, tick lessons, undo, share, calendar, school view, too few lessons, phone.
from playwright.sync_api import sync_playwright
import datetime as dt
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1100,390):
        cx=b.new_context(viewport={'width':w,'height':900},accept_downloads=True);pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));J=pg.evaluate
        pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);J("localStorage.clear()");pg.reload();pg.wait_for_timeout(700);pg.click('#dT');pg.wait_for_timeout(1500)
        pg.click('[data-t="tplan"]');pg.wait_for_selector('#tpf');pg.click('#tpf .btn.p');assert 'at least one lesson' in pg.inner_text('#tpe2')
        for d in (1,2,3,4): pg.select_option(f'[data-wk="{d}"]','1')
        pg.fill('#ton','Mock exams');pg.fill('#tof','2027-01-18');pg.fill('#tot','2027-01-22');pg.click('#toa');assert 'Mock exams' in pg.inner_text('.tpoff')
        assert pg.input_value('[data-wk="1"]')=='1'
        pg.click('.tpch summary');a=pg.inner_text('.tpch li:nth-child(2) b');pg.click('.tpch li:nth-child(2) [data-mv$="~-1"]');assert pg.inner_text('.tpch li:nth-child(1) b')==a
        n=int(pg.inner_text('.tpch li:nth-child(3) .tpb i'));pg.click('.tpch li:nth-child(3) [data-es$="~1"]');assert int(pg.inner_text('.tpch li:nth-child(3) .tpb i'))==n+1
        pg.screenshot(path=f'/tmp/t122_{w}f.png',full_page=True)
        pg.click('#tpf .btn.p');pg.wait_for_selector('.tpk4');assert J("document.documentElement.scrollWidth-innerWidth")<=1
        t=pg.inner_text('.tp');assert 'On track' in t and 'You finish on' in t or 'short' in t or 'inside your revision' in t,t[:600]
        pg.screenshot(path=f'/tmp/t122_{w}p.png',full_page=True)
        need=int(pg.inner_text('.tpk4 div:nth-child(2) b'))
        # tick lessons; the need falls by one each time, undo brings it back
        for i in range(3): pg.locator('[data-dn]').first.click();pg.wait_for_timeout(350)
        assert int(pg.inner_text('.tpk4 div:nth-child(2) b'))==need-3,(need,pg.inner_text('.tpk4'))
        assert any(k in pg.inner_text('.tpst') for k in ('ahead','track','short'))
        pg.click('.tpundo .lnk');pg.wait_for_timeout(350);assert int(pg.inner_text('.tpk4 div:nth-child(2) b'))==need-2
        with pg.expect_download() as d: pg.click('#tpv')
        s=open(d.value.path(),encoding='utf-8-sig').read().split('\n');dates=[x.split(',')[0] for x in s[1:]]
        bad=[x for x in dates if '2026-12-19'<=x<='2027-01-04' or '2027-01-18'<=x<='2027-01-22' or '2027-03-20'<=x<='2027-04-06' or dt.date.fromisoformat(x).weekday()>3];assert not bad,bad[:5];assert dates==sorted(dates) and len(dates)>50
        with pg.expect_download() as d: pg.click('#tpi')
        s=open(d.value.path()).read();assert s.count('BEGIN:VEVENT')==len(dates) and 'SUMMARY:' in s
        pg.click('#tpal');pg.wait_for_timeout(200);assert pg.locator('.tpw').count()>20;assert 'Christmas' not in ''.join(pg.locator('.tphol').all_inner_texts()[1:2]);assert J("document.documentElement.scrollWidth-innerWidth")<=1
        pg.check('#tpsh');pg.wait_for_timeout(200)
        # calendar shows plan lessons
        J("location.hash='#cal'");pg.wait_for_selector('.cgrid');pg.click('#cnext');assert pg.locator('.cday em').count()>3
        J("location.hash='#home'");pg.wait_for_timeout(900);assert 'next lesson' in pg.inner_text('#ttoday')
        # reload keeps the plan; short of lessons
        pg.reload();pg.wait_for_timeout(1500);pg.click('[data-t="tplan"]');pg.wait_for_selector('.tpk4');pg.click('#tpc');pg.fill('#tpe','2027-04-26');pg.click('#tpf .btn.p');pg.wait_for_selector('.tpk4');t=pg.inner_text('.tp');assert 'short' in t and 'one more lesson' in t.lower(),t[:500]
        pg.click('[data-fit="1"]');pg.wait_for_timeout(300);assert 'squeezed' in pg.inner_text('.tp');pg.screenshot(path=f'/tmp/t122_{w}s.png',full_page=True)
        # student and school
        J("document.getElementById('out').click()");pg.wait_for_timeout(900);pg.click('#dS');pg.wait_for_timeout(1800);st=pg.inner_text('#today')
        J("document.getElementById('out').click()");pg.wait_for_timeout(900);pg.click('#dSc');pg.wait_for_timeout(2200);t=pg.inner_text('#tpls');assert 'Demo Teacher' in t,t
        print(w,'student today:',st[:160].replace('\n',' | '));assert not errs,errs
    print('t122 ok')
