import json,html,re,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1860,'height':900});pg.goto('http://localhost:8099/demo/');pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(2500)
    L=pg.evaluate(r'''()=>{const o=[];const C=Array.isArray(CHAPTERS)?CHAPTERS:Object.values(CHAPTERS);const tx=x=>String(x??'').replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');for(const c of C)for(const k of Object.keys(c.questions||{})){const q=c.questions[k];let a=q.art;if(typeof a==='function')try{a=a();}catch(e){a=''};if(typeof a==='string'&&a.includes('<svg')){const ans=Array.isArray(q.o)&&typeof q.a==='number'?q.o[q.a]:JSON.stringify(q.a??q.o??'');o.push([c.id+'.'+(q.id||k),tx(q.p).slice(0,230),tx(ans).slice(0,110),a]);}}return o;}''')
    G={}
    for i,q,a,s in L:G.setdefault(s,[]).append((i,q,a))
    G=list(G.items());json.dump(G,open('/tmp/artg.json','w'));print(len(G))
    N=35;S=[int(x) for x in sys.argv[1:]] or range((len(G)+N-1)//N)
    for n in S:
        h='<style>body{margin:0;font:12.5px/1.25 Arial;background:#fff;width:1855px}.g{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.c{border:1px solid #888;padding:3px;overflow:hidden}svg{width:100%!important;height:auto!important;max-height:190px;display:block}b{color:#a00}i{color:#060}</style><div class=g>'
        for s,q in G[n*N:(n+1)*N]:
            h+='<div class=c>'+re.sub(r'</?(div|p|button|input|label)(\s[^>]*)?>','',s)+''.join(f'<div><b>{i}</b> {html.escape(t[:230 if len(q)<2 else 120])} <i>→{html.escape(a[:110 if len(q)<2 else 60])}</i></div>' for i,t,a in q[:3])+(f'<div>+{len(q)-3}</div>' if len(q)>3 else '')+'</div>'
        pg.evaluate("h=>{document.documentElement.innerHTML='<body></body>';document.body.innerHTML=h}",h);pg.wait_for_timeout(200);pg.locator('.g').screenshot(path=f'/tmp/sh_{n}.png')
