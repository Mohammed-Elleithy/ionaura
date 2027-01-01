/* Data layer. Uses Supabase when config.js has keys; otherwise a demo that saves in this browser. */
window.Backend=(()=>{
const C=window.TRIAD_CONFIG||{};
const live=!!(C.supabaseUrl&&C.supabaseAnonKey&&!/YOUR-/.test(C.supabaseUrl)&&window.supabase);
const ok=(r)=>{if(r.error)throw new Error(r.error.message);return r.data;};
const code=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';const b=new Uint32Array(6);crypto.getRandomValues(b);b.forEach(x=>s+=a[x%a.length]);return s;};

/* Demo engine for Ionaura Challenge: mirrors migration_v38 in this browser (localStorage, so several tabs can play). */
const G2W=['PROTON','NEUTRON','ELECTRON','PHOTON','QUARK','ISOTOPE','ENZYME','NUCLEUS','PLASMA','CATALYST','GENOME','OSMOSIS','MITOSIS','ALKALI','NEURON','VECTOR'];const shufA=A=>{A=[...A];for(let i=A.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[A[i],A[j]]=[A[j],A[i]];}return A;};
const G2K='ion-g2';const g2L=()=>{try{return JSON.parse(localStorage.getItem(G2K))||{games:{}};}catch(e){return{games:{}};}};
const g2=(op,u,a)=>navigator.locks&&navigator.locks.request?navigator.locks.request('ion-g2',()=>g2s(op,u,a)):Promise.resolve().then(()=>g2s(op,u,a));
const g2s=(op,u,a)=>{const S=g2L();let r=null;const now=Date.now();const byCode=c=>Object.values(S.games).find(g=>g.code===String(c||'').toUpperCase().trim());
 const rnd=Math.random;const ev=(g,kind,actor,target,amount)=>{g.eid=(g.eid||0)+1;g.events.push({id:g.eid,kind,actor,target:target||null,amount:amount==null?null:amount});if(g.events.length>200)g.events.shift();};
 const P=(g)=>g&&g.players[u];
 if(op==='create'){Object.values(S.games).forEach(g=>{if(g.host===u&&g.state!=='ended')g.state='ended';});if(!a.questions||a.questions.length<3)throw new Error('A game needs at least 3 questions');
  let c;do{c=code();}while(byCode(c));const id='g2-'+now;S.games[id]={id,code:c,host:u,mode:a.mode,title:a.title||null,settings:a.settings||{},shared:a.mode==='boss'?{hp:0,max:0}:{},state:'lobby',pool:a.questions,players:{},answers:[],events:[],eid:0,created_at:new Date(now).toISOString()};r={id,code:c,mode:a.mode};}
 else if(op==='join'){const g=byCode(a.code);if(!g||g.state==='ended')throw new Error('No open game with that code. Check the code on the screen.');if(g.host===u)throw new Error('You are the host of this game.');
  const w=String(a.name||'Player').trim().split(/\s+/);const nm=w.length>1?w[0]+' '+w[w.length-1][0]+'.':w[0];
  g.players[u]=Object.assign(g.players[u]||{user_id:u,name:nm,score:0,correct:0,answered:0,streak:0,pending:false,st:{}},{nick:a.nick||null,av:Math.max(0,Math.min(23,a.av|0)),seen_at:new Date(now).toISOString()});{const k=g.mode==='boss'?0:+g.settings.teams||0,me=g.players[u];if(k&&me.team==null){const n=Array.from({length:k},(_,t)=>Object.values(g.players).filter(x=>x.team===t).length);me.team=n.indexOf(Math.min(...n));}}r={ok:true,id:g.id,mode:g.mode,state:g.state,title:g.title,names:g.settings.names||'real',name:nm};}
 else if(op==='status'){const g=byCode(a.code);if(!g)throw new Error('Game not found');const p=P(g);if(!p)throw new Error('Not in this game');p.seen_at=new Date(now).toISOString();const L=Object.values(g.players);
  const st=g.state==='live'&&g.ends_at&&now>Date.parse(g.ends_at)?'ended':g.state;
  r={id:g.id,mode:g.mode,state:st,title:g.title,now:new Date(now).toISOString(),ends_at:g.ends_at||null,settings:g.settings,shared:g.shared,
   me:{...p,rank:1+L.filter(x=>x.score>p.score).length,players:L.length},teams:p.team==null?null:Array.from({length:+g.settings.teams},(_,t)=>{const T=L.filter(x=>x.team===t);return{t,n:T.length,avg:T.length?Math.round(T.reduce((q,x)=>q+x.score,0)/T.length):0};}),questions:a.wq&&g.state!=='lobby'?g.pool.map(q=>({p:q.p,o:q.o,r:q.r||null})):null};}
 else if(op==='start'){const g=S.games[a.id];if(!g||g.host!==u)throw new Error('Not your game');const m=Math.max(1,Math.min(30,a.min||7));
  if(g.mode==='boss'){const hp=Math.max(500,Object.keys(g.players).length*m*450);g.shared={hp,max:hp};}g.state='live';g.started_at=new Date(now).toISOString();g.ends_at=new Date(now+m*60000).toISOString();r={ok:true,now:new Date(now).toISOString(),ends_at:g.ends_at,shared:g.shared};}
 else if(op==='answer'){const g=byCode(a.code);if(!g||g.state!=='live'||now>Date.parse(g.ends_at)+3000)r={over:true};else{const p=P(g);if(!p)throw new Error('Not in this game');
  if((p.st.la&&now-p.st.la<900)||p.st.lq===a.qi)r={wait:true};else{const q=g.pool[a.qi];if(!q)throw new Error('No such question');const ok=q.a===a.c;let add=0,hp=null;g.answers.push({user_id:u,qi:a.qi,correct:ok});
  if(['treasure','hack','fish'].includes(g.mode))p.pending=ok;
  else if(g.mode==='power'){if(ok){const inc=p.st.inc||10,mult=p.st.mult||1;add=Math.round(inc*mult*(1+Math.min(p.streak,4)*0.25));p.st.bal=(p.st.bal||0)+add;p.st.inc=inc;p.score+=add;}}
  else if(g.mode==='race'){const goal=+g.settings.goal||15;if(ok){p.score=Math.min(goal,p.score+1);add=1;if(p.score>=goal&&!g.shared.winner){g.shared.winner=u;g.shared.wname=p.nick||p.name;g.ends_at=new Date(Math.min(Date.parse(g.ends_at),now+4000)).toISOString();ev(g,'finish',u);}}}
  else if(g.mode==='boss'){if(ok){add=100+Math.min(p.streak,4)*25;g.shared.hp=Math.max(0,(g.shared.hp||0)-add);hp=g.shared.hp;p.score+=add;if(hp===0&&!g.shared.beaten){g.shared.beaten=new Date(now).toISOString();g.ends_at=new Date(Math.min(Date.parse(g.ends_at),now+4000)).toISOString();ev(g,'beaten',u);}}}
  p.st.la=now;p.st.lq=a.qi;p.answered++;if(ok){p.correct++;p.streak++;}else p.streak=0;p.seen_at=new Date(now).toISOString();
  if(ok&&[5,10,15,20].includes(p.streak))ev(g,'streak',u,null,p.streak);
  r={ok,a:q.a,ex:q.ex||null,add,score:p.score,streak:p.streak,pending:p.pending,st:p.st,hp};}}}
 else if(op==='chest'){const g=byCode(a.code);const p=P(g);if(!g||g.state!=='live'||g.mode!=='treasure')throw new Error('Not now');if(!p||!p.pending)throw new Error('Answer a question right first');
  const kindM=!!g.settings.kind,base=10+Math.min(p.correct,30)*4,x=rnd();let k,amt=0,t=null;
  if(kindM){if(x<.55){k='gain';amt=base+Math.floor(rnd()*base);}else if(x<.8){k='big';amt=base*3;}else if(x<.92){k='double';amt=Math.min(Math.max(p.score,base),2000);}else{k='gift';amt=base;}}
  else{if(x<.4){k='gain';amt=base+Math.floor(rnd()*base);}else if(x<.55){k='big';amt=base*3;}else if(x<.63){k='double';amt=Math.min(Math.max(p.score,base),2000);}else if(x<.78)k='steal';else if(x<.82)k='swap';else if(x<.92){k='lose';amt=-Math.floor(p.score*(.1+rnd()*.15));}else k='nothing';}
  if(['steal','swap','gift'].includes(k)){const O=Object.values(g.players).filter(o=>o.user_id!==u&&(k==='gift'||o.score>0));t=O.length?O[Math.floor(rnd()*O.length)]:null;
   const nt=(x,kk,n)=>{x.st={...(x.st||{}),nt:{k:kk,by:p.nick||p.name,n,at:new Date().toISOString()+Math.random()}};};if(!t){k='gain';amt=base;}else if(k==='steal'){amt=Math.max(1,Math.floor(t.score*(.1+rnd()*.15)));t.score-=amt;nt(t,'steal',amt);}else if(k==='swap'){if(t.score<=p.score){k='gain';amt=base;t=null;}else{amt=t.score-p.score;t.score=p.score;nt(t,'swap',amt);}}else if(k==='gift'){t.score+=amt;nt(t,'gift',amt);}}
  p.score=Math.max(0,p.score+amt);p.pending=false;if(['steal','swap','double','big','gift'].includes(k))ev(g,k,u,t&&t.user_id,Math.abs(amt));r={kind:k,amount:amt,score:p.score,target:t?(t.nick||t.name):null};}
 else if(op==='buy'){const g=byCode(a.code);const p=P(g);if(!g||g.state!=='live'||g.mode!=='power')throw new Error('Not now');if(!p)throw new Error('Not in this game');const lv=(p.st.lv||{})[a.item]||0;
  const C={solar:Math.round(40*1.5**lv),wind:Math.round(150*1.6**lv),hydro:Math.round(500*1.7**lv),fusion:Math.round(2000*2.5**lv)}[a.item];if(C==null)throw new Error('Unknown upgrade');if(a.item==='fusion'&&lv>=3)throw new Error('Maximum level');
  if((p.st.bal||0)<C)throw new Error('Not enough energy yet');p.st.bal-=C;p.st.inc=p.st.inc||10;p.st.mult=p.st.mult||1;if(a.item==='solar')p.st.inc+=5;else if(a.item==='wind')p.st.inc+=20;else if(a.item==='hydro')p.st.inc+=75;else p.st.mult*=2;
  p.st.lv={...(p.st.lv||{}),[a.item]:lv+1};if(['hydro','fusion'].includes(a.item))ev(g,'buy_'+a.item,u,null,lv+1);r={ok:true,st:p.st};}
 else if(op==='setpw'){const g=byCode(a.code);const p=P(g);if(!g||g.mode!=='hack'||!p)throw new Error('Not now');const w=String(a.w||'').toUpperCase();if(!G2W.includes(w))throw new Error('Pick one of the passwords shown');p.st.pw=w;r={ok:true};}
 else if(op==='chip'){const g=byCode(a.code);const p=P(g);if(!g||g.state!=='live'||g.mode!=='hack')throw new Error('Not now');if(!p||!p.pending)throw new Error('Answer a question right first');
  const base=10+Math.min(p.correct,30)*4,x=rnd(),kindM=!!g.settings.kind;let k,amt=0,T=null;
  if(x<.42){k='gain';amt=base+Math.floor(rnd()*base);}else if(x<.58){k='big';amt=base*3;}else if(x<.66){k='double';amt=Math.min(Math.max(p.score,base),2000);}else if(x<.70){k='triple';amt=Math.min(Math.max(p.score*2,base),3000);}else if(x<.96&&!kindM)k='hack';else{k='gain';amt=base;}
  if(k==='hack'){T=shufA(Object.values(g.players).filter(o=>o.user_id!==u&&o.score>0)).slice(0,3).map(o=>({u:o.user_id,n:o.nick||o.name,av:o.av,s:o.score}));if(!T.length){k='gain';amt=base;T=null;}}
  p.score+=amt;p.pending=false;if(T){delete p.st.ht;delete p.st.ho;p.st.hk=T.map(t=>t.u);}if(['big','double','triple'].includes(k))ev(g,k,u,null,amt);r={kind:k,amount:amt,score:p.score,targets:T};}
 else if(op==='hack'){const g=byCode(a.code);const p=P(g);if(!g||g.state!=='live'||g.mode!=='hack')throw new Error('Not now');if(!p||!(p.st.hk||[]).includes(a.t))throw new Error('Pick one of the players shown');const t=g.players[a.t];if(!t)throw new Error('That player has left');
  if(!t.st.pw)t.st.pw=G2W[Math.floor(rnd()*G2W.length)];const opts=shufA([t.st.pw,...shufA(G2W.filter(w=>w!==t.st.pw)).slice(0,2)]);delete p.st.hk;p.st.ht=a.t;p.st.ho=opts;r={options:opts,name:t.nick||t.name};}
 else if(op==='guess'){const g=byCode(a.code);const p=P(g);if(!g||g.state!=='live'||g.mode!=='hack')throw new Error('Not now');if(!p||!p.st.ht)throw new Error('Pick a player to hack first');const t=g.players[p.st.ht];const ok=!!t&&String(a.w).toUpperCase()===t.st.pw;let amt=0;
  if(ok){amt=Math.max(1,Math.floor(t.score*(.15+rnd()*.2)));t.score-=amt;t.st.nt={k:'hack',by:p.nick||p.name,n:amt,at:new Date().toISOString()+rnd()};ev(g,'hack',u,t.user_id,amt);}else if(t)t.st.nt={k:'blocked',by:p.nick||p.name,n:0,at:new Date().toISOString()+rnd()};
  p.score+=amt;delete p.st.ht;delete p.st.ho;r={ok,amount:amt,score:p.score,word:ok?t.st.pw:null};}
 else if(op==='cast'){const g=byCode(a.code);const p=P(g);if(!g||g.state!=='live'||g.mode!=='fish')throw new Error('Not now');if(!p||!p.pending)throw new Error('Answer a question right first');
  const fz=g.shared.fz&&Date.parse(g.shared.fz)>now,x=rnd();const T=[[.07,'boot',0,0],[.31,'sardine',1,3],[.49,'clown',2,5],[.63,'crab',3,8],[.74,'puffer',5,12],[.83,'squid',8,20],[.89,'octopus',12,30],[.93,'shark',40,90],[.945,'whale',100,200]];
  let f=T.find(t=>x<t[0]);if(!f)f=fz?[1,'jelly',4,10]:[1,'axolotl',25,25];let kg=f[2]+Math.floor(rnd()*(f[3]-f[2]+1));if(fz)kg*=2;let until=null;
  if(f[1]==='axolotl'){until=new Date(now+30000).toISOString();g.shared.fz=until;g.shared.fzby=p.nick||p.name;ev(g,'frenzy',u);}else if(f[1]==='shark'||f[1]==='whale')ev(g,'catch_'+f[1],u,null,kg);
  p.score+=kg;p.pending=false;p.st.best=Math.max(p.st.best||0,kg);p.st.n=(p.st.n||0)+1;r={fish:f[1],kg,frenzy:!!fz,fz:until||g.shared.fz||null,score:p.score};}
 else if(op==='finish'){const g=S.games[a.id];if(!g||g.host!==u)throw new Error('Not your game');g.state='ended';r={ok:true};}
 else if(op==='team'){const g=S.games[a.id],k=+((g||{}).settings||{}).teams||0;if(g&&g.host===u&&g.state==='lobby'&&k){if(a.u){if(g.players[a.u])g.players[a.u].team=a.t;}else shufA(Object.keys(g.players)).forEach((x,i)=>g.players[x].team=i%k);}r={ok:true};}
 else if(op==='kick'){const g=S.games[a.id];if(g&&g.host===u)delete g.players[a.u];r=null;}
 else if(op==='host'){const g=S.games[a.id];if(!g||g.host!==u)throw new Error('Not your game');r={game:{state:g.state,ends_at:g.ends_at||null,shared:g.shared,started_at:g.started_at||null},players:JSON.parse(JSON.stringify(Object.values(g.players))),events:g.events.filter(e=>e.id>(a.since||0)).slice(0,40)};}
 localStorage.setItem(G2K,JSON.stringify(S));return Promise.resolve(r==null?null:JSON.parse(JSON.stringify(r)));};

/* ---------- Supabase ---------- */
const S=()=>{
 const sb=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,lock:async(n,t,fn)=>await fn()}});
 const all=async(q)=>{let out=[],from=0;for(;;){const r=ok(await q().range(from,from+999));out=out.concat(r);if(r.length<1000)break;from+=1000;}return out;};
 let uid=null,sUser=null;
 /* The answers of a whole class (tens of thousands of rows after a year). They are loaded once, a few students at a time in parallel,
    and kept in memory until the page is closed or the teacher logs out. Later calls fetch only new answers and new teacher marks. */
 let AC={};const ACOL='id,user_id,chapter,question_id,got,out_of,first_try,kind,teacher_got,created_at',top=r=>r.reduce((m,x)=>x.id>m?x.id:m,0);
 const attOf=async(list,since)=>{const ids=[...new Set(list)],s=since?since.toISOString():null,now=new Date(Date.now()-6e5).toISOString();if(!ids.length)return[];
  const need=ids.filter(u=>!AC[u]||(AC[u].from&&(!s||s<AC[u].from))),have=ids.filter(u=>!need.includes(u)),parts=[];for(let i=0;i<need.length;i+=5)parts.push(need.slice(i,i+5));
  /* the newest answer at the start: every part that is loaded after this moment contains everything up to it */
  let H=0;if(parts.length){const h=ok(await sb.from('attempts').select('id').in('user_id',need).order('id',{ascending:false}).limit(1));H=h.length?h[0].id:0;}
  const load=async us=>{const r=await all(()=>{let q=sb.from('attempts').select(ACOL).in('user_id',us).order('id');if(s)q=q.gte('created_at',s);return q;}),M={},t=Math.max(H,top(r));us.forEach(u=>M[u]={from:s,rows:[],top:t,sync:now});r.forEach(x=>M[x.user_id].rows.push(x));Object.assign(AC,M);};
  const fresh=async()=>{if(!have.length)return;const lo=Math.min(...have.map(u=>AC[u].top)),sy=have.map(u=>AC[u].sync).sort()[0];
   const[N,T]=await Promise.all([all(()=>sb.from('attempts').select(ACOL).in('user_id',have).gt('id',lo).order('id')),all(()=>sb.from('attempts').select('id,user_id,teacher_got').in('user_id',have).gt('teacher_at',sy).order('id'))]);
   N.forEach(x=>{const c=AC[x.user_id];if(x.id>c.top)c.rows.push(x);});const g=Math.max(top(N),...have.map(u=>AC[u].top));const by={};T.forEach(x=>by[x.id]=x.teacher_got);have.forEach(u=>{const c=AC[u];if(T.length)c.rows.forEach(x=>{if(x.id in by)x.teacher_got=by[x.id];});c.top=g;c.sync=now;});};
  let k=0;const work=async()=>{while(k<parts.length)await load(parts[k++]);};await Promise.all([fresh(),...Array.from({length:Math.min(6,parts.length)},work)]);
  return ids.flatMap(u=>AC[u].rows).filter(x=>!s||Date.parse(x.created_at)>=+since).sort((a,b)=>a.created_at<b.created_at?-1:a.created_at>b.created_at?1:a.id-b.id).map(x=>({...x}));};
 const rpcj=async(f,a)=>{const r=await sb.rpc(f,a);if(r.error)throw new Error(r.error.message);if(r.data&&r.data.error)throw new Error(r.data.error);return r.data;};
 return{live:true,
  async session(){
   const saved=()=>{try{const k=Object.keys(localStorage).find(k=>/^sb-.*-auth-token$/.test(k));const u=k&&(JSON.parse(localStorage.getItem(k))||{}).user;if(!u||!u.id)return null;uid=u.id;sUser=u;return{id:u.id,email:u.email,meta:u.user_metadata||{},offline:true};}catch(e){return null;}};
   if(navigator.onLine===false){const s=saved();if(s)return s;}
   const reach=()=>Promise.race([fetch(C.supabaseUrl+'/auth/v1/health',{headers:{apikey:C.supabaseAnonKey}}).then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),4000))]);
   const to=new Promise(r=>setTimeout(()=>r('timeout'),8000));const g=await Promise.race([sb.auth.getSession(),to]);if(g==='timeout'){if(!await reach()){const s=saved();if(s)return s;}try{Object.keys(localStorage).filter(k=>/^sb-.*-auth-token/.test(k)).forEach(k=>localStorage.removeItem(k));}catch(e){}uid=null;return null;}const {data}=g;if(!data.session&&g.error){const s=saved();if(s&&!await reach())return s;}uid=data.session?.user?.id||null;sUser=data.session?data.session.user:null;return data.session?{id:uid,email:data.session.user.email,meta:data.session.user.user_metadata||{}}:null;},
  onAuth(cb){sb.auth.onAuthStateChange((ev,s)=>{uid=s?.user?.id||null;sUser=s?.user||null;setTimeout(()=>cb(ev,s),0);});},
  async signUp(email,password,name,extra){const r=ok(await sb.auth.signUp({email,password,options:{data:{full_name:name,lang:(window.I18N&&I18N.lang)||'en',...(extra||{})},emailRedirectTo:location.origin+location.pathname}}));return{needsConfirm:!r.session};},
  async signIn(email,password){ok(await sb.auth.signInWithPassword({email,password}));},
  async signOut(){try{Object.keys(localStorage).filter(k=>k.startsWith('ion-me-')).forEach(k=>localStorage.removeItem(k));}catch(e){}return this._signOut();},
  async _signOut(){await sb.auth.signOut();uid=null;AC={};},
  async moveStudent(student,to_class){const r=await sb.rpc('move_student',{student,to_class});if(r.error)throw new Error(r.error.message);},
  async archiveClass(cid,flag){ok(await sb.from('classes').update({archived:!!flag}).eq('id',cid));},
  async auditLog(){const r=await sb.from('audit_log').select('*').order('at',{ascending:false}).limit(200);return r.error?null:r.data;},
  async coteachers(cid){const r=await sb.rpc('class_coteachers',{cid});return r.error?null:r.data;},
  async addCoteacher(cid,email){const r=await sb.rpc('add_coteacher',{cid,email});if(r.error)throw new Error(r.error.message);return r.data;},
  async removeCoteacher(cid,tid){const r=await sb.rpc('remove_coteacher',{cid,tid});if(r.error)throw new Error(r.error.message);},
  async fbSend(x){const r=await sb.from('feedback').insert(x);if(r.error)throw new Error(r.error.message);},
  async fbAll(){const r=await sb.from('feedback').select('*').order('created_at',{ascending:false}).limit(200);if(r.error)throw new Error(r.error.message);return r.data;},
  async fbPublish(i,on){const r=await sb.from('feedback').update({published:!!on}).eq('id',i);if(r.error)throw new Error(r.error.message);},
  async testimonials(){const r=await sb.rpc('public_testimonials');return r.error?[]:(r.data||[]);},
  async libList(){const r=await sb.from('school_library').select('*').order('created_at',{ascending:false});if(r.error)throw new Error(r.error.message);const ids=[...new Set(r.data.map(x=>x.created_by).filter(Boolean))];let nm={};if(ids.length){const p=await sb.from('profiles').select('id,full_name').in('id',ids);if(!p.error)nm=Object.fromEntries(p.data.map(x=>[x.id,x.full_name]));}return r.data.map(x=>({...x,author:nm[x.created_by]||''}));},
  async libAdd(x){const sid=await sb.rpc('my_school_id');if(sid.error)throw new Error(sid.error.message);if(!sid.data)throw new Error('Your account is not linked to a school yet.');const r=await sb.from('school_library').insert({...x,school_id:sid.data,created_by:uid}).select().single();if(r.error)throw new Error(r.error.message);return{...r.data,author:'You'};},
  async libDel(i){const r=await sb.from('school_library').delete().eq('id',i);if(r.error)throw new Error(r.error.message);},
  async libUsed(i){await sb.rpc('library_used',{lid:i});},
  async schoolAssessments(){const r=await sb.from('school_assessments').select('*').order('created_at',{ascending:false});if(r.error)throw new Error(r.error.message);return r.data;},
  async createSchoolAssessment(t){const sid=await sb.rpc('my_school_id');if(sid.error)throw new Error(sid.error.message);if(!sid.data)throw new Error('Your account is not linked to a school yet.');const r=await sb.from('school_assessments').insert({...t,school_id:sid.data,created_by:uid}).select().single();if(r.error)throw new Error(r.error.message);return r.data;},
  async deleteSchoolAssessment(i){const r=await sb.from('school_assessments').delete().eq('id',i);if(r.error)throw new Error(r.error.message);},
  async linkTemplate(aid,tid){const r=await sb.from('assessments').update({template_id:tid}).eq('id',aid);if(r.error)throw new Error(r.error.message);},
  async templateResults(tid){const r=await sb.rpc('template_results',{tid});if(r.error)throw new Error(r.error.message);return r.data||[];},
  async shareReport(nid,on){const r=await sb.rpc('share_report',{nid,share:!!on});if(r.error)throw new Error(r.error.message);},
  async sharedReports(sid){const r=await sb.rpc('shared_reports',{sid});if(r.error)throw new Error(r.error.message);return r.data||[];},
  async secondMarks(aid){const r=await sb.from('second_marks').select('student_id,total,note,marker_id').eq('assessment_id',aid);if(r.error)throw new Error(r.error.message);return r.data;},
  async saveSecondMark(aid,sid,total,note){const r=total===null?await sb.from('second_marks').delete().eq('assessment_id',aid).eq('student_id',sid):await sb.from('second_marks').upsert({assessment_id:aid,student_id:sid,total,note:note||null,marker_id:uid,updated_at:new Date().toISOString()});if(r.error)throw new Error(r.error.message);},
  async gameCreate(g){const r=await sb.from('games').insert({...g,host_id:uid}).select().single();if(r.error)throw new Error(r.error.message);return r.data;},
  async gameState(id,state){const r=await sb.from('games').update({state,...(state==='ended'?{ended_at:new Date().toISOString()}:{})}).eq('id',id);if(r.error)throw new Error(r.error.message);},
  async gameSave(id,rows){if(rows.length){const r=await sb.from('game_results').upsert(rows.map(x=>({...x,game_id:id})));if(r.error)throw new Error(r.error.message);}await this.gameState(id,'ended');},
  async behList(o){if(o.ids&&!o.ids.length)return[];try{return await all(()=>{let q=sb.from('behaviour_points').select('id,student_id,class_id,given_by,given_name,reason,points,note,created_at,removed_at').order('created_at',{ascending:false}).order('id');if(o.ids)q=q.in('student_id',o.ids);if(o.since)q=q.gte('created_at',o.since.toISOString());return q;});}catch(e){if(/behaviour_points|schema cache|relation/i.test(e.message))return null;throw e;}},
  async houList(o){if(o.ids&&!o.ids.length)return[];try{return await all(()=>{let q=sb.from('house_awards').select('id,student_id,class_id,given_by,given_name,reason,points,note,created_at,removed_at').order('created_at',{ascending:false}).order('id');if(o.ids)q=q.in('student_id',o.ids);if(o.since)q=q.gte('created_at',o.since.toISOString());return q;});}catch(e){if(/house_awards|schema cache|relation/i.test(e.message))return null;throw e;}},
  async behGive(ids,reason,points,note){return rpcj('give_behaviour',{p_students:ids,p_reason:reason,p_points:points,p_note:note||null});},
  async houGive(ids,reason,points,note){return rpcj('give_house',{p_students:ids,p_reason:reason,p_points:points,p_note:note||null});},
  async behRemove(id){return rpcj('remove_behaviour',{p_id:id});},
  async houRemove(id){return rpcj('remove_house',{p_id:id});},
  async pollOpen(cid,kind,q,o,r,ref,prev){return rpcj('poll_open',{p_class:cid,p_kind:kind,p_question:q,p_options:o,p_right:r,p_ref:ref,p_prev:prev});},
  async pollState(i){return rpcj('poll_state',{pid:i});},
  async pollSet(i,s,sh){await rpcj('poll_set',{pid:i,p_state:s,p_shown:sh});},
  async pollDelete(i){await rpcj('poll_delete',{pid:i});},
  async pollList(cid){return ok(await sb.from('polls').select('id,kind,question,ref,state,shown,created_at').eq('class_id',cid).order('created_at',{ascending:false}).limit(20))||[];},
  async myPoll(){return rpcj('my_poll',{});},
  async pollVote(i,v){await rpcj('poll_vote',{pid:i,p_choice:v});},
  async paperSet(cid,title,due,pub,meta,items){return rpcj('set_paper',{p_class:cid,p_title:title,p_due:due,p_publish:pub,p_meta:meta,p_items:items});},
  async paperStart(hid){return rpcj('start_paper',{p_hw:hid});},
  async paperGet(hid){return ok(await sb.from('class_papers').select('items,marks,mins').eq('homework_id',hid).single());},
  async paperMine(hid){return ok(await sb.from('paper_scripts').select('*').eq('homework_id',hid).eq('user_id',uid).maybeSingle());},
  async paperScripts(hid){return ok(await sb.from('paper_scripts').select('user_id,started_at,handed_at,marks,score,away,self_marked_at,marked_at').eq('homework_id',hid))||[];},
  async paperScript(hid,u){return ok(await sb.from('paper_scripts').select('*').eq('homework_id',hid).eq('user_id',u).single());},
  async paperHandIn(hid,ans,marks,score,away){await rpcj('hand_in_paper',{p_hw:hid,p_answers:ans,p_marks:marks,p_score:score,p_away:away||0});},
  async paperMark(hid,u,marks,score){await rpcj('mark_paper',{p_hw:hid,p_user:u,p_marks:marks,p_score:score});},
  async paperReset(hid,u){await rpcj('reset_paper',{p_hw:hid,p_user:u});},
  async logConfused(ch,q){await sb.rpc('log_confused',{p_chapter:ch,p_qid:q});},
  async classConfused(cid){return (await rpcj('class_confused',{cid}))||[];},
  async clearConfused(cid,ch,q){return rpcj('clear_confused',{cid,p_chapter:ch,p_qid:q});},
  async behReasons(){try{return await rpcj('behaviour_reasons',{});}catch(e){return null;}},
  async houReasons(){try{return await rpcj('house_reasons',{});}catch(e){return null;}},
  async behSetReasons(l){return rpcj('set_behaviour_reasons',{p_list:l});},
  async houSetReasons(l){return rpcj('set_house_reasons',{p_list:l});},
  async accGet(uid){const r=await sb.from('student_accommodations').select('extra_time_pct,note').eq('student_id',uid).maybeSingle();if(r.error){if(/student_accommodations|schema cache|relation/i.test(r.error.message))return null;throw new Error(r.error.message);}return r.data||{extra_time_pct:0,note:null};},
  async accSet(uid,pct,note){return rpcj('set_accommodation',{p_student:uid,p_pct:pct,p_note:note||null});},
  async studentLogin(u,c){const r=await rpcj('student_login',{p_username:u,p_code:c,p_ua:(navigator.userAgent||'').slice(0,200)});const s=await sb.auth.signInWithPassword({email:r.email,password:r.password});if(s.error)throw new Error(s.error.message);uid=s.data.user.id;sUser=s.data.user;return true;},
  async addStudents(cid,names){return rpcj('add_students',{p_class:cid,p_names:names});},
  async managedList(cid){return rpcj('managed_list',{p_class:cid});},
  async resetStudentCode(u){return rpcj('reset_student_code',{p_user:u});},
  async studentSignoutAll(u){return rpcj('student_signout_all',{p_user:u});},
  async deleteManaged(u){return rpcj('delete_managed_student',{p_user:u});},
  async g2Create(a){return rpcj('game_create2',{p_mode:a.mode,p_class:a.class_id||null,p_title:a.title||null,p_settings:a.settings||{},p_questions:a.questions});},
  async g2Join(code,nick,av){return rpcj('game_join',{gcode:code,p_nick:nick||null,p_av:av|0});},
  async g2Status(code,wq){return rpcj('game_status',{gcode:code,with_questions:!!wq});},
  async g2Start(id,min){return rpcj('game_start',{p_game:id,p_minutes:min});},
  async g2Answer(code,qi,c){return rpcj('game_answer',{gcode:code,p_qi:qi,p_choice:c});},
  async g2Chest(code){return rpcj('game_chest',{gcode:code});},
  async g2Buy(code,item){return rpcj('game_buy',{gcode:code,p_item:item});},
  async g2SetPw(code,w){return rpcj('game_setpw',{gcode:code,p_word:w});},
  async g2Chip(code){return rpcj('game_chip',{gcode:code});},
  async g2Hack(code,t){return rpcj('game_hack',{gcode:code,p_target:t});},
  async g2Guess(code,w){return rpcj('game_guess',{gcode:code,p_word:w});},
  async g2Cast(code){return rpcj('game_cast',{gcode:code});},
  async g2Finish(id){return rpcj('game_finish',{p_game:id});},
  async g2Kick(id,u){return rpcj('game_kick',{p_game:id,p_user:u});},
  async g2Team(id,u,t){return rpcj('game_set_team',{p_game:id,p_user:u||null,p_team:t==null?null:t});},
  async g2Host(id,since){const[g,p,e]=await Promise.all([sb.from('games').select('state,ends_at,shared,started_at').eq('id',id).single(),sb.from('game_players').select('user_id,name,nick,av,score,correct,answered,streak,st,seen_at,team').eq('game_id',id),sb.from('game_events').select('id,kind,actor,target,amount').eq('game_id',id).gt('id',since||0).order('id').limit(40)]);
   for(const r of[g,p,e])if(r.error)throw new Error(r.error.message);return{game:g.data,players:p.data,events:e.data};},
  async g2Answers(id){return all(()=>sb.from('game_answers').select('user_id,qi,correct').eq('game_id',id).order('user_id').order('qi'));},
  async gameInfo(code){const r=await sb.rpc('game_info',{gcode:code});if(r.error)throw new Error(r.error.message);return r.data;},
  async gameList(){const g=await sb.from('games').select('id,code,mode,title,created_at,settings').eq('host_id',uid).eq('state','ended').order('created_at',{ascending:false}).limit(10);if(g.error)throw new Error(g.error.message);if(!g.data.length)return[];const r=await sb.from('game_results').select('game_id,correct,answered').in('game_id',g.data.map(x=>x.id));const R=r.error?[]:r.data;return g.data.map(x=>{const l=R.filter(y=>y.game_id===x.id);const A=l.reduce((t,y)=>t+(y.answered||0),0);return{...x,players:l.length,avg:A?l.reduce((t,y)=>t+y.correct,0)/A:null};});},
  async gameChannel(code,on){try{await sb.realtime.setAuth();}catch(e){}const ch=sb.channel('game:'+code,{config:{private:true,broadcast:{self:false}}});ch.on('broadcast',{event:'m'},p=>on(p.payload));
   await new Promise((res,rej)=>{let done=false;ch.subscribe(s=>{if(s==='SUBSCRIBED'&&!done){done=true;res();}if((s==='CHANNEL_ERROR'||s==='TIMED_OUT')&&!done){done=true;rej(new Error('Could not connect to the game. Check your internet and try again.'));}});setTimeout(()=>{if(!done){done=true;res();}},6000);});
   return{send:m=>ch.send({type:'broadcast',event:'m',payload:m}),local:m=>on(m),close:()=>{try{sb.removeChannel(ch);}catch(e){}}};},
  async allowance(){const r=await sb.rpc('my_allowance');if(r.error)return null;return r.data;},
  async setWorkHours(h){const r=await sb.rpc('set_work_hours',{hours:h||''});if(r.error)throw new Error(r.error.message);},
  async threadHours(t){const r=await sb.rpc('thread_hours',{t});if(r.error)throw new Error(r.error.message);return r.data||[];},
  async cbList(){const r=await sb.from('comment_bank').select('id,body').order('created_at');if(r.error)throw new Error(r.error.message);return r.data;},
  async cbAdd(body){const r=await sb.from('comment_bank').insert({body}).select('id,body').single();if(r.error)throw new Error(r.error.message);return r.data;},
  async cbDel(i){const r=await sb.from('comment_bank').delete().eq('id',i);if(r.error)throw new Error(r.error.message);},
  async setEmailPrefs(p){const r=await sb.rpc('set_email_prefs',{digest:!!p.digest,messages:!!p.messages});if(r.error)throw new Error(r.error.message);},
  async myExport(){const g=async q=>{try{const r=await q;return r.error?null:r.data;}catch(e){return null;}};const [p,a,su,ev,th,pl,cf,ex,pv,hop,bep]=await Promise.all([g(sb.from('profiles').select('*').eq('id',uid).maybeSingle()),g(sb.from('attempts').select('*').eq('user_id',uid)),g(sb.from('submissions').select('*').eq('user_id',uid)),g(sb.from('calendar_events').select('*').eq('owner_id',uid)),g(sb.rpc('my_threads')),g(sb.from('parent_links').select('*')),g(sb.from('confusions').select('chapter,question_id,times,created_at,last_at').eq('user_id',uid)),g(sb.from('paper_scripts').select('*').eq('user_id',uid)),g(sb.from('poll_votes').select('*').eq('user_id',uid)),g(sb.from('house_awards').select('reason,points,note,given_name,created_at').eq('student_id',uid)),g(sb.from('behaviour_points').select('reason,points,note,given_name,created_at').eq('student_id',uid))]);const msgs={};for(const t of (th||[]))msgs[t.id]=await g(sb.rpc('thread_messages',{tid:t.id}));const {data}=await sb.auth.getUser();return{exported_at:new Date().toISOString(),house_points_given:hop,behaviour_points:bep,account:{email:data&&data.user&&data.user.email,created_at:data&&data.user&&data.user.created_at},profile:p,answers:a,homework_handed_in:su,calendar:ev,conversations:th,messages:msgs,parent_links:pl,questions_asked_help_for:cf,exam_papers:ex,poll_answers:pv};},
  async setLang(l){try{await sb.auth.updateUser({data:{lang:l}});}catch(e){}},
  async reset(email){ok(await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+'?reset=1'}));},
  async newPassword(p){ok(await sb.auth.updateUser({password:p}));},
  async profile(){const[pr,o]=await Promise.all([sb.from('profiles').select('*').eq('id',uid).single(),sb.rpc('is_owner')]);const p=ok(pr);p.owner=!o.error&&o.data===true;let u=sUser;if(!u){try{u=(await sb.auth.getSession()).data.session?.user||null;}catch(e){}}p.email=u&&u.email||'';p.meta_subject=u&&u.user_metadata&&u.user_metadata.subject||null;p.meta_want=u&&u.user_metadata&&u.user_metadata.want||null;p.meta_school=u&&u.user_metadata&&u.user_metadata.school_name||null;p.meta_setup=u&&u.user_metadata&&u.user_metadata.setup||null;return p;},
  async setName(n){ok(await sb.from('profiles').update({full_name:n}).eq('id',uid));},
  async joinClass(c){return ok(await sb.rpc('join_class',{code:c}));},
  async myClass(cid){if(!cid)return null;const r=await sb.from('classes').select('id,name,covered,subject').eq('id',cid).maybeSingle();if(r.error&&/covered|subject/.test(r.error.message))return ok(await sb.from('classes').select('id,name').eq('id',cid).maybeSingle());return ok(r);},
  async myAttempts(){return all(()=>sb.from('attempts').select('id,chapter,question_id,got,out_of,first_try,kind,mode,homework_id,created_at').eq('user_id',uid).order('created_at',{ascending:true}).order('id'));},
  async addAttempt(a){return ok(await sb.from('attempts').insert({...a,user_id:uid}).select('id,created_at').single());},
  async myHomework(cid){if(!cid)return[];return ok(await sb.from('homework').select('*').eq('class_id',cid).order('created_at',{ascending:false}));},
  async mySubmissions(){return ok(await sb.from('submissions').select('*').eq('user_id',uid));},
  async submit(hid,score,total){ok(await sb.from('submissions').insert({homework_id:hid,user_id:uid,score,total}));},
  async hwAttemptsMine(hid){return ok(await sb.from('attempts').select('chapter,question_id,got,out_of').eq('homework_id',hid).eq('user_id',uid));},
  /* teacher */
  async classes(){const own=ok(await sb.from('classes').select('*').eq('teacher_id',uid).order('created_at'));const ct=await sb.from('class_teachers').select('class_id').eq('teacher_id',uid);const ids=(ct.error?[]:ct.data.map(x=>x.class_id)).filter(i=>!own.some(c=>c.id===i));if(!ids.length)return own;const more=ok(await sb.from('classes').select('*').in('id',ids).order('created_at'));return[...own,...more];},
  async createClass(name,subject){const row={name,join_code:code(),teacher_id:uid};if(subject)row.subject=subject;const r=await sb.from('classes').insert(row).select().single();if(r.error&&/subject/.test(r.error.message)){delete row.subject;return ok(await sb.from('classes').insert(row).select().single());}return ok(r);},
  async students(cid){const r=await sb.from('profiles').select('id,full_name,class_id,hidden').eq('class_id',cid).eq('role','student').order('full_name');if(r.error&&/hidden/.test(r.error.message))return ok(await sb.from('profiles').select('id,full_name,class_id').eq('class_id',cid).eq('role','student').order('full_name'));return ok(r).filter(p=>!p.hidden);},
  async totals(ids){if(!ids.length)return[];return ok(await sb.from('student_totals').select('*').in('user_id',ids));},
  async attemptsSince(ids,since){return attOf(ids,since);},
  async classHomework(cid){return ok(await sb.from('homework').select('*').eq('class_id',cid).order('created_at',{ascending:false}));},
  async createHomework(h){return ok(await sb.from('homework').insert({...h,created_by:uid}).select().single());},
  async qsList(){return ok(await sb.from('question_sets').select('*').order('updated_at',{ascending:false}))||[];},
  async qsSave(s){const row={title:s.title,subject:s.subject||null,questions:s.questions,shared:!!s.shared};return ok(s.id?await sb.from('question_sets').update(row).eq('id',s.id).select().single():await sb.from('question_sets').insert(row).select().single());},
  async qsDel(i){ok(await sb.from('question_sets').delete().eq('id',i));},
  async deleteHomework(id){ok(await sb.from('homework').delete().eq('id',id));},
  async submissionsFor(hid){return ok(await sb.from('submissions').select('*').eq('homework_id',hid));},
  async hwAttempts(hid){return all(()=>sb.from('attempts').select('id,user_id,chapter,question_id,got,out_of,kind,answer,teacher_got,created_at').eq('homework_id',hid).order('id'));},
  async writtenToReview(ids,since){if(!ids.length)return[];return ok(await sb.from('attempts').select('id,user_id,chapter,question_id,got,out_of,kind,answer,teacher_got,teacher_note,teacher_at,created_at').in('user_id',ids).gte('created_at',since.toISOString()).not('answer->text','is',null).order('created_at',{ascending:false}).limit(200));},
  async setMarks(ids,m,note){return ok(await sb.rpc('set_teacher_marks',{p_ids:ids,p_mark:m,p_note:note}));},
  async myFeedback(){const r=await sb.from('attempts').select('id,chapter,question_id,got,out_of,answer,teacher_got,teacher_note,teacher_at').eq('user_id',uid).not('teacher_at','is',null).order('teacher_at',{ascending:false}).limit(40);return r.error?[]:r.data;},
  async setMark(id,m){ok(await sb.rpc('set_teacher_mark',{attempt_id:id,mark:m}));},
  async studentAttempts(uid){return all(()=>sb.from('attempts').select('chapter,question_id,got,out_of,first_try,kind,mode,homework_id,teacher_got,created_at').eq('user_id',uid).order('created_at',{ascending:true}).order('id'));},
  async classAttempts(ids){return attOf(ids,null);},
  async studentSubmissions(uid){return ok(await sb.from('submissions').select('*').eq('user_id',uid));},
  async setSubject(v){const r=await sb.rpc('set_my_subject',{s:v});if(r.error)throw new Error(r.error.message);},
  async materials(cid){const r=await sb.from('materials').select('*').eq('class_id',cid).order('created_at',{ascending:false});if(r.error){if(/materials|schema cache/.test(r.error.message))return null;throw new Error(r.error.message);}return r.data;},
  async uploadMaterial(cid,file,title){const safe=file.name.replace(/[^\w.\- ]+/g,'_').slice(-80);const path=cid+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+'-'+safe;const u=await sb.storage.from('materials').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(u.error)throw new Error(u.error.message);const r=await sb.from('materials').insert({class_id:cid,teacher_id:uid,title:(title||file.name).slice(0,160),kind:'file',path,mime:file.type||null,size:file.size}).select().single();if(r.error){await sb.storage.from('materials').remove([path]);throw new Error(r.error.message);}return r.data;},
  async addMaterial(m){return ok(await sb.from('materials').insert({...m,teacher_id:uid}).select().single());},
  async updateMaterial(i,p){return ok(await sb.from('materials').update(p).eq('id',i).select().single());},
  async deleteMaterial(m){if(m.path)await sb.storage.from('materials').remove([m.path]);ok(await sb.from('materials').delete().eq('id',m.id));},
  async materialUrl(m){if(m.kind==='link')return m.url;const r=await sb.storage.from('materials').createSignedUrl(m.path,3600);if(r.error)throw new Error(r.error.message);return r.data.signedUrl;},
  async materialDone(ids){if(!ids.length)return[];try{return await all(()=>sb.from('material_done').select('*').in('material_id',ids).order('material_id').order('user_id'));}catch(e){return[];}},
  async setMaterialDone(mid,on){if(on)ok(await sb.from('material_done').upsert({material_id:mid,user_id:uid}));else ok(await sb.from('material_done').delete().eq('material_id',mid).eq('user_id',uid));},
  async deleteClass(c){const m=await sb.from('materials').select('path').eq('class_id',c.id);const paths=(m.error?[]:m.data).map(x=>x.path).filter(Boolean);if(paths.length)await sb.storage.from('materials').remove(paths);const r=await sb.from('classes').delete().eq('id',c.id).eq('teacher_id',uid).select('id');if(r.error)throw new Error(r.error.message);if(!r.data.length)throw new Error('Only the teacher who owns this class can delete it.');},
  // ----- parents -----
  async myParentCode(renew){const r=await sb.rpc('my_parent_code',{renew:!!renew});if(r.error)throw new Error(r.error.message);return r.data;},
  async myParentCount(){const r=await sb.from('parent_links').select('parent_id',{count:'exact',head:true}).eq('student_id',uid);return r.error?0:(r.count||0);},
  async linkChild(code){let r=await sb.rpc('link_child2',{p_code:code});if(!r.error){if(r.data&&r.data.error)throw new Error(r.data.error);return r.data.name;}if(!/link_child2|schema cache|does not exist/i.test(r.error.message||''))throw new Error(r.error.message);/* the database does not have v136 yet */r=await sb.rpc('link_child',{code});if(r.error)throw new Error(r.error.message);return r.data;},
  async myChildren(){const l=await sb.from('parent_links').select('student_id').eq('parent_id',uid);if(l.error)return[];const ids=l.data.map(x=>x.student_id);if(!ids.length)return[];const p=ok(await sb.from('profiles').select('id,full_name,class_id').in('id',ids));const cids=[...new Set(p.map(x=>x.class_id).filter(Boolean))];const cl=cids.length?ok(await sb.from('classes').select('id,name').in('id',cids)):[];return p.map(x=>({...x,class_name:(cl.find(c=>c.id===x.class_id)||{}).name||null}));},
  async unlinkChild(sid){ok(await sb.from('parent_links').delete().eq('parent_id',uid).eq('student_id',sid));},
  async childData(sid){const kids=await this.myChildren();const k=kids.find(x=>x.id===sid);if(!k)throw new Error('Child not found');const [a,h,su,res]=await Promise.all([sb.from('attempts').select('*').eq('user_id',sid).order('created_at'),k.class_id?sb.from('homework').select('*').eq('class_id',k.class_id).order('created_at',{ascending:false}):{data:[]},sb.from('submissions').select('*').eq('user_id',sid),sb.rpc('child_results',{sid})]);return{child:k,att:a.data||[],hw:h.data||[],subs:su.data||[],results:res.data||[]};},
  // ----- messages -----
  async msgThreads(){const r=await sb.rpc('my_threads');if(r.error){if(/my_threads|function/.test(r.error.message))return null;throw new Error(r.error.message);}return r.data;},
  async msgMessages(tid){const r=await sb.rpc('thread_messages',{tid});if(r.error)throw new Error(r.error.message);return r.data;},
  async msgThread(tid){const r=await sb.from('threads').select('*').eq('id',tid).maybeSingle();return r.data||null;},
  async msgSend(tid,body){ok(await sb.from('messages').insert({thread_id:tid,sender_id:uid,body}));},
  async msgStart(other,body,subject){const r=await sb.rpc('start_thread',{other,body,subject:subject||null});if(r.error)throw new Error(r.error.message);return r.data;},
  async msgAnnounce(cid,body){const r=await sb.rpc('post_announcement',{cid,body});if(r.error)throw new Error(r.error.message);return r.data;},
  async msgRead(tid){await sb.rpc('mark_read',{tid});},
  async msgContacts(){const r=await sb.rpc('message_contacts');return r.error?[]:r.data;},
  async msgUnread(){const r=await sb.rpc('my_unread');return r.error?0:(r.data||0);},
  async msgReport(mid,reason){ok(await sb.from('message_reports').insert({message_id:mid,reason:reason||null}));},
  async msgReports(){const r=await sb.from('message_reports').select('id,reason,created_at,resolved,message_id,messages(body,thread_id,created_at)').order('created_at',{ascending:false});return r.error?[]:r.data;},
  async msgResolve(id){ok(await sb.from('message_reports').update({resolved:true}).eq('id',id));},
  async ownerKpis(){const r=await sb.rpc('owner_kpis');if(r.error)throw new Error(r.error.message);return r.data;},
  async reportDetails(){const r=await sb.rpc('report_details');if(r.error)throw new Error(r.error.message);return r.data||[];},
  async reviewReport(id,note){const r=await sb.rpc('review_report',{rid:id,note:note||''});if(r.error)throw new Error(r.error.message);},
  async integrityFlags(cid){const r=await sb.rpc('integrity_flags',{cid});if(r.error)return /integrity_flags|function/.test(r.error.message)?null:[];return r.data;},
  async challengeBoard(hid){const r=await sb.rpc('challenge_board',{hid});return r.error?null:r.data;},
  async setCovered(cid,arr){ok(await sb.from('classes').update({covered:arr}).eq('id',cid));},
  async plans(cid){return ok(await sb.from('teaching_plans').select('class_id,owner_id,plan,shared,updated_at').eq('class_id',cid));},
  async allPlans(){const r=await sb.from('teaching_plans').select('class_id,owner_id,plan,shared,updated_at');return r.error?[]:r.data;},
  async savePlan(cid,plan,shared){return ok(await sb.from('teaching_plans').upsert({class_id:cid,owner_id:uid,plan,shared:!!shared},{onConflict:'class_id,owner_id'}).select('class_id,owner_id,plan,shared,updated_at').single());},
  async deletePlan(cid){ok(await sb.from('teaching_plans').delete().eq('class_id',cid).eq('owner_id',uid));},
  async catchups(o){let q=sb.from('catchups').select('id,class_id,student_id,chapter,secs,missed_on,created_at').order('created_at',{ascending:false}).limit(200);if(o.cls)q=q.eq('class_id',o.cls);if(o.me)q=q.eq('student_id',uid);if(o.student)q=q.eq('student_id',o.student);const r=await q;return r.error?null:r.data;},
  async addCatchups(L){ok(await sb.from('catchups').upsert(L,{onConflict:'class_id,student_id,chapter,secs,missed_on',ignoreDuplicates:true}));},
  async delCatchup(i){ok(await sb.from('catchups').delete().eq('id',i));},
  async calEvents(){const r=await sb.from('calendar_events').select('*').order('starts_on');if(r.error)return[];return r.data;},
  async addEvent(e){return ok(await sb.from('calendar_events').insert({...e,owner_id:uid}).select().single());},
  async updateEvent(i,p){return ok(await sb.from('calendar_events').update(p).eq('id',i).select().single());},
  async updateHomework(i,p){return ok(await sb.from('homework').update(p).eq('id',i).select().single());},
  /* private link for the phone calendar: 'get' | 'on' | 'new' | 'off' */
  async calLink(a){let tz=null;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){}const k=ok(await sb.rpc('calendar_link',{p_action:a,p_tz:tz}));return k?`${C.supabaseUrl}/rest/v1/rpc/cal_feed?k=${k}&apikey=${encodeURIComponent(C.supabaseAnonKey)}`:null;},
  async deleteEvent(i){ok(await sb.from('calendar_events').delete().eq('id',i));},
  async myTeacherRequest(){const r=await sb.from('teacher_requests').select('*').eq('user_id',uid).maybeSingle();return r.error?null:r.data;},
  async mySchool(){const r=await sb.from('schools').select('*').eq('admin_id',uid).order('created_at',{ascending:false}).limit(1);return r.error?null:(r.data[0]||null);},
  /* answers of the welcome chat: class names and sizes, never student names */
  async saveSetup(s){ok(await sb.auth.updateUser({data:{setup:s}}));},
  async setGaps(g){return ok(await sb.rpc('set_gaps',{p_assessment:g.assessment,p_title:g.title,p_check_title:g.checkTitle,p_n:g.n,p_due:g.due,p_check_at:g.checkAt,p_rows:g.rows}));},
  async focusFor(aid){return ok(await sb.from('homework_focus').select('homework_id,student_id,step,chapters').eq('assessment_id',aid));},
  async focusOf(hid){return ok(await sb.from('homework_focus').select('student_id,chapters').eq('homework_id',hid));},
  async myFocus(hid){const r=ok(await sb.from('homework_focus').select('chapters').eq('homework_id',hid).eq('student_id',uid));return r[0]?r[0].chapters:null;},
  async startTrial(){return ok(await sb.rpc('start_trial'));},
  async endTrial(){ok(await sb.rpc('end_trial'));await sb.auth.updateUser({data:{want:null}});},
  async removePractice(){ok(await sb.rpc('remove_practice'));},
  async requestTeacher(n){return ok(await sb.rpc('request_teacher',{school_name:n}));},
  async registerSchool(n,d,c){return ok(await sb.rpc('register_school',{sname:n,sdomains:d,scountry:c}));},
  async teacherRequests(){return ok(await sb.from('teacher_requests').select('*').order('created_at',{ascending:false}));},
  async decideTeacher(t,a){ok(await sb.rpc('decide_teacher',{teacher:t,approve:a}));},
  async removeTeacher(t){ok(await sb.rpc('remove_teacher',{teacher:t}));},
  async schoolTeachers(sid){return ok(await sb.from('profiles').select('id,full_name').eq('school_id',sid).eq('role','teacher').order('full_name'));},
  async setSchoolSetting(v){ok(await sb.rpc('set_school_setting',{only_school_emails:v}));},
  async allSchools(){return ok(await sb.from('schools').select('*').order('created_at',{ascending:false}));},
  async decideSchool(i,a){ok(await sb.rpc('decide_school',{sid:i,approve:a}));},
  async pendingStudents(cid){return ok(await sb.from('profiles').select('id,full_name,requested_at').eq('pending_class_id',cid).order('requested_at'));},
  async decideStudent(i,a){ok(await sb.rpc('decide_student',{student:i,approve:a}));},
  async removeStudent(i){ok(await sb.rpc('remove_student',{student:i}));},
  async classById(i){return ok(await sb.from('classes').select('*').eq('id',i).single());},
  aiOn(){return !!(C.ai&&C.ai.markScript);},
  async markScript(p){const r=await sb.functions.invoke('mark-script',{body:p});if(r.error)throw new Error((r.data&&r.data.error)||r.error.message);if(r.data&&r.data.error)throw new Error(r.data.error);return r.data;},
  async myDepts(){const h=ok(await sb.from('departments').select('*').eq('head_id',uid));const m=ok(await sb.from('department_members').select('department_id').eq('teacher_id',uid));const ids=m.map(x=>x.department_id).filter(i=>!h.some(d=>d.id===i));const o=ids.length?ok(await sb.from('departments').select('*').in('id',ids)):[];return{head:h,member:o};},
  async createDept(name){return ok(await sb.from('departments').insert({name,head_id:uid,join_code:'D'+code().slice(0,5)}).select().single());},
  async joinDept(c){return ok(await sb.rpc('join_department',{code:c}));},
  async deptMembers(did){return ok(await sb.from('department_members').select('*').eq('department_id',did));},
  async removeMember(did,tid){ok(await sb.from('department_members').delete().eq('department_id',did).eq('teacher_id',tid));},
  async deleteDept(did){ok(await sb.from('departments').delete().eq('id',did));},
  async peopleNames(ids){if(!ids.length)return[];return ok(await sb.from('profiles').select('id,full_name').in('id',ids));},
  async classesOf(tids){if(!tids.length)return[];return ok(await sb.from('classes').select('*').in('teacher_id',tids).order('name'));},
  async setRoster(cid,r){ok(await sb.from('classes').update({roster:r}).eq('id',cid));},
  async notesFor(ids,kind){if(!ids.length)return[];return all(()=>{let q=sb.from('student_notes').select('*').in('student_id',ids).order('created_at',{ascending:false}).order('id');if(kind)q=q.eq('kind',kind);return q;});},
  async notes(sid){return ok(await sb.from('student_notes').select('*').eq('student_id',sid).order('created_at',{ascending:false}));},
  async addNote(n){return ok(await sb.from('student_notes').insert({...n,author_id:uid}).select().single());},
  async updateNote(i,p){return ok(await sb.from('student_notes').update({...p,updated_at:new Date().toISOString()}).eq('id',i).select().single());},
  async deleteNote(i){ok(await sb.from('student_notes').delete().eq('id',i));},
  async assessments(cid){return ok(await sb.from('assessments').select('*').eq('class_id',cid).order('held_on',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}));},
  async createAssessment(a){return ok(await sb.from('assessments').insert({...a,created_by:uid}).select().single());},
  async updateAssessment(i,p){return ok(await sb.from('assessments').update(p).eq('id',i).select().single());},
  async deleteAssessment(i){ok(await sb.from('assessments').delete().eq('id',i));},
  async results(aid){return ok(await sb.from('assessment_results').select('*').eq('assessment_id',aid));},
  async saveResults(rows){if(!rows.length)return;ok(await sb.from('assessment_results').upsert(rows.map(r=>({...r,updated_at:new Date().toISOString()})),{onConflict:'assessment_id,student_id'}));},
  async studentResults(sid){return ok(await sb.from('assessment_results').select('*,assessments(title,kind,held_on,questions,boundaries,released)').eq('student_id',sid));},
  async myResults(){const r=await sb.rpc('my_results');if(r.error)return[];return r.data||[];},
  async leaderboard(cid){return ok(await sb.rpc('class_leaderboard',cid?{cid}:{}));},
  async board(cid,ts,te){const a={term_start:ts.toISOString(),term_end:te&&isFinite(te)?te.toISOString():null};if(cid)a.cid=cid;const r=await sb.rpc('class_board',a);if(r.error){const l=await this.leaderboard(cid);return l.map(x=>({display_name:x.display_name,aura_total:x.aura,aura_week:x.aura,hp:null,is_me:x.is_me}));}return r.data||[];},
  async images(ch){const r=await sb.storage.from('question-images').list(ch,{limit:1000});if(r.error)return{};const m={};(r.data||[]).forEach(f=>{if(!f.name||f.name.startsWith('.'))return;const id=f.name.replace(/\.[a-z]+$/,'');m[id]=sb.storage.from('question-images').getPublicUrl(ch+'/'+f.name).data.publicUrl+'?v='+encodeURIComponent(f.updated_at||'');});return m;},
  async uploadImage(ch,qid,blob){const p=ch+'/'+qid+'.jpg';const r=await sb.storage.from('question-images').upload(p,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'3600'});if(r.error)throw new Error(r.error.message);return sb.storage.from('question-images').getPublicUrl(p).data.publicUrl+'?v='+Date.now();},
  async deleteImage(ch,qid){const r=await sb.storage.from('question-images').remove([ch+'/'+qid+'.jpg']);if(r.error)throw new Error(r.error.message);}
 };};

/* ---------- Demo (this browser only) ---------- */
const D=()=>{
 const K='triad-demo-db';
 let db;try{db=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}};
 const id=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
 const seed=()=>{const t='demo-teacher',cid='demo-class',now=Date.now();
  const names=['Aisha K.','Ben T.','Carla M.','Dev P.','Elena R.'];
  db={users:{[t]:{email:'teacher@demo.school',name:'Demo Teacher',role:'teacher',class_id:null,school_id:'demo-school'},'demo-admin':{email:'office@demo.school',name:'School Office (demo)',role:'school',class_id:null,school_id:'demo-school'},'demo-t2':{email:'rita@demo.school',name:'Rita Costa',role:'student',class_id:null},'demo-p1':{email:'frank.lopes@gmail.com',name:'Frank Lopes',role:'student',class_id:null,pending_class_id:cid,requested_at:new Date().toISOString()}},school:{id:'demo-school',name:'Demo International School',domains:['demo.school'],country:'Portugal',status:'approved',students_school_email_only:false,admin_id:'demo-admin'},treq:[{user_id:'demo-t2',email:'rita@demo.school',full_name:'Rita Costa',school_name:'Demo International School',status:'pending',school_id:'demo-school',created_at:new Date().toISOString()}],classes:[{id:cid,name:'Year 10 Science (demo)',join_code:'DEMO10',teacher_id:t,covered:['b1','c1','c2','p1']}],cal:[{id:'ev1',scope:'school',school_id:'demo-school',owner_id:'demo-admin',title:'Teachers\' meeting',kind:'meeting',starts_on:new Date(Date.now()+2*864e5).toISOString().slice(0,10)},{id:'ev2',scope:'class',class_id:cid,owner_id:t,title:'Topic test: B1',kind:'exam',starts_on:new Date(Date.now()+5*864e5).toISOString().slice(0,10)}],attempts:[],homework:[],submissions:[],me:null,n:1};
  const qs=(window.CHAPTERS||[])[0]?.questions||[];
  names.forEach((n,k)=>{const u='demo-s'+k;db.users[u]={email:`student${k+1}@demo`,name:n,role:'student',class_id:cid};
   const cnt=[34,12,25,6,19][k];for(let j=0;j<cnt;j++){const q=qs[j%qs.length];const of=window.Engine.N(q)||1;const got=Math.random()<0.6+k*0.05?of:Math.floor(of/2);
    db.attempts.push({id:db.n++,user_id:u,chapter:'b1',question_id:q.id,got,out_of:of,first_try:true,mode:'practice',homework_id:null,answer:q.ty==='self'?{text:'Sample answer written by a demo student.',ticks:[true,false]}:null,teacher_got:null,created_at:new Date(now-(cnt-j)*36e5).toISOString()});}});
  const h={id:'demo-hw',class_id:cid,title:'B1 characteristics and cells (demo)',chapter:'b1',question_ids:qs.slice(0,8).map(q=>q.id),due_at:new Date(now+3*864e5).toISOString(),created_by:t,created_at:new Date(now-864e5).toISOString()};db.homework.push(h);
  ['demo-s0','demo-s2'].forEach((u,k)=>{let sc=0,tot=0;h.question_ids.forEach(qid=>{const q=qs.find(x=>x.id===qid),of=window.Engine.N(q),got=k?Math.floor(of/2):of;sc+=got;tot+=of;db.attempts.push({id:db.n++,user_id:u,chapter:'b1',question_id:qid,got,out_of:of,first_try:true,mode:'homework',homework_id:h.id,answer:q.ty==='self'?{text:'My answer: it needs energy for respiration.',ticks:[true]}:null,teacher_got:null,created_at:new Date(now-5e6).toISOString()});});db.submissions.push({id:db.n++,homework_id:h.id,user_id:u,score:sc,total:tot,submitted_at:new Date(now-5e6).toISOString()});});
  const QA=[{l:'1',max:10,t:'b1'},{l:'2',max:10,t:'c2'},{l:'3',max:10,t:'p1'}],B0=[['A*',80],['A',70],['B',60],['C',50],['D',40],['E',30],['F',20],['G',10]];
  db.assess=[{id:'demo-as1',class_id:cid,title:'Autumn topic test (demo)',kind:'test',held_on:new Date(now-40*864e5).toISOString().slice(0,10),questions:QA,boundaries:B0,released:true,created_by:t,created_at:new Date(now-40*864e5).toISOString()},{id:'demo-as2',class_id:cid,title:'December mock (demo)',kind:'mock',held_on:new Date(now-5*864e5).toISOString().slice(0,10),questions:QA,boundaries:B0,released:true,created_by:t,created_at:new Date(now-5*864e5).toISOString()}];
  db.ares=[];const M1=[[8,6,7],[4,5,3],[6,7,5],[3,2,4],[7,5,6]],M2=[[9,7,8],[6,5,5],[6,8,7],[2,3,3],[8,7,7]];
  names.forEach((n,k)=>{[[M1,'demo-as1'],[M2,'demo-as2']].forEach(([M,aid])=>{const m=M[k];db.ares.push({assessment_id:aid,student_id:'demo-s'+k,marks:m,total:m.reduce((a,b)=>a+b,0),absent:false,comment:''});});});
  save();};
 /* the made-up class is built from chapter B1, so on a first visit it waits for the lessons */
 const need=()=>{if(!db&&((window.CHAPTERS||[])[0]||{}).questions)seed();};need();
 const me=()=>db.me;const U=()=>db.users[db.me];
 const delay=v=>new Promise(r=>setTimeout(()=>r(v),60));
 let cb=null;
 const teachesStudent=u=>{const s=db.users[u];return s&&db.classes.some(c=>c.id===s.class_id&&c.teacher_id===me());};
 return{live:false,
  lessonsIn(){need();},
  async session(){return db&&me()?{id:me(),email:U().email}:null;},
  onAuth(f){cb=f;},
  async demoLogin(role){if(role==='parent'){if(!db.users['demo-you'])db.users['demo-you']={email:'you@demo',name:'You (demo student)',role:'student',class_id:'demo-class'};db.users['demo-parent']=db.users['demo-parent']||{email:'parent@demo',name:'Pat Parent (demo)',role:'parent',kids:['demo-you']};db.me='demo-parent';save();cb&&cb('SIGNED_IN');return;}if(role==='teacher')db.me='demo-teacher';else if(role==='school')db.me='demo-admin';else{if(!db.users['demo-you'])db.users['demo-you']={email:'you@demo',name:'You (demo student)',role:'student',class_id:'demo-class'};db.me='demo-you';}save();cb&&cb('SIGNED_IN');},
  async signUp(email,password,name,extra){const u='u-'+id();db.users[u]={email,name,role:'student',class_id:null,want:extra&&extra.want||null,school:extra&&extra.school_name||null,subject:extra&&extra.subject||null};db.me=u;save();cb&&cb('SIGNED_IN');return{needsConfirm:false};},
  async signIn(email){const e=Object.entries(db.users).find(([,v])=>v.email===email);if(!e)throw new Error('In the demo, use the demo buttons or create an account.');db.me=e[0];save();cb&&cb('SIGNED_IN');},
  async signOut(){db.me=null;save();cb&&cb('SIGNED_OUT');},
  async moveStudent(st,to){const u=db.users[st];if(u){u.class_id=to;save();}},async archiveClass(cid,f){const c=db.classes.find(x=>x.id===cid);if(c){c.archived=!!f;save();}},async auditLog(){return[{at:new Date().toISOString(),actor_name:'Demo Teacher',action:'class created',target:'Year 10 Science (demo)'}];},
  async coteachers(){return[];},async addCoteacher(){throw new Error('Co-teachers work on the real site.');},async removeCoteacher(){},
  async setEmailPrefs(p){U().email_prefs=p;save();},
  async fbSend(x){(db.fb=db.fb||[]).unshift({...x,id:id(),user_id:me(),role:U().role,show_as:U().role==='student'?null:x.show_as,published:false,created_at:new Date().toISOString()});save();},
  async fbAll(){return delay((db.fb||[]).slice());},
  async fbPublish(i,on){const f=(db.fb||[]).find(x=>x.id===i);if(f&&f.quote_ok){f.published=!!on;save();}},
  async testimonials(){return delay((db.fb||[]).filter(f=>f.published&&f.quote_ok).map(f=>({body:f.body,who:f.role==='student'?null:f.show_as,role:f.role,rating:f.rating})));},
  libSeed(){return db.lib=db.lib||[{id:'lib1',school_id:'demo-school',kind:'link',title:'Microscope parts: interactive diagram (demo)',description:'Good for a starter on B1 microscopes.',url:'https://example.org/microscope',created_by:'demo-other',created_at:new Date(Date.now()-3*864e5).toISOString(),uses:2,author:'Ana Silva (demo)'}];},
  async libList(){return delay(this.libSeed().filter(x=>x.school_id===(U().school_id||'demo-school')).map(x=>({...x})));},
  async libAdd(x){const r={...x,id:id(),school_id:U().school_id||'demo-school',created_by:me(),created_at:new Date().toISOString(),uses:0,author:U().name};this.libSeed().unshift(r);save();return r;},
  async libDel(i){db.lib=(db.lib||[]).filter(x=>!(x.id===i&&x.created_by===me()));save();},
  async libUsed(i){const x=(db.lib||[]).find(y=>y.id===i);if(x){x.uses=(x.uses||0)+1;save();}},
  async schoolAssessments(){return delay((db.sassess||[]).filter(t=>t.school_id===(U().school_id||'demo-school')));},
  async createSchoolAssessment(t){const r={...t,id:id(),school_id:U().school_id||'demo-school',created_by:me(),created_at:new Date().toISOString()};(db.sassess=db.sassess||[]).push(r);save();return r;},
  async deleteSchoolAssessment(i){db.sassess=(db.sassess||[]).filter(t=>t.id!==i);save();},
  async linkTemplate(aid,tid){const a=(db.assess||[]).find(x=>x.id===aid);if(a){a.template_id=tid;save();}},
  async templateResults(tid){const A=(db.assess||[]).filter(a=>a.template_id===tid);return delay(A.map(a=>{const c=db.classes.find(x=>x.id===a.class_id)||{};const mx=(a.questions||[]).reduce((t,q)=>t+(+q.max||0),0);const R=(db.ares||[]).filter(r=>r.assessment_id===a.id&&!r.absent&&r.total!=null);const fr=R.map(r=>r.total/mx);return{class_name:c.name,teacher:(db.users[c.teacher_id]||{}).name,students:Object.values(db.users).filter(u=>u.role==='student'&&u.class_id===c.id).length,sat:R.length,avg_pct:fr.length?Math.round(1000*fr.reduce((t,x)=>t+x,0)/fr.length)/10:null,grades:fr};}));},
  async shareReport(nid,on){const n=(db.notes||[]).find(x=>x.id===nid&&x.author_id===me()&&x.kind==='report');if(!n)throw new Error('Report not found');n.shared_at=on?new Date().toISOString():null;save();},
  async sharedReports(sid){const ok=sid===me()||(U().kids||[]).includes(sid);return delay(ok?(db.notes||[]).filter(n=>n.student_id===sid&&n.kind==='report'&&n.shared_at).map(n=>({id:n.id,term:n.term,body:n.body,shared_at:n.shared_at,author:(db.users[n.author_id]||{}).name})):[]);},
  async secondMarks(aid){return delay((db.sm||[]).filter(x=>x.assessment_id===aid));},
  async saveSecondMark(aid,sid,total,note){db.sm=(db.sm||[]).filter(x=>!(x.assessment_id===aid&&x.student_id===sid));if(total!==null)db.sm.push({assessment_id:aid,student_id:sid,total,note:note||null,marker_id:me()});save();},
  async gameCreate(g){const r={...g,id:id(),host_id:me(),state:'lobby',created_at:new Date().toISOString()};(db.games=db.games||[]).push(r);save();return r;},
  async gameState(i,state){const g=(db.games||[]).find(x=>x.id===i);if(g){g.state=state;save();}},
  async gameSave(i,rows){(db.gres=db.gres||[]).push(...rows.map(x=>({...x,game_id:i})));const g=(db.games||[]).find(x=>x.id===i);if(g)g.state='ended';save();},
  async behList(o){if(!db.beh){const L=db.classes[0]?Object.entries(db.users).filter(([,u])=>u.role==='student'&&u.class_id===db.classes[0].id).map(([i])=>i):[];db.beh=[['Late to lesson',1,2],['No homework',1,5],['Using a phone',2,9]].map(([r,p,d],k)=>({id:k+1,student_id:L[k+1]||L[0],class_id:db.classes[0]&&db.classes[0].id,given_by:'demo-teacher',given_name:'Demo Teacher',reason:r,points:p,note:null,created_at:new Date(Date.now()-d*864e5).toISOString(),removed_at:null}));if(L.includes('demo-you'))db.beh.push({id:9,student_id:'demo-you',class_id:db.classes[0].id,given_by:'demo-teacher',given_name:'Demo Teacher',reason:'No equipment',points:1,note:'Calculator missing',created_at:new Date(Date.now()-3*864e5).toISOString(),removed_at:null});save();}
   const staff=['teacher','school'].includes(U().role);return delay(db.beh.filter(b=>(!o.ids||o.ids.includes(b.student_id))&&(!o.since||new Date(b.created_at)>=o.since)&&(staff||!b.removed_at)).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(b=>({...b})));},
  async behGive(ids,reason,points,note){await this.behList({});ids.forEach(i=>db.beh.push({id:Date.now()+Math.random(),student_id:i,class_id:(db.users[i]||{}).class_id,given_by:'demo-teacher',given_name:'Demo Teacher',reason,points,note:note||null,created_at:new Date().toISOString(),removed_at:null}));save();return ids.length;},
  async behRemove(id){const b=(db.beh||[]).find(x=>String(x.id)===String(id));if(b){b.removed_at=new Date().toISOString();save();}},
  async houList(o){if(!db.hou){const L=db.classes[0]?Object.entries(db.users).filter(([,u])=>u.role==='student'&&u.class_id===db.classes[0].id).map(([i])=>i):[];db.hou=[['Great effort',1,2],['Excellent homework',1,5],['Excellent practical work',2,9]].map(([r,p,d],k)=>({id:k+1,student_id:L[k+1]||L[0],class_id:db.classes[0]&&db.classes[0].id,given_by:'demo-teacher',given_name:'Demo Teacher',reason:r,points:p,note:null,created_at:new Date(Date.now()-d*864e5).toISOString(),removed_at:null}));if(L.includes('demo-you'))db.hou.push({id:9,student_id:'demo-you',class_id:db.classes[0].id,given_by:'demo-teacher',given_name:'Demo Teacher',reason:'Good progress',points:2,note:'Your practice is paying off.',created_at:new Date(Date.now()-3*864e5).toISOString(),removed_at:null});save();}
   const staff=['teacher','school'].includes(U().role);return delay(db.hou.filter(b=>(!o.ids||o.ids.includes(b.student_id))&&(!o.since||new Date(b.created_at)>=o.since)&&(staff||!b.removed_at)).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(b=>({...b})));},
  async houGive(ids,reason,points,note){await this.houList({});ids.forEach(i=>db.hou.push({id:Date.now()+Math.random(),student_id:i,class_id:(db.users[i]||{}).class_id,given_by:'demo-teacher',given_name:'Demo Teacher',reason,points,note:note||null,created_at:new Date().toISOString(),removed_at:null}));save();return ids.length;},
  async houRemove(id){const b=(db.hou||[]).find(x=>String(x.id)===String(id));if(b){b.removed_at=new Date().toISOString();save();}},
  pcnt(p){return p.options.map((_,i)=>Object.values(p.votes).filter(v=>v===i).length);},
  async pollOpen(cid,kind,q,o,r,ref,prev){const L=db.polls=db.polls||[];L.forEach(p=>{if(p.class_id===cid)p.state='closed';});const p={id:id(),class_id:cid,kind,question:q||null,options:o,right_opt:r,ref,prev_id:prev,state:'open',shown:false,created_at:new Date().toISOString(),votes:{}};L.unshift(p);save();return p.id;},
  async pollState(i){const L=db.polls||[],p=L.find(x=>x.id===i);if(!p)throw new Error('Poll not found');const v=L.find(x=>x.id===p.prev_id);return delay({poll:{...p},counts:this.pcnt(p),prev:v?this.pcnt(v):null,votes:{...p.votes}});},
  async pollSet(i,s,sh){const p=(db.polls||[]).find(x=>x.id===i);p.state=s;p.shown=sh;save();},
  async pollDelete(i){db.polls=(db.polls||[]).filter(x=>x.id!==i);save();},
  async pollList(cid){return delay((db.polls||[]).filter(p=>p.class_id===cid).map(p=>({...p})));},
  async pollBots(i){const p=(db.polls||[]).find(x=>x.id===i);Object.entries(db.users).filter(([u,x])=>x.role==='student'&&x.class_id===p.class_id&&u!=='demo-you').forEach(([u],k)=>{p.votes[u]=p.right_opt!=null&&Math.random()<(p.prev_id?.85:.5)?p.right_opt:Math.floor(Math.random()*p.options.length);});save();},
  async myPoll(){const u=U();const p=(db.polls||[]).find(x=>x.class_id===u.class_id);if(!p)return delay(null);return delay({id:p.id,kind:p.kind,question:p.question,options:p.options,ref:p.ref,state:p.state,again:!!p.prev_id,mine:p.votes[me()]??null,shown:p.shown,right:p.shown?p.right_opt:null,counts:p.shown?this.pcnt(p):null});},
  async pollVote(i,v){const p=(db.polls||[]).find(x=>x.id===i);if(!p||p.state!=='open')throw new Error('This question is closed');p.votes[me()]=v;save();},
  async paperSet(cid,title,due,pub,meta,items){const h=await this.createHomework({class_id:cid,title,chapter:'__paper',question_ids:meta,due_at:due,publish_at:pub});(db.papers=db.papers||{})[h.id]=JSON.parse(JSON.stringify({items,marks:+meta[2],mins:+meta[4]}));save();return h.id;},
  scr(hid,u){return(db.scripts||[]).find(x=>x.homework_id===hid&&x.user_id===u)||null;},
  async paperStart(hid){let s=this.scr(hid,me());if(!s){s={homework_id:hid,user_id:me(),started_at:new Date().toISOString(),handed_at:null,away:0};(db.scripts=db.scripts||[]).push(s);save();}return s.started_at;},
  async paperGet(hid){return delay(JSON.parse(JSON.stringify(db.papers[hid])));},
  async paperMine(hid){const s=this.scr(hid,me());return delay(s&&JSON.parse(JSON.stringify(s)));},
  async paperScripts(hid){return delay(JSON.parse(JSON.stringify((db.scripts||[]).filter(x=>x.homework_id===hid))));},
  async paperScript(hid,u){return delay(JSON.parse(JSON.stringify(this.scr(hid,u))));},
  async paperHandIn(hid,ans,marks,score,away){const s=this.scr(hid,me());if(!s||s.handed_at)throw new Error('You have already handed in this paper');Object.assign(s,JSON.parse(JSON.stringify({answers:ans,marks,score,away})),{handed_at:new Date().toISOString()});db.submissions.push({id:db.n++,homework_id:hid,user_id:me(),score,total:db.papers[hid].marks,submitted_at:s.handed_at});save();},
  async paperMark(hid,u,marks,score){const s=this.scr(hid,u);Object.assign(s,JSON.parse(JSON.stringify({marks,score})));s[U().role==='teacher'?'marked_at':'self_marked_at']=new Date().toISOString();const b=db.submissions.find(x=>x.homework_id===hid&&x.user_id===u);if(b)b.score=score;save();},
  async paperReset(hid,u){db.scripts=(db.scripts||[]).filter(x=>!(x.homework_id===hid&&x.user_id===u));db.submissions=db.submissions.filter(x=>!(x.homework_id===hid&&x.user_id===u));save();},
  async logConfused(ch,q){if(U().role!=='student')return;const L=db.conf=db.conf||[],x=L.find(y=>y.student_id===me()&&y.chapter===ch&&y.question_id===q);if(x){x.times++;x.last_at=new Date().toISOString();delete x.cl;}else L.push({student_id:me(),chapter:ch,question_id:q,times:1,last_at:new Date().toISOString()});save();},
  async classConfused(cid){if(!db.confSeed){db.confSeed=1;const c=(window.CHAPTERS||[])[0],Q=c.questions.filter(q=>q.ty==='self').slice(0,3),L=db.conf=db.conf||[];[[0,0],[0,1],[0,2],[1,1],[1,3],[2,4]].forEach(([q,s])=>L.push({student_id:'demo-s'+s,chapter:c.id,question_id:Q[q].id,times:1,last_at:new Date(Date.now()-(q+1)*7e6).toISOString()}));save();}return delay((db.conf||[]).filter(x=>!x.cl&&(db.users[x.student_id]||{}).class_id===cid).map(x=>({...x})));},
  async clearConfused(cid,ch,q){(db.conf||[]).forEach(x=>{if(x.chapter===ch&&x.question_id===q)x.cl=1;});save();},
  async behReasons(){return db.behReasons||null;},
  async houReasons(){return db.houReasons||null;},
  async behSetReasons(l){db.behReasons=l;save();},
  async houSetReasons(l){db.houReasons=l;save();},
  async accGet(uid){db.acc=db.acc||{};return db.acc[uid]||{extra_time_pct:0,note:null};},
  async accSet(uid,pct,note){db.acc=db.acc||{};db.acc[uid]={extra_time_pct:pct,note:note||null};save();},
  async studentLogin(u,c){const M=db.managed||{};const k=String(u||'').trim().toLowerCase();const m=M[k];if(!m||m.code!==String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''))throw new Error('Check your username and code, or ask your teacher.');db.me=m.user_id;(m.log=m.log||[]).unshift({at:new Date().toISOString(),ok:true,ua:'this browser'});save();return true;},
  async addStudents(cid,names){db.managed=db.managed||{};const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';const out=[];names.map(n=>String(n||'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,60).forEach(n=>{let base=n.split(' ')[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g,'').slice(0,10);if(base.length<2)base='student';let u;do{u=base+String(Math.floor(Math.random()*1e4)).padStart(4,'0');}while(db.managed[u]);
   let code='';for(let i=0;i<6;i++)code+=A[Math.floor(Math.random()*A.length)];const id='m-'+u;db.users[id]={email:'',name:n,role:'student',class_id:cid,managed:true};db.managed[u]={user_id:id,username:u,code,class_id:cid,log:[]};out.push({user_id:id,name:n,username:u,code});});save();return out;},
  async managedList(cid){return delay(Object.values(db.managed||{}).filter(m=>m.class_id===cid&&db.users[m.user_id]).map(m=>({user_id:m.user_id,username:m.username,name:db.users[m.user_id].name,locked:false,failed:0,last:(m.log||[]).find(l=>l.ok)?.at||null,recent:(m.log||[]).slice(0,5)})).sort((a,b)=>a.name.localeCompare(b.name)));},
  async resetStudentCode(u){const m=Object.values(db.managed||{}).find(x=>x.user_id===u);if(!m)throw new Error('Not allowed');const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let code='';for(let i=0;i<6;i++)code+=A[Math.floor(Math.random()*A.length)];m.code=code;save();return{username:m.username,code,name:db.users[u].name};},
  async studentSignoutAll(u){return null;},
  async deleteManaged(u){const m=Object.values(db.managed||{}).find(x=>x.user_id===u);if(m)delete db.managed[m.username];delete db.users[u];save();},
  async g2Create(a){return g2('create',me(),a);},
  async g2Join(code,nick,av){return g2('join',me(),{code,nick,av,name:(db.users[me()]||{}).name});},
  async g2Status(code,wq){return g2('status',me(),{code,wq});},
  async g2Start(id,min){return g2('start',me(),{id,min});},
  async g2Answer(code,qi,c,u){return g2('answer',u||me(),{code,qi,c});},
  async g2Chest(code,u){return g2('chest',u||me(),{code});},
  async g2Buy(code,item,u){return g2('buy',u||me(),{code,item});},
  async g2SetPw(code,w,u){return g2('setpw',u||me(),{code,w});},
  async g2Chip(code,u){return g2('chip',u||me(),{code});},
  async g2Hack(code,t,u){return g2('hack',u||me(),{code,t});},
  async g2Guess(code,w,u){return g2('guess',u||me(),{code,w});},
  async g2Cast(code,u){return g2('cast',u||me(),{code});},
  async g2Finish(id){const r=await g2('finish',me(),{id});const G=g2L().games[id];if(G){db.games=db.games||[];db.games.push({id,code:G.code,mode:G.mode,title:G.title,host_id:G.host,state:'ended',settings:G.settings,created_at:G.created_at});db.gres=db.gres||[];Object.values(G.players).forEach(p=>db.gres.push({game_id:id,user_id:p.user_id,score:p.score,correct:p.correct,answered:p.answered}));save();}return r;},
  async g2Kick(id,u){return g2('kick',me(),{id,u});},
  async g2Team(id,u,t){return g2('team',me(),{id,u,t});},
  async g2Host(id,since){return g2('host',me(),{id,since});},
  async g2Answers(id){const G=g2L().games[id];return G?G.answers:[];},
  async g2BotJoin(code,u,name,av){return g2('join',u,{code,nick:null,av,name});},
  async gameInfo(code){const g=(db.games||[]).find(x=>x.code===String(code).toUpperCase());return delay(g?{id:g.id,code:g.code,mode:g.mode,title:g.title,state:g.state,host:(db.users[g.host_id]||{}).name,calm:!!(g.settings||{}).calm,names:(g.settings||{}).names||'real'}:null);},
  async gameList(){return delay((db.games||[]).filter(g=>g.host_id===me()&&g.state==='ended').map(g=>{const l=(db.gres||[]).filter(y=>y.game_id===g.id);const A=l.reduce((t,y)=>t+(y.answered||0),0);return{...g,players:l.length,avg:A?l.reduce((t,y)=>t+y.correct,0)/A:null};}).reverse());},
  async gameChannel(code,on){const bc=new BroadcastChannel('ionaura-game-'+code);bc.onmessage=e=>on(e.data);return{send:m=>bc.postMessage(m),local:m=>on(m),close:()=>bc.close()};},
  async allowance(){return delay({enforced:false,plan:'pilot',classes_used:db.classes.filter(c=>c.teacher_id===me()).length,classes_limit:null});},
  async setWorkHours(h){U().work_hours=(h||'').trim()||null;save();},
  async threadHours(t){const th=((db.msg||{}).threads||[]).find(x=>x.id===t);if(!th)return[];const ids=th.kind==='class'?[(db.classes.find(c=>c.id===th.class_id)||{}).teacher_id]:(th.members||[]);return delay(ids.filter(i=>i&&i!==me()&&db.users[i]&&db.users[i].role==='teacher'&&db.users[i].work_hours).map(i=>({name:db.users[i].name,hours:db.users[i].work_hours})));},
  async cbList(){return delay((db.cb=db.cb||[{id:'cb1',body:'Excellent work: clear explanations using the correct key words.'},{id:'cb2',body:'Show every step of your working in calculations, with units.'},{id:'cb3',body:'Read the command word carefully: "explain" needs a reason, not just a description.'}]).slice());},
  async cbAdd(body){const r={id:id(),body};(db.cb=db.cb||[]).push(r);save();return r;},
  async cbDel(i){db.cb=(db.cb||[]).filter(x=>x.id!==i);save();},
  async myExport(){return{exported_at:new Date().toISOString(),note:'demo data',profile:U(),answers:(db.attempts||[]).filter(a=>a.user_id===me())};},
  async setLang(){},
  async reset(){throw new Error('Password reset works on the real site.');},
  async newPassword(){},
  async profile(){const u=U();return delay({id:me(),full_name:u.name,role:u.role,trial:!!u.trial,meta_want:u.want||null,meta_school:u.school||null,meta_setup:u.setup||null,class_id:u.class_id,pending_class_id:u.pending_class_id||null,school_id:u.school_id||null,owner:u.role==='teacher',managed:!!u.managed,email:u.email||'',subject:u.subject||null,email_prefs:u.email_prefs||null,work_hours:u.work_hours||null});},
  async setName(n){U().name=n;save();},
  async joinClass(c){const k=db.classes.find(x=>x.join_code.toUpperCase()===c.trim().toUpperCase());if(!k)throw new Error('That class code was not found');if(U().class_id===k.id)return k.name;U().pending_class_id=k.id;U().requested_at=new Date().toISOString();save();return k.name;},
  async myClass(cid){return db.classes.find(c=>c.id===cid)||null;},
  async myAttempts(){return delay(db.attempts.filter(a=>a.user_id===me()));},
  async addAttempt(a){const r={...a,id:db.n++,user_id:me(),teacher_got:null,created_at:new Date().toISOString()};db.attempts.push(r);save();return r;},
  async myHomework(cid){return delay(db.homework.filter(h=>h.class_id===cid&&(U().role==='teacher'||!h.publish_at||new Date(h.publish_at)<=new Date())));},
  async mySubmissions(){return delay(db.submissions.filter(s=>s.user_id===me()));},
  async submit(hid,score,total){if(db.submissions.some(s=>s.homework_id===hid&&s.user_id===me()))throw new Error('Already handed in');db.submissions.push({id:db.n++,homework_id:hid,user_id:me(),score,total,submitted_at:new Date().toISOString()});save();},
  async hwAttemptsMine(hid){return db.attempts.filter(a=>a.homework_id===hid&&a.user_id===me());},
  async classes(){return delay(db.classes.filter(c=>c.teacher_id===me()));},
  async createClass(name,subject){const c={id:id(),name,join_code:code(),teacher_id:me(),subject:subject||null};db.classes.push(c);save();return c;},
  async students(cid){return delay(Object.entries(db.users).filter(([,v])=>v.class_id===cid&&v.role==='student').map(([k,v])=>({id:k,full_name:v.name,class_id:cid})).sort((a,b)=>a.full_name.localeCompare(b.full_name)));},
  async totals(ids){return ids.map(u=>{const as=db.attempts.filter(a=>a.user_id===u);return{user_id:u,answered:as.length,xp:as.reduce((s,a)=>s+(a.first_try?a.got*5+(a.got===a.out_of?5:0):0),0),last_active:as.length?as[as.length-1].created_at:null};});},
  async attemptsSince(ids,since){return db.attempts.filter(a=>ids.includes(a.user_id)&&new Date(a.created_at)>=since);},
  async classHomework(cid){return delay(db.homework.filter(h=>h.class_id===cid).sort((a,b)=>b.created_at.localeCompare(a.created_at)));},
  async createHomework(h){const r={...h,id:id(),created_by:me(),created_at:new Date().toISOString()};db.homework.push(r);save();return r;},
  async qsList(){db.qsets=db.qsets||[{id:'demo-qs1',owner_id:'demo-teacher',title:'Lab safety starter',subject:'Science',shared:true,updated_at:new Date().toISOString(),questions:[{p:'Which item protects your eyes in the lab?',o:['Safety goggles','A lab coat','Gloves','A fume cupboard'],a:0,ex:'Goggles protect the eyes from splashes.'},{p:'What should you do first if acid splashes on your skin?',o:['Rinse with lots of cold water','Wipe it with paper','Add an alkali','Ignore it'],a:0},{p:'Where should long hair be when using a Bunsen burner?',o:['Tied back','Loose','Under a hat','Behind the ears'],a:0}]}];save();return JSON.parse(JSON.stringify(db.qsets.filter(s=>s.owner_id===me()||s.shared||s.owner_id==='demo-teacher')));},
  async qsSave(s){db.qsets=db.qsets||[];const now=new Date().toISOString();if(s.id){const x=db.qsets.find(y=>y.id===s.id);if(x)Object.assign(x,{title:s.title,subject:s.subject||null,questions:s.questions,shared:!!s.shared,updated_at:now});save();return x;}const r={id:id(),owner_id:me(),title:s.title,subject:s.subject||null,questions:s.questions,shared:!!s.shared,updated_at:now};db.qsets.unshift(r);save();return r;},
  async qsDel(i){db.qsets=(db.qsets||[]).filter(s=>s.id!==i);save();},
  async deleteHomework(i){db.homework=db.homework.filter(h=>h.id!==i);save();},
  async submissionsFor(hid){return db.submissions.filter(s=>s.homework_id===hid);},
  async hwAttempts(hid){return db.attempts.filter(a=>a.homework_id===hid);},
  async writtenToReview(ids,since){return db.attempts.filter(a=>ids.includes(a.user_id)&&new Date(a.created_at)>=since&&a.answer&&a.answer.text).reverse().slice(0,200);},
  async studentAttempts(uid){return db.attempts.filter(a=>a.user_id===uid);},
  async classAttempts(ids){return db.attempts.filter(a=>ids.includes(a.user_id));},
  async studentSubmissions(uid){return db.submissions.filter(s=>s.user_id===uid);},
  async setMarks(ids,m,note){ids.forEach(i=>{const a=db.attempts.find(x=>x.id===i);if(a&&teachesStudent(a.user_id)){if(m!=null)a.teacher_got=Math.max(0,Math.min(m,a.out_of));if(note)a.teacher_note=note;a.teacher_at=new Date().toISOString();}});save();return ids.length;},
  async myFeedback(){return delay(db.attempts.filter(a=>a.user_id===me()&&a.teacher_at).sort((a,b)=>b.teacher_at.localeCompare(a.teacher_at)).slice(0,40));},
  async setMark(i,m){const a=db.attempts.find(x=>x.id===i);if(!a||!teachesStudent(a.user_id))throw new Error('Not allowed');a.teacher_got=Math.max(0,Math.min(m,a.out_of));save();},
  async leaderboard(cid){const c=cid||U().class_id;if(!c)return[];const mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
   return Object.entries(db.users).filter(([,v])=>v.class_id===c&&v.role==='student').map(([k,v])=>{const p=v.name.trim().split(/\s+/),l=(p[1]||'').replace(/[^\p{L}]/gu,'');return{display_name:p[0]+(l?' '+l[0].toUpperCase()+'.':''),aura:db.attempts.filter(a=>a.user_id===k&&a.first_try&&new Date(a.created_at)>=mon).reduce((s,a)=>s+a.got*5+(a.got===a.out_of?5:0),0),is_me:k===me()}}).sort((a,b)=>b.aura-a.aura);},
  async board(cid,ts,te){const c=cid||U().class_id;if(!c)return[];const mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
   return Object.entries(db.users).filter(([,v])=>v.class_id===c&&v.role==='student').map(([k,v])=>{const p=v.name.trim().split(/\s+/),l=(p[1]||'').replace(/[^\p{L}]/gu,'');const A=db.attempts.filter(a=>a.user_id===k&&a.first_try),sc=a=>a.got*5+(a.got===a.out_of?5:0);const T=A.filter(a=>{const d=new Date(a.created_at);return d>=ts&&(!te||d<te)&&a.got*2>=a.out_of;});const s=new Set(T.filter(a=>a.kind!=='l').map(a=>a.chapter+a.question_id)).size,lg=new Set(T.filter(a=>a.kind==='l').map(a=>a.chapter+a.question_id)).size;
    return{display_name:p[0]+(l?' '+l[0].toUpperCase()+'.':''),aura_total:A.reduce((t,a)=>t+sc(a),0),aura_week:A.filter(a=>new Date(a.created_at)>=mon).reduce((t,a)=>t+sc(a),0),hp:Math.min(Math.floor(s/20),Math.floor(lg/10)),is_me:k===me()};}).sort((a,b)=>b.aura_total-a.aura_total);},
  async setSubject(v){const u=U();u.subject=v;save();},
  async materials(cid){return delay((db.mats||[]).filter(m=>m.class_id===cid).sort((a,b)=>b.created_at.localeCompare(a.created_at)));},
  async uploadMaterial(cid,file,title){const url=file.size<1.5e6?await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(file);}):null;const m={id:id(),class_id:cid,teacher_id:me(),title:(title||file.name).slice(0,160),kind:'file',path:'demo/'+file.name,url,mime:file.type,size:file.size,due_on:null,created_at:new Date().toISOString()};(db.mats=db.mats||[]).push(m);save();return m;},
  async addMaterial(m){const r={...m,id:id(),teacher_id:me(),created_at:new Date().toISOString()};(db.mats=db.mats||[]).push(r);save();return r;},
  async updateMaterial(i,p){const m=(db.mats||[]).find(x=>x.id===i);Object.assign(m,p);save();return m;},
  async deleteMaterial(m){db.mats=(db.mats||[]).filter(x=>x.id!==m.id);save();},
  async materialUrl(m){return m.url||'about:blank';},
  async materialDone(ids){return delay((db.mdone||[]).filter(d=>ids.includes(d.material_id)));},
  async setMaterialDone(mid,on){db.mdone=(db.mdone||[]).filter(d=>!(d.material_id===mid&&d.user_id===me()));if(on)db.mdone.push({material_id:mid,user_id:me(),done_at:new Date().toISOString()});save();},
  async deleteClass(c){db.classes=db.classes.filter(x=>x.id!==c.id);Object.values(db.users).forEach(u=>{if(u.class_id===c.id)u.class_id=null;});save();},
  async myParentCode(renew){const u=U();if(!u.pcode||renew){u.pcode=Math.random().toString(16).slice(2,10).toUpperCase();save();}return u.pcode;},
  async myParentCount(){return Object.values(db.users).filter(u=>(u.kids||[]).includes(me())).length;},
  async linkChild(code){const e=Object.entries(db.users).find(([k,u])=>u.pcode&&u.pcode===code.trim().toUpperCase());if(!e)throw new Error('That code was not found. Ask your child for the code on their Ionaura "Me" page.');const u=U();u.kids=[...new Set([...(u.kids||[]),e[0]])];save();return e[1].name.split(' ')[0];},
  async myChildren(){return delay((U().kids||[]).map(k=>{const u=db.users[k];const c=db.classes.find(x=>x.id===u.class_id);return{id:k,full_name:u.name,class_id:u.class_id,class_name:c?c.name:null};}));},
  async unlinkChild(sid){const u=U();u.kids=(u.kids||[]).filter(k=>k!==sid);save();},
  async childData(sid){const k=(await this.myChildren()).find(x=>x.id===sid);return delay({child:k,att:(db.attempts||[]).filter(a=>a.user_id===sid),hw:db.homework.filter(h=>h.class_id===k.class_id),subs:(db.subs||db.submissions||[]).filter(x=>x.user_id===sid),results:[]});},
  async msgThreads(){const D=db.msg=db.msg||{threads:[],msgs:[]};const u=U();const mine=D.threads.filter(t=>t.members?t.members.includes(me()):(t.class_id===u.class_id||db.classes.some(c=>c.id===t.class_id&&c.teacher_id===me())));return delay(mine.map(t=>{const ms=D.msgs.filter(m=>m.thread_id===t.id);const last=ms[ms.length-1];const lr=(t.read||{})[me()]||'';return{id:t.id,kind:t.kind,class_name:null,title:t.kind==='class'?'📣 Class announcements':(t.members.filter(x=>x!==me()).map(x=>db.users[x].name).join(', ')),last_at:t.last_at,last_body:last?last.body:'',last_from_me:last?last.sender===me():false,unread:ms.filter(m=>m.sender!==me()&&m.created_at>lr).length};}).sort((a,b)=>b.last_at.localeCompare(a.last_at)));},
  async msgMessages(tid){const D=db.msg;return delay(D.msgs.filter(m=>m.thread_id===tid).map(m=>({id:m.id,sender:db.users[m.sender].name,sender_role:db.users[m.sender].role,mine:m.sender===me(),body:m.body,created_at:m.created_at,reported:!!m.rep})));},
  async msgThread(tid){return(db.msg.threads.find(t=>t.id===tid))||null;},
  async msgSend(tid,body){const t=new Date().toISOString();db.msg.msgs.push({id:Date.now(),thread_id:tid,sender:me(),body,created_at:t});const th=db.msg.threads.find(x=>x.id===tid);th.last_at=t;(th.read=th.read||{})[me()]=t;save();},
  async msgStart(other,body){const D=db.msg=db.msg||{threads:[],msgs:[]};let t=D.threads.find(x=>x.kind==='direct'&&x.members.length===2&&x.members.includes(me())&&x.members.includes(other));if(!t){t={id:id(),kind:'direct',members:[me(),other],last_at:new Date().toISOString()};D.threads.push(t);}await this.msgSend(t.id,body);return t.id;},
  async msgAnnounce(cid,body){const D=db.msg=db.msg||{threads:[],msgs:[]};let t=D.threads.find(x=>x.kind==='class'&&x.class_id===cid);if(!t){t={id:id(),kind:'class',class_id:cid,last_at:new Date().toISOString()};D.threads.push(t);}await this.msgSend(t.id,body);return t.id;},
  async msgRead(tid){const th=(db.msg||{threads:[]}).threads.find(x=>x.id===tid);if(th){(th.read=th.read||{})[me()]=new Date().toISOString();save();}},
  async msgContacts(){const u=U();if(u.role==='teacher'){const cs=db.classes.filter(c=>c.teacher_id===me());return delay(Object.entries(db.users).filter(([k,x])=>x.role==='student'&&cs.some(c=>c.id===x.class_id)).map(([k,x])=>({id:k,name:x.name,role:'student',context:cs.find(c=>c.id===x.class_id).name})));}const cids=u.role==='parent'?(u.kids||[]).map(k=>db.users[k].class_id):[u.class_id];return delay(db.classes.filter(c=>cids.includes(c.id)).map(c=>({id:c.teacher_id,name:db.users[c.teacher_id].name,role:'teacher',context:c.name})));},
  async msgUnread(){const t=await this.msgThreads();return t.reduce((n,x)=>n+x.unread,0);},
  async msgReport(mid){const m=db.msg.msgs.find(x=>x.id===mid);if(m){m.rep=1;save();}},
  async msgReports(){return[];},
  async ownerKpis(){const wk=k=>new Date(Date.now()-k*7*864e5).toISOString().slice(0,10);return delay({schools:1,schools_pending:0,teachers:1,students:5,parents:1,classes:1,active7:5,active30:5,answers7:112,answers_total:140,homework30:1,handins30:2,messages30:3,signups:[{d:wk(2),n:4},{d:wk(1),n:3}],answers_by_week:[3,2,1,0].map(k=>({d:wk(k),n:20+k*9,u:3+k%2})),by_school:[{name:'Demo School',teachers:1,students:5,active7:5}]});},
  async reportDetails(){db.reps=db.reps||[{id:1,reason:'This made me uncomfortable (demo)',created_at:new Date(Date.now()-36e5).toISOString(),resolved:false,resolved_note:null,body:'Example reported message (demo data)',sent_at:new Date(Date.now()-72e5).toISOString(),thread_id:null,sender:'Ben T.',sender_role:'student',reporter:'Demo Teacher',reporter_role:'teacher'}];return delay(db.reps.slice());},
  async reviewReport(id,note){const r=(db.reps||[]).find(x=>x.id===id);if(r){r.resolved=true;r.resolved_note=note;r.resolved_at=new Date().toISOString();save();}},
  async msgResolve(){},
  async integrityFlags(cid){return delay([{student:'Aisha Khan',answers:64,rushed:2,fast_full:3,last_at:new Date().toISOString()},{student:'Ben Torres',answers:120,rushed:31,fast_full:27,last_at:new Date().toISOString()}]);},
  async challengeBoard(hid){const h=db.homework.find(x=>x.id===hid);if(!h)return[];const I={target:+h.question_ids[0]||100,st:new Date(h.question_ids[1]||h.created_at),en:h.due_at?new Date(h.due_at):new Date(8.64e15)};const n=(db.attempts||[]).filter(a=>a.user_id===me()&&a.first_try&&a.kind!=='f'&&new Date(a.created_at)>=I.st&&new Date(a.created_at)<=I.en);const k=new Set(n.map(a=>a.chapter+'/'+a.question_id)).size;const others=[['Aisha K.',Math.min(I.target,Math.round(I.target*.8))],['Ben T.',Math.round(I.target*.45)],['Carla M.',Math.round(I.target*.2)]];return delay([...others.map(([d,v])=>({display_name:d,n:v,place:null,finished_at:null,is_me:false})),{display_name:'You',n:Math.min(k,I.target),place:k>=I.target?1:null,finished_at:k>=I.target?new Date().toISOString():null,is_me:true}].sort((a,b)=>b.n-a.n));},
  async setCovered(cid,arr){const c=db.classes.find(x=>x.id===cid);if(c){c.covered=arr;save();}},
  async plans(cid){return delay(JSON.parse(JSON.stringify((db.plans||[]).filter(p=>p.class_id===cid&&(U().role!=='student'||p.shared)))));},
  async allPlans(){return delay(JSON.parse(JSON.stringify((db.plans||[]).filter(p=>U().role!=='student'||(p.shared&&p.class_id===U().class_id)))));},
  async savePlan(cid,plan,shared){db.plans=(db.plans||[]).filter(p=>!(p.class_id===cid&&p.owner_id===me()));const r={class_id:cid,owner_id:me(),plan,shared:!!shared,updated_at:new Date().toISOString()};db.plans.push(r);save();return JSON.parse(JSON.stringify(r));},
  async deletePlan(cid){db.plans=(db.plans||[]).filter(p=>!(p.class_id===cid&&p.owner_id===me()));save();},
  async catchups(o){return delay(JSON.parse(JSON.stringify((db.cu||[]).filter(r=>(!o.cls||r.class_id===o.cls)&&(!o.me||r.student_id===me())&&(!o.student||r.student_id===o.student)))));},
  async addCatchups(L){db.cu=db.cu||[];L.forEach(l=>{if(!db.cu.some(r=>r.student_id===l.student_id&&r.chapter===l.chapter&&r.secs.join()===l.secs.join()&&r.missed_on===l.missed_on))db.cu.unshift({...l,id:db.n++,created_at:new Date().toISOString()});});save();},
  async delCatchup(i){db.cu=(db.cu||[]).filter(r=>r.id!==i);save();},
  async calEvents(){const u=U();return delay((db.cal||[]).filter(e=>e.scope==='personal'?e.owner_id===me():e.scope==='class'?(db.classes.some(c=>c.id===e.class_id&&c.teacher_id===me())||u.class_id===e.class_id):(u.role!=='student'&&u.school_id===e.school_id)));},
  async addEvent(e){const r={...e,id:id(),owner_id:me(),done:false,created_at:new Date().toISOString()};(db.cal=db.cal||[]).push(r);save();return r;},
  async updateEvent(i,p){const e=(db.cal||[]).find(x=>x.id===i);Object.assign(e,p);save();return e;},
  async updateHomework(i,p){const h=db.homework.find(x=>x.id===i);Object.assign(h,p);save();return h;},
  async calLink(a){if(a==='get')return null;throw new Error('The phone calendar link works on the real site.');},
  async deleteEvent(i){db.cal=(db.cal||[]).filter(e=>e.id!==i);save();},
  async myTeacherRequest(){return null;},
  async mySchool(){return U().role==='school'?db.school:null;},
  async saveSetup(s){U().setup=s;save();},
  async setGaps(g){const c=(db.assess||[]).find(x=>x.id===g.assessment).class_id,un=[...new Set(g.rows.flatMap(r=>r.ch))].sort(),now=new Date().toISOString();db.focus=db.focus||[];const mk=(t,n,due,pub,step)=>{const h={id:id(),class_id:c,title:t,chapter:'__personal',question_ids:[String(n),'gaps',...un],due_at:due,...(pub?{publish_at:pub}:{}),created_by:me(),created_at:now};db.homework.push(h);g.rows.forEach(r=>db.focus.push({homework_id:h.id,student_id:r.s,assessment_id:g.assessment,step,chapters:r.ch}));return h.id;};const h=mk(g.title,g.n,g.due,null,1);if(g.checkAt)mk(g.checkTitle,Math.min(8,g.n),new Date(+new Date(g.checkAt)+7*864e5).toISOString(),g.checkAt,2);save();return h;},
  async focusFor(aid){return delay((db.focus||[]).filter(f=>f.assessment_id===aid&&db.homework.some(h=>h.id===f.homework_id)));},
  async focusOf(hid){return delay((db.focus||[]).filter(f=>f.homework_id===hid));},
  async myFocus(hid){const f=(db.focus||[]).find(x=>x.homework_id===hid&&x.student_id===me());return f?f.chapters:null;},
  async startTrial(){const u=U();u.role='teacher';u.trial=true;const c=db.classes[0];if(c){c.teacher_id=db.me;c.sample=true;}save();},
  async endTrial(){const u=U();u.role='student';u.trial=false;u.want=null;save();},
  async removePractice(){db.classes=db.classes.filter(c=>!c.sample);save();},
  async requestTeacher(){throw new Error('Not available in the demo.');},
  async registerSchool(){throw new Error('Not available in the demo.');},
  async teacherRequests(){return delay(db.treq||[]);},
  async decideTeacher(t,a){const r=(db.treq||[]).find(x=>x.user_id===t);if(r){r.status=a?'approved':'rejected';if(a&&db.users[t]){db.users[t].role='teacher';db.users[t].school_id=db.school.id;}}save();},
  async removeTeacher(t){if(db.users[t]){db.users[t].role='student';db.users[t].school_id=null;}save();},
  async schoolTeachers(){return Object.entries(db.users).filter(([,u])=>u.role==='teacher').map(([id,u])=>({id,full_name:u.name}));},
  async setSchoolSetting(v){db.school.students_school_email_only=v;save();},
  async allSchools(){return[db.school];},
  async decideSchool(){},
  async pendingStudents(cid){return delay(Object.entries(db.users).filter(([,u])=>u.pending_class_id===cid).map(([id,u])=>({id,full_name:u.name,requested_at:u.requested_at})));},
  async decideStudent(i,a){const u=db.users[i];if(!u)return;if(a)u.class_id=u.pending_class_id;u.pending_class_id=null;save();},
  async removeStudent(i){const u=db.users[i];if(u)u.class_id=null;save();},
  async classById(i){return db.classes.find(c=>c.id===i);},
  aiOn(){return true;},
  async markScript(p){await new Promise(r=>setTimeout(r,900));return{demo:true,marks:p.questions.map(q=>({q:q.l,mark:Math.round(q.max*(0.4+Math.random()*0.6)),reason:'Demo: simulated mark'})),comment:'Demo only: on the real site the AI reads the photos and marks them against your mark scheme. Good attempt overall; check the questions where marks were lost against the mark scheme.'};},
  async myDepts(){const d=db.dept;return{head:d&&d.head_id===me()?[d]:[],member:[]};},
  async createDept(name){db.dept={id:'demo-dept',name,head_id:me(),join_code:'DSCI1',created_at:new Date().toISOString()};db.dmem=[];save();return db.dept;},
  async joinDept(){throw new Error('In the demo there is only one teacher. On the real site, other teachers join with your code.');},
  async deptMembers(){return db.dmem||[];},
  async removeMember(){},
  async deleteDept(){db.dept=null;save();},
  async peopleNames(ids){return ids.map(i=>({id:i,full_name:(db.users[i]||{}).name||''}));},
  async classesOf(tids){return db.classes.filter(c=>tids.includes(c.teacher_id));},
  async setRoster(cid,r){const c=db.classes.find(x=>x.id===cid);if(c){c.roster=r;save();}},
  async notesFor(ids,kind){return delay((db.notes||[]).filter(n=>ids.includes(n.student_id)&&teachesStudent(n.student_id)&&(!kind||n.kind===kind)).sort((a,b)=>b.created_at.localeCompare(a.created_at)));},
  async notes(sid){if(!teachesStudent(sid))return[];return delay((db.notes||[]).filter(n=>n.student_id===sid).sort((a,b)=>b.created_at.localeCompare(a.created_at)));},
  async addNote(n){if(!teachesStudent(n.student_id))throw new Error('Not allowed');const r={...n,id:id(),author_id:me(),created_at:new Date().toISOString(),updated_at:new Date().toISOString()};(db.notes=db.notes||[]).push(r);save();return r;},
  async updateNote(i,p){const n=(db.notes||[]).find(x=>x.id===i&&x.author_id===me());if(!n)throw new Error('Not allowed');Object.assign(n,p,{updated_at:new Date().toISOString()});save();return n;},
  async deleteNote(i){db.notes=(db.notes||[]).filter(n=>!(n.id===i&&n.author_id===me()));save();},
  async assessments(cid){return delay((db.assess||[]).filter(a=>a.class_id===cid).sort((a,b)=>(b.held_on||'').localeCompare(a.held_on||'')));},
  async createAssessment(a){const r={...a,id:id(),created_by:me(),created_at:new Date().toISOString(),released:!!a.released};(db.assess=db.assess||[]).push(r);save();return r;},
  async updateAssessment(i,p){const a=(db.assess||[]).find(x=>x.id===i);Object.assign(a,p);save();return a;},
  async deleteAssessment(i){db.assess=(db.assess||[]).filter(a=>a.id!==i);db.ares=(db.ares||[]).filter(r=>r.assessment_id!==i);save();},
  async results(aid){return delay((db.ares||[]).filter(r=>r.assessment_id===aid));},
  async saveResults(rows){db.ares=db.ares||[];rows.forEach(r=>{if(!teachesStudent(r.student_id))return;const k=db.ares.findIndex(x=>x.assessment_id===r.assessment_id&&x.student_id===r.student_id);const v={...r,updated_at:new Date().toISOString()};if(k>=0)db.ares[k]=v;else db.ares.push(v);});save();},
  async studentResults(sid){return delay((db.ares||[]).filter(r=>r.student_id===sid).map(r=>({...r,assessments:(db.assess||[]).find(a=>a.id===r.assessment_id)})).filter(r=>r.assessments));},
  async myResults(){return delay((db.ares||[]).filter(r=>r.student_id===me()).map(r=>{const a=(db.assess||[]).find(x=>x.id===r.assessment_id);return a&&a.released?{title:a.title,kind:a.kind,held_on:a.held_on,questions:a.questions,boundaries:a.boundaries,marks:r.marks,total:r.total,absent:r.absent}:null;}).filter(Boolean));},
  async images(ch){return (db.img&&db.img[ch])||{};},
  async uploadImage(ch,qid,blob){const u=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(blob);});db.img=db.img||{};db.img[ch]=db.img[ch]||{};db.img[ch][qid]=u;save();return u;},
  async deleteImage(ch,qid){if(db.img&&db.img[ch])delete db.img[ch][qid];save();},
  async resetDemo(){localStorage.removeItem(K);seed();}
 };};
/* Short in-memory cache for read calls: moving between pages does not fetch the same data again.
   Any other call (a change) clears it, and nothing is kept across a reload, so a reload always shows fresh data. */
const READS=new Set(['behList','behReasons','houList','houReasons','classes','students','totals','classHomework','myClass','myAttempts','myHomework','mySubmissions','materials','assessments','results','studentResults','myResults',
 'peopleNames','coteachers','libList','schoolAssessments','sharedReports','gameList','qsList','cbList','myChildren','childData','mySchool','myTeacherRequest','classById','classesOf',
 'submissionsFor','hwAttempts','hwAttemptsMine','classAttempts','studentAttempts','studentSubmissions','attemptsSince','calEvents','plans','allPlans','catchups','schoolTeachers','myDepts','deptMembers','notesFor','notes',
 'templateResults','secondMarks','allowance','images','board','leaderboard','challengeBoard','myParentCode','myParentCount','integrityFlags','writtenToReview','focusFor','focusOf','myFocus']);
const SAFE=new Set(['pollState','myPoll','pollVote','session','profile','onAuth','g2Host','g2Status','g2Answers','gameInfo','msgThreads','msgMessages','msgUnread','msgContacts','materialUrl','pendingStudents','teacherRequests','ownerKpis','msgReports','auditLog','myExport']);
const withCache=api=>{const C=new Map(),TTL=20000;const clone=v=>{try{return v==null?v:structuredClone(v);}catch(e){return JSON.parse(JSON.stringify(v));}};
 Object.keys(api).forEach(k=>{const f=api[k];if(typeof f!=='function')return;
  if(READS.has(k))api[k]=async(...a)=>{const key=k+'|'+JSON.stringify(a);const h=C.get(key);if(h&&Date.now()-h.t<TTL)return clone(await h.p);const p=f.apply(api,a);C.set(key,{t:Date.now(),p});try{return clone(await p);}catch(e){C.delete(key);throw e;}};
  else if(!SAFE.has(k)&&!/^g2|^game/.test(k))api[k]=(...a)=>{C.clear();return f.apply(api,a);};});
 api.clearCache=()=>C.clear();return api;};
/* ---------- without internet ----------
   A signed-in student's own answers, homework and class settings are kept on the device (IndexedDB), so practice still opens offline.
   Removed on log out. Nothing about other people is kept. */
const OFFN='You are offline. This needs the internet.';
const netErr=e=>navigator.onLine===false||/failed to fetch|networkerror|load failed|network request|slow connection|you are offline/i.test(String(e&&e.message||e));
const idb=(()=>{let d=null;const open=()=>d=d||new Promise((y,n)=>{const r=indexedDB.open('ion-offline',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>y(r.result);r.onerror=()=>{d=null;n(r.error);};});
 const op=(m,f)=>open().then(x=>new Promise((y,n)=>{const r=f(x.transaction('k',m).objectStore('k'));r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error);}));
 return{get:k=>op('readonly',s=>s.get(k)).catch(()=>undefined),put:(k,v)=>op('readwrite',s=>s.put(v,k)).catch(()=>{}),clear:()=>op('readwrite',s=>s.clear()).catch(()=>{})};})();
const KEEP=new Set(['myFocus','myAttempts','myHomework','mySubmissions','myClass','hwAttemptsMine','images','accGet','calEvents','houList']);
const withOffline=api=>{let who=null;const FREE=new Set(['session','onAuth','signOut','_signOut','setLang','clearCache','keepFor','isNetErr','signIn','signUp']);
 const orSlow=(p,ms)=>new Promise((y,n)=>{const t=setTimeout(()=>n(new Error('Slow connection')),ms);p.then(v=>{clearTimeout(t);y(v);},e=>{clearTimeout(t);n(e);});});
 Object.keys(api).forEach(k=>{const f=api[k];if(typeof f!=='function'||FREE.has(k))return;
  if(!KEEP.has(k)){api[k]=(...a)=>navigator.onLine===false?Promise.reject(new Error(OFFN)):f.apply(api,a);return;}
  api[k]=async(...a)=>{const key=who&&who+'|'+k+'|'+JSON.stringify(a);const old=async()=>key?idb.get(key):undefined;
   if(navigator.onLine===false){const h=await old();if(h!==undefined)return h;throw new Error(OFFN);}
   const p=f.apply(api,a);if(key)p.then(v=>idb.put(key,k==='accGet'&&v?{extra_time_pct:v.extra_time_pct}:v)).catch(()=>{});
   try{return key?await orSlow(p,9000):await p;}catch(e){if(netErr(e)){const h=await old();if(h!==undefined)return h;if(/slow connection/i.test(e.message))return p;}throw e;}};});
 const so=api.signOut;api.signOut=async function(){await idb.clear();who=null;return so.apply(api,arguments);};
 api.keepFor=id=>{who=id||null;};api.isNetErr=netErr;return api;};
return live?withOffline(withCache(S())):D();
})();
