# deep.py [keys]: runs every simulator to its end (fast clock) for every choice in its lists, prints all text results
import sys,json,re
from playwright.sync_api import sync_playwright
only=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1000,'height':1000});pg=cx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:160]))
    pg.goto('http://localhost:8099/demo/');pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(2500)
    pg.evaluate("()=>{window.SM={};CHAPTERS.forEach(c=>Object.keys(c.special||{}).forEach(k=>SM[c.id+'/'+k]=c.special[k]));Object.keys(P6.VL).forEach(k=>SM['vl/'+k]=P6.VL[k]);Object.keys(LABFIX.V).forEach(k=>SM['fix/'+k]=LABFIX.V[k]);}")
    pg.clock.install();K=pg.evaluate("Object.keys(SM).filter(k=>SM[k]&&SM[k].html)");K=[k for k in K if not only or k in only]
    TXT="()=>{const h=document.getElementById('SIMH').cloneNode(true);h.querySelectorAll('select,button,svg,label,.note').forEach(e=>e.remove());h.querySelectorAll('tr').forEach(t=>t.append(' ;'));h.querySelectorAll('td,th').forEach(t=>t.append(','));return h.innerText.replace(/\\s+/g,' ').trim()}"
    R={}
    for k in K:
        er.clear();seen=[]
        pg.evaluate("""k=>{document.getElementById('SIMH')?.remove();document.getElementById('app').innerHTML='';const h=document.createElement('div');h.id='SIMH';h.className='vis';h.style.cssText='position:absolute;left:0;top:0;width:1000px;background:#fff;z-index:99999';document.body.append(h);const q=(CHAPTERS.find(c=>k.startsWith(c.id+'/'))||{questions:[]}).questions.find(q=>q.art===k.split('/')[1])||{};h.innerHTML=SM[k].html(q);if(SM[k].setup)SM[k].setup(h,q);}""",k)
        S=pg.evaluate("[...document.querySelectorAll('#SIMH select')].map(s=>s.options.length)");opts=[(i,j) for i,n in enumerate(S) for j in range(n)] or [(None,0)]
        for i,j in opts[:16]:
            try:
                if i is not None:pg.evaluate("([i,j])=>{const s=document.querySelectorAll('#SIMH select')[i];s.selectedIndex=j;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));}",[i,j])
                for rep in range(3):
                    pg.evaluate("()=>{const b=document.querySelector('#SIMH button.p:not([disabled])');if(b)b.click()}");pg.clock.run_for(4000 if rep<2 else 40000)
                t=pg.evaluate(TXT);lab=pg.evaluate("[...document.querySelectorAll('#SIMH select')].map(s=>s.selectedOptions[0].textContent).join(' + ')")
                if t and (not seen or t!=seen[-1][1]):seen.append((lab,t))
            except Exception as e:seen.append(('ERR',str(e)[:150]))
        R[k]=seen
        print('###',k,'ERR '+str(er[:2]) if er else '')
        # the last state holds the whole table; earlier states only their sentences
        for lab,t in seen:print('  ['+lab+'] '+(t if (lab,t)==seen[-1] else re.sub(r'^(.*;)?','',t))[:700])
    json.dump(R,open('/tmp/deep.json','w'),ensure_ascii=False)
