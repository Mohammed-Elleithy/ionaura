/* Ionaura app: logins, student home, practice, homework, teacher dashboard. */
(()=>{
const B=window.Backend,E=window.Engine,esc=E.esc,$=id=>document.getElementById(id);
const CHS=window.CHAPTERS||[],CHM=Object.fromEntries(CHS.map(c=>[c.id,c]));
const QM={};CHS.forEach(c=>c.questions.forEach(q=>QM[c.id+'/'+q.id]=q));
const RULE={short:20,long:10,drillCap:10};
const LV=[[0,'NPC'],[100,'Aura Rookie'],[300,'Aura Farmer'],[700,'Main Character'],[1300,'Aura Legend'],[2200,'Beast Mode'],[3500,'Infinite Aura']];
const app=$('app');
let me=null,cls=null,att=[],hw=[],subs=[],engineOpen=false;

/* ---------- helpers ---------- */
const monday=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d;};
const isLong=q=>q&&(q.ty==='self'||q.ty==='draw')&&E.N(q)>=2;
const isDrill=q=>q&&(q.ty==='drill'||q.sample);
const weekly=(list)=>{const since=monday(),seen={},dr={};let s=0,l=0;
 list.forEach(a=>{if(new Date(a.created_at)<since||!a.first_try||a.got*2<a.out_of)return;const q=QM[a.chapter+'/'+a.question_id];if(!q)return;
  if(isDrill(q)){dr[q.id]=(dr[q.id]||0)+1;if(dr[q.id]<=RULE.drillCap)s++;return;}
  if(seen[a.question_id])return;seen[a.question_id]=1;if(isLong(q))l++;else s++;});
 return{short:s,long:l,hp:Math.min(Math.floor(s/RULE.short),Math.floor(l/RULE.long))};};
const xpOf=list=>list.reduce((t,a)=>t+(a.first_try?a.got*5+(a.got===a.out_of?5:0):0),0);
const streakOf=list=>{let n=0;for(let k=list.length-1;k>=0;k--){if(list[k].got===list[k].out_of)n++;else break;}return n;};
const level=xp=>{let k=0;LV.forEach((l,n)=>{if(xp>=l[0])k=n;});return k;};
const when=d=>{if(!d)return'never';const t=new Date(d),diff=(Date.now()-t)/864e5;return diff<1?'today':diff<2?'yesterday':Math.floor(diff)+' days ago';};
const dueText=d=>{if(!d)return'No due date';const t=new Date(d),h=(t-Date.now())/36e5;const s=t.toLocaleString([], {weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});return h<0?`Was due ${s}`:h<24?`Due today, ${t.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}`:`Due ${s}`;};
const plain=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const busy=(el,t='Loading…')=>{el.innerHTML=`<div class="loading">${t}</div>`;};
const errBox=e=>`<p class="err" role="alert">${esc(e.message||e)}</p>`;

/* ---------- outbox: answers are never lost if the connection drops ---------- */
const OB='triad-outbox';
const outbox=()=>{try{return JSON.parse(localStorage.getItem(OB)||'[]')}catch(e){return[]}};
const setOutbox=a=>{try{localStorage.setItem(OB,JSON.stringify(a))}catch(e){}};
const flush=async()=>{const a=outbox();if(!a.length)return;const left=[];for(const r of a){try{await B.addAttempt(r)}catch(e){left.push(r)}}setOutbox(left);};
const saveAttempt=async r=>{try{await B.addAttempt(r)}catch(e){setOutbox([...outbox(),r]);E.toast('Saved offline. It will upload when you are back online.');}};

/* ---------- top bar ---------- */
const bellIcon=on=>`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6z" fill="${on?'#ffd23f':'none'}" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 19a2 2 0 0 0 4 0" fill="none" stroke="#fff" stroke-width="1.8"/>${on?'':'<path d="M4 4l16 16" stroke="#ff8a8a" stroke-width="2.2" stroke-linecap="round"/>'}</svg>`;
const topbar=()=>{const n=$('nav');if(!me){n.innerHTML='';return;}
 n.innerHTML=`<a href="#home" class="nl">${me.role==='teacher'?'Classes':'Home'}</a><button id="sndb" class="nb bell" aria-pressed="${E.isSoundOn()}" aria-label="${E.isSoundOn()?'Mute sounds':'Turn sounds on'}" title="${E.isSoundOn()?'Mute sounds':'Turn sounds on'}">${bellIcon(E.isSoundOn())}</button><button id="out" class="nb">Log out</button>`;
 $('sndb').onclick=()=>{E.setSound(!E.isSoundOn());topbar();E.play('tap');};
 $('out').onclick=async()=>{await B.signOut();me=null;location.hash='';boot();};};

/* ---------- auth ---------- */
const authView=(msg)=>{topbar();
 app.innerHTML=`<section class="auth"><div class="ac"><h1>Get charged. Farm aura. Ace exams.</h1><p class="lede">Interactive exam practice, homework and house points, starting with IGCSE Co-ordinated Sciences.</p>
 ${B.live?'':`<div class="demo"><b>Demo mode.</b> The site is not connected to a database yet, so everything is saved in this browser only. Try it as:<div class="acts"><button class="btn p" id="dS">A student</button><button class="btn g" id="dT">The teacher</button></div></div>`}
 <div class="tabs" role="tablist"><button role="tab" id="tL" aria-selected="true">Log in</button><button role="tab" id="tR" aria-selected="false">Create account</button></div>
 <form id="af" novalidate>
  <label id="nmW" hidden>Full name<input id="nm" autocomplete="name" maxlength="80"></label>
  <label>Email<input id="em" type="email" autocomplete="email" required></label>
  <label>Password<input id="pw" type="password" autocomplete="current-password" minlength="8" required></label>
  <label id="ccW" hidden>Class code (from your teacher)<input id="cc" autocomplete="off" maxlength="12" style="text-transform:uppercase"></label>
  <button class="btn p" id="go" type="submit">Log in</button>
  <button class="lnk" id="fg" type="button">Forgot password?</button>
  <div id="am" role="status">${msg?`<p class="okmsg">${esc(msg)}</p>`:''}</div>
 </form><p class="note">By creating an account you agree to the <a href="privacy.html" target="_blank" rel="noopener">privacy notice</a>.</p></div>
 <div class="aart" aria-hidden="true">${heroArt()}</div></section>`;
 let reg=false;const setTab=r=>{reg=r;$('tL').setAttribute('aria-selected',!r);$('tR').setAttribute('aria-selected',r);$('nmW').hidden=!r;$('ccW').hidden=!r;$('go').textContent=r?'Create account':'Log in';$('pw').autocomplete=r?'new-password':'current-password';$('fg').hidden=r;};
 $('tL').onclick=()=>setTab(false);$('tR').onclick=()=>setTab(true);
 if($('dS')){$('dS').onclick=()=>B.demoLogin('student');$('dT').onclick=()=>B.demoLogin('teacher');}
 $('fg').onclick=async()=>{const e=$('em').value.trim();if(!e)return $('am').innerHTML=errBox('Type your email above first.');try{await B.reset(e);$('am').innerHTML='<p class="okmsg">Check your email for a link to set a new password.</p>';}catch(x){$('am').innerHTML=errBox(x);}};
 $('af').onsubmit=async e=>{e.preventDefault();const em=$('em').value.trim(),pw=$('pw').value;
  if(!em||pw.length<8)return $('am').innerHTML=errBox('Enter your email and a password of at least 8 characters.');
  $('go').disabled=true;
  try{if(reg){const nm=$('nm').value.trim();if(!nm)throw new Error('Please enter your full name so your teacher knows who you are.');
    try{localStorage.setItem('triad-pending-code',$('cc').value.trim())}catch(x){}
    const r=await B.signUp(em,pw,nm);if(r.needsConfirm){$('am').innerHTML='<p class="okmsg">Nearly done: open the email we sent you and click the link, then log in here.</p>';}}
   else await B.signIn(em,pw);}
  catch(x){$('am').innerHTML=errBox(x);}finally{$('go').disabled=false;}};};
const resetView=()=>{app.innerHTML=`<section class="auth"><div class="ac"><h1>Set a new password</h1><form id="rf"><label>New password<input id="np" type="password" minlength="8" autocomplete="new-password" required></label><button class="btn p">Save password</button><div id="rm" role="status"></div></form></div></section>`;
 $('rf').onsubmit=async e=>{e.preventDefault();try{await B.newPassword($('np').value);history.replaceState(null,'',location.pathname);boot();}catch(x){$('rm').innerHTML=errBox(x);}};};

const heroArt=()=>`<svg viewBox="0 0 420 300"><g class="f1"><path d="M60 140C90 90 170 94 186 138S170 216 118 218 30 190 60 140z" fill="#ffd9de"/><circle cx="118" cy="156" r="24" fill="#b18ad8"/></g><g class="f2"><rect x="216" y="50" width="150" height="120" rx="22" fill="#cfeec0" stroke="#3f8f2f" stroke-width="8"/><rect x="250" y="76" width="86" height="66" rx="26" fill="#bfe3f5"/><ellipse cx="236" cy="80" rx="10" ry="6" fill="#3fae4a"/><ellipse cx="350" cy="150" rx="10" ry="6" fill="#3fae4a"/><circle cx="350" cy="74" r="11" fill="#b18ad8"/></g><g class="f3"><rect x="250" y="210" width="110" height="46" rx="23" fill="#fff0c2" stroke="#c18b2c" stroke-width="5"/><path d="M272 232c10-12 22 8 34-2s14 10 22 2" fill="none" stroke="#3a6fd8" stroke-width="3"/></g><g class="f1"><circle cx="90" cy="60" r="20" fill="#3d7bff" opacity=".85"/><circle cx="120" cy="40" r="12" fill="#ff6b3d" opacity=".85"/></g></svg>`;

/* ---------- leaderboard ---------- */
const lbHtml=(rows,title)=>{if(!rows.length)return'';const top=rows.slice(0,10),meI=rows.findIndex(r=>r.is_me);
 const row=(r,k)=>`<li class="${r.is_me?'me':''}"><span class="rk rk${k<3?k+1:''}">${k+1}</span><b>${esc(r.display_name||'Student')}${r.is_me?' (you)':''}</b><span class="au">${r.aura} aura</span></li>`;
 return`<div class="lb"><div class="lbh"><h2>${title}</h2><span class="note">Resets every Monday · only your class can see this</span></div><ol>${top.map(row).join('')}${meI>=10?`<li class="gap">…</li>${row(rows[meI],meI)}`:''}</ol></div>`;};

/* ---------- student ---------- */
const statsStrip=()=>{const xp=xpOf(att),L=level(xp),a=LV[L][0],b=LV[L+1]?LV[L+1][0]:a+1000,w=weekly(att);
 return`<div class="strip"><div class="sx"><span class="stat"><b>${LV[L][1]}</b>rank</span><span class="stat"><b>${xp}</b>aura</span><span class="stat"><svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M8 0c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-5 1-8z" fill="#ff8a3d"/></svg><b>${streakOf(att)}</b>streak</span></div><div class="lv"><i style="width:${Math.min(100,(xp-a)/(b-a)*100)}%"></i></div>
 <div class="wk"><b>House points this week</b><div class="wr"><span>Short answers</span><div class="wbar"><i style="width:${Math.min(100,(w.short%RULE.short||(w.short&&w.hp?RULE.short:0))/RULE.short*100)}%"></i></div><b>${Math.min(w.short-w.hp*RULE.short,RULE.short)}/${RULE.short}</b></div><div class="wr"><span>Long answers</span><div class="wbar"><i style="width:${Math.min(100,(w.long-w.hp*RULE.long)/RULE.long*100)}%"></i></div><b>${Math.min(w.long-w.hp*RULE.long,RULE.long)}/${RULE.long}</b></div><div class="hp">${Array.from({length:Math.max(2,w.hp+1)},(_,k)=>`<span class="${k<w.hp?'on':''}">${k<w.hp?'HP':''}</span>`).join('')}<small>${w.hp} earned</small></div></div></div>`;};
const studentHome=async()=>{engineOpen=false;busy(app);
 let lb=[];try{[att,hw,subs]=await Promise.all([B.myAttempts(),B.myHomework(me.class_id),B.mySubmissions()]);cls=await B.myClass(me.class_id);if(me.class_id)lb=await B.leaderboard().catch(()=>[]);}catch(e){app.innerHTML=errBox(e);return;}
 const sub=Object.fromEntries(subs.map(s=>[s.homework_id,s]));
 const hwHtml=hw.length?hw.map(h=>{const s=sub[h.id],late=!s&&h.due_at&&new Date(h.due_at)<new Date();return`<a class="hwc ${s?'done':late?'late':''}" href="#hw-${esc(h.id)}"><b>${esc(h.title)}</b><span>${esc(CHM[h.chapter]?.code||'')} · ${h.question_ids.length} questions · ${dueText(h.due_at)}</span><em>${s?`Handed in: ${s.score}/${s.total}`:late?'Late: do it now':'To do'}</em></a>`}).join(''):`<p class="note">No homework set yet.</p>`;
 const chHtml=CHS.map(c=>{const done=c.questions.filter(q=>att.some(a=>a.chapter===c.id&&a.question_id===q.id&&a.got===a.out_of)).length;return`<a class="chc" href="#ch-${c.id}"><span class="cc">${esc(c.code)}</span><b>${esc(c.title)}</b><span>${c.questions.length} questions</span><div class="wbar"><i style="width:${done/c.questions.length*100}%"></i></div><small>${done} solved with full marks</small></a>`}).join('')+`<div class="chc soon"><span class="cc">Next</span><b>More chapters coming</b><span>Chemistry and physics too</span></div>`;
 app.innerHTML=`<section class="hero"><div class="hw2"><div><h1>Hi ${esc(me.full_name.split(' ')[0]||'there')}</h1><p>${cls?`Class: <b>${esc(cls.name)}</b>`:'You have not joined a class yet.'}</p></div>${statsStrip()}</div></section>
 <section class="band"><div class="wrap">${me.class_id?'':`<form class="join" id="jf"><label>Class code from your teacher<input id="jc" maxlength="12" required style="text-transform:uppercase"></label><button class="btn p">Join class</button><div id="jm" role="status"></div></form>`}
 ${lbHtml(lb,'Class aura this week')}<h2>Homework</h2><div class="hwl">${hwHtml}</div><h2 style="margin-top:32px">Practise</h2><div class="chg">${chHtml}</div>
 <p class="note" style="margin-top:20px">House points: complete ${RULE.short} short-answer or multiple-choice questions and ${RULE.long} long-answer questions in a week (each with at least half marks on your first try) to earn one.</p></div></section>`;
 if($('jf'))$('jf').onsubmit=async e=>{e.preventDefault();try{const n=await B.joinClass($('jc').value);me=await B.profile();E.toast('Joined '+n);studentHome();}catch(x){$('jm').innerHTML=errBox(x);}};};

const onResultFactory=(chId,mode,hid)=>({q,got,of,answer})=>{
 const before=weekly(att),lv0=level(xpOf(att));
 const rec={chapter:chId,question_id:q.id,got,out_of:of,first_try:true,mode,homework_id:hid||null,answer:(answer&&(q.ty==='self'||q.ty==='draw'||mode==='homework'))?answer:null};
 att.push({...rec,created_at:new Date().toISOString()});saveAttempt(rec);
 const after=weekly(att),lv1=level(xpOf(att)),gain=got*5+(got===of?5:0);
 const strip=$('strip');if(strip)strip.innerHTML=statsStrip();
 return{gain,streak:streakOf(att),levelUp:lv1>lv0?LV[lv1][1]:null,counted:after.short+after.long>before.short+before.long,housePoint:after.hp>before.hp};};
const best=chId=>qid=>{let b=null;att.forEach(a=>{if(a.chapter===chId&&a.question_id===qid&&(!b||a.got/a.out_of>b.got/b.of))b={got:a.got,of:a.out_of};});return b;};

const practiceView=async chId=>{const ch=CHM[chId];if(!ch){location.hash='#home';return;}
 if(!att.length){try{att=await B.myAttempts()}catch(e){}}
 engineOpen=true;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>${esc(ch.code)} ${esc(ch.title)}</h1></div><div id="strip">${statsStrip()}</div></div></section><main class="eng" id="eng"></main>`;
 const images=await B.images(chId).catch(()=>({}));const T=me.role==='teacher';
 E.mount($('eng'),{ch,pool:ch.questions,mode:'practice',best:best(chId),images,onResult:T?null:onResultFactory(chId,'practice'),showPrompts:T,
  onUpload:T?(q,blob)=>B.uploadImage(chId,q.id,blob):null,onDeleteImage:T?(q)=>B.deleteImage(chId,q.id):null});};

const homeworkView=async hid=>{busy(app);
 let h,mine,s;try{const list=me.role==='teacher'?[]:await B.myHomework(me.class_id);h=list.find(x=>x.id===hid);if(!h)throw new Error('Homework not found.');[mine,s]=await Promise.all([B.hwAttemptsMine(hid),B.mySubmissions()]);if(!att.length)att=await B.myAttempts();}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}<a class="btn g" href="#home">Back</a></div></section>`;return;}
 const ch=CHM[h.chapter],pool=h.question_ids.map(id=>ch.questions.find(q=>q.id===id)).filter(Boolean);
 const done=s.find(x=>x.homework_id===hid);
 if(done){const run=Object.fromEntries(mine.map(a=>[a.question_id,a]));
  app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>${esc(h.title)}</h1><p>Handed in ${when(done.submitted_at)}</p></div><div class="bigscore">${done.score}<span>/${done.total}</span></div></div></section>
  <section class="band"><div class="wrap"><table class="rt"><thead><tr><th>Question</th><th>Mark</th></tr></thead><tbody>${pool.map(q=>`<tr><td>${esc(plain(q.p)).slice(0,120)}</td><td>${run[q.id]?`${run[q.id].got}/${run[q.id].out_of}`:'0'}</td></tr>`).join('')}</tbody></table><p class="note">Your teacher may adjust marks for written answers.</p></div></section>`;return;}
 const run={};mine.forEach(a=>run[a.question_id]={got:a.got,of:a.out_of,fb:`<div class="f-info">Already answered: ${a.got}/${a.out_of} marks.</div>`});
 engineOpen=true;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>${esc(h.title)}</h1><p>${dueText(h.due_at)} · ${pool.length} questions</p></div><div id="strip">${statsStrip()}</div></div></section><main class="eng" id="eng"></main>`;
 const images=await B.images(h.chapter).catch(()=>({}));
 E.mount($('eng'),{ch,pool,mode:'homework',images,run,best:best(h.chapter),onResult:onResultFactory(h.chapter,'homework',hid),
  onDone:async({got,of})=>{try{await flush();await B.submit(hid,got,of);E.confetti();E.play('lvl');E.toast('Homework handed in: '+got+'/'+of);location.hash='#home';}catch(e){E.toast(e.message);}}});};

/* ---------- teacher ---------- */
let tState={cid:null,tab:'students'};
const teacherHome=async()=>{engineOpen=false;busy(app);let cs;try{cs=await B.classes();}catch(e){app.innerHTML=errBox(e);return;}
 if(!tState.cid&&cs.length)tState.cid=cs[0].id;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><h1>Teacher dashboard</h1><p>Hello ${esc(me.full_name||'teacher')}</p></div><form class="join" id="ncf"><label>New class name<input id="cn" maxlength="60" placeholder="e.g. Year 10 Science" required></label><button class="btn p">Create class</button></form></div></section>
 <section class="band"><div class="wrap">${cs.length?`<div class="secs" id="ctabs">${cs.map(c=>`<button data-c="${esc(c.id)}" aria-pressed="${c.id===tState.cid}">${esc(c.name)}</button>`).join('')}</div><div id="cbody"></div>`:'<p class="lede">Create your first class above. You will get a code to give your students.</p>'}
 <details class="prev"><summary>Preview the student practice pages</summary><div class="chg" style="margin-top:12px">${CHS.map(c=>`<a class="chc" href="#ch-${c.id}"><span class="cc">${esc(c.code)}</span><b>${esc(c.title)}</b><span>${c.questions.length} questions · shows image prompts for you</span></a>`).join('')}</div></details></div></section>`;
 $('ncf').onsubmit=async e=>{e.preventDefault();try{const c=await B.createClass($('cn').value.trim());tState.cid=c.id;teacherHome();}catch(x){E.toast(x.message);}};
 if(cs.length){$('ctabs').onclick=e=>{const b=e.target.closest('[data-c]');if(b){tState.cid=b.dataset.c;teacherHome();}};classView(cs.find(c=>c.id===tState.cid));}};

const classView=async c=>{const el=$('cbody');busy(el);
 let st,tot,wk,hws;try{st=await B.students(c.id);const ids=st.map(s=>s.id);[tot,wk,hws]=await Promise.all([B.totals(ids),B.attemptsSince(ids,monday()),B.classHomework(c.id)]);}catch(e){el.innerHTML=errBox(e);return;}
 const T=Object.fromEntries(tot.map(t=>[t.user_id,t]));
 const tabs=[['students','Students'],['progress','Class progress'],['homework','Homework'],['written','Written answers']];
 el.innerHTML=`<div class="codebox">Students join with code <b class="code">${esc(c.join_code)}</b> <button class="btn g sm" id="cpy">Copy code</button></div>
 <div class="tabs" role="tablist">${tabs.map(([k,n])=>`<button role="tab" data-t="${k}" aria-selected="${tState.tab===k}">${n}</button>`).join('')}</div><div id="tb"></div>`;
 $('cpy').onclick=async()=>{try{await navigator.clipboard.writeText(c.join_code);E.toast('Code copied');}catch(e){E.toast('Code: '+c.join_code);}};
 el.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tState.tab=b.dataset.t;classView(c);}};
 const tb=$('tb');
 if(tState.tab==='students'){const lbt=await B.leaderboard(c.id).catch(()=>[]);
  const rows=st.map(s=>{const w=weekly(wk.filter(a=>a.user_id===s.id)),t=T[s.id]||{};return{id:s.id,name:s.full_name||'(no name)',short:w.short,long:w.long,hp:w.hp,xp:t.xp||0,ans:t.answered||0,last:t.last_active};});
  tb.innerHTML=st.length?`${lbHtml(lbt,'Class aura leaderboard (what students see)')}<div class="acts"><button class="btn g sm" id="csv">Copy as spreadsheet</button></div><div class="tw"><table class="rt stack"><thead><tr><th>Student</th><th>Short this week</th><th>Long this week</th><th>House points this week</th><th>Total aura</th><th>Questions answered</th><th>Last active</th></tr></thead><tbody>${rows.map(r=>`<tr class="clk" data-st="${esc(r.id)}" tabindex="0" title="Open report"><td><b>${esc(r.name)}</b> <span class="note">Report ›</span></td><td>${r.short}/${RULE.short}</td><td>${r.long}/${RULE.long}</td><td>${r.hp?`<span class="hpb">${r.hp}</span>`:'0'}</td><td>${r.xp}</td><td>${r.ans}</td><td>${when(r.last)}</td></tr>`).join('')}</tbody></table></div>`:`<p class="lede">No students yet. Give them the code above: they enter it when they create their account, or on their home page.</p>`;
  tb.querySelectorAll('[data-st]').forEach(r=>{const go=()=>{location.hash='#st-'+r.dataset.st;};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter')go();};});
  if($('csv'))$('csv').onclick=()=>copyTSV([['Student','Short this week','Long this week','House points this week','Total aura','Questions answered','Last active'],...rows.map(r=>[r.name,r.short,r.long,r.hp,r.xp,r.ans,r.last?new Date(r.last).toLocaleString():''])]);}
 if(tState.tab==='homework'){
  const subsAll=await Promise.all(hws.map(h=>B.submissionsFor(h.id)));
  tb.innerHTML=`<div class="acts"><button class="btn p" id="nh">Set new homework</button></div><div id="hf"></div><div class="hwl">${hws.map((h,k)=>{const ss=subsAll[k],avg=ss.length?Math.round(ss.reduce((a,s)=>a+s.score/s.total,0)/ss.length*100):null;return`<a class="hwc" href="#hwr-${esc(h.id)}"><b>${esc(h.title)}</b><span>${esc(CHM[h.chapter]?.code||h.chapter)} · ${h.question_ids.length} questions · ${dueText(h.due_at)}</span><em>${ss.length}/${st.length} handed in${avg!==null?` · average ${avg}%`:''}</em></a>`}).join('')||'<p class="note">No homework set yet.</p>'}</div>`;
  $('nh').onclick=()=>hwForm(c,$('hf'));}
 if(tState.tab==='progress'){busy(tb,'Working out class progress…');let ca;try{ca=await B.classAttempts(st.map(s=>s.id));}catch(e){tb.innerHTML=errBox(e);return;}tb.innerHTML=classProgress(ca,st);}
 if(tState.tab==='written'){
  const since=new Date(Date.now()-14*864e5);let ws;try{ws=await B.writtenToReview(st.map(s=>s.id),since);}catch(e){tb.innerHTML=errBox(e);return;}
  const nm=Object.fromEntries(st.map(s=>[s.id,s.full_name]));
  tb.innerHTML=ws.length?`<p class="note">Written answers from the last 14 days. Students mark these themselves against the mark scheme; change any mark you disagree with.</p>${ws.map(a=>answerCard(a,nm[a.user_id])).join('')}`:'<p class="note">No written answers in the last 14 days.</p>';
  bindMarks(tb);}};

const answerCard=(a,name)=>{const q=QM[a.chapter+'/'+a.question_id];const ans=a.answer||{};
 return`<div class="ansc"><div class="ah"><b>${esc(name||'Student')}</b><span class="note">${when(a.created_at)} · ${esc(CHM[a.chapter]?.code||'')}</span></div><p class="aq">${esc(q?plain(q.p):a.question_id)}</p>${ans.text?`<blockquote>${esc(ans.text)}</blockquote>`:''}${ans.img&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(ans.img)?`<img class="draw" src="${ans.img}" alt="Student drawing">`:''}
 ${q&&q.scheme&&ans.ticks?`<ul class="ticks">${q.scheme.map((p,k)=>`<li class="${ans.ticks[k]?'y':'n'}">${esc(p[0])}</li>`).join('')}</ul>`:''}
 <div class="mk">Student's mark: <b>${a.got}/${a.out_of}</b> <label>Your mark <input type="number" min="0" max="${a.out_of}" value="${a.teacher_got??''}" data-a="${a.id}" style="width:5em"></label><button class="btn g sm" data-save="${a.id}">Save</button>${a.teacher_got!=null?'<span class="okmsg">Teacher mark saved</span>':''}</div></div>`;};
const bindMarks=el=>el.addEventListener('click',async e=>{const b=e.target.closest('[data-save]');if(!b)return;const inp=el.querySelector(`[data-a="${b.dataset.save}"]`);const v=parseInt(inp.value,10);if(isNaN(v))return E.toast('Enter a mark first');try{await B.setMark(+b.dataset.save,v);E.toast('Mark saved');b.insertAdjacentHTML('afterend','<span class="okmsg">Saved</span>');b.remove();}catch(x){E.toast(x.message);}});
const copyTSV=async rows=>{const t=rows.map(r=>r.map(v=>String(v).replace(/\t|\n/g,' ')).join('\t')).join('\n');try{await navigator.clipboard.writeText(t);E.toast('Copied. Paste into Excel or Google Sheets.');}catch(e){E.toast('Copy failed: select the table and copy it instead.');}};

const hwForm=(c,el)=>{const ch=CHS[0];
 const d=new Date(Date.now()+7*864e5);d.setHours(20,0,0,0);const local=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
 el.innerHTML=`<form class="hwf" id="hwf"><h3>New homework</h3><label>Title<input id="ht" maxlength="100" required value="${esc(ch.code)} practice"></label><label>Chapter<select id="hc">${CHS.map(x=>`<option value="${x.id}">${esc(x.code+' '+x.title)}</option>`).join('')}</select></label><label>Due<input id="hd" type="datetime-local" value="${local}"></label>
 <div class="acts"><button type="button" class="btn g sm" data-r="10">Pick 10 at random</button><button type="button" class="btn g sm" data-r="20">Pick 20 at random</button><button type="button" class="btn g sm" data-r="0">Clear</button></div>
 <div id="qp"></div><p id="hs" class="mlabel"></p><div class="acts"><button class="btn p">Set homework</button><button type="button" class="btn g" id="hx">Cancel</button></div><div id="hm"></div></form>`;
 const pick=()=>{const cc=CHM[$('hc').value];$('qp').innerHTML=cc.sections.map(([k,n])=>{const qs=cc.questions.filter(q=>q.s===k&&q.ty!=='drill');if(!qs.length)return'';return`<fieldset><legend><label><input type="checkbox" data-sec="${k}"> ${esc(n)}</label></legend>${qs.map(q=>`<label class="qpick"><input type="checkbox" value="${q.id}" data-s="${k}"><span>${esc(plain(q.p)).slice(0,110)} <small>[${E.N(q)}] ${isLong(q)?'long':'short'}</small></span></label>`).join('')}</fieldset>`}).join('');sum();};
 const sum=()=>{const cc=CHM[$('hc').value],sel=[...el.querySelectorAll('.qpick input:checked')].map(i=>cc.questions.find(q=>q.id===i.value));$('hs').textContent=`${sel.length} questions selected · ${sel.reduce((a,q)=>a+E.N(q),0)} marks`;};
 pick();$('hc').onchange=pick;$('hx').onclick=()=>el.innerHTML='';
 el.addEventListener('change',e=>{if(e.target.dataset.sec)el.querySelectorAll(`[data-s="${e.target.dataset.sec}"]`).forEach(i=>i.checked=e.target.checked);sum();});
 el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const n=+b.dataset.r,all=[...el.querySelectorAll('.qpick input')];all.forEach(i=>i.checked=false);all.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).slice(0,n).forEach(([,i])=>i.checked=true);sum();});
 $('hwf').onsubmit=async e=>{e.preventDefault();const ids=[...el.querySelectorAll('.qpick input:checked')].map(i=>i.value);if(!ids.length)return $('hm').innerHTML=errBox('Choose at least one question.');
  const ordered=CHM[$('hc').value].questions.map(q=>q.id).filter(id=>ids.includes(id));
  try{await B.createHomework({class_id:c.id,title:$('ht').value.trim(),chapter:$('hc').value,question_ids:ordered,due_at:$('hd').value?new Date($('hd').value).toISOString():null});E.toast('Homework set');classView(c);}catch(x){$('hm').innerHTML=errBox(x);}};};

const hwResults=async hid=>{busy(app);let cs,h,c,st,ss,as;
 try{cs=await B.classes();for(const x of cs){const l=await B.classHomework(x.id);h=l.find(y=>y.id===hid);if(h){c=x;break;}}if(!h)throw new Error('Homework not found.');[st,ss,as]=await Promise.all([B.students(c.id),B.submissionsFor(hid),B.hwAttempts(hid)]);}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}</div></section>`;return;}
 const ch=CHM[h.chapter],qs=h.question_ids.map(id=>ch.questions.find(q=>q.id===id)).filter(Boolean),S=Object.fromEntries(ss.map(s=>[s.user_id,s]));
 const total=qs.reduce((a,q)=>a+E.N(q),0);
 const score=u=>as.filter(a=>a.user_id===u).reduce((t,a)=>t+(a.teacher_got??a.got),0);
 const rows=st.map(s=>{const sub=S[s.id],late=sub&&h.due_at&&new Date(sub.submitted_at)>new Date(h.due_at);return{s,sub,late,sc:score(s.id)};});
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Dashboard</a><h1>${esc(h.title)}</h1><p>${esc(c.name)} · ${dueText(h.due_at)} · ${qs.length} questions, ${total} marks</p></div><div class="bigscore">${ss.length}<span>/${st.length} handed in</span></div></div></section>
 <section class="band"><div class="wrap"><div class="acts"><button class="btn g sm" id="csv">Copy as spreadsheet</button><button class="btn g sm" id="del">Delete homework</button></div>
 <div class="tw"><table class="rt stack"><thead><tr><th>Student</th><th>Status</th><th>Score</th><th>%</th><th>Handed in</th></tr></thead><tbody>${rows.map(r=>`<tr class="clk" data-u="${esc(r.s.id)}" tabindex="0"><td><b>${esc(r.s.full_name||'(no name)')}</b></td><td>${r.sub?(r.late?'<span class="tag late">Late</span>':'<span class="tag ok">Done</span>'):as.some(a=>a.user_id===r.s.id)?'<span class="tag">Started</span>':'<span class="tag no">Not started</span>'}</td><td>${r.sub||as.some(a=>a.user_id===r.s.id)?`${r.sc}/${total}`:''}</td><td>${r.sub?Math.round(r.sc/total*100)+'%':''}</td><td>${r.sub?when(r.sub.submitted_at):''}</td></tr>`).join('')}</tbody></table></div>
 <h3 style="margin-top:28px">Question by question</h3><div class="qbars">${qs.map(q=>{const a=as.filter(x=>x.question_id===q.id),of=E.N(q),avg=a.length?a.reduce((t,x)=>t+(x.teacher_got??x.got),0)/(a.length*of):0;return`<div class="brow"><span>${esc(plain(q.p)).slice(0,70)}</span><div class="t"><i style="width:${avg*100}%"></i></div><b>${a.length?Math.round(avg*100)+'%':'–'}</b></div>`}).join('')}</div>
 <div id="det"></div></div></section>`;
 $('csv').onclick=()=>copyTSV([['Student','Status','Score','Out of','Percent','Handed in'],...rows.map(r=>[r.s.full_name,r.sub?(r.late?'Late':'Done'):'Not handed in',r.sc,total,r.sub?Math.round(r.sc/total*100):'',r.sub?new Date(r.sub.submitted_at).toLocaleString():''])]);
 $('del').onclick=async()=>{if($('del').dataset.sure){await B.deleteHomework(hid);location.hash='#home';}else{$('del').dataset.sure=1;$('del').textContent='Click again to delete for everyone';}};
 const show=u=>{const s=st.find(x=>x.id===u),mine=as.filter(a=>a.user_id===u);$('det').innerHTML=`<h3 style="margin-top:28px">${esc(s.full_name)}'s answers</h3>${qs.map(q=>{const a=mine.find(x=>x.question_id===q.id);if(!a)return`<div class="ansc"><p class="aq">${esc(plain(q.p))}</p><p class="note">Not answered</p></div>`;
  if(a.answer&&(a.answer.text||a.answer.img))return answerCard({...a,chapter:h.chapter},s.full_name);
  return`<div class="ansc"><p class="aq">${esc(plain(q.p))}</p><p>Answer: ${esc(JSON.stringify(a.answer??'')).slice(0,200)}</p><div class="mk">Mark: <b>${a.got}/${a.out_of}</b></div></div>`}).join('')}`;bindMarks($('det'));$('det').scrollIntoView({behavior:'smooth'});};
 app.querySelectorAll('.clk').forEach(r=>{r.onclick=()=>show(r.dataset.u);r.onkeydown=e=>{if(e.key==='Enter')show(r.dataset.u);};});};

/* ---------- tracking: mastery, activity, reports ---------- */
const mark=a=>(a.teacher_got??a.got)/a.out_of;
const pctCls=p=>p==null?'':p<0.5?'lo':p<0.75?'mid':'hi';
const pctTxt=p=>p==null?'–':Math.round(p*100)+'%';
const sectionStats=list=>{const m={};list.filter(a=>a.first_try).forEach(a=>{const q=QM[a.chapter+'/'+a.question_id];if(!q)return;const k=a.chapter+'|'+q.s;(m[k]=m[k]||{n:0,s:0,users:new Set()});m[k].n++;m[k].s+=mark(a);if(a.user_id)m[k].users.add(a.user_id);});return m;};
const masteryHtml=(list,showUsers,total)=>{const m=sectionStats(list);const chs=CHS.filter(c=>c.sections.some(([k])=>m[c.id+'|'+k]));if(!chs.length)return'<p class="note">No answers yet.</p>';
 return chs.map(c=>`<div class="mch"><h4>${esc(c.code)} ${esc(c.title)}</h4>${c.sections.map(([k,n])=>{const v=m[c.id+'|'+k];const p=v?v.s/v.n:null;return`<div class="mrow"><span>${esc(n)}</span><div class="mbar"><i class="${pctCls(p)}" style="width:${p==null?0:Math.max(4,p*100)}%"></i></div><b class="${pctCls(p)}">${pctTxt(p)}</b>${showUsers?`<small>${v?v.users.size:0}/${total} students</small>`:`<small>${v?v.n:0} answered</small>`}</div>`}).join('')}</div>`).join('');};
const missedHtml=(list,limit)=>{const m={};list.filter(a=>a.first_try).forEach(a=>{const k=a.chapter+'/'+a.question_id;(m[k]=m[k]||{n:0,s:0});m[k].n++;m[k].s+=mark(a);});const rows=Object.entries(m).filter(([,v])=>v.n>=1).map(([k,v])=>({k,p:v.s/v.n,n:v.n})).sort((x,y)=>x.p-y.p).slice(0,limit);
 if(!rows.length)return'<p class="note">Nothing yet.</p>';return`<ol class="missed">${rows.map(r=>{const q=QM[r.k];return`<li><span class="pc ${pctCls(r.p)}">${pctTxt(r.p)}</span><span>${esc(q?plain(q.p).slice(0,140):r.k)} <small class="note">${esc(r.k.split('/')[0].toUpperCase())} · ${r.n} attempt${r.n>1?'s':''}</small></span></li>`}).join('')}</ol>`;};
const activityHtml=(list,days=28)=>{const d0=new Date();d0.setHours(0,0,0,0);const counts=Array(days).fill(0);list.forEach(a=>{const t=new Date(a.created_at);t.setHours(0,0,0,0);const i=days-1-Math.round((d0-t)/864e5);if(i>=0&&i<days)counts[i]++;});const mx=Math.max(1,...counts);
 return`<div class="act" role="img" aria-label="Questions answered per day over the last ${days} days">${counts.map((c,i)=>{const dt=new Date(d0-((days-1-i)*864e5));return`<div class="ab" title="${dt.toLocaleDateString([], {day:'numeric',month:'short'})}: ${c}"><i style="height:${c/mx*100}%"></i></div>`}).join('')}</div><div class="actx"><span>${days} days ago</span><span>Today</span></div>`;};
const classProgress=(ca,st)=>{const wk=ca.filter(a=>new Date(a.created_at)>=monday());const active=new Set(wk.map(a=>a.user_id)).size;const avg=ca.filter(a=>a.first_try).length?ca.filter(a=>a.first_try).reduce((s,a)=>s+mark(a),0)/ca.filter(a=>a.first_try).length:null;
 return`<div class="kpis"><div><b>${active}/${st.length}</b><span>students active this week</span></div><div><b>${wk.length}</b><span>questions answered this week</span></div><div><b class="${pctCls(avg)}">${pctTxt(avg)}</b><span>average first-try score</span></div><div><b>${ca.length}</b><span>answers all time</span></div></div>
 <h3>Activity (whole class)</h3>${activityHtml(ca)}
 <h3>Mastery by topic</h3><p class="note">Average first-try score for each topic. Red topics are the ones to reteach.</p>${masteryHtml(ca,true,st.length)}
 <h3>Most-missed questions</h3>${missedHtml(ca,10)}`;};
const studentReport=async uid=>{busy(app);let cs,stu,c,list,subsS,hws=[];
 try{cs=await B.classes();for(const x of cs){const l=await B.students(x.id);const f=l.find(s=>s.id===uid);if(f){stu=f;c=x;break;}}if(!stu)throw new Error('Student not found in your classes.');[list,subsS,hws]=await Promise.all([B.studentAttempts(uid),B.studentSubmissions(uid),B.classHomework(c.id)]);}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}</div></section>`;return;}
 const xp=xpOf(list),L=level(xp),w=weekly(list),ft=list.filter(a=>a.first_try),avg=ft.length?ft.reduce((s,a)=>s+mark(a),0)/ft.length:null,last=list.length?list[list.length-1].created_at:null;
 const byMode=m=>list.filter(a=>a.mode===m).length;const S=Object.fromEntries(subsS.map(s=>[s.homework_id,s]));
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← ${esc(c.name)}</a><h1>${esc(stu.full_name||'Student')}</h1><p>Last active ${when(last)} · ${esc(LV[L][1])} rank · ${xp} aura</p></div><div class="bigscore">${pctTxt(avg)}<span> average first-try score</span></div></div></section>
 <section class="band"><div class="wrap">
 <div class="kpis"><div><b>${list.length}</b><span>questions answered</span></div><div><b>${w.short}/${RULE.short} · ${w.long}/${RULE.long}</b><span>short · long this week</span></div><div><b>${w.hp}</b><span>house points this week</span></div><div><b>${byMode('practice')} · ${byMode('exam')} · ${byMode('homework')}</b><span>practice · exam · homework</span></div></div>
 <h3>Activity</h3>${activityHtml(list)}
 <h3>Mastery by topic</h3>${masteryHtml(list,false)}
 <h3>Questions to work on</h3>${missedHtml(list,8)}
 <h3>Homework</h3>${hws.length?`<div class="tw"><table class="rt stack"><thead><tr><th>Homework</th><th>Due</th><th>Status</th><th>Score</th></tr></thead><tbody>${hws.map(h=>{const s=S[h.id],late=s&&h.due_at&&new Date(s.submitted_at)>new Date(h.due_at),over=!s&&h.due_at&&new Date(h.due_at)<new Date();return`<tr><td>${esc(h.title)}</td><td>${dueText(h.due_at)}</td><td>${s?(late?'<span class="tag late">Late</span>':'<span class="tag ok">Done</span>'):over?'<span class="tag late">Missing</span>':'<span class="tag no">Not yet</span>'}</td><td>${s?`${s.score}/${s.total}`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="note">No homework set for this class yet.</p>'}
 </div></section>`;};

/* ---------- routing ---------- */
const route=async()=>{if(!me)return;const h=location.hash.slice(1);topbar();
 if(h.startsWith('ch-'))return practiceView(h.slice(3));
 if(h.startsWith('hw-')&&me.role!=='teacher')return homeworkView(h.slice(3));
 if(h.startsWith('hwr-')&&me.role==='teacher')return hwResults(h.slice(4));
 if(h.startsWith('st-')&&me.role==='teacher')return studentReport(h.slice(3));
 return me.role==='teacher'?teacherHome():studentHome();};
addEventListener('hashchange',route);
const boot=async()=>{
 if(new URLSearchParams(location.search).get('reset')){const s=await B.session();if(s)return resetView();}
 const s=await B.session();if(!s){me=null;return authView();}
 try{me=await B.profile();}catch(e){app.innerHTML=errBox(e);return;}
 const pc=(()=>{try{return localStorage.getItem('triad-pending-code')}catch(e){return null}})();
 if(pc&&!me.class_id&&me.role==='student'){try{await B.joinClass(pc);me=await B.profile();}catch(e){}try{localStorage.removeItem('triad-pending-code')}catch(e){}}
 flush();route();};
B.onAuth((ev)=>{if(ev==='PASSWORD_RECOVERY')return resetView();if(ev==='SIGNED_IN'||ev==='SIGNED_OUT'){if(ev==='SIGNED_IN'&&me)return;boot();}});
boot();
})();
