# One-page student report from test marks: numbers, languages, printing, comment, spreadsheet, privacy; and the public sample page in three languages.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
W={'en':('Student report','Topics to improve'),'pt':('Relatório do aluno','Temas a melhorar'),'es':('Informe del alumno','Temas que mejorar')}
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,lang in ((1240,'en'),(390,'pt'),(390,'es')):
        cx=b.new_context(viewport={'width':w,'height':850},accept_downloads=True);cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+' '+(e.stack or '')[:260]))
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1');window.print=()=>{{window.__p=(window.__p||0)+1;window.__n=document.querySelectorAll('#cardprint .icard').length}}")
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(900);pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_selector('#crds')
        # an unsaved mark is saved first: student 0 gets 1/10 in c2 -> 18/30 = 60% = B
        pg.locator('#mg tr[data-s=demo-s0] .mk[data-i="1"]').fill('1');pg.click('#crds');pg.wait_for_selector('.icard');pg.select_option('#ics',label='Aisha K.') if pg.locator('#ics option',has_text='Aisha K.').count() else None;pg.wait_for_timeout(250)
        t=pg.inner_text('.icard');assert W[lang][0].lower() in t.lower() and W[lang][1] in t and '60%' in t and '18/30' in t and 'C2' in t,t[:500]
        assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: too wide';pg.screenshot(path=f'/tmp/card_{w}_{lang}.png',full_page=True)
        pg.fill('#icc','Well done <script>x</script>');pg.click('#icf .p');pg.wait_for_function("document.querySelector('.iccm')");assert '<script>' in pg.inner_text('.iccm');d=pg.evaluate("JSON.parse(localStorage.getItem('triad-demo-db'))");r=next(r for r in d['ares'] if r['student_id']=='demo-s0' and r['assessment_id']=='demo-as2');assert r['comment'].startswith('Well done') and r['marks']==[9,1,8],r
        pg.click('#ic1');assert pg.evaluate('__n')==1;pg.click('#ica');assert pg.evaluate('__n')==5,pg.evaluate('__n')
        if lang=='en':
            pg.emulate_media(media='print');assert pg.locator('#cardprint header h2').first.is_visible() and pg.locator('#cardprint footer').first.is_visible(),'Error: the name is missing on paper';pg.emulate_media(media='null')
            pdf=pg.pdf(path='/tmp/cards.pdf',prefer_css_page_size=True);n=pdf.count(b'/Type /Page')-pdf.count(b'/Type /Pages');assert n==5,f'Error: {n} pages for 5 students'
        if lang=='en':
            with pg.expect_download() as dl:pg.click('#icx')
            x=open(dl.value.path(),encoding='utf-8-sig').read();assert 'Strongest topics' in x and 'C2 Atoms, elements and compounds %' in x and len(x.strip().split('\n'))>=6,x[:300]
            pg.select_option('#icl','pt');assert W['pt'][0].lower() in pg.inner_text('.icard').lower()
            pg.evaluate("location.hash='#home'");pg.wait_for_selector('#ctabs');assert not pg.locator('#cardprint').count(),'Error: print pages left behind';pg.wait_for_selector('[data-t=assess]');pg.click('[data-t=assess]');pg.wait_for_selector('[data-t=reports]');pg.click('[data-t=reports]');pg.wait_for_selector('#rcard a');pg.click('#rall');assert 'lost the most marks in' in pg.locator('#rlist textarea').first.input_value()
        # a student cannot open it
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.me='demo-s0';localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.goto(B+'/demo/#card-demo-as2');pg.reload();pg.wait_for_timeout(1200);assert not pg.locator('.icard').count(),'Error: a student sees the class reports'
        # public sample
        x='' if lang=='en' else '.'+lang;pg.goto(B+f'/sample-report{x}.html');pg.wait_for_selector('.icard');t=pg.inner_text('.icard');assert W[lang][1] in t and '70%' in t and 'undefined' not in t,t[:300];assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: sample too wide';pg.screenshot(path=f'/tmp/sam_{w}_{lang}.png',full_page=True)
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T158 ok');b.close()
