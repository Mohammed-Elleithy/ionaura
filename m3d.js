/* Ionaura 3D lab: real 3D models that students turn, open, label and are tested on (#m3d, #m3d-<id>).
   This file is the viewer. The models are in m3d_b.js, m3d_c.js and m3d_p.js. They and the 3D engine (vendor/three.js, MIT) load only when a model is opened.
   All models are original and drawn by code. */
window.Ion3D=(()=>{
const V=(()=>{const s=document.currentScript&&document.currentScript.src||'';const m=s.match(/\?v=\d+/);return m?m[0]:'';})();
const BASE=(()=>{const s=document.currentScript&&document.currentScript.src||'';return s.replace(/m3d\.js.*$/,'');})();
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('ion-3d-'+k))??d;}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem('ion-3d-'+k,JSON.stringify(v));}catch(e){}};
/* id, chapter, sections, title, one line, file */
const LIST=[
['cell-animal','b1',['cells'],'Animal cell','Open the cell and find every part','b'],
['cell-plant','b1',['cells'],'Plant cell','See the wall, the vacuole and the chloroplasts','b'],
['bacterium','b1',['cells'],'Bacterium','A cell with no nucleus','b'],
['membrane','b2',[],'Osmosis through a membrane','Watch water molecules move','b'],
['starch','b3',[],'Starch, protein and fat','Big molecules made from small ones','b'],
['enzyme','b4',[],'Enzyme and substrate','Watch the active site at work, then denature it','b'],
['leaf','b5',[],'Inside a leaf','Every layer, and the path of carbon dioxide','b'],
['gut','b6',[],'Digestive system','Follow the food from mouth to anus','b'],
['heart','b7',[],'The heart','A beating heart: open it and follow the blood','b'],
['vessel','b7',[],'Inside a blood vessel','Red cells, white cells and platelets on the move','b'],
['virus','b8',[],'Virus and antibodies','Why the shape of an antibody matters','b'],
['lungs','b9',[],'Lungs and alveoli','Breathe in, then zoom in to one alveolus','b'],
['neurone','b10',[],'Neurones and the reflex arc','Send an impulse along the nerve','b'],
['flower','b11',[],'Insect-pollinated flower','Take the flower apart','b'],
['dna','b12',[],'DNA, genes and chromosomes','Unwind a chromosome','b'],
['states','c1',[],'Solid, liquid and gas','Change the temperature and watch the particles','c'],
['atom','c2',[],'Build an atom','The first 20 elements in 3D','c'],
['nacl','c2',[],'Sodium chloride lattice','A giant ionic structure','c'],
['diamond','c2',[],'Diamond and graphite','The same atoms, two very different solids','c'],
['molecules','c2',[],'Molecules','Water, methane, ammonia, carbon dioxide and more','c'],
['metal','c9',[],'Metals and alloys','Push the layers: why alloys are harder','c'],
['electrolysis','c4',[],'Electrolysis cell','Follow the ions to the electrodes','c'],
['organic','c11',[],'Organic molecules','Methane to ethanol, and a polymer that grows','c'],
['waves','p4',[],'Transverse and longitudinal waves','See what really moves','p'],
['magnet','p5',[],'Magnetic field in 3D','Field lines all around a bar magnet','p'],
['solenoid','p7',[],'Field of a wire and a solenoid','Turn the current on and reverse it','p'],
['motor','p7',[],'The d.c. motor','Watch the split ring do its job','p'],
['generator','p7',[],'The a.c. generator','Turn the coil and see the voltage','p'],
['nucleus','p8',[],'Alpha, beta and gamma','What leaves the nucleus, and what stops it','p'],
['solar','p9',[],'The Solar System','Eight planets in orbit','p'],
['star','p9',[],'The life of a star','From a cloud to a black hole','p']
].map(a=>({id:a[0],ch:a[1],secs:a[2],t:a[3],d:a[4],f:a[5]}));
const M={};let T=null,loading=null;
const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=BASE+u+V;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load'));};document.head.append(s);});
const have={};
const load=async f=>{if(!window.T3)await(loading=loading||js('vendor/three.js').catch(e=>{loading=null;throw e;}));T=window.T3;if(!have[f])have[f]=js('m3d_'+f+'.js').catch(e=>{delete have[f];throw e;});await have[f];};
const webgl=()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}};

/* ---------- drawing kit for the models ---------- */
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* smooth 3D noise, to give living things a natural surface */
const noise=(()=>{const P=[];const r=seeded(7);for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[P[i],P[j]]=[P[j],P[i]];}for(let i=0;i<256;i++)P[256+i]=P[i];
 const f=t=>t*t*t*(t*(t*6-15)+10),l=(t,a,b)=>a+t*(b-a),g=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return((h&1)?-u:u)+((h&2)?-v:v);};
 return(x,y,z)=>{const X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);const u=f(x),v=f(y),w=f(z),A=P[X]+Y,AA=P[A]+Z,AB=P[A+1]+Z,B=P[X+1]+Y,BA=P[B]+Z,BB=P[B+1]+Z;
  return l(w,l(v,l(u,g(P[AA],x,y,z),g(P[BA],x-1,y,z)),l(u,g(P[AB],x,y-1,z),g(P[BB],x-1,y-1,z))),l(v,l(u,g(P[AA+1],x,y,z-1),g(P[BA+1],x-1,y,z-1)),l(u,g(P[AB+1],x,y-1,z-1),g(P[BB+1],x-1,y-1,z-1))));};})();
const kit=root=>{const K={T,root,rnd:seeded(11),noise,parts:[],cur:root};
 K.v=(x,y,z)=>new T.Vector3(x,y,z);
 K.mat=(c,o={})=>{const m=new T.MeshPhysicalMaterial({color:c,roughness:o.r??.45,metalness:o.m??0,clearcoat:o.c??.25,clearcoatRoughness:.35,transparent:(o.o??1)<1,opacity:o.o??1,side:o.s?T.DoubleSide:T.FrontSide,depthWrite:o.d??((o.o??1)>=.6),emissive:o.e??0x000000,emissiveIntensity:o.ei??1,sheen:o.sh??0});if(o.flat)m.flatShading=true;m.envMapIntensity=o.env??.75;return m;};
 K.group=(part,pos)=>{const g=new T.Group();if(part)g.userData.part=part;if(pos)g.position.set(...pos);K.cur.add(g);return g;};
 K.in=(g,f)=>{const o=K.cur;K.cur=g;try{f();}finally{K.cur=o;}return g;};
 K.put=(part,geo,mat,pos,rot,sc)=>{const m=new T.Mesh(geo,mat);if(part)m.userData.part=part;if(pos)m.position.set(...pos);if(rot)m.rotation.set(...rot);if(sc)typeof sc==='number'?m.scale.setScalar(sc):m.scale.set(...sc);m.castShadow=!(mat.transparent);m.receiveShadow=true;K.cur.add(m);return m;};
 K.say=K.relist=()=>{};
 K.sph=(part,r,mat,pos,sc,n=36)=>K.put(part,new T.SphereGeometry(r,n,Math.round(n*.7)),mat,pos,null,sc);
 K.blob=(part,r,mat,pos,a=.08,f=1.4,sc,n=6,seed=0)=>{const g=new T.IcosahedronGeometry(1,n),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const k=1+a*2*noise(v.x*f+seed*3.1+9,v.y*f+5,v.z*f+seed);p.setXYZ(i,v.x*k*r,v.y*k*r,v.z*k*r);}g.deleteAttribute('uv');g.deleteAttribute('normal');const q=weld(g);q.computeVertexNormals();return K.put(part,q,mat,pos,null,sc);};
 K.cyl=(part,a,b,r1,r2,mat,n=20,open)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),m=K.put(part,new T.CylinderGeometry(r2,r1,d.length(),n,1,!!open),mat);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;};
 K.curve=(pts,closed)=>new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),!!closed,'catmullrom',.5);
 K.tube=(part,pts,r,mat,closed,n,rs=14)=>{const c=pts.getPoint?pts:K.curve(pts,closed);return K.put(part,new T.TubeGeometry(c,n||Math.max(24,(pts.length||6)*10),r,rs,!!closed),mat);};
 /* tube with a radius that changes along the way: rad(t) */
 K.vtube=(part,pts,rad,mat,n=80,rs=20,closed)=>{const c=pts.getPoint?pts:K.curve(pts,closed),g=new T.TubeGeometry(c,n,1,rs,!!closed),p=g.attributes.position,v=new T.Vector3(),o=new T.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,o);const k=rad(i/n);for(let j=0;j<=rs;j++){const q=i*(rs+1)+j;v.fromBufferAttribute(p,q).sub(o).multiplyScalar(k).add(o);p.setXYZ(q,v.x,v.y,v.z);}}g.computeVertexNormals();return K.put(part,g,mat);};
 K.lathe=(part,pts,mat,pos,rot,n=48,a0,a1)=>K.put(part,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,a0||0,a1||Math.PI*2),mat,pos,rot);
 K.box=(part,w,h,d,mat,pos,rot,r)=>K.put(part,r===0?new T.BoxGeometry(w,h,d):new T.RoundedBoxGeometry(w,h,d,3,r??Math.min(w,h,d)*.18),mat,pos,rot);
 K.cap=(part,r,l,mat,pos,rot,sc)=>K.put(part,new T.CapsuleGeometry(r,l,8,20),mat,pos,rot,sc);
 K.shape=(part,sh,dep,mat,pos,rot,bev=.02)=>K.put(part,new T.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:28}),mat,pos,rot);
 K.inst=(part,geo,mat,n)=>{const m=new T.InstancedMesh(geo,mat,n);if(part)m.userData.part=part;m.frustumCulled=false;K.cur.add(m);const M4=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),p=new T.Vector3(),e=new T.Euler();m.set=(i,x,y,z,k=1,rx=0,ry=0,rz=0)=>{p.set(x,y,z);e.set(rx,ry,rz);q.setFromEuler(e);typeof k==='number'?s.setScalar(k):s.set(...k);M4.compose(p,q,s);m.setMatrixAt(i,M4);};m.done=()=>{m.instanceMatrix.needsUpdate=true;m.boundingSphere=null;};return m;};
 /* a solid made by turning an outline, with a slice missing so that you can see inside. The slice faces the front. */
 K.slice=(part,out,mat,gap=1.9,mat2,n=72)=>{const g=K.group(part),P=out.map(p=>new T.Vector2(Math.max(p[0],0),p[1]));K.in(g,()=>{const c=[...P,P[0]];K.put(null,new T.LatheGeometry(c,n,gap/2,Math.PI*2-gap),mat);const sh=new T.Shape(P);for(const a of[gap/2,-gap/2]){const m2=(mat2||mat).clone();m2.side=T.DoubleSide;K.put(null,new T.ShapeGeometry(sh,24),m2,null,[0,a-Math.PI/2,0]);}});return g;};
 /* organic solid from a distance function (inside is negative): naive surface nets, no tables */
 K.sdf=(part,f,b,res,mat,col)=>{const[x0,y0,z0,x1,y1,z1]=b,s=Math.max(x1-x0,y1-y0,z1-z0)/res,nx=Math.ceil((x1-x0)/s)+2,ny=Math.ceil((y1-y0)/s)+2,nz=Math.ceil((z1-z0)/s)+2,D=new Float32Array(nx*ny*nz),I=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];let q=0;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[q++]=f(x0+(i-.5)*s,y0+(j-.5)*s,z0+(k-.5)*s);const at=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,X=0,Y=0,Z=0,m=0;const c=at(i,j,k),v=[D[c],D[c+1],D[c+nx],D[c+nx+1],D[c+nx*ny],D[c+nx*ny+1],D[c+nx*ny+nx],D[c+nx*ny+nx+1]];for(let e=0;e<8;e++)if(v[e]<0)m++;if(!m||m===8)continue;
   for(const[a,bb,ax]of EDG){if((v[a]<0)===(v[bb]<0))continue;const t=v[a]/(v[a]-v[bb]);X+=(a&1)+(ax===0?t:0);Y+=((a>>1)&1)+(ax===1?t:0);Z+=((a>>2)&1)+(ax===2?t:0);n++;}
   I[c]=pos.length/3;pos.push(x0+(i-.5+X/n)*s,y0+(j-.5+Y/n)*s,z0+(k-.5+Z/n)*s);}
  const quad=(a,b1,c,d,fl)=>{if(a<0||b1<0||c<0||d<0)return;fl?idx.push(a,b1,c,a,c,d):idx.push(a,c,b1,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const c=at(i,j,k),a=D[c]<0;if(a!==(D[c+1]<0))quad(I[at(i,j-1,k-1)],I[at(i,j,k-1)],I[c],I[at(i,j-1,k)],a);if(a!==(D[c+nx]<0))quad(I[at(i-1,j,k-1)],I[at(i-1,j,k)],I[c],I[at(i,j,k-1)],a);if(a!==(D[c+nx*ny]<0))quad(I[at(i-1,j-1,k)],I[at(i,j-1,k)],I[c],I[at(i-1,j,k)],a);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
  /* exact normals from the function itself */
  const N=new Float32Array(pos.length),e=s*.35;for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],z=pos[i+2];let a=f(x+e,y,z)-f(x-e,y,z),b1=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,b1,c)||1;N[i]=a/l;N[i+1]=b1/l;N[i+2]=c/l;}g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  if(col){const C=new Float32Array(pos.length),cc=new T.Color();for(let i=0;i<pos.length;i+=3){cc.set(col(pos[i],pos[i+1],pos[i+2],N[i],N[i+1],N[i+2]));C[i]=cc.r;C[i+1]=cc.g;C[i+2]=cc.b;}g.setAttribute('color',new T.Float32BufferAttribute(C,3));mat.vertexColors=true;}
  return K.put(part,g,mat);};
 const D=K.D={sph:(x,y,z,a,b,c,r)=>Math.hypot(x-a,y-b,z-c)-r,
  ell:(x,y,z,a,b,c,A,B,C)=>{const X=(x-a)/A,Y=(y-b)/B,Z=(z-c)/C,k=Math.hypot(X,Y,Z),k1=Math.hypot(X/A,Y/B,Z/C);return k1?k*(k-1)/k1:-Math.min(A,B,C);},
  cap:(x,y,z,p,q,r1,r2=r1)=>{const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],px=x-p[0],py=y-p[1],pz=z-p[2],t=Math.max(0,Math.min(1,(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz)));return Math.hypot(px-dx*t,py-dy*t,pz-dz*t)-(r1+(r2-r1)*t);},
  path:(x,y,z,P,r)=>{let m=1e9;for(let i=0;i<P.length-1;i++)m=Math.min(m,D.cap(x,y,z,P[i],P[i+1],P[i][3]??r,P[i+1][3]??r));return m;},
  box:(x,y,z,a,b,c,A,B,C,r=0)=>{const X=Math.abs(x-a)-A+r,Y=Math.abs(y-b)-B+r,Z=Math.abs(z-c)-C+r;return Math.hypot(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r;},
  u:(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4;},sub:(a,b,k)=>-D.u(-a,b,k||1e-4)};
 K.arrow=(part,a,b,r,mat)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),h=Math.min(r*4.5,L*.45);d.normalize();const g=K.group(part);const C=A.clone().addScaledVector(d,L-h);K.in(g,()=>{K.cyl(part,a,C.toArray(),r,r,mat,14);const c=K.put(part,new T.ConeGeometry(r*2.4,h,20),mat);c.position.copy(C).addScaledVector(d,h/2);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);});return g;};
 K.text=(s,o={})=>{const c=document.createElement('canvas'),x=c.getContext('2d'),fs=64;x.font=`800 ${fs}px Inter,Arial,sans-serif`;const w=Math.ceil(x.measureText(s).width)+(o.bg?44:12);c.width=w;c.height=fs*1.4;x.font=`800 ${fs}px Inter,Arial,sans-serif`;if(o.bg){x.fillStyle=o.bg;x.beginPath();x.roundRect(0,0,w,c.height,26);x.fill();}x.fillStyle=o.c||'#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(s,w/2,c.height/2+3);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:!o.top,depthWrite:false}));const h=o.h||.3;m.scale.set(h*w/c.height,h,1);if(o.p)m.position.set(...o.p);m.userData.noPick=1;m.userData.tx=s;K.cur.add(m);return m;};
 /* name a part: key, name, what it does, where the label points */
 K.part=(k,n,d,at,nq)=>{K.parts.push({k,n,d,nq,at:at&&(at.isObject3D?at:new T.Vector3(...at))});};
 return K;};
const EDG=[[0,1,0],[2,3,0],[4,5,0],[6,7,0],[0,2,1],[1,3,1],[4,6,1],[5,7,1],[0,4,2],[1,5,2],[2,6,2],[3,7,2]];
const weld=g=>{const p=g.attributes.position,map=new Map(),idx=[],out=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();let j=map.get(k);if(j===undefined){j=out.length/3;map.set(k,j);out.push(p.getX(i),p.getY(i),p.getZ(i));}idx.push(j);}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(out,3));q.setIndex(idx);return q;};

/* ---------- the viewer ---------- */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('calm')||document.body.classList.contains('calm');
let alive=null;
const stop=()=>{if(alive){alive.kill();alive=null;}};
const mount=async(el,id,o={})=>{stop();const L=LIST.find(x=>x.id===id);if(!L)return;
 el.innerHTML=`<div class="v3 ${o.big?'big':''} ${o.bare?'bare':''}"><div class="v3s" role="img" aria-label="3D model: ${esc(L.t)}. The list of parts is next to it."><p class="v3w"><span>Building the 3D model…</span></p><canvas></canvas><svg class="v3l" aria-hidden="true"></svg><div class="v3n" aria-hidden="true"></div><div class="v3b"><button type="button" data-z="1" aria-label="Zoom in">＋</button><button type="button" data-z="-1" aria-label="Zoom out">−</button><button type="button" data-z="0" aria-label="Start view" title="Start view">⟲</button><button type="button" data-f aria-label="Full screen" title="Full screen">⛶</button></div></div>
 <div class="v3p"><div class="v3c"></div><div class="v3m" role="group" aria-label="What to do"><button type="button" class="on" data-m="look">👁️ <span>Explore</span></button><button type="button" data-m="find">🎯 <span>Find it</span></button><button type="button" data-m="name">✏️ <span>Name it</span></button></div><div class="v3i" aria-live="polite"></div><div class="v3k"></div></div></div>`;
 const $=s=>el.querySelector(s),stage=$('.v3s'),cv=$('canvas'),names=$('.v3n'),svg=$('.v3l');
 const fail=t=>{stage.querySelector('.v3w').innerHTML=t;stage.classList.add('bad');};
 if(!webgl()){fail('<b>This device cannot show 3D.</b> <span>Try a newer browser.</span>');stage.style.backgroundImage=`url(${BASE}img/3d/${id}.webp)`;}
 try{await load(L.f);}catch(e){fail('<b>The 3D model did not load.</b> <span>Check the internet and try again.</span>');return;}
 if(!el.isConnected)return;const def=M[id];if(!def){fail('This model is not ready yet.');return;}
 let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:!!o.shot});}catch(e){fail('<b>This device cannot show 3D.</b>');return;}
 const dark=def.dark;stage.classList.toggle('dk',!!dark);
 R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.75:2));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=def.exp||1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(def.fov||32,1,.05,200),pm=new T.PMREMGenerator(R),env=pm.fromScene(new T.RoomEnvironment(),.04).texture;S.environment=env;S.environmentIntensity=dark?.35:.65;
 S.add(new T.HemisphereLight(0xffffff,dark?0x223344:0xb9c7d6,dark?.5:.9));const key=new T.DirectionalLight(0xffffff,dark?1.8:2.3);key.position.set(4,7,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.03;const sc=key.shadow.camera;sc.left=sc.bottom=-5;sc.right=sc.top=5;sc.far=24;S.add(key);const rim=new T.DirectionalLight(dark?0x88bbff:0xdfeeff,.9);rim.position.set(-5,3,-6);S.add(rim);
 const root=new T.Group();S.add(root);const K=kit(root);const st={t:0,dt:0,play:true,v:{}};(def.ui||[]).forEach(c=>{if(c.k)st.v[c.k]=c.v;});
 K.st=st;K.scene=S;K.cam=cam;K.stage=stage;const api=def.build(K,st)||{};const parts=()=>K.parts.filter(p=>!p.off);
 if(def.floor!==false&&!dark){const f=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.16}));f.rotation.x=-Math.PI/2;f.position.y=def.floor??-2.1;f.receiveShadow=true;f.userData.noPick=1;S.add(f);}
 const ctl=new T.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.enablePan=false;ctl.rotateSpeed=.85;const C0=def.cam||[0,.6,8.5],G0=def.at||[0,0,0];
 const home=()=>{const w=stage.clientWidth,h=stage.clientHeight,k=Math.max(1,(def.asp||1.25)/(w/h));cam.position.set(...C0).sub(new T.Vector3(...G0)).multiplyScalar(k).add(new T.Vector3(...G0));ctl.target.set(...G0);ctl.minDistance=(def.min||2.4);ctl.maxDistance=cam.position.distanceTo(ctl.target)*1.9;ctl.update();};
 cv.style.touchAction='pan-y';
 let mode='look',sel=null,quiz=null,labels=o.bare?1:get('labels',1),auto=!calm()&&def.spin!==0,dead=false,hot=true,raf=0,last=0,seen=true;
 ctl.autoRotate=auto;ctl.autoRotateSpeed=def.spin||.7;
 const touch=()=>{hot=true;};ctl.addEventListener('change',touch);ctl.addEventListener('start',()=>{ctl.autoRotate=false;});
 const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();hot=true;};
 size();home();const ro=new ResizeObserver(()=>{const a=cam.aspect;size();if(Math.abs(a-cam.aspect)>.15)home();});ro.observe(stage);
 const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;});io.observe(stage);
 /* highlight a part, fade the others */
 const each=f=>root.traverse(m=>{if(m.isMesh||m.isPoints||m.isLine){let q=m,p=null;while(q&&!p){p=q.userData.part;q=q.parent;}f(m,p);}});
 const paint=()=>{each((m,p)=>{const a=m.material;if(!m.userData.m0){m.userData.m0=a;}
   const on=sel&&p===sel,off=sel&&p!==sel;if(!sel||m.userData.keep){m.material=m.userData.m0;return;}
   const kind=on?'on':'off';m.userData.mm=m.userData.mm||{};let c=m.userData.mm[kind];if(!c){c=m.userData.m0.clone();if(on){if(c.emissive){c.emissive=new T.Color(c.color).lerp(new T.Color(0xffd23f),.55);c.emissiveIntensity=.42;}if(m.userData.hit)c.opacity=.5;else if(c.opacity<.5)c.opacity=Math.min(.75,c.opacity*2.2);}else{c.transparent=true;c.opacity=c.opacity*(m.userData.m0.opacity<.6?.45:o.bare?.42:.2);c.depthWrite=false;}m.userData.mm[kind]=c;}m.material=c;});hot=true;};
 const ray=new T.Raycaster(),mp=new T.Vector2();
 const pickAt=e=>{const b=cv.getBoundingClientRect();mp.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mp,cam);const H=ray.intersectObjects(root.children,true).filter(h=>{for(let q=h.object;q;q=q.parent)if(!q.visible||q.userData.noPick)return false;return true;});
  const nm=h=>{for(let q=h.object;q;q=q.parent)if(q.userData.part)return q.userData.part;return null;};
  if(H[0]&&H[0].object.userData.hit)return nm(H[0]);
  /* glass-like outer parts let the click through to what is behind them */
  const L2=H.map(h=>[nm(h),(h.object.userData.m0||h.object.material).opacity??1]).filter(x=>x[0]&&parts().some(p=>p.k===x[0]));const solid=L2.find(x=>x[1]>=.6);return(solid||L2[0]||[null])[0];};
 let dn=null;cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];});cv.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>7)return;let k=pickAt(e);/* very small parts: a tap close to the part is good enough */if(quiz&&mode==='find'){const w=P(quiz.q[quiz.i]),b=cv.getBoundingClientRect(),v=new T.Vector3();if(w&&w.at){if(w.at.isObject3D)w.at.getWorldPosition(v);else root.localToWorld(v.copy(w.at));v.project(cam);if(Math.hypot((v.x+1)/2*b.width-(e.clientX-b.left),(1-v.y)/2*b.height-(e.clientY-b.top))<20)k=w.k;}}if(quiz)answer(k);else choose(k===sel?null:k);});
 const P=k=>K.parts.find(p=>p.k===k);
 const info=h=>{$('.v3i').innerHTML=h;};
 const choose=k=>{sel=k;ctl.autoRotate=auto&&!k;paint();list();if(k){const p=P(k);info(`<b>${esc(p.n)}</b><p>${p.d}</p>`);if(api.pick)api.pick(k);}else info(`<b>${esc(L.t)}</b><p>${def.intro}</p><p class="v3h"><span>Drag to turn. Pinch or use the wheel to zoom. Tap a part to see what it does.</span></p>`);};
 const list=()=>{const A=parts();$('.v3k').innerHTML=mode==='look'?`<div class="v3t"><b>Parts</b><label><input type="checkbox" id="v3lb" ${labels?'checked':''}> <span>Show labels</span></label></div><div class="v3q">${A.map((p,i)=>`<button type="button" data-p="${p.k}" class="${p.k===sel?'on':''}" aria-pressed="${p.k===sel}"><i>${i+1}</i> ${esc(p.n)}</button>`).join('')}</div>`:'';if($('#v3lb'))$('#v3lb').onchange=e=>{labels=e.target.checked?1:0;put('labels',labels);hot=true;};};
 $('.v3k').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)choose(b.dataset.p===sel?null:b.dataset.p);const a=e.target.closest('[data-a]');if(a&&quiz)answer(a.dataset.a);const n=e.target.closest('[data-n]');if(n)n.dataset.n==='again'?setMode(mode):n.dataset.n==='look'?setMode('look'):next();});
 /* quizzes */
 /* only parts that you can really see and touch are asked */
 const askable=()=>{const has=new Set();root.traverse(m=>{if(!(m.isMesh||m.isPoints)||m.userData.noPick||(m.isInstancedMesh&&!m.count))return;let k=null;for(let q=m;q;q=q.parent){if(!q.visible)return;if(!k&&q.userData.part)k=q.userData.part;}if(k)has.add(k);});return parts().filter(p=>has.has(p.k)&&!p.nq);};
 const setMode=m=>{mode=m;el.querySelectorAll('[data-m]').forEach(b=>{b.classList.toggle('on',b.dataset.m===m);b.setAttribute('aria-pressed',b.dataset.m===m);});sel=null;quiz=null;if(m==='look'){ctl.autoRotate=auto;choose(null);return;}
  if(api.quiz)api.quiz();const A=askable();quiz={q:A.map(p=>p.k).map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,8),i:0,ok:0,miss:[],tries:0,lock:false};ctl.autoRotate=false;ask();};
 const ask=()=>{const q=quiz,k=q.q[q.i],p=P(k);q.tries=0;q.lock=false;const bar=`<div class="v3g"><span>${q.i+1} / ${q.q.length}</span><i><u style="width:${q.i/q.q.length*100}%"></u></i><span>✓ ${q.ok}</span></div>`;
  if(mode==='find'){sel=null;paint();info(bar+`<b>Tap the part: <em>${esc(p.n)}</em></b><p class="v3h"><span>Turn the model if you cannot see it.</span></p>`);$('.v3k').innerHTML='';}
  else{sel=k;paint();const O=[k,...askable().map(x=>x.k).filter(x=>x!==k).map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1])].map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);info(bar+`<b>What is the name of the yellow part?</b>`);$('.v3k').innerHTML=`<div class="v3q">${O.map(x=>`<button type="button" data-a="${x}">${esc(P(x).n)}</button>`).join('')}</div>`;}};
 const answer=k=>{const q=quiz;if(!q||q.lock||!k)return;const want=q.q[q.i],p=P(want);if(k===want){if(!q.tries)q.ok++;else q.miss.push(want);q.lock=true;sel=want;paint();done(`<b class="v3ok">✓ ${q.tries?'Yes, this is the':'Correct:'} ${esc(p.n)}</b><p>${p.d}</p>`);}
  else{q.tries++;if(mode==='name'||q.tries>1){q.lock=true;q.miss.push(want);sel=want;paint();done(`<b class="v3no">✗ ${mode==='name'?'Not this one.':`That was the ${esc(P(k).n)}.`}</b><p><b>The correct answer is: ${esc(p.n)}.</b> ${p.d}</p>`);}else{const t=document.createElement('p');t.className='v3no';t.innerHTML=`✗ <span>That is the</span> <b>${esc(P(k).n)}</b>. <span>Try once more.</span>`;const old=$('.v3i .v3no');if(old)old.remove();$('.v3i').append(t);}}};
 const done=h=>{const q=quiz;info(h);$('.v3k').innerHTML=`<button type="button" class="btn p" data-n="next">${q.i+1<q.q.length?'Next →':'See my result →'}</button>`;$('.v3k button').focus({preventScroll:true});};
 const next=()=>{const q=quiz;q.i++;if(q.i<q.q.length)return ask();const n=q.q.length,pc=Math.round(q.ok/n*100),b=get('best',{});const k=id+':'+mode;if(pc>(b[k]||0)){b[k]=pc;put('best',b);}const miss=[...new Set(q.miss)];quiz=null;sel=null;paint();
  info(`<b>${pc===100?'🏆':pc>=70?'🌟':'💪'} ${q.ok} / ${n}</b><p>${pc===100?'<span>Perfect. You know every part.</span>':'<span>Look at these again, then try once more:</span>'}</p>${miss.length?`<ul>${miss.map(x=>`<li><b>${esc(P(x).n)}</b>: ${P(x).d}</li>`).join('')}</ul>`:''}`);$('.v3k').innerHTML=`<button type="button" class="btn p" data-n="again">Try again</button> <button type="button" class="btn g" data-n="look">Back to the model</button>`;if(o.onQuiz)o.onQuiz(pc);};
 el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
 /* controls that belong to this model */
 const cbox=$('.v3c');cbox.innerHTML=(def.ui||[]).map((c,i)=>c.type==='range'?`<label class="v3r"><span>${esc(c.n)}</span><input type="range" data-u="${i}" min="${c.min??0}" max="${c.max??1}" step="${c.step??.01}" value="${c.v}"><output></output></label>`:c.type==='pick'?`<div class="v3o" role="group" aria-label="${esc(c.n)}">${c.o.map(([v,n])=>`<button type="button" data-u="${i}" data-v="${v}" class="${v===c.v?'on':''}">${esc(n)}</button>`).join('')}</div>`:c.type==='tick'?`<label class="v3x"><input type="checkbox" data-u="${i}" ${c.v?'checked':''}> <span>${esc(c.n)}</span></label>`:`<button type="button" class="btn g sm" data-u="${i}">${esc(c.n)}</button>`).join('');
 const uo=(c,b)=>{const x=b.parentElement.querySelector('output');if(x)x.textContent=c.f?c.f(st.v[c.k]):'';};
 cbox.querySelectorAll('[data-u]').forEach(b=>{const c=def.ui[+b.dataset.u];const go=()=>{if(c.type==='range'){st.v[c.k]=+b.value;uo(c,b);}else if(c.type==='tick')st.v[c.k]=b.checked;else if(c.type==='pick'){const v=b.dataset.v;st.v[c.k]=v;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));}if(c.type!=='range'){if(mode!=='look')setMode('look');else choose(null);}if(api.set)api.set(c.k||c.act,st.v[c.k]);hot=true;if(c.type==='pick'){if(c.note&&c.note[st.v[c.k]])info(c.note[st.v[c.k]]);}};if(c.type==='range'){b.oninput=go;uo(c,b);}else if(c.type==='tick')b.onchange=go;else b.onclick=go;});
 K.say=h=>{if(mode==='look'&&!sel)info(h);};K.relist=()=>{list();$('.v3m').hidden=askable().length<3;hot=true;};K.setUI=(k,v)=>{st.v[k]=v;const i=def.ui.findIndex(c=>c.k===k),b=cbox.querySelector(`[data-u="${i}"]`);if(b&&b.type==='range'){b.value=v;uo(def.ui[i],b);}};
 stage.querySelectorAll('.v3b button').forEach(b=>b.onclick=()=>{if('f' in b.dataset){const w=el.querySelector('.v3');if(document.fullscreenElement)document.exitFullscreen();else if(w.requestFullscreen)w.requestFullscreen().catch(()=>w.classList.toggle('fs'));else w.classList.toggle('fs');return;}const z=+b.dataset.z;if(!z){home();ctl.autoRotate=auto&&!sel&&mode==='look';}else{const d=cam.position.clone().sub(ctl.target),l=T.MathUtils.clamp(d.length()*(z>0?.8:1.25),ctl.minDistance,ctl.maxDistance);cam.position.copy(ctl.target).addScaledVector(d.normalize(),l);}hot=true;});
 cv.tabIndex=0;cv.addEventListener('keydown',e=>{const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(!d)return;e.preventDefault();ctl.autoRotate=false;const s=new T.Vector3().copy(cam.position).sub(ctl.target),r=s.length();let th=Math.atan2(s.x,s.z)+d[0],ph=Math.acos(s.y/r)+d[1];ph=Math.max(.1,Math.min(3.04,ph));cam.position.set(r*Math.sin(ph)*Math.sin(th),r*Math.cos(ph),r*Math.sin(ph)*Math.cos(th)).add(ctl.target);hot=true;});
 /* labels: names in two columns, with lines to the parts, like a textbook figure. On a phone: numbers on the parts. */
 const wp=new T.Vector3();const side={},exs={},bx=new T.Box3();let lh='',bk='';
 const draw=()=>{const A=parts(),W=stage.clientWidth,H=stage.clientHeight;if(mode==='find'||mode==='name'||!labels||(o.bare&&!sel)){if(lh){names.innerHTML=svg.innerHTML='';lh='';}return;}
  const small=W<620&&!o.bare,L1=[];A.forEach((p,i)=>{if(!p.at||(sel&&p.k!==sel))return;if(p.at.isObject3D){if(!shown(p.at))return;p.at.getWorldPosition(wp);}else{wp.copy(p.at);root.localToWorld(wp);}wp.project(cam);if(wp.z>1)return;L1.push({p,i,x:(wp.x+1)/2*W,y:(1-wp.y)/2*H});});
  const key=(small?'s':'b')+L1.map(l=>l.p.k).join();if(key!==lh){lh=key;names.innerHTML=L1.map(l=>small?`<i data-l="${l.p.k}">${l.i+1}</i>`:`<b data-l="${l.p.k}">${esc(l.p.n)}</b>`).join('');names.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>choose(b.dataset.l===sel?null:b.dataset.l));}
  const E=[...names.children];if(small){/* numbers never lie on each other: they move apart, and a short line shows the place */const Q=L1.map(l=>[Math.max(13,Math.min(W-13,l.x)),Math.max(13,Math.min(H-13,l.y))]);for(let n=0;n<14;n++)for(let i=0;i<Q.length;i++)for(let j=0;j<i;j++){let dx=Q[i][0]-Q[j][0],dy=Q[i][1]-Q[j][1],d=Math.hypot(dx,dy);if(d>=25)continue;if(d<.5){dx=1;dy=0;d=1;}const m=(25.5-d)/2;for(const[q,f]of[[Q[i],1],[Q[j],-1]]){q[0]=Math.max(13,Math.min(W-13,q[0]+f*dx/d*m));q[1]=Math.max(13,Math.min(H-13,q[1]+f*dy/d*m));}}let s='';L1.forEach((l,j)=>{const[a,b]=Q[j];E[j].style.transform=`translate(${(a-11).toFixed(1)}px,${(b-11).toFixed(1)}px)`;if(Math.hypot(a-l.x,b-l.y)>7)s+=`<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="3"/>`;});svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;return;}
  let s='';const col={l:[],r:[]};L1.forEach((l,j)=>{l.e=E[j];const o1=side[l.p.k],mid=W/2,pad=W*.05;const d=o1==='l'?(l.x>mid+pad?'r':'l'):o1==='r'?(l.x<mid-pad?'l':'r'):(l.x<mid?'l':'r');side[l.p.k]=d;col[d].push(l);});
  /* keep the two columns balanced */
  const rh=Math.max(31,(L1[0]?L1[0].e.offsetHeight:25)+6),max=Math.floor((H-66)/rh);for(const[a,b]of[['l','r'],['r','l']])while(col[a].length>max&&col[b].length<max){col[a].sort((p,q)=>Math.abs(p.x-W/2)-Math.abs(q.x-W/2));const m=col[a].shift();side[m.p.k]=b;col[b].push(m);}
  if(key!==bk){bk=key;try{bx.setFromObject(root);}catch(e){bx.makeEmpty();}}let m0=1e9,m1=-1e9;if(W>900&&!bx.isEmpty())for(let i=0;i<8;i++){wp.set(i&1?bx.max.x:bx.min.x,i&2?bx.max.y:bx.min.y,i&4?bx.max.z:bx.min.z).project(cam);if(wp.z>1){m0=0;m1=W;}const x=(wp.x+1)/2*W;m0=Math.min(m0,x);m1=Math.max(m1,x);}
  for(const d of['l','r']){const c=col[d].sort((a,b)=>a.y-b.y),n=c.length;if(!n)continue;const lo=d==='r'?H-68:H-20,gap=Math.min(rh,lo/n);const mw=Math.max(...c.map(l=>l.e.offsetWidth)),ex1=W>900?Math.max(0,Math.min(W*.2,(d==='l'?m0:W-m1)-mw-50)):0,ex=exs[d]=exs[d]===undefined?ex1:exs[d]+(ex1-exs[d])*.06;let y=c.map(l=>l.y);for(let i=1;i<n;i++)y[i]=Math.max(y[i],y[i-1]+gap);let ov=y[n-1]-lo;if(ov>0){y[n-1]-=ov;for(let i=n-2;i>=0;i--)y[i]=Math.min(y[i],y[i+1]-gap);}if(y[0]<20){const u=20-y[0];y[0]=20;for(let i=1;i<n;i++)y[i]=Math.max(y[i],y[i-1]+gap);}
   c.forEach((l,i)=>{const w=l.e.offsetWidth,x=d==='l'?10+ex:W-10-ex-w;const yy=l.p.y==null||Math.abs(l.p.y-y[i])>60?y[i]:l.p.y+(y[i]-l.p.y)*.25;l.p.y=yy;l.e.style.transform=`translate(${Math.round(x)}px,${Math.round(yy-l.e.offsetHeight/2)}px)`;const x0=d==='l'?x+w+2:x-2;s+=`<path d="M${x0.toFixed(1)} ${yy.toFixed(1)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="3.4"/>`;});}
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;};
 const shown=o1=>{for(let q=o1;q;q=q.parent)if(!q.visible)return false;return true;};
 let ema=20,fr=0,slow=0;const tick=now=>{if(dead)return;raf=requestAnimationFrame(tick);const raw=now-last,dt=Math.min(.05,raw/1000||0);last=now;/* slow device: draw fewer pixels, then no shadows */if(raw<250&&slow<3){ema+=(raw-ema)*.05;if(++fr>45&&ema>38){slow++;fr=0;ema=20;if(slow<3)R.setPixelRatio(Math.max(.7,R.getPixelRatio()*.72));else{key.castShadow=false;root.traverse(m=>{if(m.material)m.material.needsUpdate=true;});}size();}}if(!el.isConnected){kill();return;}if(!seen||document.hidden)return;ctl.update();if(api.tick){st.dt=dt;st.t+=dt;api.tick(st.t,dt);hot=true;}if(!hot&&!ctl.autoRotate)return;hot=false;R.render(S,cam);draw();};
 const kill=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();ctl.dispose();root.traverse(m=>{if(m.geometry)m.geometry.dispose();for(const x of[m.material,...Object.values(m.userData.mm||{})])if(x){if(x.map)x.map.dispose();x.dispose&&x.dispose();}});env.dispose();pm.dispose();R.dispose();try{R.forceContextLoss();}catch(e){}};
 stage.querySelector('.v3w').remove();choose(null);$('.v3m').hidden=askable().length<3;raf=requestAnimationFrame(tick);
 if(!o.bare){const seenM=new Set(get('seen',[]));seenM.add(id);put('seen',[...seenM]);}
 return alive={kill,K,S,cam,R,ctl,root,st,api,setMode,choose,render(){R.render(S,cam);draw();},frame(t,dt=1/60){if(api.tick){st.t=t;api.tick(t,dt);}R.render(S,cam);draw();},stopLoop(){dead=true;cancelAnimationFrame(raf);}};};

/* ---------- pages ---------- */
const CH={b:'Biology',c:'Chemistry',p:'Physics'};
const card=(L,b)=>{const p=Math.max(b[L.id+':find']||0,b[L.id+':name']||0);return`<a class="m3k" href="#m3d-${L.id}"><span class="m3i" style="background-image:url(${BASE}img/3d/${L.id}.webp${V})"></span><small>${esc((c=>c?c.code+' '+c.title:L.ch.toUpperCase())((window.CHAPTERS||[]).find(c=>c.id===L.ch)))}</small><b>${esc(L.t)}</b><span class="m3x">${esc(L.d)}</span>${p?`<em class="${p>=80?'g':''}">${p}%</em>`:''}</a>`;};
const hub=(app,o={})=>{stop();const b=get('best',{});app.innerHTML=`<section class="hero sm"><div class="hw2"><div><a href="#learn" class="back">← Curriculum</a><h1>🧊 3D lab</h1><p>Turn it, open it, zoom in. Then test yourself on every part.</p></div></div></section><section class="band"><div class="wrap">${['b','c','p'].map(k=>{const l=LIST.filter(x=>x.ch[0]===k);return l.length?`<h2>${CH[k]}</h2><div class="m3g">${l.map(x=>card(x,b)).join('')}</div>`:'';}).join('')}</div></section>`;};
const view=(app,id,o={})=>{const L=LIST.find(x=>x.id===id);if(!L)return hub(app,o);const sib=LIST.filter(x=>x.ch[0]===L.ch[0]),i=sib.indexOf(L),nx=sib[(i+1)%sib.length],pv=sib[(i-1+sib.length)%sib.length];
 app.innerHTML=`<section class="hero sm m3h"><div class="hw2"><div><a href="#m3d" class="back">← 3D lab</a><h1>${esc(L.t)}</h1><p>${esc(L.d)}</p></div></div></section><section class="band m3v"><div class="wrap"><div id="m3z"></div><p class="m3n"><a class="btn g sm" href="#m3d-${pv.id}">← <span>Previous model:</span> <span>${esc(pv.t)}</span></a> <a class="btn g sm" href="#ch-${L.ch}"><span>Questions on</span> <span>${L.ch.toUpperCase()}</span></a> <a class="btn g sm" href="#m3d-${nx.id}"><span>Next model:</span> <span>${esc(nx.t)}</span> →</a></p></div></section>`;return mount(app.querySelector('#m3z'),id,o);};
return{LIST,M,mount,hub,view,stop,kit,webgl,load,engine:async()=>{if(!window.T3)await(loading=loading||js("vendor/three.js").catch(e=>{loading=null;throw e;}));T=window.T3;return T;},of:ch=>LIST.filter(x=>x.ch===ch),add:(id,d)=>{M[id]=d;},get now(){return alive;}};
})();
