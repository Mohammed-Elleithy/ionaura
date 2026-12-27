/* Ionaura interface translation: English (default), Português (pt-PT), Español (es-ES).
   Interface text is translated as it appears on the page; question content stays in English (the IGCSE exam is in English).
   Dictionary entries: "English text": ["Português", "Español"]. "#" stands for a number. */
(()=>{
const LANGS={en:'English',pt:'Português',es:'Español'};
const LOCALE={en:'en-GB',pt:'pt-PT',es:'es-ES'};
let lang='en';
try{lang=localStorage.getItem('ion-lang')||'';}catch(e){}
if(!LANGS[lang]){const n=(navigator.languages||[navigator.language||'en']).map(x=>String(x).slice(0,2).toLowerCase());lang=n.find(x=>LANGS[x])||'en';}
const D={};const P=[];
const add=o=>Object.assign(D,o);
const I18N=window.I18N={LANGS,lang,locale:LOCALE[lang],add,patterns:P,
 set(l){try{localStorage.setItem('ion-lang',l);}catch(e){}location.reload();},
 t(s){return tr(s);}};
const idx=lang==='pt'?0:lang==='es'?1:-1;
const look=k=>{const v=D[k];return v?v[idx]:null;};
function tr(s){
 if(idx<0||!s)return s;
 const raw=s;const lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0];s=s.trim();if(!s)return raw;
 let v=look(s);if(v!=null)return lead+v+trail;
 const nums=[];const k=s.replace(/\d[\d,]*(\.\d+)?/g,m=>{nums.push(m);return'#';});
 if(nums.length){v=look(k);if(v!=null){let i=0;return lead+v.replace(/#/g,()=>nums[i++]??'#')+trail;}}
 for(const [re,f] of P){const m=s.match(re);if(m){const r=f(m,tr);if(r!=null)return lead+r+trail;}}
 return raw;}
// patterns: emoji/arrow prefix, "X: not tried yet", etc.
P.push([/^([←→↺▶✓✗⚙️➕✏️✉️❓🎯🏅🏆📅📈📊📚📝📣📤📁💬👪👥👩‍🏫🎒🏫🎨📄🔘🔎🔁🔗🗓️🙋🛡️🧪🧬⚗️⚡]+\uFE0F?\s+)(.+)$/u,(m,t)=>{const r=t(m[2]);return r!==m[2]?m[1]+r:null;}]);
P.push([/^(.+?)( ›| →)$/,(m,t)=>{const r=t(m[1]);return r!==m[1]?r+m[2]:null;}]);
P.push([/^(.+): not tried yet$/,(m,t)=>m[1]+': '+(idx?'aún sin intentar':'ainda não tentado')]);
P.push([/^(.+): not tried$/,(m,t)=>m[1]+': '+(idx?'sin intentar':'não tentado')]);
P.push([/^Add a note about (.+): effort in class, a conversation with parents, something you noticed in their work…$/,m=>idx?'Añade una nota sobre '+m[1]+': esfuerzo en clase, una conversación con la familia, algo que hayas notado en su trabajo…':'Acrescente uma nota sobre '+m[1]+': empenho nas aulas, uma conversa com os pais, algo que notou no trabalho…']);
P.push([/^Hello (.+) 👋$/,m=>(idx?'Hola ':'Olá ')+m[1]+' 👋']);
P.push([/^Hi (.+) 👋$/,m=>(idx?'Hola ':'Olá ')+m[1]+' 👋']);
P.push([/^👪 Hello (.+)$/,m=>'👪 '+(idx?'Hola ':'Olá ')+m[1]]);
P.push([/^💬 Message (.+)$/,m=>'💬 '+(idx?'Escribir a ':'Enviar mensagem a ')+m[1]]);
P.push([/^(.+) · Teacher: (.+)$/,m=>m[1]+' · '+(idx?'Profesor: ':'Professor: ')+m[2]]);
P.push([/^(.+): approve or decline$/,m=>m[1]+(idx?': aprobar o rechazar':': aprovar ou recusar')]);
P.push([/^Homework due: (.+)$/,m=>(idx?'Entrega de deberes: ':'Prazo do trabalho de casa: ')+m[1]]);
P.push([/^Due (.+)$/,(m,t)=>(idx?'Entrega ':'Prazo ')+m[1].replace(/ · (\d+) questions$/,(x,n)=>' · '+n+(idx?' preguntas':' perguntas'))]);
P.push([/^← (.+)$/,(m,t)=>{const r=t(m[1]);return '← '+r;}]);
P.push([/^Remove your link to (.+)\. You can link again with a new code\.$/,m=>idx?`Quitar tu vínculo con ${m[1]}. Puedes volver a vincularte con un código nuevo.`:`Remover a sua ligação a ${m[1]}. Pode voltar a ligar-se com um código novo.`]);
P.push([/^📣 Whole class announcement: (.+)$/,m=>'📣 '+(idx?'Aviso para toda la clase: ':'Aviso para toda a turma: ')+m[1]]);
P.push([/^📣 (.+) announcements$/,m=>'📣 '+(idx?'Avisos de ':'Avisos de ')+m[1]]);
P.push([/^(.+) \(parent\)$/,m=>m[1]+(idx?' (madre/padre)':' (encarregado de educação)')]);
P.push([/^Parent of (.+)$/,m=>(idx?'Familia de ':'Encarregado de ')+m[1]]);
P.push([/^Linked to (.+)$/,m=>(idx?'Vinculado a ':'Ligado a ')+m[1]]);
P.push([/^(.+) deleted$/,m=>m[1]+(idx?' eliminada':' eliminada')]);
P.push([/^Joining class (\S+): create your account below\.$/,m=>idx?`Unirte a la clase ${m[1]}: crea tu cuenta abajo.`:`Entrar na turma ${m[1]}: crie a sua conta abaixo.`]);
P.push([/^(@?.+): last (\d+) days, self-marked by students$/,m=>`${m[1]}: ${idx?`últimos ${m[2]} días, corregido por los alumnos`:`últimos ${m[2]} dias, corrigido pelos alunos`}`]);
P.push([/^(.+): assessments$/,m=>m[1]+(idx?': evaluaciones':': avaliações')]);
P.push([/^([BCP]\d+) whole chapter$/,m=>m[1]+(idx?' capítulo completo':' capítulo completo')]);
P.push([/^\((\d+) marks\)( · .+)$/,m=>`(${m[1]} ${idx?'puntos':'pontos'})${m[2]}`]);
P.push([/^(\d+): (\d+) marks( · .+)$/,m=>`${m[1]}: ${m[2]} ${idx?'puntos':'pontos'}${m[3]}`]);
P.push([/^Comment for (.+)$/,m=>(idx?'Comentario para ':'Comentário para ')+m[1]]);
P.push([/^(.+) absent$/,m=>m[1]+(idx?' ausente':' ausente')]);
P.push([/^(Identify|Explain|Define|Calculate|Describe|Suggest|State|Compare|Determine|Predict|Name|Deduce|Plot|Complete|Give|Sketch) questions$/,m=>(idx?'Preguntas de ':'Perguntas de ')+m[1]]);
P.push([/^Draft (.+) report$/,m=>(idx?'Redactar el informe de ':'Rascunhar o relatório de ')+m[1].replace(/^Term/,idx?'Trimestre':'Período')]);
P.push([/^(.+): (\d+) of (\d+) questions tried, (\d+)%$/,m=>`${m[1]}: ${m[2]} ${idx?'de':'de'} ${m[3]} ${idx?'preguntas intentadas':'perguntas tentadas'}, ${m[4]}%`]);
P.push([/^(.+): (\d+)% covered$/,m=>`${m[1]}: ${m[2]}% ${idx?'visto':'dado'}`]);
P.push([/^\((student|teacher|parent)\) (.+) ago( · reported by)?$/,m=>{const w={student:['aluno','alumno'],teacher:['professor','profesor'],parent:['encarregado','familia']}[m[1]][idx];return`(${w}) ${idx?'hace ':'há '}${m[2]}${m[3]?(idx?' · denunciado por':' · denunciada por'):''}`;}]);
P.push([/^Reason: (.+)$/,m=>(idx?'Motivo: ':'Motivo: ')+m[1]]);
P.push([/^e\.g\. (.+), science teacher$/,m=>(idx?'p. ej. ':'p. ex. ')+m[1]+(idx?', profesor de ciencias':', professor de ciências')]);
// any " · "-separated text: translate each part
P.push([/ · /,(m,t)=>{const parts=m.input.split(' · ');const r=parts.map(x=>t(x));return r.some((x,i)=>x!==parts[i])?r.join(' · '):null;}]);
// translate a DOM subtree
const SKIP='script,style,svg,textarea,.kbd,.stem,.prompt,.eng .opts,.lopt,.mcards,.vitems,.sfg,.bub p,.inbox span,.noi18n,[contenteditable]';
const ATTR=['placeholder','title','aria-label'];
let run=function(root){
 if(idx<0||!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let n;
 while(n=w.nextNode())nodes.push(n);
 for(const x of nodes){const p=x.parentElement;if(!p||p.closest(SKIP))continue;const v=x.nodeValue;if(!/[A-Za-z]/.test(v))continue;const r=tr(v);if(r!==v)x.nodeValue=r;}
 const els=root.querySelectorAll?[...root.querySelectorAll('[placeholder],[title],[aria-label]')]:[];if(root.matches&&root.matches('[placeholder],[title],[aria-label]'))els.push(root);
 for(const e of els){if(e.closest('.stem,.prompt,.opts,.noi18n'))continue;for(const a of ATTR){const v=e.getAttribute(a);if(v&&/[A-Za-z]/.test(v)){const r=tr(v);if(r!==v)e.setAttribute(a,r);}}}
 if(root.querySelectorAll)for(const o of root.querySelectorAll('option')){if(o.closest('.noi18n'))continue;const r=tr(o.textContent);if(r!==o.textContent)o.textContent=r;}
}
I18N.run=run;
// point links to the public pages at the translated versions
const relink=root=>{if(idx<0||!root.querySelectorAll)return;root.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href');const m=h.match(/^(\/?)(schools|about|privacy|trust|teachers|students|parents|features|faq|status|contact|terms|sample-report)\.html(#.*)?$/);if(m)a.setAttribute('href',m[1]+m[2]+'.'+lang+'.html'+(m[3]||''));});};
const run0=run;run=r=>{run0(r);relink(r);};I18N.run=run;
const setSel=()=>{const f=document.getElementById('flang');if(f)f.value=lang;};if(document.readyState==='loading')addEventListener('DOMContentLoaded',setSel);else setSel();
if(idx>=0){
 document.documentElement.lang=lang==='pt'?'pt-PT':'es-ES';
 const go=()=>{run(document.body);let q=false,buf=[];new MutationObserver(ms=>{buf.push(...ms);if(q)return;q=true;queueMicrotask(()=>{q=false;const all=buf;buf=[];for(const m of all){if(m.type==='characterData'){const p=m.target.parentElement;if(p&&!p.closest(SKIP)){const v=m.target.nodeValue,r=tr(v);if(r!==v)m.target.nodeValue=r;}}else m.addedNodes.forEach(a=>{if(a.nodeType===3){const p=a.parentElement;if(p&&!p.closest(SKIP)){const r=tr(a.nodeValue);if(r!==a.nodeValue)a.nodeValue=r;}}else if(a.nodeType===1)run(a);});}});}).observe(document.body,{childList:true,subtree:true,characterData:true});};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else setTimeout(go,0);
}
})();
