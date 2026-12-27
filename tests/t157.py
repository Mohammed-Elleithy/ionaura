# Quick task and welcome chat for teachers: several jobs in one sentence, nothing changes before a tap, voice, three languages, phone and computer.
import os,threading,functools,http.server,re
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}';DB="JSON.parse(localStorage.getItem('triad-demo-db'))"
SAY={'en':'Homework on enzymes for Year 10 due Friday, and draft reports for Year 10','pt':'Marcar trabalho de casa sobre C2 para o 10.º ano até sexta e criar relatórios para o 10.º ano','es':'Poner deberes sobre C2 para 10º curso para el viernes y crear informes para 10º curso'}
W={'en':('Quick task','What subject do you teach?'),'pt':('Tarefa rápida','Que disciplina ensina?'),'es':('Tarea rápida','¿Qué asignatura enseña?')}
MIC="window.webkitSpeechRecognition=class{start(){window.__lang=this.lang;setTimeout(()=>{const r=[{transcript:'who needs help in year ten'}];r.isFinal=true;this.onresult({resultIndex:0,results:[r]});},60)}stop(){this.onend&&this.onend()}};delete window.SpeechRecognition;"
def page(b,w,lang):
    cx=b.new_context(viewport={'width':w,'height':850},accept_downloads=True);cx.route('https://**',lambda r:r.abort());pg=cx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)+' '+(e.stack or '')[:300]))
    pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1');"+MIC);pg.goto(B+'/demo/');pg.wait_for_selector('#dT');return cx,pg
def say(pg,t):
    if not pg.locator('#qki').count():pg.click('#qkb')
    pg.wait_for_function("document.getElementById('qks')&&!document.getElementById('qks').disabled");pg.fill('#qki',t);pg.click('#qks');pg.wait_for_selector('.qkc')
def signup(pg):
    pg.evaluate("document.body.classList.remove('demo');for(const e of document.querySelectorAll('.tabs,#af'))e.style.setProperty('display','block','important');document.getElementById('tR').click()");pg.click('[data-r=teacher]')
    pg.fill('#nm','New Teacher');pg.fill('#em','new.teacher@gmail.com');pg.fill('#sn','Some School');pg.fill('#sj','Biology');pg.fill('#pw','long-enough-1');pg.click('#go')
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,lang in ((1240,'en'),(390,'pt'),(390,'es')):
        cx,pg=page(b,w,lang);pg.click('#dT');pg.wait_for_selector('#ctabs');pg.wait_for_timeout(700)
        assert W[lang][0] in pg.inner_text('#qkb'),pg.inner_text('#qkb');n0=len(pg.evaluate(DB)['homework'])
        say(pg,SAY[lang]);assert pg.locator('.qkc').count()==2,pg.inner_text('#qkr');assert len(pg.evaluate(DB)['homework'])==n0,'Error: homework set without a tap'
        pg.wait_for_timeout(250);pg.screenshot(path=f'/tmp/qk_{w}_{lang}.png');assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: too wide'
        pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');H=pg.evaluate(DB)['homework'];assert len(H)==n0+1;h=H[-1];assert h['chapter']=='__personal' and h['question_ids'][0]=='10' and len(h['question_ids'])==2,h
        assert pg.evaluate("d=>new Date(d).getDay()",h['due_at'])==5
        pg.click('[data-go="1"]');pg.wait_for_selector('#rlist textarea',timeout=15000);assert not pg.locator('.qkp').count()
        if lang=='en':
            say(pg,'fix the gaps from the december mock');assert 'December' in pg.locator('[data-f=aid] option:checked').inner_text();pg.click('[data-go="0"]');pg.wait_for_selector('#gpf',timeout=15000)
            say(pg,'homework on photosynthesis for year 10 with 8 questions');pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');h=pg.evaluate(DB)['homework'][-1];assert h['chapter']!='__personal' and len(h['question_ids'])>=5,h
            say(pg,'make me an excel sheet for year 10')
            with pg.expect_download() as d:pg.click('[data-go="0"]')
            t=open(d.value.path(),encoding='utf-8-sig').read();assert 'December' in t and len(t.split('\n'))>=5,t[:200]
            say(pg,'create a class called Year 9 Chemistry');pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');assert any(c['name']=='Year 9 Chemistry' for c in pg.evaluate(DB)['classes'])
            say(pg,'blah blah');assert pg.locator('.qkc.unk').count()==1;pg.click('#qkc')
            pg.click('#qkb');pg.fill('#qki','');pg.click('#qkv');pg.wait_for_function("document.getElementById('qki').value.includes('year ten')");assert pg.evaluate('__lang')=='en-GB';pg.click('#qks');pg.click('[data-go="0"]');pg.wait_for_selector('[data-t=help][aria-selected=true]')
            for r in ('#live',):
                pg.evaluate(f"location.hash='{r}'");pg.wait_for_timeout(500);assert not pg.locator('#qkb').count(),'Error: button on '+r
        # students never get it
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.me='demo-s0';localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.goto(B+'/demo/#home');pg.reload();pg.wait_for_timeout(1300);assert not pg.locator('#qkb').count(),'Error: a student sees Quick task'
        assert not pg.errs,'Error: '+str(pg.errs[:3]);cx.close()
        # welcome chat, new teacher
        cx,pg=page(b,w,lang);signup(pg);pg.wait_for_selector('#wci');assert not pg.locator('#qkb').count();pg.click('[data-c="0"]');pg.wait_for_function("t=>document.getElementById('wcl').innerText.includes(t)",arg=W[lang][1]);pg.click('.wcc [data-c="1"]');pg.wait_for_timeout(200);pg.click('[data-c="0"]')
        pg.wait_for_timeout(200);pg.fill('#wci','year ten and eleven');pg.click('#wcf .p');pg.wait_for_selector('.wcr');assert pg.locator('.wcr').count()==2;pg.locator('[data-k]').first.fill('24');pg.screenshot(path=f'/tmp/wc_{w}_{lang}.png');pg.click('#wcs .p')
        pg.click('[data-c="0"]');pg.wait_for_selector('#wgo');pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/wc2_{w}_{lang}.png');assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: too wide';pg.click('#wgo');pg.wait_for_selector('#ctabs');pg.wait_for_timeout(600)
        d=pg.evaluate(DB);u=d['users'][d['me']];assert u['setup']['classes'][0]['n']==24 and len([c for c in d['classes'] if c['teacher_id']==d['me']])==1,u
        pg.reload();pg.wait_for_selector('#ctabs');assert '#welcome' not in pg.url,'Error: asks twice'
        # approved: the saved classes are one tap away, and never made twice
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.users[d.me].trial=false;localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.reload();pg.click('#qklb');pg.wait_for_function("document.querySelectorAll('#ctabs button').length===3");assert not pg.locator('#qklb').count();pg.wait_for_timeout(500);assert '0/24' in pg.inner_text('.codebox'),pg.inner_text('.codebox')
        assert not pg.errs,'Error: '+str(pg.errs[:3]);cx.close()
    # an approved teacher without classes: classes are made at the end; Skip also works
    for skip in (0,1):
        cx,pg=page(b,1240,'en');signup(pg);pg.wait_for_selector('#wci');pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.users[d.me].trial=false;d.classes=[];localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.reload();pg.wait_for_selector('#wci')
        if skip:pg.click('#wsk');pg.wait_for_selector('#st3')
        else:
            for c in ('0','0','0'):pg.click(f'.wcc [data-c="{c}"]');pg.wait_for_timeout(200)
            pg.click('[data-c="3"]');pg.click('[data-c="4"]');pg.click('#wcd');pg.click('#wcs .p');pg.wait_for_timeout(200);pg.click('[data-c="4"]');pg.click('#wgo');pg.wait_for_function("document.querySelectorAll('#ctabs button').length===2")
        assert not pg.errs,'Error: '+str(pg.errs[:3]);cx.close()
    print('T157 ok');b.close()
