/* Data layer. Uses Supabase when config.js has keys; otherwise a demo that saves in this browser. */
window.Backend=(()=>{
const C=window.TRIAD_CONFIG||{};
const live=!!(C.supabaseUrl&&C.supabaseAnonKey&&!/YOUR-/.test(C.supabaseUrl)&&window.supabase);
const ok=(r)=>{if(r.error)throw new Error(r.error.message);return r.data;};
const code=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';const b=new Uint32Array(6);crypto.getRandomValues(b);b.forEach(x=>s+=a[x%a.length]);return s;};

/* ---------- Supabase ---------- */
const S=()=>{
 const sb=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,lock:async(n,t,fn)=>await fn()}});
 const all=async(q)=>{let out=[],from=0;for(;;){const r=ok(await q().range(from,from+999));out=out.concat(r);if(r.length<1000)break;from+=1000;}return out;};
 let uid=null;
 return{live:true,
  async session(){const to=new Promise(r=>setTimeout(()=>r('timeout'),8000));const g=await Promise.race([sb.auth.getSession(),to]);if(g==='timeout'){try{Object.keys(localStorage).filter(k=>/^sb-.*-auth-token/.test(k)).forEach(k=>localStorage.removeItem(k));}catch(e){}uid=null;return null;}const {data}=g;uid=data.session?.user?.id||null;return data.session?{id:uid,email:data.session.user.email}:null;},
  onAuth(cb){sb.auth.onAuthStateChange((ev,s)=>{uid=s?.user?.id||null;setTimeout(()=>cb(ev,s),0);});},
  async signUp(email,password,name,extra){const r=ok(await sb.auth.signUp({email,password,options:{data:{full_name:name,...(extra||{})},emailRedirectTo:location.origin+location.pathname}}));return{needsConfirm:!r.session};},
  async signIn(email,password){ok(await sb.auth.signInWithPassword({email,password}));},
  async signOut(){await sb.auth.signOut();uid=null;},
  async reset(email){ok(await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+'?reset=1'}));},
  async newPassword(p){ok(await sb.auth.updateUser({password:p}));},
  async profile(){const p=ok(await sb.from('profiles').select('*').eq('id',uid).single());const o=await sb.rpc('is_owner');p.owner=!o.error&&o.data===true;const u=(await sb.auth.getUser()).data.user;p.email=u&&u.email||'';return p;},
  async setName(n){ok(await sb.from('profiles').update({full_name:n}).eq('id',uid));},
  async joinClass(c){return ok(await sb.rpc('join_class',{code:c}));},
  async myClass(cid){if(!cid)return null;const r=await sb.from('classes').select('id,name,covered').eq('id',cid).maybeSingle();if(r.error&&/covered/.test(r.error.message))return ok(await sb.from('classes').select('id,name').eq('id',cid).maybeSingle());return ok(r);},
  async myAttempts(){return all(()=>sb.from('attempts').select('id,chapter,question_id,got,out_of,first_try,kind,mode,homework_id,created_at').eq('user_id',uid).order('created_at',{ascending:true}));},
  async addAttempt(a){return ok(await sb.from('attempts').insert({...a,user_id:uid}).select('id,created_at').single());},
  async myHomework(cid){if(!cid)return[];return ok(await sb.from('homework').select('*').eq('class_id',cid).order('created_at',{ascending:false}));},
  async mySubmissions(){return ok(await sb.from('submissions').select('*').eq('user_id',uid));},
  async submit(hid,score,total){ok(await sb.from('submissions').insert({homework_id:hid,user_id:uid,score,total}));},
  async hwAttemptsMine(hid){return ok(await sb.from('attempts').select('chapter,question_id,got,out_of').eq('homework_id',hid).eq('user_id',uid));},
  /* teacher */
  async classes(){return ok(await sb.from('classes').select('*').eq('teacher_id',uid).order('created_at'));},
  async createClass(name){return ok(await sb.from('classes').insert({name,join_code:code(),teacher_id:uid}).select().single());},
  async students(cid){return ok(await sb.from('profiles').select('id,full_name,class_id').eq('class_id',cid).eq('role','student').order('full_name'));},
  async totals(ids){if(!ids.length)return[];return ok(await sb.from('student_totals').select('*').in('user_id',ids));},
  async attemptsSince(ids,since){if(!ids.length)return[];return all(()=>sb.from('attempts').select('user_id,chapter,question_id,got,out_of,first_try,kind,created_at').in('user_id',ids).gte('created_at',since.toISOString()));},
  async classHomework(cid){return ok(await sb.from('homework').select('*').eq('class_id',cid).order('created_at',{ascending:false}));},
  async createHomework(h){return ok(await sb.from('homework').insert({...h,created_by:uid}).select().single());},
  async deleteHomework(id){ok(await sb.from('homework').delete().eq('id',id));},
  async submissionsFor(hid){return ok(await sb.from('submissions').select('*').eq('homework_id',hid));},
  async hwAttempts(hid){return all(()=>sb.from('attempts').select('id,user_id,chapter,question_id,got,out_of,kind,answer,teacher_got,created_at').eq('homework_id',hid));},
  async writtenToReview(ids,since){if(!ids.length)return[];return ok(await sb.from('attempts').select('id,user_id,chapter,question_id,got,out_of,kind,answer,teacher_got,created_at').in('user_id',ids).gte('created_at',since.toISOString()).not('answer->text','is',null).order('created_at',{ascending:false}).limit(200));},
  async setMark(id,m){ok(await sb.rpc('set_teacher_mark',{attempt_id:id,mark:m}));},
  async studentAttempts(uid){return all(()=>sb.from('attempts').select('chapter,question_id,got,out_of,first_try,kind,mode,homework_id,teacher_got,created_at').eq('user_id',uid).order('created_at',{ascending:true}));},
  async classAttempts(ids){if(!ids.length)return[];return all(()=>sb.from('attempts').select('user_id,chapter,question_id,got,out_of,first_try,kind,teacher_got,created_at').in('user_id',ids).order('created_at',{ascending:true}));},
  async studentSubmissions(uid){return ok(await sb.from('submissions').select('*').eq('user_id',uid));},
  async setCovered(cid,arr){ok(await sb.from('classes').update({covered:arr}).eq('id',cid));},
  async calEvents(){const r=await sb.from('calendar_events').select('*').order('starts_on');if(r.error)return[];return r.data;},
  async addEvent(e){return ok(await sb.from('calendar_events').insert({...e,owner_id:uid}).select().single());},
  async updateEvent(i,p){return ok(await sb.from('calendar_events').update(p).eq('id',i).select().single());},
  async deleteEvent(i){ok(await sb.from('calendar_events').delete().eq('id',i));},
  async myTeacherRequest(){const r=await sb.from('teacher_requests').select('*').eq('user_id',uid).maybeSingle();return r.error?null:r.data;},
  async mySchool(){const r=await sb.from('schools').select('*').eq('admin_id',uid).order('created_at',{ascending:false}).limit(1);return r.error?null:(r.data[0]||null);},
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
  async notesFor(ids,kind){if(!ids.length)return[];let q=sb.from('student_notes').select('*').in('student_id',ids).order('created_at',{ascending:false});if(kind)q=q.eq('kind',kind);return ok(await q);},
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
  save();};
 if(!db)seed();
 const me=()=>db.me;const U=()=>db.users[db.me];
 const delay=v=>new Promise(r=>setTimeout(()=>r(v),60));
 let cb=null;
 const teachesStudent=u=>{const s=db.users[u];return s&&db.classes.some(c=>c.id===s.class_id&&c.teacher_id===me());};
 return{live:false,
  async session(){return me()?{id:me(),email:U().email}:null;},
  onAuth(f){cb=f;},
  async demoLogin(role){if(role==='teacher')db.me='demo-teacher';else if(role==='school')db.me='demo-admin';else{if(!db.users['demo-you'])db.users['demo-you']={email:'you@demo',name:'You (demo student)',role:'student',class_id:'demo-class'};db.me='demo-you';}save();cb&&cb('SIGNED_IN');},
  async signUp(email,password,name){const u='u-'+id();db.users[u]={email,name,role:'student',class_id:null};db.me=u;save();cb&&cb('SIGNED_IN');return{needsConfirm:false};},
  async signIn(email){const e=Object.entries(db.users).find(([,v])=>v.email===email);if(!e)throw new Error('In the demo, use the demo buttons or create an account.');db.me=e[0];save();cb&&cb('SIGNED_IN');},
  async signOut(){db.me=null;save();cb&&cb('SIGNED_OUT');},
  async reset(){throw new Error('Password reset works on the real site.');},
  async newPassword(){},
  async profile(){const u=U();return delay({id:me(),full_name:u.name,role:u.role,class_id:u.class_id,pending_class_id:u.pending_class_id||null,school_id:u.school_id||null,owner:u.role==='teacher',email:u.email||''});},
  async setName(n){U().name=n;save();},
  async joinClass(c){const k=db.classes.find(x=>x.join_code.toUpperCase()===c.trim().toUpperCase());if(!k)throw new Error('That class code was not found');if(U().class_id===k.id)return k.name;U().pending_class_id=k.id;U().requested_at=new Date().toISOString();save();return k.name;},
  async myClass(cid){return db.classes.find(c=>c.id===cid)||null;},
  async myAttempts(){return delay(db.attempts.filter(a=>a.user_id===me()));},
  async addAttempt(a){const r={...a,id:db.n++,user_id:me(),teacher_got:null,created_at:new Date().toISOString()};db.attempts.push(r);save();return r;},
  async myHomework(cid){return delay(db.homework.filter(h=>h.class_id===cid));},
  async mySubmissions(){return delay(db.submissions.filter(s=>s.user_id===me()));},
  async submit(hid,score,total){if(db.submissions.some(s=>s.homework_id===hid&&s.user_id===me()))throw new Error('Already handed in');db.submissions.push({id:db.n++,homework_id:hid,user_id:me(),score,total,submitted_at:new Date().toISOString()});save();},
  async hwAttemptsMine(hid){return db.attempts.filter(a=>a.homework_id===hid&&a.user_id===me());},
  async classes(){return delay(db.classes.filter(c=>c.teacher_id===me()));},
  async createClass(name){const c={id:id(),name,join_code:code(),teacher_id:me()};db.classes.push(c);save();return c;},
  async students(cid){return delay(Object.entries(db.users).filter(([,v])=>v.class_id===cid&&v.role==='student').map(([k,v])=>({id:k,full_name:v.name,class_id:cid})).sort((a,b)=>a.full_name.localeCompare(b.full_name)));},
  async totals(ids){return ids.map(u=>{const as=db.attempts.filter(a=>a.user_id===u);return{user_id:u,answered:as.length,xp:as.reduce((s,a)=>s+(a.first_try?a.got*5+(a.got===a.out_of?5:0):0),0),last_active:as.length?as[as.length-1].created_at:null};});},
  async attemptsSince(ids,since){return db.attempts.filter(a=>ids.includes(a.user_id)&&new Date(a.created_at)>=since);},
  async classHomework(cid){return delay(db.homework.filter(h=>h.class_id===cid).sort((a,b)=>b.created_at.localeCompare(a.created_at)));},
  async createHomework(h){const r={...h,id:id(),created_by:me(),created_at:new Date().toISOString()};db.homework.push(r);save();return r;},
  async deleteHomework(i){db.homework=db.homework.filter(h=>h.id!==i);save();},
  async submissionsFor(hid){return db.submissions.filter(s=>s.homework_id===hid);},
  async hwAttempts(hid){return db.attempts.filter(a=>a.homework_id===hid);},
  async writtenToReview(ids,since){return db.attempts.filter(a=>ids.includes(a.user_id)&&new Date(a.created_at)>=since&&a.answer&&a.answer.text).reverse().slice(0,200);},
  async studentAttempts(uid){return db.attempts.filter(a=>a.user_id===uid);},
  async classAttempts(ids){return db.attempts.filter(a=>ids.includes(a.user_id));},
  async studentSubmissions(uid){return db.submissions.filter(s=>s.user_id===uid);},
  async setMark(i,m){const a=db.attempts.find(x=>x.id===i);if(!a||!teachesStudent(a.user_id))throw new Error('Not allowed');a.teacher_got=Math.max(0,Math.min(m,a.out_of));save();},
  async leaderboard(cid){const c=cid||U().class_id;if(!c)return[];const mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
   return Object.entries(db.users).filter(([,v])=>v.class_id===c&&v.role==='student').map(([k,v])=>{const p=v.name.trim().split(/\s+/),l=(p[1]||'').replace(/[^\p{L}]/gu,'');return{display_name:p[0]+(l?' '+l[0].toUpperCase()+'.':''),aura:db.attempts.filter(a=>a.user_id===k&&a.first_try&&new Date(a.created_at)>=mon).reduce((s,a)=>s+a.got*5+(a.got===a.out_of?5:0),0),is_me:k===me()}}).sort((a,b)=>b.aura-a.aura);},
  async board(cid,ts,te){const c=cid||U().class_id;if(!c)return[];const mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
   return Object.entries(db.users).filter(([,v])=>v.class_id===c&&v.role==='student').map(([k,v])=>{const p=v.name.trim().split(/\s+/),l=(p[1]||'').replace(/[^\p{L}]/gu,'');const A=db.attempts.filter(a=>a.user_id===k&&a.first_try),sc=a=>a.got*5+(a.got===a.out_of?5:0);const T=A.filter(a=>{const d=new Date(a.created_at);return d>=ts&&(!te||d<te)&&a.got*2>=a.out_of;});const s=new Set(T.filter(a=>a.kind!=='l').map(a=>a.chapter+a.question_id)).size,lg=new Set(T.filter(a=>a.kind==='l').map(a=>a.chapter+a.question_id)).size;
    return{display_name:p[0]+(l?' '+l[0].toUpperCase()+'.':''),aura_total:A.reduce((t,a)=>t+sc(a),0),aura_week:A.filter(a=>new Date(a.created_at)>=mon).reduce((t,a)=>t+sc(a),0),hp:Math.min(Math.floor(s/20),Math.floor(lg/10)),is_me:k===me()};}).sort((a,b)=>b.aura_total-a.aura_total);},
  async setCovered(cid,arr){const c=db.classes.find(x=>x.id===cid);if(c){c.covered=arr;save();}},
  async calEvents(){const u=U();return delay((db.cal||[]).filter(e=>e.scope==='personal'?e.owner_id===me():e.scope==='class'?(db.classes.some(c=>c.id===e.class_id&&c.teacher_id===me())||u.class_id===e.class_id):(u.role!=='student'&&u.school_id===e.school_id)));},
  async addEvent(e){const r={...e,id:id(),owner_id:me(),done:false,created_at:new Date().toISOString()};(db.cal=db.cal||[]).push(r);save();return r;},
  async updateEvent(i,p){const e=(db.cal||[]).find(x=>x.id===i);Object.assign(e,p);save();return e;},
  async deleteEvent(i){db.cal=(db.cal||[]).filter(e=>e.id!==i);save();},
  async myTeacherRequest(){return null;},
  async mySchool(){return U().role==='school'?db.school:null;},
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
return live?S():D();
})();
