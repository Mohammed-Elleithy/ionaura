# Papers 2, 4 and 6: practice with help, real exam mode (timing, saving, resume, answer sheet, marking), Paper 6 skills, virtual labs
import re
from playwright.sync_api import sync_playwright
SH='/tmp/pp_'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1240,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///tmp/demo/index.html'
    def go(h): pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(900)
    pg.goto(U);pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(1500)
    go('#papers');assert pg.locator('.pcard').count()==3;pg.screenshot(path=SH+'hub.png')
    X=lambda:pg.evaluate("()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('ion-exam-'));return k?JSON.parse(localStorage.getItem(k)):null}")
    # practice: skills gym + set + paper 2 topic
    go('#pp-6');n=pg.locator('[data-sk]').count();assert n>=17,n;pg.screenshot(path=SH+'p6.png',full_page=True)
    for i in range(n):
        pg.locator('[data-sk]').nth(i).click();pg.wait_for_timeout(120);assert pg.locator('#qbox .qcard').count()==1;pg.click('#ppb');pg.wait_for_timeout(250)
    pg.click('[data-set=spring]');pg.wait_for_timeout(300);assert pg.locator('#qbox .vis svg').count();pg.screenshot(path=SH+'set.png')
    go('#pp-2');pg.click('[data-sub=Physics]');pg.wait_for_timeout(500);assert pg.locator('#qbox .opts button').count()==4
    go('#pp-4');assert pg.locator('[data-ch]').count()>=10
    # Paper 2 full
    go('#pe-2');assert '40' in pg.inner_text('.cover');pg.screenshot(path=SH+'cover.png');pg.click('#pgo');pg.wait_for_selector('.xpaper');x=X()
    assert len(x['items'])==40 and x['mins']==45,(len(x['items']),x['mins']);sj=[q['_sj'] for q in x['items']];print({s:sj.count(s) for s in set(sj)});assert min(sj.count(s) for s in ('Biology','Chemistry','Physics'))>=12
    assert len({q['p']+q['id'] for q in x['items']})==40
    for i,q in enumerate(x['items']): 
        if i<38: pg.click(f'[data-bq="{i}"][data-j="{q["a"] if i<30 else (q["a"]+1)%4}"]')
    assert pg.inner_text('#xcn').startswith('38/40');pg.screenshot(path=SH+'sit2.png')
    pg.reload();pg.wait_for_timeout(1500);go('#papers');pg.click('.presume a');pg.wait_for_selector('.xpaper');assert pg.inner_text('#xcn').startswith('38/40')
    for t in ('calc','pt'): pg.click(f'[data-tool={t}]');pg.wait_for_timeout(150);pg.screenshot(path=SH+t+'.png')
    pg.click('.xth button')
    for k in ['2','×','(','3','+','4',')','=']: pg.click(f'[data-c="{k}"]')
    assert pg.inner_text('#cx')=='14';pg.click('.calcx')
    pg.click('#xfin');assert '39, 40' in pg.inner_text('.xun2');pg.click('#xyes');pg.wait_for_selector('#xres');assert pg.inner_text('.xsum .big b').replace('\n','').startswith('30/40'),pg.inner_text('.xsum .big')
    pg.screenshot(path=SH+'res2.png');pg.click('#xsv');pg.wait_for_timeout(500);go('#papers');assert '30/40' in pg.inner_text('.pcard.p2')
    assert pg.evaluate("()=>{const e=document.createElement('div');e.className='xpaper';document.body.append(e);const c=getComputedStyle(e).backgroundColor;e.remove();return c}")=='rgb(255, 255, 255)','exam paper must stay white in the dark theme'
    # Paper 4 full
    go('#pe-4');pg.click('#pgo');pg.wait_for_selector('.xpaper');x=X();N=lambda q:{'self':q.get('max'),'draw':q.get('max'),'num':q.get('m',1),'mcq':q.get('m',1),'table':len(q.get('rows',[])),'plot':q.get('m',2),'label':len(q.get('ans',[])),'cloze':len(re.findall(r'\[\[',q.get('text','')))}[q['ty']]
    tm=sum(N(q) for q in x['items']);print('paper 4 marks',tm,'questions',x['items'][-1]['qn'],'mins',x['mins']);assert 108<=tm<=130;assert max(q['qn'] for q in x['items'])>=8
    assert len({q['id'] for q in x['items']})==len(x['items'])
    for q in x['items']:
        s=f'[data-q="{q["id"]}"]'
        if q['ty']=='num': pg.fill(s,str(q['a']))
        elif q['ty']=='table': [pg.fill(s+f'[data-i="{i}"]',str(r[1])) for i,r in enumerate(q['rows'])]
        elif q['ty']=='label': [pg.fill(s+f'[data-i="{i}"]',a.lower()) for i,a in enumerate(q['ans'])]
        elif q['ty']=='self': pg.fill(s,' '.join((w[1][0] if w[1] else '') for w in q['scheme']) or 'answer')
        elif q['ty']=='cloze': [pg.select_option(s+f'[data-i="{i}"]',g.split('|')[0]) for i,g in enumerate(re.findall(r'\[\[(.+?)\]\]',q['text']))]
    pg.screenshot(path=SH+'sit4.png',full_page=True);pg.click('#xfin');pg.click('#xyes');pg.wait_for_selector('#xres');m=X()['m'];bad=[q['id'] for q in x['items'] if q['ty'] in('num','table','label','cloze') and m[q['id']]['got']!=m[q['id']]['of']];assert not bad,bad
    c=pg.locator('[data-ms]:not(:checked)');
    if c.count(): g=pg.inner_text('.xsum .big');c.first.check();
    pg.screenshot(path=SH+'res4.png',full_page=True)
    # Paper 6 full, plot + draw + run out of time
    go('#pe-6');pg.click('#pgo');pg.wait_for_selector('.xpaper');x=X();assert sum(N(q) for q in x['items'])==60 and x['mins']==90,(sum(N(q) for q in x['items']),x['mins'])
    pl=pg.locator('.xplot svg').first;pl.scroll_into_view_if_needed();bb=pl.bounding_box();pg.mouse.click(bb['x']+bb['width']*.5,bb['y']+bb['height']*.4);assert pg.locator('.xplot .pts path').count()==1
    pg.click('[data-tool=qa]');pg.wait_for_timeout(100);pg.screenshot(path=SH+'sit6.png');pg.click('.xth button');pg.locator('.xpaper').screenshot(path=SH+'p6paper.png')
    go('#papers');pg.evaluate("()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('ion-exam-'));const x=JSON.parse(localStorage.getItem(k));x.end=Date.now()+1500;localStorage.setItem(k,JSON.stringify(x))}");pg.reload();pg.wait_for_timeout(1200);go('#sit');pg.wait_for_selector('#xres',timeout=8000);assert 'Time ran out' in pg.inner_text('#app')
    # Core papers
    go('#papers');pg.click('#ptier [data-v=c]');pg.wait_for_timeout(400);assert 'Paper 1' in pg.inner_text('.pcard.p2') and 'Paper 3' in pg.inner_text('.pcard.p4');go('#pe-2');pg.click('#pgo');pg.wait_for_selector('.xpaper');assert not any(q.get('x') for q in X()['items']);print('core paper 1 questions',len(X()['items']))
    # virtual labs
    for i in ('p1-pend','p1-dens','c2-chrom','c2-salt'):
        go('#lab-'+i);pg.click('[data-ls="5"]');pg.locator('.lexp summary').count() and pg.click('.lexp summary');pg.wait_for_timeout(500);assert pg.locator('#lsimB .vls').count()==1,i
        if i=='c2-chrom': pg.click('#lsimB #vcg');pg.wait_for_timeout(2500)
        if i=='p1-dens': pg.click('#lsimB #vdb');assert pg.inner_text('#lsimB #vdl')=='62'
        if i=='p1-pend': pg.click('#lsimB #vpg');pg.wait_for_timeout(2500);pg.click('#lsimB #vpg');assert 'period' in pg.inner_text('#lsimB #vpo')
        if i=='c2-salt':
            for _ in range(4): pg.click('#lsimB #vso [data-i="0"]')
            assert 'Done' in pg.inner_text('#lsimB #vst')
        pg.screenshot(path=SH+i+'.png')
    go('#lab');pg.screenshot(path=SH+'lab.png')
    # phone
    pg.set_viewport_size({'width':390,'height':844});go('#papers');pg.screenshot(path=SH+'m1.png');pg.evaluate("()=>{}");go('#sit');pg.screenshot(path=SH+'m2.png');assert not pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'sideways scroll on phone'
    assert not errs,errs;print('t95 ok');b.close()
