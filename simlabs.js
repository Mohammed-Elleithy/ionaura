/* Labels with lines for the simulators in the chapters and practicals. Runs after the lessons are loaded.
   Each entry: 'chapter/SIM' or 'vl/practical': 'text@x,y|...' in the units of that drawing. A button hides or shows them. */
(()=>{
const L={
'b4/ENZ':'substrate@180,66|active site@176,96|enzyme: a protein@90,170',
'b5/PW':'lamp@40,114|pondweed@222,120|sodium hydrogencarbonate solution@186,190',
'b8/MATCH':'antigen@180,76|pathogen@180,115',
'b9/SPIRO':'trachea@186,30|lungs@140,70',
'b9/DIFF':'oxygen molecules@60,60|thin wall of the alveolus@120,123|blood in the capillary@230,160',
'b10/THERM':'^hair@250,152,214|hair muscle@226,134,200|blood vessel near the skin@128,108|sweat gland@313,165',
'b11/CYCLE':'muscle wall@46,86|lining of the uterus@70,92|egg@290,98',
'b14/LITTER':'mesh bag@95,120|dead leaves@180,120|soil@320,190',
'b15/FOREST':'trees hold the soil@112,100|soil@150,225|river@306,214',
'p1/MOM':'^pivot@180,112',
'p3/GASBOX':'gas particles@90,60|piston@244,95',
'p3/HEATIT':'particles@80,110',
'p4/RAY':'normal@180,40|glass block@110,190',
'p4/LENSIM':'converging lens@180,70|^principal focus@216,126,268|principal axis@330,128',
'p5/CHARGE':'insulating thread@250,50|hanging rod@261,172,296',
'p5/OHM':'power supply@134,44|ammeter@338,92|wire being tested@148,170,70|voltmeter@218,236,262',
'p6/BUILD':'battery@194,46,236|ammeter@22,57|lamp@106,206,70',
'p7/INDUCE':'^coil@194,88|sensitive meter@200,205',
'p7/MOTOR':'magnet@50,60|axle@180,109|magnet@310,150',
'p7/GENR':'magnet@34,40|rotating coil@100,56|lamp@280,56',
'p7/TRANS':'iron core@180,30|primary coil@105,108|secondary coil@255,108',
'p8/ABSORB':'detector@320,95',
'b12/FAMILY':'children@36,186',
'p8/DECAY':'nucleus@80,40|nuclide symbol@80,232',
'c7/PHSIM':'test tube@151,60|solution@180,110',
'c7/TITR':'clamp stand@48,60|burette with acid@117,85|tap@118,186|flask with alkali@118,286|white tile@165,303',
'c7/SALTS':'beaker@110,90|acid@140,140|solid@180,188',
'c8/ALK':'glass trough@20,110|water with indicator@180,170',
'c8/HALO':'test tube@151,60|solution@180,120',
'c9/MACID':'^dilute acid@42,112|^metal@305,187',
'c9/FURN':'iron ore, coke, limestone@200,70|hot air pipe@112,206|brick furnace@276,150|tap hole@290,264',
'c9/DISPL':'metal strip@180,44|beaker@91,78|salt solution@125,150',
'c10/WTR':'glass@122,60|water@180,150',
'c10/CATSIM':'exhaust from the engine@40,64|catalyst on a honeycomb@180,48|to the air@318,64',
'c10/GREEN':'Sun@34,30|atmosphere with greenhouse gases@80,120|Earth@180,226',
'c11/BROM':'test tube@151,60|aqueous bromine@180,130',
'c12/IONS':'test tube@152,60|salt solution@180,160|Bunsen burner@300,204',
'c12/GASES':'unknown gas@180,120|test tube@151,80',
'vl/p3-rad':'thermometer@89,44,164|metal can@46,226,34',
'vl/p3-cond':'metal rods@150,57|pin held by wax@270,66',
'vl/b8-hand':'agar jelly@120,110|glass dish@66,120',
'vl/c9-rust':'^iron nail@70,106|oil@184,92|bung@292,36|drying agent@304,216,320',
'vl/b9-yeast':'delivery tube@180,22|oil@95,111|yeast and glucose@84,182,60',
'vl/c10-oxy':'gas syringe@73,87|copper@176,87|second syringe@292,87',
'vl/b10-sweat':'thermometer@100,40|towel@60,176,26',
'vl/c11-fuel':'thermometer@177,30|metal can with water@154,99|spirit burner@153,234|balance@251,260',
'vl/p7-emag':'coil of wire@197,64|iron core@180,120|paper clips@180,222',
'vl/p9-crater':'sand@292,254',
'vl/p1-pend':'clamp@120,12',
'vl/p1-dens':'measuring cylinder@204,60|water@250,190|balance@46,262,34',
'vl/c2-chrom':'chromatography paper@180,90|start line@112,239,84|water@236,282,236',
'vl/c7-cuso4':'dilute sulfuric acid@180,180|tripod@97,246|flame@180,250',
'vl/b9-lime':'limewater@120,200|limewater@298,200'
};
/* labels that follow a thing that moves or changes: key -> function(svg) that gives the same kind of text as in L */
const tx=(s,i)=>((s.closest('.vl')||document).querySelector('#'+i)||{}).textContent||'';
const mid=(s,e)=>{const r=e.getBoundingClientRect(),m=s.getScreenCTM().inverse(),p=new DOMPoint(r.left+r.width/2,r.top+r.height/2).matrixTransform(m);return[Math.max(4,p.x).toFixed(0),Math.max(4,p.y).toFixed(0)];};
const DY={
'b5/PW':s=>{const m=(s.querySelector('#lamp').getAttribute('transform')||'').match(/[\d.]+/);return`lamp@${Math.round(16+(m?+m[0]:0))},104|pondweed@222,120|sodium hydrogencarbonate solution@186,190`;},
'p5/CHARGE':s=>{const[a,b]=mid(s,s.querySelector('#chH rect')),[c,d]=mid(s,s.querySelector('#chH path'));return`insulating thread@${c},${d}|hanging rod@${a},${Math.max(112,+b)},296`;},
'p6/BUILD':s=>{const c=s.querySelector('circle[fill="#facc15"]');return'battery@194,46,236|ammeter@22,57|lamp@'+(c?`${+c.getAttribute('cx')-14},${+c.getAttribute('cy')+6}`:'106,206')+',100';},
'b12/FAMILY':s=>tx(s,'fmn')==='0'?'':'children@36,200',
'vl/c7-cuso4':s=>{const t=tx(s,'vut')[0],i=tx(s,'vui');return t==='2'?(/^The extra/.test(i)?'filter funnel@112,46|extra copper(II) oxide@190,66,236|':'filter funnel@112,46|')+'filtrate@180,250':t==='3'?(/^Too far/.test(i)?'evaporating basin@100,146':'evaporating basin@100,146|solution@190,172,236')+'|tripod@92,240|flame@180,256':t==='4'?'copper(II) sulfate crystals@180,184|basin@96,212':(/^Black/.test(i)?'copper(II) sulfate solution@180,170|black powder@150,212':'dilute sulfuric acid@180,180')+'|tripod@97,246|flame@180,250';}
};
/* glass, bench and stand for the simple beaker and test tube drawings: [bench y, glass vessels [x,y,w,h,corner], clamp [stand x, clamp y, tube x]] */
const GL={'c7/SALTS':[200,[[110,50,140,150,4]]],'c8/ALK':[204,[[20,60,320,144,4]]],'c8/HALO':[212,[[150,40,60,156,30]],[84,64,150]],'c11/BROM':[212,[[150,40,60,156,30]],[84,64,150]],'c9/DISPL':[200,[[90,50,180,150,4]]],'c12/IONS':[222,[[148,40,64,164,32]],[84,64,148],'burner'],'c12/GASES':[218,[[150,60,60,150,30]],[84,84,150]],'c10/WTR':[212,[[118,40,124,172,6]]],'b5/PW':[210,[[170,50,110,160,10]]],'c9/MACID':[0,[[31,30,43,168,21],[114,30,43,168,21],[199,30,43,168,21],[283,30,43,168,21]]],'c7/PHSIM':[0,[[151,40,59,124,29]]],'vl/c7-cuso4':[0,[[110,80,140,138,4]]]};
let gid=0;const glass=(s,g,w,h)=>{const u='sg'+(++gid),[by,V,cl,bu]=g,first=s.querySelector('rect');
 const under=`<defs><linearGradient id="${u}b" x2="0" y2="1"><stop offset="0" stop-color="#f8fbfe"/><stop offset="1" stop-color="#dbe6f0"/></linearGradient><linearGradient id="${u}w" x2="0" y2="1"><stop offset="0" stop-color="#e0bb86"/><stop offset="1" stop-color="#a97b45"/></linearGradient><linearGradient id="${u}g"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".16" stop-color="#fff" stop-opacity=".08"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1f4359" stop-opacity=".36"/></linearGradient><linearGradient id="${u}d" x2="0" y2="1"><stop offset=".3" stop-color="#001b2b" stop-opacity="0"/><stop offset="1" stop-color="#001b2b" stop-opacity=".2"/></linearGradient><linearGradient id="${u}m"><stop offset="0" stop-color="#5d6874"/><stop offset=".35" stop-color="#eef2f5"/><stop offset="1" stop-color="#4c5661"/></linearGradient></defs><rect width="${w}" height="${h}" rx="12" fill="url(#${u}b)"/>`+(by?`<path d="M0 ${by}H${w}V${h-10}q0 10-10 10H10q-10 0-10-10z" fill="url(#${u}w)"/>`+V.map(v=>v[4]<20?`<ellipse cx="${v[0]+v[2]/2}" cy="${by+2}" rx="${v[2]*.54}" ry="5" fill="#3b2a14" opacity=".28"/>`:'').join(''):'')+(cl?`<rect x="${cl[0]-24}" y="${by-7}" width="60" height="9" rx="2" fill="#5b6773"/><rect x="${cl[0]-3}" y="14" width="6" height="${by-20}" fill="url(#${u}m)"/><rect x="${cl[0]}" y="${cl[1]-3}" width="${cl[2]-cl[0]+4}" height="6" fill="#8793a0"/><rect x="${cl[0]-7}" y="${cl[1]-7}" width="14" height="14" rx="2" fill="#5b6773"/>`:'')+(bu?`<path d="M280 ${by}q3-9 12-10h16q9 1 12 10z" fill="#5b6773"/><rect x="294" y="186" width="12" height="${by-192}" fill="url(#${u}m)"/><path d="M314 ${by-5}q20-3 36 5" fill="none" stroke="#c2410c" stroke-width="4"/>`:'');
 first.insertAdjacentHTML('beforebegin',under);first.setAttribute('fill','none');
 const over='<g pointer-events="none">'+V.map(([x,y,ww,hh,c])=>{const d=`M${x} ${y}V${y+hh-c}q0 ${c} ${c} ${c}h${ww-2*c}q${c} 0 ${c}-${c}V${y}z`;return`<path d="${d}" fill="url(#${u}g)"/><path d="${d}" fill="url(#${u}d)"/><rect x="${x+ww*.1}" y="${y+10}" width="${Math.max(3,ww*.05)}" height="${hh-c-18}" rx="2" fill="#fff" opacity=".75"/><ellipse cx="${x+ww/2}" cy="${y}" rx="${ww/2+1}" ry="${Math.min(6,ww*.06+1)}" fill="none" stroke="#54738a" stroke-width="1.6"/>`;}).join('')+'</g>';s.insertAdjacentHTML('beforeend',over);};
let on=true;try{on=localStorage.getItem('ion-simlab')!=='0';}catch(e){}
const n=v=>+(+v).toFixed(1);
const draw=(q,w,h)=>{const k=w/360,A=q.split('|').map(z=>{const m=z.match(/^(\^?)(.+)@([\d.]+),([\d.]+)(?:,([\d.]+))?$/);return{u:m[1],s:m[2],x:+m[3],y:+m[4],cx:m[5]?+m[5]:+m[3],w:(m[2].length*6.6+14)*k};}).sort((a,b)=>a.y-b.y);const sum=a=>a.reduce((p,z)=>p+z.w+4,0);let U=A.filter(a=>a.u||a.y<h*.45),D=A.filter(a=>!a.u&&a.y>=h*.45);while(sum(U)>w-4&&U.length>1)D.unshift(U.pop());while(sum(D)>w-4&&D.length>1&&sum(U)+D[0].w<w-4)U.push(D.shift());
 const lay=a=>{const f=Math.min(1,(w-4)/(sum(a)||1));a.sort((p,z)=>p.cx-z.cx);let e=2;a.forEach(z=>{z.f=f*k;z.w*=f;z.l=Math.max(e,z.cx-z.w/2);e=z.l+z.w+4;});let r=w-2;for(let i=a.length-1;i>=0;i--){a[i].l=Math.min(a[i].l,r-a[i].w);r=a[i].l-4;}return a;};
 return[[lay(U),-14*k,-4*k],[lay(D),h+15*k,h+4*k]].map(([a,y,e])=>a.map(z=>`<path d="M${n(z.l+z.w/2)} ${n(e)}L${z.x} ${z.y}" stroke="#fff" stroke-width="3.4" opacity=".8"/><path d="M${n(z.l+z.w/2)} ${n(e)}L${z.x} ${z.y}" stroke="#0f3d5e" stroke-width="1.4"/><circle cx="${z.x}" cy="${z.y}" r="2.8" fill="#0f3d5e" stroke="#fff"/><rect x="${n(z.l)}" y="${n(y-11*k)}" width="${n(z.w)}" height="${n(21*k)}" rx="6" fill="#0f3d5e"/><text x="${n(z.l+z.w/2)}" y="${n(y+4*k)}" font-size="${n(12.4*z.f)}" font-weight="700" text-anchor="middle" fill="#fff">${z.s}</text>`).join('')).join('');};
const put=(el,q,key)=>{const s=el&&el.querySelector('svg[viewBox]');if(!s||s.dataset.lab)return;const[x,y,w,h]=s.getAttribute('viewBox').split(/[ ,]+/).map(Number),k=w/360;s.dataset.lab='1';if(GL[key])glass(s,GL[key],w,h);const mk=()=>{const v=DY[key]?DY[key](s):q;return[v,'<g class="simlab" pointer-events="none">'+(v?draw(v,w,h):'')+'</g>'];};let[qv,G]=mk(),busy=false;
 const box=()=>s.setAttribute('viewBox',on?`${x} ${n(y-28*k)} ${w} ${n(h+56*k)}`:`${x} ${y} ${w} ${h}`);
 const add=()=>{if(busy)return;const g=s.querySelector('.simlab');if(on&&g===s.lastElementChild&&g)return;busy=true;if(g)g.remove();s.querySelectorAll('path[fill="none"][stroke="#333"][stroke-width="3"]').forEach(p=>{p.setAttribute('stroke','#54738a');});if(on)s.insertAdjacentHTML('beforeend',G);busy=false;};
 new MutationObserver(add).observe(s,{childList:true});box();add();if(DY[key]){const tk=()=>{if(!s.isConnected)return clearInterval(iv);try{const[v,g]=mk();if(v!==qv){qv=v;G=g;const o=s.querySelector('.simlab');if(o){busy=true;o.remove();busy=false;}add();}}catch(e){}},iv=setInterval(tk,120);}
 const b=document.createElement('button');b.type='button';b.className='simlb';b.textContent='🏷️ Labels';b.setAttribute('aria-pressed',on);b.onclick=()=>{on=!on;try{localStorage.setItem('ion-simlab',on?'1':'0');}catch(e){}b.setAttribute('aria-pressed',on);box();const g=s.querySelector('.simlab');if(g&&!on)g.remove();add();};const w0=document.createElement('div');w0.className='simw';s.insertAdjacentElement('beforebegin',w0);w0.append(s,b);};
const wrap=(o,k,key)=>{const q=L[key];if(!q||!o[k]||o[k]._lab)return;const f=o[k].setup;o[k]={...o[k],_lab:1,setup(el,z){const r=f&&f.call(o[k],el,z);try{put(el&&el.querySelector?el:document,q,key);}catch(e){}return r;}};};
(window.CHAPTERS||[]).forEach(c=>Object.keys(c.special||{}).forEach(k=>wrap(c.special,k,c.id+'/'+k)));
if(window.P6&&P6.VL)Object.keys(P6.VL).forEach(k=>wrap(P6.VL,k,'vl/'+k));
window.SIMLABS=L;
})();
