# Fix these gaps: mock marks > each student's own weakest topics > check two weeks later > who improved. Three languages, phone and computer.
import os,threading,functools,http.server,json
from playwright.sync_api import sync_playwright
R=os.environ.get('IONAURA_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{S.server_port}'
DB="JSON.parse(localStorage.getItem('triad-demo-db'))"
W={'en':'students improved','pt':'alunos melhoraram','es':'alumnos mejoraron'}
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,lang in ((1240,'en'),(390,'pt'),(390,'es')):
        cx=b.new_context(viewport={'width':w,'height':850});cx.route('https://**',lambda r:r.abort());pg=cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('ion-lang','{lang}');localStorage.setItem('ion-tour-done','1')")
        pg.goto(B+'/demo/');pg.wait_for_selector('#dT');pg.click('#dT');pg.wait_for_timeout(900);pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_selector('#gpo')
        # an unsaved change counts too: student 0 gets 1/10 in the second question (c2)
        x=pg.locator('#mg tr[data-s=demo-s0] .mk[data-i="1"]');x.fill('1');pg.wait_for_timeout(100)
        pg.click('#gpo');pg.wait_for_selector('#gpf');rows=pg.locator('#gpf tbody tr').count();assert rows>=5,rows;pg.locator('#gpf').scroll_into_view_if_needed();pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/gap1_{w}_{lang}.png')
        pg.click('#gps');pg.wait_for_selector('.gapb .kpis')
        d=pg.evaluate(DB);hs=[h for h in d['homework'] if len(h['question_ids'])>1 and h['question_ids'][1]=='gaps'];assert len(hs)==2,len(hs)
        h1=next(h for h in hs if not h.get('publish_at'));h2=next(h for h in hs if h.get('publish_at'))
        fo={f['student_id']:f['chapters'] for f in d['focus'] if f['homework_id']==h1['id']};assert fo['demo-s0'][0]=='c2' and len(fo)==rows,fo
        assert next(r for r in d['ares'] if r['student_id']=='demo-s0' and r['assessment_id']=='demo-as2')['marks'][1]==1,'Error: marks not saved'
        # each student's questions come only from their own topics (seen from the teacher's side)
        pg.evaluate(f"location.hash='#hwr-{h1['id']}'");pg.wait_for_selector('tr.clk[data-u=demo-s0]');assert not pg.locator('#libsh').count()
        # the student gets the same questions
        u=next(k for k in fo if d['users'].get(k,{}).get('role')=='student')
        pg.evaluate("u=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));d.me=u;localStorage.setItem('triad-demo-db',JSON.stringify(d))}",u)
        pg.goto(B+'/demo/#homework');pg.reload();pg.wait_for_timeout(1200);t=pg.inner_text('#app');assert h1['title'] in t and h2['title'] not in t,'Error: the check shows too early'
        pg.evaluate(f"location.hash='#hw-{h1['id']}'");pg.wait_for_timeout(1300);assert pg.locator('#eng').count() or pg.locator('.eng').count(),'Error: homework does not open'
        # two weeks later: everybody did both; half of them do better
        pg.evaluate("""([a,c,fo])=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));const t=new Date().toISOString();d.homework.find(h=>h.id===c).publish_at=t;let i=0;for(const u in fo){i++;for(const h of [a,c]){const g=h===a?5:(i%2?10:0);d.submissions.push({id:d.n++,homework_id:h,user_id:u,score:g,total:10,submitted_at:t});d.attempts.push({id:d.n++,user_id:u,chapter:fo[u][0],question_id:'f1',got:g,out_of:10,first_try:false,homework_id:h,created_at:t});}}d.me=Object.keys(d.users).find(k=>d.users[k].role==='teacher');localStorage.setItem('triad-demo-db',JSON.stringify(d))}""",[h1['id'],h2['id'],fo])
        pg.goto(B+'/demo/#as-demo-as2');pg.reload();pg.wait_for_selector('.gapb .kpis');pg.wait_for_timeout(500);t=pg.inner_text('.gapb');up=(rows+1)//2
        assert W[lang] in t and f'{rows}/{rows}' in t and f'{up}/{rows}' in t,t[:400]
        L=pg.locator('.gapb tbody tr').first.locator('td').nth(4).get_attribute('data-l');assert L=={'en':'Later check','pt':'Verificação','es':'Comprobación'}[lang],L;pg.locator('.gapb').scroll_into_view_if_needed();pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/gap2_{w}_{lang}.png')
        assert pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Error: page too wide'
        assert not errs,'Error: '+str(errs[:3]);cx.close()
    print('T151 ok');b.close()
