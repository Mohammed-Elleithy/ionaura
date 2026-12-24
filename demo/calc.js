/* Ionaura calculator: one scientific calculator for the whole site (practice, homework, exams, labs, equation practice).
   No eval: the sum is read and worked out here. Angles are in degrees. Works like a school calculator:
   2π means 2 × π and is worked out before ÷, and −3² = −9. */
window.IonCalc=(()=>{
const D=document,$=i=>D.getElementById(i);
/* ---------- maths ---------- */
class Bad extends Error{}
const FN={'sin⁻¹':x=>{if(Math.abs(x)>1)throw new Bad('m');return Math.asin(x)*180/Math.PI;},'cos⁻¹':x=>{if(Math.abs(x)>1)throw new Bad('m');return Math.acos(x)*180/Math.PI;},'tan⁻¹':x=>Math.atan(x)*180/Math.PI,
 sin:x=>Math.sin(x*Math.PI/180),cos:x=>Math.cos(x*Math.PI/180),tan:x=>{if(Math.abs(Math.cos(x*Math.PI/180))<1e-12)throw new Bad('m');return Math.tan(x*Math.PI/180);}};
const lex=s=>{const t=[];s=s.replace(/\s/g,'').replace(/,/g,'.').replace(/\*/g,'×').replace(/\//g,'÷').replace(/[-–]/g,'−');
 while(s){let m;if(m=s.match(/^(\d+\.?\d*|\.\d+)(?:×10\^(−?\d+)(?![\d.(]))?/)){t.push({n:parseFloat(m[1])*(m[2]!==undefined?1:1),e:m[2]!==undefined?+m[2].replace('−','-'):0,r:m[1]});s=s.slice(m[0].length);if(/^\./.test(s))throw new Bad('s');continue;}
  if(m=s.match(/^(sin⁻¹|cos⁻¹|tan⁻¹|sin|cos|tan|Ans|[+−×÷^()√²%π])/)){t.push(m[1]);s=s.slice(m[0].length);continue;}
  throw new Bad('s');}
 return t;};
const work=(src,ans=0)=>{const t=lex(src);let i=0;const pk=()=>t[i],starts=k=>k!==undefined&&(typeof k==='object'||k==='('||k==='√'||k==='π'||k==='Ans'||k in FN);
 const sum=()=>{let v=prod();while(pk()==='+'||pk()==='−'){const o=t[i++],w=prod();v=o==='+'?v+w:v-w;}return v;};
 const prod=()=>{let v=imp();while(pk()==='×'||pk()==='÷'){const o=t[i++],w=imp();if(o==='÷'&&w===0)throw new Bad('0');v=o==='×'?v*w:v/w;}return v;};
 const imp=()=>{let v=neg();while(starts(pk()))v*=pow();return v;};
 const neg=()=>{if(pk()==='−'){i++;return -neg();}if(pk()==='+'){i++;return neg();}return pow();};
 const pow=()=>{let v=post();if(pk()==='^'){i++;v=Math.pow(v,pk()==='−'||pk()==='+'?neg():pow());}return v;};
 const post=()=>{let v=atom();while(pk()==='²'||pk()==='%'){v=t[i++]==='²'?v*v:v/100;}return v;};
 const atom=()=>{const k=t[i++];if(k===undefined)throw new Bad('s');
  if(typeof k==='object')return k.e?parseFloat(k.r+'e'+k.e):k.n;
  if(k==='π')return Math.PI;if(k==='Ans')return ans;
  if(k==='('){const v=sum();if(pk()===')')i++;else if(pk()!==undefined)throw new Bad('s');return v;}
  if(k==='√'){const v=pk()==='√'||pk()==='('||typeof pk()==='object'||pk()==='π'||pk()==='Ans'?atom():NaN;if(isNaN(v))throw new Bad('s');if(v<0)throw new Bad('m');return Math.sqrt(v);}
  if(k in FN){if(pk()!=='(')throw new Bad('s');return FN[k](atom());}
  throw new Bad('s');};
 if(!t.length)return null;const v=sum();if(i<t.length)throw new Bad('s');if(!isFinite(v))throw new Bad('m');return Math.abs(v)<1e-13&&/sin|cos|tan/.test(src)?0:v;};
const show=v=>{if(v===0)return'0';const a=Math.abs(v),p=x=>String(x).replace('-','−');
 if(a>=1e10||a<1e-4){const[m,e]=v.toExponential(9).split('e');return p(+m)+'×10^'+p(+e);}
 return p(+v.toPrecision(10));};
const MSG={s:'Check what you typed.',m:'This has no answer. Check the numbers.','0':'You cannot divide by 0.'};
/* ---------- the calculator ---------- */
let s='',ans=0,done=false,pos=null,more=null;
const sup=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\^(−?[\d.]+)/g,'<sup>$1</sup>');
const K=[['sin','sin('],['cos','cos('],['tan','tan('],['π','π'],['xʸ','^','to the power of'],['sin⁻¹','sin⁻¹('],['cos⁻¹','cos⁻¹('],['tan⁻¹','tan⁻¹('],['√','√','square root'],['x²','²','squared'],
 ['(','(','open bracket'],[')',')','close bracket'],['%','%','per cent'],['⌫','⌫','delete'],['AC','C','clear'],['7','7'],['8','8'],['9','9'],['×','×','times'],['÷','÷','divided by'],['4','4'],['5','5'],['6','6'],['+','+','plus'],['−','−','minus'],['1','1'],['2','2'],['3','3'],['×10ˣ','×10^','times ten to the power of'],['Ans','Ans','last answer'],['0','0'],['.','.','point'],['=','=','equals']];
const paint=(err)=>{const x=$('cx');if(!x)return;$('cexp').innerHTML=done?sup(done)+' =':'';x.innerHTML=sup(s)||'0';x.scrollLeft=9e9;const m=$('cmsg');m.textContent=err?MSG[err]:'';m.hidden=!err;if(err&&window.I18N&&I18N.apply)try{I18N.apply(m);}catch(e){}};
const TOK=/(sin⁻¹\(|cos⁻¹\(|tan⁻¹\(|sin\(|cos\(|tan\(|Ans|×10\^|.)$/u;
const press=k=>{let err='';
 if(k==='C'){s='';done=false;}
 else if(k==='⌫'){if(done){done=false;}s=s.replace(TOK,'');}
 else if(k==='='){if(!s||done)return;try{const v=work(s,ans);ans=v;done=s;s=show(v);}catch(e){err=e instanceof Bad?e.message:'s';}}
 else{if(done){done=false;if(/^[+−×÷^²%]/.test(k))s='Ans';else s='';}
  if(s.length>70)return;s+=k;}
 paint(err);};
const phone=()=>innerWidth<620;
const close=()=>{const c=$('calcp');if(c){c.remove();D.body.classList.remove('calcon');const b=close.from;if(b&&b.isConnected)b.focus({preventScroll:true});}};
const open=from=>{if($('calcp'))return close();close.from=from||D.activeElement;if(more===null)more=!phone();
 const d=D.createElement('div');d.id='calcp';d.className='calcp'+(more?' more':'');d.setAttribute('role','dialog');d.setAttribute('aria-label','Calculator');d.tabIndex=-1;
 d.innerHTML=`<div class="ch"><b>Calculator</b><button type="button" id="cmore" aria-expanded="${more}">${more?'Fewer keys':'More keys'}</button><button type="button" class="calcx" aria-label="Close">✕</button></div><div class="cs noi18n"><div id="cexp"></div><output id="cx" aria-live="polite">0</output></div><p id="cmsg" role="status" hidden></p><div class="cg noi18n">${K.map((k,i)=>`<button type="button" data-c="${k[1]}"${k[2]?` aria-label="${k[2]}"`:''} class="${i<10?'sci':/^[\d.]$/.test(k[0])?'n':k[0]==='='?'eq':k[1]==='C'||k[1]==='⌫'?'del':'op'}">${k[0]}</button>`).join('')}</div>`;
 D.body.appendChild(d);D.body.classList.add('calcon');paint();
 d.querySelector('.calcx').onclick=close;$('cmore').onclick=()=>{more=!more;d.classList.toggle('more',more);const b=$('cmore');b.textContent=more?'Fewer keys':'More keys';b.setAttribute('aria-expanded',more);fit();};
 d.querySelector('.cg').onclick=e=>{const b=e.target.closest('[data-c]');if(b)press(b.dataset.c);};
 d.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='Escape'){e.stopPropagation();return close();}
  if(k==='Enter'&&e.target.closest('button'))return;
  const m={'*':'×','/':'÷','-':'−','Enter':'=','Backspace':'⌫','Delete':'C',',':'.'}[k]||(/^[\d.+()^%=]$/.test(k)?k:'');if(m){e.preventDefault();e.stopPropagation();press(m);}});
 /* drag by the title bar (not on phones, where it sits at the bottom) */
 const h=d.querySelector('.ch');h.onpointerdown=e=>{if(phone()||e.target.closest('button'))return;const r=d.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;h.setPointerCapture(e.pointerId);h.onpointermove=v=>{pos=[v.clientX-dx,v.clientY-dy];fit();};h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null;};};
 fit();
 if(from&&phone()){const r=(from.closest('.qcard')?.querySelector('.num')||from).getBoundingClientRect(),top=d.getBoundingClientRect().top;if(r.bottom>top-12)scrollBy({top:r.bottom-top+24,behavior:'auto'});}
 if(!phone()&&!pos&&from){const r=from.getBoundingClientRect(),w=d.offsetWidth,l=from.closest('.xtools')?14:r.left-w-16;if(l>=8){d.style.right='auto';d.style.left=l+'px';}}
 d.focus({preventScroll:true});};
const fit=()=>{const d=$('calcp');if(!d)return;if(phone()){d.style.left=d.style.top='';return;}if(!pos)return;const w=d.offsetWidth,h=d.offsetHeight;d.style.right='auto';d.style.bottom='auto';d.style.left=Math.max(4,Math.min(innerWidth-w-4,pos[0]))+'px';d.style.top=Math.max(4,Math.min(innerHeight-h-4,pos[1]))+'px';};
D.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href="#calc"]');if(a){e.preventDefault();open(a);}});addEventListener('resize',fit);addEventListener('hashchange',close);
/* ---------- the button: next to every box or question that needs a sum ---------- */
const BOX='#bi,#vea,#vda,#resok';
const mk=()=>{const b=D.createElement('button');b.type='button';b.className='btn g sm calcb';b.innerHTML='<span aria-hidden="true">🧮</span> <span>Calculator</span>';b.onclick=e=>{e.preventDefault();open(b);};return b;};
const put=()=>{D.querySelectorAll('.eqbox .eqq').forEach(q=>{if(!q.querySelector('.calcb')){const t=q.querySelector('.eqt');if(t)t.after(mk());}});
 D.querySelectorAll('.qcard[data-calc]').forEach(q=>{if(q.querySelector('.calcb'))return;const n=q.querySelector('.num,.dt'),a=q.querySelector('.num');if(a)a.after(mk());else{const k=q.querySelector('.acts');if(k)k.before(mk());}});
 D.querySelectorAll(BOX).forEach(i=>{const at=i.closest('form')||(i.id==='resok'?i:i.closest('label')||i);if(at.dataset.cb)return;at.dataset.cb=1;const b=mk();if(i.id==='resok')at.before(b,' ');else at.after(b);});};
let q=0;const soon=()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put();});};
const start=()=>{const a=$('app');if(!a)return;new MutationObserver(soon).observe(a,{childList:true,subtree:true});put();};
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
return{open,close,work,show,needs:q=>/^(num|drill)$/.test(q.ty)||/Calculate|Determine|Estimate/.test(q.cw||'')||q.ty==='table'};})();
