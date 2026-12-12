/* Triad Science question engine: renders and marks every question type. */
window.Engine=(()=>{
const $=id=>document.getElementById(id);
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CW={Identify:'Name, select or recognise.',Define:'Give a precise meaning.',State:'Express in clear terms.',Describe:'State the points of a topic: give its characteristics and main features.',Explain:'Give purposes or reasons: say why and/or how, and support it with evidence.',Suggest:'Apply what you know to a new situation. More than one answer can be right.',Calculate:'Work out from the facts or figures given. Show your working.',Outline:'Set out the main points.'};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ---------- marks per question ---------- */
const N=q=>({mcq:q.m||1,label:q.ans?.length,sort:q.items?.length,match:q.pairs?.length,cloze:(q.text?.match(/\[\[/g)||[]).length,order:q.m||2,num:q.m||1,drill:q.m||1,quick:q.sample||q.items?.length,self:q.max,draw:q.max,table:q.rows?.length,plot:q.m||2}[q.ty]);

/* ---------- mount ---------- */
const mount=(root,o)=>{
 const CH=o.ch,SEC=CH.sections,SP=CH.special||{},Q=o.pool;
 const HW=o.mode==='homework';
 let sec='all',mode=HW?'e':(o.mode==='exam'?'e':'p'),pool=[],i=0,run=o.run||{},cur={},onlyMissed=false;
 const teacherView=!!o.showPrompts;
 root.innerHTML=`<div class="bar">${HW?'':`<div class="secs" id="secs" role="group" aria-label="Choose a section"></div>`}<div class="row2">${HW?`<span class="chip x">Homework: one try per question, no hints</span>`:`<div class="modes" role="group" aria-label="Mode"><button id="mP">Practice</button><button id="mE">Exam mode</button></div>`}<div class="prog" aria-hidden="true"><i id="pg"></i></div><span class="mlabel" id="pos"></span></div></div><div id="qbox"></div>`;
 const box=$('qbox');
 const grpNo=g=>[...new Set(CH.questions.filter(q=>q.grp).map(q=>q.grp))].indexOf(g)+1;
 const best=q=>o.best?o.best(q.id):null;
 const drawSecs=()=>{if(HW)return;$('secs').innerHTML=[['all','Whole chapter'],...SEC].map(([k,n])=>{const qs=Q.filter(q=>k==='all'||q.s===k);if(!qs.length)return'';const d=qs.filter(q=>{const b=best(q);return b&&b.got===b.of}).length;return`<button data-k="${k}" aria-pressed="${k===sec}">${n}<small>${d}/${qs.length}</small></button>`}).join('');};
 const prog=()=>{$('pg').style.width=(pool.length?Math.min(i,pool.length)/pool.length*100:0)+'%';$('pos').textContent=i<pool.length?`Question ${i+1} of ${pool.length}`:'Finished';};
 const start=()=>{pool=Q.filter(q=>(sec==='all'||q.s===sec)&&(!onlyMissed||!run[q.id]||run[q.id].got<run[q.id].of));if(!pool.length){onlyMissed=false;pool=Q.filter(q=>sec==='all'||q.s===sec);}i=0;if(!HW)run={};drawSecs();render();};
 if(!HW){
  $('secs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sec=b.dataset.k;onlyMissed=false;play('tap');start();});
  const setMode=m=>{mode=m;$('mP').setAttribute('aria-pressed',m==='p');$('mE').setAttribute('aria-pressed',m==='e');};
  setMode(mode);$('mP').onclick=()=>{setMode('p');play('tap');render();};$('mE').onclick=()=>{setMode('e');play('tap');render();};
 }

 const ui=q=>{const c=cur;
  if(q.ty==='mcq')return`<div class="opts">${q.o.map((x,k)=>`<button data-o="${k}" aria-pressed="false"><b>${'ABCD'[k]}</b><span>${x}</span></button>`).join('')}</div>`;
  if(q.ty==='label'){const op=[...q.ans,...(q.pool||[])].sort();return q.ans.map((_,k)=>`<div class="lrow"><b>${k+1}</b><select id="f${k}" aria-label="Part ${k+1}"><option value="">Choose a part</option>${op.map(x=>`<option>${x}</option>`).join('')}</select></div>`).join('');}
  if(q.ty==='match'){c.r=shuf(q.pairs.map(p=>p[1]));return q.pairs.map((p,k)=>`<div class="lrow"><span>${p[0]}</span><select id="f${k}" aria-label="${p[0]}"><option value="">Choose</option>${c.r.map(x=>`<option>${x}</option>`).join('')}</select></div>`).join('');}
  if(q.ty==='cloze'){let k=0;c.g=[];return`<p class="cloze">${q.text.replace(/\[\[(.+?)\]\]/g,(_,g)=>{const op=g.split('|');c.g.push(op[0]);return`<select id="f${k++}" aria-label="Gap ${k}"><option value="">…</option>${shuf(op).map(x=>`<option>${x}</option>`).join('')}</select>`;})}</p>`;}
  if(q.ty==='sort'){c.s=q.items.map(()=>-1);return q.items.map((it,k)=>`<div class="srow" id="r${k}"><span>${it[0]}</span><div class="bins">${q.bins.map((b,j)=>`<button data-sb="${k}" data-b="${j}" aria-pressed="false">${b}</button>`).join('')}</div></div>`).join('');}
  if(q.ty==='order'){c.o=shuf(q.steps.map((_,k)=>k));if(c.o.every((v,k)=>v===k))c.o.reverse();return`<ol class="ord" id="ord"></ol>`;}
  if(q.ty==='num'||q.ty==='drill'){const d=q.ty==='drill'?c.d:q,pre=d.pre;return`${q.ty==='drill'?`<p style="font-size:18px">${d.p}</p>`:''}<div class="num">${pre?'<span>×</span>':''}<input id="nv" type="number" inputmode="decimal" step="any" placeholder="Your answer" aria-label="Answer">${pre?'':`<span>${d.u}</span>`}</div>`;}
  if(q.ty==='table')return`<div class="tw"><table class="dt">${q.rows.map((r,k)=>`<tr><th>${r[0]}</th><td><input id="t${k}" type="number" step="any" inputmode="decimal" aria-label="${r[0]}"></td></tr>`).join('')}</table></div>`;
  if(q.ty==='plot'){c.pts=[];return`<p class="note" style="font-size:15px">Plotted: <b id="pc">0</b> of ${q.data.length} points</p>`;}
  if(q.ty==='quick'){c.k=0;c.kg=0;c.ord=shuf(q.items).slice(0,q.sample||q.items.length);return`<div id="qk"></div>`;}
  if(q.ty==='self'){c.ph=0;return`<textarea id="ta" maxlength="2000" placeholder="Write your answer as you would in the exam"></textarea><div class="ms" id="ms"></div>`;}
  if(q.ty==='draw'){c.ph=0;c.strokes=[];return`<canvas class="pad" id="pad" width="800" height="600" aria-label="Drawing area" tabindex="0"></canvas><div class="acts"><button class="btn g" id="undo" type="button">Undo</button><button class="btn g" id="clr" type="button">Clear</button></div><div class="ms" id="ms"></div>`;}};
 const drawOrd=q=>{$('ord').innerHTML=cur.o.map((k,n)=>`<li id="o${n}"><span>${q.steps[k]}</span><button data-u="${n}" aria-label="Move up" ${n?'':'disabled'}>↑</button><button data-d="${n}" aria-label="Move down" ${n<cur.o.length-1?'':'disabled'}>↓</button></li>`).join('');};
 const drawQuick=q=>{const c=cur,el=$('qk');if(c.k>=c.ord.length){el.innerHTML=`<p class="qk">${c.kg} of ${c.ord.length} correct.</p>`;finish(q,c.kg,c.ord.length,c.kg===c.ord.length,{correct:c.kg});return;}
  c.lock=0;el.innerHTML=`<p class="qk">${c.k+1}/${c.ord.length}: ${c.ord[c.k][0]}</p><div class="qch">${q.choices.map((x,j)=>`<button data-qc="${j}">${x}</button>`).join('')}</div><div class="acts" id="qnx"></div>`;};
 const PG={x0:50,dx:27,y0:220,dy:2.857};
 const plotSetup=()=>{const svg=$('pl'),g=$('pts');
  const draw=()=>{g.innerHTML=cur.pts.map(p=>{const X=PG.x0+p.x*PG.dx,Y=PG.y0-p.y*PG.dy;return`<path d="M${X-5} ${Y-5}l10 10M${X+5} ${Y-5}l-10 10" stroke="#3d7bff" stroke-width="2.5"/>`}).join('');$('pc').textContent=cur.pts.length;};
  svg.addEventListener('click',e=>{if(cur.done)return;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=pt.matrixTransform(svg.getScreenCTM().inverse());
   const x=Math.round((m.x-PG.x0)/PG.dx),y=Math.round((PG.y0-m.y)/PG.dy);if(x<0||x>10||y<0||y>70)return;
   const k=cur.pts.findIndex(p=>Math.abs(PG.x0+p.x*PG.dx-m.x)<12&&Math.abs(PG.y0-p.y*PG.dy-m.y)<12);if(k>=0)cur.pts.splice(k,1);else cur.pts.push({x,y});play('tap');draw();});};
 const padSetup=()=>{const c=$('pad'),x=c.getContext('2d');let drawing=false;
  const rd=()=>{x.clearRect(0,0,c.width,c.height);x.lineWidth=4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#14211f';cur.strokes.forEach(s=>{x.beginPath();s.forEach((p,n)=>n?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();});};
  const P=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height];};
  c.addEventListener('pointerdown',e=>{if(cur.ph)return;drawing=true;c.setPointerCapture(e.pointerId);cur.strokes.push([P(e)]);});
  c.addEventListener('pointermove',e=>{if(!drawing)return;cur.strokes[cur.strokes.length-1].push(P(e));rd();});
  const end=()=>{drawing=false;};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
  $('undo').onclick=()=>{if(!cur.ph){cur.strokes.pop();rd();}};$('clr').onclick=()=>{if(!cur.ph){cur.strokes=[];rd();}};};

 const render=(retry)=>{prog();
  if(i>=pool.length)return summary();
  const q=pool[i];cur={tries:0,done:false,sel:-1,retry:!!retry};if(q.ty==='drill')cur.d=q.gen();const m=N(q);
  const sp=SP[q.art];const art=q.img?`<img src="${esc(q.img)}" alt="">`:sp?sp.html():q.art;
  const prm=teacherView&&q.pr?`<div class="prompt"><b>Image prompt:</b> ${q.pr}</div>`:'';
  const vis=art?`<div class="vis">${art}${prm}</div>`:`<div class="vis"><svg viewBox="0 0 320 110" aria-hidden="true">${['#3d7bff','#ff6b3d','#23a565'].map((c,k)=>`<circle cx="${110+k*50}" cy="55" r="32" fill="${c}" opacity=".85"/>`).join('')}</svg><p class="note" style="text-align:center;margin:0">Image slot</p>${prm}</div>`;
  const part=q.grp?`<span class="chip">Question ${grpNo(q.grp)} ${q.part}</span>`:'';
  const stem=q.stem?`<div class="stem"><b class="qn">${grpNo(q.grp)}</b>${q.stem}</div>`:'';
  const hint=mode==='p'&&q.h&&!HW;
  box.innerHTML=`<div class="qcard">${vis}<div>${stem}<div class="meta">${part}<button class="chip cw" id="cwb" aria-expanded="false">${q.cw}</button><span class="chip mk">[${m}] mark${m>1?'s':''}</span>${q.x?'<span class="chip x">Extended</span>':''}<span class="chip">${(SEC.find(s=>s[0]===q.s)||['',''])[1]}</span></div><p class="cwd" id="cwd"><b>${q.cw}:</b> ${CW[q.cw]||''}</p>
  <h3>${q.p}</h3>${ui(q)}<div class="acts"><button class="btn p" id="chk" ${q.ty==='quick'?'hidden':''}>${q.ty==='self'||q.ty==='draw'?'Show mark scheme':'Check'}</button>${hint?'<button class="btn g" id="hnt">Hint</button>':''}${i?'<button class="btn g" id="bk">Back</button>':''}<button class="btn g" id="skp">${HW?'Leave for now':'Skip'}</button></div><div id="fb" role="status"></div></div></div>`;
  if(q.ty==='order')drawOrd(q);if(q.ty==='quick')drawQuick(q);if(q.ty==='plot')plotSetup();if(q.ty==='draw')padSetup();
  if(sp&&sp.setup)sp.setup(box);
  $('cwb').onclick=e=>{const d=$('cwd'),op=d.style.display==='block';d.style.display=op?'none':'block';e.currentTarget.setAttribute('aria-expanded',!op);};
  $('chk').onclick=()=>{if(Date.now()<(cur.lockUntil||0))return;if(!cur.done)return check();if(q.ty==='drill'&&cur.again){render();return;}i++;render();};
  if($('hnt'))$('hnt').onclick=()=>fb('info','Hint: '+q.h);
  if($('bk'))$('bk').onclick=()=>{i--;render();};
  $('skp').onclick=()=>{i++;render();};
  if($('nv'))$('nv').addEventListener('keydown',e=>{if(e.key==='Enter')$('chk').click();});
  if(run[q.id]&&!retry&&q.ty!=='drill'){cur.done=true;$('fb').innerHTML=run[q.id].fb||'';$('chk').hidden=false;$('chk').textContent=i<pool.length-1?'Next question':(HW?'Finish homework':'See my results');
   if(!HW){const t=document.createElement('button');t.className='btn g';t.textContent='Try again (practice)';t.onclick=()=>render(true);$('chk').after(t);}
   box.querySelectorAll('.qcard input,.qcard select,.qcard textarea,[data-o],[data-sb],[data-qc],[data-u],[data-d],#undo,#clr').forEach(el=>el.disabled=true);}
  const top=box.getBoundingClientRect().top;if(top<0||top>innerHeight*0.6)box.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'});};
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
  if(q.ty==='mcq')return{ready:c.sel>=0,items:[c.sel===q.a],all:1,ans:'ABCD'[c.sel]};
  if(q.ty==='label'){const a=q.ans.map((_,k)=>v(k));return{ready:a.every(Boolean),items:a.map((x,k)=>x===q.ans[k]),ans:a};}
  if(q.ty==='match'){const a=q.pairs.map((_,k)=>v(k));return{ready:a.every(Boolean),items:a.map((x,k)=>x===q.pairs[k][1]),ans:a};}
  if(q.ty==='cloze'){const a=c.g.map((_,k)=>v(k));return{ready:a.every(Boolean),items:a.map((x,k)=>x===c.g[k]),ans:a};}
  if(q.ty==='sort')return{ready:c.s.every(x=>x>=0),items:c.s.map((x,k)=>x===q.items[k][1]),ans:c.s.map(x=>q.bins[x])};
  if(q.ty==='order'){const p=c.o.map((x,k)=>x===k),r=p.filter(Boolean).length,m=q.m||2;return{ready:true,items:p,got:r===p.length?m:r>=p.length-2?m-1:0,ans:c.o.map(k=>q.steps[k])};}
  if(q.ty==='num'||q.ty==='drill'){const d=q.ty==='drill'?c.d:q,x=parseFloat($('nv').value);return{ready:!isNaN(x),items:[Math.abs(x-d.a)<=d.tol],all:1,ans:q.ty==='drill'?{q:d.p,a:x}:x};}
  if(q.ty==='table'){const a=q.rows.map((_,k)=>parseFloat($('t'+k).value));return{ready:a.every(x=>!isNaN(x)),items:a.map((x,k)=>Math.abs(x-q.rows[k][1])<=q.rows[k][2]),ans:a};}
  if(q.ty==='plot'){const hit=q.data.map(([x,y])=>c.pts.some(p=>p.x===x&&Math.abs(p.y-y)<=2.5)),extra=c.pts.filter(p=>!q.data.some(([x,y])=>p.x===x&&Math.abs(p.y-y)<=2.5)).length,h=hit.filter(Boolean).length,m=q.m||2;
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
  if(full||mode==='e'||cur.tries>=3||q.ty==='drill'){if(q.ty==='mcq')box.querySelector(`[data-o="${q.a}"]`).classList.add('ok');finish(q,cur.first,of,full,cur.ans);}
  else{play('bad');flash('sh');fb('bad',`<b>${got} out of ${of} so far.</b> ${g.all?'Try again.':q.ty==='plot'?'Check your crosses against the table and try again.':'Fix the parts in red and check again.'} ${cur.tries===2&&q.h?'<br>Hint: '+q.h:''}`);}};
 const selfCheck=q=>{const c=cur;
  if(c.ph===0){let t='';if(q.ty==='self'){t=$('ta').value.trim();if(t.length<3)return fb('info','Write your answer first.');$('ta').readOnly=true;c.text=t;}else if(c.strokes.length<3)return fb('info','Draw the cell first.');
   const tl=t.toLowerCase();
   $('ms').innerHTML=`<p style="font-weight:600;margin:14px 0 4px">Mark scheme: tick each point your answer makes (up to ${q.max} marks).${q.ty==='self'?' Points we think you made are ticked already; check them honestly. Your teacher can see your answer.':''}</p>`+q.scheme.map((p,k)=>`<label><input type="checkbox" id="x${k}" ${p[1].length&&p[1].some(w=>tl.includes(w))?'checked':''}><span>${p[0]}</span></label>`).join('');
   c.ph=1;$('chk').textContent='Confirm my marks';fb('info',q.ex);play('tap');return;}
  const ticks=q.scheme.map((_,k)=>$('x'+k).checked),n=ticks.filter(Boolean).length,got=Math.min(n,q.max);
  let ans={ticks};if(q.ty==='self')ans.text=c.text;else{try{const s=document.createElement('canvas');s.width=320;s.height=240;s.getContext('2d').drawImage($('pad'),0,0,320,240);ans.img=s.toDataURL('image/jpeg',0.6);}catch(e){}}
  finish(q,got,q.max,got===q.max,ans);};
 const finish=(q,got,of,full,ans)=>{cur.done=true;cur.lockUntil=Date.now()+700;const rt=cur.retry;
  let info={gain:0};
  if(!rt){run[q.id]={got,of};info=o.onResult?o.onResult({q,got,of,answer:ans,mode:HW?'homework':mode==='e'?'exam':'practice'})||{gain:0}:{gain:0};}
  const firstFull=got===of;
  if(firstFull){play('ok');flash('gl');if(info.streak&&info.streak%5===0)confetti();}else if(got){play('part');}else play('bad');
  popXP(info.gain,$('chk'));
  if(info.levelUp)setTimeout(()=>{toast('Aura rank up: '+info.levelUp+'!');play('lvl');confetti();},500);
  if(info.housePoint)setTimeout(()=>{toast('House point earned! Show your teacher.');play('lvl');confetti();},800);
  const ex=q.ty==='drill'?cur.d.ex:q.ex;
  const head=firstFull?(cur.tries>1?'Correct now.':'Full marks!'):full?'Correct now.':got?'Part marks.':'Here is the answer.';
  fb(firstFull||full?'ok':'bad',`<b>${head}</b> ${['self','quick','draw'].includes(q.ty)?'You scored':'First try:'} ${got}/${of} mark${of>1?'s':''}${rt?' · practice retry (no aura)':info.gain?' · +'+info.gain+' aura':''}${info.counted?' · counts towards your house points':''}<br>${q.ty==='self'||q.ty==='draw'?'':ex}${q.tip?`<div class="tip"><b>Examiner tip:</b> ${q.tip}</div>`:''}`);
  if(!rt&&q.ty!=='drill')run[q.id].fb=$('fb').innerHTML;
  if(q.ty==='plot'){$('fit').innerHTML=`<polyline points="${q.data.map(([x,y])=>(PG.x0+x*PG.dx)+','+(PG.y0-y*PG.dy)).join(' ')}" fill="none" stroke="var(--bio)" stroke-width="2.5" opacity=".8"/>`+q.data.map(([x,y])=>`<circle cx="${PG.x0+x*PG.dx}" cy="${PG.y0-y*PG.dy}" r="6" fill="none" stroke="var(--bio)" stroke-width="2"/>`).join('');}
  const b=$('chk');b.hidden=false;
  if(q.ty==='drill'&&!HW){cur.again=true;b.textContent='Another one';const nx=document.createElement('button');nx.className='btn g';nx.textContent='Move on';nx.onclick=()=>{i++;render();};b.after(nx);}
  else b.textContent=i<pool.length-1?'Next question':(HW?'Finish homework':'See my results');
  drawSecs();};
 const summary=()=>{const got=pool.reduce((a,q)=>a+(run[q.id]?.got||0),0),of=pool.reduce((a,q)=>a+N(q),0),pc=of?Math.round(got/of*100):0;
  const missed=pool.filter(q=>!run[q.id]);
  if(HW){box.innerHTML=`<div class="qcard" style="display:block"><h2>Ready to hand in?</h2><p style="font-size:18px">You have ${got} / ${of} marks so far.${missed.length?` ${missed.length} question${missed.length>1?'s are':' is'} not answered yet and will score 0.`:''}</p><div class="acts">${missed.length?`<button class="btn g" id="gm">Go to unanswered questions</button>`:''}<button class="btn p" id="sub">Hand in homework</button></div></div>`;
   if($('gm'))$('gm').onclick=()=>{i=pool.indexOf(missed[0]);render();};
   $('sub').onclick=()=>{$('sub').disabled=true;o.onDone&&o.onDone({got,of,run});};prog();return;}
  const rows=SEC.map(([k,n])=>{const qs=pool.filter(q=>q.s===k);if(!qs.length)return'';const g=qs.reduce((a,q)=>a+(run[q.id]?.got||0),0),oo=qs.reduce((a,q)=>a+N(q),0);return`<div class="brow"><span>${n}</span><div class="t"><i style="width:${oo?g/oo*100:0}%"></i></div><b>${g}/${oo}</b></div>`}).join('');
  const mis=pool.filter(q=>!run[q.id]||run[q.id].got<run[q.id].of).length;
  box.innerHTML=`<div class="qcard" style="display:block"><div class="big">${got}<span style="font-size:.45em;color:var(--soft)"> / ${of} marks</span></div><p style="font-size:18px;margin:8px 0 18px">${pc}% ${mode==='e'?'in exam mode':'on first tries'}. ${pc>=80?'Excellent: you are exam-ready on this.':pc>=50?'Good progress. Retry the ones you missed.':'Keep going: practise the sections below again.'}</p>${rows}<div class="acts" style="margin-top:18px">${mis?`<button class="btn p" id="rm">Retry the ${mis} I missed</button>`:''}<button class="btn g" id="ra">Start again</button></div></div>`;
  if(pc>=80){play('lvl');confetti();}
  if($('rm'))$('rm').onclick=()=>{onlyMissed=true;start();};$('ra').onclick=()=>{onlyMissed=false;start();};prog();};
 start();
};
return{mount,N,play,setSound,isSoundOn:()=>soundOn,toast,confetti,esc,CW};
})();
