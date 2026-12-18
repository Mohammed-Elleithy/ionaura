from playwright.sync_api import sync_playwright
INJ="""(()=>{const K=Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage.getItem(k)).attempts}catch(e){return false}});const db=JSON.parse(localStorage.getItem(K));
let n=9000;const now=Date.now();const users=Object.keys(db.users).filter(u=>db.users[u].role==='student');
users.forEach((u,ui)=>{window.CHAPTERS.forEach((c,ci)=>{const skill=0.35+((ui*37+ci*13)%60)/100;c.questions.slice(0,18).forEach((q,j)=>{if((j+ui)%3===0)return;const of=window.Engine.N(q)||1;const got=Math.min(of,Math.round(of*Math.min(1,skill+((j%5)-2)*0.1)));const kind=q.ty==='self'?'l':'s';db.attempts.push({id:n++,user_id:u,chapter:c.id,question_id:q.id,got,out_of:of,first_try:true,kind:(j===7&&ui===0)?'f':kind,mode:j%6===0?'exam':'practice',homework_id:null,answer:null,teacher_got:null,created_at:new Date(now-((ci*3+j)%70)*864e5).toISOString()});});});});
localStorage.setItem(K,JSON.stringify(db));return users;})()"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(900)
    print(pg.evaluate(INJ));pg.reload();pg.wait_for_timeout(1200)
    pg.click('[data-t="progress"]');pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/cp.png',full_page=True)
    pg.locator('table.chm a').first.click();pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/sr.png',full_page=True)
    pg.emulate_media(media='print');pg.pdf(path='/tmp/sr.pdf') if False else None
    pg.emulate_media(media='print');pg.screenshot(path='/tmp/srp.png',full_page=True);pg.emulate_media(media='screen')
    # student
    pg.click('#out');pg.wait_for_timeout(800);pg.click('#dS');pg.wait_for_timeout(1000)
    pg.goto('file:///tmp/demo/index.html#me');pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/me.png',full_page=True)
    print(errs);b.close()
