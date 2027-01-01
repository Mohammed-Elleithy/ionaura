# svgs.py : checks the words in every drawing of the site (chapters, practicals, paper 6, simulators)
import sys,json,re
from playwright.sync_api import sync_playwright
JS=r'''()=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:0;top:0;width:360px;background:#fff;z-index:99999';document.body.append(host);const out=[];let n=0;const seen=new Set();
window.chkSvg=(s,name)=>{const vb=s.viewBox.baseVal;if(!vb||!vb.width)return;const m=s.getScreenCTM();if(!m)return;const k=Math.hypot(m.a,m.b),T=[...s.querySelectorAll('text')].filter(t=>{if(!t.textContent.trim())return 0;const c=getComputedStyle(t);if(c.visibility==='hidden'||c.display==='none'||+c.opacity<.15)return 0;for(let q=t;q&&q!==s;q=q.parentNode){const z=getComputedStyle(q);if(z.display==='none'||+z.opacity<.15||q.nodeName==='defs')return 0;}return 1;}),R0=s.getBoundingClientRect();
 const Q=T.map(t=>{const r=t.getBoundingClientRect(),f=parseFloat(getComputedStyle(t).fontSize),h=r.height;const rot=/rotate/.test((t.getAttribute('transform')||''));return[r.left,rot?r.top:r.top+h*.16,r.right,rot?r.bottom:r.bottom-h*.2,t.textContent.trim().slice(0,30),f*k];});
 Q.forEach((A,i)=>{if(A[0]<R0.left-1||A[2]>R0.right+1||A[1]<R0.top-1||A[3]>R0.bottom+1)out.push([name,'CUT',A[4],Math.round(Math.max(R0.left-A[0],A[2]-R0.right,R0.top-A[1],A[3]-R0.bottom))]);if(A[5]<9)out.push([name,'SMALL',A[4],+A[5].toFixed(1)]);for(let j=i+1;j<Q.length;j++){const B=Q[j],x=Math.min(A[2],B[2])-Math.max(A[0],B[0]),y=Math.min(A[3],B[3])-Math.max(A[1],B[1]);if(x>1.5&&y>1.5){const r=x*y/Math.min((A[2]-A[0])*(A[3]-A[1]),(B[2]-B[0])*(B[3]-B[1]));if(r>.06)out.push([name,'TOUCH',A[4]+' | '+B[4],Math.round(r*100)]);}}});n++;};
const one=(html,name)=>{const ms=html.match(/<svg[\s\S]*?<\/svg>/g)||[];for(const h of ms){if(seen.has(h))continue;seen.add(h);if(!/<text/.test(h))continue;host.innerHTML=h;const s=host.querySelector('svg');s.style.cssText='width:360px;height:auto;display:block';try{chkSvg(s,name);}catch(e){out.push([name,'ERR',String(e),0]);}}};
/* practical steps */
PRACTICALS.forEach(p=>p.method.forEach((m,i)=>[0,.3,.6,1].forEach(t=>one(LABSTEPS.svg(p.id,i,t),'step '+p.id+' '+(i+1)+' t'+t))));
/* everything written as text in the data */
const done=new Set();const walk=(o,path,d)=>{if(o===null||o===undefined||d>9)return;if(typeof o==='string'){if(o.includes('<svg'))one(o,path);return;}if(typeof o==='function'){return;}if(typeof o!=='object'||done.has(o)||o instanceof Node||o===window)return;done.add(o);for(const k of Object.keys(o)){let v;try{v=o[k];}catch(e){continue;}if(typeof v==='function'&&/^(html|svg|pic|fig|img|v|draw)$/.test(k)&&v.length===0){try{v=v.call(o);}catch(e){continue;}}walk(v,path+'.'+(o[k]&&o[k].id||k),d+1);}};
for(const g of['CHAPTERS','P6','PRACTICALS','LABSIM','SIMLABS','LABFIX','WORKED','FLASH','HELPME','TEN'])try{walk(window[g],g,0);}catch(e){out.push([g,'ERR',String(e),0]);}
host.remove();return[n,out];}'''
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1000,'height':900});pg.on('pageerror',lambda e:print('ERR',str(e)[:150]))
    pg.goto('http://localhost:8099/demo/');pg.wait_for_selector('#dS');pg.click('#dS');pg.wait_for_timeout(3000)
    print(pg.evaluate("()=>Object.keys(window).filter(k=>/^[A-Z]/.test(k)&&window.hasOwnProperty(k)&&typeof window[k]==='object'&&!/^(CSS|Intl|JSON|Math|Reflect|WebAssembly|Atomics)/.test(k)).join(' ')"))
    n,o=pg.evaluate(JS);json.dump(o,open('/tmp/svgs.json','w'));print(n)
from collections import Counter
print(Counter(x[1] for x in o));g={}
for a,k,t,v in o:g.setdefault((re.sub(r' t[\d.]+$','',a),k,t),v)
for k in('CUT','TOUCH','ERR'):
    L=[(a,t,v) for (a,q,t),v in g.items() if q==k];print('==',k,len(L));[print(' ',*x) for x in L[:150]]
L=Counter(a for (a,q,t) in g if q=='SMALL');print('== SMALL',L.most_common(60))
