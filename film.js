/* Ionaura films: slow journeys into things that are too small, too large or too fast to see (#films, #film-<id>).
   A film is a list of shots. The camera glides through 3D places ("worlds"), from something that you know to its smallest parts.
   The places and the words are in film_b.js, film_c.js and film_p.js; the times and the voice are made by tools/films.py (films/times.js, audio/film-<id>.mp3).
   Everything is original and drawn by code in the browser. */
window.IonFilm=(()=>{'use strict';
const SRC=document.currentScript&&document.currentScript.src||'',V=(SRC.match(/\?v=\d+/)||[''])[0],BASE=SRC.replace(/film\.js.*$/,''),ROOT=BASE.replace(/demo\/$/,'');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('ion-film-'+k))??d;}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem('ion-film-'+k,JSON.stringify(v));}catch(e){}};
const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=BASE+u+V;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load'));};document.head.append(s);});
const TM=()=>window.FILM_TIMES||{};
/* id, chapter, topics, title, one line, file, 3D model */
const LIST=[
['cell','b1',['cells'],'Journey into a cell','From your skin to the DNA that made you','b3','cell-animal'],
['food','b3',['carb','lip','pro','test'],'You are what you eat','The large molecules inside your food, and inside you','b5','starch'],
['enzyme','b4',['cat','how','fac'],'The machines of life','Enzymes, and why they need the right conditions','b5','enzyme'],
['root','b2',['osm','act','cmp'],'How a plant drinks','Osmosis, one water molecule at a time','b4','membrane'],
['leaf','b5',['leaf','photo'],'Journey into a leaf','From a tree, through a tiny gate, to the place where sugar is made','b','leaf'],
['gut','b6',['sys','dig','abs'],'Journey through the gut','What happens to a piece of bread after you swallow it','b2','gut'],
['blood','b7',['heart','ves','blood'],'One trip around the body','Follow a red blood cell from the heart and back again','b2','heart'],
['immune','b8',['path','def','ctrl','imm','vac'],'The invaders','How disease spreads, and how your body fights back','b5','virus'],
['lungs','b9',['sys','exch'],'One breath','Follow the oxygen from the air into your blood','b2','lungs'],
['nerves','b10',['ner','hor','hom','skn'],'Faster than thinking','How your body feels, reacts, and stays in balance','b6','neurone'],
['genes','b12',['chr','div','wrd','crs','ped'],'From one cell to you','Genes, inheritance, and why you are different','b6','dna'],
['water','c1',['states','diff'],'Ice, water, steam','The same molecules, three different worlds','c2','states'],
['salt','c2',['ion','atom'],'A grain of salt','Why it is a cube, and what happens in water','c1','nacl'],
['ions','c4',['ely'],'Splitting with electricity','What the ions do when the current is on','c2','electrolysis'],
['waves','p4',['wav','refl','refr','lens','disp','em','snd'],'Energy on the move','Waves, light and sound','p4','waves'],
['wire','p5',['cur','res'],'Inside a wire','Follow the electrons from the battery to the light','p1','magnet'],
['motor','p7',['fld','mot','ind','gen','tra'],'The invisible force','How magnets and electricity move the world','p4','motor'],
['nucleus','p8',['emi','dec','hal'],'Inside a nucleus','Alpha, beta, gamma, and why nobody can say when','p3','nucleus'],
['universe','p9',['sol','lig','sun','gal'],'To the edge of the Universe','From the Earth to the first moment of time','p2','solar']
].map(a=>({id:a[0],ch:a[1],secs:a[2],t:a[3],d:a[4],f:a[5],m:a[6]})).filter(l=>(window.FILM_TIMES||{})[l.id]||/_f\.html/.test(location.pathname));/* a film appears when its voice is ready */
const F={},have={};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);},mix=(a,b,t)=>a+(b-a)*t;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||/ax-calm|calm/.test(document.documentElement.className);
let T=null,live=null;const stop=()=>{if(live){live();live=null;}};

/* ---------- extra drawing tools for films ---------- */
const TX={};
const soft=()=>{if(TX.soft)return TX.soft;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return TX.soft=new T.CanvasTexture(c);};
const ray=()=>{if(TX.ray)return TX.ray;const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),d=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const u=(i-31.5)/32,v=j/127,a=Math.pow(Math.max(0,1-u*u),2.2)*Math.sin(Math.PI*Math.min(1,.12+v*.88))*255,k=(j*64+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=a;}x.putImageData(d,0,0);return TX.ray=new T.CanvasTexture(c);};
const ATOM={H:[0xf4f7fa,.17],C:[0x3d4650,.25],O:[0xe2453c,.24],N:[0x3f6fe0,.24]};
/* molecules: atoms [symbol,x,y,z] and bonds [i,j,order] */
const MOL={co2:{a:[['C',0,0,0],['O',-.36,0,0],['O',.36,0,0]]},o2:{a:[['O',-.17,0,0],['O',.17,0,0]]},h2o:{a:[['O',0,.05,0],['H',-.21,-.12,0],['H',.21,-.12,0]]},n2:{a:[['N',-.16,0,0],['N',.16,0,0]]},
 glu:{a:(()=>{const L=[],R=.44;for(let i=0;i<6;i++){const a=i*Math.PI/3;L.push([i===0?'O':'C',R*Math.cos(a),.07*(i%2?1:-1),R*Math.sin(a)]);if(i){const up=i%2?1:-1;L.push([i===5?'C':'O',R*1.62*Math.cos(a),.1*up+.1,R*1.62*Math.sin(a)],['H',R*1.1*Math.cos(a),-.24*up,R*1.1*Math.sin(a)],['H',R*2.05*Math.cos(a),.1*up+.18,R*2.05*Math.sin(a)]);if(i===5)L.push(['O',R*2.2*Math.cos(a),.42,R*2.2*Math.sin(a)],['H',R*2.55*Math.cos(a),.56,R*2.55*Math.sin(a)],['H',R*1.5*Math.cos(a-.42),.3,R*1.5*Math.sin(a-.42)-.12]);}}return L;})()}};
const more=K=>{const T=window.T3;
 K.glow=(c,s,p,o=1)=>{const m=new T.Sprite(new T.SpriteMaterial({map:soft(),color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);if(p)m.position.set(...p);m.renderOrder=5;K.cur.add(m);return m;};
 /* many soft floating specks in a box; they drift slowly */
 K.dust=(n,b,c,s=.05,o=.7,add=true)=>{const g=new T.BufferGeometry(),P=new Float32Array(n*3),Q=new Float32Array(n*3),r=K.rnd;for(let i=0;i<n;i++)for(let j=0;j<3;j++){P[i*3+j]=Q[i*3+j]=mix(b[j],b[j+3],r());}g.setAttribute('position',new T.BufferAttribute(P,3));const m=new T.Points(g,new T.PointsMaterial({map:soft(),color:c,size:s,transparent:true,opacity:o,depthWrite:false,blending:add?T.AdditiveBlending:1,sizeAttenuation:true}));m.frustumCulled=false;K.cur.add(m);
  m.tick=t=>{for(let i=0;i<n;i++){const a=i*1.7;P[i*3]=Q[i*3]+.18*Math.sin(t*.21+a);P[i*3+1]=Q[i*3+1]+.22*Math.sin(t*.17+a*1.3);P[i*3+2]=Q[i*3+2]+.18*Math.cos(t*.19+a*.7);}g.attributes.position.needsUpdate=true;};return m;};
 const am={},ag={};K.atom=(s,x,y,z,k=1)=>{const[c,r]=ATOM[s];am[s]=am[s]||K.mat(c,{r:.28,c:.7});ag.g=ag.g||new T.SphereGeometry(1,28,20);const m=new T.Mesh(ag.g,am[s]);m.scale.setScalar(r*k);m.position.set(x*k,y*k,z*k);m.castShadow=true;return m;};
 K.mol=(id,k=1,p)=>{const g=new T.Group();MOL[id].a.forEach(a=>g.add(K.atom(a[0],a[1],a[2],a[3],k)));if(p)g.position.set(...p);K.cur.add(g);return g;};
 /* a soft beam of light */
 K.beam=(a,b,r1,r2,c,o=.16)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new T.PlaneGeometry(1,L,1,1),p=g.attributes.position;for(let i=0;i<4;i++)p.setX(i,p.getX(i)*2*(p.getY(i)>0?r1:r2)*1.5);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:ray(),color:c,transparent:true,opacity:o*1.5,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.normalize());m.renderOrder=4;K.cur.add(m);return m;};
 return K;};
const backdrop=(a,b)=>{const c=document.createElement('canvas');c.width=16;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,16,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};

/* loudness of a sound, 0 to 100. Phones that do not let a page change the volume get it through the audio engine. */
let AC=null;const loud=(a,v)=>{const g=Math.pow(clamp(v/100),1.8);a.muted=g===0;if(a._g){a._g.gain.value=g;return;}try{a.volume=g;}catch(e){}if(Math.abs(a.volume-g)>.02&&g>0)try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();const s=AC.createMediaElementSource(a);a._g=AC.createGain();a._g.gain.value=g;s.connect(a._g);a._g.connect(AC.destination);}catch(e){}};
/* the panel with the two sliders; the lessons use it too */
const panel=(host,L)=>{const p=document.createElement('div');p.className='vpan';p.hidden=true;p.innerHTML=L.map((l,i)=>`<label><span aria-hidden="true">${l[0]}</span><b>${l[1]}</b><input type="range" min="0" max="100" step="5" value="${l[2]}" data-i="${i}" aria-label="${l[1]}"><em>${l[2]}</em></label>`).join('');host.append(p);p.addEventListener('input',e=>{const i=e.target.dataset.i;if(i===undefined)return;e.target.style.setProperty('--p',e.target.value+'%');e.target.parentNode.querySelector('em').textContent=e.target.value;L[i][3](+e.target.value);});p.querySelectorAll('input').forEach(e=>e.style.setProperty('--p',e.value+'%'));p.addEventListener('click',e=>e.stopPropagation());p.addEventListener('keydown',e=>e.stopPropagation());document.addEventListener('pointerdown',e=>{if(!p.hidden&&!p.contains(e.target)&&!e.target.closest('[data-c=vol]'))p.hidden=true;});return{toggle(){p.hidden=!p.hidden;if(!p.hidden)p.querySelector('input').focus({preventScroll:true});}};};
/* ---------- the music of the film (made by tools/score.py for the times of this film) ---------- */
const score=(id,h,ok)=>{const a=new Audio();let bad=!ok;a.preload='auto';if(ok)a.src=ROOT+'audio/film-'+id+'-m-'+h+'.mp3';a.onerror=()=>{bad=true;};return{el:a,go(t,r){if(bad)return;a.playbackRate=r;try{if(Math.abs(a.currentTime-t)>.25)a.currentTime=t;}catch(e){}const p=a.play();if(p)p.catch(()=>{});},sync(t){if(!bad&&!a.paused&&Math.abs(a.currentTime-t)>.3&&!a.seeking)try{a.currentTime=t;}catch(e){}},stop(){a.pause();},kill(){a.pause();a.removeAttribute('src');}};};

/* ---------- the player ---------- */
const load=async L=>{T=await Ion3D.engine();if(!have[L.f])have[L.f]=Ion3D.load(L.f[0]).then(()=>js('film_'+L.f+'.js')).catch(e=>{delete have[L.f];throw e;});await have[L.f];return F[L.id];};
/* times when there is no voice file yet: from the number of letters */
const guess=S=>{let t=0;const at=[],s=[];S.forEach(x=>{at.push(t);let q=t+.9;const L=[];(x.say||'').split('|').map(y=>y.trim()).filter(Boolean).forEach(y=>{L.push(+q.toFixed(2));q+=y.length/12.5+.8;});s.push(L);t=q+(x.hold??2);});return{at,s,d:t,v:0};};
const mount=async(el,id,o={})=>{stop();const L=LIST.find(x=>x.id===id);if(!L)return;
 el.innerHTML=`<div class="fm" tabindex="0"><div class="fms"><canvas class="fmg"></canvas><canvas class="fmo" aria-hidden="true"></canvas><div class="fmv" aria-hidden="true"></div><div class="fml" aria-hidden="true"></div><div class="fmt" aria-hidden="true"><b></b><span></span></div><p class="fmz" hidden><i></i><span></span></p><p class="fmc" aria-live="off"></p><p class="fmw"><span>Getting the film ready…</span><i><u></u></i></p><button type="button" class="fmb" hidden aria-label="Play">▶</button></div>
 <div class="fmu"><div class="fmr"><input type="range" min="0" max="1" step="0.1" value="0" aria-label="Place in the film"></div><div class="fmk"><button type="button" data-c="prev" aria-label="Back" title="Back">⏮</button><button type="button" data-c="pp" class="pp" aria-label="Play or pause" title="Play or pause">▶</button><button type="button" data-c="next" aria-label="Next" title="Next">⏭</button><span class="tm">0:00</span><b></b><button type="button" data-c="sp" aria-label="Speed" title="Speed">1×</button><button type="button" data-c="cc" aria-label="Words on the screen" title="Words on the screen">CC</button><button type="button" data-c="vol" aria-label="Volume of the voice and the music" title="Volume of the voice and the music">🔊<i>🎵</i></button><button type="button" data-c="fs" aria-label="Full screen" title="Full screen">⛶</button></div></div></div>`;
 const root=el.querySelector('.fm'),$=s=>root.querySelector(s),stage=$('.fms'),cv=$('.fmg'),ov=$('.fmo'),ox=ov.getContext('2d'),wait=$('.fmw'),labs=$('.fml'),cap=$('.fmc'),rg=$('.fmr input'),big=$('.fmb');
 const bad=t=>{wait.innerHTML=t;};if(!Ion3D.webgl()){bad('<b>This device cannot show 3D.</b> <span>Try a newer browser.</span>');return;}
 let D;try{D=await load(L);}catch(e){bad('<b>The film did not load.</b> <span>Check the internet and try again.</span>');return;}
 if(!el.isConnected||!D)return;const S=D.shots,TT=TM()[id]&&TM()[id].at.length===S.length?TM()[id]:guess(S),at=TT.at,END=TT.d,N=S.length;rg.max=END;
 let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!o.shot});}catch(e){bad('<b>This device cannot show 3D.</b>');return;}
 let pr=Math.min(devicePixelRatio||1,innerWidth<700?1.5:1.75);R.setPixelRatio(pr);R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 const pm=new T.PMREMGenerator(R),env=pm.fromScene(new T.RoomEnvironment(),.04).texture,cam=new T.PerspectiveCamera(40,1.6,.02,300);
 /* a soft glow around bright things; switched off by itself on slow devices */
 let fx=null;try{const rt=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:4});fx=new T.EffectComposer(R,rt);const a=new T.RenderPass(new T.Scene(),cam),bl=new T.UnrealBloomPass(new T.Vector2(16,16),.55,.75,.72);fx.addPass(a);fx.addPass(bl);fx.addPass(new T.OutputPass());fx.a=a;fx.bl=bl;}catch(e){fx=null;}
 const render=w=>{R.toneMappingExposure=(w.def.exp||1)*.62;if(fx){fx.a.scene=w.S;const q=w.def.bloom||[.26,.9];fx.bl.strength=q[0];fx.bl.threshold=q[1];fx.render();}else R.render(w.S,cam);};
 const W={};let dead=false,raf=0,t=0,on=false,last=0,wk=null,k0=-1,sp=get('sp',1),cc=get('cc',1),vo=get('vo',100),mv=get('mv',55),fade=null,began=false,ac=-1,ap=0,wt=false,far=0,tp=0,yaw=0,pit=0,drag=null,slow=0;
 const au=new Audio();let snd=TT.v!==0;if(snd){au.preload='auto';au.src=ROOT+'audio/film-'+id+'-'+TT.h+'.mp3';au.onerror=()=>{snd=false;};}const music=score(id,TT.m,!!TT.m);
 const kill=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);au.pause();au.removeAttribute('src');music.kill();document.removeEventListener('visibilitychange',vis);ro&&ro.disconnect();Object.values(W).forEach(w=>w.S.traverse(m=>{if(m.geometry)m.geometry.dispose();const M=m.material;if(M)(Array.isArray(M)?M:[M]).forEach(x=>x.dispose());}));env.dispose();pm.dispose();R.dispose();if(!o.shot)R.forceContextLoss&&R.forceContextLoss();};live=kill;
 const vis=()=>{if(document.hidden&&on)pause();};document.addEventListener('visibilitychange',vis);
 /* build every place first, so that the journey never stops */
 const names=[...new Set(S.map(s=>s.w))];let ro=null;
 const build=n=>{const w=D.worlds[n],Sc=new T.Scene(),rt=new T.Group();Sc.background=backdrop(...(w.bg||['#0b2530','#04121a']));Sc.environment=env;Sc.environmentIntensity=w.env??.5;if(w.fog)Sc.fog=new T.Fog(w.fog[0],w.fog[1],w.fog[2]);
  Sc.add(new T.HemisphereLight(w.sky??0xffffff,w.ground??0x445566,w.amb??.7));const ky=w.key||{};const kl=new T.DirectionalLight(ky.c??0xfff3dd,ky.i??2.4);kl.position.set(...(ky.p||[4,8,5]));if(ky.sh!==0){kl.castShadow=true;const r=ky.r||7;kl.shadow.mapSize.set(1024,1024);kl.shadow.bias=-.0006;kl.shadow.normalBias=.04;Object.assign(kl.shadow.camera,{left:-r,right:r,top:r,bottom:-r,far:40});}Sc.add(kl);const rl=new T.DirectionalLight(w.rim??0x9fd8ff,w.rimi??.9);rl.position.set(-5,2,-7);Sc.add(rl);Sc.add(rt);
  const K=more(Ion3D.kit(rt));K.scene=Sc;K.cam=cam;K.S=Math.sin;K.C=Math.cos;const x={K,S:Sc,def:w,rt};
  /* use a model of the 3D lab inside a film */
  x.use=(mid,v={},p,sc)=>{const d=Ion3D.M[mid],g=new T.Group(),st={t:0,dt:0,play:true,v:{}};(d.ui||[]).forEach(c=>{if(c.k)st.v[c.k]=c.v;});Object.assign(st.v,v);if(p)g.position.set(...p);if(sc)g.scale.setScalar(sc);K.cur.add(g);const k=Ion3D.kit(g);k.st=st;k.scene=Sc;k.cam=cam;const a=d.build(k,st)||{};for(const q in v)if(a.set)a.set(q,v[q]);return{g,st,m:a,set:(q,z)=>{st.v[q]=z;if(a.set)a.set(q,z);},parts:k.parts,at:q=>{const P=k.parts.find(z=>z.k===q);if(!P||!P.at)return null;const o=new T.Vector3();P.at.isObject3D?P.at.getWorldPosition(o):g.localToWorld(o.copy(P.at));return o.toArray();},tick:(t,dt)=>{st.t=t;st.dt=dt;if(a.tick)a.tick(t,dt);}};};
  /* a 3D model on a quiet stage with floating dust. A shot sets the model with v:{key:value or p=>value}; hide:['part'] */
  x.stage=(mid,v={},o={})=>{const m=x.use(mid,v,o.p,o.sc),d=K.dust(o.n||170,o.b||[-8,-4,-6,8,6,6],o.dust||0xcfe6ff,.05,.5);if(o.floor!==undefined)K.put(null,new T.PlaneGeometry(80,80),K.mat(o.fc||0x16222a,{r:.85,env:.25}),[0,o.floor,0],[-Math.PI/2,0,0]);if(o.glow)K.glow(o.glow,o.gs||14,[0,.5,-6],o.go||.22);let k0=-1,u=o.t0||4;const cur={};return{m,at:(q,dy=0)=>{const a=m.at(q);return a?[a[0],a[1]+dy,a[2]]:null;},tick(t,s){d.tick(t);u+=s.dt;const V=s.shot.v||{};for(const q in V){const z=typeof V[q]==='function'?V[q](s.p,s.s):V[q];if(cur[q]!==z){cur[q]=z;m.set(q,z);}}m.tick(u,s.dt);if(o.tick)o.tick(t,s,m);}};};
  const b=w.build(K,x)||{};x.o=b;x.tick=b.tick||(()=>{});x.p=(L,i)=>{const m=L[i][0]||L[i];return[m.position.x,m.position.y+(b.lh??.3),m.position.z];};return x;};
 for(let i=0;i<names.length;i++){wait.querySelector('u').style.width=(i/names.length*100)+'%';await new Promise(r=>setTimeout(r,o.shot?0:30));if(dead||!el.isConnected){kill();return;}W[names[i]]=build(names[i]);}
 const key=k=>{const s=S[k];if(s._c)return s._c;let c=s.c.map(a=>a.slice());if(!s.cut&&k>0&&S[k-1].w===s.w){const q=key(k-1);c.unshift(q[q.length-1]);}if(c.length<2)c.push(c[0].slice());return s._c=c;};
 const spline=(P,p)=>{const n=P.length-1,x=clamp(p)*n,i=Math.min(n-1,Math.floor(x)),u=x-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)];return b.map((_,j)=>.5*((2*b[j])+(-a[j]+c[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(-a[j]+3*b[j]-3*c[j]+d[j])*u*u*u));};
 const fin=k=>k<N-1?at[k+1]:END;
 const place=(k,tt)=>{const s=S[k],p=clamp((tt-at[k])/(fin(k)-at[k])),c=spline(key(k),s.lin?p:mix(p,sm(p),.8)),q=calm()?0:1,h=Math.hypot(c[0]-c[3],c[1]-c[4],c[2]-c[5]);
  let dx=c[0]-c[3],dy=c[1]-c[4],dz=c[2]-c[5];if(yaw||pit){const r=Math.hypot(dx,dz),e=clamp(Math.atan2(dy,r)+pit,-1.4,1.4),a=Math.atan2(dx,dz)+yaw,H=Math.hypot(r,dy);dx=H*Math.cos(e)*Math.sin(a);dz=H*Math.cos(e)*Math.cos(a);dy=H*Math.sin(e);}
  cam.position.set(c[3]+dx+q*h*.006*Math.sin(tt*.47),c[4]+dy+q*h*.006*Math.sin(tt*.61+1),c[5]+dz);cam.lookAt(c[3]+q*h*.004*Math.sin(tt*.33+2),c[4]+q*h*.004*Math.sin(tt*.41),c[5]);
  const w=W[s.w].def,f=(s.fov||w.fov||42)*Math.PI/180,A=stage.clientWidth/Math.max(1,stage.clientHeight);cam.aspect=A;cam.fov=2*Math.atan(Math.tan(f/2)*clamp(1.5/A,1,1.75))*180/Math.PI;cam.near=w.near||.03;cam.far=w.far||120;cam.updateProjectionMatrix();return p;};
 const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);if(fx){fx.setPixelRatio(pr);fx.setSize(w,h);}ov.width=Math.round(w*Math.min(1.25,pr));ov.height=Math.round(h*Math.min(1.25,pr));draw(true);};
 const pv=()=>new T.Vector3();
 let LB=[];const setLabs=k=>{labs.innerHTML='';LB=(S[k].lab||[]).map(l=>{const e=document.createElement('div');e.className='fmn'+(l[3]?' '+l[3]:'');e.innerHTML=`<i></i><b>${esc(l[1])}</b>`;labs.append(e);return{e,a:l[0],p:l[2],b:l[4]};});};
 const labels=(k,p,tk)=>{const w=stage.clientWidth,h=stage.clientHeight;LB.forEach(l=>{const P=(typeof l.p==='function'?l.p(W[S[k].w],t):l.p)||[0,0,1e4],v=pv().set(...P).project(cam),vis=v.z<1&&Math.abs(v.x)<.97&&Math.abs(v.y)<.95&&p>l.a&&p<(l.b||.985);l.e.classList.toggle('in',vis);if(v.z<1){const X=(v.x*.5+.5)*w,Y=(-v.y*.5+.5)*h;l.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;l.e.classList.toggle('fl',X>w*.68);l.e.classList.toggle('fr',X<w*.2);}});};
 let sc0='';const words=(k,tt)=>{const s=S[k],Q=(s.say||'').split('|').map(x=>x.trim()).filter(Boolean),st=TT.s[k]||[];let i=-1;for(let j=0;j<Q.length;j++)if(tt>=st[j]-.05)i=j;const e=TT.e&&TT.e[k]?TT.e[k][i]:null;const tx=i>=0&&(!e||tt<e+1.4)?Q[i].replace(/\{([^|}]*)\/([^}]*)\}/g,'$1'):'';if(cap.dataset.t!==tx){cap.dataset.t=tx;cap.textContent=tx;cap.classList.toggle('in',!!tx);}
  const z=$('.fmz'),q=s.sc||'';if(q!==sc0){sc0=q;z.hidden=!q;if(q){z.querySelector('span').textContent=q;z.classList.remove('go');void z.offsetWidth;z.classList.add('go');}}
  const h=$('.fmt'),tl=s.title&&tt-at[k]<6.2&&tt-at[k]>.3;h.classList.toggle('in',!!tl);if(tl&&h.dataset.k!==String(k)){h.dataset.k=k;h.querySelector('b').textContent=s.title;h.querySelector('span').textContent=s.sub||'';}};
 const draw=hard=>{if(dead)return;let k=0;while(k<N-1&&t>=at[k+1])k++;const s=S[k];
  if(k!==k0){if(!hard&&!o.shot&&k0>=0&&k===k0+1&&S[k0].w!==s.w&&!calm()){place(k0,at[k]-.001);render(W[S[k0].w]);ox.globalAlpha=1;ox.clearRect(0,0,ov.width,ov.height);ox.drawImage(cv,0,0,ov.width,ov.height);fade={t:0,out:s.x==='out'};ov.style.opacity=1;ov.style.transform='none';}else if(hard||k!==k0+1){fade=null;ov.style.opacity=0;}k0=k;setLabs(k);}
  const w=W[s.w],p=place(k,t),dt=Math.min(.1,Math.max(0,t-tp));tp=t;w.tick(t,{k,p,dt,s:t-at[k],id:s.id||'',shot:s,cam});render(w);labels(k,p);words(k,t);rg.value=t;rg.style.setProperty('--p',t/END*100+'%');$('.tm').textContent=mmss(t)+' / '+mmss(END);};
 loud(music.el,mv);loud(au,vo);const setV=v=>{vo=v;put('vo',v);loud(au,v);ui();},setM=v=>{const w=mv;mv=v;put('mv',v);loud(music.el,v);if(!v)music.stop();else if(!w&&on)music.go(t,sp);ui();},pan=panel($('.fmu'),[['🔊','Voice',vo,setV],['🎵','Music',mv,setM]]);
 const ui=()=>{$('.pp').textContent=on?'⏸':'▶';big.hidden=on||!!root.querySelector('.fme');$('[data-c=sp]').textContent=sp+'×';for(const[c,v]of[['cc',cc],['vol',vo||mv]])$('[data-c='+c+']').classList.toggle('off',!v);cap.hidden=!cc;root.classList.toggle('play',on);};
 const pause=()=>{on=false;au.pause();music.stop();ui();};
 const setT=v=>{t=clamp(v,0,END-.05);ac=-1;ap=performance.now();far=0;if(snd)try{au.currentTime=t;}catch(e){}root.querySelectorAll('.fme').forEach(x=>x.remove());draw(true);ui();};
 const go=()=>{if(t>=END-.2)setT(0);root.querySelectorAll('.fme').forEach(x=>x.remove());on=true;began=true;last=ap=performance.now();ac=-1;if(snd){au.playbackRate=sp;loud(au,vo);try{if(Math.abs(au.currentTime-t)>.3)au.currentTime=t;}catch(e){}const r=au.play();if(r)r.catch(()=>{});}if(mv)music.go(t,sp);ui();stage.focus&&root.focus({preventScroll:true});};
 const finish=()=>{pause();const d0=get('done',{});d0[id]=1;put('done',d0);const d=document.createElement('div');d.className='fme';const m=Ion3D.LIST.find(x=>x.id===L.m),i=LIST.indexOf(L),nx=LIST[(i+1)%LIST.length],A=o.embed?' target="_blank" rel="noopener"':'',H=o.embed?'/':'';d.innerHTML=`<div><small>The end</small><p><b>${esc(L.t)}</b></p><div><a class="btn p" href="${H}#ch-${L.ch}~${L.secs[0]}"${A}>✏️ <span>Practise this topic</span></a>${m?`<a class="btn g" href="${H}#m3d-${m.id}"${A}>🧊 <span>${esc(m.t)}</span></a>`:''}${nx!==L&&!o.embed?`<a class="btn g" href="#film-${nx.id}">🎥 <span>${esc(nx.t)}</span></a>`:''}<button type="button" class="btn g" data-c="re">↻ <span>Watch again</span></button></div></div>`;stage.append(d);ui();if(o.fin)o.fin(L);};
 const loop=now=>{if(dead)return;if(!root.isConnected){kill();return;}raf=requestAnimationFrame(loop);const rd=Math.min(1,(now-last)/1000),dt=Math.min(.12,rd);last=now;
  if(!drag&&on&&(yaw||pit)){const e=Math.exp(-dt*1.4);yaw*=e;pit*=e;if(Math.abs(yaw)+Math.abs(pit)<.002)yaw=pit=0;}
  if(fade){fade.t+=dt/2;const f=sm(fade.t);ov.style.opacity=1-f;ov.style.transform=`scale(${fade.out?1-.45*f:1+1.6*f*f})`;if(fade.t>=1)fade=null;}
  if(!on){if(drag||fade)draw();return;}
  if(dt>.045){if(++slow>40&&fx&&pr<=1.25){fx=null;slow=0;}else if(slow>40&&pr>1){pr=Math.max(1,pr*.8);R.setPixelRatio(pr);slow=0;size();}}else if(slow>0)slow--;
  /* the voice is the only clock: picture, words and music follow it. If the sound waits for the internet, everything waits. */
  if(snd){const c=au.currentTime;if(au.error||(c<t-3&&!au.seeking&&au.readyState>2&&!far++)){if(au.error)snd=false;else{try{au.currentTime=t;}catch(e){}}}else if(far>3)snd=false;else if(c!==ac){ac=c;ap=now;t=c;}else if(!au.paused&&!au.ended&&au.readyState>2&&now-ap<260)t=c+(now-ap)/1000*sp;const w=!au.ended&&(au.readyState<3||now-ap>700);if(w!==wt){wt=w;root.classList.toggle('buf',w);if(mv){if(w)music.stop();else music.go(t,sp);}}}else t+=rd*sp;
  if(mv)music.sync(t);if(t>=END-.1){t=END-.06;draw();finish();return;}draw();};
 const jump=d=>{let k=0;while(k<N-1&&t>=at[k+1])k++;const v=d<0?(t-at[k]>3?k:Math.max(0,k-1)):k+1;if(v>=N)return setT(END-.3);setT(at[v]+.01);if(on){if(snd){const r=au.play();if(r)r.catch(()=>{});}if(mv)music.go(t,sp);}};
 const SP=[.8,1,1.2,1.5],act={prev:()=>jump(-1),next:()=>jump(1),pp:()=>on?pause():go(),re:()=>{setT(0);go();},sp:()=>{sp=SP[(SP.indexOf(sp)+1)%4];put('sp',sp);au.playbackRate=sp;music.el.playbackRate=sp;ui();},cc:()=>{cc=cc?0:1;put('cc',cc);ui();},vol:()=>pan.toggle(),mu:()=>{setM(mv?0:55);},so:()=>{setV(vo?0:100);},fs:()=>{const f=document.fullscreenElement;if(f)document.exitFullscreen();else if(root.classList.contains('fs'))root.classList.remove('fs');else if(root.requestFullscreen)root.requestFullscreen().catch(()=>root.classList.add('fs'));else root.classList.add('fs');}};
 let moved=0;stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,a,.fme'))return;drag=[e.clientX,e.clientY,yaw,pit];moved=0;});
 stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved<6)return;yaw=clamp(drag[2]-dx*.005,-2.6,2.6);pit=clamp(drag[3]+dy*.004,-.9,.9);});
 const up=e=>{if(!drag)return;drag=null;if(e.type==='pointerup'&&moved<6&&!e.target.closest('button,a,.fme'))act.pp();};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);stage.addEventListener('pointerleave',up);
 root.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){act[b.dataset.c]();return;}if(e.target.closest('.fmb'))go();});
 rg.oninput=()=>setT(+rg.value);root.addEventListener('keydown',e=>{if(e.target===rg)return;const k={' ':'pp',k:'pp',ArrowRight:'next',ArrowLeft:'prev',f:'fs',m:'so',c:'cc'}[e.key];if(!k||(e.key===' '&&e.target.tagName==='BUTTON'))return;e.preventDefault();act[k]();});
 size();/* draw each place once, so that nothing waits later */for(const n of names){render(W[n]);if(!o.shot)await new Promise(r=>setTimeout(r,0));}if(dead)return;
 t=o.shot?0:Math.min(2.6,END);draw(true);t=0;wait.remove();ro=new ResizeObserver(size);ro.observe(stage);ui();last=performance.now();if(!o.shot)raf=requestAnimationFrame(loop);
 return{setT,go,pause,at,END,N,S,W,step:(v,dt)=>{t=v;draw(false);},get t(){return t;},root};};

/* ---------- pages ---------- */
const CHN={b:'Biology',c:'Chemistry',p:'Physics'};
const card=(l,d)=>`<a class="fmcd" href="#film-${l.id}"><i style="background-image:url(${BASE}img/film/${l.id}.webp)"></i><span class="fmp">${d[l.id]?'✓':'▶'}</span><b>${esc(l.t)}</b><small>${esc(l.d)}</small><em>${TM()[l.id]?mmss(TM()[l.id].d):''}</em></a>`;
const hub=app=>{stop();const d=get('done',{});app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#learn" class="back">← Curriculum</a><h1>🎥 Films</h1><p>Slow journeys inside things that you cannot see. Pause at any time and drag to look around.</p></div></div></section><section class="band"><div class="wrap">${['b','c','p'].map(k=>{const l=LIST.filter(x=>x.ch[0]===k);return l.length?`<h2>${CHN[k]}</h2><div class="fmgr">${l.map(x=>card(x,d)).join('')}</div>`:'';}).join('')}</div></section>`;};
/* the film of a chapter, at the top of the chapter page */
const banner=ch=>LIST.filter(l=>l.ch===ch).map(l=>`<section class="band fmbn"><div class="wrap"><a class="fmch" href="#film-${l.id}"><i style="background-image:url(${BASE}img/film/${l.id}.webp)"><span class="fmp">▶</span></i><div><small>🎥 <span>The film of this chapter</span></small><b>${esc(l.t)}</b><p>${esc(l.d)}</p><em>${TM()[l.id]?mmss(TM()[l.id].d):''}</em></div></a></div></section>`).join('');
const view=(app,id,o={})=>{const L=LIST.find(x=>x.id===id);if(!L)return hub(app);app.innerHTML=`<section class="hero sm m3h"><div class="hw2"><div><a href="#films" class="back">← Films</a><h1>${esc(L.t)}</h1><p>${esc(L.d)}</p></div></div></section><section class="band fmbd"><div class="wrap"><div id="fmz"></div><p class="note">Pause and drag the picture to look around.</p></div></section>`;return mount(app.querySelector('#fmz'),id,o);};
return{loud,panel,LIST,F,add:(id,d)=>{F[id]=d;},mount,banner,hub,view,stop,card:l=>card(l,get('done',{})),of:(c,s)=>LIST.filter(x=>x.ch===c&&(!s||x.secs.includes(s)))};
})();
