// Builds question_bank.sql: every question's id, marks, kind and the minimum believable answering time.
// Run: node tools/bank.js > /tmp/question_bank.sql
global.window=global;global.document={};const fs=require('fs');
['b1','b2','b3','b4','b5','b6','b7','b8','b9','b10','b11','b12','b13','b14','b15','p1','p2','p3','p4','p5','p6','p7','p8','p9','c1','c2','c3','c4','c5','c6','c7','c8','c9','c10','c11','c12'].forEach(f=>eval(fs.readFileSync(__dirname+'/../chapters/'+f+'.js','utf8')));
const N=q=>({mcq:q.m||1,label:q.ans?.length,sort:q.items?.length,match:q.pairs?.length,cloze:(q.text?.match(/\[\[/g)||[]).length,order:q.m||2,num:q.m||1,drill:q.m||1,quick:q.sample||q.items?.length,self:q.max,draw:q.max,table:q.rows?.length,plot:q.m||2}[q.ty]);
const isDrill=q=>q.ty==='drill'||q.sample;
const minMs=q=>isDrill(q)?2500:q.ty==='mcq'?2500:q.ty==='quick'?3000:(q.ty==='self'||q.ty==='draw')?((N(q)||1)>=2?15000:6000):4000;
const rows=[];window.CHAPTERS.forEach(c=>c.questions.forEach(q=>{const m=N(q);const k=isDrill(q)?'d':((q.ty==='self'||q.ty==='draw')&&(m||1)>=2)?'l':'s';rows.push(`('${c.id}','${String(q.id).replace(/'/g,"''")}',${Number.isFinite(m)&&m>0?Math.min(50,m):'null'},'${k}',${minMs(q)})`);}));
console.log(`delete from public.question_bank;\ninsert into public.question_bank(chapter,qid,marks,kind,min_ms) values\n${rows.join(',\n')};`);
console.error(rows.length+' questions');
