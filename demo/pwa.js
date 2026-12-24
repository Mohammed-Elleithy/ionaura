/* Ionaura as an app: bottom menu on phones, "Get the app" page and card, the "you are offline" bar, and keeping the site ready to open without internet. */
(()=>{
const D=document,$=i=>D.getElementById(i);let me=null,x={},ev=null;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};
const inApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ua=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':/android/i.test(navigator.userAgent)?'android':'pc';

/* ---------- bottom menu (phones) ---------- */
const MAIN={
 student:sci=>[['#home','🏠','Home'],sci?['#learn','📖','Curriculum']:['#materials','📁','Materials'],['#homework','📝','Homework'],['#messages','💬','Messages']],
 teacher:sci=>[['#home','📚','Classes'],...(sci?[['#learn','📖','Curriculum'],['#bank','🔎','Questions']]:[['#library','🗂️','Library'],['#cal','📅','Calendar']]),['#messages','💬','Messages']],
 parent:()=>[['#home','🏠','Home'],['#cal','📅','Calendar'],['#messages','💬','Messages'],['#account','👤','Account']],
 school:()=>[['#home','🏫','School'],['#library','🗂️','Library'],['#cal','📅','Calendar'],['#account','👤','Account']]};
const MORE={
 student:sci=>[...(sci?[['#lab','🧪','Practicals'],['#papers','📄','Exam papers'],['#fix','🔁','Fix my mistakes'],['#me','📈','My progress'],['#materials','📁','Materials']]:[]),['#cal','📅','Calendar'],['#play','🎮','Join a game'],['#account','👤','Account']],
 teacher:sci=>[...(sci?[['#cal','📅','Calendar'],['#lab','🧪','Practicals'],['#papers','📄','Exam papers'],['#live','🎮','Live game']]:[]),['#library','📚','Library'],['#dept','🏫','Department'],['#account','👤','Account']],
 parent:()=>[],school:()=>[]};
const close=()=>{const s=$('bmore');if(s)s.remove();const b=$('bmoreb');if(b)b.setAttribute('aria-expanded','false');};
const sheet=()=>{if($('bmore'))return close();
 const L=MORE[me.role](x.sci),s=D.createElement('div');s.id='bmore';s.className='bmore';
 const dark=D.documentElement.classList.contains('look-aura');
 s.innerHTML=`<div class="bms" role="dialog" aria-modal="true" aria-label="More"><div class="bmh"><b>More</b><button type="button" class="nb" id="bmx" aria-label="Close">✕</button></div><div class="bmg">${L.map(l=>`<a href="${l[0]}"><span>${l[1]}</span><b>${l[2]}</b></a>`).join('')}${me.owner?'<a href="#owner"><span>🛡️</span><b>Approvals</b></a>':''}${inApp()?'':'<a href="#getapp"><span>📲</span><b>Get the app</b></a>'}
 ${me.role==='student'||me.role==='teacher'?'<button type="button" id="bmcalc"><span>🧮</span><b>Calculator</b></button>':''}<button type="button" data-k="helpbtn"><span>❓</span><b>Help</b></button><button type="button" data-k="sndb"><span>${x.sound?'🔔':'🔕'}</span><b>${x.sound?'Mute sounds':'Turn sounds on'}</b></button><button type="button" data-k="thm"><span>${dark?'☀️':'🌙'}</span><b>${dark?'Light mode':'Dark mode'}</b></button></div>
 <div class="bml noi18n" role="group" aria-label="Language">${Object.entries(I18N.LANGS).map(([k,v])=>`<button type="button" data-l="${k}" aria-pressed="${k===I18N.lang}">${v}</button>`).join('')}</div><button type="button" class="btn g bmo" data-k="out">Log out</button></div>`;
 D.body.appendChild(s);$('bmoreb').setAttribute('aria-expanded','true');$('bmx').onclick=close;s.onclick=e=>{if(e.target===s||e.target.closest('a'))close();};
 if($('bmcalc'))$('bmcalc').onclick=()=>{close();window.IonCalc&&IonCalc.open();};
 s.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{close();const o=$(b.dataset.k);if(o)o.click();});
 s.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{close();const l=$('langsel');l.value=b.dataset.l;l.dispatchEvent(new Event('change'));});
 $('bmx').focus();};
const mark=()=>{const n=$('bnav');if(!n)return;const h=location.hash||'#home',L=[...n.querySelectorAll('a')];
 const UP=[[/^#(ch|sub|fc|we|lab)-|^#(fix|plan|diag|papers|sit|solo|lab|curriculum)|^#p[pe]-/,'#learn'],[/^#bank-/,'#bank'],[/^#(hw|chq|paper)-/,'#homework'],[/^#(msg-|new-msg)/,'#messages'],[/^#(hwr|st|as|child|dc)-/,'#home']];
 const hit=(UP.find(u=>u[0].test(h))||[0,h])[1];L.forEach(a=>{const on=a.getAttribute('href')===hit;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});};
const nav=(m,o)=>{me=m;x=o||{};let n=$('bnav');close();D.body.classList.toggle('hasnav',!!me);if(!me){if(n)n.remove();return;}
 if(!n){n=D.createElement('nav');n.id='bnav';n.className='bnav';n.setAttribute('aria-label','Menu');D.body.appendChild(n);}
 n.innerHTML=MAIN[me.role](x.sci).map(l=>`<a href="${l[0]}"><span class="bi">${l[1]}</span><span class="bt">${l[2]}</span>${l[0]==='#messages'?'<i class="mb" id="bbadge" hidden></i>':''}</a>`).join('')+'<button type="button" id="bmoreb" aria-expanded="false" aria-haspopup="dialog"><span class="bi">☰</span><span class="bt">More</span></button>';
 $('bmoreb').onclick=sheet;mark();bar();cardIn(12);};
const badge=n=>{const b=$('bbadge');if(b){b.textContent=n>9?'9+':n;b.hidden=!n;}};
addEventListener('hashchange',()=>{close();mark();setTimeout(()=>cardIn(12),300);});addEventListener('keydown',e=>{if(e.key==='Escape')close();});

/* ---------- offline bar ---------- */
const bar=()=>{let b=$('offbar');if(navigator.onLine!==false){if(b)b.remove();return;}
 if(!b){b=D.createElement('div');b.id='offbar';b.className='offbar';b.setAttribute('role','status');const h=D.querySelector('header.top');h.parentNode.insertBefore(b,h.nextSibling);}
 b.innerHTML='<b>You are offline.</b> <span>'+(me&&me.role==='student'?'Keep practising: your answers are saved and sent later.':'This page may be out of date. Changes need the internet.')+'</span>';};
addEventListener('online',bar);addEventListener('offline',bar);

/* ---------- get the app ---------- */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;const b=$('ginst');if(b)b.hidden=false;});
addEventListener('appinstalled',()=>{ev=null;const c=$('getcard');if(c)c.remove();});
const install=async()=>{if(!ev)return false;ev.prompt();const r=await ev.userChoice.catch(()=>null);ev=null;const b=$('ginst');if(b)b.hidden=true;return r&&r.outcome==='accepted';};
const STEPS={
 ios:['iPhone and iPad',['Open Ionaura in Safari, at ionaura.app.','Tap the Share button (a square with an arrow). If you do not see it, tap the three dots first.','Scroll down, tap “Add to Home Screen”, then “Add”.','Open Ionaura from your home screen and log in once.']],
 android:['Android phone or tablet',['Open Ionaura in Chrome, at ionaura.app.','Tap the three dots at the top right.','Tap “Add to home screen”, then “Install”.','Open Ionaura from your home screen.']],
 pc:['Computer or Chromebook',['Open Ionaura in Chrome or Edge, at ionaura.app.','Click the install icon at the right of the address bar.','Click “Install”. Ionaura opens in its own window.']]};
const view=app=>{const me1=ua(),O=[me1,...Object.keys(STEPS).filter(k=>k!==me1)];
 app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#home" class="back">← Home</a><h1>📲 Get the app</h1><p>Free. Nothing to download from a store, and it updates by itself.</p></div></div></section><section class="band"><div class="wrap">${inApp()?'<div class="psum"><p>✅ You are already using the app.</p></div>':''}
 <div class="acts"><button class="btn p" id="ginst" ${ev?'':'hidden'}>Install Ionaura on this device</button></div>
 <div class="gsteps">${O.map(k=>`<div class="misc${k===me1?' gmine':''}"><h2>${STEPS[k][0]}</h2><ol>${STEPS[k][1].map(s=>`<li>${s}</li>`).join('')}</ol></div>`).join('')}</div>
 <div class="gsteps"><div class="misc"><h2>What works without internet</h2><ul><li>Students can practise every chapter. Answers are saved on the device and sent later.</li><li>Homework you have already opened can be answered. It is handed in when the internet is back.</li><li>Teachers can open the curriculum, practicals, 3D models, papers and the question bank.</li><li>Open the app once with the internet first, so that everything is saved on the device.</li><li>Messages, live games, exam papers from your teacher and reports need the internet.</li></ul></div>
 <div class="misc"><h2>Send it to your phone</h2><p>Point the phone's camera at this code.</p><div id="gqr" class="gqr" role="img" aria-label="QR code for ionaura.app"></div></div></div></div></section>`;
 $('ginst').onclick=install;try{const q=window.qrcode(0,'M');q.addData('https://ionaura.app/');q.make();$('gqr').innerHTML=q.createSvgTag({cellSize:5,margin:8,scalable:true});}catch(e){$('gqr').parentNode.remove();}};
const card=()=>{if(inApp()||!matchMedia('(max-width:900px)').matches)return'';const t=+ls('ion-app-later')||0;if(Date.now()-t<30*864e5)return'';
 return '<div class="getcard" id="getcard"><span>📲</span><div><b>Put Ionaura on your home screen</b><small>Opens like an app and works without internet.</small></div><a class="btn p sm" href="#getapp">Show me</a><button type="button" class="nb" id="gcx" aria-label="Not now">✕</button></div>';};
let ct=0;const cardIn=n=>{clearTimeout(ct);if(!me||!/^(#home)?$/.test(location.hash)||$('getcard'))return;const w=D.querySelector('#app > .band .wrap');if(w&&!D.querySelector('#app > .loading')){const td=$('today');td?td.insertAdjacentHTML('afterend',card()):w.insertAdjacentHTML('afterbegin',card());cardOn();}else if(n>0)ct=setTimeout(()=>cardIn(n-1),500);};
const cardOn=()=>{const b=$('gcx');if(b)b.onclick=()=>{ls('ion-app-later',String(Date.now()));$('getcard').remove();};};

/* ---------- a new version of Ionaura ----------
   An open tab, or a page that the browser brings back with Back, may be an old version. We look for a new one from time to time; when there is one, the next page that is opened loads it. */
const verOf=t=>(t.match(/film\.js\?v=(\d+)/)||[])[1],mine=verOf([...D.scripts].map(q=>q.src).join(' '));let vt=0,fresh=false;
const look=async()=>{if(!mine||fresh||navigator.onLine===false||Date.now()-vt<120e3)return;vt=Date.now();try{const r=await fetch(location.pathname+'?look='+Date.now(),{cache:'no-store'});const v=r.ok&&verOf(await r.text());if(v&&v>mine)fresh=true;}catch(e){}};
addEventListener('hashchange',()=>{if(fresh&&!/^#(hw|chq|paper|play|live|solo)/.test(location.hash)){let last=0;try{last=+sessionStorage.getItem('ion-upd')||0;sessionStorage.setItem('ion-upd',String(Date.now()));}catch(e){return;}if(Date.now()-last>300e3)location.reload();}else look();});
addEventListener('visibilitychange',()=>{if(!D.hidden)look();});addEventListener('pageshow',e=>{if(e.persisted)look();});setTimeout(look,150e3);

/* ---------- keep the site on this device ---------- */
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1')&&!/^\/demo\//.test(location.pathname))addEventListener('load',async()=>{try{await navigator.serviceWorker.register('/sw.js');const r=await navigator.serviceWorker.ready;setTimeout(()=>{if(navigator.onLine!==false&&r.active)r.active.postMessage('keep');},4000);}catch(e){}});
window.IonApp={nav,badge,view,inApp};
})();
