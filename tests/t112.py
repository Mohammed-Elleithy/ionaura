# Staged hints: hint 1 then a stronger hint 2 for every question type; never the full answer
from playwright.sync_api import sync_playwright
import re
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1000,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);seen={}
    pg.evaluate("()=>{document.body.innerHTML='<main id=x class=eng></main>'}")
    ids=pg.evaluate("()=>{const T={},o=[];CHAPTERS.forEach(c=>{if(c.curriculum==='IGCSE')c.questions.forEach(q=>{if(q.h&&(T[q.ty]=(T[q.ty]||0)+1)<=14)o.push([c.id,q.id])})});return o}")
    for c,i in ids:
        q=pg.evaluate("([c,i])=>{const C=CHAPTERS.find(x=>x.id===c&&x.questions.some(q=>q.id===i)),q=C.questions.find(q=>q.id===i);Engine.mount(document.getElementById('x'),{ch:{...C,questions:[q]},pool:[q],mode:'practice'});return {ty:q.ty,a:q.a,h:q.h}}",[c,i]);pg.wait_for_timeout(30)
        if pg.locator('#hnt').count()==0: continue
        pg.click('#hnt');t1=pg.inner_text('#fb');assert 'Hint' in t1,(c,i)
        if pg.locator('#hnt').is_enabled():
            assert pg.inner_text('#hnt')=='Another hint';pg.click('#hnt');t2=pg.inner_text('#fb');assert len(t2)>len(t1),(c,i,t2);assert pg.locator('#hnt').is_disabled();seen[q['ty']]=seen.get(q['ty'],0)+1
            if q['ty']=='mcq': assert pg.locator('.opts button.hout').count()==1 and pg.locator('.opts button').nth(q['a']).is_enabled()
            if q['ty']=='num': assert not re.search(r'(^|[^0-9.])'+re.escape(str(q['a']))+r'([^0-9]|$)',t2.split('working:')[1]),(c,i,t2)
    print(seen);assert len(seen)>=8 and seen.get('num',0)>=5
    assert not errs,errs;print('t112 ok');b.close()
