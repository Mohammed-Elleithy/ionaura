# sims.py WIDTH [keys]: opens every simulator, presses every button, moves sliders and lists; pictures in /tmp/sim_N.png, problems in the text
import sys,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
W=int(sys.argv[1]);only=sys.argv[2:]
src=open('/tmp/tt/svgs.py').read();i=src.index("window.chkSvg=");j=src.index("const one=(html");CHK=src[i:j].replace("out.push([name,'SMALL',A[4],+A[5].toFixed(1)])","A[5]<8.5&&out.push([name,'SMALL',A[4],+A[5].toFixed(1)])")
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':max(W+20,420),'height':1000});er=[];pg.on('pageerror',lambda e:er.append(str(e)[:160]))
    pg.goto('http://localhost:8099/demo/');pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(2500)
    pg.evaluate("()=>{window.out=[];let n=0;const out=window.out;"+CHK+"window.SM={};CHAPTERS.forEach(c=>Object.keys(c.special||{}).forEach(k=>SM[c.id+'/'+k]=c.special[k]));Object.keys(P6.VL).forEach(k=>SM['vl/'+k]=P6.VL[k]);Object.keys(LABFIX.V).forEach(k=>SM['fix/'+k]=LABFIX.V[k]);}")
    K=pg.evaluate("Object.keys(SM).filter(k=>SM[k]&&SM[k].html)");K=[k for k in K if not only or k in only];print(len(K));I=[]
    for k in K:
        er.clear()
        try:
            ok=pg.evaluate("""([k,W])=>{document.querySelectorAll('#app,#SIMH,dialog').forEach(e=>e.id==='SIMH'?e.remove():e.id==='app'&&(e.innerHTML=''));const h=document.createElement('div');h.id='SIMH';h.className='vis vl0';h.style.cssText='position:absolute;left:0;top:0;width:'+W+'px;background:#fff;z-index:99999;padding:0';document.body.append(h);const q=(CHAPTERS.find(c=>k.startsWith(c.id+'/'))||{questions:[]}).questions.find(q=>q.art===k.split('/')[1])||{};h.innerHTML=SM[k].html(q);window.BT=0;if(SM[k].setup)SM[k].setup(h,q);return h.innerHTML.length}""",[k,W])
        except Exception as e:print('ERR open',k,str(e)[:200]);continue
        S=[];pg.wait_for_timeout(250)
        def snap():
            try:
                pg.evaluate("k=>document.querySelectorAll('#SIMH svg').forEach(s=>chkSvg(s,k))",k);pg.evaluate("k=>{const h=document.getElementById('SIMH');if(h.scrollWidth>h.clientWidth+2)out.push([k,'WIDE','',h.scrollWidth-h.clientWidth])}",k)
                pg.locator('#SIMH').screenshot(path='/tmp/_q.png',timeout=8000);S.append(Image.open('/tmp/_q.png').convert('RGB'))
            except Exception as e:print('ERR shot',k,str(e)[:100])
        snap()
        n=pg.evaluate("document.querySelectorAll('#SIMH button').length")
        for q in range(min(n,5)):
            try:
                pg.evaluate("i=>{const b=[...document.querySelectorAll('#SIMH button')].filter(b=>!b.disabled&&!/Start again|Reset|Hide|🏷/.test(b.textContent));if(b[i])b[i].click()}",q);pg.wait_for_timeout(700)
                if q in(0,2):snap()
            except Exception as e:print('ERR press',k,str(e)[:100])
        pg.evaluate("()=>{document.querySelectorAll('#SIMH input[type=range]').forEach(r=>{r.value=r.max;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));});document.querySelectorAll('#SIMH select').forEach(s=>{s.selectedIndex=s.options.length-1;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));});}");pg.wait_for_timeout(1500);snap()
        if er:print('PAGE',k,er[:3])
        I.append((k,S))
    out=pg.evaluate('out');D={}
    for a,q,t,v in out:D[(a,q,t)]=max(v,D.get((a,q,t),0))
    json.dump([[*x,y] for x,y in D.items()],open(f'/tmp/sims_{W}.json','w'))
    for q in('WIDE','CUT','TOUCH'):
        L=[(a,t,v) for (a,z,t),v in D.items() if z==q];print('==',q,len(L));[print('  ',*x) for x in L[:90]]
    from collections import Counter
    print('SMALL',Counter(a for (a,z,t) in D if z=='SMALL').most_common(40))
    cw=300;rows=[];per=6 # sims per row: each sim shows up to 4 states stacked side by side
    x=y=0;H=0;pgs=[];cur=Image.new('RGB',(1860,2600),'#888')
    for k,S in I:
        S=[S[0],S[-2] if len(S)>2 else S[-1],S[-1]][:3] if len(S)>1 else S
        T=[s.resize((cw,int(s.height*cw/s.width)),Image.LANCZOS) for s in S];w=(cw+4)*len(T)+8;h=max(t.height for t in T)+16
        if x+w>1860:x=0;y+=H;H=0
        if y+h>2600:pgs.append(cur);cur=Image.new('RGB',(1860,2600),'#888');x=y=H=0
        ImageDraw.Draw(cur).text((x+4,y+2),k,fill='#ff0')
        for t in T:cur.paste(t,(x+2,y+14));x+=cw+4
        x+=8;H=max(H,h)
    pgs.append(cur)
    for i,g in enumerate(pgs):g.save(f'/tmp/sim_{i}.png')
    print(len(pgs))
