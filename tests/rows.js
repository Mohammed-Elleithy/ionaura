// The answers of a class: complete above 1000 rows, loaded once, later only what is new. Run: node tests/rows.js
const fs=require('fs'),vm=require('vm'),path=require('path'),R=path.join(__dirname,'..');
let REQ=[];const DB={attempts:[],game_answers:[],behaviour_points:[]};
const builder=t=>{const f=[];let ord=[],rg=null,lim=1000;const o={select(){return o;},in(c,v){f.push(r=>v.includes(r[c]));return o;},eq(c,v){f.push(r=>r[c]===v);return o;},gt(c,v){f.push(r=>r[c]!=null&&r[c]>v);return o;},gte(c,v){f.push(r=>r[c]>=v);return o;},
 order(c,x){ord.push([c,x&&x.ascending===false?-1:1]);return o;},limit(n){lim=n;return o;},range(a,b){rg=[a,b];return o;},
 then(y,n){let r=DB[t].filter(x=>f.every(g=>g(x)));
  // like a real database: without a complete order, equal rows come back in any order
  r=r.map(x=>[Math.random(),x]).sort((a,b)=>{for(const[c,d]of ord)if(a[1][c]!==b[1][c])return a[1][c]<b[1][c]?-d:d;return a[0]-b[0];}).map(x=>x[1]);
  r=r.slice(rg?rg[0]:0,rg?rg[1]+1:1e9).slice(0,Math.min(lim,1000));REQ.push([t,r.length]);return new Promise(k=>setTimeout(k,1)).then(()=>({data:JSON.parse(JSON.stringify(r)),error:null})).then(y,n);}};return o;};
const sb={from:builder,rpc:async()=>({data:null,error:null}),auth:{onAuthStateChange(){},getSession:async()=>({data:{session:null}}),signOut:async()=>({})}};
const store={};const w={supabase:{createClient:()=>sb},navigator:{onLine:true},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},location:{origin:'x',pathname:'/',hash:'',search:''},console,setTimeout,clearTimeout,setInterval,clearInterval,Promise,Date,Math,JSON,structuredClone,fetch:async()=>({ok:true}),addEventListener(){},document:{addEventListener(){},getElementById:()=>null,querySelector:()=>null}};
w.window=w;w.self=w;vm.createContext(w);vm.runInContext(fs.readFileSync(R+'/config.js','utf8'),w);vm.runInContext(fs.readFileSync(R+'/backend.js','utf8'),w);const B=w.Backend;
const ok=(c,m)=>{if(!c){console.error('FAIL '+m);process.exit(1);}};let id=1;const t0=Date.parse('2026-09-01T08:00:00Z');
const add=(u,k,when)=>{for(let i=0;i<k;i++)DB.attempts.push({id:id++,user_id:u,chapter:'b1',question_id:'q'+i%50,got:1,out_of:2,first_try:true,kind:'s',teacher_got:null,teacher_at:null,created_at:new Date(when??t0+Math.floor(i/7)*36e5).toISOString()});};
(async()=>{ok(B&&B.live,'the live backend did not start');
 const ids=Array.from({length:30},(_,i)=>'s'+i);ids.forEach((u,i)=>add(u,i===3?0:700+i*10));const tot=DB.attempts.length;
 const same=(a,b)=>a.length===b&&new Set(a.map(x=>x.id)).size===b;
 let a=await B.classAttempts(ids);ok(same(a,tot),`first load ${a.length} of ${tot}`);ok(a.every((x,i)=>!i||x.created_at>=a[i-1].created_at),'not in order of time');
 const n1=REQ.length;B.clearCache();REQ=[];a=await B.classAttempts(ids);ok(same(a,tot),'second load');ok(REQ.length<=2,`second load made ${REQ.length} requests`);
 // new answers, one from the student without any, and a mark changed by the teacher
 add('s3',2,Date.now());add('s5',3,Date.now());const old=DB.attempts[10];old.teacher_got=2;old.teacher_at=new Date().toISOString();B.clearCache();a=await B.classAttempts(ids);ok(same(a,tot+5),`after new answers ${a.length} of ${tot+5}`);ok(a.find(x=>x.id===old.id).teacher_got===2,'the new teacher mark is missing');
 a[0].got=99;B.clearCache();ok((await B.classAttempts(ids)).every(x=>x.got!==99),'a page can spoil the kept rows');
 // since a date; a wider question later must fetch the older rows too
 const s=new Date(t0+50*36e5),ids2=['z1','z2'];add('z1',900);add('z2',1300);const want=DB.attempts.filter(x=>ids2.includes(x.user_id)&&x.created_at>=s.toISOString()).length;B.clearCache();a=await B.attemptsSince(ids2,s);ok(same(a,want),`since: ${a.length} of ${want}`);B.clearCache();a=await B.classAttempts(ids2);ok(same(a,2200),`all after since: ${a.length}`);
 for(let u=0;u<30;u++)for(let q=0;q<45;q++)DB.game_answers.push({game_id:'g',user_id:'s'+u,qi:q,correct:true});ok((await B.g2Answers('g')).length===1350,'game answers are cut at 1000');
 for(let i=0;i<1500;i++)DB.behaviour_points.push({id:i,student_id:'s1',created_at:'2026-10-01T00:00:00Z'});ok((await B.behList({ids:['s1']})).length===1500,'points are cut at 1000');
 console.log(`rows ok: ${tot} answers in ${n1} requests, then 2`);process.exit(0);})().catch(e=>{console.error('FAIL',e);process.exit(1);});
