/* Ionaura app: logins, student home, practice, homework, teacher dashboard. */
(()=>{
const B=window.Backend,E=window.Engine,esc=E.esc,$=id=>document.getElementById(id);
const CHS=window.CHAPTERS||[],CHM=Object.fromEntries(CHS.map(c=>[c.id,c]));
const SUBJ=[['Biology','bio','🧬','Cells, nutrition, transport, disease, reproduction, inheritance, ecology'],['Chemistry','chem','⚗️','Atoms, bonding, reactions, acids, metals, organic chemistry'],['Physics','phys','⚡','Motion, energy, waves, electricity, magnetism, space']];
const subjOf=c=>c.subject||'Biology';
const chCard=(c,extra)=>{const done=c.questions.filter(q=>att.some(a=>a.chapter===c.id&&a.question_id===q.id&&a.got===a.out_of)).length;return`<a class="chc ${SUBJ.find(x=>x[0]===subjOf(c))?.[1]||''}" href="#ch-${c.id}"><span class="cc">${esc(c.code)}</span><b>${esc(c.title)}</b><span>${c.questions.length} questions${extra||''}</span><span class="secl">${c.sections.filter(([k])=>k!=='drill').map(([k,n])=>esc(n)).join(' · ')}</span>${me&&me.role!=='teacher'?`<div class="wbar"><i style="width:${done/c.questions.length*100}%"></i></div><small>${done} solved with full marks</small>`:''}</a>`;};
const subjTiles=()=>`<div class="subg">${SUBJ.map(([n,k,ic,d])=>{const cs=CHS.filter(c=>subjOf(c)===n),qn=cs.reduce((a,c)=>a+c.questions.length,0);return cs.length?`<a class="subt ${k}" href="#sub-${n}"><span class="si">${ic}</span><b>${n}</b><span>${cs.length} chapter${cs.length>1?'s':''} · ${qn} questions</span><small>${d}</small></a>`:`<div class="subt ${k} soon"><span class="si">${ic}</span><b>${n}</b><span>Coming soon</span><small>${d}</small></div>`}).join('')}</div>`;
const subjectView=n=>{const S=SUBJ.find(x=>x[0]===n);if(!S){location.hash='#home';return;}const cs=CHS.filter(c=>subjOf(c)===n);
 app.innerHTML=`<section class="hero sm ${S[1]}"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>${S[2]} ${n}</h1><p>${cs.length} chapters · pick one to practise</p></div>${me.role!=='teacher'?`<div id="strip">${statsStrip()}</div>`:''}</div></section><section class="band"><div class="wrap"><div class="chg">${cs.map(c=>chCard(c,me.role==='teacher'?' · shows picture prompts for you':'')).join('')}</div>${adSlot()}</div></section>`;};
const ADS=(window.TRIAD_CONFIG||{}).ads||{};
const adsOn=()=>!!(ADS.client&&/^ca-pub-\d+$/.test(ADS.client)&&ADS.slot&&me&&(me.role==='teacher'?ADS.showToTeachers!==false:ADS.showToStudents!==false));
let adsLoaded=!!document.querySelector('script[src*="adsbygoogle.js"]');
const adSlot=()=>{if(!adsOn())return'';if(!adsLoaded){adsLoaded=true;const sc=document.createElement('script');sc.async=true;sc.crossOrigin='anonymous';sc.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS.client;document.head.appendChild(sc);(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1;}
 setTimeout(()=>{document.querySelectorAll('ins.adsbygoogle:not([data-done])').forEach(i=>{i.dataset.done=1;try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}});},50);
 return`<aside class="adbox" aria-label="Advertisement"><small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="${ADS.client}" data-ad-slot="${String(ADS.slot).replace(/\D/g,'')}" data-ad-format="horizontal" data-full-width-responsive="true"></ins></aside>`;};
window.ionauraAdSlot=adSlot;
const QM={};CHS.forEach(c=>c.questions.forEach(q=>QM[c.id+'/'+q.id]=q));
const RULE={short:20,long:10,drillCap:10};
const LV=[[0,'NPC','🙂'],[250,'Aura Rookie','🌱'],[1000,'Aura Farmer','🌾'],[2500,'Main Character','🎬'],[5000,'Aura Legend','⚡'],[10000,'Beast Mode','🦁'],[20000,'Infinite Aura','🌌']];
const ladderHtml=xp=>{const L=level(xp),nx=LV[L+1];return`<details class="ladder"><summary>🏅 Aura ranks: how to level up${nx?` <span class="note">· ${nx[0]-xp} aura to ${nx[1]}</span>`:''}</summary><ol>${LV.map((l,k)=>`<li class="${k===L?'now':k<L?'got':''}"><span>${l[2]}</span><b>${l[1]}</b><em>${l[0].toLocaleString()} aura</em><small>${k?`about ${Math.round(l[0]/10).toLocaleString()} questions`:'everyone starts here'}</small></li>`).join('')}</ol><p class="note">You earn 5 aura for every mark plus 5 bonus for full marks, on your <b>first try</b> only. Repeats, skipped questions and answers that are too fast earn nothing. Reaching Beast Mode is a big deal: your teacher may award bonus house points, confirmed by how well you do in class tests.</p></details>`;};
const app=$('app');
let me=null,cls=null,att=[],hw=[],subs=[],engineOpen=false;

/* ---------- helpers ---------- */
const monday=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d;};
const isLong=q=>q&&(q.ty==='self'||q.ty==='draw')&&E.N(q)>=2;
const isDrill=q=>q&&(q.ty==='drill'||q.sample);
const CAL=window.IONAURA_CALENDAR||{yearStart:'2026-09-01',breaks:[]};
const day0=t=>new Date(t+'T00:00:00');
const brk=CAL.breaks.map(b=>({name:b.name,from:day0(b.from),to:new Date(day0(b.to).getTime()+864e5)})).sort((x,y)=>x.from-y.from);
const breakAt=d=>brk.find(b=>d>=b.from&&d<b.to);
/* the term a date belongs to: from the end of the previous break up to the next break */
const termOf=(d=new Date())=>{const hol=breakAt(d);const ref=hol?new Date(hol.from.getTime()-1):d;let st=day0(CAL.yearStart);brk.forEach(b=>{if(b.to<=ref&&b.to>st)st=b.to;});const nx=brk.find(b=>b.from>ref);return{start:st,end:nx?nx.from:new Date(8.64e15),holiday:hol||null,n:1+brk.filter(b=>b.to<=ref&&b.to>day0(CAL.yearStart)).length};};
const wkKey=d=>{const m=new Date(d);m.setHours(0,0,0,0);m.setDate(m.getDate()-((m.getDay()+6)%7));return m.getTime();};
/* house points for the current (or just-finished) term; counting carries over from week to week */
const housePts=(list,now=new Date())=>{const T=termOf(now),seen={},dr={},weeks={};let s=0,l=0,hp=0;
 const thisWk=wkKey(now);weeks[thisWk]=weeks[thisWk]||{hp:0,short:0,long:0};
 list.slice().sort((x,y)=>new Date(x.created_at)-new Date(y.created_at)).forEach(a=>{const d=new Date(a.created_at);if(d<T.start||d>=T.end||d>now||breakAt(d))return;
  if(!a.first_try||a.kind==='f'||a.got*2<a.out_of)return;const q=QM[a.chapter+'/'+a.question_id];if(!q)return;const k=a.chapter+'/'+a.question_id;let kind=null;
  if(isDrill(q)){const dk=k+'@'+wkKey(d);dr[dk]=(dr[dk]||0)+1;if(dr[dk]<=RULE.drillCap)kind='s';}
  else if(!seen[k]){seen[k]=1;kind=isLong(q)?'l':'s';}
  if(!kind)return;kind==='s'?s++:l++;const w=weeks[wkKey(d)]=weeks[wkKey(d)]||{hp:0,short:0,long:0};kind==='s'?w.short++:w.long++;
  const h=Math.min(Math.floor(s/RULE.short),Math.floor(l/RULE.long));if(h>hp){w.hp+=h-hp;hp=h;}});
 return{short:s,long:l,hp,ps:Math.min(s-hp*RULE.short,RULE.short),pl:Math.min(l-hp*RULE.long,RULE.long),week:weeks[thisWk],weeks,term:T};};
const weekly=housePts;
const fmtD=d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short'});
const xpOf=list=>{const seen={};return list.reduce((t,a)=>{if(!a.first_try||a.kind==='f')return t;const k=a.chapter+'/'+a.question_id,q=QM[k];if(!(q&&isDrill(q))){if(seen[k])return t;seen[k]=1;}return t+a.got*5+(a.got===a.out_of?5:0);},0);};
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
 const hl=me.role==='teacher'?['📚','Classes']:me.role==='school'?['🏫','School']:['🏠','Home'];n.innerHTML=`<a href="#home" class="nl" title="${hl[1]}"><span class="ic">${hl[0]}</span><span class="lb">${hl[1]}</span></a>${me.owner?'<a href="#owner" class="nl" title="Approvals"><span class="ic">🛡️</span><span class="lb">Approvals</span></a>':''}<a href="#lab" class="nl" title="Practicals"><span class="ic">🧪</span><span class="lb">Practicals</span></a>${me.role==='teacher'?'<a href="#dept" class="nl" title="Department"><span class="ic">🏫</span><span class="lb">Department</span></a>':''}<button id="sndb" class="nb bell" aria-pressed="${E.isSoundOn()}" aria-label="${E.isSoundOn()?'Mute sounds':'Turn sounds on'}" title="${E.isSoundOn()?'Mute sounds':'Turn sounds on'}">${bellIcon(E.isSoundOn())}</button><button id="out" class="nb">Log out</button>`;
 $('sndb').onclick=()=>{E.setSound(!E.isSoundOn());topbar();E.play('tap');};
 $('out').onclick=async()=>{await B.signOut();me=null;location.hash='';boot();};};

/* ---------- auth ---------- */
const authView=(msg)=>{topbar();
 app.innerHTML=`<section class="auth"><div class="ac"><h1>Get charged. Farm aura. Ace exams.</h1><p class="lede">Interactive exam practice, homework and house points, starting with IGCSE Co-ordinated Sciences.</p>
 ${B.live?'':`<div class="demo"><b>Demo mode.</b> The site is not connected to a database yet, so everything is saved in this browser only. Try it as:<div class="acts"><button class="btn p" id="dS">A student</button><button class="btn g" id="dT">The teacher</button><button class="btn g" id="dSc">The school</button></div></div>`}
 <div class="tabs" role="tablist"><button role="tab" id="tL" aria-selected="true">Log in</button><button role="tab" id="tR" aria-selected="false">Create account</button></div>
 <form id="af" novalidate>
  <div id="rpW" hidden><p class="note" style="margin:0 0 6px">I am…</p><div class="seg rp" role="group" aria-label="Account type"><button type="button" data-r="student" aria-pressed="true">🎒 A student</button><button type="button" data-r="teacher" aria-pressed="false">👩‍🏫 A teacher</button><button type="button" data-r="school" aria-pressed="false">🏫 A school</button></div><p class="note" id="rpN"></p></div>
  <label id="nmW" hidden>First name and surname<input id="nm" autocomplete="name" maxlength="80" placeholder="e.g. Maria Silva"><small class="note">Classmates only see your first name and surname initial (Maria S.). Your teacher sees your full name.</small></label>
  <label><span id="emL">Email</span><input id="em" type="email" autocomplete="email" required></label>
  <label id="snW" hidden>School name<input id="sn" maxlength="120" autocomplete="organization"></label>
  <label id="coW" hidden>Country<input id="co" maxlength="60" autocomplete="country-name"></label>
  <label>Password<input id="pw" type="password" autocomplete="current-password" minlength="8" required></label>
  <label id="ccW" hidden>Class code (from your teacher)<input id="cc" autocomplete="off" maxlength="12" style="text-transform:uppercase"></label>
  <button class="btn p" id="go" type="submit">Log in</button>
  <button class="lnk" id="fg" type="button">Forgot password?</button>
  <div id="am" role="status">${msg?`<p class="okmsg">${esc(msg)}</p>`:''}</div>
 </form><p class="note">By creating an account you agree to the <a href="privacy.html" target="_blank" rel="noopener">privacy notice</a>.</p></div>
 <div class="aart" aria-hidden="true">${heroArt()}</div></section>`;
 let reg=false,role='student';const RPN={student:'Use any email you check. You join your class with the code from your teacher, and your teacher approves you.',teacher:'Use your <b>school email</b> (not Gmail, Hotmail, etc.). Your account is approved by your school or by Ionaura before you can create classes.',school:'For a school administrator. Use your <b>school email</b>; Ionaura checks and approves every school. Teachers at your school then sign up and you approve them.'};
 const setRole=r=>{role=r;app.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===r));$('rpN').innerHTML=RPN[r];$('ccW').hidden=!reg||r!=='student';$('snW').hidden=!reg||r==='student';$('coW').hidden=!reg||r!=='school';$('emL').textContent=reg&&r!=='student'?'School email':'Email';$('nmW').querySelector('small').hidden=r!=='student';};
 const setTab=r=>{reg=r;$('tL').setAttribute('aria-selected',!r);$('tR').setAttribute('aria-selected',r);$('rpW').hidden=!r;$('nmW').hidden=!r;$('go').textContent=r?'Create account':'Log in';$('pw').autocomplete=r?'new-password':'current-password';$('fg').hidden=r;setRole(role);};
 app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>setRole(b.dataset.r));
 $('tL').onclick=()=>setTab(false);$('tR').onclick=()=>setTab(true);
 {let pc='';try{pc=localStorage.getItem('triad-pending-code')||'';}catch(e){}if(pc){setTab(true);$('cc').value=pc;$('am').innerHTML=`<p class="okmsg">Joining class <b>${esc(pc)}</b>: create your account below.</p>`;}}
 if($('dS')){$('dS').onclick=()=>B.demoLogin('student');$('dT').onclick=()=>B.demoLogin('teacher');$('dSc').onclick=()=>B.demoLogin('school');}
 $('fg').onclick=async()=>{const e=$('em').value.trim();if(!e)return $('am').innerHTML=errBox('Type your email above first.');try{await B.reset(e);$('am').innerHTML='<p class="okmsg">Check your email for a link to set a new password.</p>';}catch(x){$('am').innerHTML=errBox(x);}};
 $('af').onsubmit=async e=>{e.preventDefault();const em=$('em').value.trim(),pw=$('pw').value;
  if(!em||pw.length<8)return $('am').innerHTML=errBox('Enter your email and a password of at least 8 characters.');
  $('go').disabled=true;
  try{if(reg){const nm=$('nm').value.trim().replace(/\s+/g,' ');if(!nm)throw new Error('Please enter your full name so your teacher knows who you are.');if(nm.split(' ').filter(w=>/\p{L}/u.test(w)).length<2)throw new Error('Please enter your first name and your surname, for example Maria Silva. Classmates only ever see your first name and the first letter of your surname (Maria S.).');
    let extra=null;if(role!=='student'){if(isGeneric(em))throw new Error(`${role==='school'?'School':'Teacher'} accounts need your school email address, not ${domOf(em)||'this email'}. This keeps students safe: only real staff can create classes.`);const sn=$('sn').value.trim();if(sn.length<2)throw new Error('Please enter the name of your school.');extra={want:role,school_name:sn,country:$('co').value.trim()};}
    else{try{localStorage.setItem('triad-pending-code',$('cc').value.trim())}catch(x){}}
    const r=await B.signUp(em,pw,nm,extra);if(r.needsConfirm){$('am').innerHTML=`<p class="okmsg">Nearly done: we sent an email to <b>${esc(em)}</b>. Click the link in it to confirm your account, then log in here.${role==='teacher'?' After that, your school (or Ionaura) approves your teacher account.':role==='school'?' After that, Ionaura checks and approves your school.':' Then your teacher approves you joining the class.'} If you cannot see it, check your spam folder.</p>`;}}
   else await B.signIn(em,pw);}
  catch(x){$('am').innerHTML=errBox(x);}finally{$('go').disabled=false;}};};
const resetView=()=>{app.innerHTML=`<section class="auth"><div class="ac"><h1>Set a new password</h1><form id="rf"><label>New password<input id="np" type="password" minlength="8" autocomplete="new-password" required></label><button class="btn p">Save password</button><div id="rm" role="status"></div></form></div></section>`;
 $('rf').onsubmit=async e=>{e.preventDefault();try{await B.newPassword($('np').value);history.replaceState(null,'',location.pathname);boot();}catch(x){$('rm').innerHTML=errBox(x);}};};

const heroArt=()=>`<svg viewBox="0 0 420 300"><g class="f1"><path d="M60 140C90 90 170 94 186 138S170 216 118 218 30 190 60 140z" fill="#ffd9de"/><circle cx="118" cy="156" r="24" fill="#b18ad8"/></g><g class="f2"><rect x="216" y="50" width="150" height="120" rx="22" fill="#cfeec0" stroke="#3f8f2f" stroke-width="8"/><rect x="250" y="76" width="86" height="66" rx="26" fill="#bfe3f5"/><ellipse cx="236" cy="80" rx="10" ry="6" fill="#3fae4a"/><ellipse cx="350" cy="150" rx="10" ry="6" fill="#3fae4a"/><circle cx="350" cy="74" r="11" fill="#b18ad8"/></g><g class="f3"><rect x="250" y="210" width="110" height="46" rx="23" fill="#fff0c2" stroke="#c18b2c" stroke-width="5"/><path d="M272 232c10-12 22 8 34-2s14 10 22 2" fill="none" stroke="#3a6fd8" stroke-width="3"/></g><g class="f1"><circle cx="90" cy="60" r="20" fill="#3d7bff" opacity=".85"/><circle cx="120" cy="40" r="12" fill="#ff6b3d" opacity=".85"/></g></svg>`;

/* ---------- leaderboard ---------- */
let lbSort='total',LBROWS=null;
const lbHtml=(rows,title)=>{if(!rows||!rows.length)return'';LBROWS=rows;
 const key={total:r=>r.aura_total,week:r=>r.aura_week,hp:r=>r.hp??-1}[lbSort];const R=rows.slice().sort((a,b)=>key(b)-key(a)||b.aura_total-a.aura_total||String(a.display_name).localeCompare(b.display_name));const hasHp=rows.some(r=>r.hp!==null&&r.hp!==undefined);
 const row=(r,k)=>{const L=level(r.aura_total||0);return`<li class="${r.is_me?'me':''}"><span class="rk rk${k<3?k+1:''}">${k+1}</span><b>${esc(r.display_name||'Student')}${r.is_me?' <small>(you)</small>':''}<span class="lvl">${esc(LV[L][1])}</span></b><span class="lbn${lbSort==='total'?' on':''}" title="Total aura">${r.aura_total||0}<small>aura</small></span><span class="lbn${lbSort==='week'?' on':''}" title="Aura this week">${r.aura_week||0}<small>this week</small></span>${hasHp?`<span class="lbn hpn${lbSort==='hp'?' on':''}" title="House points this term">${r.hp||0}<small>HP</small></span>`:''}</li>`;};
 return`<div class="lb" id="lbx"><div class="lbh"><h2>${title}</h2><span class="note">Only your class and your teacher can see this</span></div><div class="seg lbs" role="group" aria-label="Rank by"><button type="button" data-lbs="total" aria-pressed="${lbSort==='total'}">Total aura</button><button type="button" data-lbs="week" aria-pressed="${lbSort==='week'}">This week</button>${hasHp?`<button type="button" data-lbs="hp" aria-pressed="${lbSort==='hp'}">House points</button>`:''}</div><ol>${R.map(row).join('')}</ol></div>`;};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lbs]');if(!b)return;lbSort=b.dataset.lbs;const box=b.closest('.lb');if(box&&LBROWS){const t=box.querySelector('h2').textContent;box.outerHTML=lbHtml(LBROWS,t);}});

/* ---------- student ---------- */
const statsStrip=()=>{const xp=xpOf(att),L=level(xp),a=LV[L][0],b=LV[L+1]?LV[L+1][0]:a+1000,w=weekly(att);
 return`<div class="strip"><div class="sx"><span class="stat"><b>${LV[L][1]}</b>rank</span><span class="stat"><b>${xp}</b>aura</span><span class="stat"><svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M8 0c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-5 1-8z" fill="#ff8a3d"/></svg><b>${streakOf(att)}</b>streak</span></div><div class="lv"><i style="width:${Math.min(100,(xp-a)/(b-a)*100)}%"></i></div>
 <div class="wk"><b>House points: Term ${w.term.n}</b>${w.term.holiday?`<p class="hol">🏖️ ${esc(w.term.holiday.name)}: house points are paused until ${fmtD(w.term.holiday.to)}. Practice still earns aura.</p>`:''}<div class="wr"><span>Short answers</span><div class="wbar"><i style="width:${w.ps/RULE.short*100}%"></i></div><b>${w.ps}/${RULE.short}</b></div><div class="wr"><span>Long answers</span><div class="wbar"><i style="width:${w.pl/RULE.long*100}%"></i></div><b>${w.pl}/${RULE.long}</b></div><div class="hp">${Array.from({length:Math.min(8,Math.max(2,w.hp+1))},(_,k)=>`<span class="${k<w.hp?'on':''}">${k<w.hp?'HP':''}</span>`).join('')}<small>${w.hp} this term${w.week.hp?` · +${w.week.hp} this week`:''}</small></div></div></div>`;};
const studentHome=async()=>{engineOpen=false;busy(app);
 let lb=[],pcls=null;try{[att,hw,subs]=await Promise.all([B.myAttempts(),B.myHomework(me.class_id),B.mySubmissions()]);cls=await B.myClass(me.class_id);pcls=me.pending_class_id?await B.myClass(me.pending_class_id).catch(()=>null):null;if(me.class_id){const T0=termOf();lb=await B.board(null,T0.start,T0.end).catch(()=>[]);}}catch(e){app.innerHTML=errBox(e);return;}
 const chs=hw.filter(isCh);hw=hw.filter(h=>!isCh(h));
 const sub=Object.fromEntries(subs.map(s=>[s.homework_id,s]));
 const hwHtml=hw.length?hw.map(h=>{const s=sub[h.id],late=!s&&h.due_at&&new Date(h.due_at)<new Date();return`<a class="hwc ${s?'done':late?'late':''}" href="#hw-${esc(h.id)}"><b>${esc(h.title)}</b><span>${esc(hwLabel(h))} · ${hwCount(h)} questions · ${dueText(h.due_at)}</span><em>${s?`Handed in: ${s.score}/${s.total}`:late?'Late: do it now':'To do'}</em></a>`}).join(''):`<p class="note">No homework set yet.</p>`;
 app.innerHTML=`<section class="hero"><div class="hw2"><div><h1>Hi ${esc(me.full_name.split(' ')[0]||'there')}</h1><p>${cls?`Class: <b>${esc(cls.name)}</b>`:me.pending_class_id?'Waiting for your teacher to let you into your class.':'You have not joined a class yet.'}</p></div>${statsStrip()}</div></section>
 <section class="band"><div class="wrap">${!me.class_id&&me.pending_class_id?`<div class="psum"><p>⏳ You asked to join <b>${esc(pcls?pcls.name:'a class')}</b>. Your teacher needs to approve you before you can see homework and the class leaderboard. Meanwhile, practise any chapter below.</p></div>`:''}${me.class_id?'':`<form class="join" id="jf"><label>Class code from your teacher<input id="jc" maxlength="12" required style="text-transform:uppercase"></label><button class="btn p">Join class</button><div id="jm" role="status"></div></form>`}
 ${chs.length?`<h2 style="margin-top:0">Challenges</h2><p class="note">Only your first try at each question counts. Questions done during the holiday count here even though house points are paused.</p>${chs.map(h=>chlCard(h,att)).join('')}`:''}${(()=>{const F=fixList(att);return`<div class="xrow"><a class="xcta" href="#fix"><span>🔁</span><div><b>Fix my mistakes</b><small>${F.due.length?`${F.due.length} question${F.due.length>1?'s':''} you got wrong are ready to try again.`:'Questions you get wrong come back here the next day.'}</small></div><em>${F.due.length?F.due.length:'Open'} ›</em></a><a class="xcta" href="#plan"><span>🗓️</span><div><b>My revision plan</b><small>A day-by-day plan to your exam, built from your results.</small></div><em>Open ›</em></a></div>`;})()}<a class="xcta" href="#me"><span>📈</span><div><b>My progress</b><small>Your topic map, strengths, topics to work on and how you are improving week by week.</small></div><em>Open ›</em></a>${ladderHtml(xpOf(att))}${lbHtml(lb,'Class leaderboard')}<h2>Homework</h2><div class="hwl">${hwHtml}</div><h2 style="margin-top:32px">Practise</h2>${subjTiles()}<a class="xcta" href="#exam"><span>📝</span><div><b>Exam practice</b><small>Random exam-style papers from any chapters you choose: multiple choice, structured or mixed, with a timer.</small></div><em>Start ›</em></a>${adSlot()}
 <p class="note" style="margin-top:20px">House points: every ${RULE.short} short-answer or multiple-choice questions plus ${RULE.long} long-answer questions (each with at least half marks on your first try) earns one. Progress carries over from week to week through the term, and homework counts. House points pause during school holidays.</p></div></section>`;
 if($('jf'))$('jf').onsubmit=async e=>{e.preventDefault();try{const n=await B.joinClass($('jc').value);me=await B.profile();E.toast(me.class_id?'Joined '+n:'Request sent to the teacher of '+n);studentHome();}catch(x){$('jm').innerHTML=errBox(x);}};};

const minMs=q=>isDrill(q)?2500:q.ty==='mcq'?2500:q.ty==='quick'?3000:(q.ty==='self'||q.ty==='draw')?(E.N(q)>=2?15000:6000):4000;
const onResultFactory=(chId,mode,hid)=>({q,got,of,answer,ms,away,paste})=>{
 const before=weekly(att),lv0=level(xpOf(att));
 const ch0=q._ch||chId,qid0=q._id||q.id,first=isDrill(q)||!att.some(a=>a.chapter===ch0&&a.question_id===qid0);
 const fast=typeof ms==='number'&&ms<minMs(q);
 if(answer&&typeof answer==='object'&&!Array.isArray(answer)&&(q.ty==='self'||q.ty==='draw'))answer={...answer,ms:Math.round(ms||0),away:away||0,paste:paste||0};
 const rec={kind:fast?'f':isDrill(q)?'d':isLong(q)?'l':'s',chapter:ch0,question_id:qid0,got,out_of:of,first_try:first,mode,homework_id:hid||null,answer:(answer&&(q.ty==='self'||q.ty==='draw'||mode==='homework'))?answer:null};
 att.push({...rec,created_at:new Date().toISOString()});saveAttempt(rec);
 const after=weekly(att),lv1=level(xpOf(att)),gain=first&&!fast?got*5+(got===of?5:0):0;
 const strip=$('strip');if(strip)strip.innerHTML=statsStrip();
 return{gain,fast,repeat:!first,streak:streakOf(att),levelUp:lv1>lv0?LV[lv1][1]:null,counted:after.short+after.long>before.short+before.long,housePoint:after.hp>before.hp&&!after.term.holiday};};
const best=chId=>qid=>{let b=null;att.forEach(a=>{if(a.chapter===chId&&a.question_id===qid&&(!b||a.got/a.out_of>b.got/b.of))b={got:a.got,of:a.out_of};});return b;};

const practiceView=async(chId,sec)=>{const ch=CHM[chId];if(!ch){location.hash='#home';return;}
 if(!att.length){try{att=await B.myAttempts()}catch(e){}}
 engineOpen=true;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#sub-${esc(subjOf(ch))}" class="back">← ${esc(subjOf(ch))}</a><h1>${esc(ch.code)} ${esc(ch.title)}</h1>${ch.questions.some(q=>q.xt)?'<p class="xtnote"><span class="chip xt">Extra</span> questions go beyond your syllabus and will not be examined. Answer them for interest or skip them.</p>':''}</div><div id="strip">${statsStrip()}</div></div></section><main class="eng" id="eng"></main>`;
 const images=Object.assign(Object.fromEntries(ch.questions.filter(q=>q.pic).map(q=>[q.id,q.pic])),await B.images(chId).catch(()=>({})));const T=me.role==='teacher';
 E.mount($('eng'),{ch,pool:ch.questions,mode:'practice',sec,saveKey:'ion-pos-'+me.id+'-'+chId+(sec?'~'+sec:''),best:best(chId),images,onResult:T?null:onResultFactory(chId,'practice'),showPrompts:T,
  onUpload:T?(q,blob)=>B.uploadImage(chId,q.id,blob):null,onDeleteImage:T?(q)=>B.deleteImage(chId,q.id):null});};

const homeworkView=async hid=>{busy(app);
 let h,mine,s;try{const list=me.role==='teacher'?[]:await B.myHomework(me.class_id);h=list.find(x=>x.id===hid);if(!h)throw new Error('Homework not found.');[mine,s]=await Promise.all([B.hwAttemptsMine(hid),B.mySubmissions()]);if(!att.length)att=await B.myAttempts();}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}<a class="btn g" href="#home">Back</a></div></section>`;return;}
 const items=isPers(h)?persPick(h,me.id,att):hwItems(h),ch=virtCh(items),pool=ch.questions;
 const key=a=>a.chapter+'/'+a.question_id;
 const done=s.find(x=>x.homework_id===hid);
 if(done){const run=Object.fromEntries(mine.map(a=>[key(a),a]));
  app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>${esc(h.title)}</h1><p>Handed in ${when(done.submitted_at)}</p></div><div class="bigscore">${done.score}<span>/${done.total}</span></div></div></section>
  <section class="band"><div class="wrap"><table class="rt"><thead><tr><th>Question</th><th>Mark</th></tr></thead><tbody>${pool.map(q=>`<tr><td><small>${esc(CHM[q._ch].code)}</small> ${esc(plain(q.p)).slice(0,120)}</td><td>${run[q.id]?`${run[q.id].got}/${run[q.id].out_of}`:'0'}</td></tr>`).join('')}</tbody></table><p class="note">Your teacher may adjust marks for written answers.</p></div></section>`;return;}
 const run={};mine.forEach(a=>run[key(a)]={got:a.got,of:a.out_of,fb:`<div class="f-info">Already answered: ${a.got}/${a.out_of} marks.</div>`});
 engineOpen=true;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>${esc(h.title)}</h1><p>${esc(hwLabel(h))} · ${dueText(h.due_at)} · ${pool.length} questions</p></div><div id="strip">${statsStrip()}</div></div></section><main class="eng" id="eng"></main>`;
 const images=await imagesFor(items);
 E.mount($('eng'),{ch,pool,mode:'homework',saveKey:'ion-hw-'+me.id+'-'+hid,images,run,onResult:onResultFactory(null,'homework',hid),
  onDone:async({got,of})=>{try{await flush();await B.submit(hid,got,of);E.confetti();E.play('lvl');E.toast('Homework handed in: '+got+'/'+of);location.hash='#home';}catch(e){E.toast(e.message);}}});};

/* ---------- homework items (single chapter or mixed 'mix' with "ch/id" keys) ---------- */
const hwItems=h=>(h.chapter==='mix'?h.question_ids.map(k=>{const i=k.indexOf('/');return{c:k.slice(0,i),id:k.slice(i+1)};}):h.question_ids.map(id=>({c:h.chapter,id}))).map(x=>({...x,q:QM[x.c+'/'+x.id]})).filter(x=>x.q);
const hwLabel=h=>{if(isPers(h))return'Personalised: '+h.question_ids.slice(1).map(c=>CHM[c]?.code||c).join(', ');if(h.chapter!=='mix')return CHM[h.chapter]?.code||h.chapter;const cs=[...new Set(hwItems(h).map(x=>CHM[x.c].code))];return'Mixed: '+cs.join(', ');};
const virtCh=items=>{const used=[...new Set(items.map(x=>x.c))];return{id:'mix',code:'Mix',title:'Mixed',subject:'Mixed',
 sections:used.flatMap(c=>CHM[c].sections.map(([k,n])=>[c+':'+k,CHM[c].code+' · '+n])),special:Object.assign({},...used.map(c=>CHM[c].special||{})),
 questions:items.map(x=>({...x.q,_code:CHM[x.c].code,_title:CHM[x.c].title,_subj:CHM[x.c].subject,id:x.c+'/'+x.id,s:x.c+':'+x.q.s,grp:x.q.grp?x.c+'/'+x.q.grp:x.q.grp,_ch:x.c,_id:x.id}))};};
const imagesFor=async items=>{const out={};items.forEach(x=>{if(x.q.pic)out[x.c+'/'+x.id]=x.q.pic;});for(const c of new Set(items.map(x=>x.c))){const m=await B.images(c).catch(()=>({}));for(const k in m)out[c+'/'+k]=m[k];}return out;};

/* ---------- personalised homework: chapter '__personal', question_ids=[N, ...chapter ids]; each student gets their own set ---------- */
const isPers=h=>h&&h.chapter==='__personal';
const hashStr=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const persPick=(h,uid,list)=>{const N=Math.max(3,Math.min(60,+h.question_ids[0]||10)),scope=h.question_ids.slice(1).filter(c=>CHM[c]);const cut=new Date(h.created_at);
 const before=list.filter(a=>a.user_id==null||a.user_id===uid).filter(a=>new Date(a.created_at)<cut&&a.kind!=='f');const R=rng(hashStr(h.id+'|'+uid));
 const last={},firsts={};before.forEach(a=>{const k=a.chapter+'/'+a.question_id;last[k]=a;if(a.first_try&&!firsts[k])firsts[k]=a;});
 const sec=sectionStats(before.filter(a=>a.first_try));
 const units=[];scope.forEach(cid=>{const c=CHM[cid],seen={};c.questions.forEach(q=>{if(q.xt||isDrill(q)||q.ty==='quick')return;const k=cid+'/'+q.id;if(q.grp){const g=cid+'/'+q.grp;if(!seen[g]){seen[g]={c:cid,keys:[],s:q.s};units.push(seen[g]);}seen[g].keys.push(k);}else units.push({c:cid,keys:[k],s:q.s});});});
 units.forEach(u=>{const wrong=u.keys.some(k=>last[k]&&last[k].got<last[k].out_of);const full=u.keys.every(k=>firsts[k]&&firsts[k].got===firsts[k].out_of);const tried=u.keys.some(k=>last[k]);const v=sec[u.c+'|'+u.s],p=v&&v.n>=2?v.s/v.n:null;
  u.pr=wrong?4:p!=null&&p<0.6?3:!tried?(p!=null&&p<0.8?2:1.5):full?0:1;u.r=R();u.why=wrong?'wrong':p!=null&&p<0.6?'weak':!tried?'new':'review';});
 units.sort((a,b)=>b.pr-a.pr||a.r-b.r);
 const out=[];let n=0;for(const u of units){if(n>=N)break;if(n+u.keys.length>N+2&&n>0)continue;out.push(u);n+=u.keys.length;}
 return out.flatMap(u=>u.keys.map(k=>{const i=k.indexOf('/');return{c:k.slice(0,i),id:k.slice(i+1),q:QM[k],why:u.why};})).filter(x=>x.q);};
const hwCount=h=>isPers(h)?(+h.question_ids[0]||10):h.question_ids.length;
const persForm=(c,el)=>{const d=new Date(Date.now()+7*864e5);d.setHours(20,0,0,0);const local=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
 el.innerHTML=`<form class="hwf" id="pf"><h3>Personalised homework</h3><p class="note">Every student gets their own questions, chosen from their own data: first questions they got wrong, then their weakest topics, then questions they have not tried yet. Questions they already have full marks on are left out. You set it once for the whole class.</p>
 <div class="grid2"><label>Title<input id="pt" maxlength="100" required value="Personalised practice"></label><label>Due<input id="pd" type="datetime-local" value="${local}"></label><label>Questions per student<input id="pn" type="number" min="3" max="60" value="12"></label></div>
 <h4>Chapters to draw from</h4><div class="xchs">${SUBJ.map(([n])=>CHS.filter(ch=>subjOf(ch)===n).map(ch=>`<label class="xch"><input type="checkbox" data-pc="${ch.id}"> <b>${esc(ch.code)}</b> ${esc(ch.title)}</label>`).join('')).join('')}</div>
 <div class="acts"><button class="btn p">Set personalised homework</button><button type="button" class="btn g" id="px">Cancel</button></div><div id="pm"></div></form>`;
 $('px').onclick=()=>el.innerHTML='';
 $('pf').onsubmit=async e=>{e.preventDefault();const cs=[...el.querySelectorAll('[data-pc]:checked')].map(i=>i.dataset.pc);if(!cs.length)return $('pm').innerHTML=errBox('Tick at least one chapter.');
  try{await B.createHomework({class_id:c.id,title:$('pt').value.trim()||'Personalised practice',chapter:'__personal',question_ids:[String(Math.max(3,Math.min(60,+$('pn').value||12))),...cs],due_at:$('pd').value?new Date($('pd').value).toISOString():null});E.toast('Personalised homework set');classView(c);}catch(x){$('pm').innerHTML=errBox(x);}};};

/* ---------- challenges (stored as homework rows with chapter '__challenge': question_ids=[target,startISO]) ---------- */
const isCh=h=>h&&h.chapter==='__challenge';
const chInfo=h=>({target:+h.question_ids[0]||100,start:new Date(h.question_ids[1]||h.created_at),end:h.due_at?new Date(h.due_at):new Date(8.64e15)});
const chCount=(list,h)=>{const I=chInfo(h),seen={},dr={};let n=0;list.forEach(a=>{const d=new Date(a.created_at);if(d<I.start||d>I.end||!a.first_try||a.kind==='f')return;const k=a.chapter+'/'+a.question_id,q=QM[k];if(!q)return;
 if(isDrill(q)){dr[k]=(dr[k]||0)+1;if(dr[k]<=RULE.drillCap)n++;}else if(!seen[k]){seen[k]=1;n++;}});return n;};
const dOnly=d=>d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
const chlCard=(h,list)=>{const I=chInfo(h),n=chCount(list,h),done=n>=I.target,now=new Date(),live=now>=I.start&&now<=I.end;
 return`<div class="chl ${done?'done':''}"><div><b>🏆 ${esc(h.title)}</b><span>${I.target} questions · ${dOnly(I.start)} to ${dOnly(I.end)}${!live&&now<I.start?' · starts soon':!live?' · finished':''}</span></div><div class="wbar big"><i style="width:${Math.min(100,n/I.target*100)}%"></i></div><em>${done?'Completed! 🎉':`${n} / ${I.target}`}</em></div>`;};

/* ---------- exam practice: random paper from chosen chapters ---------- */
const PAPERS={mcq:{name:'Multiple choice',like:'like Paper 2',desc:'Four-option multiple-choice questions only.',sizes:[[10,'10 questions'],[20,'20 questions'],[40,'40 questions (full paper)']],min:q=>1.125},
 theory:{name:'Structured theory',like:'like Paper 4',desc:'Structured multi-part questions, calculations, graphs and long answers.',sizes:[[20,'about 20 marks'],[40,'about 40 marks'],[60,'about 60 marks']],min:()=>1},
 mixed:{name:'Mixed',like:'all question types',desc:'A mix of multiple-choice and structured questions.',sizes:[[20,'about 20 marks'],[40,'about 40 marks'],[80,'about 80 marks']],min:()=>1}};
let examSel=null;
const examSetup=()=>{const sel=examSel||{chs:new Set(),paper:'mcq',size:20,core:false,timer:true};examSel=sel;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>📝 Exam practice</h1><p>Pick the chapters and the type of paper. You get a fresh random paper every time: one try per question, no hints, marked at the end.</p></div></div></section>
 <section class="band"><div class="wrap"><div class="exs">
 <h3>1. Choose chapters</h3><div class="acts"><button type="button" class="btn g sm" id="xall">Everything (all chapters)</button><button type="button" class="btn g sm" id="xnone">Clear</button></div>
 ${SUBJ.map(([n,k,ic])=>{const cs=CHS.filter(c=>subjOf(c)===n);return cs.length?`<div class="xsub ${k}"><label class="xsh"><input type="checkbox" data-xs="${n}"> <b>${ic} All ${n}</b></label><div class="xchs">${cs.map(c=>`<label class="xch"><input type="checkbox" data-xc="${c.id}" ${sel.chs.has(c.id)?'checked':''}> <b>${esc(c.code)}</b> ${esc(c.title)}</label>`).join('')}</div></div>`:''}).join('')}
 <h3>2. Choose the paper</h3><div class="xpapers">${Object.entries(PAPERS).map(([k,v])=>`<button type="button" class="xpap" data-xp="${k}" aria-pressed="${sel.paper===k}"><b>${v.name}</b><small>${v.like}</small><span>${v.desc}</span></button>`).join('')}</div>
 <h3>3. Length and options</h3><div class="opts"><select id="xsize"></select><label><input type="checkbox" id="xtimer" ${sel.timer?'checked':''}> Timed (about 1 minute per mark)</label><label><input type="checkbox" id="xcore" ${sel.core?'checked':''}> Core only (leave out Extended)</label></div>
 <p id="xinfo" class="mlabel"></p><div class="acts"><button class="btn p" id="xgo">Start my paper</button></div><div id="xm"></div></div></div></section>`;
 const sync=()=>{$('xsize').innerHTML=PAPERS[sel.paper].sizes.map(([v,t])=>`<option value="${v}" ${+sel.size===v?'selected':''}>${t}</option>`).join('');if(!PAPERS[sel.paper].sizes.some(([v])=>v===+sel.size)){sel.size=PAPERS[sel.paper].sizes[1][0];$('xsize').value=sel.size;}
  SUBJ.forEach(([n])=>{const b=app.querySelector(`[data-xs="${n}"]`);if(!b)return;const cs=CHS.filter(c=>subjOf(c)===n);b.checked=cs.every(c=>sel.chs.has(c.id));b.indeterminate=!b.checked&&cs.some(c=>sel.chs.has(c.id));});
  app.querySelectorAll('[data-xc]').forEach(i=>i.checked=sel.chs.has(i.dataset.xc));
  const n=[...sel.chs].reduce((a,c)=>a+CHM[c].questions.length,0);$('xinfo').textContent=sel.chs.size?`${sel.chs.size} chapter${sel.chs.size>1?'s':''} chosen · ${n} questions to draw from`:'No chapters chosen yet';};
 app.onchange=e=>{const t=e.target;if(t.dataset.xc){t.checked?sel.chs.add(t.dataset.xc):sel.chs.delete(t.dataset.xc);sync();}
  if(t.dataset.xs){CHS.filter(c=>subjOf(c)===t.dataset.xs).forEach(c=>t.checked?sel.chs.add(c.id):sel.chs.delete(c.id));sync();}
  if(t.id==='xsize')sel.size=+t.value;if(t.id==='xtimer')sel.timer=t.checked;if(t.id==='xcore')sel.core=t.checked;};
 app.querySelectorAll('[data-xp]').forEach(b=>b.onclick=()=>{sel.paper=b.dataset.xp;app.querySelectorAll('[data-xp]').forEach(x=>x.setAttribute('aria-pressed',x===b));sync();});
 $('xall').onclick=()=>{CHS.forEach(c=>sel.chs.add(c.id));sync();};$('xnone').onclick=()=>{sel.chs.clear();sync();};
 $('xgo').onclick=()=>{if(!sel.chs.size){$('xm').innerHTML=errBox('Choose at least one chapter.');return;}const items=buildPaper(sel);if(!items.length){$('xm').innerHTML=errBox('Not enough questions of that type in those chapters yet. Try another paper type or add chapters.');return;}examRun(items,sel);};
 sync();};
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const buildPaper=sel=>{const okQ=q=>q.ty!=='quick'&&!q.xt&&!(sel.core&&q.x);
 const units=[];[...sel.chs].forEach(cid=>{const c=CHM[cid],seen={};c.questions.forEach(q=>{if(!okQ(q))return;
  if(q.grp){const key=cid+'/'+q.grp;if(!seen[key]){seen[key]={c:cid,qs:[]};units.push(seen[key]);}seen[key].qs.push(q);}else units.push({c:cid,qs:[q]});});});
 let pick=[];
 if(sel.paper==='mcq'){pick=shuf(units.flatMap(u=>u.qs.filter(q=>q.ty==='mcq').map(q=>({c:u.c,qs:[q]})))).slice(0,sel.size);}
 else{const pool=shuf(units.filter(u=>sel.paper==='mixed'||u.qs.some(q=>q.ty!=='mcq')).map(u=>sel.paper==='theory'?{...u,qs:u.qs.filter(q=>q.ty!=='mcq'||u.qs.length>1)}:u).filter(u=>u.qs.length));
  let marks=0;const big=pool.filter(u=>u.qs.length>1),small=pool.filter(u=>u.qs.length===1);
  const order=sel.paper==='theory'?[...big,...small]:pool;
  for(const u of order){const m=u.qs.reduce((a,q)=>a+E.N(q),0);if(marks>=sel.size)break;if(marks+m>sel.size+6&&marks>0)continue;pick.push(u);marks+=m;}
  pick=shuf(pick);}
 return pick.flatMap(u=>u.qs.map(q=>({c:u.c,id:q.id,q})));};
let examTimer=0;
const examRun=async(items,sel)=>{const ch=virtCh(items),pool=ch.questions,marks=pool.reduce((a,q)=>a+E.N(q),0);
 const mins=Math.max(5,Math.round(sel.paper==='mcq'?pool.length*1.125:marks*1));
 engineOpen=true;clearInterval(examTimer);try{history.pushState(null,'','#exam-paper');}catch(e){}
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#exam" class="back">← Exam practice</a><h1>${esc(PAPERS[sel.paper].name)} paper</h1><p>${pool.length} questions · ${marks} marks · ${[...new Set(items.map(x=>CHM[x.c].code))].join(', ')}</p></div>${sel.timer?`<div class="xclock" id="xclk" role="timer" aria-live="off">${mins}:00</div>`:''}</div></section><main class="eng" id="eng"></main>`;
 if(sel.timer){const end=Date.now()+mins*6e4;let warned=false;examTimer=setInterval(()=>{const el=$('xclk');if(!el){clearInterval(examTimer);return;}const left=Math.max(0,end-Date.now()),m=Math.floor(left/6e4),s=Math.floor(left%6e4/1e3);el.textContent=`${m}:${String(s).padStart(2,'0')}`;
  if(left<5*6e4)el.classList.add('low');if(!left&&!warned){warned=true;el.textContent="Time's up";E.toast("Time's up! Finish the question you're on, then see your results.");clearInterval(examTimer);}},1000);}
 const images=await imagesFor(items);
 E.mount($('eng'),{ch,pool,mode:'exam',paper:true,images,onResult:me.role==='teacher'?null:onResultFactory(null,'exam')});};

/* ---------- teacher ---------- */
let tState={cid:null,tab:'students'};
const teacherHome=async()=>{engineOpen=false;busy(app);let cs;try{cs=await B.classes();}catch(e){app.innerHTML=errBox(e);return;}
 if(!tState.cid&&cs.length)tState.cid=cs[0].id;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><h1>Teacher dashboard</h1><p>Hello ${esc(me.full_name||'teacher')}</p></div><form class="join" id="ncf"><label>New class name<input id="cn" maxlength="60" placeholder="e.g. Year 10 Science" required></label><button class="btn p">Create class</button></form></div></section>
 <section class="band"><div class="wrap">${cs.length?`<div class="secs" id="ctabs">${cs.map(c=>`<button data-c="${esc(c.id)}" aria-pressed="${c.id===tState.cid}">${esc(c.name)}</button>`).join('')}</div><div id="cbody"></div>`:'<p class="lede">Create your first class above. You will get a code to give your students.</p>'}
 <details class="prev"><summary>Preview the student practice pages</summary><div style="margin-top:12px">${subjTiles()}<a class="xcta" href="#exam"><span>📝</span><div><b>Exam practice</b><small>What students see: random exam-style papers from chapters they choose.</small></div><em>Open ›</em></a></div></details></div></section>`;
 $('ncf').onsubmit=async e=>{e.preventDefault();try{const c=await B.createClass($('cn').value.trim());tState.cid=c.id;teacherHome();}catch(x){E.toast(x.message);}};
 if(cs.length){$('ctabs').onclick=e=>{const b=e.target.closest('[data-c]');if(b){tState.cid=b.dataset.c;teacherHome();}};classView(cs.find(c=>c.id===tState.cid));}};

const classView=async c=>{const el=$('cbody');busy(el);
 let st,tot,wk,hws;try{st=await B.students(c.id);const ids=st.map(s=>s.id);[tot,wk,hws]=await Promise.all([B.totals(ids),B.attemptsSince(ids,termOf().start),B.classHomework(c.id)]);}catch(e){el.innerHTML=errBox(e);return;}
 const T=Object.fromEntries(tot.map(t=>[t.user_id,t]));
 const chls=hws.filter(isCh);hws=hws.filter(h=>!isCh(h));
 const tabs=[['students','Students'],['progress','Class progress'],['homework','Homework'],['assess','Assessments'],['pred','Predicted grades'],['reports','Reports'],['challenges','Challenges'],['written','Written answers']];
 el.innerHTML=`<div class="codebox">Students join with code <b class="code">${esc(c.join_code)}</b> <button class="btn g sm" id="cpy">Copy code</button></div>
 <div class="tabs" role="tablist">${tabs.map(([k,n])=>`<button role="tab" data-t="${k}" aria-selected="${tState.tab===k}">${n}</button>`).join('')}</div><div id="tb"></div>`;
 $('cpy').onclick=async()=>{try{await navigator.clipboard.writeText(c.join_code);E.toast('Code copied');}catch(e){E.toast('Code: '+c.join_code);}};
 el.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tState.tab=b.dataset.t;classView(c);}};
 const tb=$('tb');
 if(tState.tab==='challenges'){
  const d1=CAL.breaks[0]?CAL.breaks[0].from:'',d2=CAL.breaks[0]?CAL.breaks[0].to:'';
  const res=await Promise.all(chls.map(async h=>{const I=chInfo(h);const at=await B.attemptsSince(st.map(s=>s.id),I.start).catch(()=>[]);return st.map(s=>({name:s.full_name||'(no name)',n:chCount(at.filter(a=>a.user_id===s.id),h)})).sort((a,b)=>b.n-a.n);}));
  tb.innerHTML=`<div class="acts"><button class="btn p" id="nch">Set a new challenge</button></div><form id="chf" class="hwf" hidden><h3>New challenge</h3><div class="grid2"><label>Title<input id="cht" maxlength="100" value="Holiday challenge: 100 questions"></label><label>Number of questions<input id="chn" type="number" min="5" max="1000" value="100"></label><label>Starts<input id="chs" type="date" value="${d1}"></label><label>Ends (end of this day)<input id="che" type="date" value="${d2}"></label></div><p class="note">Counts each student's first try at any question (practice, exam practice or homework) between these dates. Repeats and skipped questions do not count. It works during holidays, when house points are paused.</p><div class="acts"><button class="btn p">Set challenge</button><button type="button" class="btn g" id="chx">Cancel</button></div><div id="chm"></div></form>
  ${chls.length?chls.map((h,k)=>{const I=chInfo(h),r=res[k],dn=r.filter(x=>x.n>=I.target).length;return`<div class="hwr"><h3>🏆 ${esc(h.title)}</h3><p class="note">${I.target} questions · ${dOnly(I.start)} to ${dOnly(I.end)} · <b>${dn} of ${r.length} completed</b></p><div class="acts"><button class="btn g sm" data-chcsv="${k}">Copy as spreadsheet</button><button class="btn g sm" data-chdel="${esc(h.id)}">Delete challenge</button></div><div class="tw"><table class="rt"><thead><tr><th>Student</th><th>Questions</th><th>Progress</th><th>Status</th></tr></thead><tbody>${r.map(x=>`<tr><td><b>${esc(x.name)}</b></td><td>${x.n} / ${I.target}</td><td><div class="wbar"><i style="width:${Math.min(100,x.n/I.target*100)}%"></i></div></td><td>${x.n>=I.target?'✅ Completed':'In progress'}</td></tr>`).join('')}</tbody></table></div></div>`;}).join(''):'<p class="lede">No challenges yet. Set one for the holiday: students see a progress bar on their home page.</p>'}`;
  $('nch').onclick=()=>{$('chf').hidden=false;};$('chx').onclick=()=>{$('chf').hidden=true;};
  $('chf').onsubmit=async e=>{e.preventDefault();const n=Math.max(5,Math.min(1000,+$('chn').value||100)),s=$('chs').value,en=$('che').value;if(!s||!en||en<s)return $('chm').innerHTML=errBox('Choose a start date and an end date after it.');
   try{await B.createHomework({class_id:c.id,title:$('cht').value.trim()||'Challenge',chapter:'__challenge',question_ids:[String(n),new Date(s+'T00:00:00').toISOString()],due_at:new Date(en+'T23:59:59').toISOString()});E.toast('Challenge set');classView(c);}catch(x){$('chm').innerHTML=errBox(x);}};
  tb.querySelectorAll('[data-chdel]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to delete';return;}try{await B.deleteHomework(b.dataset.chdel);classView(c);}catch(x){E.toast(x.message);}});
  tb.querySelectorAll('[data-chcsv]').forEach(b=>b.onclick=()=>{const k=+b.dataset.chcsv,I=chInfo(chls[k]);copyTSV([['Student','Questions','Target','Completed'],...res[k].map(x=>[x.name,x.n,I.target,x.n>=I.target?'yes':'no'])]);});
  return;}
 if(tState.tab==='assess')return assessTab(c,st,tb);
 if(tState.tab==='pred')return predTab(c,st,tb);
 if(tState.tab==='reports')return reportsTab(c,st,tb);
 if(tState.tab==='students'){const T0=termOf();const lbt=await B.board(c.id,T0.start,T0.end).catch(()=>[]);
  const TM=termOf();const rows=st.map(s=>{const w=housePts(wk.filter(a=>a.user_id===s.id)),t=T[s.id]||{};return{id:s.id,name:s.full_name||'(no name)',ps:w.ps,pl:w.pl,hp:w.hp,hpw:w.week.hp,weeks:w.weeks,fast:wk.filter(a=>a.user_id===s.id&&a.kind==='f').length,xp:t.xp||0,ans:t.answered||0,last:t.last_active};});
  const wks=[];{const last=wkKey(TM.holiday?new Date(TM.holiday.from-1):new Date());for(const dt=new Date(wkKey(TM.start));dt.getTime()<=last;dt.setDate(dt.getDate()+7)){const d=dt.getTime(),fri=new Date(dt);fri.setDate(fri.getDate()+4);if(!(breakAt(dt)&&breakAt(fri)))wks.unshift(d);}}
  tb.innerHTML=(await pendingBox(c))+rosterHtml(c,st)+(st.length?`${lbHtml(lbt,'Class leaderboard (what students see)')}<div class="acts"><button class="btn g sm" id="csv">Copy as spreadsheet</button></div><div class="tw"><table class="rt stack"><thead><tr><th>Student</th><th>House points this term</th><th>This week</th><th>Towards next point</th><th>Total aura</th><th>Questions answered</th><th title="Answers this term that were too fast to be genuine; they earn nothing">Too fast</th><th>Last active</th></tr></thead><tbody>${rows.map(r=>`<tr class="clk" data-st="${esc(r.id)}" tabindex="0" title="Open report"><td><b>${esc(r.name)}</b> <span class="note">Report ›</span></td><td>${r.hp?`<span class="hpb">${r.hp}</span>`:'0'}</td><td>${r.hpw?'+'+r.hpw:'0'}</td><td>${r.ps}/${RULE.short} short · ${r.pl}/${RULE.long} long</td><td>${r.xp}</td><td>${r.ans}</td><td>${r.fast?`<span class="warnb">${r.fast}</span>`:'0'}</td><td>${when(r.last)}</td></tr>`).join('')}</tbody></table></div>
  <h3 style="margin-top:28px">House points by week: Term ${TM.n}</h3>${TM.holiday?`<p class="note">${esc(TM.holiday.name)}: house points are paused until ${fmtD(TM.holiday.to)}.</p>`:''}<div class="acts"><button class="btn g sm" id="csvw">Copy weekly house points as spreadsheet</button></div>
  <div class="tw"><table class="rt"><thead><tr><th>Student</th>${wks.map(d=>`<th>w/c ${fmtD(new Date(d))}</th>`).join('')}<th>Term total</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.name)}</b></td>${wks.map(d=>`<td>${r.weeks[d]?.hp||0}</td>`).join('')}<td><b>${r.hp}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="lede">No students yet. Give them the code above, or print join slips: students scan the QR code and the class code is filled in for them.</p>`);bindRoster(c,st);bindPending(c);
  tb.querySelectorAll('[data-st]').forEach(r=>{const go=()=>{location.hash='#st-'+r.dataset.st;};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter')go();};});
  if($('csv'))$('csv').onclick=()=>copyTSV([['Student','House points this term','House points this week','Short towards next','Long towards next','Total aura','Questions answered','Last active'],...rows.map(r=>[r.name,r.hp,r.hpw,r.ps,r.pl,r.xp,r.ans,r.last?new Date(r.last).toLocaleString():''])]);
  if($('csvw'))$('csvw').onclick=()=>copyTSV([['Student',...wks.map(d=>'w/c '+new Date(d).toLocaleDateString()),'Term total'],...rows.map(r=>[r.name,...wks.map(d=>r.weeks[d]?.hp||0),r.hp])]);}
 if(tState.tab==='homework'){
  const subsAll=await Promise.all(hws.map(h=>B.submissionsFor(h.id)));
  tb.innerHTML=`<div class="acts"><button class="btn p" id="nh">Set new homework</button><button class="btn g" id="nph">Personalised homework</button><button class="btn g" id="ncv">Cover lesson</button></div><div id="hf"></div><div class="hwl">${hws.map((h,k)=>{const ss=subsAll[k],avg=ss.length?Math.round(ss.reduce((a,s)=>a+s.score/s.total,0)/ss.length*100):null;return`<a class="hwc" href="#hwr-${esc(h.id)}"><b>${esc(h.title)}</b><span>${esc(hwLabel(h))} · ${hwCount(h)} questions · ${dueText(h.due_at)}</span><em>${ss.length}/${st.length} handed in${avg!==null?` · average ${avg}%`:''}</em></a>`}).join('')||'<p class="note">No homework set yet.</p>'}</div>`;
  $('nh').onclick=()=>hwForm(c,$('hf'));$('nph').onclick=()=>persForm(c,$('hf'));$('ncv').onclick=()=>coverForm(c,$('hf'));}
 if(tState.tab==='progress'){busy(tb,'Working out class progress…');let ca;try{ca=await B.classAttempts(st.map(s=>s.id));}catch(e){tb.innerHTML=errBox(e);return;}tb.innerHTML=classProgress(ca,st);}
 if(tState.tab==='written'){
  const since=new Date(Date.now()-14*864e5);let ws;try{ws=await B.writtenToReview(st.map(s=>s.id),since);}catch(e){tb.innerHTML=errBox(e);return;}
  const nm=Object.fromEntries(st.map(s=>[s.id,s.full_name]));
  tb.innerHTML=ws.length?`<p class="note">Written answers from the last 14 days. Students mark these themselves against the mark scheme; change any mark you disagree with.</p>${ws.map(a=>answerCard(a,nm[a.user_id])).join('')}`:'<p class="note">No written answers in the last 14 days.</p>';
  bindMarks(tb);}};

const answerCard=(a,name)=>{const q=QM[a.chapter+'/'+a.question_id];const ans=a.answer||{};
 return`<div class="ansc"><div class="ah"><b>${esc(name||'Student')}</b><span class="note">${when(a.created_at)} · ${esc(CHM[a.chapter]?.code||'')}</span></div><p class="aq">${esc(q?plain(q.p):a.question_id)}</p>${ans.text?`<blockquote>${esc(ans.text)}</blockquote>`:''}${(ans.ms!=null||a.kind==='f')?`<p class="flags">${ans.ms!=null?`⏱ ${Math.round(ans.ms/1000)} s to answer`:''}${a.kind==='f'?' · <b>too fast: not counted</b>':''}${ans.away?` · left the page ${ans.away}×`:''}${ans.paste?` · tried to paste ${ans.paste}×`:''}</p>`:''}${ans.img&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(ans.img)?`<img class="draw" src="${ans.img}" alt="Student drawing">`:''}
 ${q&&q.scheme&&ans.ticks?`<ul class="ticks">${q.scheme.map((p,k)=>`<li class="${ans.ticks[k]?'y':'n'}">${esc(p[0])}</li>`).join('')}</ul>`:''}
 <div class="mk">Student's mark: <b>${a.got}/${a.out_of}</b> <label>Your mark <input type="number" min="0" max="${a.out_of}" value="${a.teacher_got??''}" data-a="${a.id}" style="width:5em"></label><button class="btn g sm" data-save="${a.id}">Save</button>${a.teacher_got!=null?'<span class="okmsg">Teacher mark saved</span>':''}</div></div>`;};
const bindMarks=el=>el.addEventListener('click',async e=>{const b=e.target.closest('[data-save]');if(!b)return;const inp=el.querySelector(`[data-a="${b.dataset.save}"]`);const v=parseInt(inp.value,10);if(isNaN(v))return E.toast('Enter a mark first');try{await B.setMark(+b.dataset.save,v);E.toast('Mark saved');b.insertAdjacentHTML('afterend','<span class="okmsg">Saved</span>');b.remove();}catch(x){E.toast(x.message);}});
const copyTSV=async rows=>{const t=rows.map(r=>r.map(v=>String(v).replace(/\t|\n/g,' ')).join('\t')).join('\n');try{await navigator.clipboard.writeText(t);E.toast('Copied. Paste into Excel or Google Sheets.');}catch(e){E.toast('Copy failed: select the table and copy it instead.');}};

const hwForm=(c,el)=>{
 const d=new Date(Date.now()+7*864e5);d.setHours(20,0,0,0);const local=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
 const W={};CHS.forEach(ch=>ch.sections.forEach(([k])=>W[ch.id+':'+k]=0));
 let picked=[],mode='mix';const hand=new Set();
 const unitsOf=(ch,k,core)=>{const qs=ch.questions.filter(q=>q.s===k&&q.ty!=='drill'&&!q.xt&&!(core&&q.x));const u=[],seen={};qs.forEach(q=>{if(q.grp){if(!seen[q.grp]){seen[q.grp]={keys:[],long:false,sec:ch.id+':'+k};u.push(seen[q.grp]);}seen[q.grp].keys.push(ch.id+'/'+q.id);seen[q.grp].long=seen[q.grp].long||isLong(q);}else u.push({keys:[ch.id+'/'+q.id],long:isLong(q),sec:ch.id+':'+k});});return u;};
 const ORD={};let oi=0;CHS.forEach(ch=>ch.questions.forEach(q=>ORD[ch.id+'/'+q.id]=oi++));
 const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
 const chapterRows=()=>SUBJ.map(([n,k])=>{const cs=CHS.filter(ch=>subjOf(ch)===n);if(!cs.length)return'';return`<div class="wsub ${k}"><h4>${n}</h4>${cs.map(ch=>`<details class="wch"><summary><label onclick="event.stopPropagation()"><input type="checkbox" data-wch="${ch.id}"> <b>${esc(ch.code)}</b> ${esc(ch.title)}</label><span class="wsum" data-wsum="${ch.id}"></span></summary><div class="wsecs">${ch.sections.map(([sk,sn])=>{const id=ch.id+':'+sk,cnt=ch.questions.filter(q=>q.s===sk&&q.ty!=='drill').length;return cnt?`<label class="wrow"><span>${esc(sn)} <small>${cnt} q</small></span><input type="range" min="0" max="5" step="1" value="${W[id]}" data-w="${id}" aria-label="Weight for ${esc(sn)}"><output data-wo="${id}">${W[id]?W[id]+'×':'off'}</output></label>`:''}).join('')}</div></details>`).join('')}</div>`}).join('');
 el.innerHTML=`<form class="hwf" id="hwf"><h3>New homework</h3>
 <div class="grid2"><label>Title<input id="ht" maxlength="100" required value="Homework"></label><label>Due<input id="hd" type="datetime-local" value="${local}"></label></div>
 <div class="seg" role="tablist"><button type="button" data-mode="mix" aria-pressed="true">Mix topics with weighting</button><button type="button" data-mode="hand" aria-pressed="false">Pick questions by hand</button></div>
 <div id="mixp"><p class="note">Tick the chapters to include, then open a chapter to set how much each topic counts (0 = leave out, 5 = lots).</p>${chapterRows()}
  <div class="opts"><label>Number of questions <input id="hn" type="number" min="3" max="60" value="15" style="width:5em"></label>
  <label>Long answers <input id="hl" type="range" min="0" max="100" step="10" value="30"> <output id="hlo">30%</output></label>
  <label><input type="checkbox" id="hcore"> Core only (leave out Extended questions)</label></div>
  <div class="acts"><button type="button" class="btn g sm" id="weak">Weight towards my class's weak topics</button><button type="button" class="btn p sm" id="gen">Build homework</button></div></div>
 <div id="handp" hidden><label>Chapter<select id="hc">${SUBJ.map(([n])=>{const cs=CHS.filter(ch=>subjOf(ch)===n);return cs.length?`<optgroup label="${n}">${cs.map(x=>`<option value="${x.id}">${esc(x.code+' '+x.title)}</option>`).join('')}</optgroup>`:''}).join('')}</select></label><p class="note">You can switch chapters: your ticks are kept, so one homework can cover several chapters.</p>
  <div class="acts"><button type="button" class="btn g sm" data-r="10">Tick 10 at random in this chapter</button><button type="button" class="btn g sm" data-r="0">Clear this chapter</button></div><div id="qp"></div></div>
 <div id="prev"></div><p id="hs" class="mlabel"></p><div class="acts"><button class="btn p">Set homework</button><button type="button" class="btn g" id="hx">Cancel</button></div><div id="hm"></div></form>`;
 const chosen=()=>mode==='mix'?picked:[...hand].sort((x,y)=>ORD[x]-ORD[y]);
 const sum=()=>{const ks=chosen(),qs=ks.map(k=>QM[k]);const lg=qs.filter(isLong).length,mk=qs.reduce((a,q)=>a+E.N(q),0);$('hs').textContent=ks.length?`${ks.length} questions · ${mk} marks · ${lg} long, ${ks.length-lg} short`:'No questions chosen yet';
  CHS.forEach(ch=>{const sp=el.querySelector(`[data-wsum="${ch.id}"]`);if(sp){const on=ch.sections.filter(([k])=>W[ch.id+':'+k]>0).length;sp.textContent=on?`${on} topic${on>1?'s':''} on`:'';}});};
 const setW=(id,v)=>{W[id]=v;const r=el.querySelector(`[data-w="${id}"]`),o=el.querySelector(`[data-wo="${id}"]`);if(r)r.value=v;if(o)o.textContent=v?v+'×':'off';};
 const syncCh=chId=>{const cb=el.querySelector(`[data-wch="${chId}"]`);const ch=CHM[chId];const on=ch.sections.some(([k])=>W[chId+':'+k]>0);cb.checked=on;cb.indeterminate=on&&ch.sections.some(([k])=>W[chId+':'+k]===0&&ch.questions.some(q=>q.s===k&&q.ty!=='drill'));};
 const build=()=>{const N=Math.max(1,Math.min(60,+$('hn').value||15)),LP=+$('hl').value/100,core=$('hcore').checked;
  const secs=Object.keys(W).filter(id=>W[id]>0);if(!secs.length){$('prev').innerHTML=errBox('Tick at least one chapter (or turn up a topic) first.');return;}
  const U={};secs.forEach(id=>{const [c,k]=id.split(':');U[id]=shuffle(unitsOf(CHM[c],k,core));});
  const tot=secs.reduce((a,id)=>a+W[id],0);let tg=secs.map(id=>({id,t:N*W[id]/tot}));tg.forEach(x=>{x.n=Math.floor(x.t);x.r=x.t-x.n;});let left=N-tg.reduce((a,x)=>a+x.n,0);tg.sort((a,b)=>b.r-a.r).forEach(x=>{if(left>0){x.n++;left--;}});
  const out=[];let spare=0;
  const take=(id,n)=>{const us=U[id];let got=0;const wantL=Math.round(n*LP);let gl=0;const pick=u=>{us.splice(us.indexOf(u),1);out.push(...u.keys);got+=u.keys.length;if(u.long)gl++;};
   while(got<n&&us.length){const needL=gl<wantL,room=n-got,fit=us.filter(x=>x.keys.length<=room);let u=fit.find(x=>x.long===needL)||fit[0];if(!u){if(got>0||room<2)break;u=us.slice().sort((x,y)=>x.keys.length-y.keys.length)[0];if(u.keys.length>room+2)break;}pick(u);}return n-got;};
  tg.forEach(x=>spare+=Math.max(0,take(x.id,x.n)));
  for(const id of shuffle(secs)){if(spare<=0)break;spare=take(id,spare);}
  picked=[...new Set(out)].sort((x,y)=>ORD[x]-ORD[y]);showPrev();};
 const showPrev=()=>{if(mode!=='mix'){$('prev').innerHTML='';sum();return;}if(!picked.length){$('prev').innerHTML='';sum();return;}
  const bySec={};picked.forEach(k=>{const [c]=k.split('/'),q=QM[k];const id=c+':'+q.s;(bySec[id]=bySec[id]||[]).push(k);});
  const total=picked.length;
  $('prev').innerHTML=`<h4>Preview</h4><div class="dist">${Object.entries(bySec).map(([id,ks])=>{const [c,k]=id.split(':');const sn=CHM[c].sections.find(x=>x[0]===k)[1];return`<div class="brow"><span>${esc(CHM[c].code)} · ${esc(sn)}</span><div class="t"><i style="width:${ks.length/total*100}%"></i></div><b>${ks.length}</b></div>`}).join('')}</div>
  <ol class="pvl">${picked.map(k=>{const q=QM[k],c=k.split('/')[0];return`<li><span class="tag">${esc(CHM[c].code)}</span> ${q.part?`<b>${esc(q.part)}</b> `:''}${esc(plain(q.p)).slice(0,120)} <small>[${E.N(q)}] ${isLong(q)?'long':'short'}${q.x?' · Extended':''}</small> <button type="button" class="lnk" data-swap="${k}">Swap</button> <button type="button" class="lnk" data-rm="${k}">Remove</button></li>`}).join('')}</ol>
  <div class="acts"><button type="button" class="btn g sm" id="again">Reshuffle</button></div>`;
  $('again').onclick=build;sum();};
 const handPick=()=>{const cc=CHM[$('hc').value];$('qp').innerHTML=cc.sections.map(([k,n])=>{const qs=cc.questions.filter(q=>q.s===k&&q.ty!=='drill');if(!qs.length)return'';return`<fieldset><legend><label><input type="checkbox" data-sec="${k}"> ${esc(n)}</label></legend>${qs.map(q=>{const key=cc.id+'/'+q.id;return`<label class="qpick"><input type="checkbox" value="${key}" data-s="${k}" ${hand.has(key)?'checked':''}><span>${q.part?`<b>${esc(q.part)}</b> `:''}${esc(plain(q.p)).slice(0,110)} <small>[${E.N(q)}] ${isLong(q)?'long':'short'}${q.x?' · Extended':''}${q.xt?' · Extra (not examinable)':''}</small></span></label>`}).join('')}</fieldset>`}).join('');sum();};
 handPick();$('hc').onchange=handPick;$('hx').onclick=()=>el.innerHTML='';
 el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;el.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('mixp').hidden=mode!=='mix';$('handp').hidden=mode!=='hand';showPrev();});
 el.addEventListener('input',e=>{const t=e.target;if(t.dataset.w){setW(t.dataset.w,+t.value);syncCh(t.dataset.w.split(':')[0]);sum();}if(t.id==='hl')$('hlo').textContent=t.value+'%';});
 el.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.wch){const ch=CHM[t.dataset.wch];ch.sections.forEach(([k])=>setW(ch.id+':'+k,t.checked&&ch.questions.some(q=>q.s===k&&q.ty!=='drill')?(W[ch.id+':'+k]||1):0));sum();}
  if(t.dataset.sec){el.querySelectorAll(`[data-s="${t.dataset.sec}"]`).forEach(i=>{i.checked=t.checked;t.checked?hand.add(i.value):hand.delete(i.value);});sum();}
  else if(t.closest('.qpick')){t.checked?hand.add(t.value):hand.delete(t.value);sum();}});
 el.addEventListener('click',e=>{const t=e.target;
  if(t.dataset.rm){picked=picked.filter(k=>k!==t.dataset.rm);showPrev();}
  if(t.dataset.swap){const k=t.dataset.swap,q=QM[k],c=k.split('/')[0];const cand=shuffle(CHM[c].questions.filter(x=>x.s===q.s&&x.ty!=='drill'&&!x.xt&&!x.grp&&isLong(x)===isLong(q)&&!picked.includes(c+'/'+x.id)));if(!cand.length)return E.toast('No other question of that kind in this topic');picked=picked.map(x=>x===k?c+'/'+cand[0].id:x);showPrev();}});
 el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const n=+b.dataset.r,all=[...el.querySelectorAll('.qpick input')];all.forEach(i=>{i.checked=false;hand.delete(i.value);});shuffle(all).slice(0,n).forEach(i=>{i.checked=true;hand.add(i.value);});sum();});
 $('gen').onclick=build;
 $('weak').onclick=async()=>{$('weak').disabled=true;try{const st=await B.students(c.id);const ca=await B.classAttempts(st.map(x=>x.id));const m=sectionStats(ca);
  let chs=CHS.filter(ch=>ch.sections.some(([k])=>W[ch.id+':'+k]>0));if(!chs.length)chs=CHS.filter(ch=>ch.sections.some(([k])=>m[ch.id+'|'+k]));if(!chs.length){E.toast('No class answers yet: tick the chapters you want instead.');return;}
  chs.forEach(ch=>{ch.sections.forEach(([k])=>{if(!ch.questions.some(q=>q.s===k&&q.ty!=='drill'))return;const v=m[ch.id+'|'+k];setW(ch.id+':'+k,v&&v.n>=3?Math.max(1,Math.min(5,Math.round(1+4*(1-v.s/v.n)))):2);});syncCh(ch.id);});sum();E.toast('Weights set: weaker topics get more questions');}catch(x){E.toast(x.message);}finally{$('weak').disabled=false;}};
 sum();
 $('hwf').onsubmit=async e=>{e.preventDefault();const ks=chosen();if(!ks.length)return $('hm').innerHTML=errBox(mode==='mix'?'Press "Build homework" first.':'Choose at least one question.');
  const cs=[...new Set(ks.map(k=>k.split('/')[0]))];const single=cs.length===1;
  try{await B.createHomework({class_id:c.id,title:$('ht').value.trim()||'Homework',chapter:single?cs[0]:'mix',question_ids:single?ks.map(k=>k.slice(cs[0].length+1)):ks,due_at:$('hd').value?new Date($('hd').value).toISOString():null});E.toast('Homework set');classView(c);}catch(x){$('hm').innerHTML=errBox(x);}};};

const hwResults=async hid=>{busy(app);let cs,h,c,st,ss,as;
 try{cs=await B.classes();for(const x of cs){const l=await B.classHomework(x.id);h=l.find(y=>y.id===hid);if(h){c=x;break;}}if(!h)throw new Error('Homework not found.');[st,ss,as]=await Promise.all([B.students(c.id),B.submissionsFor(hid),B.hwAttempts(hid)]);}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}</div></section>`;return;}
 const P=isPers(h);let ca=[];if(P){try{ca=await B.classAttempts(st.map(x=>x.id));}catch(e){}}
 const QS={};const qsOf=u=>QS[u]||(QS[u]=virtCh(P?persPick(h,u,ca):hwItems(h)).questions);
 const items=P?[]:hwItems(h),qs=P?[]:virtCh(items).questions,S=Object.fromEntries(ss.map(s=>[s.user_id,s]));
 const totOf=u=>qsOf(u).reduce((a,q)=>a+E.N(q),0);const total=P?hwCount(h):qs.reduce((a,q)=>a+E.N(q),0);
 const score=u=>as.filter(a=>a.user_id===u).reduce((t,a)=>t+(a.teacher_got??a.got),0);
 const rows=st.map(s=>{const sub=S[s.id],late=sub&&h.due_at&&new Date(sub.submitted_at)>new Date(h.due_at);return{s,sub,late,sc:score(s.id),tot:P?totOf(s.id):total};});
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Dashboard</a><h1>${esc(h.title)}</h1><p>${esc(c.name)} · ${dueText(h.due_at)} · ${P?`personalised: about ${hwCount(h)} questions per student`:`${qs.length} questions, ${total} marks`}</p></div><div class="bigscore">${ss.length}<span>/${st.length} handed in</span></div></div></section>
 <section class="band"><div class="wrap"><div class="acts"><button class="btn g sm" id="csv">Copy as spreadsheet</button><button class="btn g sm" id="del">Delete homework</button></div>
 <div class="tw"><table class="rt stack"><thead><tr><th>Student</th><th>Status</th><th>Score</th><th>%</th><th>Handed in</th></tr></thead><tbody>${rows.map(r=>`<tr class="clk" data-u="${esc(r.s.id)}" tabindex="0"><td><b>${esc(r.s.full_name||'(no name)')}</b></td><td>${r.sub?(r.late?'<span class="tag late">Late</span>':'<span class="tag ok">Done</span>'):as.some(a=>a.user_id===r.s.id)?'<span class="tag">Started</span>':'<span class="tag no">Not started</span>'}</td><td>${r.sub||as.some(a=>a.user_id===r.s.id)?`${r.sc}/${r.tot}`:''}</td><td>${r.sub?Math.round(r.sc/r.tot*100)+'%':''}</td><td>${r.sub?when(r.sub.submitted_at):''}</td></tr>`).join('')}</tbody></table></div>
 ${P?'<p class="note" style="margin-top:20px">Each student had their own questions. Click a student to see theirs.</p>':`<h3 style="margin-top:28px">Question by question</h3><div class="qbars">${qs.map(q=>{const a=as.filter(x=>x.chapter===q._ch&&x.question_id===q._id),of=E.N(q),avg=a.length?a.reduce((t,x)=>t+(x.teacher_got??x.got),0)/(a.length*of):0;return`<div class="brow"><span>${esc(plain(q.p)).slice(0,70)}</span><div class="t"><i style="width:${avg*100}%"></i></div><b>${a.length?Math.round(avg*100)+'%':'–'}</b></div>`}).join('')}</div>`}
 <div id="det"></div></div></section>`;
 $('csv').onclick=()=>copyTSV([['Student','Status','Score','Out of','Percent','Handed in'],...rows.map(r=>[r.s.full_name,r.sub?(r.late?'Late':'Done'):'Not handed in',r.sc,r.tot,r.sub?Math.round(r.sc/r.tot*100):'',r.sub?new Date(r.sub.submitted_at).toLocaleString():''])]);
 $('del').onclick=async()=>{if($('del').dataset.sure){await B.deleteHomework(hid);location.hash='#home';}else{$('del').dataset.sure=1;$('del').textContent='Click again to delete for everyone';}};
 const show=u=>{const s=st.find(x=>x.id===u),mine=as.filter(a=>a.user_id===u);$('det').innerHTML=`<h3 style="margin-top:28px">${esc(s.full_name)}'s answers</h3>${qsOf(u).map(q=>{const a=mine.find(x=>x.chapter===q._ch&&x.question_id===q._id);if(!a)return`<div class="ansc"><p class="aq">${esc(plain(q.p))}</p><p class="note">Not answered</p></div>`;
  if(a.answer&&(a.answer.text||a.answer.img))return answerCard(a,s.full_name);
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
 ${classHeat(ca,st)}
 <h3>Activity (whole class)</h3>${activityHtml(ca)}
 <h3>Mastery by topic</h3><p class="note">Average first-try score for each topic. Red topics are the ones to reteach.</p>${masteryHtml(ca,true,st.length)}
 <h3>Most-missed questions</h3>${missedHtml(ca,10)}`;};
/* ---------- student profile (teacher report and the student's own "My progress") ---------- */
const real=list=>list.filter(a=>a.first_try&&a.kind!=='f');
const avgOf=l=>l.length?l.reduce((s,a)=>s+mark(a),0)/l.length:null;
const SUBC={Biology:'var(--bio)',Chemistry:'#ff8a3d',Physics:'#5b8cff'};
const examinable=c=>c.questions.filter(q=>!q.xt&&!isDrill(q));
const heatHtml=(list,link)=>{const m=sectionStats(real(list));return SUBJ.map(([sn])=>{const cs=CHS.filter(c=>subjOf(c)===sn);if(!cs.length)return'';
 return`<div class="hm"><h4>${esc(sn)}</h4>${cs.map(c=>`<div class="hmr"><a ${link?`href="#ch-${esc(c.id)}"`:''} class="hmc" title="${esc(c.title)}">${esc(c.code)}</a><div class="hmt">${c.sections.map(([k,n])=>{const v=m[c.id+'|'+k],p=v?v.s/v.n:null;return`<span class="ht ${p==null?'none':pctCls(p)}" title="${esc(secName(c.code,n))}: ${p==null?'not tried yet':pctTxt(p)+' ('+v.n+' answered)'}">${p==null?'':Math.round(p*100)}</span>`;}).join('')}</div></div>`).join('')}</div>`;}).join('')+`<div class="hml"><span class="ht hi"></span> 75%+ <span class="ht mid"></span> 50–74% <span class="ht lo"></span> below 50% <span class="ht none"></span> not tried yet</div>`;};
const subjHtml=list=>{const r=real(list);return`<div class="sbars">${SUBJ.map(([sn])=>{const cs=CHS.filter(c=>subjOf(c)===sn);if(!cs.length)return'';const ids=new Set(cs.map(c=>c.id));const l=r.filter(a=>ids.has(a.chapter));const tot=cs.reduce((s,c)=>s+examinable(c).length,0);const done=new Set(l.filter(a=>{const q=QM[a.chapter+'/'+a.question_id];return q&&!q.xt&&!isDrill(q);}).map(a=>a.chapter+'/'+a.question_id)).size;const p=avgOf(l);
 return`<div class="sb"><b style="color:${SUBC[sn]||'inherit'}">${esc(sn)}</b><div class="sbl"><span>Score</span><div class="mbar"><i class="${pctCls(p)}" style="width:${p==null?0:Math.max(4,p*100)}%"></i></div><em>${pctTxt(p)}</em></div><div class="sbl"><span>Coverage</span><div class="mbar"><i style="width:${tot?Math.max(done?3:0,done/tot*100):0}%;background:${SUBC[sn]}"></i></div><em>${done}/${tot}</em></div></div>`;}).join('')}</div>`;};
const secName=(code,n)=>/^[A-Z]\d/.test(n)?n:code+' '+n;
const secList=list=>{const m=sectionStats(real(list));return Object.entries(m).filter(([,v])=>v.n>=3).map(([k,v])=>{const[ch,s]=k.split('|');const c=CHM[ch];const sec=c&&c.sections.find(x=>x[0]===s);const nm=sec?sec[1]:s;return{ch,code:c?c.code:ch,name:nm,full:secName(c?c.code:ch,nm),p:v.s/v.n,n:v.n};});};
const trendHtml=list=>{const W=10,m0=monday();const wk=Array.from({length:W},(_,i)=>{const s=new Date(m0-(W-1-i)*7*864e5),e=new Date(+s+7*864e5);const l=list.filter(a=>{const t=new Date(a.created_at);return t>=s&&t<e;});return{s,n:l.length,p:avgOf(real(l))};});const mx=Math.max(5,...wk.map(w=>w.n));
 const X=i=>44+i*((300-44)/(W-1)),Yn=n=>150-n/mx*110,Yp=p=>150-p*110;const pts=wk.map((w,i)=>w.p==null?null:[X(i),Yp(w.p)]);let path='';pts.forEach((p,i)=>{if(!p)return;path+=(path&&pts[i-1]?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)+' ';});
 return`<svg class="trend" viewBox="0 0 360 196" role="img" aria-label="Questions answered and first-try score for each of the last ${W} weeks">${[0,0.5,1].map(f=>`<line x1="30" x2="312" y1="${150-f*110}" y2="${150-f*110}" stroke="#dde7e3"/><text x="318" y="${154-f*110}" font-size="10" fill="currentColor" font-family="Inter">${f*100}%</text>`).join('')}
 ${wk.map((w,i)=>`<rect x="${X(i)-9}" y="${Yn(w.n)}" width="18" height="${150-Yn(w.n)}" rx="3" fill="#cfe5dd"><title>Week of ${w.s.toLocaleDateString([],{day:'numeric',month:'short'})}: ${w.n} answers, ${pctTxt(w.p)}</title></rect>${i%2===W%2?'':`<text x="${X(i)}" y="166" text-anchor="middle" font-size="10" fill="currentColor" font-family="Inter">${w.s.toLocaleDateString([],{day:'numeric',month:'short'})}</text>`}`).join('')}
 <text x="4" y="40" font-size="10" fill="currentColor" font-family="Inter">${mx}</text><text x="4" y="154" font-size="10" fill="currentColor" font-family="Inter">0</text>
 <path d="${path}" fill="none" stroke="var(--ink,#0b2e33)" stroke-width="2.5"/>${pts.map(p=>p?`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--ink,#0b2e33)"/>`:'').join('')}
 <text x="30" y="188" font-size="10" fill="currentColor" font-family="Inter">Bars: answers per week (left). Line: first-try score (right).</text></svg>`;};
const skillHtml=list=>{const g={};real(list).forEach(a=>{const q=QM[a.chapter+'/'+a.question_id];if(!q||!q.cw)return;(g[q.cw]=g[q.cw]||[]).push(a);});const rows=Object.entries(g).filter(([,l])=>l.length>=2).map(([k,l])=>[k,avgOf(l),l.length]).sort((a,b)=>b[2]-a[2]).slice(0,8);
 const lo=real(list).filter(a=>a.kind==='l'),sh=real(list).filter(a=>a.kind!=='l');
 if(!rows.length)return'<p class="note">Not enough answers yet.</p>';
 return`<div class="mch">${rows.map(([k,p,n])=>`<div class="mrow"><span>${esc(k)} questions</span><div class="mbar"><i class="${pctCls(p)}" style="width:${Math.max(4,p*100)}%"></i></div><b class="${pctCls(p)}">${pctTxt(p)}</b><small>${n} answered</small></div>`).join('')}
 <div class="mrow"><span>Short answers overall</span><div class="mbar"><i class="${pctCls(avgOf(sh))}" style="width:${Math.max(4,(avgOf(sh)||0)*100)}%"></i></div><b class="${pctCls(avgOf(sh))}">${pctTxt(avgOf(sh))}</b><small>${sh.length} answered</small></div>
 <div class="mrow"><span>Long, written answers</span><div class="mbar"><i class="${pctCls(avgOf(lo))}" style="width:${Math.max(4,(avgOf(lo)||0)*100)}%"></i></div><b class="${pctCls(avgOf(lo))}">${pctTxt(avgOf(lo))}</b><small>${lo.length} answered</small></div></div>`;};
const summaryText=(name,list,hwStat,you)=>{const first=you?'You':(name||'This student').split(' ')[0],has=you?'have':'has';const r=real(list),p=avgOf(r),wk=list.filter(a=>new Date(a.created_at)>=new Date(Date.now()-14*864e5)).length;const secs=secList(list).sort((a,b)=>b.p-a.p);const best=secs.filter(s=>s.p>=0.75).slice(0,2),weak=secs.filter(s=>s.p<0.6).slice(-2).reverse();
 if(!list.length)return`${first} ${has} not answered any questions yet.${you?' Start with any chapter and this page will fill in.':''}`;
 const g={};r.forEach(a=>{const q=QM[a.chapter+'/'+a.question_id];if(q&&q.cw)(g[q.cw]=g[q.cw]||[]).push(a);});const cw=Object.entries(g).filter(([,l])=>l.length>=4).map(([k,l])=>[k,avgOf(l)]).sort((a,b)=>a[1]-b[1]);
 let t=`${first} ${has} answered ${list.length} question${list.length>1?'s':''}`+(p!=null?`, with an average first-try score of ${pctTxt(p)}`:'')+'. ';
 t+=wk>=40?'Very active over the last two weeks. ':wk>=10?'Working steadily over the last two weeks. ':wk>0?'Only a little activity in the last two weeks. ':'No activity in the last two weeks. ';
 if(best.length)t+=`Strongest in ${best.map(s=>s.full).join(' and ')}. `;
 if(weak.length)t+=`${you?'Work more on':'Needs more work on'} ${weak.map(s=>s.full).join(' and ')}. `;
 if(cw.length&&cw[0][1]<0.6)t+=`"${cw[0][0]}" questions are the weakest question type (${pctTxt(cw[0][1])}). `;
 if(hwStat&&hwStat.set){t+=`Homework: ${hwStat.done} of ${hwStat.set} handed in${hwStat.late?`, ${hwStat.late} late`:''}${hwStat.missing?`, ${hwStat.missing} missing`:''}. `;}
 return t.trim();};
const nextHtml=(list,link)=>{const s=secList(list).sort((a,b)=>a.p-b.p).filter(x=>x.p<0.75).slice(0,4);const m=sectionStats(real(list));const untried=[];CHS.forEach(c=>c.sections.forEach(([k,n])=>{if(!m[c.id+'|'+k]&&untried.length<3&&real(list).some(a=>a.chapter===c.id))untried.push({ch:c.id,code:c.code,name:n,full:secName(c.code,n)});}));
 if(!s.length&&!untried.length)return'<p class="note">Nothing urgent: keep practising across all topics.</p>';
 return`<ul class="nxt">${s.map(x=>`<li><span class="pc ${pctCls(x.p)}">${pctTxt(x.p)}</span><span><b>${esc(x.full)}</b>: practise again, aiming for full marks on the first try.</span>${link?`<a class="btn g sm" href="#ch-${esc(x.ch)}">Practise ›</a>`:''}</li>`).join('')}${untried.map(x=>`<li><span class="pc">new</span><span><b>${esc(x.full)}</b>: not tried yet.</span>${link?`<a class="btn g sm" href="#ch-${esc(x.ch)}">Start ›</a>`:''}</li>`).join('')}</ul>`;};
const hwStatOf=(hws,subsS)=>{const S=Object.fromEntries(subsS.map(s=>[s.homework_id,s]));let done=0,late=0,missing=0;hws.forEach(h=>{const s=S[h.id];if(s){done++;if(h.due_at&&new Date(s.submitted_at)>new Date(h.due_at))late++;}else if(h.due_at&&new Date(h.due_at)<new Date())missing++;});return{set:hws.length,done,late,missing,S};};
const profileBody=({name,list,hws,subsS,teacher,uid})=>{const xp=xpOf(list),w=weekly(list),r=real(list),avg=avgOf(r),hs=hwStatOf(hws,subsS);const byMode=m=>list.filter(a=>a.mode===m);const ex=byMode('exam');const fast=list.filter(a=>a.kind==='f').length;
 const secs=secList(list).sort((a,b)=>b.p-a.p);const best=secs.filter(s=>s.p>=0.75).slice(0,5);const weak=secs.filter(s=>s.p<0.6).sort((a,b)=>a.p-b.p).slice(0,5);
 return`<div class="psum"><p>${esc(summaryText(name,list,hs,!teacher))}</p></div>
 <div class="kpis"><div><b>${list.length}</b><span>questions answered</span></div><div><b class="${pctCls(avg)}">${pctTxt(avg)}</b><span>average first-try score</span></div><div><b>${w.hp}${w.week.hp?` <small>(+${w.week.hp} this week)</small>`:''}</b><span>house points: Term ${w.term.n}</span></div><div><b>${hs.set?`${hs.done}/${hs.set}`:'–'}</b><span>homework handed in${hs.late?` · ${hs.late} late`:''}${hs.missing?` · ${hs.missing} missing`:''}</span></div><div><b>${esc(LV[level(xp)][2])} ${xp}</b><span>aura · ${esc(LV[level(xp)][1])}</span></div>${teacher?`<div><b class="${fast?'lo':''}">${fast}</b><span>answers too fast to count</span></div>`:''}</div>
 <h3>Subjects</h3><p class="note">Score = average first-try mark. Coverage = examinable questions tried at least once.</p>${subjHtml(list)}
 <h3>Topic map</h3><p class="note">Each square is one topic in the chapter. Hover or tap for details.</p>${heatHtml(list,!teacher)}
 <div class="two"><div><h3>Strengths</h3>${best.length?`<ul class="sw">${best.map(s=>`<li><span class="pc hi">${pctTxt(s.p)}</span>${esc(s.full)}</li>`).join('')}</ul>`:'<p class="note">Topics scoring 75% or more (with at least 3 answers) will show here.</p>'}</div>
 <div><h3>To improve</h3>${weak.length?`<ul class="sw">${weak.map(s=>`<li><span class="pc ${pctCls(s.p)}">${pctTxt(s.p)}</span>${esc(s.full)}</li>`).join('')}</ul>`:'<p class="note">No weak topics so far (below 60% with at least 3 answers).</p>'}</div></div>
 <h3>Progress over time</h3>${trendHtml(list)}
 <h3>Question types</h3><p class="note">How well ${teacher?'this student handles':'you handle'} each command word.</p>${skillHtml(list)}
 <h3>${teacher?'Suggested next steps':'What to practise next'}</h3>${nextHtml(list,!teacher)}
 <h3>Exam practice</h3>${ex.length?`<p>${ex.length} exam-style questions answered, first-try score <b class="${pctCls(avgOf(real(ex)))}">${pctTxt(avgOf(real(ex)))}</b>.</p>`:'<p class="note">No exam practice yet.</p>'}
 <h3>Homework</h3>${hws.length?`<div class="tw"><table class="rt stack"><thead><tr><th>Homework</th><th>Due</th><th>Status</th><th>Score</th></tr></thead><tbody>${hws.map(h=>{const s=hs.S[h.id],late=s&&h.due_at&&new Date(s.submitted_at)>new Date(h.due_at),over=!s&&h.due_at&&new Date(h.due_at)<new Date();return`<tr><td>${esc(h.title)}</td><td>${dueText(h.due_at)}</td><td>${s?(late?'<span class="tag late">Late</span>':'<span class="tag ok">Done</span>'):over?'<span class="tag late">Missing</span>':'<span class="tag no">Not yet</span>'}</td><td>${s?`${s.score}/${s.total}`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="note">No homework set yet.</p>'}
 <h3>Activity in the last 4 weeks</h3>${activityHtml(list)}
`;};
const studentReport=async uid=>{busy(app);let cs,stu,c,list,subsS,hws=[];
 try{cs=await B.classes();for(const x of cs){const l=await B.students(x.id);const f=l.find(s=>s.id===uid);if(f){stu=f;c=x;break;}}if(!stu)throw new Error('Student not found in your classes.');[list,subsS,hws]=await Promise.all([B.studentAttempts(uid),B.studentSubmissions(uid),B.classHomework(c.id)]);hws=hws.filter(h=>!isCh(h));}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}</div></section>`;return;}
 let N=null,AR=null;try{[N,AR]=await Promise.all([B.notes(uid),B.studentResults(uid)]);}catch(e){}
 const last=list.length?list[list.length-1].created_at:null;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back noprint">← ${esc(c.name)}</a><h1>${esc(stu.full_name||'Student')}</h1><p>${esc(c.name)} · last active ${when(last)} · report made ${new Date().toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'})}</p></div><div class="noprint acts"><button class="btn p" id="prt">Print or save as PDF</button><button class="btn g" id="frc">Download full record</button></div></div></section>
 <section class="band"><div class="wrap prof" id="pbx">${profileBody({name:stu.full_name,list,hws,subsS,teacher:true,uid})}<h3>Assessments</h3>${AR?resultsHtml(AR,true):migBox}${N?notesHtml(N,stu):''}</div></section>`;
 $('prt').onclick=()=>window.print();$('frc').onclick=()=>fullRecord(stu,list,hws,subsS,AR,N);
 if(N){bindNotes($('pbx'),stu,()=>studentReport(uid),{list,hws,subsS,AR:AR||[],N});let old='';try{old=localStorage.getItem('ion-note-'+uid)||'';}catch(e){}if(old&&$('nb')&&!$('nb').value){$('nb').value=old;try{localStorage.removeItem('ion-note-'+uid);}catch(e){}}}};
const myProgress=async()=>{engineOpen=false;busy(app);let list,hws=[],subsS=[],MR=[];
 try{[list,hws,subsS,MR]=await Promise.all([B.myAttempts(),B.myHomework(me.class_id),B.mySubmissions(),B.myResults().catch(()=>[])]);hws=hws.filter(h=>!isCh(h));}catch(e){app.innerHTML=errBox(e);return;}
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>My progress</h1><p>Your strengths, the topics to work on and how you are improving.</p></div></div></section>
 <section class="band"><div class="wrap prof">${profileBody({name:me.full_name,list,hws,subsS,teacher:false,uid:me.id})}<h3>Test results</h3>${resultsHtml(MR,false)}</div></section>`;};
const classHeat=(ca,st)=>{const by={};real(ca).forEach(a=>{const k=a.user_id+'|'+a.chapter;(by[k]=by[k]||[]).push(a);});const chs=CHS.filter(c=>real(ca).some(a=>a.chapter===c.id));if(!chs.length||!st.length)return'';
 return`<h3>Class topic map</h3><p class="note">Each student's first-try score in each chapter. Click a name for the full report.</p><div class="tw"><table class="chm"><thead><tr><th>Student</th>${chs.map(c=>`<th title="${esc(c.title)}">${esc(c.code)}</th>`).join('')}</tr></thead><tbody>${st.map(s=>`<tr><td><a href="#st-${esc(s.id)}">${esc(s.full_name)}</a></td>${chs.map(c=>{const l=by[s.id+'|'+c.id]||[],p=avgOf(l);return`<td class="ht ${p==null?'none':pctCls(p)}" title="${esc(s.full_name)}, ${esc(c.code)}: ${p==null?'not tried':pctTxt(p)+' ('+l.length+')'}">${p==null?'':Math.round(p*100)}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;};

/* ---------- assessments (paper tests and mocks), notes and term reports ---------- */
const AKIND={mock:'Mock exam',test:'Topic test',quiz:'Quiz',practical:'Practical',other:'Other'};
const NKIND={prediction:'Predicted grade',note:'General note',classwork:'Classwork',behaviour:'Behaviour',assessment:'Assessment',parent:'Parent contact',report:'Term report'};
const DEFB=[['A*',80],['A',70],['B',60],['C',50],['D',40],['E',30],['F',20],['G',10]];
const bText=b=>(b&&b.length?b:DEFB).map(([g,m])=>g+': '+m).join(', ');
const bParse=t=>{const r=String(t||'').split(',').map(x=>x.split(':').map(y=>y.trim())).filter(x=>x[0]&&x[1]!==undefined&&!isNaN(+x[1])).map(([g,m])=>[g.slice(0,6),+m]).sort((a,b)=>b[1]-a[1]);return r.length?r:DEFB;};
const gradeOf=(p,b)=>{if(p==null||isNaN(p))return'';for(const[g,m]of(b&&b.length?b:DEFB))if(p*100>=m-1e-9)return g;return'U';};
const aMax=a=>(a.questions||[]).reduce((s,q)=>s+(+q.max||0),0);
const yearLbl=()=>{const y=new Date(CAL.yearStart).getFullYear();return y+'/'+String((y+1)%100).padStart(2,'0');};
const termLbl=(d=new Date())=>`Term ${termOf(d).n} ${yearLbl()}`;
const noMig=e=>/(relation|table).*(student_notes|assessment).*does not exist|could not find the table|schema cache/i.test(e&&e.message||'');
const migBox=`<p class="note warnb" style="display:block;padding:10px 12px">This part needs a one-time database update (migration v4). Ask Claude to run it, or paste <b>migration_v4.sql</b> into Supabase › SQL Editor and press Run.</p>`;
const dlCSV=(name,rows)=>{const t='﻿'+rows.map(r=>r.map(v=>{v=v==null?'':String(v);return/[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(',')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name.replace(/[^\w .-]+/g,'').trim()+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);};
const qTopic=q=>q.t&&CHM[q.t]?CHM[q.t].code:'';
const autoComment=(name,a,r,all)=>{const first=(name||'').split(' ')[0]||'This student';if(!r||r.absent)return`${first} was absent.`;const Q=a.questions||[],mx=aMax(a);if(!mx||r.total==null)return'';const p=r.total/mx,g=gradeOf(p,a.boundaries);
 const done=all.filter(x=>!x.absent&&x.total!=null);const cavg=done.length?done.reduce((s,x)=>s+x.total,0)/done.length/mx:null;
 let t=`${first} scored ${+r.total.toFixed(1)}/${mx} (${Math.round(p*100)}%${g?', grade '+g:''}). `;
 if(Q.length>1&&r.marks&&r.marks.length){const fr=Q.map((q,i)=>({q,i,f:(+r.marks[i]||0)/(+q.max||1),lost:(+q.max||0)-(+r.marks[i]||0)}));
  const str=fr.filter(x=>x.f>=0.8&&+x.q.max>0).sort((a,b)=>b.q.max-a.q.max).slice(0,2);const wk=fr.filter(x=>x.f<0.5&&x.lost>0).sort((a,b)=>b.lost-a.lost).slice(0,2);
  const lab=x=>x.q.l+(qTopic(x.q)?' ('+qTopic(x.q)+')':'');
  if(str.length)t+=`Strong answers on ${str.map(lab).join(' and ')}. `;
  if(wk.length)t+=`Lost most marks on ${wk.map(lab).join(' and ')}. `;
  const tp={};fr.forEach(x=>{const k=qTopic(x.q);if(!k)return;(tp[k]=tp[k]||{g:0,m:0});tp[k].g+=(+r.marks[x.i]||0);tp[k].m+=(+x.q.max||0);});const tw=Object.entries(tp).filter(([,v])=>v.m>=4&&v.g/v.m<0.5).map(([k])=>k);if(tw.length)t+=`Revise ${tw.join(', ')}. `;}
 if(cavg!=null&&done.length>2){const d=p-cavg;t+=Math.abs(d)<0.05?'In line with the class average. ':d>0?`Above the class average (${Math.round(cavg*100)}%). `:`Below the class average (${Math.round(cavg*100)}%). `;}
 return t.trim();};
const assessTab=async(c,st,tb)=>{let L;try{L=await B.assessments(c.id);}catch(e){tb.innerHTML=noMig(e)?migBox:errBox(e);return;}
 const res=await Promise.all(L.map(a=>B.results(a.id).catch(()=>[])));
 tb.innerHTML=`<div class="acts"><button class="btn p" id="nas">Add an assessment</button></div><div id="asf"></div>
 <p class="note">Record marks from paper tests, mock exams and practicals. Totals, percentages, grades, class statistics and draft comments are worked out for you, and every result is saved to each student's profile.</p>
 <div class="hwl">${L.map((a,k)=>{const r=res[k].filter(x=>!x.absent&&x.total!=null),mx=aMax(a),av=r.length&&mx?Math.round(r.reduce((s,x)=>s+x.total,0)/r.length/mx*100):null;return`<a class="hwc" href="#as-${esc(a.id)}"><b>${esc(a.title)}</b><span>${esc(AKIND[a.kind]||a.kind)}${a.held_on?' · '+new Date(a.held_on).toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'}):''} · ${(a.questions||[]).length} question${(a.questions||[]).length===1?'':'s'} · ${mx} marks</span><em>${r.length}/${st.length} marked${av!=null?` · average ${av}%`:''}${a.released?' · visible to students':''}</em></a>`;}).join('')||'<p class="note">No assessments yet.</p>'}</div>`;
 $('nas').onclick=()=>assessForm(c,$('asf'));};
const assessForm=(c,el,a)=>{const Q=a?a.questions.map(q=>({...q})):[{l:'Q1',max:''},{l:'Q2',max:''},{l:'Q3',max:''}];
 const chOpts=t=>`<option value="">(no topic)</option>${CHS.map(ch=>`<option value="${esc(ch.id)}" ${t===ch.id?'selected':''}>${esc(ch.code+' '+ch.title)}</option>`).join('')}`;
 const rows=()=>Q.map((q,i)=>`<tr><td><input data-k="l" data-i="${i}" value="${esc(q.l)}" maxlength="12" style="width:6em"></td><td><input data-k="max" data-i="${i}" type="number" min="0" max="200" step="0.5" value="${esc(q.max)}" style="width:6em"></td><td><select data-k="t" data-i="${i}">${chOpts(q.t)}</select></td><td><button type="button" class="btn g sm" data-del="${i}" aria-label="Remove ${esc(q.l)}">✕</button></td></tr>`).join('');
 el.innerHTML=`<form class="hwf" id="af"><h3>${a?'Edit assessment':'New assessment'}</h3><div class="grid2"><label>Title<input id="at" maxlength="120" required value="${esc(a?a.title:'')}" placeholder="e.g. Mock exam Paper 4, Term 1"></label><label>Type<select id="ak">${Object.entries(AKIND).map(([k,n])=>`<option value="${k}" ${a&&a.kind===k?'selected':''}>${n}</option>`).join('')}</select></label><label>Date<input id="ad" type="date" value="${a&&a.held_on?a.held_on:new Date().toISOString().slice(0,10)}"></label><label>Grade boundaries (percentage)<input id="ab" value="${esc(bText(a&&a.boundaries))}"></label></div>
 <p class="note">Add each question with its maximum mark, or just one row called "Total" if you only record the total. Tag a topic to see which topics the class found hard. Grade boundaries are your own: change them to match the paper.</p>
 <div class="tw"><table class="rt"><thead><tr><th>Question</th><th>Max marks</th><th>Topic</th><th></th></tr></thead><tbody id="aq">${rows()}</tbody></table></div>
 <div class="acts"><button type="button" class="btn g sm" id="aq1">+ Add a question</button><button type="button" class="btn g sm" id="aq5">+ Add 5</button><button type="button" class="btn g sm" id="aqt">Just a total</button></div>
 <label class="chk"><input type="checkbox" id="ar" ${a&&a.released?'checked':''}> Let students see their own marks (they never see your comments)</label>
 <div class="acts"><button class="btn p">${a?'Save changes':'Create and enter marks'}</button><button type="button" class="btn g" id="ax">Cancel</button></div><div id="am" role="status"></div></form>`;
 const sync=()=>{el.querySelectorAll('#aq [data-k]').forEach(x=>{const q=Q[+x.dataset.i];if(q)q[x.dataset.k]=x.value;});};
 const redraw=()=>{$('aq').innerHTML=rows();};
 $('aq').onclick=e=>{const b=e.target.closest('[data-del]');if(b){sync();Q.splice(+b.dataset.del,1);redraw();}};
 $('aq1').onclick=()=>{sync();Q.push({l:'Q'+(Q.length+1),max:''});redraw();};$('aq5').onclick=()=>{sync();for(let k=0;k<5;k++)Q.push({l:'Q'+(Q.length+1),max:''});redraw();};
 $('aqt').onclick=()=>{Q.length=0;Q.push({l:'Total',max:''});redraw();};$('ax').onclick=()=>{el.innerHTML='';};
 $('af').onsubmit=async e=>{e.preventDefault();sync();const qs=Q.filter(q=>q.l.trim()).map(q=>({l:q.l.trim(),max:Math.max(0,+q.max||0),...(q.t?{t:q.t}:{})}));
  if(!qs.length||qs.some(q=>!q.max))return $('am').innerHTML=errBox('Give every question a maximum mark above 0.');
  const body={title:$('at').value.trim(),kind:$('ak').value,held_on:$('ad').value||null,questions:qs,boundaries:bParse($('ab').value),released:$('ar').checked};
  try{if(a){await B.updateAssessment(a.id,body);E.toast('Saved');assessView(a.id);}else{const r=await B.createAssessment({...body,class_id:c.id});location.hash='#as-'+r.id;}}catch(x){$('am').innerHTML=noMig(x)?migBox:errBox(x);}};};
const shrink=f=>new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',0.82));};im.onerror=()=>rej(new Error('Could not read '+f.name));im.src=u;});
const aiPanel=(el,a,st,RM,apply)=>{const Q=a.questions||[];
 if(!B.aiOn()){el.innerHTML=`<div class="hwf"><h3>✨ AI marking of paper scripts</h3><p>Photograph each student's script and the mark scheme. The AI reads the handwriting, marks every question against your mark scheme, fills in this grid and writes a comment. You check and change anything before saving.</p><p class="note">Ready to switch on. It needs an AI account with a little credit (about €0.05 per script, so about €1–1.50 for a class set). Ask Claude to turn it on when you are ready.</p></div>`;return;}
 el.innerHTML=`<div class="hwf"><h3>✨ AI marking${B.live?'':' <span class="tag no">demo: marks are simulated</span>'}</h3><div class="grid2"><label>Student<select id="ais">${st.map(s=>`<option value="${esc(s.id)}">${esc(s.full_name)}</option>`).join('')}</select></label><label>Photos of the student's script<input id="aif" type="file" accept="image/*" multiple capture="environment"></label><label>Mark scheme: photos (optional if you type it)<input id="aim" type="file" accept="image/*" multiple></label></div><label>Mark scheme as text (paste or type; kept for the next script)<textarea id="ait" class="tnote" rows="4" placeholder="Q1 (3): ... ; Q2 (2): ...">${esc(sessionStorage.getItem('ion-ms-'+a.id)||'')}</textarea></label>
 <div class="acts"><button type="button" class="btn p" id="aig">Mark this script</button><span class="note" id="aiw"></span></div><div id="aio"></div><p class="note">Photos go to the AI service for marking and are not stored by Ionaura. Always check the marks before saving.</p></div>`;
 $('ait').oninput=()=>{try{sessionStorage.setItem('ion-ms-'+a.id,$('ait').value);}catch(e){}};
 $('aig').onclick=async()=>{const fs=[...$('aif').files],ms=[...$('aim').files];if(!fs.length)return E.toast('Add at least one photo of the script.');if(!ms.length&&!$('ait').value.trim())return E.toast('Add the mark scheme (photos or text).');
  $('aig').disabled=true;$('aiw').textContent='Reading and marking… this can take up to a minute.';
  try{const[si,mi]=await Promise.all([Promise.all(fs.slice(0,16).map(shrink)),Promise.all(ms.slice(0,8).map(shrink))]);
   const r=await B.markScript({questions:Q.map(q=>({l:q.l,max:+q.max})),scheme:$('ait').value.trim(),schemeImages:mi,scriptImages:si});
   const u=$('ais').value;apply(u,r);$('aio').innerHTML=`<p><b>${esc(st.find(s=>s.id===u).full_name)}</b>: ${r.marks.reduce((t,m)=>t+m.mark,0)}/${aMax(a)} filled in below. Check, change anything you disagree with, then press <b>Save marks</b>.</p><ul class="sw">${r.marks.map(m=>`<li><b>${esc(m.q)}</b> ${m.mark} <span class="note">${esc(m.reason)}</span></li>`).join('')}</ul>`;
   $('aif').value='';const i=$('ais').selectedIndex;if(i<st.length-1)$('ais').selectedIndex=i+1;}
  catch(x){$('aio').innerHTML=errBox(x);}finally{$('aig').disabled=false;$('aiw').textContent='';}};};
const assessView=async aid=>{busy(app);let a,c,st,R;
 try{const cs=await B.classes();for(const x of cs){const l=await B.assessments(x.id);const f=l.find(y=>y.id===aid);if(f){a=f;c=x;break;}}if(!a)throw new Error('Assessment not found.');[st,R]=await Promise.all([B.students(c.id),B.results(aid)]);}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${noMig(e)?migBox:errBox(e)}</div></section>`;return;}
 const Q=a.questions||[],mx=aMax(a);const RM=Object.fromEntries(R.map(r=>[r.student_id,{...r,marks:[...(r.marks||[])]}]));st.forEach(s=>{if(!RM[s.id])RM[s.id]={assessment_id:aid,student_id:s.id,marks:[],total:null,absent:false,comment:''};});
 let dirty=false;
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back noprint" id="bk">← ${esc(c.name)}: assessments</a><h1>${esc(a.title)}</h1><p>${esc(AKIND[a.kind]||a.kind)}${a.held_on?' · '+new Date(a.held_on).toLocaleDateString([], {day:'numeric',month:'long',year:'numeric'}):''} · ${Q.length} question${Q.length===1?'':'s'} · ${mx} marks${a.released?' · students can see their marks':''}</p></div></div></section>
 <section class="band"><div class="wrap"><div id="ak"></div>
 <div class="acts noprint"><button class="btn p" id="sv">Save marks</button><button class="btn g sm" id="dc">Draft comments for everyone</button><button class="btn g sm" id="xl">Download spreadsheet</button><button class="btn g sm" id="cp">Copy for Excel</button><button class="btn g sm" id="ed">Edit questions</button><button class="btn g sm" id="aib">✨ AI marking</button><button class="btn g sm" id="fbk">Print feedback sheets</button><button class="btn g sm" id="pr">Print</button><button class="btn g sm" id="dl">Delete</button></div><div id="aed"></div><div id="aipn"></div><div id="fbsx" class="fbsx"></div>
 <p class="note noprint">Type marks in the boxes (Tab moves along the row). Leave a student blank if not marked yet. Totals, percentages and grades update as you type.</p>
 <div class="tw"><table class="rt mg" id="mg"><thead><tr><th>Student</th>${Q.map(q=>`<th title="${esc(q.l)}: ${q.max} marks${qTopic(q)?' · '+esc(qTopic(q)):''}">${esc(q.l)}<small>/${q.max}${qTopic(q)?' · '+esc(qTopic(q)):''}</small></th>`).join('')}<th>Total<small>/${mx}</small></th><th>%</th><th>Grade</th><th>Absent</th><th class="noprint"></th></tr></thead><tbody>${st.map(s=>{const r=RM[s.id];return`<tr data-s="${esc(s.id)}"><td><a href="#st-${esc(s.id)}"><b>${esc(s.full_name)}</b></a></td>${Q.map((q,i)=>`<td><input class="mk" data-i="${i}" type="number" inputmode="decimal" min="0" max="${q.max}" step="0.5" value="${r.marks[i]??''}" aria-label="${esc(s.full_name)} ${esc(q.l)}"></td>`).join('')}<td class="tt"></td><td class="pp"></td><td class="gg"></td><td><input type="checkbox" class="ab" ${r.absent?'checked':''} aria-label="${esc(s.full_name)} absent"></td><td class="noprint"><button type="button" class="btn g sm cm">Comment${r.comment?' ✓':''}</button></td></tr><tr class="cr" data-c="${esc(s.id)}" ${r.comment?'':'hidden'}><td colspan="${Q.length+6}"><textarea class="tnote" rows="2" maxlength="4000" placeholder="Comment for ${esc(s.full_name)}">${esc(r.comment||'')}</textarea></td></tr>`;}).join('')}</tbody><tfoot><tr><th>Class average</th>${Q.map((q,i)=>`<td class="fa" data-i="${i}"></td>`).join('')}<td class="fat"></td><td class="fap"></td><td colspan="3"></td></tr></tfoot></table></div>
 <h3>Questions the class found hardest</h3><div id="hq"></div></div></section>`;
 const recalc=()=>{const rows=[...app.querySelectorAll('#mg tbody tr[data-s]')];rows.forEach(tr=>{const r=RM[tr.dataset.s];r.absent=tr.querySelector('.ab').checked;const ins=[...tr.querySelectorAll('.mk')];let any=false,t=0;ins.forEach((x,i)=>{const v=x.value.trim();if(v===''){r.marks[i]=null;return;}let n=+v;if(isNaN(n))n=0;const m=+Q[i].max;if(n>m){n=m;x.value=m;}if(n<0){n=0;x.value=0;}r.marks[i]=n;any=true;t+=n;x.disabled=r.absent;});r.total=r.absent?null:any?t:null;const p=r.total==null?null:r.total/mx;
   tr.querySelector('.tt').textContent=r.absent?'absent':r.total==null?'':+r.total.toFixed(1);tr.querySelector('.pp').innerHTML=p==null?'':`<b class="${pctCls(p)}">${Math.round(p*100)}%</b>`;tr.querySelector('.gg').textContent=p==null?'':gradeOf(p,a.boundaries);});
  const done=Object.values(RM).filter(r=>!r.absent&&r.total!=null);const fq=Q.map((q,i)=>{const v=done.filter(r=>r.marks[i]!=null);return v.length?v.reduce((s,r)=>s+r.marks[i],0)/v.length/q.max:null;});
  app.querySelectorAll('.fa').forEach(td=>{const p=fq[+td.dataset.i];td.innerHTML=p==null?'':`<b class="${pctCls(p)}">${Math.round(p*100)}%</b>`;});const ca=done.length?done.reduce((s,r)=>s+r.total,0)/done.length:null;
  app.querySelector('.fat').textContent=ca==null?'':+ca.toFixed(1);app.querySelector('.fap').innerHTML=ca==null?'':`<b class="${pctCls(ca/mx)}">${Math.round(ca/mx*100)}%</b>`;
  const ps=done.map(r=>r.total/mx).sort((x,y)=>x-y);const gd={};done.forEach(r=>{const g=gradeOf(r.total/mx,a.boundaries);gd[g]=(gd[g]||0)+1;});
  $('ak').innerHTML=`<div class="kpis"><div><b>${done.length}/${st.length}</b><span>marked${Object.values(RM).filter(r=>r.absent).length?` · ${Object.values(RM).filter(r=>r.absent).length} absent`:''}</span></div><div><b class="${pctCls(ca==null?null:ca/mx)}">${ca==null?'–':Math.round(ca/mx*100)+'%'}</b><span>class average</span></div><div><b>${ps.length?Math.round(ps[ps.length-1]*100)+'% · '+Math.round(ps[0]*100)+'%':'–'}</b><span>highest · lowest</span></div><div><b style="font-size:18px">${Object.keys(gd).length?(a.boundaries&&a.boundaries.length?a.boundaries:DEFB).map(([g])=>g).concat('U').filter(g=>gd[g]).map(g=>`${esc(g)}: ${gd[g]}`).join(' · '):'–'}</b><span>grades</span></div></div>`;
  const hq=Q.map((q,i)=>({q,p:fq[i]})).filter(x=>x.p!=null&&Q.length>1).sort((x,y)=>x.p-y.p).slice(0,5);$('hq').innerHTML=hq.length?`<ol class="missed">${hq.map(x=>`<li><span class="pc ${pctCls(x.p)}">${Math.round(x.p*100)}%</span><span><b>${esc(x.q.l)}</b> (${x.q.max} marks)${qTopic(x.q)?' · '+esc(CHM[x.q.t].code+' '+CHM[x.q.t].title):''}${x.p<0.5?' · worth going over in class':''}</span></li>`).join('')}</ol>`:'<p class="note">Enter marks for individual questions to see this.</p>';};
 recalc();
 const mg=$('mg');mg.addEventListener('input',e=>{if(e.target.matches('.mk,.tnote'))dirty=true;if(e.target.matches('.tnote')){const id=e.target.closest('tr').dataset.c;RM[id].comment=e.target.value;}recalc();});mg.addEventListener('change',e=>{if(e.target.matches('.ab')){dirty=true;recalc();}});
 mg.addEventListener('click',e=>{const b=e.target.closest('.cm');if(!b)return;const id=b.closest('tr').dataset.s;const cr=mg.querySelector(`tr[data-c="${CSS.escape(id)}"]`);cr.hidden=!cr.hidden;if(!cr.hidden)cr.querySelector('textarea').focus();});
 const save=async()=>{recalc();const rows=Object.values(RM).filter(r=>r.total!=null||r.absent||(r.comment||'').trim()).map(r=>({assessment_id:aid,student_id:r.student_id,marks:r.marks.map(v=>v??null),total:r.total,absent:r.absent,comment:(r.comment||'').slice(0,4000)}));
  try{await B.saveResults(rows);dirty=false;E.toast('Marks saved');}catch(x){E.toast(x.message);}};
 $('sv').onclick=save;
 $('dc').onclick=()=>{const all=Object.values(RM);let n=0;st.forEach(s=>{const r=RM[s.id];if((r.comment||'').trim())return;const t=autoComment(s.full_name,a,r,all);if(!t)return;r.comment=t;n++;const cr=mg.querySelector(`tr[data-c="${CSS.escape(s.id)}"]`);cr.hidden=false;cr.querySelector('textarea').value=t;});dirty=dirty||n>0;E.toast(n?`Drafted ${n} comment${n>1?'s':''}. Check and edit them, then save.`:'Every marked student already has a comment.');};
 const table=()=>[['Student',...Q.map(q=>`${q.l} (/${q.max})`),`Total (/${mx})`,'Percentage','Grade','Absent','Comment'],...st.map(s=>{const r=RM[s.id];const p=r.total==null?'':Math.round(r.total/mx*100);return[s.full_name,...Q.map((q,i)=>r.marks[i]??''),r.total??'',p,r.total==null?'':gradeOf(r.total/mx,a.boundaries),r.absent?'yes':'',r.comment||''];})];
 $('xl').onclick=()=>{recalc();dlCSV(a.title+' marks',table());};$('cp').onclick=()=>{recalc();copyTSV(table());};$('pr').onclick=()=>window.print();
 $('ed').onclick=()=>assessForm(c,$('aed'),a);
 $('aib').onclick=()=>aiPanel($('aipn'),a,st,RM,(u,r)=>{const tr=mg.querySelector(`tr[data-s="${CSS.escape(u)}"]`);if(!tr)return;tr.querySelector('.ab').checked=false;r.marks.forEach((m,i)=>{const x=tr.querySelector(`.mk[data-i="${i}"]`);if(x)x.value=m.mark;});const cr=mg.querySelector(`tr[data-c="${CSS.escape(u)}"]`);cr.hidden=false;cr.querySelector('textarea').value=r.comment||'';RM[u].comment=r.comment||'';dirty=true;recalc();tr.scrollIntoView({behavior:'smooth',block:'center'});});
 $('fbk').onclick=()=>{recalc();const h=feedbackSheets(a,st,RM,mx);if(!h)return E.toast('Enter some marks first.');$('fbsx').innerHTML=h;document.body.classList.add('prfb');window.print();setTimeout(()=>{document.body.classList.remove('prfb');},800);};
 $('dl').onclick=async()=>{if($('dl').dataset.sure!=='1'){$('dl').dataset.sure='1';$('dl').textContent='Tap again to delete with all marks';return;}try{await B.deleteAssessment(aid);tState.cid=c.id;tState.tab='assess';location.hash='#home';}catch(x){E.toast(x.message);}};
 $('bk').onclick=e=>{if(dirty&&!confirm('You have unsaved marks. Leave without saving?')){e.preventDefault();return;}tState.cid=c.id;tState.tab='assess';};
 window.onbeforeunload=()=>dirty?true:undefined;};
/* notes, comments and term reports on the student profile (teacher only) */
const notesHtml=(N,stu)=>{const reps=N.filter(n=>n.kind==='report'),rest=N.filter(n=>n.kind!=='report');
 return`<h3>Term reports</h3><div class="acts noprint"><button class="btn p sm" id="rdr">Draft ${esc(termLbl())} report</button></div><div id="rbox"></div>${reps.length?reps.map(n=>noteCard(n,true)).join(''):'<p class="note">No reports saved yet. Draft one from the data on this page, your assessments and your notes.</p>'}
 <h3>Notes and comments</h3><p class="note noprint">Only teachers can see these. They are saved with the date and term, and feed into term reports.</p>
 <form id="nf" class="nf noprint"><select id="nk">${Object.entries(NKIND).filter(([k])=>k!=='report'&&k!=='prediction').map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><textarea id="nb" rows="2" maxlength="8000" placeholder="Add a note about ${esc((stu.full_name||'').split(' ')[0])}: effort in class, a conversation with parents, something you noticed in their work…" required></textarea><button class="btn p sm">Save note</button></form>
 <label class="chk noprint"><input type="checkbox" id="pn"> Include notes when printing</label>
 <div id="nl" class="nlist noprintn">${rest.map(n=>noteCard(n)).join('')||'<p class="note">No notes yet.</p>'}</div>`;};
const noteCard=(n,big)=>`<div class="ncard ${big?'rep':''}" data-n="${esc(n.id)}"><div class="nh"><span class="tag ${n.kind==='behaviour'?'late':n.kind==='report'?'ok':'no'}">${esc(NKIND[n.kind]||n.kind)}</span><small>${esc(n.term||'')} · ${new Date(n.created_at).toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'})}${n.updated_at&&n.updated_at!==n.created_at&&new Date(n.updated_at)-new Date(n.created_at)>60000?' · edited':''}</small><span class="noprint nact">${n.author_id===me.id?`<button type="button" class="btn g sm" data-ne="${esc(n.id)}">Edit</button><button type="button" class="btn g sm" data-nd="${esc(n.id)}">Delete</button>`:''}</span></div><div class="nbody">${esc(n.body).replace(/\n/g,'<br>')}</div></div>`;
const reportDraft=(stu,list,hws,subsS,AR,N)=>{const T=termOf(),inT=d=>{const t=new Date(d);return t>=T.start&&t<T.end;};const L=list.filter(a=>inT(a.created_at));const first=(stu.full_name||'').split(' ')[0];
 let t=summaryText(stu.full_name,L.length?L:list,hwStatOf(hws.filter(h=>inT(h.created_at)),subsS))+'\n\n';
 const ar=AR.filter(r=>r.assessments&&(!r.assessments.held_on||inT(r.assessments.held_on)));if(ar.length){t+='Assessments this term: '+ar.map(r=>{const a=r.assessments,mx=aMax(a);return r.absent?`${a.title}: absent`:`${a.title}: ${r.total}/${mx} (${Math.round(r.total/mx*100)}%${gradeOf(r.total/mx,a.boundaries)?', grade '+gradeOf(r.total/mx,a.boundaries):''})`;}).join('; ')+'.\n\n';}
 const nn=N.filter(n=>n.kind!=='report'&&inT(n.created_at));if(nn.length)t+='From my notes this term:\n'+nn.map(n=>'• '+n.body.replace(/\s+/g,' ').slice(0,300)).join('\n')+'\n\n';
 t+=`Next steps for ${first}: `+(secList(L.length?L:list).filter(s=>s.p<0.6).sort((a,b)=>a.p-b.p).slice(0,3).map(s=>s.full).join(', ')||'keep practising across all topics')+'.';
 return t;};
const bindNotes=(box,stu,reload,ctx)=>{const f=$('nf');if(f)f.onsubmit=async e=>{e.preventDefault();const body=$('nb').value.trim();if(!body)return;try{await B.addNote({student_id:stu.id,kind:$('nk').value,term:termLbl(),body});E.toast('Note saved');reload();}catch(x){E.toast(noMig(x)?'Database update needed (migration v4)':x.message);}};
 const pn=$('pn');if(pn)pn.onchange=()=>box.classList.toggle('printnotes',pn.checked);
 box.querySelectorAll('[data-nd]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again';return;}try{await B.deleteNote(b.dataset.nd);reload();}catch(x){E.toast(x.message);}});
 box.querySelectorAll('[data-ne]').forEach(b=>b.onclick=()=>{const card=b.closest('.ncard'),n=ctx.N.find(x=>x.id===b.dataset.ne);const nb=card.querySelector('.nbody');nb.innerHTML=`<textarea class="tnote" rows="${n.kind==='report'?10:3}" maxlength="8000">${esc(n.body)}</textarea><div class="acts"><button type="button" class="btn p sm">Save</button><button type="button" class="btn g sm">Cancel</button></div>`;const[sv,cn]=nb.querySelectorAll('button');cn.onclick=reload;sv.onclick=async()=>{try{await B.updateNote(n.id,{body:nb.querySelector('textarea').value.trim()});E.toast('Saved');reload();}catch(x){E.toast(x.message);}};});
 const rd=$('rdr');if(rd)rd.onclick=()=>{$('rbox').innerHTML=`<div class="ncard rep"><p class="note">Draft written from this student's data, assessments and your notes. Edit it, then save it to the profile.</p><textarea id="rtx" class="tnote" rows="12" maxlength="8000">${esc(reportDraft(stu,ctx.list,ctx.hws,ctx.subsS,ctx.AR,ctx.N))}</textarea><div class="acts"><button type="button" class="btn p sm" id="rsv">Save report</button><button type="button" class="btn g sm" id="rcx">Discard</button></div></div>`;$('rcx').onclick=()=>{$('rbox').innerHTML='';};$('rsv').onclick=async()=>{try{await B.addNote({student_id:stu.id,kind:'report',term:termLbl(),body:$('rtx').value.trim()});E.toast('Report saved');reload();}catch(x){E.toast(noMig(x)?'Database update needed (migration v4)':x.message);}};};};
const resultsHtml=(AR,teacher)=>{const rows=AR.map(r=>r.assessments?{...r.assessments,...r,title:r.assessments.title}:r).filter(r=>r.questions).sort((a,b)=>String(b.held_on||'').localeCompare(String(a.held_on||'')));
 if(!rows.length)return`<p class="note">${teacher?'No assessment marks recorded yet. Add them in the class Assessments tab.':'No test results shared with you yet.'}</p>`;
 return`<div class="tw"><table class="rt stack"><thead><tr><th>Assessment</th><th>Date</th><th>Score</th><th>%</th><th>Grade</th>${teacher?'<th>Comment</th>':''}</tr></thead><tbody>${rows.map(r=>{const mx=aMax(r),p=r.absent||r.total==null?null:r.total/mx;return`<tr><td><b>${esc(r.title)}</b><br><small class="note">${esc(AKIND[r.kind]||r.kind||'')}</small></td><td>${r.held_on?new Date(r.held_on).toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'}):''}</td><td>${r.absent?'absent':r.total==null?'':`${+(+r.total).toFixed(1)}/${mx}`}</td><td>${p==null?'':`<b class="${pctCls(p)}">${Math.round(p*100)}%</b>`}</td><td>${p==null?'':esc(gradeOf(p,r.boundaries))}</td>${teacher?`<td>${esc(r.comment||'')}</td>`:''}</tr>`;}).join('')}</tbody></table></div>`;};

/* ---------- student tools: fix-my-mistakes queue and revision plan ---------- */
const fixList=list=>{const last={};list.forEach(a=>{if(a.kind==='f')return;last[a.chapter+'/'+a.question_id]=a;});const now=Date.now();
 const wrong=Object.entries(last).filter(([k,a])=>{const q=QM[k];return q&&!isDrill(q)&&!q.xt&&q.ty!=='quick'&&a.got<a.out_of;}).map(([k,a])=>({k,a,age:now-new Date(a.created_at)}));
 return{due:wrong.filter(x=>x.age>=20*36e5).sort((x,y)=>y.age-x.age),soon:wrong.filter(x=>x.age<20*36e5)};};
const fixView=async()=>{busy(app);try{att=await B.myAttempts();}catch(e){app.innerHTML=errBox(e);return;}
 const F=fixList(att);const seen=new Set(),items=[];F.due.forEach(x=>{const q=QM[x.k],c=x.k.split('/')[0];if(q.grp){CHM[c].questions.filter(y=>y.grp===q.grp).forEach(y=>{const k=c+'/'+y.id;if(!seen.has(k)){seen.add(k);items.push({c,id:y.id,q:y});}});}else if(!seen.has(x.k)){seen.add(x.k);items.push({c,id:q.id,q});}});
 const pick=items.slice(0,15);
 if(!pick.length){app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>🔁 Fix my mistakes</h1><p>Questions you got wrong come back here a day later, until you get them right.</p></div></div></section><section class="band"><div class="wrap"><p class="lede">${F.soon.length?`Nothing due right now. ${F.soon.length} question${F.soon.length>1?'s':''} will come back tomorrow. Leaving a gap helps you remember.`:'Nothing to fix: every question you have tried is right. 🎉'}</p><a class="btn p" href="#home">Back home</a></div></section>`;return;}
 engineOpen=true;const ch=virtCh(pick);
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>🔁 Fix my mistakes</h1><p>${pick.length} question${pick.length>1?'s':''} you got wrong before${F.due.length>pick.length?` (${F.due.length} due in total)`:''}. Get them right and they leave the list. Wrong again? They come back tomorrow.</p></div><div id="strip">${statsStrip()}</div></div></section><main class="eng" id="eng"></main>`;
 const images=await imagesFor(pick);E.mount($('eng'),{ch,pool:ch.questions,mode:'practice',images,onResult:onResultFactory(null,'practice')});};
const planKey=()=>'ion-exam-'+(me&&me.id);
const defExam=()=>{const y=new Date().getMonth()>=6?new Date().getFullYear()+1:new Date().getFullYear();return`${y}-04-27`;};
const planView=async()=>{busy(app);try{if(!att.length)att=await B.myAttempts();}catch(e){}
 let ex='';try{ex=localStorage.getItem(planKey())||'';}catch(e){}if(!ex)ex=defExam();const ed=new Date(ex+'T09:00:00');const days=Math.max(0,Math.ceil((ed-new Date())/864e5));
 const m=sectionStats(real(att));const tops=[];CHS.forEach(c=>c.sections.forEach(([k,n])=>{if(!c.questions.some(q=>q.s===k&&!q.xt&&!isDrill(q)))return;const v=m[c.id+'|'+k],p=v&&v.n>=2?v.s/v.n:null;tops.push({c:c.id,code:c.code,k,n,full:secName(c.code,n),p,pr:p==null?2.5:p<0.5?4:p<0.7?3:p<0.85?1.5:0.5});}));
 tops.sort((a,b)=>b.pr-a.pr||(a.p??0)-(b.p??0));
 const per=days>60?1:2,plan=[];let ti=0;const t0=new Date();t0.setHours(0,0,0,0);
 for(let d=0;d<Math.min(14,days);d++){const dt=new Date(+t0+d*864e5);if(dt.getDay()===0){plan.push({dt,rest:true});continue;}const todo=[];for(let j=0;j<per&&tops.length;j++){todo.push(tops[ti%tops.length]);ti++;}plan.push({dt,todo});}
 const st=p=>p==null?'<span class="pc">new</span>':`<span class="pc ${pctCls(p)}">${pctTxt(p)}</span>`;
 const F=fixList(att);
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>🗓️ My revision plan</h1><p>A plan built from your own results. It changes as you improve: weak and untried topics come first.</p></div><div class="bigscore">${days}<span> days to go</span></div></div></section>
 <section class="band"><div class="wrap"><div class="opts"><label>My first exam <input type="date" id="exd" value="${esc(ex)}"></label><span class="note">Check the real date with your teacher. Saved on this device.</span></div>
 ${F.due.length?`<a class="xcta" href="#fix"><span>🔁</span><div><b>Every day: fix my mistakes</b><small>${F.due.length} question${F.due.length>1?'s':''} waiting from before. Five minutes a day makes them stick.</small></div><em>Start ›</em></a>`:''}
 <h3>Next ${plan.length} days</h3>${days?`<div class="plan">${plan.map(d=>`<div class="pday ${d.rest?'rest':''}"><b>${d.dt.toLocaleDateString([], {weekday:'short',day:'numeric',month:'short'})}</b>${d.rest?'<span class="note">Rest day</span>':d.todo.map(t=>`<a href="#ch-${esc(t.c)}~${esc(t.k)}">${st(t.p)} ${esc(t.full)}</a>`).join('')}</div>`).join('')}</div>`:'<p class="lede">Your exam date has passed or is today. Good luck! 🍀</p>'}
 <h3>All topics, weakest first</h3><div class="nxt plist">${tops.map(t=>`<a href="#ch-${esc(t.c)}~${esc(t.k)}">${st(t.p)} <span>${esc(t.full)}</span></a>`).join('')}</div></div></section>`;
 $('exd').onchange=e=>{try{localStorage.setItem(planKey(),e.target.value);}catch(x){}planView();};};

/* ---------- class-wide data, predicted grades, bulk term reports, cover lessons, feedback sheets ---------- */
const classData=async(c,st)=>{const ids=st.map(s=>s.id);const[ca,hw0,A]=await Promise.all([B.classAttempts(ids),B.classHomework(c.id),B.assessments(c.id).catch(()=>[])]);const hws=hw0.filter(h=>!isCh(h));
 const[subsL,R,N]=await Promise.all([Promise.all(hws.map(h=>B.submissionsFor(h.id).catch(()=>[]))),Promise.all(A.map(a=>B.results(a.id).catch(()=>[]))),B.notesFor(ids).catch(()=>null)]);
 const subs=subsL.flat();const AR=u=>A.map((a,k)=>{const r=R[k].find(x=>x.student_id===u);return r?{...r,assessments:a}:null;}).filter(Boolean);return{ca,hws,subs,A,R,N,AR};};
const AW={mock:3,test:2,quiz:1,practical:1,other:1};
const predict=(u,D)=>{const ev=[];D.AR(u).forEach(r=>{const a=r.assessments,mx=aMax(a);if(!r.absent&&r.total!=null&&mx)ev.push({src:a.title,kind:a.kind,p:r.total/mx,w:AW[a.kind]||1,d:a.held_on||a.created_at,b:a.boundaries});});
 const pr=real(D.ca.filter(a=>a.user_id===u));if(pr.length>=10)ev.push({src:`Online practice (${pr.length} answers)`,kind:'practice',p:avgOf(pr),w:Math.min(1.5,pr.length/100),d:null});
 const sb=D.subs.filter(s=>s.user_id===u&&s.total);if(sb.length)ev.push({src:`Homework (${sb.length})`,kind:'homework',p:sb.reduce((t,s)=>t+s.score/s.total,0)/sb.length,w:Math.min(1,sb.length/4),d:null});
 if(!ev.length)return{ev,p:null,g:'',conf:'No evidence yet'};const W=ev.reduce((t,e)=>t+e.w,0),p=ev.reduce((t,e)=>t+e.p*e.w,0)/W;
 const as=ev.filter(e=>e.d).sort((x,y)=>String(x.d).localeCompare(String(y.d)));const bd=(as.slice().reverse().find(e=>e.kind==='mock'&&e.b)||as.slice().reverse().find(e=>e.b)||{}).b;
 const conf=as.length>=2&&as.some(e=>e.kind==='mock')?'High':as.length>=1?'Medium':'Low';const tr=as.length>=2?as[as.length-1].p-as[as.length-2].p:null;
 return{ev,p,g:gradeOf(p,bd),conf,tr,bd};};
const predOf=(u,N)=>{const n=(N||[]).find(x=>x.student_id===u&&x.kind==='prediction');if(!n)return null;const[g,...r]=n.body.split('\n');return{g:g.trim(),why:r.join(' ').trim(),at:n.created_at};};
const predTab=async(c,st,tb)=>{busy(tb,'Gathering the evidence…');let D;try{D=await classData(c,st);}catch(e){tb.innerHTML=errBox(e);return;}
 const rows=st.map(s=>({s,P:predict(s.id,D),O:predOf(s.id,D.N)}));const G=(rows.find(r=>r.P.bd)||{P:{}}).P.bd||DEFB;const gl=[...G.map(x=>x[0]),'U'];
 const trTxt=t=>t==null?'':t>0.03?'<span class="hi">▲ up</span>':t<-0.03?'<span class="lo">▼ down</span>':'→ steady';
 tb.innerHTML=`<p class="note">Each prediction combines every piece of evidence: assessments (mock exams count most), homework and online practice. Confidence is <b>High</b> with a mock plus another assessment. Set your own grade wherever your professional judgement differs. Your grade and reason are saved and used in exports.</p>
 <div class="acts"><button class="btn p" id="psv">Save my grades</button><button class="btn g sm" id="pxl">Download spreadsheet</button><button class="btn g sm" id="ppr">Print</button></div>
 <div class="tw"><table class="rt pred"><thead><tr><th>Student</th><th>Evidence</th><th>Combined</th><th>Calculated</th><th>Confidence</th><th>Trend</th><th>Your grade</th><th>Reason (optional)</th></tr></thead><tbody>${rows.map(r=>`<tr data-u="${esc(r.s.id)}"><td><a href="#st-${esc(r.s.id)}"><b>${esc(r.s.full_name)}</b></a></td><td><details><summary>${r.P.ev.length} source${r.P.ev.length===1?'':'s'}</summary>${r.P.ev.map(e=>`<div class="note">${esc(e.src)}: <b>${Math.round(e.p*100)}%</b> <small>(weight ${+e.w.toFixed(1)})</small></div>`).join('')}</details></td><td>${r.P.p==null?'–':`<b class="${pctCls(r.P.p)}">${Math.round(r.P.p*100)}%</b>`}</td><td><b>${esc(r.P.g||'–')}</b></td><td><span class="tag ${r.P.conf==='High'?'ok':r.P.conf==='Medium'?'':'no'}">${esc(r.P.conf)}</span></td><td>${trTxt(r.P.tr)}</td><td><select class="pg"><option value="">Use calculated</option>${gl.map(g=>`<option ${r.O&&r.O.g===g?'selected':''}>${esc(g)}</option>`).join('')}</select></td><td><input class="pw" maxlength="300" value="${esc(r.O?r.O.why:'')}" placeholder="e.g. strong practical work"></td></tr>`).join('')}</tbody></table></div><div id="pm"></div>`;
 if(D.N==null)$('pm').innerHTML='<p class="note">Saving your own grades needs the latest database update; the calculated grades work already.</p>';
 const fin=r=>{const tr=tb.querySelector(`tr[data-u="${CSS.escape(r.s.id)}"]`);const g=tr.querySelector('.pg').value;return{g:g||r.P.g,own:!!g,why:tr.querySelector('.pw').value.trim()};};
 $('psv').onclick=async()=>{let n=0;try{for(const r of rows){const f=fin(r);const old=r.O||{g:'',why:''};if(!f.own&&!r.O)continue;if(f.own&&f.g===old.g&&f.why===old.why)continue;if(!f.own&&r.O){await B.addNote({student_id:r.s.id,kind:'prediction',term:termLbl(),body:'(calculated)\n'+f.why});n++;continue;}await B.addNote({student_id:r.s.id,kind:'prediction',term:termLbl(),body:f.g+'\n'+f.why});n++;}E.toast(n?`Saved ${n} grade${n>1?'s':''}`:'Nothing changed');predTab(c,st,tb);}catch(x){E.toast(/prediction|check constraint|violates/i.test(x.message)?'Database update needed (migration v5)':x.message);}};
 $('pxl').onclick=()=>dlCSV(c.name+' predicted grades',[['Student','Combined %','Calculated grade','Confidence','Teacher grade','Final grade','Reason','Evidence'],...rows.map(r=>{const f=fin(r);return[r.s.full_name,r.P.p==null?'':Math.round(r.P.p*100),r.P.g,r.P.conf,f.own?f.g:'',f.g,f.why,r.P.ev.map(e=>`${e.src} ${Math.round(e.p*100)}%`).join('; ')];})]);
 $('ppr').onclick=()=>window.print();};
const reportsTab=async(c,st,tb)=>{busy(tb,'Gathering each student\'s data…');let D;try{D=await classData(c,st);}catch(e){tb.innerHTML=errBox(e);return;}if(D.N==null){tb.innerHTML=migBox;return;}
 const TL=termLbl();const has=u=>D.N.find(n=>n.student_id===u&&n.kind==='report'&&n.term===TL);
 tb.innerHTML=`<p class="note">Draft a ${esc(TL)} report for every student in one go. Each draft uses that student's practice data, homework, assessment results and your notes this term. Edit them, then save. Saved reports appear on each student's profile.</p>
 <div class="acts"><button class="btn p" id="rall">Draft missing reports</button><button class="btn g sm" id="rxl">Download all reports</button><button class="btn g sm" id="rpr">Print all</button></div>
 <div id="rlist">${st.map(s=>{const r=has(s.id);return`<div class="ncard rep" data-u="${esc(s.id)}"><div class="nh"><b>${esc(s.full_name)}</b>${r?'<span class="tag ok">Saved</span>':'<span class="tag no">No report yet</span>'}<small>${esc(TL)}</small><span class="nact noprint"><a class="btn g sm" href="#st-${esc(s.id)}">Profile</a></span></div><div class="nbody">${r?esc(r.body).replace(/\n/g,'<br>'):''}</div></div>`;}).join('')}</div><div class="acts noprint" id="rsave" hidden><button class="btn p" id="rsv">Save all drafts</button></div>`;
 $('rall').onclick=()=>{let n=0;st.forEach(s=>{if(has(s.id))return;const box=tb.querySelector(`[data-u="${CSS.escape(s.id)}"] .nbody`);const list=D.ca.filter(a=>a.user_id===s.id),subsS=D.subs.filter(x=>x.user_id===s.id);box.innerHTML=`<textarea class="tnote" rows="9" maxlength="8000">${esc(reportDraft(s,list,D.hws,subsS,D.AR(s.id),D.N.filter(x=>x.student_id===s.id)))}</textarea>`;n++;});$('rsave').hidden=!n;E.toast(n?`Drafted ${n} report${n>1?'s':''}. Check and edit, then press Save all.`:'Every student already has a report this term.');};
 $('rsv').onclick=async()=>{let n=0;try{for(const box of tb.querySelectorAll('[data-u] textarea')){const u=box.closest('[data-u]').dataset.u,t=box.value.trim();if(t){await B.addNote({student_id:u,kind:'report',term:TL,body:t});n++;}}E.toast(`Saved ${n} report${n===1?'':'s'}`);reportsTab(c,st,tb);}catch(x){E.toast(x.message);}};
 $('rxl').onclick=()=>dlCSV(c.name+' reports',[['Student','Term','Report','Saved'],...D.N.filter(n=>n.kind==='report').map(n=>[st.find(s=>s.id===n.student_id)?.full_name||'',n.term||'',n.body,new Date(n.created_at).toLocaleDateString()])]);
 $('rpr').onclick=()=>{document.body.classList.add('prall');window.print();setTimeout(()=>document.body.classList.remove('prall'),500);};};
const coverForm=(c,el)=>{const d=new Date();d.setHours(23,59,0,0);const local=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
 el.innerHTML=`<form class="hwf" id="cvf"><h3>Cover lesson</h3><p class="note">Pick the topic the class is on. Students get a self-marking lesson as homework, and you see every result when you are back. You also get a printable note for the cover teacher.</p>
 <div class="grid2"><label>Topic<select id="cvs">${CHS.map(ch=>`<optgroup label="${esc(ch.code+' '+ch.title)}">${ch.sections.map(([k,n])=>ch.questions.some(q=>q.s===k&&!q.xt&&!isDrill(q))?`<option value="${esc(ch.id+':'+k)}">${esc(secName(ch.code,n))}</option>`:'').join('')}</optgroup>`).join('')}</select></label><label>Questions<input id="cvn" type="number" min="5" max="40" value="15"></label><label>Due<input id="cvd" type="datetime-local" value="${local}"></label><label>Note for students (optional)<input id="cvt" maxlength="200" placeholder="e.g. Use your textbook pages 92–95 if you are stuck"></label></div>
 <div class="acts"><button class="btn p">Set cover lesson</button><button type="button" class="btn g" id="cvx">Cancel</button></div><div id="cvm"></div></form>`;
 $('cvx').onclick=()=>el.innerHTML='';
 $('cvf').onsubmit=async e=>{e.preventDefault();const[cid,k]=$('cvs').value.split(':'),ch=CHM[cid],n=Math.max(5,Math.min(40,+$('cvn').value||15));
  const qs=ch.questions.filter(q=>q.s===k&&!q.xt&&!isDrill(q));const pick=[];const groups=new Set();for(const q of qs){if(pick.length>=n)break;if(q.grp){if(groups.has(q.grp))continue;groups.add(q.grp);qs.filter(x=>x.grp===q.grp).forEach(x=>pick.push(x.id));}else pick.push(q.id);}
  const sec=ch.sections.find(x=>x[0]===k)[1],note=$('cvt').value.trim();const title=('Cover lesson: '+secName(ch.code,sec)+(note?' · '+note:'')).slice(0,100);
  try{await B.createHomework({class_id:c.id,title,chapter:cid,question_ids:pick,due_at:$('cvd').value?new Date($('cvd').value).toISOString():null});
   el.innerHTML=`<div class="hwf cvnote"><h3>Cover lesson set ✓</h3><div id="cvp"><h2>Cover work: ${esc(c.name)}</h2><p><b>Topic:</b> ${esc(secName(ch.code,sec))} (${pick.length} questions, marked automatically)</p><ol><li>Students go to <b>ionaura.app</b> and log in.</li><li>They open <b>${esc(title)}</b> under Homework.</li><li>They work through every question. Each one is marked as they go; long answers are checked against the mark scheme.</li><li>Anyone without a device can work in pairs, or answer in their exercise book.</li><li>Students who finish early: <b>Fix my mistakes</b> on their home page.</li></ol>${note?`<p><b>Note from the teacher:</b> ${esc(note)}</p>`:''}<p class="note">Class code if anyone is not in the class yet: <b>${esc(c.join_code)}</b></p></div><div class="acts"><button class="btn p" id="cvpr">Print note for the cover teacher</button><button class="btn g" id="cvok">Done</button></div></div>`;
   $('cvpr').onclick=()=>{document.body.classList.add('prcover');window.print();setTimeout(()=>document.body.classList.remove('prcover'),500);};$('cvok').onclick=()=>classView(c);}catch(x){$('cvm').innerHTML=errBox(x);}};};
const feedbackSheets=(a,st,RM,mx)=>{const Q=a.questions||[],all=Object.values(RM),done=all.filter(r=>!r.absent&&r.total!=null);const ca=done.length?done.reduce((t,r)=>t+r.total,0)/done.length/mx:null;
 return st.map(s=>{const r=RM[s.id];if(!r||r.absent||r.total==null)return'';const p=r.total/mx,g=gradeOf(p,a.boundaries);const tp={};Q.forEach((q,i)=>{const k=q.t&&CHM[q.t]?q.t:null;if(!k)return;(tp[k]=tp[k]||{g:0,m:0});tp[k].g+=+r.marks[i]||0;tp[k].m+=+q.max||0;});
  const rev=Object.entries(tp).filter(([,v])=>v.m&&v.g/v.m<0.6).map(([k])=>k);
  return`<div class="fbs"><div class="fbh"><div><h2>${esc(a.title)}</h2><p>${esc(s.full_name)}${a.held_on?' · '+new Date(a.held_on).toLocaleDateString([], {day:'numeric',month:'long',year:'numeric'}):''}</p></div><div class="fbsc"><b>${+r.total.toFixed(1)}/${mx}</b><span>${Math.round(p*100)}%${g?' · grade '+esc(g):''}</span>${ca!=null?`<small>class average ${Math.round(ca*100)}%</small>`:''}</div></div>
  ${Q.length>1?`<table class="fbt"><tr><th>Question</th>${Q.map(q=>`<td>${esc(q.l)}${qTopic(q)?`<small>${esc(qTopic(q))}</small>`:''}</td>`).join('')}</tr><tr><th>Your mark</th>${Q.map((q,i)=>{const m=r.marks[i],f=m==null?null:m/q.max;return`<td class="${f==null?'':f>=1?'fk':f>=0.5?'fm':'fl'}">${m??'–'}/${q.max}</td>`;}).join('')}</tr></table>`:''}
  ${r.comment?`<h3>Teacher comment</h3><p>${esc(r.comment)}</p>`:''}
  <h3>What to do next</h3><ul>${rev.length?rev.map(k=>`<li>Revise <b>${esc(CHM[k].code+' '+CHM[k].title)}</b>: practise it on Ionaura until you get full marks first time.</li>`).join(''):'<li>Keep practising across all your topics on Ionaura.</li>'}<li>Open <b>Fix my mistakes</b> on Ionaura every day.</li><li>Rewrite your answers to the questions where you lost the most marks, using the mark scheme.</li></ul></div>`;}).join('');};
const fullRecord=(stu,list,hws,subsS,AR,N)=>{const rows=[['Section','Item','Detail','Score','Date']];
 const m=sectionStats(real(list));CHS.forEach(c=>c.sections.forEach(([k,n])=>{const v=m[c.id+'|'+k];if(v)rows.push(['Topic',secName(c.code,n),v.n+' answers',Math.round(v.s/v.n*100)+'%','']);}));
 const S=Object.fromEntries(subsS.map(s=>[s.homework_id,s]));hws.forEach(h=>{const s=S[h.id];rows.push(['Homework',h.title,s?'handed in':'not handed in',s?`${s.score}/${s.total}`:'',h.due_at?new Date(h.due_at).toLocaleDateString():'']);});
 (AR||[]).forEach(r=>{const a=r.assessments;if(!a)return;rows.push(['Assessment',a.title,(r.absent?'absent':'')+(r.comment?' '+r.comment:''),r.total==null?'':`${r.total}/${aMax(a)}`,a.held_on||'']);});
 (N||[]).forEach(n=>rows.push([NKIND[n.kind]||n.kind,n.term||'',n.body,'',new Date(n.created_at).toLocaleDateString()]));dlCSV(stu.full_name+' full record',rows);};

/* ---------- rosters and join slips ---------- */
const nameKey=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z\s]/g,' ').trim().split(/\s+/).filter(Boolean);
const sameName=(a,b)=>{const x=nameKey(a),y=nameKey(b);if(!x.length||!y.length)return false;if(x.join(' ')===y.join(' '))return true;return x[0]===y[0]&&x[x.length-1][0]===y[y.length-1][0]&&(x.length>1&&y.length>1);};
const rosterHtml=(c,st)=>{const R=c.roster||[];const missing=R.filter(n=>!st.some(s=>sameName(s.full_name,n)));const extra=R.length?st.filter(s=>!R.some(n=>sameName(s.full_name,n))):[];
 return`<div class="roster"><div class="acts"><button class="btn g sm" id="rost">${R.length?'Edit class list':'Add your class list'}</button><button class="btn g sm" id="slips">Print join slips</button><span class="note">${R.length?`<b>${R.length-missing.length} of ${R.length}</b> on your list have joined.${missing.length?` Not joined yet: ${missing.map(esc).join(', ')}.`:' Everyone is in. ✓'}${extra.length?` Not on your list: ${extra.map(s=>esc(s.full_name)).join(', ')}.`:''}`:'Paste your class list to see who has not joined yet, and print a join slip for each student.'}</span></div><div id="rbx"></div></div>`;};
const bindRoster=(c,st)=>{if(!$('rost'))return;$('rost').onclick=()=>{$('rbx').innerHTML=`<div class="hwf"><label>One student per line (copy a column from Excel or your school system and paste it here)<textarea id="rta" class="tnote" rows="8">${esc((c.roster||[]).join('\n'))}</textarea></label><div class="acts"><button class="btn p sm" id="rsv2">Save class list</button><button class="btn g sm" id="rcx2">Cancel</button></div></div>`;$('rcx2').onclick=()=>$('rbx').innerHTML='';
  $('rsv2').onclick=async()=>{const r=[...new Set($('rta').value.split(/\r?\n/).map(x=>x.split('\t')[0].replace(/\s+/g,' ').trim()).filter(Boolean))].slice(0,80);try{await B.setRoster(c.id,r);c.roster=r;E.toast('Class list saved');classView(c);}catch(x){E.toast(/roster|column/i.test(x.message)?'Database update needed (migration v5)':x.message);}};};
 $('slips').onclick=()=>joinSlips(c);};
const joinSlips=c=>{const url=location.origin+location.pathname+'?join='+encodeURIComponent(c.join_code);let svg='';try{const q=qrcode(0,'M');q.addData(url);q.make();svg=q.createSvgTag({cellSize:3,margin:0,scalable:true});}catch(e){}
 const names=(c.roster&&c.roster.length)?c.roster:Array(12).fill('');
 const w=window.open('','_blank');if(!w){E.toast('Allow pop-ups to print the join slips');return;}
 w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Join slips: ${esc(c.name)}</title><style>body{font-family:Inter,Arial,sans-serif;margin:10mm;color:#0b2e33}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.s{border:1.5px dashed #7c8c87;border-radius:4mm;padding:5mm;display:grid;grid-template-columns:1fr 30mm;gap:4mm;break-inside:avoid;page-break-inside:avoid}.s h2{margin:0;font-size:16pt}.s h2 span{color:#c79a00}.s p{margin:2mm 0;font-size:10pt}.c{font:700 20pt monospace;letter-spacing:2px}.n{font-weight:700;font-size:12pt;min-height:5mm;border-bottom:1px solid #ccc}.q svg{width:30mm;height:30mm}@media print{.np{display:none}}</style></head><body><p class="np"><button onclick="print()">Print</button> Cut along the dashed lines.</p><div class="g">${names.map(n=>`<div class="s"><div><h2>Ion<span>aura</span></h2><div class="n">${esc(n)}</div><p>Class: <b>${esc(c.name)}</b></p><p>1. Scan the code, or go to <b>ionaura.app</b><br>2. Create account with your <b>first name and surname</b><br>3. Class code:</p><div class="c">${esc(c.join_code)}</div></div><div class="q">${svg}</div></div>`).join('')}</div></body></html>`);w.document.close();setTimeout(()=>{try{w.print();}catch(e){}},400);};
/* ---------- departments: head-of-department read-only overview ---------- */
const deptView=async()=>{busy(app);let D;try{D=await B.myDepts();}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${/department|relation|schema cache/i.test(e.message)?migBox.replace('migration v4','migration v5').replace('migration_v4.sql','migration_v5.sql'):errBox(e)}</div></section>`;return;}
 const hero=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Classes</a><h1>🏫 Department</h1><p>Heads of department see every class in the department side by side: read-only, nothing can be changed.</p></div></div></section>`;
 if(!D.head.length){app.innerHTML=hero+`<section class="band"><div class="wrap">${D.member.map(d=>`<div class="ncard"><b>You are in the ${esc(d.name)} department.</b> <span class="note">Your head of department can see your classes' progress, assessments, reports and predicted grades (read-only).</span> <button class="btn g sm" data-leave="${esc(d.id)}">Leave</button></div>`).join('')}
  <div class="two"><form class="hwf" id="dcf"><h3>I am head of department</h3><label>Department name<input id="dn" maxlength="80" required placeholder="e.g. Science"></label><button class="btn p">Create department</button><p class="note">You get a code to give your teachers.</p></form>
  <form class="hwf" id="djf"><h3>Join my department</h3><label>Code from your head of department<input id="dj" maxlength="12" required style="text-transform:uppercase"></label><button class="btn p">Join</button><div id="djm"></div></form></div></div></section>`;
  $('dcf').onsubmit=async e=>{e.preventDefault();try{await B.createDept($('dn').value.trim());deptView();}catch(x){E.toast(x.message);}};
  $('djf').onsubmit=async e=>{e.preventDefault();try{const n=await B.joinDept($('dj').value.trim());E.toast('Joined '+n);deptView();}catch(x){$('djm').innerHTML=errBox(x);}};
  app.querySelectorAll('[data-leave]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to leave';return;}try{await B.removeMember(b.dataset.leave,me.id);deptView();}catch(x){E.toast(x.message);}});return;}
 const d=D.head[0];app.innerHTML=hero+`<section class="band"><div class="wrap"><div class="loading">Gathering the department's data…</div></div></section>`;
 let mem,names,cls,stBy={},ca=[],hwBy={},subBy={},asBy={};
 try{mem=await B.deptMembers(d.id);const tids=[me.id,...mem.map(m=>m.teacher_id)];[names,cls]=await Promise.all([B.peopleNames(tids),B.classesOf(tids)]);
  await Promise.all(cls.map(async c=>{stBy[c.id]=await B.students(c.id);const h=(await B.classHomework(c.id)).filter(x=>!isCh(x));hwBy[c.id]=h;subBy[c.id]=(await Promise.all(h.map(x=>B.submissionsFor(x.id).catch(()=>[])))).flat();const A=await B.assessments(c.id).catch(()=>[]);asBy[c.id]=await Promise.all(A.map(async a=>({a,r:await B.results(a.id).catch(()=>[])})));}));
  ca=await B.classAttempts(Object.values(stBy).flat().map(s=>s.id));}catch(e){app.querySelector('.band .wrap').innerHTML=errBox(e);return;}
 const nm=Object.fromEntries(names.map(p=>[p.id,p.full_name]));const mon=monday();
 const row=c=>{const st=stBy[c.id]||[],ids=new Set(st.map(s=>s.id)),A=ca.filter(a=>ids.has(a.user_id));const act=new Set(A.filter(a=>new Date(a.created_at)>=mon).map(a=>a.user_id)).size;const p=avgOf(real(A));const hs=hwBy[c.id]||[],sb=subBy[c.id]||[];const due=hs.filter(h=>h.due_at&&new Date(h.due_at)<new Date());const comp=due.length&&st.length?sb.filter(s=>due.some(h=>h.id===s.homework_id)).length/(due.length*st.length):null;
  const la=(asBy[c.id]||[]).slice().sort((x,y)=>String(y.a.held_on||'').localeCompare(String(x.a.held_on||'')))[0];let lav=null;if(la){const r=la.r.filter(x=>!x.absent&&x.total!=null),mx=aMax(la.a);lav=r.length&&mx?r.reduce((t,x)=>t+x.total,0)/r.length/mx:null;}
  return`<tr><td><a href="#dc-${esc(c.id)}"><b>${esc(c.name)}</b></a></td><td>${esc(nm[c.teacher_id]||'')}</td><td>${st.length}</td><td>${act}/${st.length}</td><td>${p==null?'–':`<b class="${pctCls(p)}">${pctTxt(p)}</b>`}</td><td>${comp==null?'–':`<b class="${pctCls(comp)}">${pctTxt(comp)}</b>`}</td><td>${la?`${esc(la.a.title)}: ${lav==null?'–':`<b class="${pctCls(lav)}">${pctTxt(lav)}</b>`}`:'–'}</td></tr>`;};
 const m=sectionStats(real(ca));const weak=Object.entries(m).filter(([,v])=>v.n>=10).map(([k,v])=>{const[ch,s]=k.split('|');const c=CHM[ch],sec=c&&c.sections.find(x=>x[0]===s);return{full:secName(c?c.code:ch,sec?sec[1]:s),p:v.s/v.n,n:v.n,u:v.users.size};}).sort((a,b)=>a.p-b.p).slice(0,8);
 app.querySelector('.band .wrap').innerHTML=`<div class="codebox">${esc(d.name)} department · teachers join with code <b class="code">${esc(d.join_code)}</b> <button class="btn g sm" id="dcp">Copy code</button></div>
 <div class="kpis"><div><b>${1+mem.length}</b><span>teachers</span></div><div><b>${cls.length}</b><span>classes</span></div><div><b>${Object.values(stBy).flat().length}</b><span>students</span></div><div><b class="${pctCls(avgOf(real(ca)))}">${pctTxt(avgOf(real(ca)))}</b><span>average first-try score</span></div></div>
 <h3>Classes</h3><div class="tw"><table class="rt stack"><thead><tr><th>Class</th><th>Teacher</th><th>Students</th><th>Active this week</th><th>First-try score</th><th>Homework handed in</th><th>Latest assessment</th></tr></thead><tbody>${cls.map(row).join('')||'<tr><td colspan="7">No classes yet.</td></tr>'}</tbody></table></div>
 <h3>Weakest topics across the department</h3>${weak.length?`<ol class="missed">${weak.map(w=>`<li><span class="pc ${pctCls(w.p)}">${pctTxt(w.p)}</span><span><b>${esc(w.full)}</b> <small class="note">${w.n} answers · ${w.u} students</small></span></li>`).join('')}</ol>`:'<p class="note">Not enough answers yet.</p>'}
 <h3>Teachers</h3><ul class="sw"><li><b>${esc(nm[me.id]||'You')}</b> <span class="note">(head)</span></li>${mem.map(x=>`<li><b>${esc(nm[x.teacher_id]||'Teacher')}</b><span class="note">joined ${when(x.joined_at)}</span><button class="btn g sm" data-rm="${esc(x.teacher_id)}" style="margin-left:auto">Remove</button></li>`).join('')}</ul>`;
 $('dcp').onclick=async()=>{try{await navigator.clipboard.writeText(d.join_code);E.toast('Code copied');}catch(e){E.toast('Code: '+d.join_code);}};
 app.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again';return;}try{await B.removeMember(d.id,b.dataset.rm);deptView();}catch(x){E.toast(x.message);}});};
const deptClassView=async cid=>{busy(app);let c,st,D;try{c=await B.classById(cid).catch(()=>null);if(!c)throw new Error('Class not found.');st=await B.students(cid);D=await classData(c,st);}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}</div></section>`;return;}
 const rows=st.map(s=>({s,P:predict(s.id,D),O:predOf(s.id,D.N)}));
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="${me.role==='school'?'#home':'#dept'}" class="back">← ${me.role==='school'?'School':'Department'}</a><h1>${esc(c.name)}</h1><p>Read-only view${me.role==='school'?' for the school':' for the head of department'}.</p></div></div></section><section class="band"><div class="wrap">${classProgress(D.ca,st)}
 <h3>Predicted grades</h3><div class="tw"><table class="rt"><thead><tr><th>Student</th><th>Combined</th><th>Calculated</th><th>Teacher's grade</th><th>Confidence</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.s.full_name)}</td><td>${r.P.p==null?'–':pctTxt(r.P.p)}</td><td>${esc(r.P.g||'–')}</td><td><b>${esc(r.O&&r.O.g&&r.O.g!=='(calculated)'?r.O.g:'')}</b></td><td>${esc(r.P.conf)}</td></tr>`).join('')}</tbody></table></div>
 <h3>Assessments</h3>${D.A.length?`<ul class="sw">${D.A.map((a,k)=>{const r=D.R[k].filter(x=>!x.absent&&x.total!=null),mx=aMax(a),p=r.length&&mx?r.reduce((t,x)=>t+x.total,0)/r.length/mx:null;return`<li><span class="pc ${pctCls(p)}">${pctTxt(p)}</span>${esc(a.title)} <small class="note">${r.length} marked</small></li>`;}).join('')}</ul>`:'<p class="note">No assessments recorded.</p>'}</div></section>`;};

/* ---------- practicals hub ---------- */
const PRA=window.PRACTICALS||[];const PRM=Object.fromEntries(PRA.map(p=>[p.id,p]));
const labReq=()=>{try{return JSON.parse(localStorage.getItem('ion-labreq')||'[]').filter(i=>PRM[i]);}catch(e){return[];}};
const setLabReq=a=>{try{localStorage.setItem('ion-labreq',JSON.stringify([...new Set(a)]));}catch(e){}};
const labHome=()=>{const T=me.role==='teacher',R=labReq();
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>🧪 Practicals</h1><p>${T?'Every required practical for the chapters on Ionaura: method, equipment, risk assessment, results table and a technician request in one click.':'Method, safety and a results table for every practical, plus links to the virtual lab and practice questions.'}</p></div>${T?`<div><a class="btn p" href="#labreq">Technician request${R.length?` (${R.length})`:''}</a></div>`:''}</div></section>
 <section class="band"><div class="wrap">${SUBJ.map(([n,k,ic])=>{const ps=PRA.filter(p=>p.subj===n);return ps.length?`<h2>${ic} ${n}</h2><div class="hwl">${ps.map(p=>`<a class="hwc" href="#lab-${esc(p.id)}"><b>${esc(p.title)}</b><span>${esc(CHM[p.ch]?CHM[p.ch].code+' '+CHM[p.ch].title:'')} · about ${p.mins} minutes · ${p.kit.length} items of equipment</span><em>${R.includes(p.id)?'✓ in technician request':'Open ›'}</em></a>`).join('')}</div>`:'';}).join('')}
 <p class="note" style="margin-top:20px">Methods are written for Ionaura. Always check them against your school's own risk assessment (for example CLEAPSS or SSERC guidance) before use.</p></div></section>`;};
const labTable=(p,blank)=>`<div class="tw"><table class="rt labt"><thead><tr>${p.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${p.rows.map(r=>`<tr><td><b>${esc(r)}</b></td>${p.cols.slice(1).map(()=>'<td>&nbsp;</td>').join('')}</tr>`).join('')}${blank?`<tr>${p.cols.map(()=>'<td>&nbsp;</td>').join('')}</tr>`:''}</tbody></table></div>`;
const labView=id=>{const p=PRM[id];if(!p){location.hash='#lab';return;}const T=me.role==='teacher',R=labReq(),ch=CHM[p.ch];
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#lab" class="back noprint">← Practicals</a><h1>${esc(p.title)}</h1><p>${esc(ch?ch.code+' '+ch.title:'')} · about ${p.mins} minutes</p></div><div class="noprint acts">${T?`<button class="btn p" id="lrq">${R.includes(p.id)?'✓ In technician request':'Add to technician request'}</button>`:''}<button class="btn g" id="lps">Print ${T?'student sheet':'this sheet'}</button></div></div></section>
 <section class="band"><div class="wrap lab"><div class="psum"><p><b>Aim:</b> ${esc(p.aim)}</p></div>
 <div class="two"><div><h3>You will need (per group)</h3><ul class="kit">${p.kit.map(([i,q])=>`<li><span>${esc(i)}</span><b>${esc(String(q))}</b></li>`).join('')}</ul></div>
 <div><h3>Variables</h3><p><b>Independent (you change):</b> ${esc(p.vars.iv)}</p><p><b>Dependent (you measure):</b> ${esc(p.vars.dv)}</p><p><b>Control (keep the same):</b> ${p.vars.cv.map(esc).join('; ')}</p></div></div>
 <h3>Method</h3><ol class="meth">${p.method.map(m=>`<li>${esc(m)}</li>`).join('')}</ol>
 <h3>Safety</h3><div class="tw"><table class="rt"><thead><tr><th>Hazard</th><th>Risk</th><th>How to reduce the risk</th></tr></thead><tbody>${p.safety.map(s=>`<tr>${s.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <h3>Results table</h3>${labTable(p,true)}
 <div class="noprint-s"><h3>What you should find</h3><details ${T?'open':''}><summary>${T?'Expected results':'Show after you have done the practical'}</summary><p>${esc(p.expect)}</p></details>
 <h3>Sources of error</h3><ul>${p.errors.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div>
 <div class="acts noprint"><a class="btn g" href="#ch-${esc(p.ch)}~${esc(p.sec)}">Practise questions on this topic ›</a>${ch?`<a class="btn g" href="#ch-${esc(p.ch)}">Open ${esc(ch.code)} (virtual labs and simulators) ›</a>`:''}</div>
 <p class="note">Check this method against your school's own risk assessment before use.</p></div></section>`;
 $('lps').onclick=()=>{document.body.classList.add('prlab');window.print();setTimeout(()=>document.body.classList.remove('prlab'),500);};
 if($('lrq'))$('lrq').onclick=()=>{const r=labReq();if(r.includes(p.id)){setLabReq(r.filter(x=>x!==p.id));}else setLabReq([...r,p.id]);labView(id);E.toast(labReq().includes(p.id)?'Added to technician request':'Removed');};};
const labReqView=async()=>{const R=labReq();let cs=[];try{cs=await B.classes();}catch(e){}let tech='';try{tech=localStorage.getItem('ion-tech')||'';}catch(e){}
 const d=new Date(Date.now()+864e5).toISOString().slice(0,10);
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#lab" class="back noprint">← Practicals</a><h1>Technician request</h1><p>Choose the lesson details. Quantities are multiplied by the number of groups.</p></div></div></section>
 <section class="band"><div class="wrap">${R.length?`<form class="hwf noprint" id="tqf"><div class="grid2"><label>Class<select id="tqc">${cs.map(c=>`<option>${esc(c.name)}</option>`).join('')}<option>Other</option></select></label><label>Date<input id="tqd" type="date" value="${d}"></label><label>Lesson / period<input id="tqp" maxlength="40" placeholder="e.g. Period 3"></label><label>Room<input id="tqr" maxlength="40" placeholder="e.g. Lab 2"></label><label>Number of groups<input id="tqg" type="number" min="1" max="20" value="8"></label><label>Technician's email (saved on this device)<input id="tqe" type="email" value="${esc(tech)}"></label></div><label>Notes for the technician<input id="tqn" maxlength="300" placeholder="e.g. please make the agar the day before"></label></form><div id="tqo"></div>
 <div class="acts noprint"><button class="btn p" id="tqpr">Print request</button><button class="btn g" id="tqm">Email to technician</button><button class="btn g" id="tqcl">Clear list</button></div>`:`<p class="lede">Your request is empty. Open a practical and press <b>Add to technician request</b>.</p><a class="btn p" href="#lab">Browse practicals</a>`}</div></section>`;
 if(!R.length)return;
 const qty=(q,g)=>{if(typeof q==='number')return q*g;const m=String(q).match(/^(\d+(?:\.\d+)?)\s*(cm³|g|ml)?(.*)$/);if(m&&m[2])return+(+m[1]*g).toFixed(1)+' '+m[2]+m[3];return q+(/shared|per student/.test(String(q))?'':' per group');};
 const build=()=>{const g=Math.max(1,+$('tqg').value||1);return{g,html:`<div class="treq"><h2>Technician request</h2><p><b>Teacher:</b> ${esc(me.full_name)} · <b>Class:</b> ${esc($('tqc').value)} · <b>Date:</b> ${$('tqd').value?new Date($('tqd').value).toLocaleDateString([], {weekday:'long',day:'numeric',month:'long'}):''} · <b>Lesson:</b> ${esc($('tqp').value)} · <b>Room:</b> ${esc($('tqr').value)} · <b>Groups:</b> ${g}</p>${$('tqn').value?`<p><b>Notes:</b> ${esc($('tqn').value)}</p>`:''}${R.map(id=>{const p=PRM[id];return`<h3>${esc(p.title)} <small>(${esc(CHM[p.ch]?CHM[p.ch].code:'')}, about ${p.mins} min)</small></h3><table class="rt"><thead><tr><th>Item</th><th>Per group</th><th>Total for ${g} groups</th></tr></thead><tbody>${p.kit.map(([i,q])=>`<tr><td>${esc(i)}</td><td>${esc(String(q))}</td><td><b>${esc(String(qty(q,g)))}</b></td></tr>`).join('')}</tbody></table><p class="note">Hazards: ${p.safety.map(s=>esc(s[0])+' ('+esc(s[1]).toLowerCase()+')').join('; ')}</p>`;}).join('')}</div>`};};
 const show=()=>{$('tqo').innerHTML=build().html;};show();$('tqf').oninput=show;$('tqf').onchange=show;
 $('tqpr').onclick=()=>{show();document.body.classList.add('prreq');window.print();setTimeout(()=>document.body.classList.remove('prreq'),500);};
 $('tqcl').onclick=()=>{setLabReq([]);labReqView();};
 $('tqm').onclick=()=>{const e=$('tqe').value.trim();try{localStorage.setItem('ion-tech',e);}catch(x){}const g=Math.max(1,+$('tqg').value||1);
  const body=`Technician request\nTeacher: ${me.full_name}\nClass: ${$('tqc').value}\nDate: ${$('tqd').value}\nLesson: ${$('tqp').value}\nRoom: ${$('tqr').value}\nGroups: ${g}\n${$('tqn').value?'Notes: '+$('tqn').value+'\n':''}\n`+R.map(id=>{const p=PRM[id];return`${p.title}\n`+p.kit.map(([i,q])=>`- ${i}: ${q} per group, total ${qty(q,g)}`).join('\n');}).join('\n\n');
  location.href=`mailto:${encodeURIComponent(e)}?subject=${encodeURIComponent('Practical request: '+$('tqc').value+' '+$('tqd').value)}&body=${encodeURIComponent(body)}`;};};

/* ---------- account types: student / teacher / school, approvals ---------- */
const GENERIC=/^(gmail|googlemail|hotmail|outlook|live|msn|passport|yahoo|ymail|rocketmail|icloud|me|mac|aol|aim|proton|protonmail|pm|tutanota|tuta|gmx|mail|email|inbox|yandex|zoho|sapo|iol|clix|netcabo|vodafone|meo|nos|telepac|hey|fastmail|qq|163|126|sina|naver|daum|web|t-online|freenet|orange|free|sfr|laposte|wanadoo|libero|virgilio|tiscali|btinternet|sky|virginmedia|comcast|att|verizon|bellsouth|cox|charter|rediffmail|mailinator|guerrillamail|tempmail|10minutemail|yopmail)\./;
const domOf=e=>String(e||'').toLowerCase().split('@')[1]||'';
const isGeneric=e=>{const d=domOf(e);return !d||!d.includes('.')||GENERIC.test(d);};
const pendingView=(kind,info)=>{const rej=info&&info.status==='rejected';
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><h1>${kind==='school'?'🏫 School account':'👩‍🏫 Teacher account'}</h1><p>${esc(me.full_name)} · ${esc(me.email||'')}</p></div></div></section><section class="band"><div class="wrap"><div class="psum"><p>${rej?`This ${kind} account was <b>not approved</b>. If you think this is a mistake, contact ${kind==='school'?'Ionaura':'your school\'s Ionaura administrator or Ionaura'} at <a href="mailto:moellaithy96@gmail.com">moellaithy96@gmail.com</a>.`:kind==='school'?`Thank you. <b>${esc(info.name)}</b> is waiting to be approved by Ionaura. We check every school before it can see any data. You will get full access as soon as it is approved, usually within one working day.`:`Your teacher account is waiting for approval by <b>${info&&info.school_id?'your school\'s Ionaura administrator':'Ionaura'}</b>. We check that you work at the school before you can create classes or see any student data.`}</p></div>
 <p class="note">For safety, teacher and school accounts must use a school email address and are approved by a person before they work. Meanwhile you can look around the practice chapters and the practicals.</p><div class="acts"><a class="btn g" href="#lab">Practicals</a><a class="btn g" href="schools.html">About Ionaura for schools</a></div></div></section>`;};
const pendingBox=async(c)=>{let P=[];try{P=await B.pendingStudents(c.id);}catch(e){return'';}if(!P.length)return'';const R=c.roster||[];
 return`<div class="pend"><h3>🙋 ${P.length} student${P.length>1?'s':''} asking to join</h3><p class="note">Only approve students you know are in this class. Until you approve them, they cannot see anything of the class and nobody in it can see them.</p>${P.map(p=>{const onList=R.length?R.some(n=>sameName(n,p.full_name)):null;return`<div class="prow" data-p="${esc(p.id)}"><b>${esc(p.full_name)}</b>${onList===true?'<span class="tag ok">on your class list</span>':onList===false?'<span class="tag late">not on your class list</span>':''}<small class="note">asked ${when(p.requested_at)}</small><span class="nact"><button class="btn p sm" data-ok="1">Approve</button><button class="btn g sm" data-ok="0">Decline</button></span></div>`;}).join('')}</div>`;};
const bindPending=(c)=>{app.querySelectorAll('.prow').forEach(r=>r.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{try{await B.decideStudent(r.dataset.p,b.dataset.ok==='1');E.toast(b.dataset.ok==='1'?'Approved':'Declined');classView(c);}catch(x){E.toast(x.message);}}));};
const classesOverview=async(el,tids)=>{let names,cls,stBy={},ca=[],hwBy={},subBy={},asBy={};
 try{[names,cls]=await Promise.all([B.peopleNames(tids),B.classesOf(tids)]);
  await Promise.all(cls.map(async c=>{stBy[c.id]=await B.students(c.id);const h=(await B.classHomework(c.id)).filter(x=>!isCh(x));hwBy[c.id]=h;subBy[c.id]=(await Promise.all(h.map(x=>B.submissionsFor(x.id).catch(()=>[])))).flat();const A=await B.assessments(c.id).catch(()=>[]);asBy[c.id]=await Promise.all(A.map(async a=>({a,r:await B.results(a.id).catch(()=>[])})));}));
  ca=await B.classAttempts(Object.values(stBy).flat().map(s=>s.id));}catch(e){el.innerHTML=errBox(e);return;}
 const nm=Object.fromEntries(names.map(p=>[p.id,p.full_name]));const mon=monday();
 const row=c=>{const st=stBy[c.id]||[],ids=new Set(st.map(s=>s.id)),A=ca.filter(a=>ids.has(a.user_id));const act=new Set(A.filter(a=>new Date(a.created_at)>=mon).map(a=>a.user_id)).size;const p=avgOf(real(A));const hs=hwBy[c.id]||[],sb=subBy[c.id]||[];const due=hs.filter(h=>h.due_at&&new Date(h.due_at)<new Date());const comp=due.length&&st.length?sb.filter(s=>due.some(h=>h.id===s.homework_id)).length/(due.length*st.length):null;
  const la=(asBy[c.id]||[]).slice().sort((x,y)=>String(y.a.held_on||'').localeCompare(String(x.a.held_on||'')))[0];let lav=null;if(la){const r=la.r.filter(x=>!x.absent&&x.total!=null),mx=aMax(la.a);lav=r.length&&mx?r.reduce((t,x)=>t+x.total,0)/r.length/mx:null;}
  return`<tr><td><a href="#dc-${esc(c.id)}"><b>${esc(c.name)}</b></a></td><td>${esc(nm[c.teacher_id]||'')}</td><td>${st.length}</td><td>${act}/${st.length}</td><td>${p==null?'–':`<b class="${pctCls(p)}">${pctTxt(p)}</b>`}</td><td>${comp==null?'–':`<b class="${pctCls(comp)}">${pctTxt(comp)}</b>`}</td><td>${la?`${esc(la.a.title)}: ${lav==null?'–':`<b class="${pctCls(lav)}">${pctTxt(lav)}</b>`}`:'–'}</td></tr>`;};
 const m=sectionStats(real(ca));const weak=Object.entries(m).filter(([,v])=>v.n>=10).map(([k,v])=>{const[ch,s]=k.split('|');const c=CHM[ch],sec=c&&c.sections.find(x=>x[0]===s);return{full:secName(c?c.code:ch,sec?sec[1]:s),p:v.s/v.n,n:v.n,u:v.users.size};}).sort((a,b)=>a.p-b.p).slice(0,8);
 el.innerHTML=`<div class="kpis"><div><b>${tids.length}</b><span>teachers</span></div><div><b>${cls.length}</b><span>classes</span></div><div><b>${Object.values(stBy).flat().length}</b><span>students</span></div><div><b class="${pctCls(avgOf(real(ca)))}">${pctTxt(avgOf(real(ca)))}</b><span>average first-try score</span></div></div>
 <h3>Classes</h3><div class="tw"><table class="rt stack"><thead><tr><th>Class</th><th>Teacher</th><th>Students</th><th>Active this week</th><th>First-try score</th><th>Homework handed in</th><th>Latest assessment</th></tr></thead><tbody>${cls.map(row).join('')||'<tr><td colspan="7">No classes yet.</td></tr>'}</tbody></table></div>
 <h3>Weakest topics</h3>${weak.length?`<ol class="missed">${weak.map(w=>`<li><span class="pc ${pctCls(w.p)}">${pctTxt(w.p)}</span><span><b>${esc(w.full)}</b> <small class="note">${w.n} answers · ${w.u} students</small></span></li>`).join('')}</ol>`:'<p class="note">Not enough answers yet.</p>'}`;};
const schoolHome=async()=>{busy(app);let S,T,R;try{S=await B.mySchool();if(!S)throw new Error('School not found.');[T,R]=await Promise.all([B.schoolTeachers(S.id),B.teacherRequests()]);}catch(e){app.innerHTML=`<section class="band"><div class="wrap">${errBox(e)}</div></section>`;return;}
 const pend=R.filter(r=>r.status==='pending');
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><h1>🏫 ${esc(S.name)}</h1><p>School account · ${esc(S.domains.map(d=>'@'+d).join(', '))}${S.country?' · '+esc(S.country):''}</p></div></div></section>
 <section class="band"><div class="wrap">
 <h2>Teacher requests</h2>${pend.length?pend.map(r=>`<div class="prow" data-t="${esc(r.user_id)}"><b>${esc(r.full_name||'')}</b><span class="note">${esc(r.email)}</span><small class="note">asked ${when(r.created_at)}</small><span class="nact"><button class="btn p sm" data-ok="1">Approve</button><button class="btn g sm" data-ok="0">Decline</button></span></div>`).join(''):'<p class="note">No teachers waiting. Teachers sign up at ionaura.app with their school email (for example name@'+esc(S.domains[0])+') and their request appears here.</p>'}
 <h2>Teachers</h2>${T.length?`<ul class="sw">${T.map(t=>`<li><b>${esc(t.full_name)}</b><button class="btn g sm" data-rm="${esc(t.id)}" style="margin-left:auto">Remove</button></li>`).join('')}</ul>`:'<p class="note">No approved teachers yet.</p>'}
 <h2>Student accounts</h2><label class="chk"><input type="checkbox" id="sso" ${S.students_school_email_only?'checked':''}> Students must use a school email (@${esc(S.domains.join(', @'))}) to join classes</label><p class="note">Leave this off if some students do not have a school email. Either way, a student only enters a class after their teacher approves them.</p>
 <h2>School overview</h2><p class="note">Read-only: you can see every class in the school, but only teachers can change anything.</p><div id="sov"><div class="loading">Gathering the school's data…</div></div></div></section>`;
 app.querySelectorAll('[data-t] [data-ok]').forEach(b=>b.onclick=async()=>{const t=b.closest('[data-t]').dataset.t;try{await B.decideTeacher(t,b.dataset.ok==='1');E.toast(b.dataset.ok==='1'?'Teacher approved':'Declined');schoolHome();}catch(x){E.toast(x.message);}});
 app.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to remove';return;}try{await B.removeTeacher(b.dataset.rm);schoolHome();}catch(x){E.toast(x.message);}});
 $('sso').onchange=async e=>{try{await B.setSchoolSetting(e.target.checked);E.toast('Saved');}catch(x){E.toast(x.message);e.target.checked=!e.target.checked;}};
 classesOverview($('sov'),T.map(t=>t.id));};
const ownerView=async()=>{if(!me.owner){location.hash='#home';return;}busy(app);let S,R;try{[S,R]=await Promise.all([B.allSchools(),B.teacherRequests()]);}catch(e){app.innerHTML=errBox(e);return;}
 const ps=S.filter(s=>s.status==='pending'),pt=R.filter(r=>r.status==='pending'&&!r.school_id);
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Classes</a><h1>🛡️ Ionaura approvals</h1><p>Only you see this page. Check each school and teacher is real before approving: for example, look up the school's website or reply to their school email.</p></div></div></section>
 <section class="band"><div class="wrap"><h2>Schools waiting (${ps.length})</h2>${ps.map(s=>`<div class="prow" data-s="${esc(s.id)}"><b>${esc(s.name)}</b><span class="note">${esc(s.domains.join(', '))}${s.country?' · '+esc(s.country):''} · ${esc(s.admin_name||'')} &lt;${esc(s.admin_email||'')}&gt;</span><small class="note">${when(s.created_at)}</small><span class="nact"><button class="btn p sm" data-ok="1">Approve</button><button class="btn g sm" data-ok="0">Reject</button></span></div>`).join('')||'<p class="note">None.</p>'}
 <h2>Teachers waiting, school not on Ionaura yet (${pt.length})</h2>${pt.map(r=>`<div class="prow" data-t="${esc(r.user_id)}"><b>${esc(r.full_name||'')}</b><span class="note">${esc(r.email)}${r.school_name?' · '+esc(r.school_name):''}</span><small class="note">${when(r.created_at)}</small><span class="nact"><button class="btn p sm" data-ok="1">Approve</button><button class="btn g sm" data-ok="0">Reject</button></span></div>`).join('')||'<p class="note">None.</p>'}
 <h2>All schools</h2><ul class="sw">${S.map(s=>`<li><b>${esc(s.name)}</b><span class="tag ${s.status==='approved'?'ok':s.status==='rejected'?'late':'no'}">${esc(s.status)}</span><span class="note">${esc(s.domains.join(', '))}</span></li>`).join('')||'<li>No schools yet.</li>'}</ul></div></section>`;
 app.querySelectorAll('[data-s] [data-ok]').forEach(b=>b.onclick=async()=>{try{await B.decideSchool(b.closest('[data-s]').dataset.s,b.dataset.ok==='1');E.toast('Done');ownerView();}catch(x){E.toast(x.message);}});
 app.querySelectorAll('[data-t] [data-ok]').forEach(b=>b.onclick=async()=>{try{await B.decideTeacher(b.closest('[data-t]').dataset.t,b.dataset.ok==='1');E.toast('Done');ownerView();}catch(x){E.toast(x.message);}});};

/* ---------- routing ---------- */
const route=async()=>{if(!me)return;window.onbeforeunload=null;const h=location.hash.slice(1);topbar();app.onchange=null;
 if(h.startsWith('ch-')){const[cid,sk]=h.slice(3).split('~');return practiceView(cid,sk);}
 if(h==='fix'&&me.role!=='teacher')return fixView();
 if(h==='plan'&&me.role!=='teacher')return planView();
 if(h.startsWith('sub-'))return subjectView(decodeURIComponent(h.slice(4)));
 if(h==='exam'||h==='exam-paper'){clearInterval(examTimer);return examSetup();}
 if(h.startsWith('hw-')&&me.role!=='teacher')return homeworkView(h.slice(3));
 if(h.startsWith('hwr-')&&me.role==='teacher')return hwResults(h.slice(4));
 if(h.startsWith('st-')&&me.role==='teacher')return studentReport(h.slice(3));
 if(h.startsWith('as-')&&me.role==='teacher')return assessView(h.slice(3));
 if(h==='dept'&&me.role==='teacher')return deptView();
 if(h==='lab')return labHome();
 if(h==='labreq'&&me.role==='teacher')return labReqView();
 if(h.startsWith('lab-'))return labView(h.slice(4));
 if(h.startsWith('dc-')&&(me.role==='teacher'||me.role==='school'))return deptClassView(h.slice(3));
 if(h==='owner'&&me.owner)return ownerView();
 if(h==='me'&&me.role!=='teacher')return myProgress();
 if(me.role==='school')return schoolHome();
 if(me.role==='student'&&me._req)return pendingView(me._req.kind,me._req.info);
 return me.role==='teacher'?teacherHome():studentHome();};
addEventListener('hashchange',route);
const boot=async()=>{
 {const jq=new URLSearchParams(location.search).get('join');if(jq){try{localStorage.setItem('triad-pending-code',jq.trim().toUpperCase())}catch(e){}history.replaceState(null,'',location.pathname+location.hash);}}
 if(new URLSearchParams(location.search).get('reset')){const s=await B.session();if(s)return resetView();}
 const s=await B.session();if(!s){me=null;return authView();}
 try{me=await B.profile();}catch(e){app.innerHTML=errBox(e);return;}
 if(me.role==='student'&&!me.class_id){const[tr,sc]=await Promise.all([B.myTeacherRequest().catch(()=>null),B.mySchool().catch(()=>null)]);me._req=sc?{kind:'school',info:sc}:tr?{kind:'teacher',info:tr}:null;}
 const pc=(()=>{try{return localStorage.getItem('triad-pending-code')}catch(e){return null}})();
 if(pc&&!me.class_id&&me.role==='student'){try{await B.joinClass(pc);me=await B.profile();}catch(e){}try{localStorage.removeItem('triad-pending-code')}catch(e){}}
 flush();route();};
B.onAuth((ev)=>{if(ev==='PASSWORD_RECOVERY')return resetView();if(ev==='SIGNED_IN'||ev==='SIGNED_OUT'){if(ev==='SIGNED_IN'&&me)return;boot();}});
boot();
})();
