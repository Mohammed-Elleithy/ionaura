// Builds static revision guide pages from chapter data: node guides.js <repo>
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=process.argv[2];const win={CHAPTERS:[]};const ctx={window:win,document:{getElementById:()=>null,querySelectorAll:()=>[]},performance:{now:()=>0},requestAnimationFrame:()=>0,console};
vm.createContext(ctx);
for(const f of fs.readdirSync(path.join(R,'chapters')).sort())vm.runInContext(fs.readFileSync(path.join(R,'chapters',f),'utf8'),ctx);
const CH=win.CHAPTERS;
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const clean=t=>strip(t).replace(/^Model answer:\s*/i,'');
const SUBJ={Biology:'bio',Chemistry:'chem',Physics:'phys'};
const css=`*{box-sizing:border-box}body{margin:0;font:17px/1.65 Inter,system-ui,sans-serif;color:#102a2e;background:#f6faf8}a{color:#0b7a5c}
header{background:#0b2e33;color:#fff;padding:14px 20px}header a{color:#fff;text-decoration:none;font-weight:700;font-size:20px}header .au{color:#ffd23f}
main{max-width:860px;margin:0 auto;padding:24px 20px 60px}h1{font-size:34px;line-height:1.2;margin:.4em 0}h2{margin-top:36px;border-bottom:2px solid #d6ebe2;padding-bottom:6px}
.cta{display:inline-block;background:#ffd23f;color:#102a2e;font-weight:700;padding:12px 20px;border-radius:12px;text-decoration:none;margin:10px 0}
.tip{background:#fff7d6;border-left:4px solid #ffd23f;padding:8px 12px;border-radius:6px;margin:8px 0}
.q{background:#fff;border:1px solid #d6ebe2;border-radius:12px;padding:12px 16px;margin:12px 0}details summary{cursor:pointer;color:#0b7a5c;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.card{background:#fff;border:1px solid #d6ebe2;border-radius:14px;padding:16px;text-decoration:none;color:inherit}.card b{display:block;font-size:19px}
.adbox{margin:28px 0;min-height:90px;text-align:center}.adbox small{display:block;color:#678;font-size:11px}footer{text-align:center;color:#567;font-size:14px;padding:30px}`;
const css2=css+fs.readFileSync(path.join(R,'tools','pub_night.css'),'utf8');
const HEADX=`<script>document.addEventListener('DOMContentLoaded',function(){var b=document.createElement('button');b.className='thm';b.type='button';function s(){var c=document.documentElement.classList.contains('classic');b.textContent=c?'🌙':'☀️';b.setAttribute('aria-label',c?'Switch to dark mode':'Switch to light mode');b.title=b.getAttribute('aria-label');}s();b.onclick=function(){var c=!document.documentElement.classList.contains('classic');document.documentElement.classList.toggle('classic',c);try{localStorage.setItem('ion-look',c?'classic':'aura')}catch(e){}s();};document.body.appendChild(b);});</script><script>try{if(localStorage.getItem('ion-look')==='classic')document.documentElement.classList.add('classic')}catch(e){}</script><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">`;
const cfg=fs.readFileSync(path.join(R,'config.js'),'utf8');const CLIENT=(cfg.match(/client:\s*"(ca-pub-\d+)"/)||[])[1]||'';const SLOT=(cfg.match(/slot:\s*"(\d+)"/)||[])[1]||'';
const ADS=CLIENT?`<meta name="google-adsense-account" content="${CLIENT}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}" crossorigin="anonymous"></script>`:'';
const page=(title,desc,body,canon)=>`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#050816"><meta name="description" content="${esc(desc)}"><link rel="canonical" href="https://ionaura.app/${canon}">${ADS}${HEADX}<style>${css2}</style></head><body><header><a href="/">Ion<span class="au">aura</span></a></header><main>${body}</main><footer><a href="/schools.html">For schools</a> · <a href="/guides/">All revision guides</a> · <a href="/about.html">About</a> · <a href="/privacy.html">Privacy</a> · Not endorsed by Cambridge University Press &amp; Assessment.</footer></body></html>`;
const adSlot=CLIENT&&SLOT?`<div class="adbox"><small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENT}" data-ad-slot="${SLOT}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`:'';
fs.mkdirSync(path.join(R,'guides'),{recursive:true});
const urls=['','schools.html','guides/','about.html','privacy.html','trust.html',...'teachers.html','students.html','parents.html','dpa.html',...['schools','about','privacy','trust','teachers','students','parents','dpa'].flatMap(p=>['pt','es'].map(l=>p+'.'+l+'.html'))];
for(const c of CH){
 const secs=c.sections.map(([k,n])=>{const qs=c.questions.filter(q=>q.s===k&&q.ty!=='drill'&&!q.xt);if(!qs.length)return'';
  const facts=[...new Set(qs.map(q=>clean(q.ex)).filter(t=>t.length>30))].slice(0,10);
  const tips=[...new Set(qs.map(q=>strip(q.tip)).filter(Boolean))].slice(0,5);
  const mcq=qs.filter(q=>q.ty==='mcq'&&q.o&&!q.grp).slice(0,2);
  return`<h2 id="${k}">${esc(n)}</h2><ul>${facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>${tips.map(t=>`<div class="tip"><b>Exam tip:</b> ${esc(t)}</div>`).join('')}
  ${mcq.map(q=>`<div class="q"><p><b>Try this:</b> ${esc(strip(q.p))}</p><ol type="A">${q.o.map(o=>`<li>${esc(strip(o))}</li>`).join('')}</ol><details><summary>Show answer</summary><p><b>${String.fromCharCode(65+q.a)}.</b> ${esc(clean(q.ex))}</p></details></div>`).join('')}`;}).join(adSlot);
 const n=c.questions.length;
 const body=`<p><a href="/guides/">Revision guides</a> › ${esc(c.subject)}</p><h1>${esc(c.code)} ${esc(c.title)}: IGCSE revision notes and exam tips</h1>
 <p>Key facts, model answers and examiner-style tips for ${esc(c.code)} ${esc(c.title)} in IGCSE Co-ordinated Sciences (0654) and similar ${esc(c.subject)} courses. Every point below comes from the ${n} interactive practice questions on Ionaura.</p>
 <a class="cta" href="/#ch-${c.id}">Practise all ${n} ${esc(c.title)} questions interactively</a>
 <p>Jump to: ${c.sections.filter(([k])=>c.questions.some(q=>q.s===k&&q.ty!=='drill')).map(([k,s])=>`<a href="#${k}">${esc(s)}</a>`).join(' · ')}</p>${adSlot}${secs}${adSlot}
 <a class="cta" href="/#ch-${c.id}">Test yourself on ${esc(c.title)}</a>`;
 fs.writeFileSync(path.join(R,'guides',c.id+'.html'),page(`${c.code} ${c.title}: IGCSE ${c.subject} revision notes | Ionaura`,`Free IGCSE ${c.subject} revision notes for ${c.code} ${c.title}: key facts, model answers, exam tips and practice questions.`,body,`guides/${c.id}.html`));
 urls.push(`guides/${c.id}.html`);
}
const idx=`<h1>Free IGCSE science revision guides</h1><p>Clear revision notes, model answers and exam tips for IGCSE Biology, Chemistry and Physics (Co-ordinated Sciences 0654 and related courses). Each guide links to interactive practice with instant marking.</p>${adSlot}
${Object.keys(SUBJ).map(s=>{const cs=CH.filter(c=>c.subject===s);return`<h2>${s}</h2>${cs.length?`<div class="grid">${cs.map(c=>`<a class="card" href="/guides/${c.id}.html"><b>${esc(c.code)} ${esc(c.title)}</b>${c.questions.length} practice questions</a>`).join('')}</div>`:'<p>Coming soon.</p>'}`}).join('')}`;
fs.writeFileSync(path.join(R,'guides','index.html'),page('Free IGCSE science revision guides | Ionaura','Free IGCSE Biology, Chemistry and Physics revision notes, model answers and exam tips with interactive practice questions.',idx,'guides/'));
const about=`<h1>About Ionaura</h1><p>Ionaura is an interactive science practice platform for secondary students. Students answer exam-style questions with instant feedback, earn "aura" for correct answers, and complete homework set by their teachers. Teachers see class progress, topic mastery and house points.</p>
<p>All questions are written for Ionaura in the style of IGCSE exam papers: multiple choice, structured questions, calculations, graphs and practical skills. They are not copied from past papers. Ionaura is not affiliated with or endorsed by Cambridge University Press &amp; Assessment.</p>
<h2>What's included</h2><ul><li>Interactive simulations (diffusion, osmosis, enzymes, photosynthesis and more)</li><li>Practice and exam modes</li><li>Homework with automatic marking</li><li>Free <a href="/guides/">revision guides</a></li></ul><h2>Contact</h2><p>Questions or feedback: <a href="mailto:moellaithy96@gmail.com">moellaithy96@gmail.com</a></p>${adSlot}`;
fs.writeFileSync(path.join(R,'about.html'),page('About Ionaura','About Ionaura, the interactive IGCSE science practice platform.',about,'about.html'));
const today=new Date().toISOString().slice(0,10);
fs.writeFileSync(path.join(R,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>https://ionaura.app/${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('built',CH.map(c=>c.id).join(','));
