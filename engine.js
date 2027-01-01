/* Ionaura question engine: renders and marks every question type. */
window.Engine=(()=>{
const $=id=>document.getElementById(id);
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CW={Identify:'Name, select or recognise.',Define:'Give a precise meaning.',State:'Express in clear terms.',Describe:'State the points of a topic: give its characteristics and main features.',Explain:'Give purposes or reasons: say why and/or how, and support it with evidence.',Suggest:'Apply what you know to a new situation. More than one answer can be right.',Calculate:'Work out from the facts or figures given. Show your working.',Outline:'Set out the main points.',Predict:'Suggest what may happen based on the information given.',Compare:'Identify or comment on similarities and/or differences.',Give:'Produce an answer from a given source or from memory.',Evaluate:'Judge or calculate the quality, importance, amount or value of something.',Classify:'Put each item in the correct group.',Label:'Write the correct name on each part of the diagram.',Order:'Put the steps in the correct order.',Match:'Join each item to the one that goes with it.',Determine:'Find the answer from the information you have, such as a table or a graph.',Complete:'Fill in the missing parts.',Deduce:'Reach a conclusion from the information you have.',Construct:'Build or draw it from the information you have.',Discuss:'Write about the different sides of the question in an organised way.',Plot:'Mark each point on the grid as accurately as you can.',Name:'Give the correct word. No explanation is needed.',Draw:'Make a clear, simple drawing.',Select:'Choose the correct answer from the list.',Write:'Give your answer in words or symbols.'};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* On a phone, words in a picture that are too small become larger: never so large that they touch another word, leave their box or leave the picture. */
const grow=svg=>{try{const vb=svg.viewBox.baseVal,W=svg.getBoundingClientRect().width;if(!vb||!vb.width||W<80)return;const k=W/vb.width,T=[...svg.querySelectorAll('text')].filter(t=>t.textContent.trim()&&!/rotate/.test(t.getAttribute('transform')||'')&&!t.querySelector('tspan'));if(!T.some(t=>parseFloat(getComputedStyle(t).fontSize)*k<10))return;
 const bx=e=>{const r=e.getBoundingClientRect(),o=svg.getBoundingClientRect();return[(r.left-o.left)/k,(r.top-o.top)/k,(r.right-o.left)/k,(r.bottom-o.top)/k];},tight=b=>{const h=b[3]-b[1];return[b[0],b[1]+h*.17,b[2],b[3]-h*.2];};
 const S=[...svg.querySelectorAll('rect,circle,ellipse,polygon')].filter(e=>e.getAttribute('fill')!=='none').map(bx),V=[...svg.querySelectorAll('text')].filter(t=>t.textContent.trim());let B=new Map(V.map(t=>[t,tight(bx(t))]));
 const O=[...svg.querySelectorAll('rect,circle,ellipse,polygon,path')].filter(e=>e.getAttribute('fill')!=='none'&&!e.closest('defs')).map(bx).filter(s=>s[2]-s[0]<vb.width*.45&&s[2]-s[0]>6&&s[3]-s[1]>6),lap=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>.5&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>.5;
 for(const t of T){const f0=parseFloat(getComputedStyle(t).fontSize);if(f0*k>=10)continue;const b0=B.get(t),box=S.filter(s=>s[0]<=b0[0]+.5&&s[2]>=b0[2]-.5&&s[1]<=b0[1]+.5&&s[3]>=b0[3]-.5).sort((p,q)=>(p[2]-p[0])*(p[3]-p[1])-(q[2]-q[0])*(q[3]-q[1]))[0]||[0,0,vb.width,vb.height];
  const free=O.filter(s=>!lap(s,b0));const hit=c=>free.some(s=>lap(s,c))||c[0]<box[0]+1||c[2]>box[2]-1||c[1]<box[1]-.5||c[3]>box[3]+.5||V.some(u=>{if(u===t)return false;const d=B.get(u),x=Math.min(c[2],d[2])-Math.max(c[0],d[0]),y=Math.min(c[3],d[3])-Math.max(c[1],d[1]),g=Math.min(b0[2],d[2])-Math.max(b0[0],d[0])>0?0:2;return x>-g&&y>-.3;});
  let f=Math.min(f0*1.45,10.5/k);for(let n=0;n<7;n++){t.style.fontSize=f.toFixed(2)+'px';const c=tight(bx(t));if(!hit(c)){B.set(t,c);f=0;break;}f=f0+(f-f0)*.7;}if(f)t.style.fontSize='';}}catch(e){}};
const GS=new WeakMap(),regrow=svg=>{const k=t=>t.textContent.replace(/\d/g,'0')+'|'+(t.getAttribute('x')||'')+'|'+(t.getAttribute('y')||''),T=[...svg.querySelectorAll('text')],M=GS.get(svg)||new Map();let nu=false;for(const t of T){const v=M.get(k(t));if(v===undefined)nu=true;else if(v&&t.style.fontSize!==v)t.style.fontSize=v;}if(!nu||svg._gn>400)return;svg._gn=(svg._gn||0)+1;grow(svg);for(const t of T)M.set(k(t),t.style.fontSize||'');GS.set(svg,M);};

/* ---------- sound: soft bell chimes made with Web Audio ---------- */
let ac=null,soundOn=true;
try{soundOn=localStorage.getItem('triad-sound')!=='off'}catch(e){}
const bell=(f,t0,dur,vol)=>{const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),g2=ac.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.76;
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
 g2.gain.setValueAtTime(0.0001,t0);g2.gain.exponentialRampToValueAtTime(vol*0.18,t0+0.01);g2.gain.exponentialRampToValueAtTime(0.0001,t0+dur*0.45);
 o.connect(g).connect(ac.destination);o2.connect(g2).connect(ac.destination);o.start(t0);o2.start(t0);o.stop(t0+dur);o2.stop(t0+dur);};
const play=k=>{if(!soundOn)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+0.01;
 if(k==='ok'){bell(783.99,t,1.1,0.22);bell(1174.66,t+0.11,1.3,0.2);}
 else if(k==='part'){bell(659.25,t,0.9,0.18);}
 else if(k==='bad'){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(160,t+0.25);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+0.35);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+0.4);}
 else if(k==='tap'){bell(1318.5,t,0.18,0.05);}
 else if(k==='lvl'){[523.25,659.25,783.99,1046.5].forEach((f,n)=>bell(f,t+n*0.12,1.4,0.18));}
}catch(e){}};
const setSound=v=>{soundOn=v;try{localStorage.setItem('triad-sound',v?'on':'off')}catch(e){}};

/* ---------- effects ---------- */
let cf,cx,parts=[],cfRaf=0;
const confetti=()=>{if(RM)return;if(!cf){cf=document.createElement('canvas');cf.id='cf';cf.setAttribute('aria-hidden','true');document.body.appendChild(cf);cx=cf.getContext('2d');}
 cf.width=innerWidth;cf.height=innerHeight;const cols=['#ffd23f','#23a565','#3d7bff','#ff6b3d','#a259ff'];
 for(let n=0;n<90;n++)parts.push({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*0.45,vx:(Math.random()-.5)*11,vy:-Math.random()*11-4,r:Math.random()*6+4,c:cols[n%5],a:Math.random()*6,life:0});
 const step=()=>{cx.clearRect(0,0,cf.width,cf.height);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=0.35;p.a+=0.2;p.life++;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);cx.restore();});parts=parts.filter(p=>p.life<90&&p.y<cf.height+20);if(parts.length)cfRaf=requestAnimationFrame(step);else cx.clearRect(0,0,cf.width,cf.height);};
 cancelAnimationFrame(cfRaf);cfRaf=requestAnimationFrame(step);};
const popXP=(n,el)=>{if(!n||!el)return;const r=el.getBoundingClientRect(),s=document.createElement('span');s.className='pop';s.textContent='+'+n+' aura';s.style.left=r.left+r.width/2-30+'px';s.style.top=r.top-10+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),950);};
const toast=t=>{const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2800);};

/* ---------- picture upload helper: resize to max 1600px JPEG ---------- */
const shrink=f=>new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('Could not read the image')),'image/jpeg',0.85);};im.onerror=()=>rej(new Error('That file is not an image'));im.src=u;});

/* ---------- marks per question ---------- */
const N=q=>({mcq:q.m||1,label:q.ans?.length,sort:q.items?.length,match:q.pairs?.length,cloze:(q.text?.match(/\[\[/g)||[]).length,order:q.m||2,num:q.m||1,drill:q.m||1,quick:q.sample||q.items?.length,self:q.max,draw:q.max,table:q.rows?.length,plot:q.m||2}[q.ty]);

/* ---------- the correct answer of any question, ready to show; bad = which parts the student had wrong ---------- */
const right=(q,bad)=>{const li=L=>`<ul class="rgl">${L.map((x,k)=>`<li${bad&&bad[k]===false?' class="w"':''}>${x}</li>`).join('')}</ul>`,big=x=>Math.abs(x)>=10000?String(x).replace(/\B(?=(\d{3})+(?!\d))/g,' '):String(x).replace('-','−');
 switch(q.ty){case'mcq':return`<b>${window.qLetter?qLetter(q,q.a):'ABCDE'[q.a]}</b> ${q.o[q.a]}`;
  case'num':return`<b>${big(q.a)}${q.u?' '+esc(q.u):''}</b>`;
  case'label':return li(q.ans.map((x,k)=>`${(q.keys&&q.keys[k])||k+1}: <b>${esc(x)}</b>`));
  case'match':return li(q.pairs.map(p=>`${p[0]}: <b>${p[1]}</b>`));
  case'sort':case'quick':return li(q.items.map(x=>`${x[0]}: <b>${esc((q.bins||q.choices)[x[1]])}</b>`));
  case'table':return li(q.rows.map(r=>`${r[0]}: <b>${big(r[1])}</b>`));
  case'order':return`<ol class="rgl">${q.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
  case'cloze':return`<p>${q.text.replace(/\[\[([^|\]]+)[^\]]*\]\]/g,'<b>$1</b>')}</p>`;
  case'plot':return`<p>${q.data.map(([x,y])=>`(${x}, ${y})`).join(', ')}</p>`;}return'';};

/* ---------- mount ---------- */
const mount=(root,o)=>{
 const CH=o.ch,SEC=CH.sections,SP=CH.special||{},Q=o.pool;
 const HW=o.mode==='homework',CHL=!!o.chal,NOBAR=HW||CHL;
 let sec=o.sec&&SEC.some(x=>x[0]===o.sec)?o.sec:'all',mode=HW?'e':(o.mode==='exam'?'e':'p'),pool=[],i=0,run=o.run||{},cur={},onlyMissed=false;
 const teacherView=!!o.showPrompts;
 root.innerHTML=`<div class="bar">${NOBAR?'':`<div class="secs" id="secs" role="group" aria-label="Choose a section"></div>`}<div class="row2">${NOBAR?`<span class="chip x">${HW?'Homework: one try per question, no hints':'Challenge: your first answer counts · no hints'}</span>`:`<div class="modes" role="group" aria-label="Mode"><button id="mP">Practice</button><button id="mE">Exam mode</button></div><button type="button" class="rst" id="rst" title="Go back to question 1">↺ Start over</button>`}<div class="prog" aria-hidden="true"><i id="pg"></i></div><span class="mlabel" id="pos"></span></div></div><div id="qbox"></div>`;
 const box=$('qbox');if(HW)root.classList.add('exam');if(o.paper)root.classList.add('paper');
 const grpNo=g=>[...new Set(CH.questions.filter(q=>q.grp).map(q=>q.grp))].indexOf(g)+1;
 const best=q=>o.best?o.best(q.id):null;
 const drawSecs=()=>{if(NOBAR)return;if(SEC.length<2){$('secs').innerHTML='';return;}$('secs').innerHTML=[['all','Whole chapter'],...SEC].map(([k,n])=>{const qs=Q.filter(q=>k==='all'||q.s===k);if(!qs.length)return'';const d=qs.filter(q=>{const b=best(q);return b&&b.got===b.of}).length;return`<button data-k="${k}" aria-pressed="${k===sec}">${n}<small>${d}/${qs.length}</small></button>`}).join('');};
 const prog=()=>{$('pg').style.width=(pool.length?Math.min(i,pool.length)/pool.length*100:0)+'%';$('pos').textContent=i<pool.length?`Question ${i+1} of ${pool.length}`:'Finished';};
 const start=()=>{pool=Q.filter(q=>(sec==='all'||q.s===sec)&&(!onlyMissed||!run[q.id]||run[q.id].got<run[q.id].of));if(!pool.length){onlyMissed=false;pool=Q.filter(q=>sec==='all'||q.s===sec);}i=0;if(!HW)run={};drawSecs();render();};
 if(!NOBAR){
  $('secs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sec=b.dataset.k;onlyMissed=false;play('tap');start();});
  const setMode=m=>{mode=m;root.classList.toggle('exam',m==='e');$('mP').setAttribute('aria-pressed',m==='p');$('mE').setAttribute('aria-pressed',m==='e');};
  let rstT=0;$('rst').onclick=()=>{const b=$('rst');if(Date.now()-rstT>4000){rstT=Date.now();b.textContent='Tap again to confirm';b.classList.add('warn');setTimeout(()=>{if($('rst')){$('rst').textContent='↺ Start over';$('rst').classList.remove('warn');}},4000);return;}
   rstT=0;b.textContent='↺ Start over';b.classList.remove('warn');if(SK){try{localStorage.removeItem(SK);}catch(e){}}onlyMissed=false;run={};play('tap');start();toast('Starting again from question 1. Only your first try at each question earns aura and house points.');};
  setMode(mode);$('mP').onclick=()=>{setMode('p');play('tap');render();};$('mE').onclick=()=>{setMode('e');play('tap');render();};
 }

 const ui=q=>{const c=cur;
  if(q.ty==='mcq')return`<div class="opts">${q.o.map((x,k)=>`<button data-o="${k}" aria-pressed="false"><b>${'ABCD'[k]}</b><span>${x}</span></button>`).join('')}</div>`;
  if(q.ty==='label'){const op=[...q.ans,...(q.pool||[])].sort();return q.ans.map((_,k)=>`<div class="lrow"><b>${(q.keys&&q.keys[k])||k+1}</b><select id="f${k}" aria-label="Part ${k+1}"><option value="">Choose a part</option>${op.map(x=>`<option>${x}</option>`).join('')}</select></div>`).join('');}
  if(q.ty==='match'){c.r=shuf(q.pairs.map(p=>p[1]));return q.pairs.map((p,k)=>`<div class="lrow"><span>${p[0]}</span><select id="f${k}" aria-label="${p[0]}"><option value="">Choose</option>${c.r.map(x=>`<option>${x}</option>`).join('')}</select></div>`).join('');}
  if(q.ty==='cloze'){let k=0;c.g=[];return`<p class="cloze">${q.text.replace(/\[\[(.+?)\]\]/g,(_,g)=>{const op=g.split('|');c.g.push(op[0]);return`<select id="f${k++}" aria-label="Gap ${k}"><option value="">…</option>${shuf(op).map(x=>`<option>${x}</option>`).join('')}</select>`;})}</p>`;}
  if(q.ty==='sort'){c.s=q.items.map(()=>-1);return q.items.map((it,k)=>`<div class="srow" id="r${k}"><span>${it[0]}</span><div class="bins">${q.bins.map((b,j)=>`<button data-sb="${k}" data-b="${j}" aria-pressed="false">${b}</button>`).join('')}</div></div>`).join('');}
  if(q.ty==='order'){c.o=shuf(q.steps.map((_,k)=>k));if(c.o.every((v,k)=>v===k))c.o.reverse();return`<ol class="ord" id="ord"></ol>`;}
  if(q.ty==='num'||q.ty==='drill'){const d=q.ty==='drill'?c.d:q,pre=d.pre;return`${q.ty==='drill'?`<p style="font-size:18px">${d.p}</p>`:''}<div class="num">${pre?'<span>×</span>':''}<input id="nv" type="number" inputmode="decimal" step="any" placeholder="Your answer" aria-label="Answer">${pre?'':`<span>${d.u}</span>`}</div>`;}
  if(q.ty==='table')return`<div class="tw"><table class="dt">${q.rows.map((r,k)=>`<tr><th>${r[0]}</th><td><input id="t${k}" type="number" step="any" inputmode="decimal" aria-label="${r[0]}"></td></tr>`).join('')}</table></div>`;
  if(q.ty==='plot'){c.pts=[];return`<p class="note" style="font-size:15px">Plotted: <b id="pc">0</b> of ${q.data.length} points</p>`;}
  if(q.ty==='quick'){c.k=0;c.kg=0;c.ord=shuf(q.items).slice(0,q.sample||q.items.length);return`<div id="qk"></div>`;}
  if(q.ty==='self'){c.ph=0;return`<textarea id="ta" maxlength="2000" placeholder="Write your answer as you would in the exam"></textarea>${(window.SpeechRecognition||window.webkitSpeechRecognition)?`<button type="button" class="mic" id="mic" aria-pressed="false" title="Speak your answer"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z" fill="currentColor"/></svg><span>Speak your answer</span></button>`:''}<div class="ms" id="ms"></div>`;}
  if(q.ty==='draw'){c.ph=0;c.strokes=[];return`<canvas class="pad" id="pad" width="800" height="600" aria-label="Drawing area" tabindex="0"></canvas><div class="acts"><button class="btn g" id="undo" type="button">Undo</button><button class="btn g" id="clr" type="button">Clear</button></div><div class="ms" id="ms"></div>`;}};
 const drawOrd=q=>{$('ord').innerHTML=cur.o.map((k,n)=>`<li id="o${n}"><span>${q.steps[k]}</span><button data-u="${n}" aria-label="Move up" ${n?'':'disabled'}>↑</button><button data-d="${n}" aria-label="Move down" ${n<cur.o.length-1?'':'disabled'}>↓</button></li>`).join('');};
 const drawQuick=q=>{const c=cur,el=$('qk');if(c.k>=c.ord.length){el.innerHTML=`<p class="qk">${c.kg} of ${c.ord.length} correct.</p>`;finish(q,c.kg,c.ord.length,c.kg===c.ord.length,{correct:c.kg});return;}
  c.lock=0;el.innerHTML=`<p class="qk">${c.k+1}/${c.ord.length}: ${c.ord[c.k][0]}</p><div class="qch">${q.choices.map((x,j)=>`<button data-qc="${j}">${x}</button>`).join('')}</div><div class="acts" id="qnx"></div>`;};
 /* generic graphs: q.ax={x0,x1,xs,xl,y0,y1,ys,yl,sx,sy,tol,xt,yt} */
 const GX0=58,GX1=326,GY0=222,GY1=18;
 const gx=(ax,v)=>GX0+(v-ax.x0)/(ax.x1-ax.x0)*(GX1-GX0),gy=(ax,v)=>GY0-(v-ax.y0)/(ax.y1-ax.y0)*(GY0-GY1);
 const near=(v,s)=>Math.abs(v/s-Math.round(v/s))<1e-6;
 const fmt=v=>String(+v.toFixed(4));
 const gridSvg=(ax,inner,id)=>{let s='';const nx=Math.round((ax.x1-ax.x0)/ax.xs),ny=Math.round((ax.y1-ax.y0)/ax.ys);
  for(let k=0;k<=nx;k++){const v=ax.x0+k*ax.xs,X=gx(ax,v);s+=`<line x1="${X}" y1="${GY0}" x2="${X}" y2="${GY1}" stroke="${near(v-ax.x0,ax.xl)?'#7f9c92':'#c3d4cd'}" stroke-width="${near(v-ax.x0,ax.xl)?1.1:0.7}"/>`;if(near(v-ax.x0,ax.xl))s+=`<text x="${X}" y="${GY0+16}" text-anchor="middle" font-size="11" fill="currentColor">${fmt(v)}</text>`;}
  for(let k=0;k<=ny;k++){const v=ax.y0+k*ax.ys,Y=gy(ax,v);s+=`<line x1="${GX0}" y1="${Y}" x2="${GX1}" y2="${Y}" stroke="${near(v-ax.y0,ax.yl)?'#7f9c92':'#c3d4cd'}" stroke-width="${near(v-ax.y0,ax.yl)?1.1:0.7}"/>`;if(near(v-ax.y0,ax.yl))s+=`<text x="${GX0-7}" y="${Y+4}" text-anchor="end" font-size="11" fill="currentColor">${fmt(v)}</text>`;}
  const zy=ax.y0<0&&ax.y1>0?gy(ax,0):GY0;
  s+=`<line x1="${GX0}" y1="${zy}" x2="${GX1}" y2="${zy}" stroke="currentColor" stroke-width="2"/><line x1="${GX0}" y1="${GY0}" x2="${GX0}" y2="${GY1}" stroke="currentColor" stroke-width="2"/>`;
  s+=`<text x="${(GX0+GX1)/2}" y="256" text-anchor="middle" font-size="12.5" fill="currentColor">${ax.xt||''}</text><text x="13" y="${(GY0+GY1)/2}" text-anchor="middle" font-size="12.5" fill="currentColor" transform="rotate(-90 13 ${(GY0+GY1)/2})">${ax.yt||''}</text>`;
  return`<svg ${id?`id="${id}"`:''} viewBox="0 0 340 264" role="img" aria-label="Graph grid of ${ax.yt||'y'} against ${ax.xt||'x'}">${s}${inner||''}</svg>`;};
 const cross=(ax,x,y,c)=>{const X=gx(ax,x),Y=gy(ax,y);return`<path d="M${X-5} ${Y-5}l10 10M${X+5} ${Y-5}l-10 10" stroke="${c}" stroke-width="2.5"/>`;};
 const plotHtml=q=>`${gridSvg(q.ax,'<g id="gh" opacity=".45" pointer-events="none"></g><g id="pts"></g><g id="fit"></g>','pl')}<p class="note pxy" id="pxy" style="margin:0">Move over the grid to see where your cross will go, then tap to plot it. Tap a cross again to remove it.</p>`;
 const readHtml=q=>{const g=q.graph,ax=g.ax,mx=(ax.x0+ax.x1)/2,my=(ax.y0+ax.y1)/2;
  const line=g.bars?'':`<polyline points="${g.data.map(([x,y])=>gx(ax,x)+','+gy(ax,y)).join(' ')}" fill="none" stroke="var(--bio)" stroke-width="3"/>`;
  return`${gridSvg(ax,line+g.data.map(([x,y])=>cross(ax,x,y,'currentColor')).join('')+`<line id="vl" x1="${gx(ax,mx)}" x2="${gx(ax,mx)}" y1="${GY0}" y2="${GY1}" stroke="#e5484d" stroke-width="2" stroke-dasharray="6 4"/><line id="hl" x1="${GX0}" x2="${GX1}" y1="${gy(ax,my)}" y2="${gy(ax,my)}" stroke="#3d7bff" stroke-width="2" stroke-dasharray="6 4"/>`)}<label>${ax.xt||'x'} line <input id="vs" type="range" min="${ax.x0}" max="${ax.x1}" step="${ax.sx||ax.xs/2}" value="${mx}" aria-label="Move the vertical line"></label><label>${ax.yt||'y'} line <input id="hs" type="range" min="${ax.y0}" max="${ax.y1}" step="${ax.sy||ax.ys/2}" value="${my}" aria-label="Move the horizontal line"></label>`;};
 const readSetup=q=>{const ax=q.graph.ax,v=$('vs'),h=$('hs');v.oninput=()=>{const X=gx(ax,+v.value);$('vl').setAttribute('x1',X);$('vl').setAttribute('x2',X);};h.oninput=()=>{const Y=gy(ax,+h.value);$('hl').setAttribute('y1',Y);$('hl').setAttribute('y2',Y);};};
 const plotSetup=q=>{const ax=q.ax,svg=$('pl'),g=$('pts'),sx=ax.xs/2,sy=ax.ys/2;
  const snapAt=e=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=pt.matrixTransform(svg.getScreenCTM().inverse());const xv=ax.x0+(m.x-GX0)/(GX1-GX0)*(ax.x1-ax.x0),yv=ax.y0+(GY0-m.y)/(GY0-GY1)*(ax.y1-ax.y0);const x=+(Math.round(xv/sx)*sx).toFixed(6),y=+(Math.round(yv/sy)*sy).toFixed(6);return{m,x,y,inside:!(x<ax.x0-1e-9||x>ax.x1+1e-9||y<ax.y0-1e-9||y>ax.y1+1e-9)};};
  svg.addEventListener('pointermove',e=>{if(cur.done)return;const s=snapAt(e);$('gh').innerHTML=s.inside?cross(ax,s.x,s.y,'#3d7bff'):'';if(s.inside)$('pxy').innerHTML=`Cross will go at <b>${fmt(s.x)}</b>, <b>${fmt(s.y)}</b>. Tap to plot it.`;});
  svg.addEventListener('pointerleave',()=>{$('gh').innerHTML='';});
  const draw=()=>{g.innerHTML=cur.pts.map(p=>cross(ax,p.x,p.y,'#3d7bff')).join('');$('pc').textContent=cur.pts.length;};
  svg.addEventListener('click',e=>{if(cur.done)return;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=pt.matrixTransform(svg.getScreenCTM().inverse());
   const xv=ax.x0+(m.x-GX0)/(GX1-GX0)*(ax.x1-ax.x0),yv=ax.y0+(GY0-m.y)/(GY0-GY1)*(ax.y1-ax.y0);
   const x=+(Math.round(xv/sx)*sx).toFixed(6),y=+(Math.round(yv/sy)*sy).toFixed(6);if(x<ax.x0-1e-9||x>ax.x1+1e-9||y<ax.y0-1e-9||y>ax.y1+1e-9)return;
   const k=cur.pts.findIndex(p=>Math.abs(gx(ax,p.x)-m.x)<12&&Math.abs(gy(ax,p.y)-m.y)<12);if(k>=0)cur.pts.splice(k,1);else cur.pts.push({x,y});play('tap');draw();});};
 const padSetup=()=>{const c=$('pad'),x=c.getContext('2d');let drawing=false;
  const rd=()=>{x.clearRect(0,0,c.width,c.height);x.lineWidth=4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#14211f';cur.strokes.forEach(s=>{x.beginPath();s.forEach((p,n)=>n?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();});};
  const P=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height];};
  c.addEventListener('pointerdown',e=>{if(cur.ph)return;drawing=true;c.setPointerCapture(e.pointerId);cur.strokes.push([P(e)]);});
  c.addEventListener('pointermove',e=>{if(!drawing)return;cur.strokes[cur.strokes.length-1].push(P(e));rd();});
  const end=()=>{drawing=false;};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
  $('undo').onclick=()=>{if(!cur.ph){cur.strokes.pop();rd();}};$('clr').onclick=()=>{if(!cur.ph){cur.strokes=[];rd();}};};

 const SK=o.saveKey||null;
 const save=()=>{if(!SK)return;try{localStorage.setItem(SK,JSON.stringify({sec,mode,qid:pool[i]?pool[i].id:null,done:i>=pool.length,run:HW?undefined:run,t:Date.now()}));}catch(e){}};
 const render=(retry)=>{prog();save();
  if(i>=pool.length)return o.flow?o.flow(run):summary();
  const q=pool[i];cur={tries:0,done:false,sel:-1,retry:!!retry,t0:Date.now(),a0:window.ionAway||0,p0:window.ionPaste||0};if(q.ty==='drill')cur.d=q.gen();const m=N(q);
  const sp=SP[q.art];const art=q.ty==='plot'&&q.ax?plotHtml(q):q.graph?readHtml(q):q.img?`<img src="${esc(q.img)}" alt="">`:sp?sp.html(q):(typeof q.art==='function'?q.art(q):q.art);
  const prm=teacherView&&q.pr?`<div class="prompt"><b>Image prompt:</b> ${q.pr}</div>`:'';
  const im=o.images&&o.images[q.id];
  const up=o.onUpload?`<div class="tup"><label class="btn g sm">${im?'Replace picture':'Upload picture'}<input type="file" accept="image/*" id="upf" hidden></label>${im?'<button class="btn g sm" id="updel" type="button">Remove picture</button>':''}<span class="note" id="upm"></span></div>`:'';
  const pic=im?`<img class="qpic" src="${esc(im)}" alt="Illustration for this question" loading="lazy">`:'';
  const both=pic&&art&&!(q.ty==='plot'||q.graph);
  const showPic=both?(mode!=='e'&&!sp):!!pic;
  const tabs=both?`<div class="vt" role="group" aria-label="Choose view"><button data-vt="p" aria-pressed="${showPic}">3D picture</button><button data-vt="d" aria-pressed="${!showPic}">Exam diagram</button></div>`:'';
  const inner=both?`${tabs}<div class="vpic" ${showPic?'':'hidden'}>${pic}</div><div class="vdia" ${showPic?'hidden':''}>${art}</div>`:(art?((q.ty==='plot'||q.graph)&&pic?pic+art:art):pic);
  const vis=inner?`<div class="vis">${inner}${prm}${up}</div>`:`<div class="vis"><div class="tcard ${({Biology:'bio',Chemistry:'chem',Physics:'phys'})[q._subj||CH.subject]||''}"><span class="tg" aria-hidden="true">${({Biology:'🧬',Chemistry:'⚗️',Physics:'⚡'})[q._subj||CH.subject]||'✨'}</span><b>${esc(((SEC.find(s=>s[0]===q.s)||['',''])[1]).replace(/^[A-Z]\d+ · /,''))}</b><small>${esc(q._code||CH.code)} ${esc(q._title||CH.title)}</small><em>${q.cw?esc(q.cw)+': '+esc(CW[q.cw]||''):''}</em></div>${prm}${up}</div>`;
  const part=q.grp?`<span class="chip">Question ${grpNo(q.grp)} ${q.part}</span>`:'';
  const stem=q.stem?`<div class="stem"><b class="qn">${grpNo(q.grp)}</b>${q.stem}</div>`:'';
  const hint=mode==='p'&&q.h&&!NOBAR;
  box.innerHTML=`<div class="qcard"${window.IonCalc&&IonCalc.needs(q)?' data-calc="1"':''}>${vis}<div>${stem}<div class="meta">${part}<button class="chip cw" id="cwb" aria-expanded="false">${q.cw}</button><span class="chip mk">[${m}] mark${m>1?'s':''}</span>${q.x?'<span class="chip x">Extended</span>':''}${q.xt?'<span class="chip xt" title="Not in your syllabus: answer it for interest or skip it">Extra: not examinable</span>':''}<span class="chip">${(SEC.find(s=>s[0]===q.s)||['',''])[1]}</span></div><p class="cwd" id="cwd"><b>${q.cw}:</b> ${CW[q.cw]||''}</p>
  <h3>${q.p}</h3>${ui(q)}<div class="acts"><button class="btn p" id="chk" ${q.ty==='quick'?'hidden':''}>${q.ty==='self'||q.ty==='draw'?'Show mark scheme':'Check'}</button>${q.ty==='self'&&window.IonMark&&!o.paper&&!CHL&&(mode==='p'||HW)&&q.scheme.some(p=>p[1].length)?'<button class="btn p" id="mka" type="button">🔎 Check my answer</button>':''}${hint?'<button class="btn g" id="hnt">Hint</button>':''}${window.HELPME&&!o.paper&&!CHL&&(mode==='p'||HW)?'<button class="btn g huh" id="huh" type="button" aria-expanded="false">🤔 I don\'t understand</button>':''}${i?'<button class="btn g" id="bk">Back</button>':''}<button class="btn g" id="skp">${HW?'Leave for now':'Skip'}</button></div><div id="kid" class="kid" hidden></div><div id="fb" role="status"></div></div></div>`;
  if(q.ty==='order')drawOrd(q);if(q.ty==='quick')drawQuick(q);if(q.ty==='plot')plotSetup(q);if(q.graph)readSetup(q);if(q.ty==='draw')padSetup();
  if(sp&&sp.setup)sp.setup(box,q);
  box.querySelectorAll('.vis svg').forEach(grow);
  box.querySelectorAll('[data-vt]').forEach(b=>b.onclick=()=>{const p=b.dataset.vt==='p';box.querySelector('.vpic').hidden=!p;box.querySelector('.vdia').hidden=p;box.querySelectorAll('[data-vt]').forEach(x=>x.setAttribute('aria-pressed',x===b));play('tap');});
  if($('upf'))$('upf').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;$('upm').textContent='Uploading…';try{const blob=await shrink(f);const url=await o.onUpload(q,blob);o.images[q.id]=url;toast('Picture saved for this question');render(cur.retry);}catch(x){$('upm').textContent='Upload failed: '+x.message;}};
  if($('updel'))$('updel').onclick=async()=>{try{await o.onDeleteImage(q);delete o.images[q.id];toast('Picture removed');render(cur.retry);}catch(x){toast(x.message);}};
  $('cwb').onclick=e=>{const d=$('cwd'),op=d.style.display==='block';d.style.display=op?'none':'block';e.currentTarget.setAttribute('aria-expanded',!op);};
  if($('mka')){$('chk').className='btn g';$('mka').onclick=()=>assist(q);$('chk').before($('mka'));}$('chk').onclick=()=>{if(Date.now()<(cur.lockUntil||0))return;if(!cur.done)return check();if(q.ty==='drill'&&cur.again){render();return;}i++;render();};
  if($('huh'))$('huh').onclick=()=>{const k=$('kid');if(!k.hidden){k.hidden=true;$('huh').setAttribute('aria-expanded',false);return;}helpMe(q,k);if(window.ionHelp)window.ionHelp(q._ch||CH.id,q._id||q.id);$('huh').setAttribute('aria-expanded',true);};
  if($('hnt')){let hs=0;$('hnt').onclick=()=>{const b=$('hnt');if(!hs){hs=1;fb('info','💡 Hint: '+q.h);if(hint2(q,true))b.textContent='Another hint';else b.disabled=true;return;}const t=hint2(q);if(t)fb('info','💡 Hint: '+q.h+'<br>💡 '+t);b.disabled=true;};}
  if($('bk'))$('bk').onclick=()=>{i--;render();};
  $('skp').onclick=()=>{i++;render();};
  if($('nv'))$('nv').addEventListener('keydown',e=>{if(e.key==='Enter')$('chk').click();});
  if(run[q.id]&&!retry&&q.ty!=='drill'){cur.done=true;if($('mka')){$('mka').remove();$('chk').className='btn p';}$('fb').innerHTML=run[q.id].fb||'';$('chk').hidden=false;$('chk').textContent=i<pool.length-1||o.flow?'Next question':(HW?'Finish homework':'See my results');
   if(!HW){const t=document.createElement('button');t.className='btn g';t.textContent='Try again (practice)';t.onclick=()=>render(true);$('chk').after(t);}
   box.querySelectorAll('.qcard input,.qcard select,.qcard textarea,[data-o],[data-sb],[data-qc],[data-u],[data-d],#undo,#clr').forEach(el=>el.disabled=true);}
  if(o.calm){o.calm=0;return;}/* the chapter opens at its film */const top=box.getBoundingClientRect().top;if(top<0||top>innerHeight*0.6)box.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'});};
 /* second, stronger hint: starts the answer but never gives all of it. try=true only checks that there is one */
 const hint2=(q,test)=>{if(q.ty==='mcq'){const w=q.o.map((_,k)=>k).filter(k=>k!==q.a);if(test)return true;const k=w[Math.floor(Math.random()*w.length)],b=box.querySelector(`[data-o="${k}"]`);if(!b)return'';b.disabled=true;b.classList.add('hout');if(cur.sel===k){cur.sel=null;b.setAttribute('aria-pressed',false);}return`It is not <b>${'ABCD'[k]}</b>. Now choose from the other three.`;}
  if(q.ty==='num'){const x=String(q.ex||''),i=x.lastIndexOf('='),l=x.slice(0,i).trim();if(i<4||!/[×÷+−\-*/]/.test(l)||new RegExp('(^|[^0-9.])'+String(q.a).replace('.','\\.')+'([^0-9]|$)').test(l))return'';return`Start of the working: ${l} = <b>?</b>`;}
  if(q.ty==='self'&&q.max>1&&q.scheme.length>1)return`Here is one of the ${q.max} points: <i>${q.scheme[0][0]}</i>`;
  if(q.ty==='order')return`The first one is: <i>${q.steps[0]}</i>`;
  if(q.ty==='match'&&q.pairs.length>2)return`One pair is: <b>${q.pairs[0][0]}</b> → ${q.pairs[0][1]}`;
  if(q.ty==='sort'&&q.items.length>2)return`One to start you off: <b>${q.items[0][0]}</b> → ${q.bins[q.items[0][1]]}`;
  if(q.ty==='cloze'){const g=[...q.text.matchAll(/\[\[(.+?)\]\]/g)];return g.length>1?`The first gap is: <b>${g[0][1].split('|')[0]}</b>`:'';}
  if(q.ty==='label'&&q.ans.length>1)return`Part ${(q.keys&&q.keys[0])||1} is: <b>${q.ans[0]}</b>`;
  if(q.ty==='plot'&&q.data.length>2)return`The first cross goes at (${q.data[0][0]}, ${q.data[0][1]}).`;return'';};
 /* "I don't understand": simple story, hard words, what to do, first step, an example. Never shows the answer. */
 const helpMe=(q,el)=>{const H=window.HELPME,cid=q._ch||CH.id,k=cid+'/'+String(q._ch?q.s:q.s).split(':').pop(),story=H.S[k]||H.S[q.s]||(cid==='p6'?H.S.st:null);
  const txt=(' '+[q.stem,q.p,...(q.o||[]),...(q.bins||[]),...(q.choices||[])].join(' ')+' ').replace(/<[^>]+>/g,' ').toLowerCase();const seen=[];Object.keys(H.W).sort((a,b)=>b.length-a.length).forEach(w=>{if(new RegExp('[^a-z]'+w.replace(/[^a-z ]/g,'.')+'(s|es)?[^a-z]').test(txt)&&!seen.some(x=>x.includes(w)||w===x+'s'))seen.push(w);});
  const T={mcq:'Read all the answers. Cross out the ones that cannot be right. Then choose from what is left.',num:'Find the numbers in the question. Choose the equation. Put the numbers in. Type only the number.',table:'Do one row at a time. Type a number in each box.',plot:'For each pair of numbers: go along first, then up. Tap to put a cross there.',self:`It is worth ${N(q)} mark${N(q)>1?'s':''}, so write ${N(q)} separate thing${N(q)>1?'s':''}. Short, simple sentences are fine.`,draw:'Draw with your finger or mouse. Make it big, with clear lines.',match:'Start with the one you are sure about. Then there are fewer left to choose from.',sort:'Look at one thing at a time and ask: which group does it belong to?',order:'Ask: what must happen first? Move that to the top, then find the next one.',label:'Look at each number on the picture and choose its name.',cloze:'Read the whole sentence first. Then try each word in the gap and see which one makes sense.',quick:'You will see one thing at a time. Choose the answer that matches it.',drill:'It is one small sum. Take your time.'};
  const ex=!HW&&((window.WORKED||{})[cid]||[]).find(w=>w.s===k.split('/')[1]&&!w.xt);const S=[];
  if(story)S.push(['🧒 What is this about?',`<ol class="kst">${story.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${!HW&&window.IonVid&&IonVid.has(cid,k.split('/')[1])?`<p><a class="btn p sm" href="#vid-${k.replace('/','~')}">🎬 <span>Watch the lesson</span></a>${window.IonFilm?IonFilm.of(cid,k.split('/')[1]).map(l=>` <a class="btn p sm" href="#film-${l.id}">🎥 <span>${esc(l.t)}</span></a>`).join(''):''}</p>`:''}`]);
  if(seen.length)S.push(['📖 The hard words',`<dl class="kwd">${seen.slice(0,8).map(w=>`<dt>${esc(w)}</dt><dd>${esc(H.W[w])}</dd>`).join('')}</dl>`]);
  S.push(['🎯 What do I have to do?',`${q.cw&&H.C[q.cw]?`<p><b>${esc(q.cw)}</b> means: ${esc(H.C[q.cw])}.</p>`:''}<p>${T[q.ty]||''}</p>`]);
  if(!HW&&q.h)S.push(['👣 Your first step',`<p>${q.h}</p>`]);
  if(ex)S.push(['👀 Watch one being done',`<p><b>${ex.q}</b></p><ol class="kst">${ex.steps.map(x=>`<li>${x}</li>`).join('')}</ol><p><b>${ex.a}</b></p>`]);
  const seen1=window.ionHelp&&window.ionHelp(null)&&cid!=='p6';let i=0;const show=()=>{const[t,h]=S[i];el.innerHTML=`<div class="khd"><b>${t}</b><button type="button" class="kx" aria-label="Close help">✕</button></div><div class="kbd">${h}</div>${seen1&&!i?'<p class="knt">Your teacher can see which questions you asked for help with, to explain them in class. It does not change your marks.</p>':''}<div class="kft">${i?'<button type="button" class="btn g sm" data-k="-1">Back</button>':''}${i<S.length-1?'<button type="button" class="btn p sm" data-k="1">Next, please</button>':'<button type="button" class="btn p sm" data-k="0">I get it now!</button>'}${window.speechSynthesis?'<button type="button" class="btn g sm" data-k="say">🔊 Read it to me</button>':''}<span class="kdots" aria-hidden="true">${S.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</span></div>`;el.hidden=false;};show();
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(window.speechSynthesis)speechSynthesis.cancel();const v=b.dataset.k;if(v==='say'){const u=new SpeechSynthesisUtterance(el.querySelector('.kbd').innerText.replace(/[^\p{L}\p{N}\p{P}\s=×÷+−%]/gu,''));u.lang='en-GB';u.rate=.9;speechSynthesis.speak(u);return;}if(b.classList.contains('kx')||v==='0'){el.hidden=true;$('huh')&&$('huh').setAttribute('aria-expanded',false);if(v==='0'){play('ok');box.querySelector('h3').scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});}return;}i+=+v;play('tap');show();};
  play('tap');el.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'});};
 const fb=(k,h)=>{$('fb').innerHTML=`<div class="f-${k}">${h}</div>`;};
 const flash=c=>{const q=box.querySelector('.qcard');if(!q||RM)return;q.classList.remove('sh','gl');void q.offsetWidth;q.classList.add(c);};

 box.addEventListener('click',e=>{const q=pool[i];if(!q||cur.done)return;
  const ob=e.target.closest('[data-o]');if(ob){cur.sel=+ob.dataset.o;play('tap');box.querySelectorAll('[data-o]').forEach(b=>{b.setAttribute('aria-pressed',b===ob);b.classList.remove('bad');});}
  const sb=e.target.closest('[data-sb]');if(sb){const k=+sb.dataset.sb;cur.s[k]=+sb.dataset.b;play('tap');$('r'+k).classList.remove('bad','ok');$('r'+k).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===sb));}
  const u=e.target.closest('[data-u]'),d=e.target.closest('[data-d]');if(u||d){const n=+(u||d).dataset[u?'u':'d'],m=u?n-1:n+1;[cur.o[n],cur.o[m]]=[cur.o[m],cur.o[n]];play('tap');drawOrd(q);}
  const qc=e.target.closest('[data-qc]');if(qc&&!cur.lock){const ok=+qc.dataset.qc===cur.ord[cur.k][1];cur.lock=1;qc.classList.add(ok?'ok':'bad');play(ok?'ok':'bad');if(!ok)box.querySelector(`[data-qc="${cur.ord[cur.k][1]}"]`).classList.add('ok');if(ok)cur.kg++;$('qnx').innerHTML=`<button class="btn p" data-qn="1">${cur.k<cur.ord.length-1?'Next':'Finish round'}</button>`;}
  if(e.target.closest('[data-qn]')){cur.k++;drawQuick(q);}});
 box.addEventListener('change',e=>{if(e.target.tagName==='SELECT'){e.target.classList.remove('bad','ok');play('tap');}});

 const grade=q=>{const c=cur,v=k=>$('f'+k).value;
  if(q.ty==='mcq')return{ready:c.sel>=0,items:[c.sel===q.a],all:1,ans:window.qLetter?qLetter(q,c.sel):'ABCD'[c.sel]};
  if(q.ty==='label'){const a=q.ans.map((_,k)=>v(k));return{ready:a.every(Boolean),items:a.map((x,k)=>x===q.ans[k]),ans:a};}
  if(q.ty==='match'){const a=q.pairs.map((_,k)=>v(k));return{ready:a.every(Boolean),items:a.map((x,k)=>x===q.pairs[k][1]),ans:a};}
  if(q.ty==='cloze'){const a=c.g.map((_,k)=>v(k));return{ready:a.every(Boolean),items:a.map((x,k)=>x===c.g[k]),ans:a};}
  if(q.ty==='sort')return{ready:c.s.every(x=>x>=0),items:c.s.map((x,k)=>x===q.items[k][1]),ans:c.s.map(x=>q.bins[x])};
  if(q.ty==='order'){const p=c.o.map((x,k)=>x===k),r=p.filter(Boolean).length,m=q.m||2;return{ready:true,items:p,got:r===p.length?m:r>=p.length-2?m-1:0,ans:c.o.map(k=>q.steps[k])};}
  if(q.ty==='num'||q.ty==='drill'){const d=q.ty==='drill'?c.d:q,x=parseFloat($('nv').value);return{ready:!isNaN(x),items:[Math.abs(x-d.a)<=d.tol],all:1,ans:q.ty==='drill'?{q:d.p,a:x}:x};}
  if(q.ty==='table'){const a=q.rows.map((_,k)=>parseFloat($('t'+k).value));return{ready:a.every(x=>!isNaN(x)),items:a.map((x,k)=>Math.abs(x-q.rows[k][1])<=q.rows[k][2]),ans:a};}
  if(q.ty==='plot'){const T=Math.max(q.ax.tol||q.ax.ys/2,q.ax.ys/4),TX=Math.max((q.ax.sx||q.ax.xs)/2,q.ax.xs/4),ok=(p,x,y)=>Math.abs(p.x-x)<=TX+1e-9&&Math.abs(p.y-y)<=T+1e-9;const hit=q.data.map(([x,y])=>c.pts.some(p=>ok(p,x,y))),extra=c.pts.filter(p=>!q.data.some(([x,y])=>ok(p,x,y))).length,h=hit.filter(Boolean).length,m=q.m||2;
   return{ready:c.pts.length>0,items:[],got:h===q.data.length&&!extra?m:h>=q.data.length-1&&extra<=1?m-1:0,ans:c.pts};}
  return null;};
 const paint=(q,g)=>{g.items.forEach((ok,k)=>{let el=null;
  if(['label','match','cloze'].includes(q.ty))el=$('f'+k);if(q.ty==='sort')el=$('r'+k);if(q.ty==='order')el=$('o'+k);if(q.ty==='num'||q.ty==='drill')el=$('nv');if(q.ty==='table')el=$('t'+k);
  if(q.ty==='mcq')el=box.querySelector(`[data-o="${cur.sel}"]`);
  if(el){el.classList.toggle('ok',ok);el.classList.toggle('bad',!ok);}});};
 const check=()=>{const q=pool[i];
  if(q.ty==='self'||q.ty==='draw')return selfCheck(q);
  const g=grade(q);if(!g)return;if(!g.ready)return fb('info','Answer every part first.');
  const of=N(q);const got=g.got!==undefined?g.got:g.all?(g.items[0]?of:0):g.items.filter(Boolean).length;
  cur.tries++;if(cur.tries===1){cur.first=got;cur.ans=g.ans;}paint(q,g);
  const full=got===of;
  if(full||mode==='e'||cur.tries>=3||q.ty==='drill'){if(q.ty==='mcq')box.querySelector(`[data-o="${q.a}"]`).classList.add('ok');cur.its=g.items;finish(q,cur.first,of,full,cur.ans);}
  else{play('bad');flash('sh');fb('bad',`<b>${got} out of ${of} so far.</b> ${g.all?'Try again.':q.ty==='plot'?'Check your crosses against the table and try again.':'Fix the parts in red and check again.'} ${cur.tries===2&&q.h?'<br>Hint: '+q.h:''}`);}};

 /* exam-technique coach for written answers (rule-based, instant) */
 const CWD={Explain:'Explain = give reasons: say why or how, and link cause to effect.',Describe:'Describe = say what happens or what something is like, with key features (and data, if you are given any).',Suggest:'Suggest = apply what you know to a new situation; more than one answer can be right, but give a reason.',Compare:'Compare = give similarities and/or differences, talking about BOTH things.',Evaluate:'Evaluate = judge the strengths and weaknesses, then give a conclusion.',Outline:'Outline = give the main points briefly.',State:'State = give a short, clear answer; no explanation needed.',Define:'Define = give the precise meaning.',Discuss:'Discuss = write about the issue with arguments on both sides.',Predict:'Predict = say what will happen, using what you know or a pattern in data.'};
 const coach=(q,t)=>{const tl=' '+t.toLowerCase()+' ',words=t.split(/\s+/).filter(Boolean).length,m=q.max||1,cw=q.cw||'';const tips=[];
  const pts=t.split(/[.;\n]|,\s*(?:and|so|but|because|which)\b|\band\b(?=\s+(?:it|this|the|so)\b)/i).map(x=>x.trim()).filter(x=>x.split(/\s+/).length>=3).length;
  if(m>=2&&pts<m)tips.push(`This question is worth <b>${m} marks</b>, and your answer makes about <b>${Math.max(1,pts)} point${pts===1?'':'s'}</b>. Aim for ${m} separate, clear points.`);
  else if(m>=2&&words<m*5)tips.push(`Quite short for ${m} marks. Each mark usually needs its own idea.`);
  if(/^(Explain)$/.test(cw)&&!/\b(because|so|therefore|this means|which means|as a result|due to|so that|leading to|causing|this causes|which causes)\b/.test(tl))tips.push('<b>Explain</b> questions need reasons. Link your points with words like <i>because</i>, <i>so</i> or <i>this means</i>.');
  if(cw==='Compare'&&!/\b(whereas|while|but|than|both|however|unlike|similar|same|differ)\b/.test(tl))tips.push('<b>Compare</b> needs both things in the same sentence, e.g. <i>"X is fast, whereas Y is slow"</i>.');
  if(cw==='Evaluate'&&!/\b(however|but|although|overall|so|therefore|conclusion)\b/.test(tl))tips.push('<b>Evaluate</b> needs both sides and a conclusion. Try <i>however</i> … <i>overall</i> ….');
  const data=q.graph||q.ax||/table|graph|data|results|chart/i.test((q.p||'')+' '+(typeof q.stem==='string'?q.stem:''));
  if(data&&/Describe|Compare|Explain|Suggest|Evaluate/.test(cw)&&!/\d/.test(t))tips.push('The question gives you data. <b>Quote numbers</b> (with units) to support your answer.');
  if(/\b(it|they)\b/.test(tl)&&words<25&&/^\s*(it|they)\b/i.test(t))tips.push('Start with the name of the thing you mean, not <i>it</i> or <i>they</i>. Examiners only credit what is clear.');
  if(/\b(more|less|faster|slower|bigger|smaller|higher|lower)\b/.test(tl)&&cw==='Compare'&&!/\bthan\b/.test(tl))tips.push('Words like <i>more</i> or <i>faster</i> need <i>than</i>: more than what?');
  const head=CWD[cw]?`<p style="margin:0 0 6px"><b>Command word:</b> ${CWD[cw]}</p>`:'';
  return`<div class="coach"><b>🎯 Exam technique</b>${head}${tips.length?`<ul>${tips.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p style="margin:4px 0 0">Good technique: enough points for the marks, and they fit the command word. Now check each point against the mark scheme.</p>'}</div>`;};
 /* marking assistant: which ideas are in the answer, a clue to the next one, then improve it before the mark scheme */
 const assist=q=>{const c=cur,t=$('ta').value.trim();if(t.length<3)return fb('info','Write your answer first.');$('fb').innerHTML='';c.draft=c.draft||t;const r=IonMark.check(q,t),need=q.max,left=need-r.got,N0=IonMark.notes(q,r),miss=q.scheme.filter((p,k)=>!r.ticks[k]&&p[1].length);const up=c.lastGot!=null&&r.got>c.lastGot;c.lastGot=r.got;
  let e=$('mkp');if(!e){e=document.createElement('div');e.id='mkp';e.className='mkp';e.setAttribute('role','status');$('ms').before(e);}
  e.innerHTML=`<div class="mkd" aria-hidden="true">${Array.from({length:need},(_,k)=>`<i class="${k<r.got?'on':''}"></i>`).join('')}</div><p><b>${r.got>=need?'✓ We found enough ideas for full marks.':r.got?`We found ${r.got} of ${need} ideas.`:'We did not find a mark-scheme idea yet.'}</b> ${up&&left>0?'Your answer is getting better.':''}</p>${r.ticks.some(Boolean)?`<p class="mkt">${IonMark.show(t,r)}</p>`:''}${N0.length?`<ul>${N0.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${left>0?`<p>${left===1?'Add one more idea':`Add ${left} more ideas`} to your answer above, then check again.</p>${miss.length?'<button type="button" class="btn g sm" id="mkc">💡 Give me a clue</button><div id="mkq"></div>':''}`:'<p>Now compare it with the mark scheme.</p>'}<small>This is a quick word check. It can miss a good idea written in another way, so the mark scheme decides.</small>`;
  if(up||r.got>=need)play('ok');else play('tap');$('chk').className=r.got>=need?'btn p':'btn g';$('mka').className=r.got>=need?'btn g':'btn p';if(r.got<need)$('mka').textContent='🔎 Check again';
  let ci=0;if($('mkc'))$('mkc').onclick=()=>{c.clues=(c.clues||0)+1;$('mkq').insertAdjacentHTML('beforeend',`<p class="mkcl">${IonMark.clue(miss[ci])}</p>`);ci++;if(ci>=Math.min(miss.length,left))$('mkc').remove();else $('mkc').textContent='💡 Another clue';$('ta').focus({preventScroll:true});};};
 const selfCheck=q=>{const c=cur;
  if(c.ph===0){let t='';if(q.ty==='self'){t=$('ta').value.trim();if(t.length<3)return fb('info','Write your answer first.');$('ta').readOnly=true;c.text=t;}else if(c.strokes.length<3)return fb('info','Draw the cell first.');
   const mr=q.ty==='self'&&window.IonMark?IonMark.check(q,t):null,tl=t.toLowerCase();if($('mka'))$('mka').remove();if($('mkp'))$('mkp').remove();$('chk').className='btn p';
   $('ms').innerHTML=`<p style="font-weight:600;margin:14px 0 4px">Mark scheme: tick each point your answer makes (up to ${q.max} marks).${q.ty==='self'?' Points we think you made are ticked already; check them honestly. Your teacher can see your answer.':''}</p>`+q.scheme.map((p,k)=>`<label><input type="checkbox" id="x${k}" ${(mr?mr.ticks[k]:p[1].length&&p[1].some(w=>tl.includes(w)))?'checked':''}><span>${mr&&mr.ticks[k]?`<sup class="mkn">✓${k+1}</sup> `:''}${p[0]}</span></label>`).join('');
   if(q.ty==='self')$('ms').insertAdjacentHTML('afterbegin',(mr&&mr.ticks.some(Boolean)?`<p class="mkt">${IonMark.show(t,mr)}</p>`:'')+coach(q,t));c.ph=1;$('chk').textContent='Confirm my marks';fb('info',q.ex);play('tap');return;}
  const ticks=q.scheme.map((_,k)=>$('x'+k).checked),n=ticks.filter(Boolean).length,got=Math.min(n,q.max);
  let ans={ticks};if(q.ty==='self'){ans.text=c.text;if(c.draft&&c.draft!==c.text)ans.draft=c.draft;if(c.clues)ans.clues=c.clues;}else{try{const s=document.createElement('canvas');s.width=320;s.height=240;s.getContext('2d').drawImage($('pad'),0,0,320,240);ans.img=s.toDataURL('image/jpeg',0.6);}catch(e){}}
  finish(q,got,q.max,got===q.max,ans);};
 const finish=(q,got,of,full,ans)=>{cur.done=true;if($('skp'))$('skp').hidden=true;cur.lockUntil=Date.now()+700;const rt=cur.retry;
  let info={gain:0};
  if(!rt){run[q.id]={got,of};info=o.onResult?o.onResult({q,got,of,answer:ans,mode:HW?'homework':mode==='e'?'exam':'practice',ms:Date.now()-cur.t0,away:(window.ionAway||0)-cur.a0,paste:(window.ionPaste||0)-cur.p0})||{gain:0}:{gain:0};}
  const firstFull=got===of;
  if(firstFull){play('ok');flash('gl');if(info.streak&&info.streak%5===0)confetti();}else if(got){play('part');}else play('bad');
  popXP(info.gain,$('chk'));
  if(info.levelUp)setTimeout(()=>{toast('Aura rank up: '+info.levelUp+'!');play('lvl');confetti();},500);
  if(info.housePoint)setTimeout(()=>{toast('House point earned! Show your teacher.');play('lvl');confetti();},800);
  const ex=q.ty==='drill'?cur.d.ex:q.ex;
  const head=firstFull?(cur.tries>1?'Correct now.':'Full marks!'):full?'Correct now.':got?'Part marks.':'Here is the answer.';
  fb(firstFull||full?'ok':'bad',`<b>${head}</b> ${['self','quick','draw'].includes(q.ty)?'You scored':'First try:'} ${got}/${of} mark${of>1?'s':''}${rt?' · practice retry (no aura)':info.fast?' · answered too fast to count: take your time to read and think':info.repeat?' · answered before: only your first try earns aura and house points':info.gain?' · +'+info.gain+' aura':''}${info.counted?' · counts towards your house points':''}${!full&&!['self','draw','quick','drill'].includes(q.ty)?`<div class="rgt"><span>Correct answer</span> ${right(q,cur.its)}</div>`:'<br>'}${q.ty==='self'||q.ty==='draw'?(q.ty==='self'?ex:''):ex}${q.tip?`<div class="tip"><b>Examiner tip:</b> ${q.tip}</div>`:''}`);
  if(!rt&&q.ty!=='drill')run[q.id].fb=$('fb').innerHTML;
  if(q.ty==='plot'){const ax=q.ax;$('fit').innerHTML=(q.noline?'':`<polyline points="${q.data.map(([x,y])=>gx(ax,x)+','+gy(ax,y)).join(' ')}" fill="none" stroke="var(--bio)" stroke-width="2.5" opacity=".8"/>`)+q.data.map(([x,y])=>`<circle cx="${gx(ax,x)}" cy="${gy(ax,y)}" r="6" fill="none" stroke="var(--bio)" stroke-width="2"/>`).join('');}
  const b=$('chk');b.hidden=false;
  if(q.ty==='drill'&&!HW){cur.again=true;b.textContent='Another one';const nx=document.createElement('button');nx.className='btn g';nx.textContent='Move on';nx.onclick=()=>{i++;render();};b.after(nx);}
  else b.textContent=i<pool.length-1||o.flow?'Next question':(HW?'Finish homework':'See my results');
  drawSecs();};
 const summary=()=>{const got=pool.reduce((a,q)=>a+(run[q.id]?.got||0),0),of=pool.reduce((a,q)=>a+N(q),0),pc=of?Math.round(got/of*100):0;
  const missed=pool.filter(q=>!run[q.id]);
  if(HW){box.innerHTML=`<div class="qcard" style="display:block"><h2>Ready to hand in?</h2><p style="font-size:18px">You have ${got} / ${of} marks so far.${missed.length?` ${missed.length} question${missed.length>1?'s are':' is'} not answered yet and will score 0.`:''}</p><div class="acts">${missed.length?`<button class="btn g" id="gm">Go to unanswered questions</button>`:''}<button class="btn p" id="sub">Hand in homework</button></div></div>`;
   if($('gm'))$('gm').onclick=()=>{i=pool.indexOf(missed[0]);render();};
   $('sub').onclick=()=>{$('sub').disabled=true;o.onDone&&o.onDone({got,of,run});};prog();return;}
  const rows=SEC.map(([k,n])=>{const qs=pool.filter(q=>q.s===k);if(!qs.length)return'';const g=qs.reduce((a,q)=>a+(run[q.id]?.got||0),0),oo=qs.reduce((a,q)=>a+N(q),0);return`<div class="brow"><span>${n}</span><div class="t"><i style="width:${oo?g/oo*100:0}%"></i></div><b>${g}/${oo}</b></div>`}).join('');
  const mis=pool.filter(q=>!run[q.id]||run[q.id].got<run[q.id].of).length;
  box.innerHTML=`<div class="qcard" style="display:block"><div class="big">${got}<span style="font-size:.45em;color:var(--soft)"> / ${of} marks</span></div><p style="font-size:18px;margin:8px 0 18px">${pc}% ${mode==='e'?'in exam mode':'on first tries'}. ${pc>=80?'Excellent: you are exam-ready on this.':pc>=50?'Good progress. Retry the ones you missed.':'Keep going: practise the sections below again.'}</p>${o.extra?o.extra({got,of,pc,run}):''}${rows}<div class="acts" style="margin-top:18px">${mis?`<button class="btn p" id="rm">Retry the ${mis} I missed</button>`:''}<button class="btn g" id="ra">Start again</button></div></div>`;
  if(pc>=80){play('lvl');confetti();}
  if($('rm'))$('rm').onclick=()=>{onlyMissed=true;start();};$('ra').onclick=()=>{onlyMissed=false;start();};prog();};
 (()=>{let st=null;if(SK){try{st=JSON.parse(localStorage.getItem(SK)||'null');}catch(e){}}
  if(st&&Date.now()-st.t>45*864e5)st=null;
  if(st&&!HW){if(st.sec&&(st.sec==='all'||SEC.some(x=>x[0]===st.sec)))sec=st.sec;if(st.mode==='e'||st.mode==='p'){mode=st.mode;root.classList.toggle('exam',mode==='e');$('mP').setAttribute('aria-pressed',mode==='p');$('mE').setAttribute('aria-pressed',mode==='e');}}
  pool=Q.filter(q=>sec==='all'||q.s===sec);
  if(!HW&&st&&st.run)run=st.run;
  let k=-1;
  if(st&&st.qid&&!st.done)k=pool.findIndex(q=>q.id===st.qid);
  if(k<0&&HW)k=pool.findIndex(q=>!run[q.id]);
  if(k<0&&!HW&&!(st&&st.done))k=pool.findIndex(q=>{const b=best(q);return !b;});
  i=k<0?0:k;drawSecs();render();
  if(i>0)toast(HW?'Carrying on where you left off':'Welcome back: carrying on from question '+(i+1));})();

};
return{grow,regrow,mount,N,right,play,setSound,isSoundOn:()=>soundOn,toast,confetti,esc,CW};
})();

/* speech-to-text for written answers: uses the browser's built-in speech recognition; no audio is stored, only the text typed into the box */
(()=>{let rec=null,btn=null;
 const stop=()=>{if(rec){try{rec.stop();}catch(e){}}rec=null;if(btn){btn.setAttribute('aria-pressed','false');btn.querySelector('span').textContent='Speak your answer';}};
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mic');if(!b)return;
  if(rec){stop();return;}const SR=window.SpeechRecognition||window.webkitSpeechRecognition,ta=document.getElementById('ta');if(!SR||!ta||ta.disabled||ta.readOnly)return;
  btn=b;rec=new SR();rec.lang=navigator.language||'en-GB';rec.continuous=true;rec.interimResults=true;const base=ta.value?ta.value.replace(/\s*$/,' '):'';let fin='';
  rec.onresult=ev=>{let inter='';for(let i=ev.resultIndex;i<ev.results.length;i++){const t=ev.results[i][0].transcript;if(ev.results[i].isFinal)fin+=t+' ';else inter+=t;}ta.value=(base+fin+inter).slice(0,2000);ta.dispatchEvent(new Event('input',{bubbles:true}));};
  rec.onerror=ev=>{if(ev.error==='not-allowed'&&window.Engine&&Engine.toast)Engine.toast('Allow microphone access to speak your answer');stop();};
  rec.onend=()=>stop();
  try{rec.start();b.setAttribute('aria-pressed','true');b.querySelector('span').textContent='Listening… tap to stop';}catch(err){stop();}});
 window.addEventListener('hashchange',stop);
})();

/* fair-play guards: no copying question text, no pasting into written answers, count leaving the page */
(()=>{window.ionAway=0;window.ionPaste=0;
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&document.getElementById('qbox'))window.ionAway++;});
 const inQ=n=>n&&n.closest&&n.closest('#qbox');
 const isField=n=>n&&(n.tagName==='TEXTAREA'||n.tagName==='INPUT');
 document.addEventListener('copy',e=>{const sel=document.getSelection();const n=sel&&sel.anchorNode&&(sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement);if(inQ(n)&&!isField(document.activeElement)){e.preventDefault();window.Engine&&Engine.toast&&Engine.toast('Copying questions is turned off. Work it out yourself: that is how you learn it!');}});
 document.addEventListener('cut',e=>{if(inQ(e.target)&&!isField(e.target))e.preventDefault();});
 const noPaste=e=>{if(e.target&&e.target.id==='ta'){e.preventDefault();window.ionPaste++;window.Engine&&Engine.toast&&Engine.toast('Pasting is turned off for written answers. Type or speak your own answer.');}};
 document.addEventListener('paste',noPaste,true);document.addEventListener('drop',noPaste,true);
})();

/* keep every diagram label inside its drawing: shrink long labels and nudge them back inside (also for live simulator text) */
(()=>{const fit=svg=>{const vb=svg.viewBox&&svg.viewBox.baseVal;if(!vb||!vb.width)return;const pad=3;
  svg.querySelectorAll('text').forEach(t=>{if(!t.textContent.trim()||t.getAttribute('transform'))return;let b;try{b=t.getBBox();}catch(e){return;}if(!b.width)return;
   const maxW=vb.width-2*pad;if(b.width>maxW){const fs=parseFloat(t.getAttribute('font-size')||getComputedStyle(t).fontSize)||12;t.setAttribute('font-size',Math.max(7,fs*maxW/b.width).toFixed(2));try{b=t.getBBox();}catch(e){return;}}
   let dx=0,dy=0;if(b.x<vb.x+pad)dx=vb.x+pad-b.x;else if(b.x+b.width>vb.x+vb.width-pad)dx=vb.x+vb.width-pad-(b.x+b.width);
   if(b.y<vb.y)dy=vb.y-b.y;else if(b.y+b.height>vb.y+vb.height)dy=vb.y+vb.height-(b.y+b.height);
   if(dx||dy){const x=parseFloat(t.getAttribute('x')||0),y=parseFloat(t.getAttribute('y')||0);t.setAttribute('x',(x+dx).toFixed(1));t.setAttribute('y',(y+dy).toFixed(1));}});};
 let q=false;const run=()=>{q=false;document.querySelectorAll('#qbox .vis svg').forEach(svg=>{if(!svg.closest('[hidden]'))fit(svg);});if(innerWidth<900)document.querySelectorAll('#qbox .vis svg,.vl svg.vls').forEach(svg=>{if(!svg.closest('[hidden]'))Engine.regrow(svg);});};
 const sched=()=>{if(!q){q=true;requestAnimationFrame(run);}};
 new MutationObserver(m=>{if(m.some(r=>!(r.type==='attributes')||r.target.tagName==='text'))sched();}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-vt]'))setTimeout(run,30);});
})();
