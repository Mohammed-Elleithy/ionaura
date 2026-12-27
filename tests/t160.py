# Calendar by voice: add, move, remove, see a day; nothing changes before a tap; alarms for the phone; tap-first buttons; the microphone keeps the guess that fits.
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}';DB="JSON.parse(localStorage.getItem('triad-demo-db'))"
MIC="""window.webkitSpeechRecognition=class{start(){setTimeout(()=>{const f=(...a)=>{const r=a.map(t=>({transcript:t}));r.isFinal=true;return r;};window.__max=this.maxAlternatives;
 this.onresult({resultIndex:0,results:[f('who needs'),f('who needs help in your tent','who needs help in year ten')]});},60)}stop(){this.onend&&this.onend()}};delete window.SpeechRecognition;"""
L={'en':('Add a staff meeting on Thursday at 4pm and remind me 1 hour before','Add to my calendar','Tap a job'),'pt':('Adiciona uma reunião de pais na quinta às 16h','Adicionar ao meu calendário','Toque numa tarefa'),'es':('Añade una reunión con padres el jueves a las 4','Añadir a mi calendario','Toque una tarea')}
def say(pg,t):
    if not pg.locator('#qki').count():pg.click('#qkb')
    pg.wait_for_function("document.getElementById('qks')&&!document.getElementById('qks').disabled");pg.fill('#qki',t);pg.click('#qks');pg.wait_for_selector('.qkc');pg.wait_for_timeout(500)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,lang in ((1240,'en'),(390,'pt'),(390,'es')):
        cx=b.new_context(viewport={'width':w,'height':900},timezone_id='Europe/Lisbon',accept_downloads=True);cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+' '+(e.stack or '')[:260]))
        pg.clock.install(time='2027-01-05T10:00:00');pg.clock.resume()
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1');"+MIC)
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_selector('#ctabs');pg.wait_for_timeout(600)
        say(pg,L[lang][0]);n=len(pg.evaluate(DB).get('cal') or []);t=pg.inner_text('.qkc');assert L[lang][1] in t,t;assert pg.locator('[data-f=cdate]').input_value()=='2027-01-07' and pg.locator('[data-f=cfrom]').input_value()=='16:00'
        pg.locator('.qkp').screenshot(path=f'/tmp/cal_{w}_{lang}.png');assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: too wide'
        pg.click('[data-go="0"]');pg.wait_for_selector('[data-ics]');E=pg.evaluate(DB)['cal'];assert len(E)==n+1;e=E[-1];assert e['scope']=='personal' and e['start_time']=='16:00' and e['starts_on']=='2027-01-07',e
        g=pg.locator('[data-phone] a').get_attribute('href');assert 'dates=20270107T160000/20270107T170000&ctz=Europe%2FLisbon' in g,g
        with pg.expect_download() as d:pg.click('[data-ics]')
        f=open(d.value.path(),encoding='utf8').read();assert 'DTSTART:20270107T160000Z' in f
        if lang=='en':
            assert e['remind_min']==60 and e['title']=='Staff meeting' and 'TRIGGER:-PT60M' in f,(e,f)
            say(pg,'move the staff meeting to Friday at 5pm');assert pg.locator('[data-f=cev]').input_value()==e['id'],pg.inner_text('.qkc');assert next(x for x in pg.evaluate(DB)['cal'] if x['id']==e['id'])['starts_on']=='2027-01-07','Error: moved without a tap'
            pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');x=next(x for x in pg.evaluate(DB)['cal'] if x['id']==e['id']);assert (x['starts_on'],x['start_time'])==('2027-01-08','17:00'),x
            # a test and a homework can be moved; students see the new date
            say(pg,'homework on enzymes for year 10 due Friday');pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');h=pg.evaluate(DB)['homework'][-1]
            say(pg,'move the enzymes homework to next Tuesday');assert pg.locator('[data-f=cev]').input_value()==h['id'],pg.inner_text('.qkc');assert 'Students will see' in pg.inner_text('.qkc');pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');assert next(x for x in pg.evaluate(DB)['homework'] if x['id']==h['id'])['due_at'].startswith('2027-01-12T20:00')
            say(pg,'delete the enzymes homework on the 12th');pg.click('[data-go="0"]');pg.wait_for_timeout(400);assert any(x['id']==h['id'] for x in pg.evaluate(DB)['homework']),'Error: homework deleted by voice'
            say(pg,"I'm away on Friday");assert 'Staff meeting' in pg.inner_text('.qkl');pg.click('[data-go="0"]');pg.wait_for_selector('.calw');assert 'Friday' in pg.inner_text('.calw') and 'Staff meeting' in pg.inner_text('.calw')
            say(pg,'cancel my staff meeting');pg.click('[data-go="0"]');pg.wait_for_selector('.qkc.done');assert not any(x['id']==e['id'] for x in pg.evaluate(DB)['cal']);pg.wait_for_timeout(500);assert 'Staff meeting' not in pg.inner_text('.calw')
            # the normal form keeps a reminder too; the link box explains itself
            pg.click('#qkc');pg.click('#cadd');pg.fill('#cet','Duty');pg.fill('#ces','12:30');pg.select_option('#cer','10');pg.click('#cef .btn.p');pg.wait_for_selector('[data-ph]');assert pg.evaluate(DB)['cal'][-1]['remind_min']==10;pg.locator('[data-ph]').first.click();pg.wait_for_selector('.cphr [data-ics]')
            pg.click('#cfe summary');pg.click('#cfy');pg.wait_for_timeout(300);pg.click('#cvo');pg.wait_for_selector('[data-f=ctitle]');pg.click('[data-go="0"]');assert pg.inner_text('.qke')!='';pg.click('#qkc')
            # listening: repeated sentence once, and the guess that fits
            pg.click('#qkb');pg.wait_for_function("!document.getElementById('qks').disabled");pg.fill('#qki','');pg.click('#qkv');pg.wait_for_function("document.getElementById('qki').value.trim()==='who needs help in year ten'");assert pg.evaluate('__max')==5
        pg.reload();pg.wait_for_selector('#qkb');pg.click('#qkb');pg.wait_for_function("!document.getElementById('qks').disabled");assert L[lang][2] in pg.inner_text('#qkr');pg.locator('.qkp').screenshot(path=f'/tmp/tap_{w}_{lang}.png');pg.click('[data-tap=homework]');pg.wait_for_selector('.qkc [data-f=ch]');assert pg.locator('.qkw').count()<=1
        # students do not get teacher calendar tools
        pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.me='demo-s0';localStorage.setItem('triad-demo-db',JSON.stringify(d))}");pg.goto(B+'/demo/#cal');pg.reload();pg.wait_for_selector('.calw');assert not pg.locator('#cvo,#cfe,[data-ph]').count(),'Error: student sees teacher tools';pg.click('#cadd');assert not pg.locator('#cer').count()
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T160 ok');b.close()
