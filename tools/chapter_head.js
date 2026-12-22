const K='#1b1f27',T=(x,y,t,s=12,a='middle',o='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${K}" font-family="Arial,sans-serif" ${o}>${t}</text>`;
const SV=(w,h,l,b)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${l}"><rect width="${w}" height="${h}" rx="10" fill="#fff"/>${b}</svg>`;
const B7='font-weight="700"',L=(x1,y1,x2,y2,t,a='start')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${K}" stroke-width="1.4"/>`+T(x2+(a==='start'?6:-6),y2+5,t,15,a,B7);
const arr=(x1,y1,x2,y2,c=K,w=2.4)=>{const a=Math.atan2(y2-y1,x2-x1),p=d=>`${(x2-9*Math.cos(a+d)).toFixed(1)} ${(y2-9*Math.sin(a+d)).toFixed(1)}`;return`<path d="M${(+x1).toFixed(1)} ${(+y1).toFixed(1)}L${(+x2).toFixed(1)} ${(+y2).toFixed(1)}M${p(.5)}L${(+x2).toFixed(1)} ${(+y2).toFixed(1)}L${p(-.5)}" stroke="${c}" stroke-width="${w}" fill="none"/>`;};
const run=(id,f)=>{let l=performance.now();const s=t=>{if(!document.getElementById(id))return;const d=Math.min(.05,(t-l)/1000);l=t;f(d);requestAnimationFrame(s);};requestAnimationFrame(s);};
const g=(grp,part,stem)=>({grp,part,stem});
