/* node tests/card.js : the numbers on the student report */
const K=require('../card.js'),A=require('assert');const chapters=[{id:'b1',code:'B1',title:'Cells',subject:'Biology'},{id:'b2',code:'B2',title:'Transport',subject:'Biology'},{id:'c1',code:'C1',title:'States',subject:'Chemistry'},{id:'p1',code:'P1',title:'Motion',subject:'Physics'}];
const q=[{l:'1',max:10,t:'b1'},{l:'2a',max:4,t:'c1'},{l:'2b',max:6,t:'c1'},{l:'3',max:5}],old={id:'t1',title:'Autumn',held_on:'2026-10-01',questions:[{l:'1',max:10,t:'b2'}],marks:[6],total:6},now={id:'t2',title:'Mock',held_on:'2026-12-01',questions:q,marks:[9,1,2,5],total:17,comment:'Good <b>effort</b>'},later={id:'t3',title:'Spring',held_on:'2027-03-01',questions:[{l:'1',max:10,t:'p1'}],marks:[1],total:1};
const d=K.build({student:'<i>Ana</i>',tests:[later,now,old],id:'t2',chapters});
A.equal(d.p,17/25);A.equal(d.grade,'B');A.deepEqual(d.strong.map(x=>x.id),['b1']);A.deepEqual(d.weak.map(x=>[x.id,x.s,x.n,x.q.join()]),[['c1',3,10,'2a,2b']]);
A.deepEqual([d.tested,d.secure,d.total],[3,1,4]);/* the later test does not count */A.equal(d.trend.length,2);A.equal(d.subjects.Physics.none,1);A.equal(d.subjects.Biology.part,1);
A.equal(K.build({student:'x',tests:[{...now,boundaries:[['9',90],['8',65]]}],id:'t2',chapters}).grade,'8');
for(const l of['en','pt','es']){const h=K.html(d,l);A(!h.includes('<i>Ana')&&!h.includes('<b>effort'),'not escaped');A(h.includes('68%')&&!/undefined|NaN|null/.test(h),l);}
const ab=K.build({student:'x',tests:[{...now,absent:true,total:null,marks:[]}],id:'t2',chapters});A.equal(ab.p,null);A(K.html(ab,'en').includes('Absent'));const nt=K.build({student:'x',tests:[{...now,questions:q.map(({t,...r})=>r)}],id:'t2',chapters});A.equal(nt.topics,false);A(!K.html(nt,'en').includes('Strongest'));
const pr=K.build({student:'x',tests:[{...now,marks:[null,1,2,null],total:3}],id:'t2',chapters});A(!/NaN/.test(K.html(pr,'en')));
const s=K.sheet([d],chapters);A.equal(s[0].length,s[1].length);A.equal(s[1][4],68);console.log('ok card');
