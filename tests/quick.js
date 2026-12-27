/* node tests/quick.js : what teachers say, and what Ionaura understands */
const Q=require('../quick.js'),A=require('assert');
const chapters=[{id:'b1',code:'B1',title:'Cells and organisms',sections:[['1','B1.01 Animal and plant cells']]},{id:'b4',code:'B4',title:'Enzymes',sections:[]},{id:'b5',code:'B5',title:'Plant nutrition',sections:[['1','B5.01 Photosynthesis']]},{id:'c2',code:'C2',title:'Atoms, elements and compounds',sections:[]},{id:'p1',code:'P1',title:'Motion',sections:[]}];
const classes=[{id:'x',name:'Year 10 Science'},{id:'y',name:'Year 11 Science'}],students=[{id:'s1',full_name:'Aisha Khan',class_id:'x'}],now=new Date('2027-01-05T10:00:00');/* a Tuesday */
const P=t=>Q.parse(t,{classes,chapters,students,now}),K=t=>P(t).map(x=>x.k+(x.cid?':'+x.cid:'')).join(' ');
const T=[
['Set homework on enzymes for Year 10 due Friday','homework:x'],['homework on photosynthesis for year eleven','homework:y'],['Give year 10 and 11 homework on motion','homework:x homework:y'],
['Who needs help in Year 11?','help:y'],['Fix the gaps from the mock for year 11','gaps:y'],['Give Year 11 homework on their weakest topics from the mock','gaps:y'],
['Draft reports for Year 10','report:x'],['make me a report and an excel sheet for year 10','report:x sheet:x'],['mark assessment 1 for me','mark'],['Mark assessment one for year 10','mark:x'],
['Create a class called Year 9 Biology','newclass'],['make a report for my class','report'],['add students to year 10','students:x'],['Download the marks for year 11','sheet:y'],['download the class list for year 10','listcsv:x'],
['start a live game','game'],['exit ticket for year 10','exit:x'],['predicted grades year 11','pred:y'],['who has not done the homework in year 10','hwstatus:x'],['report for Aisha','student:x'],['how is Year 10 doing','progress:x'],
['1. homework on cells for year 10 2. draft reports for year 11 3. start a live game','homework:x report:y game'],['Set homework on cells and enzymes for Year 10, then show me who needs help','homework:x help:x'],
['add a new test for year 10','newtest:x'],['next lesson for year 11','lesson:y'],['blah blah','null'],
['Marcar trabalho de casa sobre enzimas para o 10.º ano até sexta','homework:x'],['Quem precisa de ajuda no 11.º ano?','help:y'],['Criar relatórios para o 10º ano','report:x'],['Poner deberes sobre fotosíntesis para 10º curso','homework:x'],['¿Quién necesita ayuda en 11º curso?','help:y'],['Crear informes para 10º curso','report:x']];
T.push(['make a mock test for year 11','mock:y'],['prepare a test for year 10 due Friday','mock:x'],['set homework on cells for year 10 and homework on motion for year 11','homework:x homework:y'],['enter the marks of the mock for year 10','mark:x'],['homework for year tens on chapter 5 in biology','homework:x'],["report for year 11s",'report:y'],['Preparar um teste para o 10.º ano','mock:x'],['Preparar un examen para 11º curso','mock:y']);
let bad=0;for(const[t,w]of T){const g=K(t);if(g!==w){bad++;console.log('FAIL',JSON.stringify(t),'\n  want',w,'\n  got ',g);}}
const h=P('Set 15 questions homework on cells and enzymes for Year 10 due Friday')[0];
try{A.deepEqual(h.topics.map(t=>t.ch).sort(),['b1','b4']);A.equal(h.n,15);A.equal(h.due.getDate(),8);
A.deepEqual(P('homework on photosynthesis for year 10')[0].topics,[{ch:'b5',sec:'1'}]);A.deepEqual(P('homework on C2 for year 10')[0].topics,[{ch:'c2'}]);A.deepEqual(P('homework on banana for year 10')[0].topics,[]);
A.equal(P('homework on enzymes for year 10 due 20 January')[0].due.getDate(),20);A.equal(P('homework on enzymes due tomorrow')[0].due.getDate(),6);
const w=P('homework on enzymes for year 9')[0];A.equal(w.cid,null);A.equal(w.said,true);
A.deepEqual(P('Create a class called Year 9 Biology')[0].names,['Year 9 Biology']);A.deepEqual(P('new class for year 9 chemistry')[0].names,['Year 9 Chemistry']);
A.equal(P('mark test 2 for year 10')[0].test.n,2);A.deepEqual(Q.setupParse('I teach year ten and eleven, 24 students').years,[10,11]);A.deepEqual(Q.setupParse('10 and 11').years,[10,11]);}catch(e){bad++;console.log('FAIL',e.message);}
/* the owner's own words, exactly as his microphone wrote them on 27 Dec 2026 */
try{const say="hey I want to make homework for great times on chapter 5 and chapter 7 in biology  the homework needs to be about 5 :00 maybe to  pages each page as a   like five questions on each chapter just make the five questions or the thing questions on all chapters covering everything in the chapter as much as possible  and  I also want to do a mock test for year 11s that's due on Friday  the 7th of December  it will be covering everything we have covered throughout this term ";
const CH=[...chapters,{id:'b7',code:'B7',title:'Transport in animals',sections:[]},{id:'c12',code:'C12',title:'Experimental techniques',sections:[['app','C12.01 Apparatus and terms']]}];
const r=Q.parse(say,{classes,chapters:CH,students,now:new Date('2026-12-27T06:20:00')});A.deepEqual(r.map(x=>x.k+':'+x.cid),['homework:x','mock:y']);A.deepEqual(r[0].topics,[{ch:'b5'},{ch:'b7'}]);A.equal(r[0].n,10);A(r[0].spread&&r[0].guess==='great times');A(r[1].cov&&isNaN(r[1].due)&&r[1].due.past.getMonth()===11);
A.equal(Q.parse('homework on chapter 5 for year 10',{classes,chapters:CH,students,now})[0].need,'subject');A.deepEqual(Q.parse('homework on chapter 5 for year 10',{classes,chapters:CH,students,now,subject:'b'})[0].topics,[{ch:'b5'}]);
A.equal(P('homework on enzymes for year 10 due Friday 7 January')[0].due.odd,5);A.equal(P('homework on enzymes for year 10 due Friday 8 January')[0].due.odd,undefined);A.equal(P('make a report and a spreadsheet for year 10')[0].from,true);
}catch(e){bad++;console.log('FAIL',e.message);}
console.log(bad?`Error: ${bad} wrong`:`ok quick (${T.length} sentences)`);process.exit(bad?1:0);
