/* Loaded after every chapter: puts the options of each multiple-choice question in a fixed, well-mixed order,
   so authors can always write the right answer first (a:0). q.mix[new position] = position in the source file.
   Saved answers keep the source letter (see qLetter / qPos), so the order can change without breaking old results. */
(()=>{const G=typeof window!=='undefined'?window:globalThis;
const h=s=>{let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619);}x^=x>>>15;x=Math.imul(x,2246822507);x^=x>>>13;return x>>>0;};
(G.CHAPTERS||[]).forEach(c=>c.questions.forEach(q=>{if(q.ty!=='mcq'||q.mix||!q.o)return;const k=c.id+'/'+q.id;
 q.mix=q.o.map((_,i)=>i).sort((a,b)=>h(k+'#'+a)-h(k+'#'+b));q.o=q.mix.map(i=>q.o[i]);q.a=q.mix.indexOf(q.a);}));
G.qLetter=(q,i)=>'ABCD'[q&&q.mix?q.mix[i]:i];
G.qPos=(q,L)=>{const i='ABCD'.indexOf(L);return i<0?i:q&&q.mix?q.mix.indexOf(i):i;};})();
