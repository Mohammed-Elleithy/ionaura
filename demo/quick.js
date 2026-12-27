/* Ionaura quick tasks and welcome chat for teachers (27 Dec 2026). No AI: the words are matched here, in the browser, and nothing typed is sent anywhere.
   IonQuick.parse(text,ctx) is pure and tested in tests/quick.js. Anything that changes the class is shown first and needs a tap. */
(function(root){
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,um:1,dois:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,uno:1,dos:2,cuatro:4,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12};
/* "year ten", "assessment one", "b two" as speech writes them */
const nums=t=>t.replace(new RegExp('\\b(years?|ano|anos|curso|grade|class|assessment|test|paper|teste|examen|chapter|capitulo|and|e|y|b|c|p) ('+Object.keys(NUM).join('|')+')\\b','g'),(m,a,b)=>/^(and|e|y)$/.test(a)&&NUM[b]<7?m:a+' '+NUM[b]);
const HW='homework|home work|hw|practice|exercises|questions|trabalhos? de casa|tpc|perguntas|deberes|tarea|preguntas';
const DO='set|give|make|create|assign|send|add|prepare|marcar|marque|marca|dar|da|de|criar|crie|cria|fazer|faca|faz|enviar|poner|pon|ponga|dar|crear|crea|cree|hacer|haz|haga|enviar';
/* order matters: the first match wins */
const INT=[
 ['hwstatus',t=>/\b(who|which students|quem|quien|quienes)\b/.test(t)&&/\b(homework|hw|trabalho|tpc|deberes|tarea)\b/.test(t)],
 ['help',t=>/\b(who|which students|quem|quien|quienes|que alunos|que alumnos)\b.*\b(help|struggl\w*|behind|weak\w*|worr\w*|ajuda|dificuldades?|atrasad\w*|ayuda|dificultades?)\b|\b(needs? help|falling behind|precisa\w* de ajuda|necesita\w* ayuda)\b/.test(t)],
 ['gaps',t=>/\b(fix|close|corrigir|corregir|fechar|cerrar)\b.*\b(gaps?|lacunas?|lagunas?)\b/.test(t)||(/\b(weak\w*|gaps?|fracos?|flojos?|debiles|lacunas?|lagunas?)\b/.test(t)&&new RegExp('\\b('+HW+')\\b').test(t))],
 ['newclass',t=>/\b(create|make|add|new|start|open|set up|criar|crie|cria|nova|crear|crea|cree|nueva|anadir|adicionar)\b(?: (?:a|an|my|the|another|new|uma|una|nova|nueva|outra|otra|year \d+|\w+ano|science|biology|chemistry|physics))* (class|classes|turmas?|clases?)\b/.test(t)&&!/\b(report|homework|test|game|relatorio|informe|list|lista|report|student|alun|alumn)/.test(t)],
 ['students',t=>/\b(add|import|upload|paste|enrol|enroll|adicionar|adicione|importar|anadir|anada|agregar)\b.*\b(students?|pupils?|class list|names|alunos?|alumnos?|lista)\b/.test(t)],
 ['listcsv',t=>/\b(class list|student list|list of (my )?students|lista d[ae] (turma|clase|alunos|alumnos))\b/.test(t)],
 ['pred',t=>/\b(predicted|prediction|predict|predicte?d grades|previst\w*|previsiones|prevision)\b/.test(t)],
 ['report',t=>/\b(reports?|relatorios?|informes?|boletin(es)?)\b/.test(t)],
 ['sheet',t=>/\b(excel|spread ?sheets?|csv|sheet|folha de calculo|hoja de calculo|download|export|descarregar|descarga\w*|exportar)\b/.test(t)],
 ['newtest',t=>/\b(add|create|new|record|set up|adicionar|criar|nov[oa]|crear|nuevo|anadir|registar|registrar)\b.*\b(assessments?|tests?|mocks?|exams?|avaliac\w*|testes?|exames?|evaluacion\w*|examen|examenes)\b/.test(t)&&!/\b(paper|homework)\b/.test(t)],
 ['mark',t=>/\b(mark|marks|marking|grade|enter|type in|results?|corrigir|corrija|notas?|corregir|corrija|calificar|resultados?|open)\b/.test(t)&&/\b(assessments?|tests?|mocks?|exams?|papers?|marks|avaliac\w*|testes?|exames?|notas?|evaluacion\w*|examen|examenes)\b/.test(t)],
 ['exit',t=>/\b(exit ticket|bilhete de saida|ticket de salida)\b/.test(t)],
 ['poll',t=>/\b(poll|vote|sondagem|votacao|encuesta|votacion)\b/.test(t)],
 ['game',t=>/\b(game|challenge|kahoot|jogo|desafio|juego|reto)\b/.test(t)],
 ['papers',t=>/\b(exam papers?|past papers?|practice papers?|paper [246]|provas?|papeles de examen)\b/.test(t)],
 ['homework',t=>new RegExp('\\b('+HW+')\\b').test(t)&&(new RegExp('\\b('+DO+')\\b').test(t)||/\b(on|about|for|due|sobre|para)\b/.test(t))],
 ['behave',t=>/\b(behaviou?r|comportamento|comportamiento)\b/.test(t)],
 ['house',t=>/\b(house points?|pontos de casa|puntos de casa)\b/.test(t)],
 ['lesson',t=>/\b(next lesson|start (the |my )?lesson|teach|proxima aula|proxima clase|leccion)\b/.test(t)],
 ['plan',t=>/\b(teaching plan|scheme of work|lesson plan|plano de ensino|plan de ensenanza|planificac\w*)\b/.test(t)],
 ['progress',t=>/\b(progress|how (is|are|did)|progresso|progreso|doing)\b/.test(t)],
 ['materials',t=>/\b(materials?|upload|slides|worksheets?|files?|materiais|materiales|ficheiros?|archivos?)\b/.test(t)],
 ['message',t=>/\b(message|email|write to|tell|mensagem|mensagens|mensaje|escrever|escribir)\b/.test(t)],
 ['cal',t=>/\b(calendar|calendario|event|evento)\b/.test(t)],
 ['bank',t=>/\b(question bank|find questions|banco de perguntas|banco de preguntas)\b/.test(t)],
];
const intent=t=>{for(const[k,f]of INT)if(f(t))return k;return null;};
const SPLIT=/\s*(?:\n|;|•|(?:^|\s)\d{1,2}[.)]\s|\.(?:\s|$)|,?\s+(?:and then|then|after that|also|depois|e depois|tambem|luego|despues|tambien)\s+|,|\s+(?:and|e|y)\s+)\s*/;
/* pieces without a job of their own ("cells and enzymes", "due Friday") stay with the piece before them */
const pieces=text=>{const src=nums(fold(text)),out=[];let i=0,sep='';const re=new RegExp(SPLIT.source,'g');const push=(p,s)=>{if(!p)return;const k=intent(p),L=out[out.length-1];if(L&&(!k||(!L.k&&!/[.\n;]/.test(s)))){L.t+=(/^\s*,?\s*$/.test(s)?', ':' and ')+p;L.k=L.k||intent(L.t);}else out.push({t:p,k});};
 let m;while((m=re.exec(src))){if(!m[0].length){re.lastIndex++;continue;}push(src.slice(i,m.index).trim(),sep);sep=m[0];i=m.index+m[0].length;}push(src.slice(i).trim(),sep);return out;};
const yearsIn=t=>{const o=[];const add=n=>{n=+n;if(n>=1&&n<=13&&!o.includes(n))o.push(n);};let m;const a=/\b(?:years?|yr|y|grade|curso|ano|anos)\s?(\d{1,2})s?((?:\s*(?:,|and|e|y|&|\+)\s*(?:year |ano |curso )?\d{1,2}\b(?! ?(?:students|alunos|alumnos|questions|perguntas|preguntas)))*)/g;while((m=a.exec(t))){add(m[1]);(m[2].match(/\d{1,2}/g)||[]).forEach(add);}const b=/\b(\d{1,2})(?:\.?[oº]\.?)?\s?(?:ano|curso|eso|anos)\b/g;while((m=b.exec(t)))add(m[1]);return o;};
const classIn=(t,C)=>{const byName=C.filter(c=>fold(c.name).length>2&&t.includes(fold(c.name)));if(byName.length)return{list:byName.sort((a,b)=>b.name.length-a.name.length).slice(0,1),said:true};
 const Y=yearsIn(t);if(!Y.length)return{list:[],said:false};const list=[];Y.forEach(y=>{let L=C.filter(c=>new RegExp('(^|\\D)'+y+'(\\D|$)').test(c.name));if(L.length>1){const s=L.filter(c=>fold(c.name).split(' ').some(w=>w.length>4&&t.includes(w)));if(s.length)L=s;}if(L[0])list.push(L[0]);});return{list,said:true,years:Y};};
const STOP=new Set('the and for with from that this homework questions question year class about sobre para their students student test mock topic topics chapter using make give uses used other some into different between'.split(' '));
const words=s=>fold(s).replace(/[^a-z0-9 ]/g,' ').split(' ').filter(w=>w.length>3&&!STOP.has(w));
const stem=w=>w.replace(/(ies|es|s)$/,'');
const topicsIn=(t,CH)=>{const out=[],tw=new Set(words(t).map(stem));let m;const re=/\b([bcp])\s?(\d{1,2})\b/g;while((m=re.exec(t))){const c=CH.find(x=>fold(x.code)===m[1]+m[2]);if(c&&!out.some(o=>o.ch===c.id))out.push({ch:c.id});}
 if(out.length)return out;
 const score=n=>{const w=words(n).map(stem);if(!w.length)return 0;const hit=w.filter(x=>tw.has(x)).length;return hit/w.length>=0.5?hit*10+hit/w.length*5+(t.includes(fold(n))?8:0):0;};
 const cand=[];CH.forEach(c=>{const s=score(c.title);if(s)cand.push({ch:c.id,s:s+1,w:words(c.title).map(stem).filter(x=>tw.has(x))});(c.sections||[]).forEach(([k,n])=>{const z=score(n.replace(/^[A-Z]\d+\.?\d*\s*/,''));if(z)cand.push({ch:c.id,sec:k,s:z,w:words(n).map(stem).filter(x=>tw.has(x))});});});
 cand.sort((a,b)=>b.s-a.s);const used=new Set();for(const c of cand){if(c.w.some(w=>used.has(w)))continue;c.w.forEach(w=>used.add(w));out.push(c.sec?{ch:c.ch,sec:c.sec}:{ch:c.ch});if(out.length>=4)break;}return out;};
const DAYS=[['sunday','domingo'],['monday','segunda','lunes'],['tuesday','terca','martes'],['wednesday','quarta','miercoles'],['thursday','quinta','jueves'],['friday','sexta','viernes'],['saturday','sabado']];
const MON=[['january','jan','janeiro','enero'],['february','feb','fevereiro','febrero'],['march','mar','marco','marzo'],['april','apr','abril'],['may','maio','mayo'],['june','jun','junho','junio'],['july','jul','julho','julio'],['august','aug','agosto'],['september','sep','sept','setembro','septiembre'],['october','oct','outubro','octubre'],['november','nov','novembro','noviembre'],['december','dec','dezembro','diciembre']];
const dueIn=(t,now)=>{const d=new Date(now),at=x=>{x.setHours(20,0,0,0);return x;},plus=n=>{const x=new Date(d);x.setDate(x.getDate()+n);return at(x);};let m;
 if(/\b(tomorrow|amanha|manana)\b/.test(t))return plus(1);if(/\b(today|tonight|hoje|hoy)\b/.test(t))return plus(0);
 if((m=t.match(/\b(?:in|em|dentro de|en) (\d{1,2}|a|one|two|three|uma|una|duas|dos) (days?|weeks?|dias?|semanas?)\b/))){const n=+m[1]||({a:1,one:1,uma:1,una:1,two:2,duas:2,dos:2,three:3})[m[1]];return plus(n*(/^(w|s)/.test(m[2])?7:1));}
 const mon='('+MON.flat().join('|')+')';let dd,mm;if((m=t.match(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of| de)? '+mon+'\\b')))){dd=+m[1];mm=m[2];}else if((m=t.match(new RegExp('\\b'+mon+' (\\d{1,2})(?:st|nd|rd|th)?\\b')))){dd=+m[2];mm=m[1];}
 if(dd){const x=new Date(d.getFullYear(),MON.findIndex(L=>L.includes(mm)),dd);at(x);if(x<d)x.setFullYear(x.getFullYear()+1);return x;}
 for(let i=0;i<7;i++)if(DAYS[i].some(w=>new RegExp('\\b'+w+'\\b').test(t))){let n=(i-d.getDay()+7)%7||7;return plus(n);}
 if(/\b(next week|proxima semana|semana que vem|semana que viene)\b/.test(t))return plus(7);return null;};
const countIn=t=>{const m=t.match(/\b(\d{1,2}) (?:\w+ )?(?:questions?|perguntas?|preguntas?|exercises|exercicios)\b/);return m?Math.max(3,Math.min(40,+m[1])):null;};
const testIn=t=>{const m=t.match(/\b(?:assessment|test|paper|avaliacao|teste|exame|examen|evaluacion|mock)\s?(\d{1,2})\b/);return{n:m?+m[1]:null,mock:/\bmocks?\b/.test(t),w:words(t)};};
const parse=(text,ctx)=>{const C=ctx.classes||[],CH=ctx.chapters||[],now=ctx.now||new Date(),out=[];
 pieces(text).forEach(p=>{const t=p.t,c=classIn(t,C),k=p.k;const base={k,text:t,said:c.said,years:c.years||[]};
  if(!k){const s=(ctx.students||[]).filter(s=>fold(s.full_name).split(' ').some(w=>w.length>2&&new RegExp('\\b'+w.replace(/[^a-z0-9]/g,'.')+'\\b').test(t)));if(s.length===1)out.push({...base,k:'student',student:s[0].id,cid:s[0].class_id,list:[]});else out.push({...base,k:null,list:[]});return;}
  const extra={};if(k==='homework'){extra.topics=topicsIn(t,CH);extra.due=dueIn(t,now);extra.n=countIn(t);}
  if(k==='gaps'||k==='mark'){extra.test=testIn(t);extra.due=k==='gaps'?dueIn(t,now):null;}
  if(k==='newclass'){const m=t.match(/\b(?:called|named|chamada|llamada|name|nome|nombre)\s+(.{2,50})$/);extra.names=m?[m[1].replace(/^["“]|["”]$/g,'')]:(c.years||yearsIn(t)).map(y=>'year '+y+((t.match(/\b(biology|chemistry|physics|science|biologia|quimica|fisica|ciencias?)\b/)||[]).slice(1).map(x=>' '+x)[0]||''));extra.names=extra.names.map(n=>n.replace(/(^|\s)\S/g,x=>x.toUpperCase()));out.push({...base,...extra,list:[]});return;}
  if(k==='report'){const s=(ctx.students||[]).filter(s=>fold(s.full_name).split(' ').some(w=>w.length>2&&new RegExp('\\b'+w.replace(/[^a-z0-9]/g,'.')+'\\b').test(t)));if(s.length===1){out.push({...base,k:'student',student:s[0].id,cid:s[0].class_id,list:[]});return;}}
  const L=c.list.length?c.list:[null];L.forEach(x=>out.push({...base,...extra,cid:x?x.id:null,list:c.list}));});
 /* "make a report and a spreadsheet for Year 10": the class is said once */
 for(let i=0;i<out.length;i++)if(!out[i].said&&!out[i].cid&&out[i].k&&!NOCLASS.includes(out[i].k)){let j=i-1;while(j>=0&&!out[j].cid)j--;let q=i+1;while(q<out.length&&!out[q].cid)q++;const s=q<out.length&&(j<0||q-i<=0)?out[q]:j>=0?out[j]:null;if(s){out[i].cid=s.cid;out[i].said=true;}}
 return out;};
const setupParse=t=>{t=nums(fold(t));const c=t.match(/\b(\d{1,3}) (?:students|pupils|kids|children|alunos|alumnos)\b/);return{years:yearsIn(t).length?yearsIn(t):(t.match(/\b\d{1,2}\b/g)||[]).map(Number).filter(n=>n>=5&&n<=13),count:c?+c[1]:null};};

/* ================= screen ================= */
let X=null,box=null,T=[],rec=null,C=[],ST=[],AS={},last='';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LG=()=>({pt:'pt-PT',es:'es-ES'})[root.I18N&&I18N.lang]||'en-GB';
const SR=()=>root.SpeechRecognition||root.webkitSpeechRecognition;
const micSvg='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z" fill="currentColor"/></svg>';
const stopMic=()=>{if(rec){const r=rec;rec=null;try{r.stop();}catch(e){}}document.querySelectorAll('.qkmic[aria-pressed=true]').forEach(b=>{b.setAttribute('aria-pressed','false');});};
/* the microphone writes into the box; the teacher reads it and sends it */
const mic=(btn,inp,msg)=>{const S=SR();if(!S){btn.remove();return;}btn.onclick=()=>{if(rec){stopMic();return;}let base=inp.value?inp.value.trim()+' ':'',fin='';const r=rec=new S();r.lang=LG();r.continuous=true;r.interimResults=true;
  r.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t+' ';else it+=t;}inp.value=(base+fin+it).slice(0,600);inp.dispatchEvent(new Event('input'));};
  r.onerror=e=>{if(msg)msg.textContent=e.error==='not-allowed'?'The microphone is blocked. Allow it in the browser, or type.':'I could not hear that. Try again, or type.';stopMic();};r.onend=()=>{if(rec===r)stopMic();};
  try{r.start();btn.setAttribute('aria-pressed','true');if(msg)msg.textContent='Listening… tap the microphone to stop.';}catch(e){stopMic();}};};

const J={homework:['📝','Set homework'],gaps:['🎯','Fix these gaps'],newclass:['➕','Create a class'],students:['👥','Add students'],listcsv:['⬇','Download the class list'],pred:['📈','Predicted grades'],report:['📄','Draft reports'],student:['👤','Open the student'],sheet:['📊','Spreadsheet of all marks'],newtest:['📋','Add an assessment'],mark:['✏️','Enter marks'],exit:['🎟️','Exit ticket'],poll:['📊','Live poll'],game:['🎮','Live game'],papers:['📄','Exam papers'],behave:['⚠️','Behaviour'],house:['⭐','House points'],lesson:['▶','Next lesson'],plan:['🗓️','Teaching plan'],progress:['📈','Class progress'],materials:['📁','Materials'],message:['💬','Messages'],cal:['📅','Calendar'],bank:['🔎','Question bank'],help:['🙋','Who needs help'],hwstatus:['📝','Homework and who handed it in']};
const NOTE={gaps:'Opens the test with every student\'s weakest topics ready. You press Set the homework.',mark:'Opens the marks grid. You type or paste the marks; Ionaura works out grades and weak topics.',report:'Writes a draft for every student. Nothing is saved until you check it.',sheet:'Downloads a file that opens in Excel or Google Sheets.',message:'Opens your messages. You write and send it yourself.'};
const NOCLASS=['newclass','student','game','papers','message','cal','bank'],DIRECT=['homework','newclass'];
const loc=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
const week=()=>{const d=new Date(Date.now()+7*864e5);d.setHours(20,0,0,0);return d;};
const chName=o=>{const c=X.CHM[o.ch];if(!c)return'';const s=o.sec&&c.sections.find(x=>x[0]===o.sec);return s?(/^[A-Z]\d/.test(s[1])?s[1]:c.code+' '+s[1]):c.code+' '+c.title;};
const pickTest=(t,L)=>{if(!L||!L.length)return null;const q=t.test||{w:[]};const byT=L.map(a=>({a,s:words(a.title).filter(w=>q.w.includes(w)).length*2+(q.mock&&(a.kind==='mock'||/mock/i.test(a.title))?3:0)+(q.n&&new RegExp('(^|\\D)'+q.n+'(\\D|$)').test(a.title)?4:0)})).sort((x,y)=>y.s-x.s);if(byT[0].s)return byT[0].a.id;if(q.n){const o=[...L].sort((x,y)=>String(x.held_on||x.created_at||'').localeCompare(String(y.held_on||y.created_at||'')));if(o[q.n-1])return o[q.n-1].id;}return L[0].id;};
const loadTests=async cid=>{if(!cid||AS[cid])return AS[cid];try{AS[cid]=await X.B.assessments(cid);}catch(e){AS[cid]=[];}return AS[cid];};
const card=(t,i)=>{if(!t.k)return`<div class="qkc unk" data-i="${i}"><b>🤔 I did not understand this part</b><p class="noi18n">“${esc(t.text)}”</p><p class="note">Try a shorter sentence, such as: homework on enzymes for Year 10 due Friday.</p><div class="acts"><button type="button" class="btn g sm" data-find="${i}">Search the site for it</button></div></div>`;
 const[ic,nm]=J[t.k],need=!NOCLASS.includes(t.k);let f='';
 if(need)f+=`<label>Class<select data-f="cid" class="noi18n">${t.cid?'':'<option value="">…</option>'}${C.map(c=>`<option value="${esc(c.id)}" ${c.id===t.cid?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`;
 if(t.k==='homework'){f+=`<label>Topic<select data-f="ch" class="noi18n">${t.topics.length?`<option value="said" selected>${esc(t.topics.map(chName).join(' + '))}</option>`:'<option value="">…</option>'}${X.CHS.map(c=>`<option value="${esc(c.id)}">${esc(c.code)} ${esc(c.title)}</option>`).join('')}</select></label><label>Due<input type="datetime-local" data-f="due" value="${loc(t.due||week())}"></label><label>Questions<input type="number" min="3" max="40" data-f="n" value="${t.n||10}"></label>`;}
 if(t.k==='newclass')f+=`<label>Class name<input data-f="name" maxlength="60" value="${esc(t.names&&t.names[0]||'')}" placeholder="Year 10 Science"></label>`;
 if((t.k==='mark'||t.k==='gaps')&&t.cid){const L=AS[t.cid]||[];f+=L.length?`<label>Test<select data-f="aid" class="noi18n">${L.map(a=>`<option value="${esc(a.id)}" ${a.id===t.aid?'selected':''}>${esc(a.title)}</option>`).join('')}</select></label>`:'<p class="note">This class has no tests yet. I will open the form to add one.</p>';}
 if(t.k==='student'){const s=ST.find(x=>x.id===t.student);f+=`<p class="noi18n"><b>${esc(s?s.full_name:'')}</b></p>`;}
 const miss=t.said&&!t.cid&&need&&t.years.length?`<p class="note">You have no class for this year yet. Choose another class.</p>`:'';
 const note=t.k==='homework'?(t.topics.some(o=>o.sec)?'Everyone gets the same questions from this topic.':'Each student gets their own questions from these chapters, starting with what they got wrong.'):NOTE[t.k]||'';
 return`<div class="qkc ${t.done?'done':''}" data-i="${i}"><b>${ic} <span>${nm}</span></b>${t.done?`<p class="okmsg">✓ <span>Done</span></p>`:`<div class="qkf">${f}</div>${miss}${note?`<p class="note">${note}</p>`:''}<p class="qke" role="alert"></p><div class="acts"><button type="button" class="btn p sm" data-go="${i}">${t.k==='homework'?'Set this homework':t.k==='newclass'?'Create this class':t.k==='sheet'||t.k==='listcsv'?'Download':'Open'}</button><button type="button" class="btn g sm" data-x="${i}">Remove</button></div>`}</div>`;};
const EX=['Homework on enzymes for Year 10 due Friday','Who needs help in Year 11?','Fix the gaps from the mock','Draft reports for Year 10','A spreadsheet of all marks'];
const draw=()=>{const r=$('qkr');if(!r)return;const left=T.filter(t=>t.k&&!t.done).length;r.innerHTML=T.length?`<h3>${left?'Check this before I do it':'All done'}</h3>${T.map(card).join('')}`:`<p class="note">You can say several things at once. For example:</p><div class="qkx">${EX.map(e=>`<button type="button" class="btn g sm" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div>`;
 r.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{$('qki').value=b.textContent;$('qki').focus();send();});
 r.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{T.splice(+b.dataset.x,1);draw();});
 r.querySelectorAll('[data-find]').forEach(b=>b.onclick=()=>{const w=T[+b.dataset.find].text;close();X.search(w);});
 r.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go,b));
 r.querySelectorAll('[data-f]').forEach(e=>e.onchange=async()=>{const t=T[+e.closest('[data-i]').dataset.i],k=e.dataset.f;if(k==='due')t.due=e.value?new Date(e.value):null;else if(k==='n')t.n=+e.value||10;else if(k==='name')t.names=[e.value];else if(k==='ch'){if(e.value!=='said')t.topics=e.value?[{ch:e.value}]:[];draw();}else if(k==='cid'){t.cid=e.value||null;if(t.k==='mark'||t.k==='gaps'){await loadTests(t.cid);t.aid=pickTest(t,AS[t.cid]);}draw();}else t[k]=e.value;});
 pill();};
const send=async()=>{stopMic();const v=$('qki').value.trim();if(!v)return;last=v;$('qkm').textContent='';T=parse(v,{classes:C,chapters:X.CHS,students:ST,now:new Date()});
 for(const t of T){if(t.k&&!NOCLASS.includes(t.k)&&!t.cid&&!t.said)t.cid=(C.find(c=>c.id===X.cid())||C[0]||{}).id||null;if(t.k==='mark'||t.k==='gaps'){await loadTests(t.cid);t.aid=pickTest(t,AS[t.cid]);}
  if(t.k==='newclass'&&t.names.length>1){const more=t.names.slice(1).map(n=>({...t,names:[n]}));t.names=t.names.slice(0,1);T.splice(T.indexOf(t)+1,0,...more);}}
 draw();$('qkr').scrollIntoView({block:'nearest'});};
const go=async(i,btn)=>{const t=T[i],er=btn.closest('.qkc').querySelector('.qke'),bad=m=>{er.textContent=m;btn.disabled=false;};btn.disabled=true;er.textContent='';
 if(!NOCLASS.includes(t.k)&&!t.cid)return bad('Choose a class first.');
 try{if(t.k==='homework'){if(!t.topics.length)return bad('Choose a topic first.');const due=t.due||week();if(isNaN(due)||due<new Date())return bad('Choose a due date in the future.');await X.setHomework({cid:t.cid,topics:t.topics,due,n:Math.max(3,Math.min(40,t.n||10)),title:t.topics.map(chName).join(', ').slice(0,100)});t.done=1;draw();X.toast('Homework set');X.refresh();return;}
  if(t.k==='newclass'){const n=(t.names&&t.names[0]||'').trim();if(n.length<2)return bad('Type a class name first.');if(X.me().trial)return bad('You are trying Ionaura. Ask for full access to create your own classes.');const c=await X.B.createClass(n,X.me().subject||null);C=await X.B.classes();t.done=1;draw();X.toast('Class created');X.show(c.id);return;}
  t.done=1;close();await X.open(t);pill();
 }catch(e){t.done=0;if(btn.isConnected)bad(e.message||'That did not work. Try again.');else X.toast(e.message||'That did not work. Try again.');}};
const close=()=>{stopMic();if(box){box.remove();box=null;}const b=$('qkb');if(b){b.setAttribute('aria-expanded','false');}};
const open=async()=>{if(box)return close();const hd=SR()?`<button type="button" class="qkmic" id="qkv" aria-pressed="false" aria-label="Speak">${micSvg}</button>`:'';
 if(T.length&&!T.some(t=>!t.done))T=[];
 box=document.createElement('div');box.className='qkp';box.setAttribute('role','dialog');box.setAttribute('aria-label','Quick task');box.innerHTML=`<div class="qkh"><b>⚡ <span>Quick task</span></b><button type="button" class="nb" id="qkc" aria-label="Close">✕</button></div><p class="qkq">What do you want to do?</p><form id="qkform"><textarea id="qki" rows="2" maxlength="600" placeholder="Homework on enzymes for Year 10 due Friday, and draft reports for Year 11" aria-label="What do you want to do?"></textarea><div class="acts">${hd}<button class="btn p" id="qks">Show me</button></div></form><p class="note" id="qkm" role="status"></p>${hd?'<p class="note qkpv">Your browser may send your voice to its own speech service to turn it into text. Do not say student names: type them.</p>':''}<div id="qkr"></div>`;document.body.appendChild(box);
 const b=$('qkb');if(b)b.setAttribute('aria-expanded','true');$('qkc').onclick=()=>{close();b&&b.focus();};$('qkform').onsubmit=e=>{e.preventDefault();send();};$('qki').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}};box.onkeydown=e=>{if(e.key==='Escape'){close();b&&b.focus();}};if(hd)mic($('qkv'),$('qki'),$('qkm'));
 if(T.length)$('qki').value=last;AS={};$('qks').disabled=true;draw();$('qki').focus();
 try{C=(await X.B.classes()).filter(c=>!c.archived);const L=await Promise.all(C.map(c=>X.B.students(c.id).catch(()=>[])));ST=L.flatMap((s,i)=>s.map(x=>({...x,class_id:C[i].id})));for(const t of T)if(t.k==='mark'||t.k==='gaps')await loadTests(t.cid);}catch(e){if($('qkm'))$('qkm').textContent='You seem to be offline. Try again when you are connected.';}
 if($('qks')){$('qks').disabled=false;if(T.length)draw();}};
const HIDE=/^#(play|live|poll|slides|lesson|sit|welcome|film-|vid-|m3d-)/;
const pill=()=>{const b=$('qkb');if(!b)return;const n=T.filter(t=>t.k&&!t.done).length;b.querySelector('i').textContent=n||'';b.querySelector('i').hidden=!n||n===T.length&&!T.some(t=>t.done);};
const mount=x=>{X=x;const on=x.me()&&x.me().role==='teacher'&&!HIDE.test(location.hash);let b=$('qkb');if(!on){close();if(b)b.remove();if(!x.me()){T=[];last='';ST=[];C=[];AS={};}return;}if(b)return;b=document.createElement('button');b.id='qkb';b.type='button';b.className='qkb noprint';b.setAttribute('aria-expanded','false');b.innerHTML=`⚡ <span>Quick task</span> <i hidden></i>`;b.onclick=open;document.body.appendChild(b);pill();};

/* ================= welcome chat ================= */
const FIRST=[['test','📊','Turn my mock marks into grades and weak topics'],['homework','📝','Set homework'],['lesson','▶','Teach a lesson'],['game','🎮','Play a live class game'],['look','👀','Just look around']];
const welcome=(app,x)=>{X=x;const me=x.me(),A={name:me.full_name||'',subject:me.subject||me.meta_subject||'',school:me.meta_school||'',classes:[],first:'look'};
 app.innerHTML=`<section class="band wch"><div class="wrap"><div class="wct"><b>👋 <span>Welcome to Ionaura</span></b><button type="button" class="btn g sm" id="wsk">Skip</button></div><div class="wcl" id="wcl" role="log" aria-live="polite"></div><div class="wca" id="wca"></div></div></section>`;
 const log=$('wcl'),act=$('wca');let alive=true;const ok=()=>alive&&log.isConnected;
 const say=h=>{log.insertAdjacentHTML('beforeend',`<div class="wcm bot">${h}</div>`);},mine=t=>log.insertAdjacentHTML('beforeend',`<div class="wcm me noi18n">${esc(t)}</div>`);
 const down=()=>act.scrollIntoView({block:'end',behavior:'smooth'});
 const finish=async s=>{alive=false;stopMic();try{await X.B.saveSetup(s);me.meta_setup=s;}catch(e){me.meta_setup=s;}};
 $('wsk').onclick=async()=>{await finish({done:1});location.hash='#home';};
 /* one question: buttons to tap, or a box to type or speak in */
 const ask=(q,{chips=[],type,ph='',val='',multi,extra=''})=>new Promise(res=>{say(q);const sel=new Set();act.innerHTML=`${chips.length?`<div class="wcc">${chips.map((c,i)=>`<button type="button" class="btn g" data-c="${i}" ${multi?'aria-pressed="false"':''}>${c.h||esc(c.t)}</button>`).join('')}${multi?'<button type="button" class="btn p" id="wcd">Continue</button>':''}</div>`:''}${extra}${type?`<form class="wcf" id="wcf"><input id="wci" maxlength="120" value="${esc(val)}" placeholder="${esc(ph)}" aria-label="Your answer" autocomplete="off">${SR()?`<button type="button" class="qkmic" id="wcv" aria-pressed="false" aria-label="Speak">${micSvg}</button>`:''}<button class="btn p">Send</button></form>`:''}<p class="note" id="wcn" role="status"></p>`;
  const done=(v,t)=>{if(!ok())return;stopMic();act.innerHTML='';mine(t);res(v);};
  act.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=chips[+b.dataset.c];if(!multi)return done(c.v,b.textContent);const on=!sel.has(c);on?sel.add(c):sel.delete(c);b.setAttribute('aria-pressed',on);});
  if(multi)$('wcd').onclick=()=>{if(!sel.size){$('wcn').textContent='Choose at least one.';return;}const L=chips.filter(c=>sel.has(c));done(L.map(c=>c.v),L.map(c=>c.t).join(', '));};
  if(type){$('wcf').onsubmit=e=>{e.preventDefault();const v=$('wci').value.trim();if(!v)return;const r=type(v);if(r==null){$('wcn').textContent='I did not understand. Try again, or tap a button.';return;}done(r,v);};if($('wcv'))mic($('wcv'),$('wci'),$('wcn'));if(!chips.length)$('wci').focus();}
  down();});
 const run=async()=>{
  say('I will ask you a few short questions and then set everything up. It takes about one minute.');
  A.name=await ask('What is your name?',{chips:A.name?[{v:A.name,t:A.name,h:`<span class="noi18n">${esc(A.name)}</span>`}]:[],type:v=>v.length>1?v.replace(/^(my name is|i am|i'm|chamo-me|o meu nome e|me llamo|mi nombre es|soy|sou)\s+/i,'').slice(0,80):null,ph:'Type your name'});
  const SB=['Biology','Chemistry','Physics','Science'];A.subject=await ask('What subject do you teach?',{chips:[...(A.subject&&!SB.includes(A.subject)?[{v:A.subject,t:A.subject,h:`<span class="noi18n">${esc(A.subject)}</span>`}]:[]),{v:'Biology',t:'Biology'},{v:'Chemistry',t:'Chemistry'},{v:'Physics',t:'Physics'},{v:'Science',t:'All three sciences'}],type:v=>{const f=fold(v),h=[['Biology',/biolog/],['Chemistry',/chemist|quimic/],['Physics',/physic|fisic/]].filter(([,r])=>r.test(f));if(h.length>1||/scien|cienc/.test(f))return'Science';if(h.length)return h[0][0];return v.length>2?v.slice(0,60):null;},ph:'Or type another subject'});
  A.school=await ask('Which school do you work at?',{chips:A.school?[{v:A.school,t:A.school,h:`<span class="noi18n">${esc(A.school)}</span>`}]:[{v:'',t:'Skip this question'}],type:v=>v.slice(0,120),ph:'Type the name of your school'});
  const Y=await ask('Which year groups do you teach?',{multi:true,chips:[7,8,9,10,11,12,13].map(y=>({v:y,t:'Year '+y})),type:v=>{const r=setupParse(v);return r.years.length?r.years:null;},ph:'Or type: Year 10 and Year 11'});
  A.classes=await sizes(Y);
  A.first=await ask('What would you like to do first?',{chips:FIRST.map(([v,i,t])=>({v,t,h:`${i} <span>${t}</span>`}))});
  await end();};
 const sizes=Y=>new Promise(res=>{say('Here are your classes. Change the names if you like, and tell me how many students are in each one.');const row=(n,k)=>`<div class="wcr"><label>Class name<input data-n maxlength="60" value="${esc(n)}"></label><label>Students<input data-k type="number" min="0" max="60" inputmode="numeric" value="${k||''}"></label><button type="button" class="nb" data-d aria-label="Remove">✕</button></div>`;
  act.innerHTML=`<form id="wcs"><div id="wcrs">${Y.map(y=>row('Year '+y+' '+A.subject)).join('')}</div><div class="acts"><button type="button" class="btn g sm" id="wcp">➕ Add another class</button><button class="btn p">Continue</button></div><p class="note" id="wcn" role="status"></p></form>`;
  act.onclick=e=>{const d=e.target.closest('[data-d]');if(d)d.closest('.wcr').remove();};$('wcp').onclick=()=>{$('wcrs').insertAdjacentHTML('beforeend',row('',''));};
  $('wcs').onsubmit=e=>{e.preventDefault();const L=[...act.querySelectorAll('.wcr')].map(r=>({name:r.querySelector('[data-n]').value.trim(),n:Math.max(0,Math.min(60,+r.querySelector('[data-k]').value||0))})).filter(c=>c.name);if(!L.length){$('wcn').textContent='Keep at least one class.';return;}act.onclick=null;act.innerHTML='';mine(L.map(c=>c.name+(c.n?' ('+c.n+')':'')).join(', '));res(L.slice(0,12));};down();});
 const end=async()=>{const sum=`<div class="wcsum noi18n">${[['👤',A.name],['📚',A.subject],['🏫',A.school],...A.classes.map(c=>['👥',c.name+(c.n?' · '+c.n:'')])].filter(r=>r[1]).map(r=>`<p>${r[0]} ${esc(r[1])}</p>`).join('')}</div>`;
  say(me.trial?`<b>Everything is ready.</b>${sum}<p>Your classes are saved. They open after a person checks that you work at a school. Until then you can try everything with a practice class of made-up students.</p>`:`<b>Is this right?</b>${sum}`);
  act.innerHTML=`<div class="acts"><button type="button" class="btn p" id="wgo">${me.trial?'Start':'Yes, create my classes'}</button><button type="button" class="btn g" id="wag">Start again</button></div><p class="note" id="wcn" role="alert"></p>`;down();
  $('wag').onclick=()=>{alive=false;welcome(app,x);};
  $('wgo').onclick=async()=>{const b=$('wgo');b.disabled=true;const setup={done:1,school:A.school,classes:A.classes,made:me.trial?0:1,sizes:{}};let cid=null;
   try{if(A.name&&A.name!==me.full_name){await X.B.setName(A.name);me.full_name=A.name;}if(A.subject&&A.subject!==me.subject)try{await X.B.setSubject(A.subject);me.subject=A.subject;}catch(e){}
    if(!me.trial){const r=await makeClasses(A.classes,me);setup.sizes=r.sizes;cid=r.first;}
   }catch(e){b.disabled=false;$('wcn').textContent=e.message||'That did not work. Try again.';return;}
   await finish(setup);X.first(A.first,cid);};};
 run();};
/* never makes a class twice: a class with the same name is kept */
const makeClasses=async(L,me)=>{const have=(await X.B.classes()).filter(c=>!c.sample&&!c.archived),sizes={};let first=null;for(const c of L){const o=have.find(h=>fold(h.name)===fold(c.name))||await X.B.createClass(c.name,me.subject||null);if(!have.includes(o))have.push(o);if(c.n)sizes[o.id]=c.n;first=first||o.id;}return{sizes,first};};
/* after approval: the classes from the welcome chat are one tap away */
const later=async(x)=>{X=x;const me=x.me(),s=me.meta_setup;const r=await makeClasses(s.classes,me);const n={...s,made:1,sizes:{...(s.sizes||{}),...r.sizes}};await X.B.saveSetup(n);me.meta_setup=n;return r.first;};
root.IonQuick={parse,pieces,intent,setupParse,mount,open,close,welcome,later};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.IonQuick;
