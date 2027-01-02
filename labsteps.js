/* A moving picture for every step of every practical (window.LABSTEPS). Drawn for Ionaura.
   LABSTEPS.has(id,i) · LABSTEPS.svg(id,i,t) with t from 0 (before) to 1 (after) · LABSTEPS.kit(name) small picture of an item · LABSTEPS.risk(text)
   Each scene is a function of t that returns SVG. The canvas is 360 x 210 and the bench is at y = 190. */
window.LABSTEPS=(()=>{
const K='#26313d',c=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),L=(a,b,t)=>a+(b-a)*t,n=v=>+(+v).toFixed(1);
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(L(v,B[i],c(t,0,1))).toString(16).padStart(2,'0')).join('');};
/* colours */
const W='#bfe0f5',CL='#dcebf4',IO='#d98e2b',BB='#1d2340',PK='#f39ac0',CU='#3fa3e0',BR='#a5502b',YE='#f4d64b',OIL='#f0d37a',MK='#fbf8ee',GN='#2f9e4d',RD='#d7263d',GY='#94a3b8',AG='#cbd5e1';
/* basics */
const G=(x,y,s,q,r=0)=>`<g transform="translate(${n(x)} ${n(y)})${r?` rotate(${n(r)})`:''}${s!==1?` scale(${s})`:''}">${q}</g>`;
let HID=null;const key=q=>String(q).toLowerCase().replace(/[^a-zα-ω0-9₀-₉]/g,''),HIDE=new Set('crystals at the edge,copper (−),oxygen (+),no starch,starch,R stays clear,S turns cloudy,S: cloudy,boiled water + oil,open: air + water,oil keeps air out,cut end up,clear blue filtrate,dry blue crystals,dry salt crystals,white anhydrous powder,A: wet,B: dry,A: bare,B: leaves,C: grass,ends together,cloudy = fat,peroxide,dye in the xylem,spots above water,covered,stays blue-black: enzyme destroyed,orange bromine water,oil: no oxygen,anther + filament,white tile,sepals protect the bud,the paper jumps up,black,silver,limewater turns cloudy,larger reading,centre zero,magnet,light blue solid,dark blue solution,white: chloride,white: sulfate,2. silver nitrate,2. barium nitrate,boil the amylase,one offspring: Rr,bleached white'.split(',').map(key));
const hid=q=>{if(!HID)return false;const k=key(q);return k.length>3&&(HIDE.has(k)||HID.some(h=>h===k||h.includes(k)));};
const T=(x,y,s,z=13,a='middle',f=K,w=600)=>{if(HID&&hid(s))return'';const h=String(s).length*z*.27;if(a==='middle'&&x>0&&h<176&&x<=360)x=Math.max(h+4,Math.min(356-h,x));return`<text x="${n(x)}" y="${n(y)}" font-size="${z}" text-anchor="${a}" fill="${f}" font-weight="${w}" font-family="Inter,Arial,sans-serif">${s}</text>`;};
const E=(x,y,e,z=34)=>`<text x="${n(x)}" y="${n(y)}" font-size="${z}" text-anchor="middle">${e}</text>`;
const MET={'#7b8794':1,'#64748b':1,'#94a3b8':1,'#9aa5b1':1,'#cbd5e1':1,'#8a94a0':1,'#6b7280':1,'#9ca3af':1,'#c2703d':2,'#8b5e3c':0,'#a16207':3,'#d9b26f':3,'#b98b4e':3};
const R=(x,y,w,h,f,o='')=>{const m=MET[f];return`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(Math.max(0,h))}" fill="${m===1?(w>h*1.4?'url(#~mv)':'url(#~mt)'):m===2?(w>h*1.4?'url(#~cv)':'url(#~cu)'):m===3?'url(#~wd)':f}" ${o}/>`;},SK=`stroke="${K}" stroke-width="1.6"`,GS='#54738a',SH=(x,w,y=190)=>y>=184&&y<=192?`<ellipse cx="${n(x)}" cy="191" rx="${n(w)}" ry="3.6" fill="#3b2a14" opacity=".28"/>`:'';
const shade=(d,o=1)=>`<path d="${d}" fill="url(#~lq)" opacity="${o}"/><path d="${d}" fill="url(#~gl)" opacity=".7"/>`;
const C=(x,y,r,f,o='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0,r))}" fill="${f}" ${o}/>`,P=(d,f='none',s=K,w=2,o='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,LN=(a,b,x,y,s=K,w=2,o='')=>P(`M${n(a)} ${n(b)}L${n(x)} ${n(y)}`,'none',s,w,o);
const op=(v,q)=>v<=0?'':v>=1?q:`<g opacity="${n(v*100)/100}">${q}</g>`;
const AR=(a,b,x,y,s=RD,w=3)=>{const g=Math.atan2(y-b,x-a),h=9;return LN(a,b,x,y,s,w)+P(`M${n(x)} ${n(y)}L${n(x-h*Math.cos(g-.5))} ${n(y-h*Math.sin(g-.5))}L${n(x-h*Math.cos(g+.5))} ${n(y-h*Math.sin(g+.5))}Z`,s,s,1);};
const OK=(x,y,v=1)=>op(v,C(x,y,12,'#16a34a')+P(`M${x-6} ${y}l4 5l8-9`,'none','#fff',3)),NO=(x,y,v=1)=>op(v,C(x,y,12,'#dc2626')+P(`M${x-5} ${y-5}l10 10m0-10l-10 10`,'none','#fff',3));
const LB=(x,y,s,v=1,f='#fff7d6')=>{if(HID&&hid(s))return'';const h=String(s).length*3.6+12;if(x>0)x=Math.max(h,Math.min(360-h,x));return op(v,R(x-(s.length*3.6+10),y-14,s.length*7.2+20,22,f,`rx="8" stroke="#e5b93c"`)+T(x,y+2,s,12.5));};
/* apparatus */
const bk=(x,w,h,l,f=W,i='',y=190)=>{const t=y-l*h,d=`M${n(x+1)} ${n(t)}V${y-7}q0 6 6 6h${n(w-14)}q6 0 6-6V${n(t)}z`,e=Math.min(5,w*.05);return SH(x+w/2,w*.56,y)+`<path d="M${x} ${y-h}h${w}V${y-6}q0 6-6 6h-${w-12}q-6 0-6-6z" fill="#fff" opacity=".35"/>`+(l>.004?`<path d="${d}" fill="${f}"/>${shade(d)}`:'')+i+(l>.02?`<ellipse cx="${n(x+w/2)}" cy="${n(t)}" rx="${n(w/2-1)}" ry="${n(e)}" fill="${f}"/><ellipse cx="${n(x+w/2)}" cy="${n(t)}" rx="${n(w/2-1)}" ry="${n(e)}" fill="#fff" opacity=".38"/>`:'')+(w>=60&&h>=66?[.3,.5,.7].map(v=>LN(x+w-5,y-v*h,x+w-17,y-v*h,'#fff',1.6)+LN(x+w-5,y-v*h-.8,x+w-17,y-v*h-.8,GS,.7)).join(''):'')+`<rect x="${n(x+w*.07)}" y="${n(y-h+7)}" width="${n(Math.max(2,w*.045))}" height="${n(h-18)}" rx="2" fill="#fff" opacity=".75"/>`+P(`M${n(x-4)} ${y-h}q4 0 4 4V${y-6}q0 6 6 6h${n(w-12)}q6 0 6-6V${y-h+4}q0-4 4-4`,'none',GS,2.3)+`<ellipse cx="${n(x+w/2)}" cy="${y-h+1}" rx="${n(w/2+1)}" ry="${n(e*.9)}" fill="none" stroke="${GS}" stroke-width="1" opacity=".6"/>`;};
const tb=(x,h,l,f=W,i='',y=186)=>{const t=y-Math.max(12,l*h),d=`M${n(x-11)} ${n(t)}V${y-12}a11 11 0 0 0 22 0V${n(t)}z`,rk=y===186&&x>4;return(rk?R(x-23,y-Math.min(60,h*.55),46,7,'#d9b26f'):'')+`<path d="M${n(x-12)} ${y-h}V${y-12}a12 12 0 0 0 24 0V${y-h}z" fill="#fff" opacity=".45"/>`+(l>0?`<path d="${d}" fill="${f}"/>${shade(d)}<ellipse cx="${n(x)}" cy="${n(t)}" rx="11" ry="2.6" fill="#fff" opacity=".45"/>`:'')+i+`<rect x="${n(x-8)}" y="${n(y-h+6)}" width="2.6" height="${n(h-22)}" rx="1.3" fill="#fff" opacity=".85"/>`+P(`M${n(x-15)} ${y-h}q3 0 3 3V${y-12}a12 12 0 0 0 24 0V${y-h+3}q0-3 3-3`,'none',GS,2.1)+(rk?R(x-23,y-9,46,13,'#d9b26f')+R(x-23,y-9,46,1.4,'#fff','opacity=".5"'):'');};
const fk=(x,l,f=W,i='',y=190)=>{const d=`M${n(x-40+l*26)} ${n(y-l*62)}L${n(x-39.5)} ${y-5}q0 4 5 4h69q5 0 5-4L${n(x+40-l*26)} ${n(y-l*62)}z`,g=`M${x-10} ${y-85}v21L${x-41} ${y-6}q-1 6 6 6h70q7 0 6-6L${x+10} ${y-64}v-21z`;return SH(x,44,y)+`<path d="${g}" fill="#fff" opacity=".4"/>`+(l>0?`<path d="${d}" fill="${f}"/>${shade(d)}<ellipse cx="${n(x)}" cy="${n(y-l*62)}" rx="${n(39-l*26)}" ry="3.6" fill="#fff" opacity=".45"/>`:'')+i+P(`M${x-7} ${y-60}L${x-32} ${y-12}`,'none','#fff',3,'opacity=".7"')+P(`M${x-13} ${y-88}q3 0 3 3v21L${x-41} ${y-6}q-1 6 6 6h70q7 0 6-6L${x+10} ${y-64}v-21q0-3 3-3`,'none',GS,2.3);};
const stand=(x,h=160,a=60,y=0)=>SH(x+5,36)+R(x-26,183,62,8,'#64748b','rx="2"')+R(x-3,190-h,6,h-6,'#94a3b8')+(a?R(Math.min(x,x+a),y||(194-h),Math.abs(a),6,'#94a3b8')+R(x-7,(y||(194-h))-3,14,12,'#64748b','rx="2"'):'');
const flame=(x,y,s=1,t=1)=>t<=0?'':G(x,y,s*t,`<path d="M0 0q-17-12-9-28q5-12 9-24q4 12 9 24q8 16-9 28z" fill="url(#~fl)" opacity=".85"/><path d="M0 0q-9-7-5-15q3-6 5-13q2 7 5 13q4 8-5 15z" fill="#e0f2fe" opacity=".95"/>`);
const bun=(x,on=1,y=190)=>SH(x,22,y)+P(`M${x-19} ${y}q3-8 12-9h14q9 1 12 9z`,'url(#~mv)','#3f4a55',1.2)+R(x-5,y-44,10,37,'#94a3b8','stroke="#3f4a55" stroke-width="1"')+R(x-7,y-20,14,7,'#b45309','rx="2"')+C(x,y-16.5,1.8,'#111')+P(`M${x+16} ${y-5}q14-2 24 4`,'none','#c2410c',4)+flame(x,y-44,1,on);
const tri=(x,y=112,b=190)=>P(`M${x-34} ${y}L${x-42} ${b}M${x+34} ${y}L${x+42} ${b}`,'none','#3f4a55',4)+P(`M${x-6} ${y}L${x-9} ${b-12}`,'none','#66727e',2.6)+R(x-42,y-3,84,5,'#64748b','rx="1"')+R(x-26,y-4,52,2,'#e7e2d6');
const bas=(x,l,f=W,y=112,i='')=>SH(x,30,y)+`<path d="M${x-36} ${y-23}q4 23 36 23t36-23z" fill="url(#~pc)"/>`+(l>0?`<path d="M${n(x-20-14*l)} ${n(y-3-19*l)}q${n(6+8*l)} ${n(19*l)} ${n(20+14*l)} ${n(19*l)}t${n(20+14*l)} -${n(19*l)}z" fill="${f}"/><ellipse cx="${x}" cy="${n(y-3-19*l)}" rx="${n(20+14*l)}" ry="${n(2+2*l)}" fill="${f}"/><ellipse cx="${x}" cy="${n(y-3-19*l)}" rx="${n(20+14*l)}" ry="${n(2+2*l)}" fill="#fff" opacity=".35"/>`:'')+i+P(`M${x-37} ${y-23}q4 23 37 23t37-23`,'none','#7d8894',2)+`<ellipse cx="${x}" cy="${y-23}" rx="37" ry="4" fill="none" stroke="#7d8894" stroke-width="1.2"/>`;
const fun=(x,y,p='#fff',f='')=>`<path d="M${x-26} ${y}L${x} ${y+30}L${x+26} ${y}z" fill="${p}" stroke="#cbd5e1"/>`+f+`<path d="M${x-32} ${y-4}L${x-4} ${y+32}v24h8v-24L${x+32} ${y-4}z" fill="url(#~gl)" opacity=".8"/>`+P(`M${x-32} ${y-4}L${x-4} ${y+32}v24M${x+4} ${y+56}v-24L${x+32} ${y-4}`,'none',GS,2.1)+`<ellipse cx="${x}" cy="${y-4}" rx="32" ry="4" fill="none" stroke="${GS}" stroke-width="1.3"/>`;
const SW=(x,y,q,s='',z=24)=>R(x-4,y-z-9,8,8,'#64748b','rx="2"')+C(x,y,z,'url(#~mt)',`stroke="#3f4a55" stroke-width="1.4"`)+C(x,y,z-4,'#fff')+Array.from({length:12},(_,i)=>LN(x+Math.sin(i*.5236)*(z-6),y-Math.cos(i*.5236)*(z-6),x+Math.sin(i*.5236)*(z-9),y-Math.cos(i*.5236)*(z-9),K,i%3?.8:1.6)).join('')+LN(x,y,x+Math.sin(q*6.283)*(z-8),y-Math.cos(q*6.283)*(z-8),RD,2.4)+C(x,y,2.6,K)+(s?T(x,y+z+15,s,12.5):'');
const TH=(x,y,h,q,s='')=>R(x-5,y,10,h,'#fff',`rx="5" stroke="${GS}" stroke-width="1.4"`)+Array.from({length:Math.max(2,Math.floor((h-24)/7))},(_,i)=>LN(x+1,y+10+i*7,x+4.5,y+10+i*7,K,.8)).join('')+R(x-2.4,y+h-8-(h-20)*q,3.6,(h-20)*q+8,RD)+C(x,y+h,7,RD,`stroke="#7f1d1d" stroke-width="1"`)+C(x-2,y+h-2,2,'#fff','opacity=".7"')+R(x-4,y+3,1.6,h-10,'#fff','opacity=".9"')+(s?LB(x+34,y+12,s):'');
const BL=(x,v,i='',y=190)=>SH(x,50,y)+P(`M${x-46} ${y}l5-22h82l5 22z`,'url(#~pc)','#7d8894',1.3)+R(x-4,y-27,8,6,'#64748b')+`<ellipse cx="${x}" cy="${y-28}" rx="40" ry="3.6" fill="url(#~mv)" stroke="#56616c" stroke-width="1"/>`+R(x-28,y-18,56,14,'#07140c','rx="2"')+T(x,y-7,v,11.5,'middle','#6ef29a')+G(x,y-30,1,i);
const RU=(x,y,l,v=0)=>v?R(x,y,18,l,'#ffe9a8',SK)+Array.from({length:Math.floor(l/8)},(_,i)=>LN(x,y+8+i*8,x+(i%5===4?12:6),y+8+i*8,K,1)).join(''):R(x,y,l,18,'#ffe9a8',SK)+Array.from({length:Math.floor(l/8)},(_,i)=>LN(x+8+i*8,y,x+8+i*8,y+(i%5===4?12:6),K,1)).join('');
const dp=(x,y,f,q)=>P(`M${x-4} ${y-34}h8v24l-3 10h-2l-3-10z`,'#fff',GS,1.5)+R(x-3,y-24,6,14,f)+R(x-3,y-33,1.6,22,'#fff','opacity=".8"')+P(`M${x-6} ${y-34}v-9q0-7 6-7t6 7v9z`,'#b91c1c','#7f1d1d',1)+(q>0&&q<1?P(`M${x} ${n(y-1+q*46)}q-4.6 6 0 9q4.6-3 0-9z`,f,'#475569',.8):'');
const TL=(x,y,cs,w=34)=>R(x-8,y-22,cs.length*w+16,44,'#fff',`rx="6" ${SK}`)+cs.map((f,i)=>C(x+w/2+i*w,y,12,f||'#eef2f6',`stroke="#94a3b8" stroke-width="1.5"`)).join('');
const LF=(x,y,s=1,f=GN,i='',r=0)=>G(x,y,s,P('M-46 0Q-10-34 46 0Q-10 34-46 0z',f,'#14532d',2)+i+P('M-60 0H40M-20 0l12-12M-20 0l12 12M2 0l12-9M2 0l12 9','none','#14532d',1.5),r);
const POT=(x,y,w=1)=>R(x,y,60*w,14,'#f0d998',`rx="3" stroke="#a98a3f" stroke-width="1.4"`)+R(x+2,y+2,60*w-4,3.4,'#fff','rx="1.7" opacity=".55"');
const lamp=(x,y,on=1,f=-1)=>G(x,y,1,(on?`<path d="M${f*14} -14L${f*80} -44V44L${f*14} 14z" fill="url(#~by)" opacity="${.9*on}"/>`:'')+R(-4,14,8,48,'#94a3b8')+R(-18,60,36,6,'#64748b','rx="3"')+P(`M${-f*16} -9q0-7 7-7L${f*14} -16v32L${-f*9} 16q-7 0-7-7z`,'#334155','#111',1)+`<ellipse cx="${f*14}" cy="0" rx="5" ry="16" fill="${on?'#fff7c2':'#e5e7eb'}" stroke="#a16207"/>`);
const MG=(x,y,w=64,h=20,flip=0)=>[0,1].map(i=>R(x+i*w/2,y,w/2,h,(i^flip)?'#2563eb':'#dc2626')+R(x+i*w/2,y,w/2,h*.36,'#fff','opacity=".28"')+T(x+w/4+i*w/2,y+h/2+5,(i^flip)?'S':'N',13,'middle','#fff')).join('')+R(x,y,w,h,'none','stroke="#1f2937" stroke-width="1.2" rx="2"');
const MT=(x,y,l,v='',z=19)=>R(x-z-2,y-z-2,2*z+4,2*z+4,'#334155','rx="6"')+C(x,y,z-1,'#fff',`stroke="#111" stroke-width="1"`)+P(`M${x-z*.62} ${y-z*.2}A${z*.7} ${z*.7} 0 0 1 ${x+z*.62} ${y-z*.2}`,'none',K,1)+LN(x,y+z*.3,x+(v&&!/^0/.test(v)?z*.35:-z*.5),y-z*.45,RD,1.8)+T(x,y+z*.72,l,z*.62,'middle',K,800)+(v&&v.trim()?LB(x,y+z+16,v):'');
const BU=(x,y,q=1,z=14)=>(q>0?C(x,y,z+16*q,'url(#~gw)',`opacity="${n(q)}"`):'')+C(x,y,z,q>0?'#fff6b0':'#f1f5f9','stroke="#334155" stroke-width="1.6"')+P(`M${x-z*.65} ${y-z*.65}L${x+z*.65} ${y+z*.65}M${x+z*.65} ${y-z*.65}L${x-z*.65} ${y+z*.65}`,'none',q>0?'#b45309':K,1.8)+`<ellipse cx="${n(x-z*.35)}" cy="${n(y-z*.5)}" rx="${n(z*.3)}" ry="${n(z*.16)}" fill="#fff" opacity=".9"/>`;
const CE=(x,y,s='')=>R(x-26,y-12,14,24,'#c2703d')+R(x-12,y-12,38,24,'#1f2937')+R(x-26,y-12,52,7,'#fff','opacity=".28"')+R(x+26,y-5,5,10,'#94a3b8')+T(x-19,y+5,'−',15,'middle','#fff')+T(x+15,y+5,'+',15,'middle','#fff')+(s?T(x,y+28,s,12):'');
const PS=(x,y,s='')=>R(x-34,y-20,68,40,'url(#~ps)','rx="6" stroke="#111"')+R(x-22,y-16,44,14,'#07140c','rx="2"')+T(x,y-5,s||'on',10,'middle','#6ef29a')+C(x-14,y+8,5,'#111','stroke="#94a3b8"')+C(x+14,y+8,5,RD,'stroke="#fecaca"');
const MAN=(x,y,p=0,s=1,f='#2563eb')=>G(x,y,s,C(0,-62,11,'#f0c9a0',SK)+P('M0-51V-22','none',f,12)+P(`M0-46L${-18+4*p} ${-32+4*Math.sin(p*6)}M0-46L${18-4*p} ${-32-4*Math.sin(p*6)}`,'none','#f0c9a0',5)+P(`M0-22L${-8-9*Math.sin(p*6)} 0M0-22L${8+9*Math.sin(p*6)} 0`,'none','#334155',6));
const SIT=(x,y)=>R(x-16,y-26,34,6,'#a16207')+LN(x-13,y-20,x-13,y,'#a16207',4)+LN(x+15,y-20,x+15,y,'#a16207',4)+C(x,y-74,11,'#f0c9a0',SK)+P(`M${x} ${y-62}V${y-30}`,'none','#2563eb',12)+P(`M${x} ${y-30}H${x+22}V${y-2}`,'none','#334155',6)+P(`M${x} ${y-56}L${x+16} ${y-42}`,'none','#f0c9a0',5);
const bub=(x,y0,y1,t,k=5,r=3,w=10)=>Array.from({length:k},(_,i)=>{const q=(t*2.2+i/k)%1,X=x+Math.sin(i*2.3+q*5)*w,Y=L(y0,y1,q),z=r*(.7+q*.5);return C(X,Y,z,'#fff',`fill-opacity=".55" stroke="#5b8aa6" stroke-width="1"`)+C(X-z*.3,Y-z*.35,z*.28,'#fff');}).join('');
const stm=(x,y,t,k=3)=>Array.from({length:k},(_,i)=>{const q=(t*1.6+i/k)%1;return P(`M${x-14+i*14} ${n(y-q*26)}q5-6 0-12`,'none',GY,2,`opacity="${n(1-q)}"`);}).join('');
/* pour(x,y,colour,q,side,text,to): the stream falls at x and ends at height "to"; the jug tilts so that its lip is exactly above x */
let pn=0;const pour=(x,y,f,q,r=1,s='',to=0)=>{if(q>=1)return'';const g=r*72*Math.sin(Math.min(1,q*2.4)*1.57),a=g*Math.PI/180,X=x-r*27*Math.sin(Math.min(1,q*2.4)*1.57)-r*2,id='~p'+(pn++),lip=[r*18*Math.cos(a)+22*Math.sin(a),r*18*Math.sin(a)-22*Math.cos(a)],lev=q<.3?L(-8,lip[1],c(q,0,.3)):L(lip[1]+1,lip[1]+22,c(q,.3,.92)),fl=q>.28&&q<.95,end=to||y+72;
 return(fl?`<path d="M${n(X+lip[0])} ${n(y+lip[1])}Q${n(x+r*1)} ${n(y+lip[1]+2)} ${n(x+r*1.5)} ${n(y+lip[1]+14)}V${n(end)}h${-r*3}V${n(y+lip[1]+14)}Q${n(x-r*2)} ${n(y+lip[1]+6)} ${n(X+lip[0])} ${n(y+lip[1]+2)}z" fill="${f}" stroke="#5b7f95" stroke-width=".5"/><ellipse cx="${n(x)}" cy="${n(end)}" rx="8" ry="2" fill="#fff" opacity=".7"/>`:'')+`<g transform="translate(${n(X)} ${n(y)}) rotate(${n(g)})"><clipPath id="${id}"><path d="M-17-21h34V16q0 5-5 5h-24q-5 0-5-5z"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${n(-g)})"><rect x="-60" y="${n(lev)}" width="120" height="90" fill="${f}"/><rect x="-60" y="${n(lev)}" width="120" height="90" fill="url(#~lq)"/></g></g><rect x="-13" y="-16" width="3" height="32" rx="1.5" fill="#fff" opacity=".8"/>${P('M-22-22q4 0 4 4V16q0 6 6 6h24q6 0 6-6V-18q0-4 4-4','none',GS,2.1)}</g>`+(s?T(X-r*4,y-32,s,12):'');};
const cyl=(x,l,f=W,y=190,i='')=>SH(x,24,y)+R(x-14,y-110,28,110,'#fff','opacity=".4"')+(l>0?R(x-13,y-l*100,26,l*100,f)+R(x-13,y-l*100,26,l*100,'url(#~lq)')+`<ellipse cx="${x}" cy="${n(y-l*100)}" rx="13" ry="2.6" fill="#fff" opacity=".5"/>`:'')+i+R(x-10,y-104,2.6,96,'#fff','rx="1.3" opacity=".85"')+P(`M${x-18} ${y-110}q4 0 4 3V${y}h28v-107q0-3 4-3`,'none',GS,2)+R(x-23,y-4,46,5,'#d7e3ea',`stroke="${GS}" rx="2"`)+Array.from({length:9},(_,k)=>LN(x+(k%2?7:2),y-10-k*11,x+13,y-10-k*11,K,1)).join('');
const kn=(x,y,r=0)=>G(x,y,1,P('M0 0l44-6v8q-22 6-44-2z','#cbd5e1')+R(44,-8,30,11,'#7c4a1e',SK),r);
const fcp=(x,y,o=0)=>P(`M${x} ${y}L${x+6-o} ${y-46}M${x+8+o} ${y}L${x+8} ${y-46}`,'none','#64748b',3.4);
const bung=(x,y)=>R(x-13,y-6,26,12,'#8b5e3c',`rx="3" ${SK}`);
const cw=(x,y,f='#fff',w=60)=>{const k=Math.round(w/16),b=w/k;return P(`M${x-w/2} ${y}q-7-10 4-16`+Array.from({length:k},()=>`q${b/2-1}-9 ${b-1} 0`).join('')+'q10 8 1 16z',f,GY,2);};
const seed=(x,y,q=0)=>`<ellipse cx="${x}" cy="${y}" rx="4.5" ry="3" fill="#8a5a2b"/>`+(q>0?P(`M${x} ${y-2}v${n(-22*q)}`,'none','#65a30d',2.6)+(q>.5?P(`M${x} ${n(y-2-22*q)}q-8-6-9 1q6 3 9-1q8-6 9 1q-6 3-9-1`,'#84cc16','#4d7c0f',1.2):''):'');
/* half a plastic bottle, upside down, with layers that follow its walls: [y1,y2,colour,grain size] */
const FB=(x,w,y0,y1,y2,nw,y3,ls)=>{const hw=y=>y<=y1?w:y<=y2?L(w,nw,(y-y1)/(y2-y1)):nw,sh=(a,b,q)=>`M${n(x-hw(a)+1)} ${a}`+(a<y1&&b>y1?`L${n(x-w+1)} ${y1}`:'')+`L${n(x-hw(b)+1)} ${b}H${n(x+hw(b)-1)}`+(a<y1&&b>y1?`L${n(x+w-1)} ${y1}`:'')+`L${n(x+hw(a)-1)} ${a}z`;
 return ls.map(([a,b,f,g,o=1])=>o<=0?'':op(o,`<path d="${sh(a,b)}" fill="${f}"/>`+(g?Array.from({length:Math.round((b-a)*hw((a+b)/2)/(g*g*2.2))},(_,i)=>{const yy=a+g+(Math.abs(Math.sin(i*12.9+a)*4375.5)%1)*(b-a-2*g),xx=x+(Math.abs(Math.sin(i*78.2+b)*4375.5)%1*2-1)*(hw(yy)-g-2);return C(xx,yy,g*(.7+.5*(i%3)/2),i%3?'#fff':'#000',`opacity="${i%3?.3:.2}"`);}).join(''):''))).join('')+`<path d="M${x-w} ${y0}V${y1}L${x-nw} ${y2}V${y3}h${2*nw}V${y2}L${x+w} ${y1}V${y0}z" fill="url(#~gl)" opacity=".8"/>`+P(`M${x-w} ${y0}V${y1}L${x-nw} ${y2}V${y3}M${x+nw} ${y3}V${y2}L${x+w} ${y1}V${y0}`,'none',GS,2.6)+`<ellipse cx="${x}" cy="${y0}" rx="${w}" ry="5" fill="none" stroke="${GS}" stroke-width="1.6"/>`;};
const ION=(x,y,q,f,z=9)=>C(x,y,z,f,'stroke="#fff" stroke-width="1.2"')+T(x,y+2.8,q,q.length>4?6:q.length>3?6.8:7.6,'middle','#fff',800),EL=(x,y)=>C(x,y,5.6,'#fde047','stroke="#a16207" stroke-width="1"')+T(x,y+2.4,'e⁻',7,'middle','#422006',800);
/* electrolysis of copper(II) sulfate: carbon or copper electrodes, with ions in the liquid and electrons in the wires */
const ECL=(t,cu)=>{const l=mix('#3fa3e0',cu?'#3fa3e0':'#a9d8f2',t),H=v=>Math.abs(Math.sin(v)*4375.5)%1,w=cu?[14+7*t,14-7*t]:[14,14];return bk(92,176,118,.8,l)+['142','218'].map((x,i)=>R(+x-w[i]/2,46,w[i],126,cu?'#c2703d':'#334155',cu?'stroke="#7d3b1d"':'stroke="#111"')).join('')+(cu?'':R(133,96,18,78*c(t,.05,.4),'#c2703d',`opacity="${n(c(t,.05,.5))}"`))+P('M142 46V26H158','none','#1f2937',3)+P('M218 46V26H202','none','#dc2626',3)+PS(180,24,'6 V')+
 Array.from({length:cu?7:6},(_,i)=>{const p=(t*1.6+H(i+1))%1;return op(Math.min(1,(1-p)*8,p*8),ION(cu?L(206,154,p):L(106+H(i*3+2)*140,154,p),104+(i*.618%1)*68,'Cu²⁺','#1d4ed8'));}).join('')+Array.from({length:5},(_,i)=>ION(cu?168+(i*.382%1)*34:L(110+H(i+9)*130,176+H(i+9)*26,c(t,0,.7)),108+((i*.618+.3)%1)*64,'SO₄²⁻','#a87900')).join('')+
 (cu?'':bub(232,166,100,t,6,2.6,5))+[0,1].map(i=>{const p=(t*4+i*.5)%1;return EL(L(156,142,Math.min(1,p*2)),L(26,48,Math.max(0,p*2-1)))+EL(L(218,204,Math.max(0,p*2-1)),L(48,26,Math.min(1,p*2)));}).join('');};
/* ready-made scenes for the paperwork steps: write, calculate, plot, repeat */
const rec=(h,rows,bg='')=>t=>{const w=Math.min(300,h.length*88),x=bg?346-w:180-w/2,y=26,rh=24;return(bg?(typeof bg==='function'?bg(t):bg):'')+R(x,y,w,rh*(rows.length+1),'#fff',SK)+R(x,y,w,rh,'#dbeafe',SK)+h.map((s,i)=>T(x+w/h.length*(i+.5),y+16,s,11)).join('')+rows.map((q,j)=>q.map((s,i)=>{const v=i===0?1:c(t*rows.length*1.05,j,j+.7);return op(v,T(x+w/h.length*(i+.5),y+rh*(j+1)+16,s,11.5,'middle',i?'#1d4ed8':K));}).join('')).join('')+h.slice(1).map((_,i)=>LN(x+w/h.length*(i+1),y,x+w/h.length*(i+1),y+rh*(rows.length+1),'#94a3b8',1)).join('')+E(x+w-6,y+rh*(1+rows.length*c(t,0,1))+8,'✏️',22);};
const calc=(...ls)=>t=>R(20,18,320,172,'#fffef6',`rx="12" stroke="#e5b93c" stroke-width="2"`)+ls.map((s,i)=>op(c(t*ls.length*1.05,i,i+.6),T(180,Math.round(104-(ls.length-1)*19+i*38+5),s,s.length>40?12.5:s.length>30?14.5:17,'middle',i===ls.length-1?'#15803d':K,700))).join('');
const plot=(xl,yl,f,o={})=>t=>{const N=o.n||7,X=v=>58+v*280,Y=v=>172-v*146;const F=[f,...(o.f2?[o.f2]:[])],cl=['#d7263d','#2563eb'];return R(20,8,330,196,'#fff',`rx="10" stroke="#cbd5e1"`)+Array.from({length:6},(_,i)=>LN(X(i/5),26,X(i/5),172,'#e2e8f0',1)+LN(58,Y(i/5),338,Y(i/5),'#e2e8f0',1)).join('')+P('M58 20V172H342')+T(200,205,xl,12)+`<text transform="translate(40 100) rotate(-90)" font-size="12" text-anchor="middle" fill="${K}" font-weight="600" font-family="Inter,Arial,sans-serif">${yl}</text>`+F.map((g,k)=>{const pts=Array.from({length:N},(_,i)=>i/(N-1));const m=Array.from({length:41},(_,i)=>i/40).filter(v=>v<=c(t,.6,1)*1.001);return pts.map((v,i)=>t*1.7*N>i?P(`M${n(X(v)-4)} ${n(Y(g(v))-4)}l8 8m0-8l-8 8`,'none',cl[k],2.4):'').join('')+(t>.6&&!o.pts?P('M'+m.map(v=>n(X(v))+' '+n(Y(g(v)))).join('L'),'none',cl[k],2,'opacity=".75"'):'')+(o.names?(o.at?T(X(o.at[k]),Y(g(o.at[k]))+(k?20:-10),o.names[k],11.5,k?'start':'middle',cl[k]):T(X(1)-4,Y(g(1))-9,o.names[k],11.5,'end',cl[k])):'');}).join('')+(o.x?o.x(t,X,Y):'');};
const rep=(k,bg)=>t=>bg(((t*k)%1)||(t>=1?1:0))+R(292,8,60,26,'#fff7d6',`rx="13" stroke="#e5b93c"`)+T(322,26,`${Math.min(k,Math.floor(t*k)+1)} of ${k}`,13);
const vals=(L0,bg)=>Object.assign(t=>{const i=Math.min(L0.length-1,Math.floor(t*L0.length));return bg(i,L0[i],t>=1?1:(t*L0.length)%1)+L0.map((v,k)=>R(8+k*(344/L0.length),6,344/L0.length-6,22,k===i?'#fde68a':k<i?'#dcfce7':'#fff',`rx="8" stroke="#cbd5e1"`)+T(8+k*(344/L0.length)+(344/L0.length-6)/2,21,v,L0.length>5?10.5:12)).join('');},{slow:1});
const A={
'b1-onion':(()=>{const cells=(x,y,w,h,s,st=1)=>Array.from({length:Math.ceil(h/(26*s))+1},(_,r)=>Array.from({length:Math.ceil(w/(70*s))+2},(_,k)=>{const X=x+(k-(r%2?.5:1))*70*s,Y=y+r*26*s;return`<path d="M${n(X)} ${n(Y+3*s)}q${n(2*s)}-${n(3*s)} ${n(8*s)}-${n(3*s)}h${n(54*s)}q${n(6*s)} 0 ${n(8*s)} ${n(4*s)}v${n(18*s)}q-${n(2*s)} ${n(4*s)}-${n(8*s)} ${n(4*s)}h-${n(54*s)}q-${n(6*s)} 0-${n(8*s)}-${n(4*s)}z" fill="${st?'#fbeac4':'#fbfaf4'}" stroke="${st?'#a8732b':'#b9b7a6'}" stroke-width="${n(2.4*s)}"/><ellipse cx="${n(X+(20+((r*7+k*5)%4)*9)*s)}" cy="${n(Y+(9+(r*k)%3*3)*s)}" rx="${n(5.4*s)}" ry="${n(4.4*s)}" fill="${st?'#8a4a12':'#d9d6c4'}"/>`;}).join('')).join('');
 const MICR=(x,k=0)=>`<path d="M${x-46} 190h96v-10q-4-8-16-8h-64q-12 0-16 8z" fill="#2f3b46" stroke="#111"/><path d="M${x+30} 172q34-40 8-96l-18 6q16 44-10 90z" fill="#3b4956" stroke="#111"/>`+R(x-34,128,70,8,'#1f2937','rx="2"')+R(x-20,124,44,4,'#cfe6f3',`stroke="${GS}"`)+G(x,L(0,3,k),1,R(-9,26,18,58,'#e8edf2','rx="4" stroke="#475569"')+R(-7,18,14,12,'#1f2937','rx="2"')+R(-16,82,34,8,'#475569','rx="3"')+R(-6,90,10,k>1?30:22,'#94a3b8','stroke="#374151"')+R(9,90,8,14,'#94a3b8','stroke="#374151"'))+C(x+42,118,11,'#64748b','stroke="#111"')+C(x+42,118,5,'#94a3b8')+C(x+44,146,7,'#64748b','stroke="#111"')+`<path d="M${x-10} 158h22l-4-20h-14z" fill="#fff3a8" opacity=".9"/>`+C(x+1,162,8,'#fde68a','stroke="#a16207"');
 const VIEW=(x,y,r,s,t,b=0)=>{const id='~v'+(pn++);return`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r+7}" fill="#111827"/><g clip-path="url(#${id})"><rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="#fffdf4"/><g style="filter:blur(${n(b)}px)">${cells(x-r,y-r,2*r,2*r,s)}</g></g>`;};
 return[
 t=>`<path d="M60 176q-14-90 70-96q84 6 70 96z" fill="#f3e3c6" stroke="#b08a4a" stroke-width="2"/>`+[0,1,2,3].map(i=>P(`M${74+i*12} 174q-8-${70-i*12} ${56-i*12}-${78-i*12}q${64-i*12} ${8} ${56-i*12} ${78-i*12}`,'none','#c9a566',1.6)).join('')+G(L(128,226,c(t,.2,.8)),L(112,62,c(t,.2,.8)),1,`<path d="M-26 10Q0-${n(8+14*c(t,.2,.6))} 40-2l4 34Q4 26-20 42z" fill="#fff" fill-opacity=".75" stroke="#c3b88f"/>`)+fcp(L(160,268,c(t,.2,.8)),L(110,60,c(t,.2,.8)),2),
 t=>G(0,24,1,R(70,150,220,16,'#e3f1f8',`stroke="${GS}" rx="2"`)+`<ellipse cx="180" cy="${n(L(60,150,c(t,0,.35)))}" rx="42" ry="6" fill="#fffdf2" stroke="#c3b88f"/>`+op(c(t,.5,.75),`<ellipse cx="180" cy="149" rx="50" ry="8" fill="${IO}" opacity=".8"/>`)+dp(180,L(40,96,c(t,.3,.45)),IO,c(t,.45,.7))),
 t=>G(0,16,1,R(60,160,240,14,'#e3f1f8',`stroke="${GS}" rx="2"`)+`<ellipse cx="180" cy="159" rx="${n(L(46,62,c(t,.4,.8)))}" ry="6" fill="${IO}" opacity=".75"/>`+G(126,157,1,R(0,-3,108,4,'#cfe9f6',`stroke="${GS}"`),-34*(1-c(t,.1,.75)))+op(1-c(t,.75,.9),G(L(222,240,c(t,.1,.75)),L(96,150,c(t,.1,.75)),1,LN(0,0,40,-46,'#64748b',2.4)+R(34,-66,8,26,'#8b5e3c','rx="3" transform="rotate(41 38 -52)"')))+op(c(t,.8,.95),R(236,146,46,16,'#fff',SK))),
 t=>MICR(96,t*.6)+VIEW(262,100,68,.42,t,5*(1-c(t,.3,.9)))+LB(172,8,'×40 low power'),
 t=>MICR(96,1.4)+VIEW(262,100,68,1.15,t,5*(1-c(t,.3,.9)))+LB(170,8,'×400 high power'),
 t=>R(24,10,190,176,'#fff',SK)+[0,1].map(i=>P(`M44 ${52+i*52}q2-5 8-5h136q8 0 8 6v36q0 6-8 6h-136q-8 0-8-6z`,'none','#111',2,`stroke-dasharray="400" stroke-dashoffset="${n(400*(1-c(t,i*.25,i*.25+.45)))}"`)+op(c(t,.3+i*.25,.45+i*.25),`<ellipse cx="${92+i*50}" cy="${68+i*52}" rx="9" ry="7" fill="none" stroke="#111" stroke-width="1.8"/>`)).join('')+E(L(60,196,c(t,0,.7)),L(60,160,c(t,0,.7)),'✏️',22)+op(c(t,.7,1),AR(120,176,196,176,RD)+AR(120,176,44,176,RD)+T(286,70,'magnification =',12.5)+T(286,94,'drawing length',12.5)+LN(236,102,336,102)+T(286,120,'real length',12.5))];})(),
'c3-mgo':(()=>{const cru=(x,y,lid=0,i='',hot=0)=>`<path d="M${x-24} ${y-34}h48l-8 30q-2 4-6 4h-20q-4 0-6-4z" fill="url(#~pc)" stroke="#7d8894" stroke-width="1.5"/>`+(hot?`<path d="M${x-20} ${y-14}h40l-4 10q-2 4-6 4h-20q-4 0-6-4z" fill="#ef4444" opacity="${n(.55*hot)}"/>`:'')+i+G(x-26,y-36,1,`<path d="M0 2q26-10 52 0l-2 3H2z" fill="url(#~pc)" stroke="#7d8894"/>`+C(26,-6,3.6,'#e2e8ee','stroke="#7d8894"'),-lid),
 coil=(x,y,v=0)=>P(`M${x-14} ${y}q4-9 8 0t8 0t8 0t6 0`,'none',v?'#f8fafc':'#aeb9c4',v?5:3.4),
 rig=(t,lift,on=1,v=0,g=0)=>tri(150,96)+P('M118 92L182 92','none','#c9a27a',5)+bun(150,on)+cru(150,92,lift,g?`<circle cx="150" cy="60" r="${n(22*g)}" fill="#fff" opacity="${n(.85*g)}"/>`:'',on?c(t,.1,.5):0);return[
 t=>BL(180,t>.5?'24.30 g':'0.00 g',G(0,L(-90,0,c(t,0,.45)),1,cru(0,0))),
 t=>t<.5?G(0,0,1,R(70,96,150,12,'#94a3b8')+R(L(80,170,Math.abs(Math.sin(t*22))),86,46,16,'#d9b26f',SK)):BL(180,t>.8?'24.54 g':'24.30 g',G(0,L(-60,-20,c(t,.5,.7)),1,op(1-c(t,.72,.78),coil(0,0)))+cru(0,0)),
 t=>rig(t,0),
 t=>{const l=22*Math.sin(Math.min(1,(t*2)%1)*3.14);return rig(1,l,1,0,l/30)+P(`M${n(176+l*.1)} ${n(50-l*.6)}L250 20M${n(178+l*.1)} ${n(54-l*.6)}L254 28`,'none','#64748b',3.4)+op(l/22,stm(176,50,t,3)+[0,1,2].map(i=>AR(108,26+i*12,132,36+i*8,'#2563eb',2)).join(''));},
 t=>t<.5?R(110,182,140,8,'#d9d2c4','stroke="#8a8270"')+cru(180,182,0,'',1-t*2)+SW(290,90,t*2,'cool first'):BL(180,t>.7?'24.70 g':'0.00 g',G(0,L(-70,0,c(t,.5,.65)),1,cru(0,0))),
 rec(['weighing','mass / g'],[['empty','24.30'],['+ magnesium','24.54'],['after heating 1','24.68'],['after heating 2','24.70'],['after heating 3','24.70 ✓']])];})(),
'c5-temp':(()=>{const cup=(x,l,f,i='',lid=0)=>bk(x-46,92,84,0,W)+`<path d="M${x-34} 98h68l-9 82q-1 6-6 6h-38q-5 0-6-6z" fill="#fff" stroke="#b8c2cb" stroke-width="2"/>`+(l>0?`<path d="M${n(x-34+9*(1-l)*.95)} ${n(186-84*l)}h${n(68-18*(1-l)*.95)}l${n(-9*l)} ${n(80*l)}q-1 4-5 4h-${n(38)}q-4 0-5-4z" fill="${f}" opacity=".85"/>`:'')+i+(lid?R(x-38,92,76,8,'#e2e8ee','rx="3" stroke="#94a3b8"'):'');return[
 t=>cup(180,.5*c(t,.2,.9),'#dcebf4')+pour(180,58,'#dcebf4',t,1,'25 cm³',150),
 t=>cup(180,.5,'#dcebf4')+TH(180,20,142,.3)+LB(290,60,'21.0 °C'),
 t=>cup(180,.5+.15*c(t,.1,.5),mix('#dcebf4','#cfe0ea',t),bub(176,178,140,t*c(t,.3,.5),5,2.4,16),t>.65)+(t<.55?pour(180,58,'#e3edf4',c(t,0,.55),1,'second liquid',130):TH(180+5*Math.sin(t*40),20,142,L(.3,.5,c(t,.55,1)))),
 t=>cup(180,.65,'#cfe0ea','',1)+TH(180,20,142,L(.5,.62,c(t,0,.6)))+LB(290,60,`${(21+6.5*c(t,0,.6)).toFixed(1)} °C`)+op(c(t,.7,1),LB(300,92,'highest')),
 vals(['acid + alkali','CuSO₄ + Zn','citric acid','acid + Mg'],(i,v,q)=>cup(180,.6,['#dcebf4','#8cc4ea','#eef3f0','#dcebf4'][i],bub(176,176,132,q,[0,3,9,9][i],2.6,18))+TH(180,34,128,L(.4,[.65,.85,.15,.8][i],q))+LB(296,90,['+6.5 °C','+11.0 °C','−6.0 °C','+9.0 °C'][i])),
 t=>P('M60 110H330')+P('M60 20V190')+[['acid + alkali',6.5],['CuSO₄ + Zn',11],['citric acid',-6],['acid + Mg',9]].map(([s,v],i)=>{const h=v*7*c(t*4,i,i+.9);return R(80+i*62,h>0?110-h:110,40,Math.abs(h),v>0?'#ef4444':'#2563eb')+T(100+i*62,v>0?124:104,s,9.5)+op(c(t,.8,1),T(108+i*62,v>0?100-v*3.5+8:112-v*3.5+8,(v>0?'+':'−')+Math.abs(v),12,'middle','#fff'));}).join('')+T(36,60,'°C',12)];})(),
'c6-marble':(()=>{const syr=(v,x=196,y=50)=>R(x,y,140,28,'#fff',`rx="3" fill-opacity=".6" stroke="${GS}" stroke-width="2.2"`)+R(x+2,y+2,v*1.2,24,'#e6eef4')+Array.from({length:13},(_,i)=>LN(x+6+i*10,y,x+6+i*10,y+(i%5?6:10),K,1)).join('')+R(x+2+v*1.2,y+1,7,26,'#1f2937','rx="2"')+R(x+9+v*1.2,y+10,Math.min(120,350-x-9-v*1.2),8,'#94a3b8'),chips=(k,s)=>Array.from({length:k},(_,i)=>`<path transform="translate(${n(64+(i*37)%50)} ${n(182-Math.floor(i/6)*s*.8)}) scale(${s/10})" d="M-5-6l7-2 5 5-2 7-9 1-4-5z" fill="#f3f1ea" stroke="#8d8a7e" stroke-width="1.2"/>`).join(''),
 rig=(t,v,k,s,q=1)=>fk(90,.5,'#dcebf4',chips(k,s)+bub(90,178,162,t*2,q,2.6,20))+bung(90,100)+P('M90 96V64H196','none','#7aa7c7',6)+P('M90 96V64H196','none','#e6f3fa',2.4)+syr(v);return[
 t=>fk(180,.5*c(t,.2,.9),'#dcebf4')+pour(180,58,'#dcebf4',t,1,'25 cm³ of acid',160),
 t=>BL(180,(5*Math.min(1,Math.floor(t*6)/5)).toFixed(2)+' g',Array.from({length:Math.floor(t*6)},(_,i)=>`<path transform="translate(${-24+i*11} -7) scale(1.2)" d="M-5-6l7-2 5 5-2 7-9 1-4-5z" fill="#f3f1ea" stroke="#8d8a7e"/>`).join(''))+T(276,90,'5 g of large chips',13),
 t=>fk(90,.5,'#dcebf4',G(0,L(-110,0,c(t,0,.35)),1,chips(5,14))+(t>.35?bub(90,178,162,t*2,7,2.6,20):''))+P('M90 96V64H196','none','#7aa7c7',t>.55?6:0)+G(0,L(-60,0,c(t,.4,.6)),1,bung(90,100))+op(c(t,.5,.6),P('M90 96V64H196','none','#7aa7c7',6)+syr(4))+SW(300,130,c(t,.6,1)*.3,'start at once'),
 t=>rig(t,75.4*(1-Math.exp(-5*t)),5,14,t<.9?7:3)+SW(290,130,(t*6)%1,'every 20 s')+LB(200,24,`${Math.round(75.4*(1-Math.exp(-5*t)))} cm³`),
 t=>rig(t,75*(1-Math.exp(-11*t)),16,7,t<.6?16:4)+SW(290,130,(t*6)%1,'every 20 s')+LB(200,24,`${Math.round(75*(1-Math.exp(-11*t)))} cm³`),
 plot('time / s','volume of gas / cm³',v=>.85*(1-Math.exp(-11*v)),{f2:v=>.85*(1-Math.exp(-5*v)),names:['small chips','large chips'],at:[.55,.24],n:7})];})(),
'c6-thio':(()=>{const X=(o=1,x=180)=>R(x-70,182,140,8,'#fff','stroke="#94a3b8"')+`<path d="M${x-12} 183l24 6M${x+12} 183l-24 6" stroke="#111" stroke-width="3" opacity="${o}"/>`,top=(q,x=290,y=90)=>C(x,y,46,'#fff',`stroke="${GS}" stroke-width="3"`)+`<path d="M${x-20} ${y-20}l40 40M${x+20} ${y-20}l-40 40" stroke="#111" stroke-width="8"/>`+C(x,y,44,mix('#eef4f6','#f1e6a4',q),`opacity="${n(.15+.85*q)}"`)+T(x,y+64,'view from above',11.5);return[
 t=>X()+fk(180,.5*c(t,.2,.8),'#eaf3f7','',182)+pour(180,50,'#eaf3f7',t,1,'50 cm³',150),
 t=>X()+fk(180+(t>.6?4*Math.sin(t*50):0),.5+.03*c(t,.2,.5),mix('#eaf3f7','#f0ecd0',c(t,.6,1)),'',182)+pour(180,50,'#dcebf4',c(t,0,.55),1,'5 cm³ of acid',140)+SW(300,80,c(t,.6,1)*.3,'start'),
 t=>X(1,110)+fk(110,.53,mix('#eef0dc','#efe3a0',t),'',182)+E(110,56,'👁️',30)+AR(110,64,110,96,'#2563eb')+top(t*t)+SW(214,60,t,Math.round(24*t)+' s',22),
 t=>`<path d="M196 150h150v32q0 8-8 8H204q-8 0-8-8z" fill="#dfe6ec" stroke="#64748b" stroke-width="2"/>`+P('M352 44H300q-12 0-12 12v10','none','#64748b',10)+P('M352 44H300q-12 0-12 12v10','none','#cbd5e1',6)+R(322,28,8,14,'#64748b')+R(314,24,24,6,'#64748b','rx="3"')+op(c(t,.55,.65),P('M288 68V'+n(L(96,176,c(t,.6,.8))),'none','#8fd0f2',5))+op(c(t,.2,.26)*(1-c(t,.42,.5)),P('M229 126Q246 128 247 184','none','#efe3a0',7))+G(L(140,288,c(t,.55,.75)),L(110,184,c(t,.55,.75))-30*Math.sin(3.14*c(t,.55,.75)),1,fk(0,.5*(1-c(t,.2,.48)),'#efe3a0','',0),100*c(t,.08,.22)*(1-c(t,.48,.6))),
 vals(['50 cm³','40 + 10','30 + 20','20 + 30','10 + 40'],(i,v,q)=>X()+fk(180,.53,mix('#eaf3f7','#efe3a0',Math.min(1,q*(1-i*.12))),'',182)+LB(300,70,['24 s','30 s','40 s','60 s','120 s'][i])+T(70,80,['no water','+ 10 cm³ water','+ 20 cm³ water','+ 30 cm³ water','+ 40 cm³ water'][i],12)),
 plot('volume of thiosulfate / cm³','1000 ÷ time',v=>.9*v,{n:6})];})(),
'p2-stairs':(()=>{const ST=(o='')=>`<path d="M90 190${Array.from({length:8},()=>'v-17h26').join('')}V190z" fill="url(#~pc)" stroke="#64748b" stroke-width="1.8"/>`+P('M84 140L300 0M84 140V174M300 0V52','none','#8b5e3c',4)+o,on=(q)=>{const k=Math.min(7.6,q*7.6);return[70+k*26+16,190-Math.min(8,Math.floor(k+.6))*17];};return[
 t=>R(130,172,100,18,'#475569','rx="4" stroke="#111"')+R(158,176,44,11,'#07140c')+T(180,185,t>.4?'55.0 kg':'0.0 kg',9.5,'middle','#6ef29a')+MAN(180,L(100,172,c(t,0,.35)),0,1.1)+op(c(t,.6,1),LB(290,80,'55 × 9.8 = 539 N')),
 t=>ST()+op(c(t,.1,.4),RU(64,136,54,1)+AR(102,190,102,174,RD,2)+AR(102,174,102,190,RD,2)+LB(70,96,'one step: 0.17 m'))+op(c(t,.5,.9),AR(322,190,322,56,'#2563eb')+LB(100,16,'20 steps × 0.17 = 3.4 m')),
 t=>{const[x,y]=on(t);return ST(MAN(x,y,1.6*Math.sin(t*22),.8))+SW(44,70,t,`${(8*t).toFixed(1)} s`,26);},
 t=>{const[x,y]=on(Math.min(1,t*1.4));return ST(MAN(x,y,2*Math.sin(t*40),.8,'#dc2626')+[0,1,2].map(i=>LN(x-34,y-40+i*12,x-20,y-40+i*12,GY,2.4)).join(''))+SW(44,70,Math.min(1,t*1.4),`${(4*Math.min(1,t*1.4)).toFixed(1)} s`,26);},
 calc('work done = 539 N × 3.4 m = 1830 J','walking: 1830 ÷ 8.0 = 229 W','running: 1830 ÷ 4.0 = 458 W'),
 rec(['run','time / s','power / W'],[['running 1','4.0','458'],['running 2','4.2','436'],['mean','4.1','447']])];})(),
'b2-sa':[
 t=>R(60,90,130,64,PK,SK)+op(c(t,.1,.3),R(206,122,64,64,PK,SK))+op(c(t,.4,.6),R(284,154,32,32,PK,SK))+op(c(t,.7,.9),R(326,170,16,16,PK,SK))+kn(L(70,170,(t*3)%1),86,-20)+op(c(t,.2,.4),T(238,206,'2 cm',12))+op(c(t,.5,.7),T(300,206,'1 cm',12))+op(c(t,.8,1),T(336,206,'0.5',12))+RU(60,160,130),
 calc('2 cm cube: surface area = 6 × 2 × 2 = 24 cm²','volume = 2 × 2 × 2 = 8 cm³','ratio = 24 : 8 = 3 : 1','1 cm cube → 6 : 1     0.5 cm cube → 12 : 1'),
 t=>[60,160,260].map((x,i)=>bk(x-32,68,80,.55*c(t,i*.3,i*.3+.3),CL)).join('')+(t<.9?pour([60,160,260][Math.floor(t/.3)],56,CL,(t/.3)%1,1,'acid',150):''),
 t=>[60,160,260].map((x,i)=>{const s=[34,22,12][i],q=c(t,i*.25,i*.25+.3);return bk(x-32,68,80,.55,CL)+R(x-s/2,L(30,186-s,q),s,s,PK,SK)+(q<1?fcp(x-4,L(34,186-s,q),2):'');}).join('')+SW(325,56,c(t,.7,1)*.3,'start'),
 t=>[60,160,260].map((x,i)=>{const s=[34,22,12][i],q=c(t*[.55,1.1,3][i],0,1);return bk(x-32,68,80,.55,CL)+R(x-s/2,186-s,s,s,'#f6f0ea',SK)+R(x-s/2*(1-q),186-s/2-s/2*(1-q),s*(1-q),s*(1-q),PK);}).join('')+SW(325,56,t,'time')+T(160,30,'The smallest cube loses its colour first',13),
 rep(3,t=>[60,160,260].map((x,i)=>{const s=[34,22,12][i];return bk(x-32,68,80,.55,CL)+R(x-s/2,186-s,s,s,mix(PK,'#f6f0ea',t*[.7,1.2,3][i]),SK);}).join('')+T(160,40,'fresh cubes, then find the mean time',13))],
'b2-osm':[
 t=>`<ellipse cx="90" cy="120" rx="62" ry="40" fill="#c9a15f" ${SK}/>`+kn(L(60,130,(t*3)%1),92,-15)+Array.from({length:6},(_,i)=>op(c(t*6,i,i+.8),POT(210+(i%2)*66,60+Math.floor(i/2)*26))).join('')+RU(210,140,64)+T(242,176,'5 cm each',13),
 t=>R(30,130,110,10,'#fff',SK)+POT(L(50,226,c(t,.4,.7)),L(116,146,c(t,.4,.7)))+op(1-c(t,.3,.45),R(44,L(84,104,c(t,0,.3)),80,12,'#fff',SK))+T(85,170,'blot dry',13)+BL(256,t>.75?'2.54 g':'0.00 g'),
 t=>[0,.2,.4,.6,.8,1].map((v,i)=>tb(45+i*54,110,.6,mix('#dcebf4','#e9d9a0',v))+R(40+i*54,L(20,120,c(t*6,i,i+.8)),10,50,'#f3dfa0','stroke="#a98a3f"')+T(45+i*54,68,v.toFixed(1),12)).join('')+T(180,30,'sucrose, mol/dm³',13),
 t=>[0,.4,1].map((v,i)=>{const w=10*(1+[.3,0,-.3][i]*t);return tb(60+i*80,110,.6,mix('#dcebf4','#e9d9a0',v))+R(60+i*80-w/2,116,w,56,'#f3dfa0','stroke="#a98a3f"');}).join('')+SW(310,90,t,Math.round(30*t)+' min',30)+T(140,40,'Water moves in or out by osmosis',13),
 t=>tb(60,110,.6,W)+POT(L(40,226,c(t,.1,.7)),L(110,146,c(t,.1,.7)))+R(110,150,80,8,'#fff',SK)+BL(256,t>.75?'2.90 g':'0.00 g')+T(256,100,'final mass',13),
 t=>t<.5?calc('change ÷ starting mass × 100','(2.90 − 2.54) ÷ 2.54 × 100 = +14%')(t*2):plot('sucrose / mol/dm³','change in mass / %',v=>.95-.85*v+.1*v*v,{n:6,x:(t,X,Y)=>LN(58,Y(.6),338,Y(.6),K,2)+T(51,Y(.6)+4,'0',12,'end')+T(336,Y(.6)-6,'0%: mass does not change',11,'end','#0b7a6c')+(t>.6?C(X(.43),Y(.6),5,'none','stroke="#0b7a6c" stroke-width="2.5"'):'')})((t-.5)*2)],
'b3-food':[
 t=>TL(110,130,[t>.55?mix(IO,BB,c(t,.55,.8)):'#e8c98f',t>.55?IO:'#eee'],70)+dp(135,L(60,96,c(t,0,.3)),IO,c(t,.35,.6))+dp(205,L(60,96,c(t,0,.3)),IO,c(t,.35,.6))+op(c(t,.8,1),T(145,172,'starch',13)+T(215,172,'no starch',13)),
 t=>bk(60,130,96,.7,'#d8eefa')+tb(100,96,.55,mix('#3b82f6',t<.7?'#e7b93a':'#b23a1e',c(t,.3,1)),'',178)+tb(150,96,.55,'#3b82f6','',178)+stm(125,88,t)+SW(290,80,t,'5 min',28)+op(c(t,.8,1),T(100,204,'sugar',12)+T(158,204,'no sugar',12))+T(125,30,"Benedict's + heat",13),
 t=>tb(120,110,.55,mix('#7cc0ee','#8b5fbf',c(t,.4,.8)))+tb(230,110,.55,'#7cc0ee')+dp(120,L(40,70,c(t,0,.2)),'#3b82f6',c(t,.2,.45))+dp(230,L(40,70,c(t,0,.2)),'#3b82f6',c(t,.2,.45))+op(c(t,.8,1),T(120,206,'protein',13)+T(230,206,'no protein',13)),
 t=>tb(230,110,.6,mix('#cfe6f5','#ffffff',c(t,.5,.8)))+G(L(90,190,c(t,.2,.45)),L(150,74,c(t,.2,.45)),1,tb(0,70,.5*(1-c(t,.45,.7)),'#f5f0d8','',0),55*c(t,.3,.5))+T(80,40,'food + ethanol, shake',13)+T(230,206,'water',12)+op(c(t,.8,1),LB(306,110,'cloudy = fat')),
 rec(['food','iodine',"Benedict's",'biuret'],[['bread','blue-black','blue','blue'],['glucose','brown','brick-red','blue'],['egg','brown','blue','purple']])],
'b4-temp':[
 t=>tb(180,120,.2+.4*c(t,.1,.6),t<.6?mix(MK,'#cfd8ea',c(t,.3,.5)):mix('#cfd8ea','#4f7fd6',c(t,.7,.95)))+pour(180,36,MK,c(t,0,.35),1,'milk',150)+dp(180,L(20,50,c(t,.55,.65)),'#2563eb',c(t,.65,.85))+T(290,90,'milk + sodium',13)+T(290,108,'carbonate',13)+op(c(t,.8,1),LB(290,140,'turns blue')),
 t=>tb(120,110,.6,'#4f7fd6')+tb(230,110,.18*c(t,.4,.8),'#f2ecd2')+dp(230,L(30,72,c(t,0,.35)),'#efe6bf',c(t,.35,.8))+T(120,206,'milk',12)+T(230,206,'lipase',12)+LB(306,110,'1 cm³'),
 t=>bk(70,170,100,.7,'#d8eefa')+tb(125,96,.55,'#4f7fd6','',180)+tb(185,96,.2,'#f2ecd2','',180)+TH(224,60,110,L(.2,.55,t),'30 °C')+SW(310,120,t,'5 min',28),
 t=>bk(70,170,100,.7,'#d8eefa')+tb(155,96,.55,'#4f7fd6','',180)+G(L(60,128,c(t,.1,.35)),L(110,50,c(t,.1,.35)),1,tb(0,60,.3*(1-c(t,.4,.6)),'#f2ecd2','',0),70*c(t,.25,.4))+SW(310,110,c(t,.6,1)*.3,'start',28),
 t=>bk(70,170,100,.7,'#d8eefa')+tb(155,96,.55,mix('#4f7fd6',MK,t),'',180)+SW(310,100,t,Math.round(110*t)+' s',28)+op(c(t,.9,1),LB(155,40,'colourless: stop the clock')),
 vals(['10 °C','20 °C','30 °C','40 °C','50 °C','60 °C'],(i,v,q)=>bk(70,170,100,.7,mix('#cfe6fb','#fbd5c0',i/5))+tb(155,96,.55,mix('#4f7fd6',MK,q*[.4,.6,.8,1,.7,0][i]),'',180)+SW(310,110,q,'',28))],
'b4-ph':[
 vals(['pH 3','pH 5','pH 7','pH 9','pH 11'],(i,v,q)=>[0,1,2,3,4].map(k=>tb(56+k*62,110,k<i?.3:k===i?.3*q:0,['#f59a8b','#f7c97a','#a8d99b','#8fc6e8','#a79be0'][k])).join('')+dp(56+i*62,70,CL,q)),
 t=>tb(180,120,.35,'#a8d99b',Array.from({length:5},(_,i)=>{const q=c(t*5,i,i+.9);return R(172,L(-10,176-i*7,q),16,5,'#f3dfa0','stroke="#a98a3f"');}).join(''))+T(270,90,'5 equal potato discs',13),
 t=>tb(180,130,.35+.12*c(t,.3,.6),'#a8d99b',[0,1,2].map(i=>R(172,176-i*7,16,5,'#f3dfa0','stroke="#a98a3f"')).join('')+bub(180,170,130,t,6,2.6,7))+dp(180,L(10,50,c(t,0,.25)),CL,c(t,.3,.6))+SW(300,100,c(t,.6,1)*.3,'start',28)+LB(80,90,'peroxide'),
 t=>tb(150,140,.35,'#a8d99b',R(138,L(150,86,c(t,0,.6)),24,L(0,64,c(t,0,.6)),'#fff','stroke="#cbd5e1"'))+op(c(t,.5,.8),RU(172,54,136,1))+SW(300,80,c(t,0,.6),'1 min',28)+op(c(t,.8,1),AR(240,150,240,88)+AR(240,88,240,150)+LB(290,150,'height')),
 vals(['pH 3','pH 5','pH 7','pH 9','pH 11'],(i,v,q)=>[0,1,2,3,4].map(k=>{const h=[6,30,60,46,12][k]*(k<i?1:k===i?q:0);return tb(56+k*62,120,.3,['#f59a8b','#f7c97a','#a8d99b','#8fc6e8','#a79be0'][k],R(44+k*62,150-h,24,h,'#fff','stroke="#cbd5e1"'));}).join(''))],
'b5-starch':[
 t=>LF(180,110,1.6)+G(L(330,180,c(t,.1,.5)),110,1,R(-26,-40,40,80,'#1f2937',SK))+lamp(320,40,c(t,.6,.8))+T(80,40,'1–2 days in light',13),
 t=>LF(190,110,1.6,'#f6f3dc',P('M-24 0Q0-22 26 0Q0 22-24 0z',GN,'none',0))+lamp(330,60,c(t,.2,.6))+T(80,40,'white edge: no chlorophyll',12.5),
 t=>fk(90,.15,'#dcebf4',LF(90,162,.4))+fk(250,.15,W,LF(250,162,.4))+LB(90,30,'sodium hydroxide')+LB(250,30,'water')+op(c(t,.4,.8),T(90,70,'no CO₂',13,'middle',RD)+T(250,70,'CO₂',13,'middle','#15803d')),
 t=>tri(180)+bun(180)+bk(145,70,66,.75,'#d8eefa',LF(180,L(20,84,c(t,.1,.4)),.6,mix(GN,'#6b8f3c',t)),109)+stm(180,38,t)+SW(310,90,t,'30 s',28),
 t=>bk(100,120,90,.7,'#d8eefa')+tb(160,100,.6,mix('#e8f3e0','#7fbf6a',t),LF(160,140,.34,mix('#6b8f3c','#eef0c8',t),'',90),182)+bun(300,0)+NO(300,110,c(t,0,.2))+T(300,86,'flame off',13)+stm(130,90,t)+T(160,40,'ethanol becomes green, leaf pale',13),
 t=>R(82,64,196,92,'#fff',`rx="6" ${SK}`)+LF(180,110,1.3,mix('#eef0c8',BB,c(t,.4,.9)))+R(166,84,30,52,mix('#eef0c8','#d29a45',c(t,.4,.9)),'opacity=".95"')+dp(130,60,IO,c(t,.1,.4))+dp(230,60,IO,c(t,.2,.5))+op(c(t,.9,1),T(120,172,'starch',13)+T(184,172,'covered',13))],
'b5-light':[
 t=>bk(110,120,140,.8,'#d8eefa')+G(170,L(60,178,c(t,.1,.7)),1,P('M0 0V-84M0-18l-22-14M0-18l22-14M0-40l-22-14M0-40l22-14M0-62l-18-12M0-62l18-12','none',GN,4))+LB(290,60,'cut end up'),
 t=>bk(40,100,130,.8,'#d8eefa')+P('M90 180V96M90 160l-22-14M90 160l22-14M90 136l-22-14M90 136l22-14','none',GN,4)+lamp(L(330,170,c(t,.1,.5)),110)+RU(140,192,40)+SW(290,60,c(t,.5,1),'wait 2 min')+op(c(t,.5,.7),T(166,186,'10 cm',12)),
 t=>bk(60,120,140,.85,'#d8eefa')+P('M120 180V100M120 160l-22-14M120 160l22-14M120 136l-22-14M120 136l22-14','none',GN,4)+bub(120,98,72,t,3,5,3)+lamp(250,120)+SW(310,60,t,'1 min')+LB(120,30,`count: ${Math.round(28*t)}`),
 vals(['10 cm','20 cm','30 cm','40 cm','50 cm'],(i,v,q)=>bk(30,90,120,.8,'#d8eefa')+P('M75 180V100M75 160l-20-14M75 160l20-14M75 136l-20-14M75 136l20-14','none',GN,4)+bub(75,98,86,q,5-i,4,3)+lamp(150+i*36,120)+RU(120,192,220)),
 t=>bk(60,120,140,.85,'#d8eefa')+P('M120 180V100M120 160l-22-14M120 160l22-14','none',GN,4)+TH(156,50,120,.35,'20 °C')+R(0,0,360,210,'#0f172a',`rx="14" opacity="${n(.45*c(t,.4,.9))}"`)+OK(280,100,c(t,.7,1))+T(280,136,'same temperature',12.5,'middle',t>.6?'#fff':K)],
'b6-amy':[
 t=>TL(50,120,Array.from({length:7},(_,i)=>c(t*7,i,i+.7)>=1?IO:''),36)+dp(68+36*Math.min(6,Math.floor(t*7)),86,IO,(t*7)%1),
 t=>bk(70,170,100,.7,'#fde2cf')+tb(125,96,.5,'#f4f7fb','',180)+tb(185,96,.15,'#f0e6b8','',180)+TH(224,60,110,.6,'37 °C')+T(125,76,'starch',12)+T(185,76,'amylase',12)+SW(316,120,t,'5 min',26),
 t=>bk(70,170,100,.7,'#fde2cf')+tb(155,96,.5,'#f2f0da','',180)+G(L(60,128,c(t,.1,.35)),L(110,50,c(t,.1,.35)),1,tb(0,60,.3*(1-c(t,.4,.6)),'#f0e6b8','',0),70*c(t,.25,.4))+SW(310,110,c(t,.6,1)*.3,'start',28),
 t=>TL(50,150,Array.from({length:7},(_,i)=>c(t*7,i,i+.7)>=1?mix(BB,IO,i/5):IO),36)+dp(68+36*Math.min(6,Math.floor(t*7)),110,'#f2f0da',(t*7)%1)+SW(320,56,(t*7)%1,'every 30 s'),
 t=>TL(50,130,[0,1,2,3,4,5,6].map(i=>mix(BB,IO,i/5)),36)+op(c(t,.3,.7),R(228,98,78,64,'none','rx="10" stroke="#16a34a" stroke-width="4"')+LB(266,80,'no starch left: stop'))+T(90,180,'starch',13),
 t=>bun(70,1-c(t,.4,.5))+tb(70,60,.4,'#f0e6b8',bub(70,136,120,t,3,2.4,5),142)+T(70,40,'boil the amylase',13)+AR(130,110,170,110)+TL(180,120,[BB,BB,BB,BB],36)+op(c(t,.5,.9),LB(254,170,'stays blue-black: enzyme destroyed'))],
'b7-pot':[
 t=>R(40,80,280,106,'#cfe6f5',SK)+P(`M180 ${40}V150`,'none','#4d7c0f',6)+LF(150,46,.5,GN,'',20)+LF(212,56,.5,GN,'',160)+kn(L(250,176,c(t,.1,.5)),L(110,142,c(t,.1,.5)),160)+LB(270,60,'cut under water'),
 t=>R(60,150,240,10,W,SK)+R(150,90,24,62,W,SK)+P('M162 92V30','none','#4d7c0f',6)+LF(130,40,.5,GN,'',20)+LF(196,50,.5,GN,'',160)+C(162,90,13*c(t,.2,.6),'#fbbf24','opacity=".8"')+op(c(t,.4,.7),LB(262,92,'petroleum jelly'))+E(L(250,190,c(t,.6,1)),40,'🧻',26),
 t=>R(60,150,240,12,W,SK)+R(90,90,24,62,W,SK)+P('M102 92V30','none','#4d7c0f',6)+LF(70,40,.5,GN,'',20)+LF(136,50,.5,GN,'',160)+bk(275,56,50,.6*c(t,.5,.9),W)+R(L(330,276,c(t,.1,.5)),152,14,8,'#fff','rx="4" stroke="#2b7fb0" stroke-width="2"')+LB(286,120,'one air bubble'),
 t=>R(60,150,250,12,W,SK)+R(90,90,24,62,W,SK)+P('M102 92V30','none','#4d7c0f',6)+LF(70,40,.5,GN,'',20)+LF(136,50,.5,GN,'',160)+R(L(280,210,t),152,14,8,'#fff','rx="4" stroke="#2b7fb0" stroke-width="2"')+RU(140,166,160)+SW(250,60,t,'5 min')+op(c(t,.7,1),AR(286,140,218,140)),
 t=>R(60,150,250,12,W,SK)+R(90,90,24,62,W,SK)+R(170,70,26,50,'#fff',SK)+R(172,L(74,96,c(t,.3,.9)),22,L(44,22,c(t,.3,.9)),W)+R(180,120,6,30,W,SK)+G(183,134,1,R(-14,-3,28,6,RD),90*c(t,0,.3))+R(L(210,284,c(t,.3,.9)),152,14,8,'#fff','rx="4" stroke="#2b7fb0" stroke-width="2"')+LB(250,60,'open the tap: back to start')+P('M102 92V30','none','#4d7c0f',6)+LF(70,40,.5,GN,'',20)+LF(136,50,.5,GN,'',160),
 t=>R(60,150,250,12,W,SK)+R(90,90,24,62,W,SK)+P('M102 92V30','none','#4d7c0f',6)+LF(70+3*Math.sin(t*40),40,.5,GN,'',20)+LF(136+3*Math.sin(t*40),50,.5,GN,'',160)+G(240,60,1,C(0,0,30,'#fff',SK)+[0,1,2].map(i=>G(0,0,1,`<ellipse cx="0" cy="-15" rx="7" ry="13" fill="${GY}"/>`,i*120+t*900)).join('')+LN(0,30,0,60))+R(L(290,180,t),152,14,8,'#fff','rx="4" stroke="#2b7fb0" stroke-width="2"')+LB(300,186,'moves further')],
'b7-stain':[
 t=>P('M120 60V160M132 60V160M144 60V160','none','#a3d977',9)+E(132,58,'🌿',40)+kn(L(230,130,c(t,0,.4)),158,170)+bk(220,80,80,.6,'#d7263d',op(c(t,.6,.9),P('M250 60V180M262 60V180','none','#a3d977',9)+E(256,60,'🌿',34))),
 t=>bk(140,80,80,.6,'#d7263d',P('M170 40V180M182 40V180','none','#a3d977',9))+P(`M170 180V${n(L(160,44,t))}M182 180V${n(L(160,44,t))}`,'none','#d7263d',2.5)+E(176,40,'🌿',36)+E(300,60,'☀️',36)+SW(60,90,t,'1 hour',26),
 t=>P('M40 100H200','none','#a3d977',26)+LN(40,94,200,94,RD,3)+LN(40,106,200,106,RD,3)+kn(L(210,90,t),86,-60)+[0,1,2].map(i=>op(c(t,.2+i*.25,.4+i*.25),C(250+i*34,150,15,'#c9ecab',SK)+[0,1,2,3].map(k=>C(250+i*34+8*Math.cos(k*1.57),150+8*Math.sin(k*1.57),2.6,RD)).join(''))).join(''),
 t=>C(180,110,20,'#c9ecab',SK)+G(L(330,180,c(t,0,.5)),110,1,C(0,0,62,'#eaf4fb','stroke="#475569" stroke-width="6"')+LN(44,44,84,84,'#475569',9)+op(c(t,.5,.7),C(0,0,52,'#c9ecab',SK)+Array.from({length:8},(_,k)=>C(36*Math.cos(k*.785),36*Math.sin(k*.785),6,RD,SK)).join('')))+op(c(t,.7,1),LB(300,30,'dye in the xylem')),
 t=>P('M120 40V186M136 40V186','none','#a3d977',12)+LN(128,186,128,L(186,70,1),RD,4)+op(c(t,.1,.4),RU(158,60,126,1))+op(c(t,.5,.9),AR(200,184,200,70)+LB(260,126,'distance'))],
'b7-hr':[
 t=>SIT(90,190)+P('M170 120h120q20 0 20 16t-20 16H170z','#f0c9a0')+G(L(320,250,c(t,.1,.4)),L(60,112,c(t,.1,.4)),1,P('M0 8V-30M12 8V-30','none','#d9a877',10))+SW(300,50,t,'15 s')+op(c(t,.6,1),LB(180,50,'18 beats × 4 = 72 per min')),
 t=>R(150,160,90,30,'#a16207',SK)+MAN(L(120,195,Math.abs(Math.sin(t*9))),L(190,160,Math.abs(Math.sin(t*9))),t*2)+SW(310,80,t,'3 min',28)+T(70,50,'step up, step down',13),
 t=>P('M100 120h150q20 0 20 16t-20 16H100z','#f0c9a0')+P('M200 128V90M214 128V90','none','#d9a877',11)+E(60,110+3*Math.sin(t*60),'❤️',36+4*Math.sin(t*60))+SW(310,70,t,'15 s')+op(c(t,.6,1),LB(170,60,'at once: 34 beats × 4 = 136')),
 plot('minutes after exercise','heart rate',v=>.15+.8*Math.exp(-3.2*v)),
 rec(['exercise','rest','straight after','back to rest'],[['light','72','104','3 min'],['hard','72','148','7 min']])],
'c1-cool':[
 t=>tri(180)+bun(180)+bk(140,80,70,.75,'#d8eefa',tb(180,64,.5,mix('#ffffff','#f7e8a0',t),'',104)+TH(204,20,70,L(.2,.8,t)),109)+op(c(t,.5,.9),LB(290,60,'80 °C: melted')),
 t=>stand(250,170,-90,54)+G(0,L(40,0,c(t,0,.5)),1,tb(168,110,.45,'#f7e8a0','',150)+TH(168,20,104,.8))+op(1-c(t,.3,.6),bk(130,80,60,.7,'#d8eefa'))+OK(300,120,c(t,.7,1)),
 t=>stand(120,170,60,54)+tb(172,110,.45,'#f7e8a0','',150)+TH(172,20,104,L(.8,.68,t))+SW(290,70,(t*4)%1,'every 30 s',28)+LB(290,150,`${Math.round(L(80,70,t))} °C`),
 t=>stand(120,170,60,54)+tb(172,110,.45,mix('#f7e8a0','#ffffff',c(t,.5,.9)),'',150)+TH(172+(t<.6?5*Math.sin(t*50):0),20,104,.68)+LB(280,90,t<.6?'stir while liquid':'solid: stop stirring'),
 t=>stand(120,170,60,54)+tb(172,110,.45,'#ffffff','',150)+TH(172,20,104,L(.66,.42,t))+LB(270,90,`${Math.round(L(68,50,t))} °C`)+OK(270,130,c(t,.9,1)),
 plot('time / s','temperature / °C',v=>v<.33?.9-.75*v:v<.7?.65:.65-1.1*(v-.7),{n:9})],
'c2-chrom':[
 t=>R(120,20,120,160,'#fff',SK)+LN(130,150,L(130,230,t),150,'#64748b',2.5)+E(L(136,238,t),148,'✏️',24)+op(c(t,.7,1),AR(256,178,256,152)+LB(300,166,'2 cm')),
 t=>R(120,20,120,160,'#fff',SK)+LN(130,150,230,150,'#64748b',2.5)+['#2563eb',RD,'#16a34a','#111'].map((f,i)=>op(c(t*4,i,i+.6),C(144+i*24,150,5,f)+T(144+i*24,172,'ABC?'[i],12))).join('')+G(144+24*Math.min(3,Math.floor(t*4)),144,1,P('M0 0l5-9V-52h-10V-9z','#334155')),
 t=>bk(130,100,120,.12*c(t,.2,.9)+.001,W)+pour(180,44,W,t,1,'water',182)+LN(130,150,230,150,'#94a3b8',1.5,'stroke-dasharray="5 4"')+T(290,154,'baseline height',12)+T(290,184,'1 cm deep',12),
 t=>bk(110,140,140,.12,W)+G(0,L(-80,0,c(t,.1,.6)),1,R(138,58,84,124,'#fff',SK)+LN(144,162,216,162,'#64748b')+['#2563eb',RD,'#16a34a','#111'].map((f,i)=>C(152+i*19,162,4,f)).join(''))+op(c(t,.7,1),R(104,44,152,7,GY,SK))+LB(306,130,'spots above water'),
 t=>bk(110,140,140,.12,W)+R(138,58,84,124,'#fff',SK)+R(139,L(170,74,t),82,L(11,107,t),'#dcebf4')+LN(144,162,216,162,'#64748b')+[['#2563eb',.4],[RD,.75],['#16a34a',.6]].map(([f,v],i)=>C(152+i*19,L(162,162-88*v,t),4.4,f)).join('')+[['#2563eb',.4],[RD,.75]].map(([f,v])=>C(209,L(162,162-88*v,t),4.4,f)).join('')+op(c(t,.9,1),LN(140,74,220,74,'#334155',2)+LB(300,76,'solvent front')),
 t=>R(80,14,100,176,'#fff',SK)+LN(86,170,174,170,'#64748b')+LN(86,30,174,30,'#64748b')+C(130,86,6,RD)+op(c(t,.1,.3),AR(200,170,200,88)+T(222,132,'6 cm',13))+op(c(t,.35,.55),AR(256,170,256,32)+T(280,104,'10 cm',13))+op(c(t,.7,1),LB(262,190,'Rf = 6 ÷ 10 = 0.6'))],
'c2-salt':[
 t=>`<path d="M110 110h140q-10 76-70 76t-70-76z" fill="#e5e7eb" ${SK}/>`+Array.from({length:12},(_,i)=>C(150+(i%6)*11,158+Math.floor(i/6)*10,L(6,2,t),i%3?'#fff':'#b98b4e','stroke="#94a3b8"')).join('')+G(190+14*Math.sin(t*20),148,1,P('M0 0L34-90','none','#9ca3af',14)),
 t=>bk(140,90,100,.6,mix(W,'#d9cda8',c(t,.2,.6)),Array.from({length:7},(_,i)=>C(155+i*11,L(40,182,c(t*2,i*.08,i*.08+.6)),i%2?3:4*(1-c(t,.5,.9)),i%2?'#b98b4e':'#fff')).join(''))+LN(185+16*Math.sin(t*25),170,205+22*Math.sin(t*25),50,'#94c5e8',5)+LB(290,110,'25 cm³ warm water'),
 t=>fk(180,.4*c(t,.2,.9),'#dcebf4')+fun(180,64,'#fff',op(c(t,.2,.5),P('M164 82L180 94L196 82z','#b98b4e','none',0)))+pour(180,30,'#d9cda8',t,1,'',78)+op(c(t,.6,.9),LB(290,80,'sand: residue')+LB(286,160,'salt solution: filtrate'))+(t>.2&&t<.9?LN(180,122,180,150,'#9cc8e6',3):''),
 t=>tri(180)+bun(180,1)+bas(180,L(.9,.45,t),'#dcebf4',110,op(c(t,.7,1),[150,158,204,212].map(x=>R(x,92,6,6,'#fff',SK)).join('')))+stm(180,76,t)+op(c(t,.8,1),LB(296,80,'crystals at the edge')),
 t=>bas(180,L(.45,.08,t),'#dcebf4',186,Array.from({length:7},(_,i)=>R(156+i*7,176-(i%3)*4,L(0,9,t),L(0,9,t),'#fff',SK)).join(''))+E(300,70,'☀️',36)+SW(70,80,t,'1 or 2 days',26),
 t=>R(100,L(60,146,c(t,.3,.6)),160,12,'#fff',SK)+R(100,166,160,12,'#fff',SK)+Array.from({length:8},(_,i)=>R(130+i*13,156,9,9,'#fff',SK)).join('')+op(c(t,.7,1),LB(180,110,'dry salt crystals'))],
'c4-cu':[
 t=>ECL(t,0),
 t=>G(0,0,1,BL(100,t>.4?'5.42 g':'0.00 g',R(-6,-60,12,60,'#c2703d',SK))+T(100,90,'−',20))+BL(250,t>.8?'5.38 g':'0.00 g',op(c(t,.5,.7),R(-6,-60,12,60,'#c2703d',SK)))+op(c(t,.5,.7),T(250,90,'+',20)),
 t=>ECL(t,1)+SW(320,70,t,'20 min')+LB(46,60,'0.5 A'),
 t=>G(L(100,210,c(t,.4,.7)),L(60,100,c(t,.4,.7)),1,R(0,0,12,80,'#c2703d',SK))+op(1-c(t,.35,.45),[0,1,2].map(i=>LN(96+i*8,30+((t*200+i*14)%50),96+i*8,42+((t*200+i*14)%50),'#5fb3ea',3)).join('')+T(60,40,'rinse',13))+BL(216,t>.8?'5.62 g':'0.00 g')+T(300,60,'dry, then weigh',13),
 rec(['electrode','before / g','after / g','change / g'],[['cathode −','5.42','5.62','+0.20'],['anode +','5.38','5.18','−0.20']])],
'c7-titr':[
 t=>stand(120,175,60,40)+R(172,14,16,150,'#fff',SK)+Array.from({length:14},(_,i)=>LN(188,22+i*10,i%5?193:197,22+i*10,K,1)).join('')+R(174,L(150,30,t),12,L(12,132,t),'#dcd0f7')+R(168,164,24,5,K)+P('M176 170h8v14h-8z','#fff')+op(1-c(t,.85,1),P('M168 2L178 14H182L192 2z','#fff'))+LB(272,60,'fill with acid')+op(c(t,.85,1),LB(272,96,'take the funnel out')),
 t=>fk(230,.4*c(t,.4,.9),CL)+G(L(90,230,c(t,.1,.35)),L(120,40,c(t,.1,.35)),1,LN(0,-34,0,60,'#7aa7c7',4)+`<ellipse cx="0" cy="6" rx="9" ry="22" fill="${t>.4?mix('#dcebf4','#ffffff',c(t,.4,.9)):'#dcebf4'}" ${SK}/>`)+LB(80,40,'25.0 cm³'),
 t=>R(130,184,100,7,'#fff',SK)+fk(180,.4,mix(CL,YE,c(t,.2,.8)))+dp(180,60,'#f97316',(t*3)%1||(t>=1?1:0))+LB(290,90,'3 drops')+T(90,176,'white tile',12),
 t=>stand(90,175,86,20)+R(172,4,16,84,'#fff',SK)+Array.from({length:8},(_,i)=>LN(188,10+i*10,i%5?193:197,10+i*10,K,1)).join('')+R(174,L(10,54,t),12,L(76,32,t),'#dcd0f7')+R(168,88,24,5,K)+R(130,184,100,7,'#fff',SK)+(t<.9?LN(180,96,180,122,'#b7a4e8',4):'')+G(4*Math.sin(t*40),0,1,fk(180,.4,t>.88?'#f2994a':YE))+LB(294,110,t>.88?'stop: 23 cm³ (rough)':'fast + swirl'),
 t=>stand(90,175,86,20)+R(172,4,16,84,'#fff',SK)+Array.from({length:8},(_,i)=>LN(188,10+i*10,i%5?193:197,10+i*10,K,1)).join('')+R(174,L(48,52,t),12,L(38,34,t),'#dcd0f7')+R(168,88,24,5,K)+R(130,184,100,7,'#fff',SK)+(t<.9?C(180,L(98,126,(t*6)%1),3.6,'#b7a4e8'):'')+G(3*Math.sin(t*30),0,1,fk(180,.4,t>.9?'#f2994a':YE))+LB(294,110,'drop by drop'),
 rec(['run','start / cm³','end / cm³','volume / cm³'],[['rough','0.2','23.4','23.2'],['1','0.4','23.0','22.6 ✓'],['2','0.1','22.8','22.7 ✓'],['mean','','','22.65']])],
'c7-cuso4':[
 t=>tri(180)+bun(180,.7)+bk(145,70,66,.6,CL,'',109)+TH(200,20,76,L(.2,.6,t))+LB(296,70,'warm, do not boil'),
 t=>bk(135,90,100,.6,mix(CL,CU,c(t,.1,.8)),op(c(t,.7,1),P('M150 188q30-16 60 0z','#1f2937','none',0)))+LN(185+14*Math.sin(t*25),172,204+20*Math.sin(t*25),50,'#94c5e8',5)+G(L(80,140,c(t,0,.2)),60,1,P('M0 0h34l10 6-10 6H0z',GY)+R(22,-6,14,7,'#1f2937'),25)+Array.from({length:4},(_,i)=>C(176+i*4,L(66,150,(t*3+i/4)%1),2.4,'#1f2937')).join('')+op(c(t,.8,1),LB(290,170,'black powder left over')),
 t=>bas(180,.7*c(t,.2,.9),CU,186)+fun(180,56,'#fff',op(c(t,.2,.5),P('M164 74L180 86L196 74z','#1f2937','none',0)))+pour(180,22,CU,t,1,'',70)+(t>.2&&t<.9?LN(180,114,180,166,CU,3):'')+op(c(t,.7,1),LB(292,100,'clear blue filtrate')),
 t=>tri(180)+bun(180)+bk(140,80,46,.7,'#d8eefa','',109)+bas(180,L(.8,.45,t),'#2f8fd6',78,op(c(t,.7,1),[150,158,206].map(x=>R(x,58,6,6,'#1d6fb8',SK)).join('')))+stm(180,44,t)+op(c(t,.8,1),LB(296,60,'crystals at the edge')),
 t=>bas(180,.45,'#2f8fd6',186,Array.from({length:7},(_,i)=>{const z=L(0,12,c(t*1.4,i*.08,i*.08+.8));return P(`M${156+i*8} ${178-(i%3)*3}l${z/2}-${z}l${z/2} ${z}l-${z/2} ${z/3}z`,'#1d6fb8',K,1.4);}).join(''))+SW(300,80,t,'overnight',28)+T(180,60,'slow cooling = large crystals',13),
 t=>R(100,L(60,146,c(t,.3,.6)),160,12,'#fff',SK)+R(100,166,160,12,'#fff',SK)+Array.from({length:8},(_,i)=>P(`M${130+i*13} 166l5-11l5 11z`,'#1d6fb8',K,1.4)).join('')+op(c(t,.7,1),LB(180,110,'dry blue crystals'))],
'c7-ph':[
 t=>['lemon','milk','water','soap','bleach'].map((s,i)=>tb(56+i*62,100,.35*c(t*5,i,i+.8),['#f5f1c4','#fbf8ee',W,'#e4ecf5','#e9f3ea'][i])+T(56+i*62,72,s,12)).join(''),
 t=>['#e5484d','#d9c84a','#3fae5a','#2f74d0','#6d3fb5'].map((f,i)=>tb(56+i*62,100,.35,mix(['#f5f1c4','#fbf8ee',W,'#e4ecf5','#e9f3ea'][i],f,c(t*5,i,i+.9)))).join('')+dp(56+62*Math.min(4,Math.floor(t*5)),76,'#2f8f4e',(t*5)%1),
 t=>Array.from({length:14},(_,i)=>R(20+i*23,30,22,30,['#d7263d','#e5484d','#ee6a3c','#f39a3a','#f5c542','#e5d84a','#3fae5a','#2f9e8a','#2f8fd0','#2f74d0','#3b5fc4','#4b4fbf','#6d3fb5','#552a9a'][i])+T(31+i*23,76,i+1,11)).join('')+G(L(180,227,c(t,.1,.5)),0,1,tb(0,90,.4,'#2f74d0'))+op(c(t,.6,.9),R(225,26,26,38,'none','stroke="#111" stroke-width="4" rx="4"')+LB(300,120,'pH 10')),
 t=>[['litmus',[RD,'#7c5cc4','#2563eb']],['methyl orange',[RD,YE,YE]]].map(([s,f],k)=>f.map((x,i)=>tb(50+k*170+i*46,96,.4,mix(CL,x,c(t*2,k,k+.8)))).join('')+T(96+k*170,60,s,13)).join('')+T(96,76,'acid · neutral · alkali',11.5)+T(266,76,'acid · neutral · alkali',11.5)],
'c8-halo':[
 t=>[0,1,2].map(i=>tb(90+i*80,110,.3*c(t*3,i,i+.8),CL)).join('')+dp(90+80*Math.min(2,Math.floor(t*3)),70,CL,(t*3)%1)+T(180,206,'potassium chloride solution',13),
 t=>[['chlorine','#e6f0c0'],['bromine','#ee9a3a'],['iodine','#8a4a1f']].map(([s,f],i)=>tb(90+i*80,110,.42,mix(CL,f,c(t*3,i+.3,i+.9)))+dp(90+i*80,64,f,t*3-i>0&&t*3-i<1?t*3-i:0)+T(90+i*80,206,s,12)).join(''),
 t=>R(50,L(200,60,c(t,0,.4)),260,L(0,124,c(t,0,.4)),'#fff',SK)+[['#e6f0c0'],['#ee9a3a'],['#8a4a1f']].map(([f],i)=>tb(90+i*80,110,.42,f)).join('')+E(180,44,'👀',30),
 vals(['KCl','KBr','KI'],(i,v,q)=>[['chlorine',['#e6f0c0','#ee9a3a','#8a4a1f']],['bromine',['#ee9a3a','#ee9a3a','#8a4a1f']],['iodine',['#8a4a1f','#8a4a1f','#8a4a1f']]].map(([s,f],k)=>tb(90+k*80,110,.42,mix(CL,f[i],c(q,.2,.8)))+T(90+k*80,206,'+ '+s,12)).join('')),
 t=>tb(90,110,.42,'#e6f0c0')+T(90,60,'chlorine water',12.5)+AR(130,130,200,130)+tb(250,110,.42,mix(CL,'#ee9a3a',c(t,.2,.7)))+T(250,60,'chlorine + KBr',12.5)+op(c(t,.7,1),LB(180,30,'new colour: bromine was displaced'))],
'b8-hand':[
 t=>['unwashed','water','soap'].map((s,i)=>C(70+i*110,110,46,'#f6eccb',SK)+C(70+i*110,110,40,'#fbf4dc','stroke="#d9c98f"')+op(c(t*3,i,i+.7),T(70+i*110,114,s,12.5))).join('')+E(L(60,320,t),84,'✏️',26),
 t=>`<ellipse cx="180" cy="160" rx="80" ry="20" fill="#fbf4dc" ${SK}/>`+G(100,150,1,`<ellipse cx="80" cy="-6" rx="82" ry="18" fill="#e8f1f8" opacity=".85" ${SK}/>`,-28*c(t,.05,.3)*(1-c(t,.8,1)))+G(L(320,220,c(t,.2,.45)-c(t,.7,.85)),L(70,150,c(t,.2,.45)-c(t,.7,.85)),1,P('M0 0q-6-8 2-12L50-44l14 18L10 4q-6 2-10-4z','#f0c9a0'))+SW(60,60,c(t,.4,.75),'5 s'),
 t=>E(90,80,'🚰',44)+[0,1,2].map(i=>LN(84+i*7,90+((t*160+i*16)%44),84+i*7,102+((t*160+i*16)%44),'#5fb3ea',3)).join('')+E(90,170,'✋',44)+AR(140,130,180,130)+E(210,146,'🧻',36)+AR(236,130,262,130)+C(308,130,40,'#fbf4dc',SK)+op(c(t,.7,1),C(308,130,7,'#f0c9a0',SK)),
 t=>E(80,150,'✋',50)+E(130,130,'🧼',36)+Array.from({length:7},(_,i)=>C(60+i*12+4*Math.sin(t*20+i),110-10*Math.sin(t*9+i),5,'#fff','stroke="#7fb3d5"')).join('')+SW(200,70,t,'20 s',26)+AR(200,140,250,140)+C(304,130,40,'#fbf4dc',SK)+op(c(t,.8,1),C(304,130,7,'#f0c9a0',SK)),
 t=>G(180,L(100,130,c(t,.4,.7)),1,`<ellipse rx="70" ry="16" fill="#fbf4dc" ${SK}/><ellipse cy="-12" rx="74" ry="18" fill="#e8f1f8" opacity=".6" ${SK}/>`+op(c(t,.05,.2),R(-76,-6,16,26,'#fde68a','opacity=".9"'))+op(c(t,.2,.35),R(60,-6,16,26,'#fde68a','opacity=".9"')),180*c(t,.4,.7))+R(60,40,240,146,'none','rx="10" stroke="#64748b" stroke-width="4"')+LB(110,66,'25 °C')+SW(250,76,t,'2 days'),
 t=>[22,14,4].map((k,j)=>C(70+j*110,110,46,'#fbf4dc',SK)+Array.from({length:k},(_,i)=>C(70+j*110+34*Math.sqrt((i+.5)/k)*Math.cos(i*2.4),110+34*Math.sqrt((i+.5)/k)*Math.sin(i*2.4),3.6*c(t*1.6,0,1),'#c9a227','stroke="#8a6d1a"')).join('')+op(c(t,.6,1),T(70+j*110,176,`${k} colonies`,13))).join('')+T(180,36,'keep the lids closed',13,'middle',RD)],
'b8-model':[
 t=>Array.from({length:60},(_,i)=>C(40+(i%12)*25,50+Math.floor(i/12)*30,8,i===27&&t>.4?RD:'#7fb3e6',SK)).join('')+op(c(t,.5,.9),LB(180,200,'1 infected, 0% vaccinated')),
 t=>Array.from({length:60},(_,i)=>{const d=Math.hypot(i%12-3,Math.floor(i/12)-2);return C(40+(i%12)*25,50+Math.floor(i/12)*30,8,d<t*11&&(i*7)%10<8?RD:'#7fb3e6',SK);}).join('')+LB(180,200,`ill: ${Math.round(48*t)} of 60`),
 rec(['run','number ill'],[['1','49'],['2','46'],['3','51'],['4','47'],['5','47'],['mean','48']]),
 vals(['20%','40%','60%','80%'],(k,v,q)=>Array.from({length:60},(_,i)=>{const vac=(i*37)%100<(k+1)*20;const d=Math.hypot(i%12-3,Math.floor(i/12)-2);return C(40+(i%12)*25,52+Math.floor(i/12)*30,8,vac?'#86d19a':d<q*11*[.9,.65,.4,.16][k]?RD:'#7fb3e6',SK);}).join('')+T(180,204,'green = vaccinated',12)),
 t=>E(80,90,'🧼',40)+E(80,160,'😷',40)+Array.from({length:35},(_,i)=>C(150+(i%7)*28,60+Math.floor(i/7)*28,8,Math.hypot(i%7-3,Math.floor(i/7)-2)<t*2?RD:'#7fb3e6',SK)).join('')+LB(230,30,'hygiene on: fewer ill'),
 plot('% vaccinated','mean number ill',v=>.92-.35*v-.45*v*v,{n:5})],
'p3-rad':[
 t=>[['#23262d','black'],['#e8edf2','silver']].map(([f,s],i)=>R(80+i*120,100,76,86,f,SK)+T(118+i*120,206,s,12.5)+op(c(t,.7,.95),R(76+i*120,92,84,9,'#6b7280',SK))).join('')+pour(t<.5?118:238,50,'#c9e4f5',t<1?(t*2)%1:1,1,'hot water',120)+LB(310,60,'200 cm³ each'),
 t=>[['#23262d',.35],['#e8edf2',.6]].map(([f,v],i)=>TH(118+i*110,14,96,L(.85,v,t))+R(80+i*110,110,76,76,f,SK)+R(76+i*110,102,84,9,'#6b7280',SK)).join('')+SW(320,80,(t*5)%1,'every 2 min'),
 plot('time / min','temperature / °C',v=>.1+.8*Math.exp(-1.6*v),{f2:v=>.1+.8*Math.exp(-.7*v),names:['black','silver'],n:6}),
 t=>[['#23262d'],['#e8edf2']].map(([f],i)=>R(80+i*120,100,76,86,f,SK)).join('')+pour(t<.5?118:238,50,'#8cc4ea',t<1?(t*2)%1:1,1,'cold water',120)+LB(310,60,'cold water now'),
 t=>[['#23262d',.75,70],['#e8edf2',.4,254]].map(([f,v,x],i)=>TH(x+20,30,86,L(.2,v,t))+R(x-14,110,66,76,f,SK)).join('')+R(168,110,26,76,'#f97316',SK)+[0,1,2].map(i=>AR(164,124+i*22,L(160,134,(t*3+i/3)%1),124+i*22,RD,2)+AR(198,124+i*22,L(202,230,(t*3+i/3)%1),124+i*22,RD,2)).join('')+T(181,60,'same distance',12.5)],
'p3-cond':[
 t=>['#c2703d','#cbd5e1','#64748b','#bfe3f7'].map((f,i)=>R(40,40+i*36,200,10,f,SK)+T(20,49+i*36,['Cu','Al','Fe','glass'][i],11.5)+op(c(t*4,i,i+.7),C(228,52+i*36,5,'#fff3c4','stroke="#d4a72c"')+P(`M228 ${54+i*36}v14M222 ${54+i*36}h12`,'none',K,2.4))).join('')+LB(306,60,'pin + wax'),
 t=>tri(120,110)+bun(120,0)+['#c2703d','#cbd5e1','#64748b','#bfe3f7'].map((f,i)=>P(`M${100+i*4} ${106-i}L${L(330,290,c(t,0,.6))-i*4} ${[40,70,100,128][i]}`,'none',f,8)).join('')+T(90,60,'ends together',13),
 t=>tri(120,110)+bun(120,c(t,.1,.4))+['#c2703d','#cbd5e1','#64748b','#bfe3f7'].map((f,i)=>P(`M${100+i*4} ${106-i}L${290-i*4} ${[40,70,100,128][i]}`,'none',f,8)+P(`M${286-i*4} ${[46,76,106,134][i]}v12`,'none',K,3)).join('')+SW(330,170,c(t,.4,1)*.4,'',18),
 t=>['#c2703d','#cbd5e1','#64748b','#bfe3f7'].map((f,i)=>{const q=c(t,[.15,.35,.65,2][i],[.3,.5,.8,3][i]);return R(40,40+i*36,200,10,f,SK)+R(40,40+i*36,200*c(t*[4,2.4,1.4,.25][i],0,1),10,'#ef4444','opacity=".45"')+T(20,49+i*36,['Cu','Al','Fe','glass'][i],11.5)+P(`M${n(228-q*(60-i*20))} ${n(L(54+i*36,172,q))}v14M${n(222-q*(60-i*20))} ${n(L(54+i*36,172,q))}h12`,'none',K,2.6);}).join('')+SW(310,80,t,'time each pin',28),
 rec(['rod','run 1 / s','run 2 / s','mean / s'],[['copper','42','44','43'],['aluminium','71','69','70'],['iron','165','171','168'],['glass','no fall','no fall','–']])],
'p3-heat':[
 t=>bk(130,100,110,.5,'#e6f3fb',Array.from({length:9},(_,i)=>R(138+(i%5)*17,L(-20,150+(i%3)*11,c(t*2,i*.08,i*.08+.7)),15,13,'#f8fdff','stroke="#8fc3e0" rx="3"')).join(''))+op(c(t,.6,.9),TH(216,40,130,.12,'0 °C')),
 t=>tri(170)+bun(170)+bk(130,80,66,.6,W,Array.from({length:5},(_,i)=>R(136+i*14,66,12*(1-t),11*(1-t),'#f8fdff','stroke="#8fc3e0"')).join(''),109)+TH(196,16,82,L(.12,.35,t))+LN(150+8*Math.sin(t*25),96,140+12*Math.sin(t*25),20,'#94c5e8',5)+SW(310,80,(t*4)%1,'every minute'),
 t=>bk(130,100,110,.55,W,Array.from({length:6},(_,i)=>R(138+i*15,128,14*(1-t),13*(1-t),'#f8fdff','stroke="#8fc3e0"')).join(''))+TH(216,40,130,.12,'0 °C')+op(c(t,.85,1),LB(180,30,'all melted: write the time')),
 t=>tri(170)+bun(170)+bk(130,80,66,.65,W,bub(170,104,68,t,9,4,28),109)+TH(196,16,82,.9,'100 °C')+stm(150,38,t)+SW(320,130,t,'3 min boiling'),
 plot('time / min','temperature / °C',v=>v<.22?.06:v<.68?.06+(v-.22)*1.85:.91,{n:9})],
'c9-acid':[
 t=>[0,1,2,3].map(i=>tb(70+i*72,110,.45*c(t*4,i,i+.8),CL)).join('')+(t<1?pour(70+Math.floor(t*4)*72,40,CL,(t*4)%1,1,'',150):'')+T(180,206,'5 cm³ of acid in each',12.5),
 t=>[['Mg','#d7dde3'],['Zn','#9aa5b1'],['Fe','#6b7280'],['Cu','#c2703d']].map(([s,f],i)=>tb(70+i*72,110,.45,CL,R(65+i*72,L(20,162,c(t,.2,.6)),10,18,f,SK))+T(70+i*72,206,s,13)).join('')+SW(330,40,c(t,.6,1)*.3,'',18),
 t=>[['Mg','#d7dde3',14],['Zn','#9aa5b1',7],['Fe','#6b7280',3],['Cu','#c2703d',0]].map(([s,f,k],i)=>tb(70+i*72,110,.45,CL,R(65+i*72,162,10,18*(1-(i===0?.7*t:0)),f,SK)+(k?bub(70+i*72,164,138,t*(1+k/8),k,2.4,8):''))+T(70+i*72,206,s,13)).join('')+SW(330,40,t,'',18),
 t=>tb(150,120,.4,CL,bub(150,176,146,t,8,2.4,8))+G(L(300,170,c(t,.1,.5)),L(40,58,c(t,.1,.5)),1,LN(0,0,70,-14,'#b98b4e',5)+flame(-2,6,.6))+op(c(t,.55,.65)-c(t,.85,1),C(154,58,26,'#fde047','opacity=".8"'))+op(c(t,.55,.7),LB(250,110,'“pop” = hydrogen')),
 t=>[['Mg','#d7dde3'],['Zn','#9aa5b1'],['Fe','#6b7280'],['Cu','#c2703d']].map(([s,f],i)=>op(c(t*4,i,i+.7),R(50+i*70,60+i*24,56,120-i*24,f,SK)+T(78+i*70,50+i*24,s,15))).join('')+T(180,206,'most reactive → least reactive',12.5)],
'c1-ions':(()=>{const D=(q=0,wt=1,l=1,r=1,bg='')=>R(40,24,280,168,'#fff','rx="8" stroke="#cbd5e1"')+C(180,108,78,wt?'#e3f1fa':'#f8fafc',`stroke="${GS}" stroke-width="3"`)+C(180,108,73,'none','stroke="#fff" stroke-width="2"')+bg+(q>0?`<clipPath id="~pd"><circle cx="180" cy="108" r="75"/></clipPath><g clip-path="url(#~pd)">`+[1,2,3].map(i=>C(126,108,10+q*13*i,'#3fa3e0',`opacity="${n(.26-.06*i)}"`)).join('')+'</g>':'')+(l?R(120,102,12,12,'#1d6fb8',SK):'')+(r?R(228,102,12,12,'#fff',SK):'');
 const PP=v=>op(v,P('M184 66q12 42 0 84','none','#6cc3b5',9)+Array.from({length:16},(_,i)=>C(186+4*Math.sin(i*2.1),68+i*5.3,2.4,'#a7e3d8')).join(''));return[
 t=>D(0,t>.35,0,0)+pour(180,50,'#c9e4f5',c(t,0,.75),1,'',108)+op(c(t,.75,.95),TH(284,30,110,.35,'20 °C')),
 t=>D(0,1,0,0,[0,1,2].map(i=>C(180,108,(20+i*20+t*14),'none',`stroke="#7fb3d5" stroke-width="2" opacity="${n(Math.max(0,.7-t))}"`)).join(''))+SW(318,150,t*.3,'wait',20),
 t=>D(0,1,t>.45,t>.95)+(t<.45?G(126,L(40,104,c(t,0,.45)),1,R(-6,-4,12,12,'#1d6fb8',SK)+fcp(-7,-2)):t<.95?G(234,L(40,104,c(t,.5,.95)),1,R(-6,-4,12,12,'#fff',SK)+fcp(-7,-2)):''),
 t=>D(t)+Array.from({length:12},(_,i)=>{const a=i*.55-3,b=C(132+c(t,0,1)*(18+(i*7)%34),108+Math.sin(a)*(12+38*t),3.6,'#1d4ed8'),e=C(228-c(t,0,1)*(16+(i*5)%26),108+Math.cos(a)*(12+38*t),3.6,'#94a3b8');return b+e;}).join(''),
 t=>D(1,1,1,1,PP(c(t,.2,.8)))+SW(318,150,c(t,0,.5)*.6,'stop',20),
 plot('temperature / °C','time / s',v=>.92*Math.exp(-1.15*v),{n:5})];})(),
'c6-cat':(()=>{const syr=(v,x=196,y=50)=>R(x,y,140,28,'#fff',`rx="3" fill-opacity=".6" stroke="${GS}" stroke-width="2.2"`)+R(x+2,y+2,v*1.2,24,'#e6eef4')+Array.from({length:13},(_,i)=>LN(x+6+i*10,y,x+6+i*10,y+(i%5?6:10),K,1)).join('')+R(x+2+v*1.2,y+1,7,26,'#1f2937','rx="2"')+R(x+9+v*1.2,y+10,Math.min(120,350-x-9-v*1.2),8,'#94a3b8'),pw=(x,k,f)=>Array.from({length:k},(_,i)=>C(x-26+(i*17)%52,184-((i*7)%3)*2.4,2,f)).join(''),ap=(l,i,v,b=1)=>fk(90,l,CL,i)+(b?bung(90,102)+P('M90 98V64H196','none','#7aa7c7',5)+syr(v):'');return[
 t=>pour(90,50,CL,c(t,0,.6),1,'',150)+ap(.45*c(t,.2,.6),'',0,t>.72)+op(c(t,.8,1),LB(266,112,'reads 0 cm³')),
 t=>BL(180,(.5*c(t,.1,.8)).toFixed(2)+' g',P('M-24 0h48l-6-8h-36z','#fff','#94a3b8',1.4)+Array.from({length:Math.round(26*c(t,.1,.8))},(_,i)=>C(-16+(i*11)%32,-5-(i%3)*2.4,2.3,'#1f2937')).join('')),
 t=>(t<.55?ap(.45,'',0,0)+G(L(200,96,c(t,0,.3)),70,1,R(-4,-3,60,5,'#94a3b8',SK)+(t<.4?`<ellipse cx="-4" cy="-4" rx="10" ry="5" fill="#1f2937"/>`:''))+(t>.35?Array.from({length:8},(_,i)=>C(88+(i%4)*3,L(80,178,c(t,.35+i*.01,.52)),2,'#1f2937')).join(''):''):ap(.45,pw(90,26,'#1f2937')+bub(90,180,166,t,6,2.6,20),12*c(t,.6,1)))+SW(300,140,c(t,.55,1)*.3,'',20),
 t=>ap(.45,pw(90,26,'#1f2937')+bub(90,180,164,t*1.6,11,3,24),78*(1-Math.exp(-3*t)))+SW(290,140,(t*2)%1,'every 20 s',24),
 t=>['MnO₂','CuO','no catalyst'].map((s,i)=>G(-10+i*118,0,1,fk(70,.45,CL,(i<2?pw(70,26,i?'#374151':'#111827'):'')+(i<2?bub(70,180,164,t*(i?.8:1.6),i?4:11,2.7,24):''))+T(70,96,s,13))).join(''),
 t=>fun(110,60,'#fff',`<path d="M${n(110-20*c(t,0,.5))} ${n(83-15*c(t,0,.5))}L110 90L${n(110+20*c(t,0,.5))} ${n(83-15*c(t,0,.5))}z" fill="#1f2937"/>`)+bk(74,72,66,.5*c(t,.05,.6),CL)+BL(270,t>.7?'0.50 g':'0.00 g',op(c(t,.6,.75),P('M-24 0h48l-6-8h-36z','#fff','#94a3b8',1.4)+Array.from({length:26},(_,i)=>C(-16+(i*11)%32,-5-(i%3)*2.4,2.3,'#1f2937')).join('')))+op(c(t,.8,1),LB(270,120,'same mass'))];})(),
'c7-tabs':(()=>{const BR0=(q)=>stand(250,176,-70)+R(172,8,16,118,'#fff',`fill-opacity=".6" stroke="${GS}" stroke-width="2"`)+R(173,12+q*80,14,112-q*80,'#dcebf4')+Array.from({length:10},(_,i)=>LN(181,18+i*10,187,18+i*10,K,1)).join('')+R(166,126,28,6,'#64748b','rx="2"')+P('M177 132v8h6v-8','#fff',GS,1.4),FL=(f,i='')=>R(120,186,120,6,'#fff','stroke="#94a3b8"')+fk(180,.4,f,i,186).replace(/^/,''),pw=k=>Array.from({length:k},(_,i)=>C(154+(i*17)%52,181-((i*7)%3)*2.4,2.4,'#fff','stroke="#94a3b8" stroke-width=".6"')).join('');return[
 t=>BR0(.9-.9*c(t,.2,.85))+(t<.9?fun(180,-22):'')+op(c(t,.9,1),LB(280,40,'0.0 cm³')),
 t=>P('M112 128q0 58 68 58t68-58z','#eef0ee','#7d8894',2)+`<ellipse cx="180" cy="128" rx="68" ry="10" fill="#fff" stroke="#7d8894"/>`+(t<.4?`<ellipse cx="180" cy="166" rx="22" ry="8" fill="#fff" ${SK}/>`:Array.from({length:40},(_,i)=>C(150+(i*23)%60,170-(i%4)*4,2.4,'#fff','stroke="#94a3b8" stroke-width=".7"')).join(''))+G(190+14*Math.sin(t*20),158,1,P('M-9 0q9 10 18 0L6-90q-6-8-12 0z','#e7e9e6','#7d8894',1.8),18+6*Math.sin(t*20)),
 t=>FL(t>.75?'#f7d64a':W,pw(Math.round(26*c(t,0,.4))))+pour(180,44,W,c(t,0,.6),1,'',150)+(t>.62?dp(180,96,'#f59e0b',c(t,.65,.9)*.99):''),
 t=>BR0(.5*t)+FL('#f7d64a',pw(Math.round(26*(1-.7*t)))+bub(180,180,164,t*1.6,7,2.6,18))+C(180,140+((t*140)%22),2.4,'#cfe3ee',`stroke="${GS}"`)+LB(300,150,'swirl and wait'),
 t=>BR0(.5+.14*t)+FL(mix('#f7d64a','#e8593a',c(t,.5,.8)))+op(c(t,.8,1),LB(300,150,'red stays: stop')),
 rec(['tablet','test 1','test 2','mean / cm³'],[['A','18.3','18.5','18.4'],['B','24.1','23.9','24.0'],['C','12.6','12.6','12.6']])];})(),
'c9-carb':(()=>{const TU=(o=1,k=1,cu=0,g=0)=>`<path d="M-13-120V0a13 13 0 0 0 26 0V-120z" fill="#fff" opacity=".45"/>`+op(o,`<path d="M-12-16V0a12 12 0 0 0 24 0V-16z" fill="#15181d"/>`)+op(k,R(-12,-38,24,22,'#3a3f47')+[0,1,2,3,4].map(i=>C(-8+i*4,-34+(i%2)*9,1.6,'#6b7280')).join(''))+op(cu,R(-12,-21,24,8,'#c86b3c')+[0,1,2,3].map(i=>C(-8+i*5,-17,1.5,'#f0a679')).join(''))+op(g,R(-13,-26,26,18,'#ff7a1a','opacity=".55"'))+P('M-17-120q4 0 4 4V0a13 13 0 0 0 26 0V-116q0-4 4-4','none',GS,2),SP=(x,y,f)=>G(x,y,1,R(0,-3,70,5,'#94a3b8',SK)+(f?`<ellipse cx="0" cy="-5" rx="12" ry="6" fill="${f}"/>`:''));return[
 t=>G(180,176,1,TU(c(t,.55,.8),0))+(t<.55?SP(L(250,180,c(t,0,.4)),L(30,46,c(t,0,.4)),'#15181d'):SP(230,40)),
 t=>G(180,176,1,TU(1,c(t,.55,.8)))+(t<.55?SP(L(250,180,c(t,0,.4)),L(30,46,c(t,0,.4)),'#3a3f47'):SP(230,40))+op(c(t,.85,1),LB(270,150,'two layers')),
 t=>R(110,188,140,5,'#cbd5e1',SK)+G(180,186,1.5,R(-19,-6,38,6,'#64748b','rx="3"')+R(-5,-46,10,42,'#94a3b8',SK)+(t<.5?P('M0-46q-12-20 0-48q12 28 0 48z','#facc15','#f59e0b',1):flame(0,-46,1.1,1)))+LB(80,60,t<.5?'air hole closed':'air hole open'),
 t=>bun(130,1)+G(140,132,1,TU(1,1,.8*c(t,.4,1),.5+.5*Math.sin(t*20)*c(t,.1,.3)),52)+G(210,76,1,R(0,-5,90,10,'#b98b4e',SK),-6)+SW(320,150,t,'5 min',24),
 t=>R(110,150,140,10,'#d9b26f',SK)+R(120,186,120,6,'#d9b26f',SK)+G(180,176,1,TU(1,1,1,.5*(1-t)))+SW(310,90,t,'10 min',24)+op(1-t,stm(180,50,t,3))+op(c(t,.85,1),LB(80,110,'cool')),
 t=>G(110,180,1.2,TU(1,1,1))+C(250,100,64*c(t,.1,.5)+.1,'#fff','stroke="#334155" stroke-width="5"')+op(c(t,.4,.7),R(204,62,92,28,'#3a3f47')+R(200,90,100,24,'#c86b3c')+Array.from({length:18},(_,i)=>C(206+(i*31)%90,94+(i*7)%17,2.4,'#f3b48c')).join('')+R(204,114,92,26,'#15181d')+C(250,100,64,'none','stroke="#334155" stroke-width="5"'))+LN(126,158,L(126,192,c(t,.1,.5)),L(158,126,c(t,.1,.5)),K,1.6)];})(),
'c12-dist':(()=>{const AP=(o={})=>{const{l=.5,ink='#27408b',th=1,co=1,on=0,t=0,d=0,bl=0}=o,y=112;return tri(86,146)+bun(86,on)+`<circle cx="86" cy="${y}" r="33" fill="#fff" opacity=".5"/>`+(l>0?`<clipPath id="~ds"><circle cx="86" cy="${y}" r="31"/></clipPath><rect x="50" y="${n(y+31-62*l)}" width="72" height="70" fill="${ink}" clip-path="url(#~ds)" opacity=".92"/>`:'')+[0,1,2].map(i=>R(74+i*9,y+24-(i%2)*2,5,4,'#e7e2d6','stroke="#7d8894" stroke-width=".8"')).join('')+(bl?bub(86,y+22,y+34-62*l,t,8,2.6,16)+stm(88,66,t,3):'')+P(`M78 ${y-32}V34M94 ${y-32}V56L118 66M94 44V34`,'none',GS,2.2)+C(86,y,33,'none',`stroke="${GS}" stroke-width="2.2"`)+(th?bung(86,32)+R(83.5,4,5,50,'#fff',`rx="2.5" stroke="${GS}" stroke-width="1.2"`)+R(85,20,2,32,RD)+C(86,54,3.4,RD):'')+(co?`<g transform="translate(118 58) rotate(22)">${R(0,0,176,8,'#fff',`stroke="${GS}" stroke-width="1.6"`)}${R(20,-7,124,22,'#9fd3ee',`fill-opacity=".55" stroke="${GS}" stroke-width="2" rx="6"`)}${R(20,2,124,4,'#fff','opacity=".8"')}${R(124,15,9,16,'#9fd3ee',`stroke="${GS}"`)}${R(30,-23,9,16,'#9fd3ee',`stroke="${GS}"`)}</g>`:'')+(co?bk(258,56,54,.6*d,CL):'')+(d>0&&on?C(283,132+((t*160)%36),2.6,'#bfe0f5',`stroke="${GS}"`):'');};return[
 t=>AP({l:.5*c(t,.1,.6),th:0,co:0})+(t<.62?pour(86,20,'#27408b',c(t,0,.62),1,'',110):'')+op(c(t,.7,1),LB(230,120,'half full + pieces of pot')),
 t=>AP({th:0,co:0})+G(0,L(-60,0,c(t,0,.6)),1,bung(86,32)+R(83.5,4,5,50,'#fff',`rx="2.5" stroke="${GS}" stroke-width="1.2"`)+R(85,20,2,32,RD)+C(86,54,3.4,RD))+op(c(t,.7,1),P('M100 56h60','none',RD,1.6,'stroke-dasharray="4 3"')+LB(236,56,'bulb level with the side arm')),
 t=>AP({})+op(c(t,.2,.5),AR(230,170,226,L(170,136,c(t,.2,.5)),'#2563eb')+LB(150,196,'cold water in'))+op(c(t,.6,.9),AR(160,46,162,20,'#dc2626')+LB(268,22,'warm water out')),
 t=>AP({on:c(t,0,.2),bl:t>.4,t,d:.12*c(t,.7,1),l:.5-.04*t})+op(c(t,.6,.85),LB(40,24,'100 °C')),
 t=>AP({on:1,bl:1,t,d:.12+.75*t,l:.46-.2*t,ink:mix('#27408b','#131f4a',t)})+op(c(t,.6,1),LB(312,70,'colourless')),
 t=>AP({on:1-c(t,.1,.3),d:.87,l:.24,ink:'#131f4a'})+op(c(t,.4,.7),LB(182,170,'stop: not dry'))+op(c(t,.7,1),OK(334,120)+LB(290,96,'boils at 100 °C'))];})(),
'p4-rip':(()=>{const TK=q=>`<clipPath id="~rk"><rect x="30" y="26" width="300" height="160"/></clipPath>`+R(22,18,316,176,'#475569','rx="8"')+R(30,26,300,160,'#d7ecf8')+`<g clip-path="url(#~rk)">${q}</g>`+R(30,26,300,160,'none',`stroke="${GS}" stroke-width="2"`),bar=R(34,30,8,152,'#a16207'),
 W1=(x0,x1,wl,t,y0=26,y1=186,s='#2f7fb5')=>{const a=[];for(let x=x0+((t*4)%1)*wl;x<x1;x+=wl)a.push(LN(x,y0,x,y1,s,3.4));return a.join('');};return[
 t=>R(60,150,240,10,'#cfe6f5',SK)+R(56,144,8,40,'#475569')+R(296,144,8,40,'#475569')+R(64,150,232,6,'#9fd3ee')+C(180,30,14,'#fff6b0',SK)+R(168,8,24,12,'#334155')+[-60,-20,20,60].map(d=>LN(180+d*.2,46,180+d*1.6,144,'#f6c945',1.4,'stroke-dasharray="5 4"')).join('')+R(70,130,14,22+3*Math.sin(t*40),'#a16207')+R(60,112,34,18,'#334155','rx="3"')+R(80,196,200,6,'#fff',SK)+[0,1,2,3,4,5,6].map(i=>R(90+i*26+((t*3)%1)*26,197,10,4,'#64748b')).join(''),
 t=>TK(W1(48,330,30,Math.floor(t*4)/16)+bar)+op(c(t,.3,.6),R(78,96,164,20,'#ffe9a8',SK)+Array.from({length:20},(_,i)=>LN(86+i*8,96,86+i*8,96+(i%5?6:12),K,1)).join('')+LB(180,150,'5 waves'))+op(c(t,.7,1),LB(280,60,'÷ 5 = 1 wavelength')),
 calc('10 Hz: 5 waves = 10.0 cm','wavelength = 10.0 ÷ 5 = 2.0 cm','speed = frequency × wavelength','speed = 10 × 2.0 = 20 cm/s'),
 t=>TK((()=>{const wl=24,o=[];for(let i=-1;i<14;i++){const s=(i+((t*4)%1))*wl+48;o.push(`<path d="M${n(s)} 26V186" stroke="#2f7fb5" stroke-width="3.2" clip-path="url(#~r1)"/>`);const y=s-90;o.push(`<path d="M40 ${n(26+186-y-16)}H330" stroke="#e2552d" stroke-width="3.2" clip-path="url(#~r2)"/>`);}return`<clipPath id="~r1"><path d="M30 26H290L130 186H30z"/></clipPath><clipPath id="~r2"><path d="M130 26H290L130 186z"/></clipPath>`+o.join('')+LN(290,26,130,186,'#334155',7);})()+bar)+LB(280,140,'barrier')+op(c(t,.5,.9),LB(150,50,'reflected waves')),
 t=>TK((()=>{const wl=34,ws=20,p=(t*4)%1,o=[];/* boundary from (150,26) to (230,186): waves bend towards the normal */const bx=y=>150+(y-26)*.5;for(let i=-9;i<24;i++){const k=(i+p);const y0=((k*wl+48)-150)/.5+26;o.push(`<path d="M${n(k*wl+48)} 26V186" stroke="#2f7fb5" stroke-width="3.2" clip-path="url(#~r3)"/>`);const X=bx(y0),m=0.2001;o.push(`<path d="M${n(X-m*700)} ${n(y0-700)}L${n(X+m*700)} ${n(y0+700)}" stroke="#1d5f91" stroke-width="3.2" clip-path="url(#~r4)"/>`);}return`<path d="M150 26H330V186H230z" fill="#a9dcef"/><clipPath id="~r3"><path d="M30 26H150L230 186H30z"/></clipPath><clipPath id="~r4"><path d="M150 26H330V186H230z"/></clipPath>`+o.join('')+LN(150,26,230,186,'#64748b',2);})()+bar),
 t=>[[0,62],[1,20]].map(([j,g])=>G(j*172-4,0,1,`<clipPath id="~g${j}"><rect x="14" y="26" width="162" height="160"/></clipPath>`+R(10,22,170,168,'#475569','rx="6"')+R(14,26,162,160,'#d7ecf8')+`<g clip-path="url(#~g${j})">`+[0,1,2,3].map(i=>{const x=18+(i+((t*4)%1))*18;return x<84?LN(x,26,x,186,'#2f7fb5',3):'';}).join('')+[0,1,2,3,4,5].map(i=>{const r0=(i+((t*4)%1))*18,q=j?1.45:.75,X=88+r0*Math.cos(q),H=r0*Math.sin(q);return r0>1?P(`M${n(X)} ${n(106-g/2-H)}A${n(r0)} ${n(r0)} 0 0 1 ${n(88+r0)} ${n(106-g/2)}V${n(106+g/2)}A${n(r0)} ${n(r0)} 0 0 1 ${n(X)} ${n(106+g/2+H)}`,'none','#2f7fb5',3):'';}).join('')+R(84,26,7,80-g/2,'#334155')+R(84,106+g/2,7,90,'#334155')+'</g>')+T(94+j*172,206,j?'narrow gap: spreads more':'wide gap: spreads a little',11.5)).join('')];})(),
'c9-disp':[
 t=>R(150,96,130,22,mix('#8a6d50','#d58a57',t),SK)+R(L(150,240,Math.abs(Math.sin(t*9))),86,50,20,'#d9b26f',SK)+LB(180,50,'clean metal reacts better'),
 t=>TL(70,110,[0,1,2,3].map(i=>c(t*4,i,i+.7)>=1?['#e8f1f6','#e8f1f6','#cfe3c4',CU][i]:''),56)+['Mg²⁺','Zn²⁺','Fe²⁺','Cu²⁺'].map((s,i)=>T(98+i*56,150,s,13)).join('')+dp(98+56*Math.min(3,Math.floor(t*4)),76,CU,(t*4)%1),
 t=>TL(70,130,['#e8f1f6','#e8f1f6','#cfe3c4',CU],56)+[0,1,2,3].map(i=>R(93+i*56,L(20,121,c(t*4,i,i+.8)),10,18,'#9aa5b1',SK)).join('')+T(182,180,'one metal in every solution, then the next metal',11.5),
 t=>TL(70,130,['#e8f1f6','#e8f1f6','#cfe3c4',mix(CU,'#d9edf7',t)],56)+[0,1,2,3].map(i=>R(93+i*56,121,10,18,i>1?mix('#9aa5b1',i===3?'#b0562a':'#4b5563',t):'#9aa5b1',SK)).join('')+SW(320,70,t,'5 min',26)+op(c(t,.7,1),LB(160,60,'zinc strip: copper forms, blue fades')),
 rec(['metal','Mg²⁺','Zn²⁺','Fe²⁺','Cu²⁺'],[['Mg','–','✓','✓','✓'],['Zn','✗','–','✓','✓'],['Fe','✗','✗','–','✓'],['Cu','✗','✗','✗','–']])],
'c9-rust':[
 t=>tb(180,130,.4*c(t,.5,.9),W,G(180,L(40,176,c(t,.1,.4)),1,R(-3,-90,6,88,GY,SK)+R(-9,-94,18,6,GY,SK)))+LB(286,60,'open: air + water'),
 t=>tb(180,130,.62*c(t,.3,.6),W,G(180,L(60,176,c(t,.05,.25)),1,R(-3,-80,6,78,GY,SK)+R(-9,-84,18,6,GY,SK))+op(c(t,.7,.9),R(168,94,24,14,OIL)))+LB(290,60,'boiled water + oil')+op(c(t,.8,1),LB(280,130,'no air')),
 t=>tb(180,130,.02,W,op(c(t,.05,.3),P('M168 176q12-22 24 0q-12 12-24 0z','#fff',K,1.4))+G(180,L(40,164,c(t,.35,.6)),1,R(-3,-80,6,78,GY,SK)+R(-9,-84,18,6,GY,SK)))+G(180,L(10,56,c(t,.7,.9)),1,bung(0,0))+LB(290,60,'drying agent')+op(c(t,.8,1),LB(280,130,'no water')),
 t=>[0,1,2].map(i=>tb(100+i*80,120,[.4,.62,.05][i],i===2?'#fff':W,R(97+i*80,96,6,80,i===0?mix(GY,BR,t):GY,SK)+(i===1?R(88+i*80,100,24,12,OIL):''))+(i===2?bung(180+80,66):'')).join('')+SW(320,60,t,'1 week',26),
 t=>[0,1,2].map(i=>R(60,50+i*46,180,12,i===0?BR:GY,SK)+R(52,44+i*46,10,24,i===0?BR:GY,SK)+T(290,60+i*46,['air + water','water only','air only'][i],12.5)+(i===0?NO(340,56,0)+op(c(t,.2,.5),T(150,84,'RUST',14,'middle',BR)):OK(344,56+i*46,c(t,.4,.8)))).join('')+op(c(t,.7,1),LB(180,199,'rusting needs both'))],
'b9-lime':[
 t=>fk(110,.5*c(t,0,.5),'#d6e8f2')+fk(250,.5*c(t,.5,1),'#d6e8f2')+T(110,206,'R',14)+T(250,206,'S',14)+(t<1?pour(t<.5?110:250,60,'#c4dfee',(t*2)%1,1,'limewater',165):''),
 t=>fk(110,.5,'#d6e8f2')+fk(250,.5,'#d6e8f2')+op(c(t,.2,.5),P('M103 30V166M117 98V36H243V166M257 98V30','none','#7aa7c7',4))+op(c(t,.5,.8),E(180,30,'👄',26))+T(110,206,'R: air in',13)+T(250,206,'S: air out',13),
 t=>fk(110,.5,mix('#d6e8f2','#e2e8ea',t*.3),t%.5<.25?bub(103,168,140,t*2,5,3,8):'')+fk(250,.5,mix('#d6e8f2','#dfe5e6',t),t%.5>=.25?bub(243,168,140,t*2,5,3,8):'')+P('M103 30V166M117 98V36H243V166M257 98V30','none','#7aa7c7',4)+E(180,34,'👄',26)+(t%.5<.25?AR(84,24,84,70,'#2563eb'):AR(276,70,276,24,'#dc2626'))+T(180,90,t%.5<.25?'breathe in':'breathe out',14),
 t=>fk(110,.5,mix('#d6e8f2','#dfe5e6',t*.35),T(110,176,'✕',18))+fk(250,.5,mix('#d6e8f2','#f7f6f0',t),op(1-c(t,.2,.8),T(250,176,'✕',18,'middle',K,600)))+SW(180,70,t,t<.8?'':'S first: 25 s',26)+T(110,206,'R stays clear',12)+T(250,206,'S turns cloudy',12),
 t=>fk(250,.5,'#cfd6d8')+T(250,206,'S: cloudy',13)+E(110,136,'✋',L(40,66,c(t,.1,.5)))+LB(110,40,'stop now')+T(110,170,'more carbon dioxide',12.5)+T(110,186,'in the air you breathe out',12.5)],
'b9-yeast':[
 t=>tri(150)+bun(150,1-c(t,.6,.7))+bk(115,70,66,.6,'#eaf4f7',bub(150,104,72,t*(t<.6?1:0),8,3,22),109)+op(c(t,.7,1),LB(280,90,'let it cool'))+E(280,60,t>.7?'❄️':'🔥',28)+T(270,140,'removes oxygen',12.5),
 t=>tb(180,130,.45*c(t,.1,.6),'#e9dcb5',op(c(t,.7,.95),R(168,112,24,14,OIL)))+pour(180,24,'#e9dcb5',c(t,.05,.65),1,'',140)+LB(290,90,'yeast + glucose')+op(c(t,.8,1),LB(290,126,'oil keeps air out')),
 t=>tb(110,130,.45,'#e9dcb5',R(98,112,24,14,OIL))+G(0,L(-40,0,c(t,.1,.5)),1,bung(110,56)+P('M110 60V34H250V150','none','#7aa7c7',5))+tb(250,110,.5,'#d6e8f2')+T(110,206,'yeast',12)+T(250,206,'limewater',12),
 t=>bk(50,120,110,.75,'#d8eefa')+tb(110,120,.45,'#e9dcb5',R(98,108,24,12,OIL),180)+bung(110,60)+P('M110 60V34H270V150','none','#7aa7c7',5)+tb(270,110,.5,'#d6e8f2')+TH(150,40,110,.35,'20 °C')+SW(330,60,t,'5 min',20),
 t=>bk(50,120,110,.75,'#d8eefa')+tb(110,120,.45,'#e9dcb5',R(98,108,24,12,OIL)+bub(110,170,124,t,6,2,7),180)+bung(110,60)+P('M110 60V34H260V166','none','#7aa7c7',5)+tb(260,110,.55,'#d6e8f2',bub(260,170,130,t*2,2,4,3))+LB(180,24,`bubbles: ${Math.round(12*t)}`)+SW(330,80,t,'1 min',20),
 vals(['20 °C','30 °C','40 °C','50 °C','60 °C'],(i,v,q)=>bk(50,120,100,.75,mix('#cfe6fb','#fbd5c0',i/4))+tb(110,110,.45,'#e9dcb5','',180)+bung(110,70)+P('M110 70V44H260V166','none','#7aa7c7',5)+tb(260,110,.55,'#d6e8f2',i<4?bub(260,170,130,q*(1+i),[1,3,6,3,0][i],4,4):'')+(i===4?LB(180,90,'yeast enzymes denatured'):''))],
'b9-exer':[
 t=>SIT(130,190)+SW(260,80,t,'30 s',30)+LB(190,40,`breaths: ${Math.round(8*t)}`)+op(c(t,.8,1),LB(270,160,'8 × 2 = 16 per minute')),
 t=>MAN(150,186,t*4)+SW(270,80,c(t,0,.7),'2 min',30)+op(c(t,.7,1),LB(200,30,'count again at once')),
 t=>SIT(130,190)+E(180,96,'💤',26)+LB(240,60,t<.8?'rest…':'back to 16 per minute')+SW(290,140,t,'',22),
 t=>MAN(150,L(186,176,Math.abs(Math.sin(t*16))),t*8,1,'#dc2626')+[0,1,2].map(i=>LN(80,110+i*24,L(110,96,(t*5)%1),110+i*24,GY,3)).join('')+SW(270,80,c(t,0,.7),'2 min',30)+op(c(t,.7,1),LB(200,30,'count again at once')),
 plot('minutes after running','breaths per minute',v=>.2+.75*Math.exp(-3*v),{n:6}),
 rec(['activity','run 1','run 2','mean'],[['rest','16','16','16'],['walking','22','24','23'],['running','38','40','39']])],
'p4-refr':[
 t=>R(40,24,280,160,'#fff',SK)+P('M110 104A70 70 0 0 0 250 104Z','#d6ebf7',t>.3?'#2563eb':K,2.4)+op(c(t,.5,.8),LN(180,40,180,176,K,2,'stroke-dasharray="6 5"')+T(208,48,'normal',12))+E(L(110,250,c(t,0,.4)),116,'✏️',22),
 t=>R(40,24,280,160,'#fff',SK)+P('M110 104A70 70 0 0 0 250 104Z','#d6ebf7')+LN(180,34,180,180,K,1.6,'stroke-dasharray="6 5"')+R(150,20,28,18,'#334155',SK)+LN(168,38,L(168,180,c(t,.1,.5)),L(38,104,c(t,.1,.5)),RD,3)+(t>.5?LN(180,104,L(180,188,c(t,.5,1)),L(104,180,c(t,.5,1)),RD,3):'')+LB(250,60,'10°'),
 t=>R(40,24,280,160,'#fff',SK)+op(1-c(t,.4,.6),P('M110 104A70 70 0 0 0 250 104Z','#d6ebf7'))+LN(180,34,180,180,K,1.6,'stroke-dasharray="6 5"')+[[130,44],[155,74],[198,140],[206,166]].map(([x,y],i)=>op(c(t*5,i*.4,i*.4+.4),T(x,y+5,'×',18,'middle',RD))).join('')+op(c(t,.6,.8),LN(130,44,180,104,RD,2.5)+LN(180,104,212,184,RD,2.5))+op(c(t,.8,1),P('M180 148a44 44 0 0 0 16-3','none','#2563eb',3)+LB(250,150,'angle r')),
 vals(['20°','30°','40°','50°','60°','70°'],(i,v,q)=>{const a=(20+i*10)*Math.PI/180,b=Math.asin(Math.sin(a)/1.5);return P('M100 110A80 80 0 0 0 260 110Z','#d6ebf7')+LN(180,36,180,196,K,1.6,'stroke-dasharray="6 5"')+LN(180-76*Math.sin(a),110-76*Math.cos(a),180,110,RD,3)+LN(180,110,180+84*Math.sin(b)*q,110+84*Math.cos(b)*q,RD,3);}),
 t=>{const a=L(20,44,c(t,0,.8))*Math.PI/180,s=Math.min(1,1.5*Math.sin(a)),b=Math.asin(s),tir=t>.8;return P('M100 104A80 80 0 0 1 260 104Z','#d6ebf7')+LN(180,20,180,190,K,1.6,'stroke-dasharray="6 5"')+LN(180-90*Math.sin(a),104-90*Math.cos(a),180,104,RD,3)+(tir?LN(180,104,180+90*Math.sin(a),104-90*Math.cos(a),RD,3)+LB(90,160,'critical angle: 42°')+LB(272,160,'no light leaves'):LN(180,104,180+90*Math.sin(b),104+90*Math.cos(b),RD,3));}],
'p4-lens':[
 t=>E(40,110,'🏠',44)+P('M170 50q18 55 0 110q-18-55 0-110z','#bfe3f7','#2b7fb0',2)+R(L(330,250,c(t,0,.7)),60,6,130,GY,SK)+G(L(330,250,c(t,0,.7))+20,110,1,T(8,4,'🏠',L(26,17,c(t,0,.7)),'middle',K,400),180)+op(c(t,.75,1),AR(172,180,248,180)+AR(248,180,172,180)+LB(210,204,'focal length')),
 t=>RU(30,176,300)+lamp(40,110,1,1)+R(66,80,6,96,'#fff',SK)+T(69,130,'+',18,'middle','#f59e0b')+G(L(330,230,c(t,.1,.6)),0,1,P('M0 60q16 50 0 100q-16-50 0-100z','#bfe3f7','#2b7fb0',2))+op(c(t,.6,.9),AR(74,60,228,60)+LB(150,46,'45 cm')),
 t=>{const x=t<.85?270+34*Math.sin(t*14):285,q=Math.min(1,Math.abs(x-285)/20);return R(66,80,6,110,'#fff',SK)+T(69,130,'+',18,'middle','#f59e0b')+P('M170 70q14 50 0 100q-14-50 0-100z','#bfe3f7','#2b7fb0',2)+R(x,60,6,130,GY,SK)+R(230,8,120,46,'#0f172a')+`<text x="290" y="42" font-size="34" text-anchor="middle" fill="#fbbf24" style="filter:blur(${n(q*5)}px)">+</text>`+op(c(t,.88,1),LB(180,40,'sharp!'));},
 t=>RU(110,186,190)+P('M120 70q14 50 0 100q-14-50 0-100z','#bfe3f7','#2b7fb0',2)+R(280,56,6,130,GY,SK)+T(292,130,'+',22,'start','#f59e0b')+op(c(t,.1,.4),AR(122,182,278,182)+LB(200,166,'image distance'))+op(c(t,.5,.8),RU(318,96,60,1)+LB(290,40,'image height')),
 vals(['40 cm','30 cm','25 cm','20 cm','15 cm'],(i,v,q)=>{const u=[40,30,25,20,15][i],w=10*u/(u-10),s=3.3,x=170;return LN(20,170,340,170,K)+T(x-u*s,150,'+',18,'middle','#f59e0b')+P(`M${x} 90q14 40 0 80q-14-40 0-80z`,'#bfe3f7','#2b7fb0',2)+R(x+L(12,w,c(q,0,.7))*s,90,5,80,GY,SK)+op(c(q,.7,.9),T(x+w*s+18,150,'+',18*w/u*1.3+4,'middle','#f59e0b'));})],
'p4-echo':[
 t=>R(320,30,30,160,'#b98b6b',SK)+[0,1,2,3,4,5].map(i=>LN(320,56+i*24,350,56+i*24,'#8a624a',1.5)).join('')+MAN(L(300,60,c(t,0,.8)),190,t*4,.8)+LN(320,182,L(300,64,c(t,0,.8)),182,'#e0a526',5)+op(c(t,.8,1),LB(190,150,'100 m')),
 t=>R(320,30,30,160,'#b98b6b',SK)+MAN(50,190,0,.8)+R(72-6*(t<.1?1:0),142,8,18,'#a16207',SK)+R(82,142,8,18,'#a16207',SK)+[0,1,2].map(i=>P(`M${n(t<.5?L(100,300,t*2)-i*10:L(300,100,(t-.5)*2)+i*10)} 120q${t<.5?10:-10} 26 0 52`,'none',t<.5?'#2563eb':RD,3)).join('')+LB(200,60,t<.5?'sound goes out':'echo comes back'),
 t=>R(320,30,30,160,'#b98b6b',SK)+MAN(50,190,0,.8)+R(72,142,8,18,'#a16207',SK)+R(82+4*Math.abs(Math.sin(t*25)),142,8,18,'#a16207',SK)+[0,1,2,3,4].map(i=>op(c(t*5,i,i+.3),T(110+i*42,100,'CLAP',12,'middle','#2563eb')+T(131+i*42,120,'echo',11,'middle',RD))).join(''),
 t=>MAN(60,190,0,.8)+MAN(140,190,0,.8,'#16a34a')+SW(260,90,t,`${(12*t).toFixed(1)} s`,40)+LB(150,40,`claps: ${Math.round(20*t)}`),
 calc('20 claps in 12.0 s','time for one journey = 12.0 ÷ 20 = 0.60 s','distance = 2 × 100 m = 200 m'),
 calc('speed = distance ÷ time','200 ÷ 0.60 = 333 m/s','repeat and find the mean')],
'c10-water':[
 t=>TL(80,120,['#fff','#fff','#fff','#fff'],50)+[0,1,2,3].map(i=>op(c(t*4,i,i+.7),P(`M${97+i*50} 124q8-12 16 0z`,'#fff',GY,1.4))).join('')+G(80+50*Math.min(3.4,t*4),90,1,P('M0 0h44l12 8-12 6H0z',GY)+C(46,2,5,'#fff',SK),20)+T(180,170,'white anhydrous powder',13),
 t=>TL(80,120,['#1d6fd0','#ffffff','#1d6fd0','#ffffff'].map((f,i)=>mix('#ffffff',f,c(t*4,i+.3,i+.9))),50)+dp(105+50*Math.min(3,Math.floor(t*4)),84,W,(t*4)%1)+['A','B','C','D'].map((s,i)=>T(105+i*50,162,s,14)).join('')+op(c(t,.9,1),LB(180,40,'blue = contains water')),
 t=>['A','B','C','D'].map((s,i)=>R(70+i*60,70,30,80,i%2?'#3b82f6':mix('#3b82f6','#f6a5c0',c(t*4,i+.3,i+.9)),SK)+T(85+i*60,172,s,14)).join('')+dp(85+60*Math.min(3,Math.floor(t*4)),50,W,(t*4)%1)+op(c(t,.9,1),LB(180,199,'blue → pink = water')),
 t=>tri(145)+bun(145)+bk(110,70,66,.65,W,bub(140,104,68,t,7,3.4,22),109)+TH(162,14,84,L(.3,.86,c(t,0,.7)),t>.7?(t>.99?'100 °C':'…'):'')+NO(290,90)+E(290,130,'🔥',30)+T(290,160,'not for flammable liquids',11.5),
 rec(['liquid','powder','boils at'],[['A','blue','100 °C ✓ pure'],['B','white','78 °C'],['C','blue','103 °C'],['D','white','69 °C']])],
'c10-oxy':[
 t=>R(20,96,110,26,CL,SK)+R(20,99,104*c(t,.2,.8),20,'#cfe6f5')+LN(20+104*c(t,.2,.8),109,6,109,K,4)+R(150,101,60,16,'#e8f1f6',SK)+R(162,104,36,10,'#c2703d')+LN(130,109,150,109,K,4)+LN(210,109,230,109,K,4)+R(230,96,110,26,CL,SK)+LN(236,96,236,122,K,4)+LN(236,109,354,109,K,3)+LB(75,70,'100 cm³ of air')+LB(285,70,'empty'),
 t=>R(20,96,110,26,'#cfe6f5',SK)+R(140,101,80,16,'#e8f1f6',SK)+R(156,104,48,10,mix('#c2703d','#ef4444',t))+R(230,96,110,26,CL,SK)+LN(130,109,140,109,K,4)+LN(220,109,230,109,K,4)+bun(180,1,184)+T(180,80,'copper glows',13),
 t=>{const q=.5+.5*Math.sin(t*12.6-1.57);return R(20,96,110,26,CL,SK)+R(22,99,104*(1-q),20,'#cfe6f5')+LN(24+104*(1-q),96,24+104*(1-q),122,K,4)+R(140,101,80,16,'#e8f1f6',SK)+R(156,104,48,10,mix('#c2703d','#1f2937',t))+R(230,96,110,26,CL,SK)+R(232,99,104*q*(1-.2*t),20,'#cfe6f5')+LN(236+100*q*(1-.2*t),96,236+100*q*(1-.2*t),122,K,4)+bun(180,1,184)+AR(q>.5?110:250,76,q>.5?250:110,76)+T(180,60,'copper turns black: copper oxide',12.5);},
 vals(['100','90','83','79','79'],(i,v,q)=>R(90,96,180,30,CL,SK)+R(92,99,176*(+v)/100,24,'#cfe6f5')+LN(92+176*(+v)/100,96,92+176*(+v)/100,126,K,4)+T(180,160,v+' cm³',18)+(i===4?LB(180,190,'no more change: stop'):'')),
 t=>R(90,96,180,30,CL,SK)+R(92,99,L(150,139,t),24,'#cfe6f5')+LN(L(242,231,t),96,L(242,231,t),126,K,4)+RU(90,130,180)+TH(320,40,100,L(.7,.25,t))+op(c(t,.8,1),LB(180,70,'79 cm³ at room temperature')),
 calc('volume used = 100 − 79 = 21 cm³','percentage of oxygen = 21 ÷ 100 × 100','= 21%')],
'c10-clean':[
 t=>bk(120,120,140,.85,mix('#a98a5c','#cbb78f',t),Array.from({length:26},(_,i)=>C(130+(i*37)%100,L(80+(i*23)%90,184-(i%3)*3,c(t*1.2,0,1)),2.6,'#6b4a22')).join(''))+SW(300,80,t,'15 min',28)+op(c(t,.8,1),LB(180,30,'mud settles at the bottom')),
 t=>FB(180,60,16,84,150,16,186,[[136,176,'#ffffff',4,c(t*4,0,.8)],[112,136,'#2b2b2b',2,c(t*4,1,1.8)],[84,112,'#e3c27a',1.6,c(t*4,2,2.8)],[54,84,'#8f969d',5,c(t*4,3,3.8)]])+stand(60,150,62,96),
 t=>FB(180,52,18,74,124,14,146,[[24+16*(1-c(t,.3,.6)),48,'#b8975f',0,c(t,.3,.4)],[118,140,'#ffffff',3.4],[98,118,'#2b2b2b',1.8],[76,98,'#e3c27a',1.4],[48,76,'#8f969d',4.4]])+pour(180,2,'#b8975f',t,1,'',44)+bk(146,68,34,.75*c(t,.4,1),'#e4f1f8')+(t>.35?C(180,L(148,166,(t*7)%1),2.6,'#b9dcef','stroke="#5b8aa6" stroke-width=".8"'):'')+stand(60,150,70,84),
 t=>bk(60,90,110,.8,'#a98a5c')+bk(210,90,110,.8,'#e4eff5')+T(105,206,'before',13)+T(255,206,'after',13)+op(c(t,.2,.6),AR(164,120,200,120)),
 t=>bk(135,90,110,.8,'#e4eff5',Array.from({length:7},(_,i)=>op(c(t,.2,.6),E(150+(i%4)*20,130+Math.floor(i/4)*24+4*Math.sin(t*9+i),'🦠',15))).join(''))+NO(290,90,c(t,.3,.6))+T(290,124,'do not drink',13,'middle',RD)],
'b10-react':[
 t=>R(40,110,190,12,'#a16207',SK)+LN(60,122,60,190,'#a16207',7)+P('M70 98h170q14 0 18 10M240 98l22 14','none','#f0c9a0',15)+LB(270,70,'hand over the edge'),
 t=>R(30,120,150,12,'#a16207',SK)+P('M60 108h150M206 104l30 6M206 112l26 16','none','#f0c9a0',12)+G(236,L(-60,0,c(t,0,.6)),1,RU(0,10,116,1)+T(30,122,'0',14))+E(246,L(-40,22,c(t,0,.6)),'🤏',30)+op(c(t,.7,1),LB(306,150,'0 between fingers')),
 t=>{const q=c(t,.4,.7),y=L(0,46,q*q);return R(30,120,150,12,'#a16207',SK)+P('M60 108h150M206 104l30 6M206 112l26 16','none','#f0c9a0',12)+RU(236,10+y,116,1)+E(246,t>.4?14:22,t>.4?'🖐️':'🤏',26)+op(c(t,.7,.8),LB(306,110,'caught!'));},
 t=>RU(100,20,160,1)+AR(136,176,136,100,RD)+P('M80 100h70','none','#f0c9a0',12)+op(c(t,.3,.6),LB(200,136,'15 cm'))+op(c(t,.6,1),LB(260,60,'ten times, then the mean')),
 rec(['test','mean / cm','time / s'],[['right hand','15','0.17'],['left hand','17','0.19'],['with music','20','0.20']])],
'b10-sweat':[
 t=>[110,250].map((x,i)=>tb(x,130,0,W,'',180)+R(x-18,L(-60,70,c(t,i*.4,i*.4+.45)),36,90,'#fff','stroke="#94a3b8" stroke-width="2" rx="4"')+op(c(t,i*.4+.4,i*.4+.55),LN(x-18,84,x+18,84,'#dc2626',3)+LN(x-18,146,x+18,146,'#dc2626',3))+T(x,206,'AB'[i],14)).join(''),
 t=>[110,250].map((x,i)=>tb(x,130,0,W,'',180)+R(x-18,70,36,90,i?'#fff':mix('#ffffff','#a9d3ee',t),'stroke="#94a3b8" stroke-width="2" rx="4"')).join('')+dp(110,L(20,50,c(t,0,.2)),W,(t*3)%1)+T(110,206,'A: wet',13)+T(250,206,'B: dry',13),
 t=>[110,250].map((x,i)=>tb(x,130,.6*c(t,i*.5,i*.5+.45),'#f9c9a8','',180)+R(x-18,70,36,90,i?'#fff':'#a9d3ee','stroke="#94a3b8" stroke-width="2" rx="4" opacity=".8"')).join('')+(t<1?pour(t<.5?110:250,22,'#f9c9a8',(t*2)%1,1,'hot water',120):'')+T(110,206,'A',14)+T(250,206,'B',14),
 t=>[110,250].map((x,i)=>tb(x,120,.6,'#f9c9a8','',180)+TH(x,10,130,L(.85,i?.6:.35,t))+R(x-18,80,36,84,i?'#fff':'#a9d3ee','stroke="#94a3b8" stroke-width="2" rx="4" opacity=".8"')+T(x,206,i?'B: dry':'A: wet',13)).join('')+stm(80,90,t)+SW(320,80,(t*6)%1,'every 2 min'),
 plot('time / min','temperature / °C',v=>.15+.75*Math.exp(-1.6*v),{f2:v=>.15+.75*Math.exp(-.8*v),names:['A wet','B dry'],n:7})],
'p5-ohm':[
 t=>op(c(t,0,.2),PS(70,40,'2 V'))+op(c(t,.2,.4),P('M104 40H150M176 40h20M234 40h80v120','none',K)+LN(150,40,174,28,K,3)+MT(215,40,'A'))+R(60,152,254,16,'#ffe9a8',SK)+LN(60,152,314,152,'#8b5e3c',4)+P('M36 40H20V152H60','none',K)+op(c(t,.6,.9),P('M80 152V104H166M204 104H290V152','none','#2563eb')+MT(185,104,'V')),
 t=>R(40,120,280,18,'#ffe9a8',SK)+LN(40,120,320,120,'#8b5e3c',4)+G(60,L(40,118,c(t,0,.4)),1,P('M-6-26L0 0L6-26z',RD))+G(L(300,112,c(t,.4,.8)),118,1,P('M-6-26L0 0L6-26z','#111'))+op(c(t,.8,1),AR(62,156,110,156)+AR(110,156,62,156)+LB(86,180,'20 cm')),
 t=>PS(70,60)+P(`M104 60H150M184 60H226M264 60h50v110H20V60h16`,'none',K)+LN(150,60,L(176,184,c(t,.2,.35)-c(t,.8,.95)),L(38,60,c(t,.2,.35)-c(t,.8,.95)),K,3)+MT(245,60,'A',t>.35&&t<.85?'0.94 A':'0.00 A')+P('M96 170V112H150M190 112H244V170','none','#2563eb')+LN(90,170,250,170,'#8b5e3c',6)+MT(170,112,'V',t>.35&&t<.85?'1.1 V':'0.0 V')+LB(180,20,t<.35?'close the switch':t<.8?'read both meters':'open the switch'),
 vals(['20 cm','40 cm','60 cm','80 cm','100 cm'],(i,v,q)=>P(`M60 96V64H81M119 64H221M259 64H${n(60+(i+q)*48+4)}`,'none','#2563eb',2,'opacity="0"')+P(`M60 94V42H221M${n(60+(i+q)*48+4)} 94V50H259`,'none','#2563eb',2)+P(`M60 94V72H81M119 72H150M176 72H200V160H${n(60+(i+q)*48+4)}V120`,'none',K,2)+CE(163,72)+R(40,120,280,18,'#ffe9a8',SK)+LN(40,120,320,120,'#8b5e3c',4)+LN(60,120,60+(i+q)*48+4,120,RD,6)+G(60,118,1,P('M-6-26L0 0L6-26z',RD))+G(60+(i+q)*48+4,118,1,P('M-6-26L0 0L6-26z','#111'))+MT(100,64,'A',['0.94','0.70','0.54','0.44','0.38'][i])+MT(240,64,'V',['1.1','1.7','1.9','2.1','2.3'][i])),
 calc('20 cm: 1.1 V and 0.94 A','R = V ÷ I = 1.1 ÷ 0.94','R = 1.2 Ω'),
 plot('length / cm','resistance / Ω',v=>.9*v,{n:6})],
'p5-field':[
 t=>R(40,20,280,164,'#fff',SK)+G(0,L(-60,0,c(t,0,.4)),1,MG(140,90,80,26))+op(c(t,.5,.8),R(136,86,88,34,'none','stroke="#111" stroke-width="2" stroke-dasharray="6 4"'))+E(L(136,226,c(t,.4,.8)),88,'✏️',20),
 t=>R(40,20,280,164,'#fff',SK)+MG(140,90,80,26)+G(118,L(20,84,c(t,0,.4)),1,C(0,0,13,'#fff',SK)+P('M-10 6L10-6',RD,RD,4))+op(c(t,.5,.7),C(132,76,3,'#111'))+op(c(t,.7,.9),C(104,93,3,'#111'))+LB(80,40,'dot at each end'),
 t=>R(40,20,280,164,'#fff',SK)+MG(140,90,80,26)+C(132,76,3,'#111')+C(108,60,3,'#111')+G(L(120,96,t),L(68,48,t),1,C(0,0,13,'#fff',SK)+LN(-9,-6,9,6,RD,4),L(0,10,t))+op(c(t,.7,1),C(86,40,3,'#111')),
 t=>{const p=v=>[180-L(46,-46,v),90-50*Math.sin(v*3.14)];return R(40,20,280,164,'#fff',SK)+MG(140,90,80,26)+Array.from({length:9},(_,i)=>i/8<=t?C(...p(i/8),3.2,'#111'):'').join('')+G(...p(t),1,C(0,0,12,'#fff',SK)+LN(-8,0,8,0,RD,4),L(-60,60,t));},
 t=>R(40,20,280,164,'#fff',SK)+MG(140,90,80,26)+P('M134 90Q136 40 180 40T226 90','none','#2563eb',3,`stroke-dasharray="190" stroke-dashoffset="${n(190*(1-c(t,0,.7)))}"`)+op(c(t,.7,1),AR(170,40.5,192,40.5,'#2563eb')+LB(180,64,'N to S')),
 t=>R(30,8,300,180,'#fff',SK)+MG(140,86,80,26)+[26,46,70].map((h,i)=>op(c(t*3,i,i+.8),[-1,1].map(d=>P(`M${140-i*4} ${99+d*6}C${112-i*24} ${99+d*h*.7} ${140-i*10} ${99+d*h} 180 ${99+d*h}S${248+i*24} ${99+d*h*.7} ${220+i*4} ${99+d*6}`,'none','#2563eb',2.2)+AR(174,99+d*h,188,99+d*h,'#2563eb',2.2)).join(''))).join('')+op(c(t,.8,1),AR(138,99,60,99,'#2563eb',2.2)+AR(300,99,224,99,'#2563eb',2.2))],
'p5-charge':[
 t=>P('M180 10V60M150 60h60v14h-60z','none',K)+R(110,64,140,12,'#8fb8de',SK)+G(L(130,220,Math.abs(Math.sin(t*9))),70,1,E(0,16,'🧽',34))+op(c(t,.5,1),[0,1,2,3,4].map(i=>T(126+i*28,58,'−',18,'middle','#2563eb')).join('')),
 t=>G(180,70,1,LN(0,-60,0,-6)+R(-70,-6,140,12,'#8fb8de',SK)+[0,1,2].map(i=>T(24+i*20,-10,'−',16,'middle','#2563eb')).join(''),-16*c(t,.4,1))+G(L(350,282,c(t,0,.4)),L(150,112,c(t,0,.4)),1,R(-20,-6,90,12,'#8fb8de',SK)+T(-6,-10,'− − −',15,'middle','#2563eb'))+op(c(t,.6,1),LB(100,150,'same charges repel')),
 t=>G(180,70,1,LN(0,-60,0,-6)+R(-70,-6,140,12,'#8fb8de',SK)+[0,1,2].map(i=>T(24+i*20,-10,'−',16,'middle','#2563eb')).join(''),12*c(t,.4,1))+G(L(350,288,c(t,0,.4)),L(150,124,c(t,0,.4)),1,R(-20,-6,90,12,'#f3dfa0',SK)+T(-6,-10,'+ + +',15,'middle',RD))+op(c(t,.6,1),LB(100,150,'opposite charges attract')),
 t=>E(300,130,'✋',40)+R(150,114,130,12,'#c2703d',SK)+[0,1,2,3].map(i=>T(L(170+i*26,320,c(t,.3,.9)),L(108,186,c(t,.3,.9)),'−',18,'middle','#2563eb')).join('')+LB(150,60,'charge leaves through your hand')+op(c(t,.8,1),T(150,160,'metals are conductors: no charge stays',12)),
 t=>R(110,70,150,12,'#8fb8de',SK)+T(180,64,'− − − − −',16,'middle','#2563eb')+Array.from({length:10},(_,i)=>R(110+i*15,L(182,86+(i%3)*4,c(t,.3+i*.03,.7+i*.03)),9,6,['#fff','#fde68a','#fca5a5'][i%3],'stroke="#94a3b8"')).join('')+T(180,150,t<.4?'small pieces of paper':'the paper jumps up',13)],
'c11-brom':[
 t=>tb(180,120,.2*c(t,.4,.9),'#d6e8f2')+dp(180,L(10,70,c(t,0,.3)),'#d6e8f2',(t*3)%1)+LB(280,110,'1 cm³'),
 t=>tb(180,120,.2+.2*c(t,.3,.9),mix('#d6e8f2','#ee8a2a',c(t,.3,.7)))+dp(180,L(10,64,c(t,0,.3)),'#ee8a2a',(t*4)%1)+LB(290,110,'orange bromine water'),
 t=>G(180,110,1,tb(0,120,.4,mix('#ee8a2a','#f6fafc',c(t,.4,1)),'',66)+G(0,L(-90,-58,c(t,0,.25)),1,bung(0,0)),18*Math.sin(t*40)*c(t,.25,.4))+T(300,110,'shake gently',13),
 t=>[['alkane','#ee8a2a'],['alkene','#f6fafc']].map(([s,f],i)=>tb(110+i*140,120,.4,mix('#ee8a2a',f,t))+bung(110+i*140,66)+T(110+i*140,206,s,13)).join('')+op(c(t,.7,1),LB(110,40,'stays orange')+LB(250,40,'colourless')),
 t=>[['hexane',0],['cyclohexene',1],['olive oil',1],['paraffin',0]].map(([s,q],i)=>tb(54+i*84,110,.4,mix('#ee8a2a',q?'#f6fafc':'#ee8a2a',c(t*4,i,i+.9)))+T(54+i*84,206,s,11.5)+op(c(t*4,i+.6,i+1),q?LB(54+i*84,50,'C=C'):T(54+i*84,54,'no C=C',12))).join('')],
'c11-fuel':[
 t=>stand(120,170,70,44)+R(160,56,60,66,'#cbd5e1',SK)+R(162,L(118,72,c(t,.1,.6)),56,L(2,48,c(t,.1,.6)),W,'opacity=".8"')+pour(190,24,W,c(t,.05,.65),1,'',110)+op(c(t,.6,.9),TH(190,14,90,.25,'20 °C')),
 t=>BL(180,t>.6?'84.60 g':'0.00 g',G(0,L(-110,0,c(t,0,.5)),1,P('M-24 0v-26q24-14 48 0v26z','#f1e3b8')+R(-5,-44,10,14,'#fff',SK)))+T(180,60,'burner + fuel',13),
 t=>stand(110,170,80,34)+R(160,46,60,60,'#cbd5e1',SK)+TH(190,8,82,.25)+G(L(300,190,c(t,0,.5)),190,1,P('M-24 0v-26q24-14 48 0v26z','#f1e3b8')+R(-4,-40,8,12,'#fff',SK)+flame(0,-40,.8,c(t,.6,.8))),
 t=>stand(110,170,80,34)+R(160,46,60,60,'#cbd5e1',SK)+TH(190+(t<.8?5*Math.sin(t*40):0),8,82,L(.25,.6,c(t,0,.8)),`${Math.round(L(20,40,c(t,0,.8)))} °C`)+G(190,190,1,P('M-24 0v-26q24-14 48 0v26z','#f1e3b8')+R(-4,-40,8,12,'#fff',SK)+flame(0,-40,.8,1-c(t,.85,.9))+op(c(t,.85,1),R(-12,-46,24,18,'#475569',SK)))+op(c(t,.85,1),LB(290,170,'+20 °C: cap on')),
 t=>BL(180,t>.6?'83.85 g':'0.00 g',G(0,L(-110,0,c(t,0,.5)),1,P('M-24 0v-26q24-14 48 0v26z','#f1e3b8')+R(-12,-44,24,16,'#475569',SK)))+op(c(t,.7,1),LB(180,50,'fuel used = 84.60 − 83.85 = 0.75 g')),
 rec(['fuel','rise / °C','fuel used / g','°C per g'],[['ethanol','20','0.75','27'],['propanol','20','0.66','30'],['butanol','20','0.61','33']])],
'b11-germ':[...[['A: wet, warm, air','#cfe6f5','☀️'],['B: dry, warm, air','#ffffff','☀️'],['C: wet, cold, air','#cfe6f5','❄️']].map(([s,f,e],j)=>t=>`<path d="M100 150h160v26q0 12-12 12H112q-12 0-12-12z" fill="#d6e8f2" ${SK}/>`+cw(180,184,f,140)+Array.from({length:10},(_,i)=>{const q=c(t,i*.07,i*.07+.3);return q>0?seed(128+i*11.5,L(60,168-(i%2)*4,q)):'';}).join('')+E(320,70,e,38)+(j===2?R(286,90,66,96,'none','stroke="#64748b" stroke-width="4" rx="8"')+T(319,142,'4 °C',13):'')+(j!==1?dp(120,100,W,(t*3)%1):NO(120,110))+LB(170,40,s)),
 t=>tb(180,140,.6,W,Array.from({length:10},(_,i)=>seed(172+(i%3)*8,180-Math.floor(i/3)*7)).join('')+op(c(t,.4,.7),R(168,88,24,16,OIL)))+LB(80,60,'boiled water')+op(c(t,.5,.8),LB(280,96,'oil: no oxygen'))+E(320,60,'☀️',36)+T(180,206,'D',14),
 t=>['A','B','C','D'].map((s,i)=>`<path d="M${24+i*82} 140h66v24q0 8-8 8h-50q-8 0-8-8z" fill="#d6e8f2" ${SK}/>`+[0,1,2,3].map(k=>seed(36+i*82+k*14,160,i===0?t:0)).join('')+T(57+i*82,192,s,14)).join('')+SW(180,60,t,'5 days',30),
 t=>[['A',9],['B',0],['C',1],['D',0]].map(([s,k],i)=>R(50+i*70,176-k*14*t,44,k*14*t,'#65a30d',SK)+T(72+i*70,205,s,14)+op(c(t,.6,1),T(72+i*70,168-k*14,k,15))).join('')+T(180,24,'seeds germinated out of 10',13)],
'b11-flower':[
 t=>LN(180,120,180,190,'#4d7c0f',7)+Array.from({length:6},(_,i)=>op(c(t*7,i,i+.5)*.6+.4,`<ellipse cx="0" cy="-42" rx="19" ry="42" fill="${i%2?'#f59bb8':'#ef7fa4'}" ${SK} transform="translate(180 108) rotate(${-75+i*30})"/>`)).join('')+P('M160 118q20 18 40 0l-8-16h-24z','#65a30d')+LB(66,70,'petals: 6')+LB(290,140,'sepals protect the bud'),
 t=>LN(180,120,180,190,'#4d7c0f',7)+[0,1,2,3,4,5].map(i=>{const q=c(t*6,i,i+.9);return`<ellipse cx="0" cy="-42" rx="19" ry="42" fill="#ef7fa4" ${SK} opacity="${n(1-q*.7)}" transform="translate(${n(180+q*(i%2?84:-84))} ${n(108+q*66)}) rotate(${-75+i*30})"/>`;}).join('')+fcp(L(210,280,(t*6)%1),L(90,140,(t*6)%1),2),
 t=>LN(180,120,180,190,'#4d7c0f',7)+[-2,-1,1,2].map(i=>LN(180,120,180+i*26,46,'#a3d977',3)+`<ellipse cx="${180+i*26}" cy="42" rx="6" ry="11" fill="#eab308" ${SK}/>`).join('')+G(L(330,248,c(t,.1,.5)),40,1,R(0,-14,40,30,'#fff',SK)+op(c(t,.5,.8),[0,1,2,3,4].map(i=>C(8+i*5,-4+(i%3)*6,2,'#eab308')).join('')))+LB(80,90,'anther + filament')+op(c(t,.7,1),LB(290,90,'pollen')),
 t=>LN(180,150,180,190,'#4d7c0f',7)+`<ellipse cx="180" cy="130" rx="20" ry="28" fill="#a3d977" ${SK}/>`+LN(180,104,180,54,'#a3d977',7)+`<ellipse cx="180" cy="50" rx="15" ry="7" fill="#65a30d" ${SK}/>`+['stigma','style','ovary'].map((s,i)=>op(c(t*3,i,i+.6),LN(200,[50,80,130][i],248,[50,80,130][i],GY)+LB(284,[50,80,130][i],s))).join(''),
 t=>`<ellipse cx="130" cy="120" rx="36" ry="58" fill="#a3d977" ${SK}/>`+op(c(t,.4,.6),`<ellipse cx="130" cy="120" rx="25" ry="46" fill="#e6f4d3" stroke="#65a30d"/>`+[0,1,2,3,4,5].map(i=>C(120+(i%2)*20,88+i*12,6,'#fff',SK)).join(''))+op(1-c(t,.4,.5),kn(L(110,120,c(t,0,.4)),L(30,150,c(t,0,.4)),70))+op(c(t,.6,.8),C(260,110,48,'#eaf4fb','stroke="#475569" stroke-width="6"')+LN(294,144,326,176,'#475569',9)+[0,1,2].map(i=>C(240+i*20,110+(i%2)*14,11,'#fff',SK)).join('')+LB(260,40,'ovules')),
 t=>R(60,16,184,172,'#fff',SK)+P('M146 176V130M146 130q-24-20 0-54q24 34 0 54M146 76V48','none','#111',2.4,`stroke-dasharray="320" stroke-dashoffset="${n(320*(1-c(t,0,.6)))}"`)+op(c(t,.5,.7),LN(152,48,200,48,K,1)+T(212,52,'stigma',10,'middle')+LN(160,104,200,104,K,1)+T(212,108,'ovary',10,'middle'))+E(L(120,190,c(t,0,.6)),L(60,150,c(t,0,.6)),'✏️',22)+op(c(t,.7,1),T(298,80,'magnification =',12)+T(298,102,'drawing size',12)+LN(256,108,340,108)+T(298,124,'real size',12))],
'p6-ser':[
 t=>P('M60 60H320V170H60Z','none',K,2.6)+R(86,46,70,28,'#eef5fb')+CE(120,60,'')+R(200,56,34,8,'#eef5fb')+LN(200,60,L(226,234,c(t,.4,.6)),L(44,60,c(t,.4,.6)),K,3)+BU(140,170,c(t,.6,.7)*.6)+BU(240,170,c(t,.6,.7)*.6)+MT(320,115,'A',t>.7?'0.2 A':'0 A'),
 vals(['here','or here','or here'],(i,v,q)=>P('M60 60H320V170H60Z','none',K,2.6)+R(86,46,70,28,'#eef5fb')+CE(120,60)+BU(140,170,.6)+BU(240,170,.6)+MT([320,190,60][i],[115,170,115][i],'A')+LB(190,116,'always 0.2 A')),
 t=>P('M60 70H320V150H60Z','none',K,2.6)+R(156,56,70,28,'#eef5fb')+CE(190,70)+BU(130,150,.6)+BU(250,150,.6)+op(c(t,0,.2)-c(t,.35,.4),P('M100 150V190H112M150 190H160V150','none','#2563eb')+MT(131,186,'V'))+op(c(t,.4,.5)-c(t,.7,.75),P('M220 150V190H232M270 190H280V150','none','#2563eb')+MT(251,186,'V'))+op(c(t,.75,.85),P('M150 70V30H170M210 30H230V70','none','#2563eb')+MT(190,28,'V'))+LB(190,112,t<.38?'3 V':t<.72?'3 V':'6 V = 3 V + 3 V'),
 t=>P('M40 60H300V180H40Z','none',K,2.6)+P('M210 60V180','none',K,2.6)+R(27,96,26,60,'#eef5fb')+G(40,126,1,CE(0,0),-90)+BU(210,140,1)+BU(300,140,1)+MT(120,60,'A',t>.5?'0.8 A':'')+MT(210,92,'A',t>.1?'0.4 A':'',15)+MT(300,92,'A',t>.3?'0.4 A':'',15)+op(c(t,.7,1),LB(160,24,'0.4 + 0.4 = 0.8 A')),
 t=>P('M60 60H300V180H60Z','none',K,2.6)+P('M190 60V180','none',K,2.6)+G(60,120,1,R(-14,-30,28,60,'#eef5fb')+CE(0,0),-90)+BU(190,120,1)+BU(300,120,1)+op(c(t,.1,.3),P('M190 84H232V102M232 138V156H190','none','#2563eb')+MT(232,120,'V','6 V',16))+op(c(t,.5,.7),P('M300 84H342V102M342 138V156H300','none','#2563eb')+MT(340,120,'V','6 V',16)),
 t=>T(90,28,'series',14)+P('M20 60H160V150H20Z','none',K,2.4)+BU(60,150,1-c(t,.4,.5),12)+op(1-c(t,.4,.5),BU(120,150,1,12))+op(c(t,.4,.5),R(106,140,28,20,'#eef5fb')+BU(120,L(150,100,c(t,.4,.8)),0,12))+T(270,28,'parallel',14)+P('M200 60H340V170H200Z M270 60V170','none',K,2.4)+BU(270,115,1,12)+op(1-c(t,.4,.5),BU(340,115,1,12))+op(c(t,.4,.5),R(330,100,20,30,'#eef5fb')+BU(320,L(115,80,c(t,.4,.8)),0,12))+op(c(t,.7,1),T(90,205,'both go out',13,'middle',RD)+T(270,205,'the other stays on',13,'middle','#15803d'))],
'p6-fuse':[
 t=>P('M40 60H320V160H40Z','none',K,2.6)+R(74,40,72,42,'#eef5fb')+PS(110,60,'0–6 V')+op(c(t,.1,.3),MT(220,60,'A'))+op(c(t,.3,.5),BU(320,110,0))+op(c(t,.5,.7),R(96,152,50,16,'#fff',SK)+AR(100,180,146,142,K,2))+op(c(t,.7,1),R(200,150,70,20,'#fff',SK)+LN(200,160,270,160,GY,2)+LB(236,190,'thin fuse wire'))+R(180,96,8,86,'#bfe3f7','opacity=".6"'),
 t=>P('M40 60H320V160H40Z','none',K,2.6)+R(74,40,72,42,'#eef5fb')+PS(110,60)+MT(220,60,'A',(2*t).toFixed(1)+' A')+BU(320,110,t)+R(96,152,50,16,'#fff',SK)+AR(L(130,100,t),186,L(140,110,t),146,K,2)+R(200,150,70,20,'#fff',SK)+LN(200,160,270,160,mix('#94a3b8','#ef4444',t),2.4),
 t=>P('M40 60H320V160H40Z','none',K,2.6)+R(74,40,72,42,'#eef5fb')+PS(110,60)+MT(220,60,'A',t<.5?'2.1 A':'0 A')+BU(320,110,t<.5?1:0)+R(200,150,70,20,'#fff',SK)+(t<.5?LN(200,160,270,160,'#ef4444',3):LN(200,160,226,160,GY,2.4)+LN(246,160,270,160,GY,2.4)+op(1-c(t,.7,1),C(236,160,20*c(t,.5,.7),'#fde047','opacity=".8"')))+op(c(t,.6,.9),LB(110,112,'melted at 2.1 A')),
 vals(['thin','medium','thick'],(i,v,q)=>R(60,90,240,40,'#fff',`rx="8" ${SK}`)+(q<.75?LN(70,110,290,110,mix('#94a3b8','#ef4444',q*1.3),2+i*3):LN(70,110,164,110,GY,2+i*3)+LN(196,110,290,110,GY,2+i*3))+LB(180,164,`${(q<.75?q/.75*[2.1,4.8,9.6][i]:[2.1,4.8,9.6][i]).toFixed(1)} A`)+T(180,205,'thicker wire needs a larger current',12.5)),
 t=>P('M60 60H300V160H60Z','none',K,2.6)+R(56,96,8,30,'#eef5fb')+G(60,110,1,CE(0,0),-90)+BU(300,110,1-c(t,.4,.5))+R(145,150,70,20,'#fff',SK)+(t<.4?LN(145,160,215,160,'#ef4444',3):LN(145,160,170,160)+LN(190,160,215,160))+op(c(t,.5,.8),LB(180,40,'the circuit is broken: the lamp goes out'))],
'c12-ions':[
 t=>bun(180,1)+LN(L(40,176,c(t,.1,.4)),104,L(-60,76,c(t,.1,.4)),104,K,3)+op(c(t,.4,.6),flame(180,150,1.35)+P('M180 144q-22-20 0-64q22 40 0 64z','#22c55e','none',0,'opacity=".75"'))+op(c(t,.6,.9),LB(284,80,'blue-green: copper')),
 t=>tb(180,130,.35+.2*c(t,.5,.9),'#8fcdf0',op(c(t,.25,.45),P('M168 160q12-14 24 0v16a12 12 0 0 1-24 0z','#5aa9e0','#5aa9e0')))+dp(180,L(10,50,c(t,0,.15)),CL,t<.5?(t*5)%1:0)+(t>.5&&t<.9?LN(180,50,180,110,CL,6):'')+LB(290,90,t<.5?'a few drops':'then excess')+op(c(t,.3,.5),LB(80,150,'light blue solid')),
 t=>tb(180,130,.35+.2*c(t,.5,.9),mix('#8fcdf0','#1e3a9e',c(t,.55,.95)),op(c(t,.2,.4)-c(t,.6,.9),P('M168 160q12-14 24 0v16a12 12 0 0 1-24 0z','#5aa9e0','#5aa9e0')))+dp(180,L(10,50,c(t,0,.15)),CL,t<.5?(t*5)%1:0)+LB(290,90,t<.5?'a few drops':'then excess')+op(c(t,.8,1),LB(80,150,'dark blue solution')),
 t=>tb(180,130,.4,'#dcebf4',op(c(t,.6,.9),P('M168 158q12-14 24 0v18a12 12 0 0 1-24 0z','#ffffff',GY,1.4)))+dp(180,L(10,50,c(t,0,.1)),CL,t<.45?(t*4)%1:0)+(t>=.45?dp(180,50,'#eef2f6',(t*4)%1):'')+LB(290,80,t<.45?'1. nitric acid':'2. silver nitrate')+op(c(t,.8,1),LB(80,160,'white: chloride')),
 t=>tb(180,130,.4,'#dcebf4',op(c(t,.6,.9),P('M168 158q12-14 24 0v18a12 12 0 0 1-24 0z','#ffffff',GY,1.4)))+dp(180,50,t<.45?CL:'#eef2f6',(t*4)%1)+LB(290,80,t<.45?'1. nitric acid':'2. barium nitrate')+op(c(t,.8,1),LB(80,160,'white: sulfate')),
 rec(['test','result','ion'],[['flame','blue-green','Cu²⁺'],['ammonia','dark blue','Cu²⁺'],['silver nitrate','white solid','Cl⁻']])],
'c12-gas':[
 t=>tb(140,120,0,W,'',180)+T(140,130,'H₂',15)+G(L(320,160,c(t,.1,.5)),L(30,52,c(t,.1,.5)),1,LN(0,0,80,-16,'#b98b4e',5)+flame(-2,6,.6))+op(c(t,.5,.6)-c(t,.85,1)*.5,C(144,52,30,'#fde047','opacity=".7"')+T(144,40,'POP!',18,'middle',RD)),
 t=>tb(140,130,0,W,'',180)+T(140,170,'O₂',15)+G(L(300,142,c(t,.1,.5)),L(20,L(40,96,c(t,.3,.6)),c(t,.1,.5)),1,LN(0,0,30,-70,'#b98b4e',5)+C(0,0,5,'#ef4444')+(t>.6?flame(0,6,.8,c(t,.6,.75)):''))+op(c(t,.7,1),LB(270,110,'relights')),
 t=>tb(90,120,.3,CL,bub(90,176,150,t,6,2.6,7))+bung(90,64)+P('M90 60V34H240V160','none','#7aa7c7',5)+tb(240,120,.5,mix('#f3f9fc','#cfd6d8',t),bub(240,170,130,t*2,4,3.4,5))+T(90,206,'CO₂',13)+T(240,206,'limewater turns cloudy',12.5),
 t=>tb(140,130,.15,CL,'',180)+T(140,120,'NH₃',14)+G(L(320,150,c(t,.1,.5)),44,1,R(0,-6,90,14,mix('#e5484d','#3b82f6',c(t,.55,.9)),SK))+op(c(t,.8,1),LB(240,100,'red litmus turns blue')),
 t=>R(60,14,240,176,'#e7eef4',`rx="6" stroke="#64748b" stroke-width="5"`)+R(66,14,228,30,'#cfd9e2',SK)+T(180,34,'fume cupboard',12.5)+tb(150,100,1,'#e3eec0','',180)+T(150,140,'Cl₂',14)+G(L(320,160,c(t,.1,.5)),74,1,R(0,-6,84,14,mix('#3b82f6','#ffffff',c(t,.55,.9)),SK))+op(c(t,.8,1),LB(230,120,'bleached white')),
 rec(['gas','test','result'],[['hydrogen','lit splint','pop'],['oxygen','glowing splint','relights'],['carbon dioxide','limewater','cloudy'],['ammonia','red litmus','blue'],['chlorine','litmus','bleached']])],
'b12-model':[
 t=>[90,270].map((x,j)=>P(`M${x-50} 80q-10 106 50 106t50-106z`,'#e9dcc3')+Array.from({length:20},(_,i)=>{const q=c(t*22,i,i+1);return q>0?C(x-32+(i%5)*16,L(20,176-Math.floor(i/5)*17,q),7,i%2?RD:'#fff',SK):'';}).join('')+T(x,206,j?'mother':'father',13)).join('')+T(180,60,'10 red + 10 white in each',13),
 t=>[90,270].map(x=>P(`M${x-50} 90q-10 96 50 96t50-96z`,'#e9dcc3')).join('')+E(180,180,'🙈',30)+C(L(90,162,c(t,.2,.7)),L(130,56,c(t,.2,.7)),11,RD,SK)+C(L(270,198,c(t,.2,.7)),L(130,56,c(t,.2,.7)),11,'#fff',SK)+op(c(t,.75,1),LB(180,26,'one offspring: Rr')),
 rec(['offspring','beads','genotype','phenotype'],[['1','red, white','Rr','red'],['2','white, white','rr','white'],['3','red, red','RR','red']]),
 t=>[['red',15,RD],['white',5,'#fff']].map(([s,k,f],i)=>R(90+i*110,176-k*9*t,70,k*9*t,f,SK)+T(125+i*110,205,s,14)+op(c(t,.6,1),T(125+i*110,166-k*9,k,15))).join('')+op(c(t,.8,1),LB(300,60,'3 : 1')),
 t=>[['red',.75,RD],['white',.25,'#fff']].map(([s,k,f],i)=>R(90+i*110,176-150*k*t,70,150*k*t,f,SK)+T(125+i*110,205,s,14)).join('')+Array.from({length:6},(_,i)=>op(c(t*6,i,i+.5),E(20+i*24,40,'🧑‍🎓',20))).join('')+op(c(t,.8,1),LB(290,40,'bigger sample: closer to 3 : 1'))],
'p7-emag':[
 t=>R(70,100,220,22,'#8a94a0',SK)+Array.from({length:20},(_,i)=>t*20>i?P(`M${94+i*8.6} 98q9 13 0 28`,'none','#c2703d',4.4):'').join('')+P('M94 98V60H40','none','#c2703d',4)+op(c(t,.9,1),P('M266 98V60H320','none','#c2703d',4))+LB(180,170,`turns: ${Math.round(20*t)}`),
 t=>P('M40 50H320V150H40Z','none',K,2.6)+R(56,30,68,40,'#eef5fb')+PS(90,50)+op(c(t,.1,.3),MT(180,50,'A'))+op(c(t,.3,.5),R(230,42,44,16,'#fff',SK)+AR(234,72,272,30,K,2))+op(c(t,.5,.7),R(306,84,28,30,'#eef5fb')+LN(320,114,334,90,K,3))+op(c(t,.7,1),R(100,140,120,20,'#8a94a0',SK)+Array.from({length:12},(_,i)=>P(`M${112+i*8.4} 138q8 12 0 24`,'none','#c2703d',3.6)).join('')),
 t=>MT(110,90,'A',(.5*c(t,0,.8)).toFixed(2)+' A',36)+R(200,80,120,24,'#fff',SK)+AR(L(300,240,t),140,L(310,250,t),66,K,3)+T(260,160,'variable resistor',12.5),
 t=>{const y=L(60,130,c(t,0,.4))-L(0,70,c(t,.5,.9));return R(166,y-70,26,90,'#8a94a0',SK)+Array.from({length:7},(_,i)=>P(`M164 ${y-60+i*9}q16 8 30 0`,'none','#c2703d',4)).join('')+Array.from({length:14},(_,i)=>P(`M${110+i*10} ${184-(i%3)*3}h12`,'none',GY,4)).join('')+(t>.4?Array.from({length:8},(_,i)=>P(`M${170+(i%2)*10} ${y+24+i*5}h10`,'none','#475569',4)).join(''):'')+op(c(t,.85,1),LB(290,70,'8 clips'));},
 t=>R(166,20,26,80,'#8a94a0',SK)+Array.from({length:7},(_,i)=>P(`M164 ${28+i*9}q16 8 30 0`,'none','#c2703d',4)).join('')+Array.from({length:8},(_,i)=>P(`M${L(170+(i%2)*10,140+i*11,c(t,.4,.8))} ${n(L(104+i*5,184,c(t,.4,.7)))}h10`,'none','#475569',4)).join('')+LN(270,80,L(320,310,c(t,.2,.4)),L(80,50,c(t,.2,.4)),K,4)+C(270,80,4,K)+C(320,80,4,K)+T(296,110,'switch off',13),
 vals(['0.5 A','1.0 A','1.5 A','2.0 A','2.5 A'],(i,v,q)=>R(166,36,26,56,'#8a94a0',SK)+Array.from({length:5},(_,k)=>P(`M164 ${44+k*9}q16 8 30 0`,'none','#c2703d',4)).join('')+Array.from({length:Math.round((4+i*4)*q)},(_,k)=>P(`M${160+(k%3)*13} ${98+Math.floor(k/3)*13}h10`,'none','#475569',4)).join('')+LB(290,120,`${4+i*4} clips`))],
'p7-ind':[
 t=>R(60,80,120,40,'#f1f5f9',SK)+Array.from({length:12},(_,i)=>P(`M${66+i*10} 78q8 22 0 44`,'none','#c2703d',4)).join('')+op(c(t,.2,.5),P('M66 122V170H250V140','none','#c2703d',3))+op(c(t,.5,.8),P('M176 78V50H310V90','none','#c2703d',3))+op(c(t,.1,.3),C(280,110,34,'#fff',SK)+LN(280,132,280,86,RD,3)+T(300,164,'centre zero',11.5)),
 ...[['push in',(t)=>[L(-70,44,c(t,.1,.8)),t>.1&&t<.85?32*Math.sin(c(t,.1,.85)*3.14):0]],['hold still: no reading',()=>[44,0]],['pull out: other way',(t)=>[L(44,-70,c(t,.1,.8)),t>.1&&t<.85?-32*Math.sin(c(t,.1,.85)*3.14):0]]].map(([s,f])=>t=>{const[x,a]=f(t);return R(110,80,100,40,'#f1f5f9',SK)+MG(x+20,90,80,20,1)+Array.from({length:10},(_,i)=>P(`M${116+i*10} 78q8 22 0 44`,'none','#c2703d',4)).join('')+P('M116 122V170H280V140M206 78V50H310V84','none','#c2703d',3)+C(290,110,34,'#fff',SK)+G(290,132,1,LN(0,0,0,-46,RD,3),a)+LB(110,30,s);}),
 vals(['faster','S pole','more turns','stronger'],(i,v,q)=>{const a=[52,-34,52,52][i]*Math.sin(Math.min(1,q*(i===0?1.6:1.1))*3.14),m=i===2?16:10;return R(110,80,100,40,'#f1f5f9',SK)+MG(L(-60,60,Math.min(1,q*(i===0?1.8:1.1))),i===3?84:90,80,i===3?32:20,i===1?0:1)+Array.from({length:m},(_,k)=>P(`M${116+k*(92/m)} 78q8 22 0 44`,'none','#c2703d',4)).join('')+C(290,110,34,'#fff',SK)+G(290,132,1,LN(0,0,0,-46,RD,3),a)+LB(180,170,i===1?'reading the other way':'larger reading');})],
'p7-motor':[
 t=>C(180,100,34,'#e2e8f0',SK)+Array.from({length:10},(_,i)=>t*10>i?`<ellipse cx="180" cy="100" rx="${42+i*1.6}" ry="${42+i*1.6}" fill="none" stroke="#c2703d" stroke-width="1.6"/>`:'').join('')+op(c(t,.8,1),LN(120,100,60,100,'#c2703d',4)+LN(240,100,300,100,'#c2703d',4)+LB(180,176,'10 turns, two straight ends')),
 t=>C(180,90,44,'none','stroke="#c2703d" stroke-width="7"')+R(60,84,76,12,'#c2703d',SK)+R(224,84,76,12,'#c2703d',SK)+R(62,86,72*c(t,0,.45),8,'#f7d9b8')+R(226,86,72*c(t,.5,.95),4,'#f7d9b8')+R(L(60,130,(t*4)%1)+(t>.5?166:0),70,22,20,'#d9b26f',SK)+T(98,130,'all bare',13)+T(262,130,'one side bare',13),
 t=>CE(180,170)+R(150,120,60,16,'#94a3b8',SK)+op(c(t,.1,.5),P('M140 170H110V80q8-12 16 0','none',GY,5))+op(c(t,.5,.9),P('M220 170H250V80q-8-12-16 0','none',GY,5))+T(180,150,'magnet',11.5),
 t=>CE(180,176)+R(150,136,60,16,'#dc2626',SK)+P('M140 176H110V80q8-12 16 0M220 176H250V80q-8-12-16 0','none',GY,5)+LN(104,78,256,78,'#c2703d',4)+`<ellipse cx="180" cy="78" rx="34" ry="${n(34*Math.abs(Math.cos(t*t*22)))}" fill="none" stroke="#c2703d" stroke-width="6"/>`+op(c(t,.4,.7),P('M226 44q22 20 6 48','none',RD,3)+T(290,60,'it spins',14)),
 t=>CE(180,176)+G(180,144,1,R(-30,-8,60,8,'#dc2626',SK)+R(-30,0,60,8,'#2563eb',SK),180*c(t,.1,.4))+P('M140 176H110V80q8-12 16 0M220 176H250V80q-8-12-16 0','none',GY,5)+LN(104,78,256,78,'#c2703d',4)+`<ellipse cx="180" cy="78" rx="34" ry="${n(34*Math.abs(Math.cos(t*18)))}" fill="none" stroke="#c2703d" stroke-width="6"/>`+op(c(t,.5,.8),AR(280,96,280,40)+T(300,120,'spins the other way',12)),
 vals(['10 turns','20 turns','stronger'],(i,v,q)=>R(150-(i===2?16:0),146,60+(i===2?32:0),16+(i===2?10:0),'#dc2626',SK)+P('M110 186V80q8-12 16 0M250 186V80q-8-12-16 0','none',GY,5)+LN(104,78,256,78,'#c2703d',4)+`<ellipse cx="180" cy="78" rx="34" ry="${n(34*Math.abs(Math.cos(q*[8,16,16][i])))}" fill="none" stroke="#c2703d" stroke-width="${[6,11,6][i]}"/>`+T(300,60,i?'faster':'slow',14))],
'b13-var':[
 t=>E(180,140,'🖐️',110)+op(c(t,.2,.5),RU(90,156,180))+op(c(t,.6,1),AR(178,40,138,40)+AR(182,40,235,40)+LB(180,24,'hand span: 17.5 cm')),
 rec(['span / cm','tally','number'],[['16.0–16.9','III','3'],['17.0–17.9','IIII II','7'],['18.0–18.9','IIII IIII','9'],['19.0–19.9','IIII','5']]),
 t=>E(90,130,'🙅',80)+T(90,170,'which arm is on top?',12.5)+[['left',11],['right',13]].map(([s,k],i)=>op(c(t,.3+i*.3,.5+i*.3),LB(260,80+i*40,`${s}: ${k}`))).join(''),
 t=>P('M50 20V176H330')+[3,7,9,5,2].map((k,i)=>R(60+i*46,176-k*15*c(t*5,i,i+.9),46,k*15*c(t*5,i,i+.9),'#7fb3e6',SK)).join('')+T(190,205,'hand span / cm',12.5)+op(c(t,.8,1),LB(280,40,'bars touch')),
 t=>P('M50 20V176H330')+[['left',11],['right',13]].map(([s,k],i)=>R(90+i*110,176-k*10*c(t*2,i,i+.9),60,k*10*c(t*2,i,i+.9),'#f59e0b',SK)+T(120+i*110,205,s,13)).join('')+op(c(t,.8,1),LB(280,40,'gaps between bars'))],
'b13-hunt':(()=>{const M=(x,y,f,o=1)=>op(o,P(`M${x} ${y}q-14-14-16 2q4 10 16 4q12 6 16-4q-2-16-16-2z`,f,'#111',1)),pos=i=>[70+(i%5)*54+(i*13)%20,50+Math.floor(i/5)*36+(i*7)%12],bg=f=>R(30,20,300,164,f,SK);return[
 t=>bg('#3b3f46')+Array.from({length:20},(_,i)=>M(...pos(i),i%2?'#e8e2d0':'#4b5058',c(t*20,i,i+1))).join('')+T(180,204,'10 dark + 10 pale',12.5),
 t=>bg('#3b3f46')+Array.from({length:20},(_,i)=>M(...pos(i),i%2?'#e8e2d0':'#4b5058',(i%2&&i<17)||i===4||i===10?1-c(t*10,Math.floor(i/2),Math.floor(i/2)+.8):1)).join('')+E(L(90,280,(t*4)%1),L(70,150,(t*2.3)%1),'🤏',34),
 t=>bg('#3b3f46')+Array.from({length:20},(_,i)=>(i%2&&i<17)||i===4||i===10?'':M(...pos(i),i%2?'#e8e2d0':'#4b5058')).join('')+op(c(t,.3,.7),LB(110,196,'dark left: 8')+LB(250,196,'pale left: 2')),
 t=>bg('#3b3f46')+Array.from({length:20},(_,i)=>i<10?M(...pos(i*2),i<8?'#4b5058':'#e8e2d0'):M(...pos((i-10)*2+1),i<18?'#4b5058':'#e8e2d0',c(t,.3,.8))).join('')+LB(180,199,'× 2: 16 dark, 4 pale'),
 plot('generation','number of moths',v=>.5+.45*(1-Math.exp(-3*v)),{f2:v=>.5-.45*(1-Math.exp(-3*v)),names:['dark','pale'],n:5}),
 t=>bg('#f3ecd8')+Array.from({length:20},(_,i)=>M(...pos(i),i%2?'#efe6cd':'#4b5058',i%2||i>16?1:1-c(t*10,i/2,i/2+.8))).join('')+op(c(t,.8,1),LB(180,199,'now the pale moths survive'))];})(),
'p8-dice':(()=>{const D=(x,y,v,s=18)=>R(x,y,s,s,v===6?'#fca5a5':'#fff',`rx="4" stroke="#334155" stroke-width="1.5"`)+(v===6?[0,1,2].map(k=>C(x+s*.3,y+s*(.22+k*.28),1.6,'#111')+C(x+s*.7,y+s*(.22+k*.28),1.6,'#111')).join(''):C(x+s/2,y+s/2,2,'#111'));const g=i=>[40+(i%10)*28,34+Math.floor(i/10)*30],six=i=>(i*7+3)%6===0;return[
 t=>Array.from({length:50},(_,i)=>{const[x,y]=g(i),q=c(t,.1+(i%7)*.05,.6+(i%7)*.05);return D(L(180,x,q),L(-30,y,q),q>=1&&six(i)?6:1);}).join('')+T(180,204,'100 dice (50 shown)',12.5),
 t=>Array.from({length:50},(_,i)=>{const[x,y]=g(i);return six(i)?op(1-c(t,.3+(i%9)*.05,.6+(i%9)*.05),D(x,L(y,-20,c(t,.3,.9)),6)):D(x,y,1);}).join('')+LB(180,199,'a six = decayed: take it away'),
 rec(['throw','dice left'],[['0','100'],['1','83'],['2','70'],['3','58']]),
 vals(['throw 2','throw 4','throw 8','throw 12'],(k,v,q)=>Array.from({length:[35,24,12,6][k]},(_,i)=>{const[x,y]=g(i);return D(x+3*Math.sin(q*30+i)*(1-q),y+8,1);}).join('')+LB(180,199,`left: ${[70,48,23,11][k]}`)),
 plot('number of throws','dice left',v=>.95*Math.pow(.5,v*3.2),{n:9}),
 t=>plot('number of throws','dice left',v=>.95*Math.pow(.5,v*3.2),{n:9,x:(q,X,Y)=>op(c(t,.2,.5),LN(58,Y(.475),X(.3125),Y(.475),'#16a34a',2.4,'stroke-dasharray="6 4"'))+op(c(t,.5,.8),LN(X(.3125),Y(.475),X(.3125),172,'#16a34a',2.4,'stroke-dasharray="6 4"')+LB(230,60,'half are left after about 4 throws'))})(1)];})(),
'p8-abs':(()=>{const det=(v)=>R(30,84,90,40,'#475569',SK)+R(120,92,10,24,'#cbd5e1',SK)+R(40,94,54,20,'#10231a')+T(67,108,v,12,'middle','#7ef59b'),src=(x,s,f='#fde047')=>R(x,90,18,28,f,SK)+T(x+9,136,s,13),ray=(x0,x1,t,f,k=3)=>Array.from({length:k},(_,i)=>C(L(x0,x1,(t*3+i/k)%1),97+i*7,3,f)).join('');return[
 t=>det(Math.round(20*t))+SW(260,90,t,'1 minute',30)+LB(260,170,'background: 20'),
 t=>det('20')+src(L(330,220,c(t,.1,.7)),'α')+P(`M${n(L(342,232,c(t,.1,.7)))} 88L${n(L(360,300,c(t,.1,.7)))} 20`,'none',GY,5)+op(c(t,.7,1),AR(216,160,134,160)+AR(134,160,216,160)+LB(176,180,'3 cm')),
 t=>det(Math.round(640*t))+src(220,'β')+ray(214,134,t,'#2563eb',5)+SW(310,80,t,'1 min',24)+T(170,50,'no absorber',13),
 vals(['paper','aluminium','lead'],(i,v,q)=>det([610,24,20][i])+src(240,'β')+R(170,72,[3,9,22][i],64,['#fff','#cbd5e1','#64748b'][i],SK)+ray(234,174,q,'#2563eb',5)+(i===0?ray(168,134,q,'#2563eb',4):'')),
 vals(['α','β','γ'],(i,v,q)=>[0,1,2].map(k=>R(130+k*60,50,[3,9,22][k],100,['#fff','#cbd5e1','#64748b'][k],SK)+T(134+k*60,170,['paper','aluminium','lead'][k],11.5)).join('')+src(40,v,['#fca5a5','#93c5fd','#c4b5fd'][i])+LN(62,104,L(62,[130,190,330][i],q),104,[RD,'#2563eb','#7c3aed'][i],4)),
 rec(['source','none','paper','aluminium','lead'].slice(0,4),[['α','450','21','20'],['β','640','610','24'],['γ','380','378','360'],['background','20','20','20']])];})(),
'p9-scale':(()=>{const pl=[['Mercury',.06,'#a8a29e'],['Venus',.11,'#e8c27a'],['Earth',.15,'#3b82f6'],['Mars',.23,'#dc6b3d'],['Jupiter',.78,'#d9a066'],['Saturn',1.43,'#e3cf8a'],['Uranus',2.87,'#8fd3e0'],['Neptune',4.5,'#4169c8']],roll=R(10,90,340,36,'#fff',SK),X=v=>24+v*70;return[
 t=>roll+op(c(t,.3,.6),RU(24,130,70))+op(c(t,.5,.8),LB(110,60,'1 m = 1000 million km'))+C(24,108,9,'#facc15',SK),
 calc('Earth is 150 million km from the Sun','150 ÷ 1000 = 0.15 m','so mark the Earth at 15 cm'),
 t=>roll+C(24,L(20,108,c(t,0,.6)),12,'#facc15',SK)+op(c(t,.6,1),T(30,150,'Sun',13)),
 t=>roll+C(24,108,11,'#facc15',SK)+pl.map(([s,d,f],i)=>op(c(t*8,i,i+.7),C(X(d),108,i>3?7:3.4,f,'stroke="#334155"')+(i>3||i===2?T(X(d),i===2?80:150,s,11):''))).join('')+E(X(pl[Math.min(7,Math.floor(t*8))][1])+10,96,'✏️',18),
 t=>R(10,90,340,36,'#fff',SK)+C(24,108,11,'#facc15',SK)+C(90,108,5,'#dc6b3d',SK)+T(90,84,'Mars',12)+C(300,108,10,'#d9a066',SK)+T(300,84,'Jupiter',12)+Array.from({length:26},(_,i)=>op(c(t*26,i,i+1),C(150+(i*13)%60,97+(i*7)%22,1.8,'#78716c'))).join('')+op(c(t,.7,1),T(180,150,'asteroid belt',13)),
 t=>roll+C(24,108,11,'#facc15',SK)+pl.map(([s,d,f],i)=>C(X(d),108,i>3?7:3.4,f,'stroke="#334155"')).join('')+op(c(t,.1,.4),AR(28,70,40,70)+T(60,58,'inner planets: close together',12,'start'))+op(c(t,.5,.8),AR(X(1.43),150,X(2.8),150)+AR(X(2.9),150,X(4.45),150)+T(230,178,'outer planets: very far apart',12))];})(),
'p9-crater':(()=>{const sand=(d=0,w=0,x=180)=>`<path d="M60 190V150H${x-w}q${w} ${d*2} ${2*w} 0H300V190z" fill="#e3c27a" ${SK}/>`+P('M56 130V190H304V130','none',K,3)+(w>4?P(`M${x-w-8} 150q6-7 10-1M${x+w+8} 150q-6-7-10-1`,'#e3c27a','#a98a3f',2):'');return[
 t=>`<path d="M60 190V150${Array.from({length:12},(_,i)=>`L${80+i*20} ${n(150+(i%2?8:-8)*(80+i*20<L(60,320,t)?0:1))}`).join('')}V190z" fill="#e3c27a" ${SK}/>`+P('M56 130V190H304V130','none',K,3)+R(L(60,290,t),126,8,28,'#ffe9a8',SK)+LB(180,60,'smooth, level sand'),
 t=>{const q=c(t,.2,.6);return sand(t>.6?16:0,t>.6?18:0)+RU(110,20,130,1)+C(180,L(40,t>.6?152:140,q*q),10,GY,SK)+LB(270,60,'20 cm')+(t>.6?[0,1,2,3].map(i=>C(180+(i-1.5)*24*c(t,.6,1),140-30*Math.sin(c(t,.6,1)*3.1),2.4,'#c8a262')).join(''):'');},
 t=>sand(16,18)+C(180,t<.4?152:L(152,60,c(t,.4,.9)),10,GY,SK)+G(180,t<.4?L(20,132,c(t,0,.4)):L(132,40,c(t,.4,.9)),1,R(-16,-24,32,14,'#dc2626',SK)+R(-16,-12,32,8,'#94a3b8',SK)),
 t=>`<ellipse cx="150" cy="110" rx="60" ry="56" fill="#d3ae63" ${SK}/><ellipse cx="150" cy="110" rx="44" ry="42" fill="#b98f45"/>`+op(c(t,.1,.4),AR(150,110,206,110)+AR(150,110,92,110)+LB(276,100,'4.2 cm'))+op(c(t,.45,.75),AR(150,110,150,58,'#2563eb')+AR(150,110,150,162,'#2563eb')+LB(276,60,'4.0 cm'))+op(c(t,.8,1),LB(276,150,'mean 4.1 cm')),
 vals(['40 cm','60 cm','80 cm','100 cm'],(i,v,q)=>sand(q>.6?18+i*4:0,q>.6?22+i*6:0)+C(180,L(80-i*14,q>.6?154:140,c(q,0,.6)**2),10,GY,SK)),
 plot('drop height / cm','crater diameter / cm',v=>.95*Math.pow(v+.04,.4)*.95,{n:6})];})(),
'b14-web':(()=>{const O={g:[180,170,'🌿','grass'],r:[90,120,'🐇','rabbit'],i:[180,112,'🐛','caterpillar'],m:[280,120,'🐭','mouse'],b:[170,58,'🐦','bird'],f:[80,40,'🦊','fox'],o:[290,44,'🦉','owl']},A1=[['g','r'],['g','i'],['g','m'],['i','b'],['r','f'],['m','o'],['b','o']],ob=(k,o=1)=>op(o,R(O[k][0]-34,O[k][1]-20,68,38,'#fff',`rx="8" stroke="#94a3b8" stroke-width="1.5"`)+E(O[k][0],O[k][1]+4,O[k][2],22)+T(O[k][0],O[k][1]+15,O[k][3],9.5)),ar=(a,b,o=1,f='#16a34a')=>{const[x1,y1]=O[a],[x2,y2]=O[b],g=Math.atan2(y2-y1,x2-x1);return op(o,AR(x1+Math.cos(g)*26,y1+Math.sin(g)*22,x2-Math.cos(g)*36,y2-Math.sin(g)*22,f,2.6));};return[
 t=>G(0,L(-120,0,c(t,0,.6)),1,ob('g'))+op(c(t,.7,1),LB(300,170,'producer')),
 t=>ob('g')+['r','i','m','b','f','o'].map((k,i)=>ob(k,c(t*6,i,i+.7))).join(''),
 t=>Object.keys(O).map(k=>ob(k)).join('')+A1.map(([a,b],i)=>ar(a,b,c(t*8,i,i+.7))).join(''),
 t=>[['🌿','🐇','🦊'],['🌿','🐛','🐦','🦉'],['🌿','🐭','🦉']].map((l,j)=>l.map((e,i)=>op(c(t*3,j+i*.2,j+i*.2+.2),E(60+i*76,56+j*56,e,32)+(i?AR(18+i*76,46+j*56,38+i*76,46+j*56,'#16a34a'):''))).join('')).join(''),
 t=>['g','r','i','b','f','o'].map(k=>ob(k)).join('')+ob('m',1-c(t,.2,.5))+A1.filter(([a,b])=>a!=='m'&&b!=='m').map(([a,b])=>ar(a,b)).join('')+NO(280,116,c(t,.2,.5))+op(c(t,.6,1),AR(340,30,340,62,RD)+LB(292,164,'owls: less food')),
 t=>R(70,20,220,130,'#0f172a','rx="10"')+R(150,150,60,12,'#64748b')+R(120,162,120,8,'#64748b')+[[.5,'#22c55e',0],[.35,'#f59e0b',1.4],[.2,'#ef4444',2.4]].map(([h,f,s])=>P('M'+Array.from({length:41},(_,i)=>i/40).filter(v=>v<=t).map(v=>`${n(84+v*192)} ${n(140-110*(h+.13*Math.sin(v*9-s)))}`).join('L')||'M0 0','none',f,3)).join('')];})(),
'b14-litter':(()=>{const bag=(x,y,big,f='#9a6b32',o=1)=>R(x,y,56,50,f,'opacity="'+o+'"')+Array.from({length:big?4:9},(_,i)=>LN(x+i*56/(big?3:8),y,x+i*56/(big?3:8),y+50,K,1)+LN(x,y+i*50/(big?3:8),x+56,y+i*50/(big?3:8),K,1)).join('');return[
 t=>BL(100,t>.5?'5.00 g':'0.00 g',G(0,L(-80,0,c(t,0,.4)),1,E(0,2,'🍂',34)))+op(c(t,.5,.8),bag(190,120,1)+T(218,188,'large holes',11.5)+bag(280,120,0)+T(308,188,'tiny holes',11.5)),
 t=>R(20,80,320,110,'#8a5f35',SK)+LN(20,80,340,80,'#4d7c0f',7)+[70,150,230].map((x,i)=>R(x-4,80,64,46*c(t,.1,.3)*(1-c(t,.7,.9)),'#5c3d1f')+bag(x,L(10,112,c(t,.3,.6)),i%2===0)).join('')+op(c(t,.8,1),AR(320,82,320,112)+LB(300,60,'5 cm deep')),
 t=>R(20,120,320,70,'#8a5f35',SK)+LN(20,120,340,120,'#4d7c0f',7)+[90,220].map((x,i)=>bag(x,L(140,56,c(t,.2,.6)),i===0,'#9a6b32',i?.95:.45)).join('')+E(L(100,260,c(t,.6,1)),60,'🖌️',28)+SW(320,50,c(t,0,.2),'4 weeks',18),
 t=>R(90,30,180,150,'#cbd5e1',`rx="10" ${SK}`)+R(106,64,148,90,'#fff3d6',SK)+E(180,130,'🍂',40)+LB(180,50,'60 °C oven')+stm(180,96,t)+op(c(t,.6,1),LB(300,110,'2.35 g, 2.35 g')+T(300,134,'constant mass',12)),
 t=>t<.5?BL(180,t>.25?'2.35 g':'0.00 g',G(0,L(-80,0,c(t,0,.2)),1,E(0,2,'🍂',28))):calc('large holes: 2.35 ÷ 5.00 × 100 = 47% left','tiny holes: 4.10 ÷ 5.00 × 100 = 82% left')((t-.5)*2),
 t=>P('M60 20V176H320')+[['large holes',.46],['tiny holes',.81]].map(([s,v],i)=>R(100+i*110,176-150*v*t,64,150*v*t,'#9a6b32',SK)+T(132+i*110,205,s,12)+op(c(t,.7,1),T(132+i*110,166-150*v,Math.round(v*100)+'%',14))).join('')+op(c(t,.8,1),LB(200,24,'worms and insects cannot enter tiny holes'))];})(),
'b15-quad':(()=>{const F=R(60,20,240,160,'#a7d98b',SK),dz=Array.from({length:44},(_,i)=>[70+Math.abs(Math.sin(i*12.9)*4375.5)%1*220,28+Math.abs(Math.sin(i*78.2)*4375.5)%1*144]),fl=dz.map(([x,y])=>C(x,y,3,'#fff','stroke="#eab308" stroke-width="2"')).join('');return[
 t=>F+fl+R(60,180,240*c(t,.1,.5),8,'#facc15',SK)+R(52,180-160*c(t,.5,.9),8,160*c(t,.5,.9),'#facc15',SK),
 t=>F+fl+R(60,180,240,8,'#facc15',SK)+R(52,20,8,160,'#facc15',SK)+E(326,60,'🎲',30)+T(326,84,'14, 6',13)+op(c(t,.3,.5),LN(172,180,172,L(180,132,c(t,.3,.6)),RD,2.4,'stroke-dasharray="5 4"')+LN(60,132,L(60,172,c(t,.5,.8)),132,RD,2.4,'stroke-dasharray="5 4"'))+op(c(t,.8,1),R(172,104,28,28,'none',`stroke="${RD}" stroke-width="3"`)),
 t=>R(100,20,160,160,'#a7d98b',`stroke="#8b5e3c" stroke-width="7"`)+[[130,60],[170,90],[220,50],[150,140],[230,130],[200,160],[100,100],[180,20],[260,80],[160,180]].map(([x,y],i)=>C(x,y,8,'#fff','stroke="#eab308" stroke-width="4"')+(i<8?op(c(t*8,i,i+.6),T(x,y+4,i+1,10)):op(c(t,.8,1),NO(x,y)))).join('')+op(c(t,.7,1),LN(100,20,260,20,'#16a34a',7)+LN(100,20,100,180,'#16a34a',7)+LB(306,30,'count these')),
 vals(['1','2','3','4','5','6','7','8','9','10'],(i,v,q)=>F+fl+R(66+(i*61)%200,34+(i*43)%112,28,28,'rgba(255,255,255,.35)',`stroke="${RD}" stroke-width="3"`)),
 calc('8 + 5 + 7 + 6 + 9 + 4 + 7 + 6 + 5 + 8 = 65','65 ÷ 10 quadrats','mean = 6.5 plants per quadrat'),
 calc('area of field = 400 m²','area of quadrat = 0.25 m²','6.5 × (400 ÷ 0.25)','estimate = 10 400 plants')];})(),
'b15-soil':(()=>{const bot=(y,k,o={})=>G(o.x||70,y,1,P('M0 0H190q20 0 26-12V-30q-6-8-26-8H0z','#e8f3f8')+R(4,-20,184,18,'#7a5230')+(k===1?E(50,-14,'🍂',22)+E(100,-14,'🍂',22)+E(150,-14,'🍂',22):k===2?Array.from({length:22},(_,i)=>LN(10+i*8,-20,8+i*8,-34,'#16a34a',2.4)).join(''):'')+T(-14,-12,'ABC'[k],14),o.r||0);return[
 t=>[0,1,2].map(k=>op(c(t*3,k,k+.8),bot(62+k*60,k))).join(''),
 t=>[0,1,2].map(k=>bot(L(62+k*60,50+k*56,t),k,{r:8*t,x:60})+op(c(t,.5,.9),bk(290,36,30,0,W,'',98+k*46))).join(''),
 t=>[0,1,2].map(k=>bot(56+k*58,k,{r:8,x:60})).join('')+[0,1,2].map(k=>[0,1,2,3,4].map(i=>LN(90+i*22,4+k*58+((t*90+i*9)%22),90+i*22,12+k*58+((t*90+i*9)%22),'#3b82f6',2.4)).join('')).join('')+LB(310,190,'500 cm³ each'),
 t=>[['A','#7a5230'],['B','#c2a878'],['C','#e4eff5']].map(([s,f],i)=>bk(50+i*96,70,90,.75*c(t,.1,.7),f)+T(85+i*96,206,['A: bare','B: leaves','C: grass'][i],12)).join(''),
 t=>t<.6?fk(180,.4*c(t,.1,.55),'#e4eff5')+fun(180,64,'#fff',op(c(t,.1,.4),P('M162 80L180 94L198 80z','#7a5230','none',0)))+pour(180,30,'#a98a5c',c(t,0,.58),1,'',78):BL(180,t>.8?'18.4 g':'0.0 g',P('M-30 0L0-10L30 0z','#7a5230'))+T(180,80,'dry the soil, then weigh it',13),
 t=>P('M60 20V176H320')+[['A bare',18.4],['B leaves',6.1],['C grass',1.3]].map(([s,v],i)=>R(84+i*78,176-v*7.6*t,54,v*7.6*t,'#7a5230',SK)+T(111+i*78,205,s,12)+op(c(t,.7,1),T(111+i*78,168-v*7.6,v+' g',13))).join('')];})(),
'p1-dens':[
 t=>t<.45?P('M110 90h110v80H110zM110 90l34-30h110l-34 30M220 170l34-30V60','#cbd5e1')+op(c(t,0,.12),AR(112,184,218,184)+T(166,204,'l',14))+op(c(t,.12,.24),AR(98,168,98,92)+T(84,134,'h',14))+op(c(t,.24,.36),AR(230,176,264,146)+T(262,176,'w',14))+op(c(t,.3,.45),LB(290,40,'V = l × w × h')):BL(120,t>.6?'54.0 g':'0.0 g',R(-20,L(-90,-34,c(t,.45,.58)),40,34,'#cbd5e1',SK))+op(c(t,.7,.95),LB(260,100,'54.0 ÷ 20.0 = 2.7 g/cm³')),
 t=>cyl(140,.5+.15*c(t,.4,.8),W,190,LN(140,10,140,L(40,140,c(t,.2,.7)),K,1.4)+P(`M130 ${n(L(40,140,c(t,.2,.7)))}q8-8 18 0q6 12-4 20q-12 2-16-6z`,'#9ca3af'))+LB(60,140,'40 cm³')+op(c(t,.8,1),LB(230,125,'52 cm³')+T(290,160,'volume = 12 cm³',13)),
 t=>BL(100,t<.35?'84.2 g':t>.7?'124.2 g':'…',G(0,-0,.62,cyl(0,.5*c(t,.4,.7),'#fde68a',0)))+(t>.35&&t<.7?pour(100,60,'#fde68a',c(t,.35,.7),1,'',150):'')+op(c(t,.75,1),LB(250,80,'124.2 − 84.2 = 40.0 g')+LB(250,116,'40.0 ÷ 50 = 0.80 g/cm³')),
 rec(['measurement','1','2','3'].concat('mean').slice(0,4),[['mass / g','54.0','54.1','53.9'],['volume / cm³','20.0','20.1','19.9'],['mean density','','','2.7']])],
'p1-spring':(()=>{const S=(k,e=0)=>{const l=44+e;return stand(90,176,70,20)+P('M150 26'+Array.from({length:14},(_,i)=>`L${i%2?140:160} ${n(28+l*(i+.5)/14)}`).join('')+`L150 ${n(28+l)}v8`,'none','#475569',2.6)+LN(150,28+l,196,28+l,RD,2.4)+RU(198,20,164,1)+Array.from({length:k},(_,i)=>R(136,n(36+l+i*8),28,7,'#b45309',SK)).join('');};return[
 t=>S(0)+op(c(t,.4,.7),LB(292,72,'start: 4.0 cm'))+E(330,120,'👁️',26),
 t=>S(t>.4?1:0,12*c(t,.4,.7))+(t<.4?R(L(260,136,c(t,0,.4)),L(150,82,c(t,0,.4)),28,7,'#b45309',SK):'')+op(c(t,.75,1),LB(284,84,'5.2 cm')),
 vals(['1 N','2 N','3 N','4 N','5 N'],(i,v,q)=>G(18,34,.82,S(i+1,12*(i+c(q,0,.6))))+LB(300,100+10*i,`${(4+1.2*(i+1)).toFixed(1)} cm`)),
 t=>{const k=5-Math.min(5,Math.floor(t*6));return S(k,12*k)+op(c(t,.9,1),LB(286,72,'back to 4.0 cm'));},
 plot('extension / cm','load / N',v=>.92*v,{n:6})];})(),
'p1-cog':(()=>{const card=(x,y,a,l=0,o='')=>G(x,y,1,P('M0 0L60 20L74 70L30 110L-34 92L-46 34Z','#fde68a')+[[0,8],[62,66],[-34,82]].map(([p,q])=>C(p,q,3,'#fff',SK)).join('')+(l>0?LN(0,8,12,104,RD,2.4):'')+(l>1?LN(62,66,-42,44,RD,2.4):'')+(l>2?LN(-34,82,44,18,RD,2.4):'')+o,a);return[
 t=>stand(90,176,90,18)+C(180,28,3,K)+card(180,20,14*Math.cos(t*14)*(1-t)),
 t=>stand(90,176,90,18)+card(180,20,0)+LN(180,28,180+18*Math.cos(t*12)*(1-c(t,0,.6)),160,'#111',1.6)+C(180+18*Math.cos(t*12)*(1-c(t,0,.6)),164,6,'#64748b',SK)+op(c(t,.7,.8),C(180,60,3,RD))+op(c(t,.8,.95),C(180,118,3,RD)+LB(270,90,'two points')),
 t=>card(170,40,0)+C(172,68,3,RD)+C(180,130,3,RD)+op(c(t,.2,.8),LN(170,48,L(170,182,c(t,.2,.8)),L(48,144,c(t,.2,.8)),RD,2.6))+R(186,40,14,120,'#ffe9a8',`${SK} transform="rotate(-7 186 40)"`),
 vals(['hole 1','hole 2','hole 3'],(i,v,q)=>card(180,50,0,i+c(q,.4,.6)>=i+1?i+1:i)),
 t=>t<.5?card(180,40,0,3,C(8,56,5,'#2563eb'))+op(c(t,.2,.4),LB(290,96,'centre of gravity')):P('M174 190L180 130L186 190z','#f59e0b')+G(172,130,1,`<ellipse cx="8" cy="-3" rx="74" ry="9" fill="#fde68a" ${SK}/>`,8*Math.sin(t*30)*(1-c(t,.6,.95)))+op(c(t,.85,1),LB(180,70,'it balances'))];})(),
'p1-pend':(()=>{const N=(a,l=120,x=180)=>R(x-40,10,80,8,'#7b8794')+R(x-14,12,12,16,'#a16207',SK)+R(x+2,12,12,16,'#a16207',SK)+LN(x,26,x+l*Math.sin(a),26+l*Math.cos(a),K,1.8)+C(x+l*Math.sin(a),26+l*Math.cos(a),11,'#e0a526',SK);return[
 t=>N(0)+op(c(t,.1,.5),RU(212,26,122,1)+AR(246,30,246,146)+LB(180,180,'100 cm to the centre of the bob')),
 t=>N(t<.5?-.18*c(t,0,.4):-.18*Math.cos((t-.5)*12))+P('M180 26V166','none',GY,1.4,'stroke-dasharray="5 4"')+LB(80,80,'about 10°'),
 t=>N(.18*Math.cos(t*62.8))+LN(180,160,180,186,RD,4)+SW(290,90,t,`${(20.1*t).toFixed(1)} s`,32)+LB(80,60,`swings: ${Math.floor(10*t)}`)+op(c(t,.95,1),LB(180,200,'20.1 ÷ 10 = 2.0 s')),
 rec(['length / cm','run 1 / s','run 2 / s','period / s'],[['100','20.1','20.0','2.01'],['100 again','20.2','','2.01']]),
 vals(['80 cm','60 cm','40 cm','20 cm'],(i,v,q)=>G(0,24,1,N(.2*Math.cos(q*(12+i*5)),[96,72,48,26][i]))+LB(290,100,['1.8 s','1.6 s','1.3 s','0.9 s'][i]))];})()
};

/* small pictures of the equipment, chosen by words in its name */
const EM=(e,z=30)=>E(25,36,e,z),BOT=f=>P('M18 8h14v8l6 7v21H12V23l6-7z','#fff')+R(14,26,22,16,f);
const KIT=[/*first match wins*/
[/^ripple tank/i,R(5,24,40,12,'#cfe6f5',SK)+[0,1,2,3,4].map(i=>LN(11+i*7,25,11+i*7,35,'#2f7fb5',2)).join('')+LN(8,36,8,46,K,2.4)+LN(42,36,42,46,K,2.4)+C(25,9,5,'#fde047',SK)],[/^wooden bar/i,R(5,28,40,8,'#b98b4e',SK)+R(17,14,16,14,'#475569',SK)],[/^metal barriers/i,R(5,18,15,20,'#94a3b8',SK)+R(30,18,15,20,'#94a3b8',SK)],[/^flat sheet/i,P('M4 34L16 16H46L34 34z','#cfe9f3')],
[/^three types of indigestion/i,[[14,20,'#fff'],[34,20,'#fbcfe8'],[24,36,'#d9f99d']].map(([x,y,f])=>`<ellipse cx="${x}" cy="${y+3}" rx="9" ry="5" fill="#cbd5e1" ${SK}/><ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="${f}" ${SK}/>`).join('')],[/^charcoal/i,P('M4 40q10-22 21-22t21 22z','#3a3f47')],[/^manganese\(iv\)/i,P('M4 40q10-22 21-22t21 22z','#16181c')],[/^spatula/i,R(4,22,30,5,'#94a3b8',SK)+`<ellipse cx="38" cy="24.5" rx="8" ry="5" fill="#cbd5e1" ${SK}/>`],
[/^round-bottomed/i,C(25,31,14,'#eaf4fa',SK)+P('M12 34a13 13 0 0 0 26 0z','#bfe0f5')+R(21,4,8,14,'#eaf4fa',SK)],[/^small pieces of pot/i,P('M6 38l5-9 8-1 4 8-6 5z','#e7d9c3')+P('M26 38l3-11 10 1 5 9-8 5z','#e7d9c3')+P('M15 23l6-8 9 3-3 7-8 3z','#e7d9c3')],[/^condenser/i,G(25,25,1,R(-23,-3,46,6,'#fff',SK)+R(-15,-7,30,14,'#9fd3ee',SK)+R(-12,-14,5,7,'#9fd3ee',SK)+R(7,7,5,7,'#9fd3ee',SK),24)],[/^test-tube holder/i,R(3,20,30,5,'#d9b26f',SK)+R(3,27,30,5,'#d9b26f',SK)+C(40,26,8,'none','stroke="#8b5e3c" stroke-width="4"')],[/^copper\(ii\) sulfate crystals/i,P('M12 30l8-14 10 2 5 13-9 9-11-2z','#1d6fb8')],[/^sodium carbonate crystals/i,P('M12 30l8-14 10 2 5 13-9 9-11-2z','#fff')],[/^water with ink/i,G(25,46,.42,bk(-46,92,84,.65,'#27408b','',0))],
[/^copper electrode/i,R(14,5,7,40,'#c2703d',SK)+R(29,5,7,40,'#c2703d',SK)],[/^(carbon|copper|graphite).*electrode/i,R(14,5,7,40,/*rods*/'#475569',SK)+R(29,5,7,40,'#475569',SK)],
[/^full-fat milk/i,EM('🥛')],[/^samples: lemon/i,EM('🍋')],[/^table and chair/i,EM('🪑')],[/^onion/i,EM('🧅')],[/^food samples/i,EM('🍞')],[/^calculator/i,R(12,5,26,40,'#334155','rx="4" '+SK)+R(16,10,18,8,'#d9f99d')+[0,1,2].map(r=>[0,1,2].map(c=>R(16+c*6.6,22+r*7,4.6,5,'#e2e8f0')).join('')).join('')],
[/^stairs/i,P('M5 44V36h10V28h10V20h10V12h10V44z','#cbd5e1')],[/^bathroom scales/i,R(7,12,36,28,'#e2e8f0','rx="6" '+SK)+R(17,16,16,8,'#fff',SK)],
[/^gas syringe/i,R(5,18,28,13,CL,SK)+R(12,20,20,9,'#e2e8f0')+LN(32,24.5,46,24.5,K,3)+LN(46,17,46,32,K,3)+LN(1,24.5,5,24.5,K,3)],
[/^syringe/i,R(19,14,12,22,CL,SK)+R(20.5,24,9,11,W)+LN(25,4,25,23,K,3)+LN(18,4,32,4,K,3)+LN(15,14,35,14,K,3)+LN(25,36,25,46,'#64748b',2)],
[/iodine.*dropping bottle|^iodine solution|^aqueous iodine/i,BOT('#b45309')],[/indicator, dropping/i,BOT('#93c5fd')],[/^methyl orange/i,BOT('#fb923c')],[/^litmus solution/i,BOT('#a78bfa')],[/^universal indicator/i,BOT('#22c55e')],[/bromine/i,BOT('#ea8a3a')],[/^aqueous chlorine/i,BOT('#dcf5a8')],[/^muddy water/i,BOT('#a07a4c')],[/^oil$/i,BOT('#fcd34d')],[/^disinfectant|^propanone|^samples of four|^chemicals to/i,BOT('#dbeafe')],
[/^hand lens/i,EM('🔍')],[/^microscope slide/i,R(4,19,42,13,'#dff1fa',SK)+R(17,20.5,16,10,'#fff',SK)+C(25,25.5,3,'#f0abfc')],
[/^copper\(ii\) oxide powder/i,P('M4 40q10-22 21-22t21 22z','#1f2937')],[/^anhydrous/i,P('M4 40q10-22 21-22t21 22z','#f8fafc')],
[/marble chips/i,(/*lumps*/P('M6 38l5-10 9-2 5 9-6 7z','#e2e8f0')+P('M22 36l4-13 11 1 6 11-9 7z','#f1f5f9')+P('M14 24l6-9 9 3-3 8-8 3z','#e2e8f0'))],
[/^magnesium ribbon/i,P('M5 34q8-22 15-8t14-4 11-6','none','#94a3b8',5)],[/^(magnesium|strips of magnesium), zinc|^strips of/i,R(6,12,8,28,'#e2e8f0',SK)+R(17,12,8,28,'#94a3b8',SK)+R(28,12,8,28,'#64748b',SK)+R(39,12,7,28,'#c2703d',SK)],
[/^crucible/i,P('M12 20h26l-5 20H17z','#f1f5f9')+P('M9 19h32q-3-7-16-7T9 19z','#e2e8f0')+R(23,8,4,4,'#e2e8f0',SK)],[/^pipeclay/i,P('M25 7L44 41H6z','none','#e7d7b8',7)+P('M25 7L44 41H6z','none',K,1)],
[/^polystyrene cup/i,P('M13 13h24l-4 31H17z','#fff')+R(10,8,30,6,'#e2e8f0',SK)],[/^metal can, dull black/i,R(12,13,26,31,'#1f2937',SK)+R(10,8,30,6,'#475569',SK)],[/^metal can|^identical can/i,R(12,13,26,31,AG,SK)+R(10,8,30,6,'#cbd5e1',SK)],
[/^radiant heater/i,R(6,12,38,24,'#475569','rx="4" '+SK)+LN(11,19,39,19,'#fb923c',3)+LN(11,24,39,24,'#f97316',3)+LN(11,29,39,29,'#fb923c',3)+LN(14,36,14,43,K,3)+LN(36,36,36,43,K,3)],
[/insulating mats|^heat-?proof mat/i,P('M4 30l12-12h30l-12 12z','#d6d3d1')+P('M4 30h30v5H4z','#a8a29e')],[/^tray or box/i,EM('📦')],[/^elastic bands/i,`<ellipse cx="20" cy="25" rx="14" ry="9" fill="none" stroke="#dc2626" stroke-width="3"/><ellipse cx="31" cy="27" rx="13" ry="8" fill="none" stroke="#16a34a" stroke-width="3"/>`],[/^thread$/i,EM('🧵')],[/^metronome/i,EM('📱')],[/^watering can/i,P('M14 20h20v22H14z','#7dd3fc')+P('M34 30l10-14','none',K,3)+P('M16 20q9-16 16 0','none',K,3)],
[/^(steel|large) paper clips|^paper clip \(/i,EM('📎')],[/^red beads/i,C(17,20,8,RD,SK)+C(33,20,8,RD,SK)+C(25,34,8,RD,SK)],[/^white beads/i,C(17,20,8,'#fff',SK)+C(33,20,8,'#fff',SK)+C(25,34,8,'#fff',SK)],[/^celery/i,EM('🥬')],
[/^water baths?\b|^bowl or sink/i,G(8,44,.6,bk(0,56,58,.55,W,'',0))],[/yeast|suspension/i,BOT('#e9dcb5')],[/food dye|eosin|food colour/i,BOT(RD)],[/felt-tip|\bpens?\b|pencils?$|pencil$/i,EM('✏️')],[/pendulum/i,LN(25,4,34,34)+C(35,37,7,'#e0a526',SK)],[/^dice|dice/i,EM('🎲')],[/acetate|polythene/i,G(25,26,1,R(-20,-4,40,8,'#8fb8de',SK),-20)],[/wall with/i,EM('🧱')],[/plastic bottle/i,P('M20 6h10v7l5 6v25H15V19l5-6z',CL)],[/foil/i,R(8,14,34,24,AG,SK)+P('M12 32L38 18','none','#fff',2)],[/forceps|tweezers|tongs/i,P('M20 44L24 6L28 44','none','#64748b',3.4)],[/compass/i,C(25,25,18,'#fff',SK)+P('M15 31L35 19',RD,RD,4)],[/refrigerator/i,R(13,5,24,40,'#fff','rx="4" '+SK)+LN(13,18,37,18)+LN(18,9,18,14)],[/incubator/i,R(6,10,38,32,AG,'rx="4" '+SK)+R(11,16,28,18,'#fde8c8',SK)],[/fan\b/i,C(25,22,16,'#fff',SK)+[0,120,240].map(a=>G(25,22,1,`<ellipse cx="0" cy="-8" rx="4" ry="7" fill="${GY}"/>`,a)).join('')+LN(25,38,25,46)],[/pin\b|pins\b/i,EM('📌')],[/cotton wool/i,EM('☁️')],[/^dry cloth/i,EM('🧽')],[/agar plate|dish/i,`<ellipse cx="25" cy="27" rx="19" ry="9" fill="#fbf4dc" stroke="${K}" stroke-width="2"/>`],[/splint/i,LN(8,40,38,14,'#b98b4e',4)+flame(39,14,.4)],[/conical/i,G(25,46,.46,fk(0,.5,W,'',0))],[/bung|tubing/i,P('M12 44V14h26v24','none','#7aa7c7',4)],[/block|cubes/i,P('M10 18l15-8 15 8v18l-15 8-15-8z','#cbd5e1')+P('M10 18l15 8 15-8M25 26v18')],[/stone/i,EM('🪨')],[/net bag/i,G(9,9,1,R(0,0,32,32,'#b98b4e')+[0,1,2,3,4].map(i=>LN(i*8,0,i*8,32,K,1)+LN(0,i*8,32,i*8,K,1)).join(''))],[/quadrat/i,R(8,8,34,34,'#a7d98b','stroke="#8b5e3c" stroke-width="4"')],[/resistor/i,R(6,19,38,12,'#fff',SK)+AR(12,40,38,10,K,2)],[/grass/i,EM('🌱')],[/rock salt/i,EM('🧂')],[/jelly|wax/i,BOT('#fde68a')],[/ray box|lamp behind/i,EM('🔦')],[/exercise|step or/i,EM('🏃')],[/pulse|heart/i,EM('❤️')],[/detector/i,R(5,16,30,20,'#475569',SK)+R(35,20,9,12,AG,SK)],[/alpha|radioactive/i,EM('☢️')],[/screen|shield|card\b/i,R(12,6,26,38,'#fff',SK)],[/potometer/i,R(8,26,34,5,W,SK)+R(8,8,8,20,W,SK)],[/burette/i,R(20,4,9,34,CL,SK)+R(17,38,15,3,K)],[/pipette|dropp|syringe/i,G(25,38,.9,P('M-3-30h6v20l-3 10l-3-10z',CL)+C(0,-32,5,'#475569'))],[/burner|bunsen/i,G(25,46,.62,R(-16,-6,32,6,'#64748b')+R(-5,-44,10,40,GY,SK)+flame(0,-44,.7))],[/tripod/i,G(25,46,.5,LN(-34,-60,-42,0,K,4)+LN(34,-60,42,0,K,4)+R(-40,-63,80,5,'#64748b'))],[/thermometer/i,G(25,4,.8,TH(0,0,42,.6))],[/stopwatch|timer/i,SW(25,28,.2,'',16)],[/balance/i,G(25,44,.45,BL(0,'0.00','',0))],[/ruler|tape|metre rule/i,RU(4,17,42)],[/protractor/i,P('M6 34a19 19 0 0 1 38 0z','#fff')+P('M25 34V16M25 34L12 22M25 34L38 22','none',K,1)],[/spotting tile|tile/i,G(3,25,.52,TL(8,0,['','']))],[/measuring cylinder/i,G(25,48,.42,cyl(0,.5,W,0))],[/flask/i,G(25,46,.46,fk(0,.5,W,'',0))],[/funnel/i,G(25,8,.6,fun(0,4))],[/basin/i,G(25,38,.62,bas(0,.6,W,0))],[/mortar/i,P('M8 20h34q-4 22-17 22T8 20z','#e5e7eb')+LN(30,24,42,6,K,5)],[/gas syringe/i,R(6,18,28,12,CL,SK)+LN(34,24,46,24,K,3)],[/beaker|dish/i,G(8,44,.6,bk(0,56,58,.55,W,'',0))],[/tubes?\b|bung/i,G(25,46,.5,tb(0,78,.45,W,'',0))],[/stand|clamp/i,R(8,40,30,5,GY)+R(12,6,4,36,'#7b8794')+R(12,12,26,4,'#7b8794')],[/lens\b/i,P('M25 6q12 19 0 38q-12-19 0-38z','#bfe3f7')],[/microscope/i,E(25,36,'🔬',30)],[/hand lens/i,E(25,36,'🔍',30)],[/magnet/i,MG(3,16,44,18)],[/ammeter|voltmeter|meter/i,MT(25,25,'A','',16)],[/power supply|battery|cell/i,G(25,25,.7,CE(0,0))],[/lamp/i,BU(25,25,.6,13)],[/switch/i,C(10,30,4,K)+C(40,30,4,K)+LN(10,30,36,14,K,3)],[/wire|leads|clips/i,P('M4 34q10-30 20-8t20-8','none',RD,3)],[/coil/i,P('M6 30q4-20 8 0t8 0t8 0t8 0','none','#c2703d',3)],[/leaf|leaves|plant|shoot|geranium/i,LF(26,26,.42)],[/potato/i,`<ellipse cx="25" cy="26" rx="19" ry="13" fill="#c9a15f" stroke="${K}" stroke-width="2"/>`],[/pondweed/i,P('M25 46V6M25 36l-10-8M25 36l10-8M25 22l-10-8M25 22l10-8','none',GN,4)],[/celery/i,E(25,36,'🥬',28)],[/flower/i,E(25,36,'🌷',28)],[/seed/i,seed(16,28)+seed(26,32)+seed(34,26)],[/egg|bread|food|milk/i,E(25,36,/milk/i.test('')?'🥛':'🍞',28)],[/eye|goggles/i,E(25,36,'🥽',28)],[/glove/i,E(25,36,'🧤',28)],[/scalpel|knife|cutter|borer/i,G(2,30,.6,kn(0,0))],[/scissors/i,E(25,36,'✂️',26)],[/\bpencil|\bpens?\b/i,E(25,34,'✏️',26)],[/paper|card|label|table|graph/i,R(12,6,26,36,'#fff',SK)+P('M17 15h16M17 22h16M17 29h11','none','#94a3b8',2)],[/soap/i,E(25,36,'🧼',28)],[/ice/i,E(25,36,'🧊',28)],[/dice/i,E(25,36,'🎲',28)],[/computer|phone/i,E(25,36,'💻',28)],[/bead/i,C(17,28,8,RD,SK)+C(33,28,8,'#fff',SK)],[/sand|soil|gravel/i,P('M4 40q10-22 21-22t21 22z','#c8a26a')],[/ball|bob/i,C(25,26,12,GY,SK)],[/spring/i,P('M25 4v5l-8 4l16 4l-16 4l16 4l-16 4l16 4l-8 4v6','none','#475569',2.6)],[/mass/i,R(14,26,22,14,'#b45309',SK)+LN(25,26,25,12)],[/rod|electrode/i,R(20,4,9,40,'#64748b',SK)],[/nail/i,R(23,8,5,34,GY,SK)+R(17,5,17,4,GY,SK)],[/iodine/i,G(25,46,.5,bk(-22,44,54,.6,IO,'',0))],[/copper\(ii\) sulfate/i,G(25,46,.5,bk(-22,44,54,.6,CU,'',0))],[/acid|hydroxide|solution|water|ethanol|oil|benedict|biuret|bromine|peroxide|ammonia|nitrate|limewater|indicator|orange|litmus/i,P('M18 6h14v9q9 6 9 14v15H9V29q0-8 9-14z',CL)+R(10,28,30,15,W)+P('M18 6h14v9q9 6 9 14v15H9V29q0-8 9-14z')],[/./,R(9,14,32,26,'#e2e8f0',`rx="4" ${SK}`)+LN(9,23,41,23)]];
const kit=s=>uid(`<svg viewBox="0 0 50 50" aria-hidden="true">${DEF}${(KIT.find(k=>k[0].test(s))||KIT[KIT.length-1])[1]}</svg>`);
const RISK=[[/burn|hot|flame|heat|scald|bunsen/i,'🔥'],[/glass|broken|cut|scalpel|sharp|knife/i,'🔪'],[/eye|splash|irritant|corros|acid|hydroxide|iodine|bleach|chem|benedict|biuret/i,'🧪'],[/toxic|fume|gas|chlorine|bromine|breath/i,'☠️'],[/electric|current|shock|mains|power/i,'⚡'],[/fall|slip|trip|spill|topple/i,'⚠️'],[/bacter|microb|germ|infect|food|allerg/i,'🦠'],[/fire|flammable|ethanol/i,'🔥'],[/radi|source/i,'☢️'],[/exerc|heart|asthma|tired/i,'❤️'],[/laser|light|lamp|sun/i,'💡'],[/magnet/i,'🧲'],[/mass|heavy|foot|drop/i,'🏋️']];
const risk=s=>(RISK.find(k=>k[0].test(s))||[0,'⚠️'])[1];
const DEF='<defs><linearGradient id="~gl"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".14" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2b5168" stop-opacity=".38"/></linearGradient><linearGradient id="~lq" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#001b2b" stop-opacity=".26"/></linearGradient><linearGradient id="~mt"><stop offset="0" stop-color="#5d6874"/><stop offset=".32" stop-color="#eef2f5"/><stop offset=".65" stop-color="#98a4b0"/><stop offset="1" stop-color="#4c5661"/></linearGradient><linearGradient id="~mv" x2="0" y2="1"><stop offset="0" stop-color="#d9e0e6"/><stop offset=".4" stop-color="#a5b0bb"/><stop offset="1" stop-color="#525d68"/></linearGradient><linearGradient id="~cu"><stop offset="0" stop-color="#8a4322"/><stop offset=".35" stop-color="#f0a983"/><stop offset="1" stop-color="#7d3b1d"/></linearGradient><linearGradient id="~cv" x2="0" y2="1"><stop offset="0" stop-color="#f0a983"/><stop offset="1" stop-color="#8a4322"/></linearGradient><linearGradient id="~wd" x2="0" y2="1"><stop offset="0" stop-color="#e0bb86"/><stop offset="1" stop-color="#ad8049"/></linearGradient><linearGradient id="~pc"><stop offset="0" stop-color="#cdd5dc"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#bcc6cf"/></linearGradient><linearGradient id="~ps" x2="0" y2="1"><stop offset="0" stop-color="#4b5a68"/><stop offset="1" stop-color="#232e38"/></linearGradient><linearGradient id="~fl" x2="0" y2="1"><stop offset="0" stop-color="#fdba74" stop-opacity=".75"/><stop offset=".45" stop-color="#60a5fa"/><stop offset="1" stop-color="#2563eb"/></linearGradient><linearGradient id="~by"><stop offset="0" stop-color="#fff3a8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3a8" stop-opacity=".55"/></linearGradient><radialGradient id="~gw"><stop offset=".3" stop-color="#fde047" stop-opacity=".9"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient><linearGradient id="~bg" x2="0" y2="1"><stop offset="0" stop-color="#f8fbfe"/><stop offset="1" stop-color="#dfe9f2"/></linearGradient></defs>';
let un=0;const uid=q=>q.replaceAll('#~','#s'+(++un)+'_').replaceAll('"~','"s'+un+'_');
/* labels: "text@x,y" (always) or ">text@x,y" (only when the step is nearly done). They sit in a strip above and below the picture, joined to the part by a line. */
/* OV: where a line would cross words, another side or place for that label: {'practical step':[[side,shift of the plate,shift of the point x,y],...]} (found by a program, see HANDOFF) */
const OV={"b2-sa 0":[[0,0,0,0],[0,0,7,0],[0,-48,0,0],[0,-24,0,0]],"b2-sa 4":[[0,0,0,0],[0,0,0,0],[1,24,7,0]],"b2-osm 0":[[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,0,0,0]],"b2-osm 1":[[1,0,0,0],[1,0,0,0],[0,0,0,0]],"b2-osm 4":[[0,0,0,0],[1,-75,-7,0],[0,0,0,0]],"b3-food 1":[[1,0,-7,0],[0,0,0,0],[0,0,0,0]],"b4-ph 0":[[0,0,0,0],[0,0,-7,0]],"b4-ph 4":[[0,0,-7,0],[0,0,0,0]],"b5-starch 2":[[0,0,0,0],[0,0,-7,0],[0,0,0,0]],"b5-light 2":[[0,48,0,0],[0,0,0,0],[0,0,0,0]],"b7-pot 4":[[0,0,-14,0],[0,0,0,0],[0,0,0,0]],"b7-stain 1":[[0,0,0,0],[-1,0,0,0],[0,0,0,0]],"b7-hr 0":[[0,0,0,7],[0,0,0,0],[0,0,0,0]],"b7-hr 2":[[0,0,0,0],[0,0,0,7]],"c2-chrom 1":[[0,0,-14,0],[0,0,0,0],[0,0,0,0]],"c2-salt 3":[[0,0,0,0],[1,0,0,0],[0,0,0,0],[0,0,0,0]],"c4-cu 0":[[0,0,-7,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"c4-cu 1":[[0,48,0,0],[0,0,0,0],[0,24,0,0]],"c4-cu 2":[[-1,0,0,0],[0,0,-7,0],[0,0,14,0]],"c4-cu 3":[[0,-24,-7,0],[0,0,0,0]],"c7-titr 0":[[0,0,0,0],[0,0,-7,0],[0,0,0,0],[0,-24,0,0]],"c7-ph 3":[[-1,0,0,0],[-1,0,0,0],[-1,0,0,0],[-1,0,0,0],[-1,0,0,0],[-1,0,0,0]],"c8-halo 0":[[0,0,0,0],[1,0,0,0]],"b8-hand 2":[[0,75,14,0],[1,0,0,-7],[0,0,0,0]],"b8-hand 3":[[0,0,0,7],[0,0,0,0],[0,0,0,0]],"b8-hand 5":[[0,48,0,0],[0,75,7,0],[1,0,0,0]],"b8-model 0":[[0,0,0,0],[0,-24,0,0]],"b8-model 3":[[0,48,0,0],[0,0,0,0]],"b8-model 4":[[-1,0,7,0],[0,0,0,7],[0,0,0,0]],"p3-rad 0":[[0,0,0,0],[0,0,-7,0],[0,0,0,0]],"p3-heat 2":[[0,0,0,0],[-1,0,0,0]],"p3-heat 3":[[0,-24,0,0],[0,0,0,0],[0,0,0,0]],"c9-acid 0":[[0,0,0,0],[1,0,0,0]],"c9-acid 1":[[0,-24,0,0],[0,-24,0,0],[0,48,0,0],[0,0,0,0]],"c9-acid 2":[[0,75,0,0],[0,0,0,0],[0,0,0,0]],"c9-acid 3":[[0,0,0,0],[0,-24,0,0],[0,0,0,0]],"c9-disp 1":[[0,0,0,0],[0,75,7,0],[0,0,0,0],[0,0,0,0]],"c9-disp 2":[[1,0,0,0],[1,0,0,0]],"c9-rust 1":[[1,0,0,0],[0,0,0,0],[0,0,0,0]],"c9-rust 2":[[0,0,0,0],[0,0,-7,0],[0,0,0,0]],"b9-lime 0":[[0,75,14,0],[0,0,0,0]],"b9-lime 1":[[0,0,0,0],[0,0,7,0],[0,0,0,0],[1,0,0,0]],"b9-lime 4":[[1,0,0,-7],[0,0,0,0]],"b9-yeast 1":[[0,0,-7,0],[0,0,0,0]],"p4-refr 2":[[0,0,-7,0],[0,0,0,0]],"p4-lens 0":[[0,0,0,7],[0,0,0,0],[0,0,0,0]],"p4-lens 1":[[0,0,-7,0],[0,0,0,0],[0,0,0,0]],"p4-lens 2":[[0,0,-7,0],[0,0,0,7],[0,0,0,0]],"p4-lens 3":[[0,0,0,0],[-1,0,0,0]],"p4-lens 4":[[0,0,-7,0],[0,0,0,0],[0,0,0,0]],"c10-water 1":[[0,0,0,0],[0,0,-7,0],[0,0,0,0]],"c10-water 2":[[0,0,0,0],[0,0,-7,0],[1,0,0,0]],"c10-water 3":[[0,0,0,-7],[0,0,0,0],[0,0,0,0]],"c10-oxy 1":[[0,0,-7,0],[0,0,0,0],[0,0,0,0]],"c10-clean 0":[[0,-24,0,7],[0,0,0,0]],"c10-clean 1":[[0,0,0,0],[0,0,0,0],[0,0,-7,0],[0,0,0,0],[0,0,0,0]],"c10-clean 2":[[-1,0,14,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"c10-clean 4":[[0,0,0,0],[0,0,-14,0]],"b10-react 1":[[0,-24,0,0],[0,0,0,0]],"b10-react 2":[[0,-24,0,0],[0,0,0,0]],"b10-sweat 0":[[0,-24,0,0],[0,0,0,0]],"b10-sweat 2":[[0,0,-7,0],[0,0,-7,0],[0,0,0,0]],"p5-ohm 0":[[-1,24,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"p5-ohm 2":[[-1,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"p5-field 0":[[0,0,-7,0],[0,0,0,0]],"p5-field 1":[[0,24,0,0],[0,0,0,0]],"p5-charge 0":[[0,0,7,0],[-1,0,0,7],[0,0,0,0]],"p5-charge 3":[[1,0,0,0],[0,0,0,7]],"p5-charge 4":[[-1,0,0,0],[0,0,0,0]],"c11-brom 4":[[1,24,7,0],[1,0,0,0],[0,-24,-7,0],[0,-24,-14,0]],"c11-fuel 0":[[-1,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"c11-fuel 1":[[0,-24,-14,0],[0,0,0,0]],"c11-fuel 2":[[-1,0,0,0],[1,0,0,0],[0,0,0,0],[0,0,0,0]],"c11-fuel 3":[[0,-24,0,0],[0,0,0,0],[0,0,0,0]],"c11-fuel 4":[[0,-48,0,0],[0,0,0,0]],"b11-germ 0":[[0,0,0,0],[0,0,0,0],[-1,0,0,7]],"b11-germ 1":[[0,0,0,0],[0,0,0,0],[-1,0,0,7]],"b11-germ 3":[[0,0,0,-7],[0,0,0,0],[0,0,0,0]],"b11-germ 4":[[0,48,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"p6-ser 0":[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,0,0,0]],"p6-ser 2":[[0,0,-7,0],[0,75,0,0],[0,0,0,0]],"p6-ser 3":[[0,0,0,7],[-1,0,0,0],[0,0,0,0],[0,0,0,0]],"p6-ser 4":[[0,0,-14,0],[0,0,0,0],[0,0,0,0]],"p6-fuse 0":[[0,0,-14,0],[0,0,0,0],[0,0,0,0],[1,0,0,0]],"p6-fuse 3":[[1,24,7,0]],"p6-fuse 4":[[0,0,-14,0],[0,0,0,0],[0,0,0,0]],"c12-gas 1":[[-1,-48,0,0],[0,0,7,0]],"c12-gas 2":[[0,-24,0,0],[0,0,0,0],[0,0,0,0]],"b12-model 0":[[0,-24,0,0],[0,0,0,0]],"p7-emag 0":[[0,24,0,0],[0,0,0,0]],"p7-emag 1":[[0,0,-7,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"p7-ind 1":[[0,0,-7,0],[0,0,0,0],[0,0,0,0]],"p7-motor 2":[[0,0,0,0],[0,0,7,0],[0,0,0,0]],"p7-motor 3":[[0,0,0,0],[0,0,0,0],[0,0,7,0],[0,0,0,0]],"p7-motor 5":[[0,48,0,0]],"b13-var 0":[[0,-75,0,0],[1,75,0,0],[0,0,0,0]],"p8-dice 3":[[0,24,0,0]],"p8-abs 0":[[0,0,0,0],[0,0,0,7],[0,0,0,0]],"p8-abs 1":[[0,0,0,0],[0,0,-7,0],[0,0,0,0]],"p8-abs 3":[[0,48,0,7],[0,0,0,0],[0,0,0,0]],"p9-scale 2":[[0,0,-7,0]],"p9-scale 4":[[0,0,0,0],[1,0,0,0],[0,0,0,0]],"b14-web 0":[[0,0,-14,0]],"b14-web 1":[[0,0,-14,0],[0,0,0,0],[0,0,0,0]],"b14-web 2":[[0,0,0,0],[0,0,0,-7],[0,0,0,-7]],"b14-web 3":[[0,-24,0,-7],[0,-24,0,-7],[0,0,0,-7]],"b14-web 4":[[1,0,-7,0],[0,0,0,-7],[0,0,-14,0]],"b14-litter 0":[[1,0,0,-7],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"b14-litter 2":[[0,0,-14,0],[0,0,0,0],[0,0,0,0]],"b14-litter 3":[[0,0,0,0],[0,0,0,7]],"b14-litter 5":[[0,0,0,0],[0,0,0,7]],"b15-quad 1":[[-1,-24,-14,0],[0,0,0,0]],"b15-quad 2":[[0,0,0,0],[0,0,7,0],[0,0,-7,0]],"b15-soil 1":[[0,0,-7,0],[0,0,0,0]],"p1-dens 0":[[0,0,0,0],[0,0,0,0],[0,-48,0,0]],"p1-dens 2":[[0,-24,-7,0],[0,0,0,0],[0,0,0,0]],"p1-cog 1":[[0,0,0,0],[0,0,7,0],[0,0,0,0]],"p1-pend 0":[[1,0,0,0],[0,0,0,0],[0,0,0,0]],"p1-pend 2":[[1,0,0,0],[1,0,0,0],[0,0,0,0]],"p1-pend 4":[[-1,0,0,0],[0,0,0,0]],"b1-onion 3":[[0,0,0,0],[0,0,0,0],[0,-24,0,0],[0,0,0,0],[0,0,0,0]],"c3-mgo 2":[[0,0,0,0],[0,0,0,0],[0,0,0,-7],[0,0,0,0],[0,0,0,0]],"c6-marble 2":[[1,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],"c6-thio 0":[[0,24,7,0],[0,0,0,0],[0,0,0,0]],"c6-thio 1":[[0,-24,0,0],[0,0,0,0],[0,0,0,0]],"c6-thio 2":[[0,-24,-14,0],[0,0,0,0],[0,0,0,0]],"c6-thio 4":[[0,0,-7,0],[0,0,0,0]],"c6-cat 1":[[1,0,0,0],[0,0,0,0]],"c6-cat 5":[[0,0,0,0],[0,0,0,0],[0,-75,-14,0]],"c9-carb 1":[[0,-24,0,0],[0,0,0,0]],"p4-rip 0":[[0,0,0,0],[0,0,0,0],[0,0,7,0],[0,0,0,0]],"p4-rip 1":[[0,0,0,0],[0,0,-7,0]]};
const labels=(q,t,y0=0,ov)=>{if(!q)return'';let A=q.split('|').map((z,iz)=>{const m=z.match(/^([<>]?\^?)(.+)@(-?[\d.]+),(-?[\d.]+)$/);return m&&{s:m[2],x:+m[3],y:+m[4],u:m[1].endsWith('^'),e:m[1][0]==='>'?1:m[1][0]==='<'?2:0,w:m[2].length*6.5+12,o:ov&&ov[iz]||0};}).filter(Boolean);A.forEach(z=>{if(z.o){z.x+=z.o[2];z.y+=z.o[3];}});{if(t>.48)A=A.filter(z=>z.e!==2);if(!A.length)return'';}A.sort((a,b)=>a.y-b.y);const my=92+y0*.5;const up=a=>a.o&&a.o[0]?a.o[0]>0:a.u||a.y<my;let U=A.filter(up),D=A.filter(a=>!up(a));const sum=a=>a.reduce((p,z)=>p+z.w+4,0);while(sum(U)>356&&U.length>1&&sum(D)+U[U.length-1].w<352)D.unshift(U.pop());while(sum(D)>356&&D.length>1&&sum(U)+D[0].w<352)U.push(D.shift());
 const lay=a=>{a.sort((p,z)=>p.x+(p.o?p.o[1]:0)-z.x-(z.o?z.o[1]:0));const f=Math.min(1,354/(sum(a)||1));a.forEach(z=>{z.f=f;z.w*=f;});let e=2;a.forEach(z=>{z.l=Math.max(e,z.x-z.w/2+(z.o?z.o[1]:0));e=z.l+z.w+4;});let r=358;for(let i=a.length-1;i>=0;i--){a[i].l=Math.min(a[i].l,r-a[i].w);r=a[i].l-4;}return a;};
 return[[lay(U),y0-16,y0-5],[lay(D),233,221]].map(([a,y,k])=>a.map(z=>op(z.e===1?c(t,.72,.86):z.e?1-c(t,.36,.48):1,`<path d="M${n(z.l+z.w/2)} ${k}L${z.x} ${z.y}" stroke="#fff" stroke-width="3.4" opacity=".75"/><path d="M${n(z.l+z.w/2)} ${k}L${z.x} ${z.y}" stroke="#0f3d5e" stroke-width="1.3"/><circle cx="${z.x}" cy="${z.y}" r="2.6" fill="#0f3d5e" stroke="#fff"/><rect x="${n(z.l)}" y="${y-11}" width="${n(z.w)}" height="20" rx="6" fill="#0f3d5e"/><text x="${n(z.l+z.w/2)}" y="${y+3.4}" font-size="${n(12.2*z.f)}" font-weight="700" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif">${z.s}</text>`)).join('')).join('');};
const info=(id,i)=>(NOTE[id]||[])[i]||['',''];
const svg=(id,i,t=1)=>{const f=A[id]&&A[id][i];if(!f)return'';pn=0;const nt=info(id,i)[0];HID=nt?nt.split('|').map(z=>key(z.replace(/@.*/,''))):null;const pic=f(t);HID=null;return uid(`<svg viewBox="0 -30 360 276" class="lstep" role="img" aria-label="Picture of this step">${DEF}<rect y="-30" width="360" height="276" fill="#fff"/><rect width="360" height="214" fill="url(#~bg)"/><rect y="190" width="360" height="24" fill="url(#~wd)"/><path d="M0 190.6H360" stroke="#f0d5a8" stroke-width="1.4"/><g>${pic}</g><g>${labels(nt,t,0,OV[id+' '+i])}</g></svg>`);};
const why=(id,i)=>info(id,i)[1];
const still=(id,i)=>id==='p7-ind'&&[1,3].includes(i)?.47:(id==='c9-acid'&&i===3)||(id==='c12-gas'&&i===0)?.75:1,long=(id,i)=>!!(A[id]&&A[id][i]&&A[id][i].slow);
/* labels and a short explanation for every step: ['text@x,y|>text@x,y','what is happening'] ( > = shown at the end of the step) */
const NOTE={
'b1-onion':[
['piece of onion@100,150|>thin layer of cells@236,72|>forceps@268,30','The layer must be only one cell thick, so that light can pass through it.'],
['dropper: iodine solution@180,84|>onion layer@170,174|glass slide@90,182','Iodine stains the nucleus and makes the cells easier to see.'],
['<^cover slip@170,156|>^cover slip@200,171|glass slide@80,183|<mounted needle@240,88|>filter paper@262,170','Lowering it slowly pushes the air out, so there are fewer bubbles.'],
['eyepiece lens@96,24|objective lens@92,102|slide on the stage@80,126|focusing knob@138,118|many small cells@262,100','Low power shows a large area, so the cells are easier to find.'],
['eyepiece lens@96,24|high-power lens@94,112|slide@80,126|>cell wall@236,131|>nucleus@249,110','High power shows more detail. The fine knob moves the lens very little, so it does not touch the slide.'],
['drawing: thin pencil lines@60,60|>cell wall@188,48|>nucleus@142,120','Magnification = image size ÷ actual size. Both lengths must be in the same unit.']],
'c3-mgo':[
['>^crucible with lid@180,140|balance@220,182','You need this mass to find the mass of the magnesium later.'],
['<sandpaper@170,94|<magnesium ribbon@90,102|>^crucible + magnesium@180,140|>balance@220,182','Sandpaper removes the oxide that is already on the surface.'],
['lid@150,56|crucible@168,80|pipeclay triangle@120,92|flame@150,130|tripod@112,150','Magnesium reacts with oxygen when it is hot: 2Mg + O₂ → 2MgO.'],
['tongs@240,24|crucible@164,84|air goes in@120,34|flame@150,130','Lifting the lid lets oxygen in. Put it back quickly, or white magnesium oxide smoke escapes.'],
['>^crucible + magnesium oxide@180,140|>balance@220,182|<heat-proof mat@120,185','A hot crucible warms the air around it, and this changes the reading on the balance.'],
['','When two masses are the same, all the magnesium has reacted. This is heating to constant mass.']],
'c5-temp':[
['polystyrene cup@154,130|beaker@136,150|>first solution@180,166','Polystyrene is a good insulator, so less thermal energy is lost.'],
['thermometer@180,60|solution@170,166|polystyrene cup@152,120','This is the starting temperature.'],
['>lid@210,96|>thermometer@180,50|mixture@170,166','Stirring gives the same temperature in every part of the mixture.'],
['thermometer@180,50|lid@210,96|mixture@170,160','An exothermic reaction gives out thermal energy, so the temperature rises.'],
['mixture@170,160','Citric acid and sodium hydrogencarbonate take in thermal energy, so the temperature falls.'],
['^exothermic: temperature rises@88,76|>endothermic: temperature falls@212,146','Exothermic reactions give out thermal energy. Endothermic reactions take it in.']],
'c6-marble':[
['conical flask@152,150|>dilute acid@180,176','Use the same volume and concentration of acid each time.'],
['>^marble chips@180,148|balance@220,182','Use the same mass each time. This is more marble than the acid can use up, so some is left at the end.'],
['>bung@90,100|>gas syringe@260,62|marble chips@86,178|acid@112,170','Fit the bung at once, or some carbon dioxide escapes.'],
['delivery tube@140,64|plunger moves out@264,64|bubbles of carbon dioxide@90,166|large chips@74,182','CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂. The gas pushes the plunger.'],
['plunger moves faster@280,64|many bubbles@90,164|small chips@74,182','Small chips have a larger surface area, so more acid particles collide with the marble every second.'],
['','The steeper curve is the faster reaction. Both curves go flat at the same volume, because the acid is the same and it is all used up.']],
'c6-thio':[
['conical flask@150,150|black cross@180,186|>sodium thiosulfate@180,168','The same cross and the same depth of liquid make the test fair.'],
['black cross@180,186|thiosulfate + acid@176,166|stopwatch@300,80','The reaction makes sulfur, which is a solid that does not dissolve.'],
['look from above@110,70|sulfur makes it cloudy@112,166|the cross fades@290,90','Tiny pieces of sulfur scatter the light, until they hide the cross.'],
['tap@300,46|>flask@268,170|sink@212,176','The mixture gives off toxic sulfur dioxide, so do not leave it standing.'],
['black cross@180,186|less concentrated: slower@176,160','Water makes the solution less concentrated. The particles collide less often, so the reaction takes longer.'],
['','A straight line through the origin: the rate is directly proportional to the concentration.']],
'p2-stairs':[
['>person@180,90|bathroom scales@140,180','Weight is a force in newtons: weight = mass × gravitational field strength.'],
['>ruler@73,172|stairs@200,160|>height gained@322,120','Use the vertical height. The slope of the stairs does not matter.'],
['stopwatch@44,70|handrail@200,64|stairs@200,160','Walking transfers energy from your muscles to gravitational potential energy.'],
['stopwatch@44,70|handrail@200,64|stairs@200,160','The energy gained is the same, but in less time.'],
['','Power is the energy transferred each second. 1 watt = 1 joule per second.'],
['','Repeats show how much the result changes, and the mean is more reliable.']],
'b2-sa':[
['agar with pink indicator@100,120|ruler@100,168|>2 cm cube@238,150|>1 cm cube@300,170','The agar is pink because it contains an alkaline indicator. It is a model of a cell.'],
['','A small cube has a large surface area compared with its volume.'],
['dilute acid@160,165|beaker@128,140','Use the same volume of acid each time, so the test is fair.'],
['<forceps@66,40|agar cube@60,172|dilute acid@180,150','Start the clock when the cube goes in, because the acid starts to diffuse at once.'],
['pink: no acid yet@60,170|colourless: acid is here@46,160|smallest cube@260,181','Acid particles diffuse in from every side. When they reach the pink part, it loses its colour. The smallest cube finishes first.'],
['fresh cube@60,170|dilute acid@180,150','Repeats show whether your times agree. The mean is more reliable than one result.']],
'b2-osm':[
['potato@110,134|knife@76,90|potato strips@240,66|ruler@240,148','Strips of the same length and width give a fair test.'],
['paper towel@84,136|potato strip@256,152|balance@296,182','Water on the outside of the strip would add to its mass.'],
['potato strip@99,150|sucrose solution@314,160','Each tube has a different sucrose concentration. This is the variable you change.'],
['swells in water@60,140|shrinks in strong sucrose@220,140','Water moves by osmosis through the partially permeable cell membranes, from a higher to a lower water potential.'],
['paper towel@150,154|potato strip@256,152|balance@296,182','Blot in the same way each time, so the masses can be compared.'],
['','Where the line crosses 0%, the solution has the same water potential as the potato cells.']],
'b3-food':[
['iodine solution@140,75|>food with starch@145,130|>food without starch@215,130','Iodine solution turns blue-black only when starch is present.'],
['hot water bath@74,150|food with sugar@100,160|food without sugar@150,160',"Benedict's solution is blue. Reducing sugar changes it, and more sugar gives a colour nearer to brick red."],
['biuret solution@120,55|protein: purple@120,160|no protein: blue@230,160','Biuret solution turns purple when protein is present.'],
['<ethanol with fat@92,176|water@230,150','Fat dissolves in ethanol but not in water. In water it forms tiny drops, which look cloudy white.'],
['','Write the colour you saw, not only yes or no.']],
'b4-temp':[
['<milk@172,36|test tube@169,100|milk + indicator@180,160|dropper@180,34','Thymolphthalein is blue in alkali. Sodium carbonate makes the mixture alkaline.'],
['milk mixture@120,150|lipase@230,176|dropper@230,45','Keep the enzyme separate until both liquids are at the right temperature.'],
['water bath@80,150|milk@125,150|lipase@185,170|thermometer@224,100','Both liquids must reach the same temperature before they are mixed.'],
['<lipase@66,60|milk mixture@155,150|water bath@80,150','The reaction starts when they mix, so start the clock at once.'],
['water bath@80,150|blue fades@155,150','Lipase digests fat into fatty acids and glycerol. The fatty acids lower the pH, so the blue colour disappears.'],
['water bath@80,150|milk + lipase@155,150','Warm particles collide more often. Above the optimum, lipase is denatured, so at 60 °C the colour stays.']],
'b4-ph':[
['buffer solution@180,160|>dropper@304,46','A buffer keeps the pH the same during the reaction.'],
['potato discs@180,165|buffer@174,150','Potato cells contain catalase. Each tube gets the same amount.'],
['hydrogen peroxide@180,60|oxygen bubbles@180,142','Catalase breaks down hydrogen peroxide into water and oxygen.'],
['foam@150,110|ruler@180,100|potato discs and buffer@150,170','The foam is made of oxygen bubbles. More foam means a faster reaction.'],
['foam@180,100|buffer@180,170','The foam is highest at the optimum pH. Away from it, the enzyme works more slowly.']],
'b5-starch':[
['leaf@140,110|>black paper: no light@190,90','The covered part gets no light, so it cannot make starch.'],
['white part@240,108|green part@180,105','The green part has chlorophyll. The white part does not.'],
['sodium hydroxide@90,182|water@250,182|leaf@250,160','Sodium hydroxide absorbs carbon dioxide, so the first leaf cannot photosynthesise.'],
['boiling water@160,95|leaf@180,84|Bunsen burner@180,160','Boiling water kills the cells and softens the leaf, so iodine can get in later.'],
['hot water@115,160|ethanol@160,150|flame is off@300,150','Ethanol dissolves the chlorophyll. It is flammable, so heat it with hot water and never with a flame.'],
['white tile@100,140|iodine solution@130,45|>starch: blue-black@140,108|>no starch@181,108','Blue-black shows starch, so photosynthesis happened there. The covered part stays orange-brown.']],
'b5-light':[
['cut end@170,90|pondweed@170,150|sodium hydrogencarbonate solution@120,170','Sodium hydrogencarbonate supplies carbon dioxide, so only the light limits the rate.'],
['pondweed@90,150|>ruler@160,198|>lamp@170,110','Wait 2 minutes, so the plant can adjust to the new light.'],
['oxygen bubbles@122,84|pondweed@120,150|lamp@250,110','The bubbles are oxygen from photosynthesis. More bubbles in a minute means a faster rate.'],
['pondweed@75,150|ruler@220,200','When the lamp is further away, the light is less intense and photosynthesis is slower.'],
['thermometer@156,90|pondweed@120,150','A warm lamp could heat the water. Temperature also changes the rate, so it must stay the same.']],
'b6-amy':[
['<dropper@68,46|iodine solution@104,120|spotting tile@50,138','Prepare all the wells first, because the reaction does not wait.'],
['water bath@80,150|starch@125,150|amylase@185,170','37 °C is close to the optimum temperature for amylase.'],
['<amylase@66,60|starch@155,150|water bath@80,150','Amylase starts to digest the starch as soon as they mix.'],
['<dropper@68,70|starch still there@68,150|>less starch@284,150','Each drop shows how much starch is left at that time.'],
['starch@68,130|no starch left@284,130','All the starch has been broken down into simple sugars (maltose).'],
['boiled amylase@70,130|starch is still there@250,120','Boiling denatures amylase: its active site changes shape, so it cannot digest starch.']],
'b7-pot':[
['leafy shoot@180,60|water@60,150|sharp knife@120,142','Under water, no air can enter the xylem and block it.'],
['leaf@140,40|stem@162,75|bung@162,100|capillary tube@120,155','Petroleum jelly seals the gaps, so no air leaks in.'],
['capillary tube@180,155|>air bubble@276,155|shoot@102,60','The bubble moves with the water, so you can see how fast water is taken up.'],
['air bubble@280,155|scale@200,175|water moves this way@230,140','The shoot loses water vapour from its leaves and takes up water to replace it.'],
['water in the syringe@183,84|tap@183,134|air bubble@284,155','Opening the tap lets water push the bubble back to the start.'],
['fan@240,60|bubble moves faster@200,155|leaf@136,50','Moving air carries water vapour away from the leaves, so transpiration is faster.']],
'b7-stain':[
['celery stalk@132,110|>knife@128,160|red dye@260,165','A fresh cut opens the xylem vessels.'],
['leaves@176,30|xylem fills with dye@170,100|red dye in water@210,170','Water evaporates from the leaves and pulls the dye up the xylem.'],
['celery stalk@120,100|>slice@284,150','A thin slice lets light through, so you can see the dyed parts.'],
['>stained xylem@216,110|>unstained cells@180,110|hand lens@240,120','Only the xylem is stained, because xylem carries water.'],
['ruler@166,120|dye level@128,72|celery@134,150','Speed = distance moved by the dye ÷ time.']],
'b7-hr':[
['>two fingers@256,88|>wrist: pulse@230,136|stopwatch@300,50','Each pulse is one heartbeat. Do not use your thumb, because it has its own pulse.'],
['step@200,170|stopwatch@310,80','Working muscles need more oxygen and glucose, so the heart beats faster.'],
['pulse at the wrist@206,120|heart beats faster@60,100','Count at once, because the rate starts to fall as soon as you stop.'],
['','The heart rate returns to the resting rate. In fit people this takes less time.'],
['','Harder exercise raises the heart rate more, and it takes longer to recover.']],
'c1-cool':[
['thermometer@204,50|stearic acid@176,85|hot water@150,100|Bunsen burner@180,160','The solid melts as it takes in energy from the hot water.'],
['clamp@200,54|liquid stearic acid@172,130|thermometer@168,60','Out of the hot water, the stearic acid gives out energy to the air.'],
['thermometer@172,60|liquid stearic acid@166,130|clamp stand@120,120','The temperature falls while the liquid cools.'],
['thermometer@172,60|>solid stearic acid@166,130','While it freezes, the temperature stays the same. Particles give out energy as they join into a solid.'],
['solid stearic acid@166,130|thermometer@172,60','When everything is solid, the temperature falls again.'],
['','The flat part of the curve is the freezing point, about 69 °C. It is also the melting point.']],
'c2-chrom':[
['chromatography paper@200,60|pencil line@170,150','Pencil does not dissolve in water. Pen ink would.'],
['spots of ink@180,150|pencil@216,100|start line@136,150','Small spots stay separate. Large spots spread into each other.'],
['start line is above the water@150,150|water@180,184','If the water covered the spots, the dyes would dissolve into the beaker.'],
['lid@180,47|paper@150,90|spots@171,162|water@120,184','The lid stops water evaporating from the paper.'],
['>solvent front@180,74|>one dye@152,127|>two dyes@209,96|water rises@200,170','Water carries the dyes up. A more soluble dye moves further than a less soluble one.'],
['solvent front@110,30|dye@130,86|start line@110,170','Rf is always less than 1, because no dye moves further than the solvent.']],
'c2-salt':[
['pestle@205,90|mortar@125,130|rock salt@180,164','Small pieces have a larger surface area, so the salt dissolves faster.'],
['glass rod@200,75|salt dissolves@170,150|>sand sinks@190,184','Salt is soluble in water. Sand is not.'],
['filter paper@160,68|>sand (residue)@180,82|>salt solution (filtrate)@180,180','The pores in the paper are too small for sand, but dissolved salt passes through.'],
['steam@180,60|salt solution@180,100|evaporating basin@150,95|flame@180,140','Water evaporates, so the salt solution becomes more concentrated.'],
['>salt crystals@180,172|basin@148,172','Slow evaporation gives larger crystals.'],
['filter paper@120,152|salt crystals@180,160','The paper takes the last water away without dissolving the crystals.']],
'c4-cu':[
['cathode (−): carbon@142,60|anode (+): carbon@218,60|>copper forms@138,130|>oxygen bubbles@234,130|copper(II) sulfate@180,178','Cu²⁺ ions move to the cathode and gain electrons to become copper. Oxygen forms at the anode. The blue colour fades.'],
['cathode (−)@100,130|anode (+)@250,130|balance@140,182','Clean, dry electrodes give a true starting mass.'],
['cathode (−): thicker@142,60|anode (+): thinner@218,60|Cu²⁺ moves to the cathode@180,130','Copper atoms leave the anode as Cu²⁺ ions. At the cathode, Cu²⁺ ions become copper atoms.'],
['>copper electrode@216,120|balance@256,182','Rinsing removes the solution. Do not rub, because the new copper can come off.'],
['','The cathode gains the same mass that the anode loses.']],
'c7-titr':[
['burette@172,60|acid@180,120|tap@180,170|clamp stand@120,130','Rinsing with acid removes any water, which would dilute the acid.'],
['pipette@230,90|>25.0 cm³ of alkali@230,178','A pipette measures one fixed volume very accurately.'],
['methyl orange@180,40|alkali: yellow@180,178|white tile@140,187','The white tile helps you see the colour change.'],
['burette@172,40|acid runs in@180,108|swirl the flask@150,170','Swirling mixes the acid with the alkali.'],
['burette@172,40|one drop at a time@180,112|>end-point: orange@180,178','At the end-point the acid has just neutralised all the alkali. One extra drop changes the colour.'],
['','Use only the results that agree within 0.2 cm³. Do not use the rough result.']],
'c7-cuso4':[
['thermometer@200,50|dilute sulfuric acid@165,95|flame@180,140','Warm acid reacts faster with the copper(II) oxide.'],
['spatula@148,68|glass rod@200,75|blue solution@160,150|>black powder left over@180,186','Extra copper(II) oxide makes sure that all the acid has reacted.'],
['filter paper@160,60|>copper(II) oxide (residue)@180,76|>copper(II) sulfate solution@180,176','Copper(II) oxide is insoluble, so it stays on the paper.'],
['steam@180,30|blue solution@180,68|boiling water@150,100|flame@180,140','Steam heats the basin gently, so the solution does not spit.'],
['>blue crystals@180,172|basin@147,172','As the solution cools, less copper(II) sulfate can stay dissolved, so crystals form.'],
['filter paper@120,152|blue crystals@180,160','Strong heating would remove water from the crystals and turn them white.']],
'c7-ph':[
['acid@56,170|neutral@180,170|alkali@304,170','Use a clean tube for each liquid, so they do not mix.'],
['<dropper@56,40|red: acid@56,170|green: neutral@180,170|purple: alkali@304,170','Universal indicator is a mixture of dyes, so it shows many colours.'],
['strongly acidic@31,45|neutral@169,45|strongly alkaline@330,45|sample@227,160','Find the colour that is closest to your sample, then read the number below it.'],
['red@50,165|purple@96,165|blue@142,165|red@220,165|yellow@266,165|yellow@312,165','Litmus and methyl orange only tell you acid or alkali. They do not give a pH number.']],
'c8-halo':[
['potassium chloride@90,175|test tube@159,130','Potassium chloride is a colourless solution.'],
['chlorine: very pale green@90,160|bromine: orange@170,160|iodine: brown@250,160','Add each halogen to a separate tube.'],
['white card@80,80|solutions@170,160','A white background makes pale colours easier to see.'],
['+ chlorine@90,160|+ bromine@170,160|+ iodine@250,160','A more reactive halogen takes the place of a less reactive one. Chlorine displaces bromine and iodine. Bromine displaces iodine.'],
['chlorine water@90,160|>bromine has formed@250,160','Cl₂ + 2KBr → 2KCl + Br₂. The new orange colour is bromine.']],
'b8-hand':[
['agar plate@70,130|label on the base@180,122','Label the base, because lids can be mixed up.'],
['>lid opened a little@200,140|<finger@334,70|agar@130,165','A small gap keeps out microorganisms from the air.'],
['wash@90,120|dry@210,130|>press@308,130','Water alone removes some of the bacteria.'],
['soap@130,120|wash for 20 s@200,70|>press@304,130','Soap removes oils that hold bacteria on the skin.'],
['incubator@80,120|tape@118,130|plates upside down@180,130','Upside down, drops of water do not fall on the agar. 25 °C is safer than body temperature.'],
['>one colony@84,100|agar@180,130|>fewest with soap@290,120','Each colony grew from one bacterium, or a small group.']],
'b8-model':[
['healthy person@65,80|>infected person@115,110','Each circle is one person.'],
['>infected@40,80|>healthy@140,50','Each infected person can pass the disease to the people nearby.'],
['','The model uses chance, so each run gives a different number.'],
['vaccinated@40,52|infected@115,112','In this model, vaccinated people do not pass the disease on, so it spreads less.'],
['handwashing@80,80|masks@80,150|fewer infected@234,116','Good hygiene stops the pathogen moving from person to person.'],
['','When most people are vaccinated, the disease can no longer spread easily.']],
'p3-rad':[
['black can@118,150|silver can@238,150|>lid@238,96','Use equal volumes, because a larger volume cools more slowly.'],
['thermometer@118,40|black can@100,160|silver can@230,160','Dull black is the better emitter of infrared radiation, so the black can cools faster.'],
['','The steeper line belongs to the can that cools faster.'],
['black can@118,150|silver can@238,150','Now both cans start with cold water, to test absorption.'],
['black can@80,160|heater@181,150|silver can@280,160','Dull black is also the better absorber. Shiny silver reflects most of the radiation.']],
'p3-cond':[
['copper@120,45|glass@120,153|wax holds a pin@228,54','The same amount of wax on each rod makes the test fair.'],
['four rods@240,70|tripod@84,150','The ends touch, so each rod gets the same heating.'],
['flame@120,140|pin@286,58|tripod@84,150','Thermal energy moves along each rod by conduction.'],
['hot end@60,45|>copper: fell first@168,180|glass: no fall yet@228,166','In metals, free electrons carry energy quickly from the hot end to the cold end.'],
['','A shorter time means a better thermal conductor.']],
'p3-heat':[
['crushed ice@160,150|>thermometer@216,70','Melting ice stays at 0 °C.'],
['thermometer@196,50|melting ice@160,90|flame@170,140','Energy goes into separating the particles, so the temperature does not rise until the ice has melted.'],
['>melted ice@185,160|thermometer@216,70','When the last ice has gone, the temperature starts to rise.'],
['steam@150,20|bubbles of steam@175,90|flame@170,140','At 100 °C the energy turns liquid into gas, so the temperature stays the same.'],
['','The two flat parts show melting and boiling.']],
'c9-acid':[
['dilute acid@70,165|test tube@131,120','The same volume and concentration of acid in each tube makes the test fair.'],
['magnesium@70,170|zinc@142,170|iron@214,170|copper@286,170','Use pieces of the same size, because surface area changes the rate.'],
['many bubbles@70,150|few bubbles@214,155|no reaction@286,170','Bubbles of hydrogen show a reaction. A more reactive metal makes them faster. Copper does not react.'],
['lighted splint@170,52|hydrogen@150,95|metal + acid@150,170','Hydrogen burns with a squeaky pop.'],
['','The faster the bubbles, the more reactive the metal.']],
'c1-ions':[
['Petri dish@110,140|water@180,150|>thermometer@284,70','The white background makes the pale solid easy to see.'],
['still water@180,108','Moving water would carry the particles. Then it is not only diffusion.'],
['copper(II) sulfate@126,108|>sodium carbonate@234,108','Put the crystals in at the same time, at opposite sides.'],
['>copper ions@146,120|>carbonate ions@218,96','The crystals dissolve. The ions move at random, from high to low concentration.'],
['copper(II) sulfate@126,108|sodium carbonate@234,108|>copper(II) carbonate@186,80','A solid forms where the two types of ion meet. It is not always in the middle, because different ions move at different speeds.'],
['','In warmer water the particles have more kinetic energy, so they meet sooner.']],
'c6-cat':[
['hydrogen peroxide@90,172|>gas syringe@240,64|>delivery tube@140,64','Check that the syringe moves freely and reads zero.'],
['black powder@180,155|balance@220,182','Use the same mass of each catalyst. Then the test is fair.'],
['black powder@90,184','Put the bung in at once, because the gas forms immediately.'],
['oxygen@210,64|>bubbles@90,172|syringe plunger@290,64','2H₂O₂ → 2H₂O + O₂. A steep graph means a fast reaction.'],
['','The flask with no catalyst is the control. It shows what happens without the powder.'],
['catalyst on the paper@110,75|filtrate@110,176|balance@270,172','The mass has not changed. A catalyst is not used up.']],
'c7-tabs':[
['>burette@180,30|<hydrochloric acid@180,100','Take out the funnel, because drops from it change the reading.'],
['pestle@196,110|mortar@120,150|tablet@176,168','A powder has a large surface area, so it reacts faster.'],
['flask@150,160|>powder@180,180','Methyl orange is yellow here, because the mixture is not acidic.'],
['burette@180,60|>bubbles@180,172|white tile@126,189','Tablets with a carbonate give carbon dioxide, so you see bubbles.'],
['>end-point: red@180,172|burette@180,60','The red colour stays when there is no more solid to neutralise the acid.'],
['','The tablet that needs the most acid neutralises the most. Compare the price and the mass too.']],
'c9-carb':[
['>copper(II) oxide@180,178|test tube@168,100','Copper(II) oxide is a black powder.'],
['carbon@180,150|>copper(II) oxide@180,178','Keep two layers, so you can see where the reaction happens.'],
['Bunsen burner@180,150','A strong blue flame is hot enough. A yellow flame is cooler and makes soot.'],
['test-tube holder@250,72|Bunsen burner@130,170','Point the mouth of the tube away from everyone.'],
['test tube@168,90|rack@120,155','If air gets in while it is hot, the copper reacts with oxygen and turns black again.'],
['>carbon@250,76|>copper@288,102|>copper(II) oxide@250,126','2CuO + C → 2Cu + CO₂. Copper(II) oxide loses oxygen: it is reduced.']],
'c12-dist':[
['round-bottomed flask@58,100|>ink and water@86,130','The pieces of pot make the liquid boil smoothly.'],
['thermometer@86,14|<side arm@110,62','The bulb must measure the temperature of the steam, not the liquid.'],
['condenser@192,88|<flask@60,100|beaker@262,170','Water that enters at the bottom fills the whole jacket, so it cools well.'],
['>boiling ink@86,122|condenser@206,96','Only the water boils. The ink dyes stay in the flask.'],
['condenser@206,96|distillate@286,178|<ink gets darker@86,135','Steam condenses to liquid water in the cold tube.'],
['distillate@286,170|dark ink@86,136','Pure water boils at exactly 100 °C. A mixture boils over a range of temperatures.']],
'p4-rip':[
['lamp@180,30|motor and bar@77,120|water@180,153|screen@180,199','The tops of the waves act like lenses. They make bright lines on the screen.'],
['wooden bar@38,150|ruler@160,106','Measuring 5 waves and dividing makes the error smaller.'],
['','The speed is the same for every frequency, if the depth is the same.'],
['wooden bar@38,150|barrier@210,106','The angle of incidence is equal to the angle of reflection. The speed, frequency and wavelength do not change.'],
['deep water: faster@90,120|shallow water: slower@280,120|edge of the glass@190,106','In shallow water the waves are slower. The wavelength is shorter, so the waves change direction. The frequency does not change.'],
['barrier@80,50|barrier@252,50','Diffraction is greatest when the gap is about the same size as the wavelength.']],
'c9-disp':[
['sandpaper@200,95|metal strip@160,110','Sandpaper removes the oxide layer, which would slow the reaction.'],
['<dropper@98,45|colourless@98,110|pale green@210,110|blue@266,110','Each well holds a different metal salt solution.'],
['metal strip@98,130|spotting tile@66,145','Put the same metal in every solution, then clean the tile and change the metal.'],
['no change@98,130|>copper forms@266,130|>blue fades@276,122','A more reactive metal takes the place of a less reactive metal in its salt.'],
['','The metal with the most ticks is the most reactive.']],
'c9-rust':[
['iron nail@180,110|>water@174,168|air@174,85','This nail has both air and water.'],
['>oil stops air@180,101|boiled water@174,140|nail@180,125','Boiling removes the dissolved air. The oil keeps new air out.'],
['>bung@180,56|nail@180,110|drying agent@180,172','The drying agent removes water vapour, so the air is dry.'],
['>rusty@100,140|no rust@180,140|no rust@260,140','A week gives enough time for rust to form.'],
['','Iron needs both oxygen and water to rust. Rust is hydrated iron(III) oxide.']],
'b9-lime':[
['flask R@110,175|flask S@250,175','Limewater is clear. Carbon dioxide turns it cloudy.'],
['open tube@103,40|mouthpiece@180,36|open tube@257,40|limewater@110,178','The long tubes go into the limewater, so the air must bubble through it.'],
['air in@103,60|air out@257,60|limewater R@110,178|limewater S@250,178','Air you breathe in goes through R. Air you breathe out goes through S.'],
['stays clear@110,178|cloudy first@250,178','Breathed-out air has about 4% carbon dioxide. Breathed-in air has about 0.04%.'],
['stop now@110,110|cloudy limewater@250,178','If you go on for too long, R turns cloudy as well.']],
'b9-yeast':[
['>cold, no oxygen@120,95|glucose solution@150,95','Boiling removes the dissolved oxygen. Cool the solution, or the heat would kill the yeast.'],
['>oil@180,119|>yeast + glucose@180,160','Oil stops oxygen from the air, so the yeast respires anaerobically.'],
['delivery tube@180,34|>bung@110,56|yeast@110,150|limewater@250,160','The gas from the yeast goes through the tube into the limewater.'],
['water bath@60,150|yeast@110,150|limewater@270,160|thermometer@150,60','Wait until the yeast is at the temperature of the water bath.'],
['yeast@110,150|carbon dioxide@260,145|water bath@60,150','Anaerobic respiration in yeast: glucose → alcohol + carbon dioxide.'],
['yeast@110,150|bubbles@260,145','Warm yeast respires faster. When it is too hot, its enzymes are denatured.']],
'b9-exer':[
['sitting still@130,120|stopwatch@260,80','This is your resting rate, to compare with the others.'],
['walking@150,130','Muscles respire faster, so they need more oxygen.'],
['resting@130,120','Wait until the rate is normal, so the first exercise does not change the next result.'],
['running@150,130','Faster respiration makes more carbon dioxide. The brain detects it and increases the breathing rate.'],
['','The rate falls back to normal as the extra carbon dioxide is removed.'],
['','Breathing is faster and deeper during harder exercise.']],
'p4-refr':[
['glass block@180,130|flat face@140,104|>normal@180,60','The normal is at 90° to the flat face, at its centre.'],
['ray box@164,28|normal@180,170|>ray bends towards the normal@184,150','Light slows down in glass, so the ray bends towards the normal.'],
['crosses mark the ray@155,74|>angle of refraction@190,148','The crosses let you draw the ray after you remove the block.'],
['angle of incidence@165,80|angle of refraction@190,150|glass block@120,130','sin i ÷ sin r is always the same. This is the refractive index.'],
['light goes in here@124,47|curved side@253,71|>total internal reflection@180,104','Past the critical angle, no light leaves the flat face. All of it is reflected inside.']],
'p4-lens':[
['window or distant object@40,100|lens@170,70|screen@253,80','Rays from a distant object are parallel, so they meet at the focal point.'],
['lamp + object@69,110|lens@230,80|metre rule@200,185','Put the lamp, lens and screen at the same height.'],
['object@69,110|lens@170,90|screen@285,100','The image is sharp in only one place. Move past it and back to find it.'],
['lens@120,90|screen@283,80','Measure from the centre of the lens to the screen.'],
['>object@120,146|lens@170,120|>image: upside down@290,150','When the object is closer to the lens, the image is larger and further away.']],
'p4-echo':[
['large wall@335,100|tape measure@200,182','A long distance gives a longer time, which is easier to measure.'],
['wooden blocks@80,150|>echo@104,145|wall@335,150','The sound travels to the wall and back: twice the distance.'],
['wooden blocks@80,150|wall@335,150','When each clap meets the echo of the clap before, the sound travels there and back between claps.'],
['','Timing 20 claps makes your reaction time a smaller part of the result.'],
['','Each clap interval is the time for the sound to go to the wall and back.'],
['','Speed of sound in air is about 330 to 340 m/s.']],
'c10-water':[
['>spatula@266,94|>anhydrous copper(II) sulfate@155,122','Anhydrous means without water.'],
['<dropper@105,45|>blue: water@105,120|>white: no water@155,120','White anhydrous copper(II) sulfate turns blue with water.'],
['<dropper@85,20|>pink: water@85,120|>still blue@145,120','Anhydrous cobalt(II) chloride paper turns from blue to pink with water.'],
['thermometer@162,40|water boils@145,90|flame@145,140','These tests show that water is there. Only a boiling point of exactly 100 °C shows that it is pure.'],
['','C turned blue but boiled at 103 °C, so it has water with something dissolved in it.']],
'c10-oxy':[
['gas syringe@75,109|copper@180,109|empty syringe@285,109','The syringes are joined to a tube of copper.'],
['hot copper@180,109|flame@180,135|air@75,109','Copper reacts with oxygen when it is hot.'],
['air moves to and fro@75,109|black copper(II) oxide@180,109','2Cu + O₂ → 2CuO. The air passes over the copper until all its oxygen has gone.'],
['','When the volume stops falling, all the oxygen has been used.'],
['syringe@120,111|thermometer@320,70','Hot gas takes up more space, so wait until it is at room temperature.'],
['','Clean, dry air is about 21% oxygen.']],
'c10-clean':[
['muddy water@180,90|>mud settles@180,184','Large, heavy pieces sink. This is sedimentation.'],
['>gravel@140,68|>sand@150,100|>carbon@170,124|>cotton wool@180,155|plastic bottle@121,40','The layers go from fine at the bottom to coarse at the top.'],
['>muddy water@170,34|gravel@140,62|sand@142,86|carbon@165,108|cotton wool@180,130|>cleaner water@180,176','Gravel and sand trap solid pieces. Carbon removes tastes and smells.'],
['before@105,140|after@255,140','The filter removes solids, but not dissolved substances.'],
['clear water@185,170|bacteria@150,130','Clear water can still carry disease. Water companies add chlorine to kill microorganisms.']],
'b10-react':[
['arm on the table@120,98|table@60,114','A resting arm does not move, so only the fingers react.'],
['ruler@240,60|open fingers@210,104','Start with zero between the fingers every time.'],
['ruler falls@240,60|fingers@210,104','The eye sees the ruler move. Impulses go to the brain and then to the muscles.'],
['catch distance@109,100','A shorter distance means a faster reaction.'],
['','Practice, tiredness and distractions can all change the reaction time.']],
'b10-sweat':[
['paper towel@110,100|test tube@110,170','The same amount of towel on each tube makes the test fair.'],
['<dropper@116,20|wet towel@110,110|dry towel@250,110','The wet towel is a model of sweaty skin.'],
['wet@110,110|dry@250,110|hot water@250,165','The same volume at the same temperature is a fair start.'],
['thermometer@110,30|cools faster@110,150|cools slowly@250,150','Water evaporates from the wet towel and takes thermal energy from the tube.'],
['','Tube A cools faster. Sweat cools the skin in the same way.']],
'p5-ohm':[
['power supply@70,40|>ammeter@215,40|>voltmeter@185,104|resistance wire@120,152','The ammeter is in series. The voltmeter is across the wire.'],
['>crocodile clips@60,95|wire@190,120|metre rule@240,130','The clips choose the length of wire that you test.'],
['power supply@70,60|ammeter@245,60|voltmeter@170,112|resistance wire@120,170','Open the switch between readings, because a hot wire has a higher resistance.'],
['wire being tested@110,120|clips@60,100','In a longer wire, electrons collide with more metal ions, so the current is smaller.'],
['','Resistance is measured in ohms.'],
['','A straight line through the origin: resistance is directly proportional to length.']],
'p5-field':[
['bar magnet@200,103|paper@60,160','Field lines go from the N pole to the S pole outside the magnet.'],
['>compass@118,84|N pole@150,103','The compass needle lines up with the magnetic field.'],
['>compass@96,48|first dots@132,76','Each new dot continues the same field line.'],
['>dots@136,64|>compass@226,90','The dots show the path of the field.'],
['field line@150,48|>arrow from N to S@186,40|magnet@200,107','The arrow shows the direction in which a N pole would move.'],
['close lines: strong field@134,90|magnet@200,107|arrows from N to S@184,53','Field lines never cross. They are closest together at the poles.']],
'p5-charge':[
['polythene rod@130,70|>cloth@170,82|thread@180,25','Rubbing moves electrons from the cloth to the rod, so the rod becomes negative.'],
['negative rod@140,82|>negative rod@320,112','Like charges repel, so the hanging rod turns away.'],
['negative rod@140,62|>positive rod@320,124','Rubbed acetate loses electrons, so it is positive. Opposite charges attract.'],
['copper rod@274,120|hand@300,120','Copper is a conductor, so the electrons flow through you to the ground.'],
['charged rod@180,76|>paper is attracted@150,100','The rod moves the charges inside the paper, so even neutral paper is attracted.']],
'c11-brom':[
['liquid to test@180,170|dropper@180,40','Use a small amount, so the colour change is easy to see.'],
['bromine water@180,40|>orange@180,160','Aqueous bromine is orange.'],
['bung@180,58|orange fades@180,150','Shaking mixes the two liquids.'],
['alkane: stays orange@110,160|alkene: colourless@250,160','Alkenes have a C=C double bond, so bromine adds to them. Alkanes do not react with it like this.'],
['no change@54,165|unsaturated@138,165|unsaturated@222,165|no change@306,165','Bromine water turns colourless with every unsaturated compound.']],
'c11-fuel':[
['calorimeter@190,60|>water@175,100|>thermometer@190,40|clamp stand@120,140','Use the same mass of water each time.'],
['>spirit burner@180,140|balance@220,182','You will weigh it again, to find how much fuel burns.'],
['water@175,80|flame@190,142|spirit burner@190,175|thermometer@190,30','A short distance between flame and can loses less energy to the air.'],
['thermometer@190,30|water gets hotter@175,80|spirit burner@190,175','The burning fuel transfers thermal energy to the water.'],
['>burner with cap@180,125|balance@220,182','The cap stops fuel evaporating while you weigh.'],
['','°C per gram of fuel lets you compare the fuels fairly.']],
'b11-germ':[
['seeds@150,164|wet cotton wool@130,178|warm place@320,60','Dish A has everything: water, oxygen and warmth.'],
['seeds@150,164|dry cotton wool@130,178|warm place@320,60','Dish B has no water.'],
['seeds@150,164|wet cotton wool@130,178|refrigerator@300,170','Dish C is too cold. It is also dark, but cress does not need light to germinate.'],
['>oil@180,96|boiled water@174,130|seeds@180,178','Boiled water has no oxygen, and the oil keeps air out.'],
['A: germinated@57,150|no water@139,162|too cold@221,162|no oxygen@303,162','Seeds need oxygen to respire, water for their enzymes, and a suitable temperature.'],
['','Only A has all three conditions.']],
'b11-flower':[
['petals@150,50|sepals@190,112|stalk@180,165','Petals attract insects. Sepals protected the flower when it was a bud.'],
['<forceps@216,56|>petal@96,150|stalk@180,165','Take off one ring at a time, from the outside to the inside.'],
['anther@154,42|filament@164,85|white paper@268,40','The anther makes pollen. The anther and filament together are the stamen.'],
['stigma@180,50|style@180,78|ovary@180,130','Together, the stigma, style and ovary are the carpel.'],
['ovary wall@97,100|>ovules@120,130|>hand lens@216,130','Each ovule has a female gamete. After fertilisation it becomes a seed.'],
['drawing@146,100|paper@80,170','Use thin, clear lines with no shading.']],
'p6-ser':[
['battery@120,60|>switch@215,60|lamp 1@140,170|lamp 2@240,170|ammeter@320,115','There is only one path for the current.'],
['battery@120,60|lamp 1@140,170|lamp 2@240,170','In a series circuit the current is the same at every point.'],
['battery@190,70|lamp 1@130,150|lamp 2@250,150','The lamps share the voltage of the battery.'],
['battery@40,140|>total current@136,50|>lamp 1@198,146|>lamp 2@288,146','The current splits. The currents in the branches add up to the current from the battery.'],
['battery@60,120|lamp 1@190,120|lamp 2@300,120','Each lamp has the full voltage of the battery, so both are bright.'],
['','In series, a gap stops the current everywhere. In parallel, the other branch still works.']],
'p6-fuse':[
['power supply@110,60|>ammeter@220,60|>lamp@320,110|>fuse wire@235,160','A fuse is a thin wire that melts when the current is too large.'],
['ammeter@220,50|lamp@320,110|fuse wire gets hot@235,160|variable resistor@120,160','A larger current heats the wire more.'],
['>lamp goes out@320,110|>gap in the wire@236,160|>no current@220,50','The wire melts, so the circuit is broken.'],
['fuse wire@180,110','A thicker wire has less resistance, so it needs a larger current to melt.'],
['cell@60,110|lamp@300,110|>melted fuse@180,160','The fuse protects the cable. Choose a fuse just above the normal current.']],
'c12-ions':[
['clean wire + salt@100,104|blue flame@168,130|>flame colour: copper@190,100','Each metal ion gives its own flame colour.'],
['dropper: sodium hydroxide@180,50|copper(II) solution@172,140|>precipitate@180,170','Cu²⁺ + 2OH⁻ → Cu(OH)₂. It does not dissolve in excess sodium hydroxide.'],
['dropper: ammonia@180,50|precipitate dissolves@180,165','With excess ammonia, copper(II) gives a dark blue solution.'],
['silver nitrate@180,50|>white precipitate@180,170','Ag⁺ + Cl⁻ → AgCl. The nitric acid removes carbonates, which would also give a precipitate.'],
['barium nitrate@180,50|>white precipitate@180,170','Ba²⁺ + SO₄²⁻ → BaSO₄.'],
['','Together, two results name the salt: the positive ion and the negative ion.']],
'c12-gas':[
['lighted splint@180,46|hydrogen@140,160','Hydrogen burns very quickly with oxygen from the air. This makes the pop.'],
['glowing splint@158,60|oxygen@140,150','Things burn better in pure oxygen, so the splint relights.'],
['carbon dioxide@90,130|delivery tube@165,34|limewater@240,160','Carbon dioxide forms a white solid (calcium carbonate) in limewater.'],
['damp litmus paper@190,44|ammonia@140,150','Ammonia is the only common gas that is alkaline.'],
['damp litmus paper@200,74|chlorine@150,165|fume cupboard@300,120','Chlorine is toxic, so use a fume cupboard.'],
['','Learn the test and the result for each gas.']],
'b12-model':[
['red bead: R@74,172|white bead: r@90,172','Each bead is one allele. Both parents are Rr.'],
['father@90,150|mother@270,150|>offspring@148,56','Each gamete carries one allele, chosen by chance.'],
['','R is dominant, so Rr looks red.'],
['','The expected ratio is 3 red : 1 white.'],
['','Chance has a smaller effect in a larger sample.']],
'p7-emag':[
['insulated wire@200,100|soft iron core@84,111','Every turn adds to the magnetic field.'],
['power supply@90,50|>ammeter@180,50|>variable resistor@252,50|>switch@320,100|>electromagnet@160,150','All the parts are in series, so the same current goes through each of them.'],
['ammeter@110,90|variable resistor@260,92','Less resistance gives a larger current.'],
['iron core@180,30|coil@170,60|>clips stick@180,100','The current makes a magnetic field, and the iron core makes it stronger.'],
['iron core@180,40|open switch@290,60|>clips fall@180,184','Soft iron loses its magnetism when the current stops.'],
['','A larger current gives a stronger electromagnet.']],
'p7-ind':[
['coil of wire@110,100|>sensitive meter@280,100','There is no battery in this circuit.'],
['magnet moves in@80,100|coil@160,85|needle moves@290,100','The magnetic field through the coil changes. This induces an e.m.f. in the wire.'],
['magnet at rest@90,100|coil@180,85|needle at zero@290,90','When the field does not change, there is no induced e.m.f.'],
['<magnet moves out@90,100|coil@202,92|needle moves the other way@290,100','The field changes in the opposite direction, so the needle moves the other way.'],
['<magnet@36,100|coil@160,112|meter@290,100','Speed, number of turns and strength of the magnet all change the size of the e.m.f.']],
'p7-motor':[
['insulated copper wire@180,60|>straight end@80,100','The coil carries the current. The straight ends are its axle.'],
['>sandpaper@240,76|coil@180,46|all bare@80,90|one side bare@280,88','The half-bare end switches the current off for half of each turn, so the coil keeps turning one way.'],
['>wire support@118,110|magnet@180,125|cell@180,170','The supports carry the current to the coil.'],
['coil@180,50|support@110,110|magnet@180,145|cell@180,176','A wire with a current in a magnetic field has a force on it. Each side of the coil is pushed in an opposite direction.'],
['magnet turned over@180,142|coil@180,50','When the field is reversed, the forces are reversed too.'],
['coil@180,50','A larger force turns the coil faster.']],
'b13-var':[
['little finger@139,70|thumb@233,103|ruler@180,165','Hand span can have any value in a range: this is continuous variation.'],
['','Groups of equal width make the pattern easy to see.'],
['','There are only two groups and nothing in between: this is discontinuous variation.'],
['','Continuous data: the bars touch. Genes and the environment both have an effect.'],
['','Discontinuous data: leave gaps between the bars. Usually only genes have an effect.']],
'b13-hunt':[
['dark moth@92,58|pale moth@138,65|dark background@300,170','The two colours are variation within one population.'],
['the hunter@180,110|dark background@300,170','The hunter is a model of a bird. Moths that are easy to see are eaten first.'],
['','The dark moths are better adapted to this background.'],
['survivors reproduce@120,90','Survivors pass on their alleles, so the next generation has more dark moths.'],
['','Over many generations the better adapted form becomes more common. This is natural selection.'],
['pale background@300,170|pale moths survive@138,65','When the environment changes, a different form has the advantage.']],
'p8-dice':[
['one die = one nucleus@49,43','Each die is an unstable nucleus.'],
['<six: decayed@133,43|not decayed@49,43','Nobody can say which die will show a six. Radioactive decay is random too.'],
['','The number left falls after every throw.'],
['nuclei left@60,60','With fewer dice, fewer decay in each throw.'],
['','The curve is steep at first and then becomes flatter.'],
['','The half-life is the time for half of the nuclei to decay.']],
'p8-abs':[
['detector@75,90|count@67,104|stopwatch@260,90','Background radiation comes from rocks, the air and space.'],
['detector@75,90|>source@229,104|tongs@270,60','Only the teacher uses the source, with tongs, and points it away from people.'],
['detector@75,90|beta source@229,104|radiation@175,104','This is the count with nothing in the way.'],
['detector@75,90|absorber@175,100|beta source@249,104','If the count falls to the background level, the radiation has been stopped.'],
['paper@131,70|aluminium@194,70|lead@260,70','Paper stops alpha. A few millimetres of aluminium stop beta. Gamma passes through, and thick lead only reduces it.'],
['','Remember to take the background count away from each reading.']],
'p9-scale':[
['paper roll@200,108|metre rule@60,140','A scale model shows the real distances between planets.'],
['','Divide every real distance by the same number.'],
['Sun@24,108','All distances are measured from the Sun.'],
['Sun@24,108|>Earth@34,108|>Jupiter@79,108|>Neptune@339,108','The planets do not have equal spaces between them.'],
['Mars@90,108|>asteroids@180,108|Jupiter@300,108','The asteroid belt is between the orbits of Mars and Jupiter.'],
['rocky planets@34,108|>gas giants@125,108','Planets far from the Sun have longer orbits and move more slowly.']],
'p9-crater':[
['>ruler@294,136|sand@180,175|tray@56,160','A smooth surface makes the crater easy to measure.'],
['<ball@180,44|ruler@120,60|sand@240,175|>crater@164,158','The ball gains kinetic energy as it falls.'],
['magnet on a string@180,60|>steel ball@180,68|crater@170,155','Pulling the ball straight up keeps the shape of the crater.'],
['rim@95,92|crater@150,120','Measure in two directions, because the crater may not be a perfect circle.'],
['sand@240,175|crater@185,155','A greater height gives the ball more energy.'],
['','More energy makes a wider crater. Real meteorites are much faster.']],
'b14-web':[
['>producer@180,165','Producers make their own food by photosynthesis.'],
['producer@180,165|herbivore@66,120|carnivore@306,44','Herbivores eat plants. Carnivores eat other animals.'],
['energy goes this way@222,142|fox@80,30|owl@290,34','An arrow means "is eaten by". It shows the direction of energy flow.'],
['producer@60,46|primary consumer@136,46|top consumer@212,46','A food chain is one path through the web.'],
['>mice removed@280,116|owl@290,34|grass@180,165','When one species goes, every species linked to it is affected.'],
['grass@90,60|rabbits@150,88|foxes@210,120','When the prey increases, the predators increase a little later.']],
'b14-litter':[
['leaves@100,145|balance@140,182|large holes@218,130|tiny holes@308,130','The same mass in each bag makes the test fair.'],
['soil@320,165|litter bag@98,130','Soil has the living things that break down leaves.'],
['brush off the soil@100,55|bag with large holes@118,140|bag with tiny holes@248,140','Soil on the leaves would add to the mass.'],
['oven@110,110|leaves dry@180,125','At constant mass, all the water has gone.'],
['','Compare the percentage that is left, not only the mass.'],
['large holes: less is left@132,130|tiny holes: more is left@242,90','Worms and insects tear the leaves. Bacteria and fungi then decompose them.']],
'b15-quad':[
['tape measure@180,184|tape measure@56,100|field@240,40','Two tapes make a grid with coordinates.'],
['random numbers@326,60|>quadrat here@186,118','Random places stop you choosing the best spots. This avoids bias.'],
['quadrat@100,120|>count these sides@180,20|plant@170,90','If you counted every plant on the edge, your result would be too high.'],
['quadrat@86,60|field@270,160','More quadrats give a more reliable estimate.'],
['','The mean is the number in an average quadrat.'],
['','This is an estimate, because you did not count every plant.']],
'b15-soil':[
['A: bare soil@120,58|B: dead leaves@150,110|C: grass@180,165','Only the cover on the soil is different.'],
['tilted bottle@100,100|beaker@305,85','The same slope for each bottle makes the test fair.'],
['rain@112,30|soil@180,110','Pour from the same height, at the same speed.'],
['very muddy@85,160|less muddy@181,160|almost clear@277,160','Without plants, water carries the soil away.'],
['','The dry mass is the amount of soil that was lost.'],
['most soil lost@111,100|least soil lost@267,170','Roots hold the soil, and leaves protect it from the rain. This is why deforestation causes soil erosion.']],
'p1-dens':[
['<block@150,150|>balance@158,182|>block@120,140','Aluminium: 2.7 g/cm³. Density does not depend on the size of the block.'],
['thread@140,60|>stone@140,146|water level@150,125','The stone pushes up a volume of water equal to its own volume.'],
['measuring cylinder@100,120|liquid@100,145|balance@140,182','Subtract the empty cylinder, so you have only the mass of the liquid.'],
['','Repeats show how much your readings vary.']],
'p1-spring':[
['spring@150,50|pointer@190,72|ruler@207,120|clamp stand@90,130','Measure before you add any load.'],
['spring stretches@150,60|>load@150,102|ruler@207,130','A larger load stretches the spring more.'],
['spring@148,80|load@141,140|ruler@184,110','Each extra newton gives the same extra extension, up to the limit of proportionality.'],
['spring@150,60|ruler@207,120','If it returns to its original length, it was not stretched too far.'],
['','A straight line through the origin shows that extension is directly proportional to load.']],
'p1-cog':[
['pin@180,28|card@170,90','The card comes to rest with its centre of gravity directly below the pin.'],
['plumb line@182,90|>dots@180,118|bob@180,164','The plumb line shows the vertical line through the pin.'],
['ruler@200,110|>line@170,130','The centre of gravity is somewhere on this line.'],
['','Two lines are enough. The third line checks your result.'],
['>card@120,125|>pencil@180,170','Above its centre of gravity, the card does not turn.']],
'p1-pend':[
['bob@180,146|thread@180,80|wooden blocks@160,18','Measure to the centre of the bob, not to the top.'],
['>bob at the side@159,146|thread@176,70|rest position@180,150','With a small angle, the period does not depend on the size of the swing.'],
['marker@180,175|bob@196,146|stopwatch@290,90','Timing ten swings makes the error from your reaction time ten times smaller.'],
['','Two results that agree show that the measurement is reliable.'],
['thread@180,60|wooden blocks@160,42','A shorter pendulum has a shorter period.']]
};
/* the same drawing kit for the virtual labs and the simulators: frame(top, drawing, labels, t, text for screen readers) */
const frame=(y0,b,q,t,a,cl='vls')=>uid(`<svg viewBox="0 ${y0-30} 360 ${276-y0}" class="${cl}" role="img" aria-label="${a}">${DEF}<rect y="${y0-30}" width="360" height="${276-y0}" rx="12" fill="#fff"/><rect y="${y0}" width="360" height="${214-y0}" fill="url(#~bg)"/><rect y="190" width="360" height="24" fill="url(#~wd)"/><path d="M0 190.6H360" stroke="#f0d5a8" stroke-width="1.4"/>${b}${labels(q,t,y0)}</svg>`);
const draw={frame,G,T,E,R,C,P,LN,op,AR,OK,NO,LB,bk,tb,fk,stand,flame,bun,tri,bas,fun,SW,TH,BL,RU,dp,TL,LF,POT,lamp,MG,MT,BU,CE,PS,bub,stm,cyl,kn,fcp,bung,cw,ION,EL,ECL,FB,mix,c,L,n,SK,GS,K,W,CL,start:()=>{pn=0;HID=null;},pour};
return{OV,draw,why,info,still,long,has:(id,i)=>!!(A[id]&&A[id][i]),n:id=>(A[id]||[]).length,svg,kit,risk,A};
})();
