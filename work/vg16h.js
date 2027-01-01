/* Ionaura film for extra scenes for the film in film_v16.js, made new (Jan 2027). Needs film_r.js, film_n.js. */
(()=>{const cl=u=>Math.min(1,Math.max(0,u)),sm=u=>{u=cl(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,PI=Math.PI,S=Math.sin,C=Math.cos,on=(s,j,z=0)=>s.j>j||s.j===j&&s.z>=z,pr=(s,j,z,d)=>s.j<j?0:s.j>j?1:sm((s.z-z)/d);
const hs=(x,y)=>{const n=S(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)*2-1;},fb=(x,y,o=5)=>{let s=0,a=.55;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+7.1;y=y*2.03+3.3;a*=.5;}return s;};
const BASE={bloom:[0,9],far:300,fov:38,rim:0xbfd8ff,rimi:.5};
const OUT={...BASE,hdri:'park',turn:4.6,blur:.05,env:.55,bgi:.62,exp:1.4,fog:[0xb9c6cc,40,190],models:['trees'],key:{p:[-10,13,8],i:3.2,c:0xfff0d8,r:14},amb:.5,sky:0xfff4e4,ground:0xa8a888};
const DAY={...BASE,hdri:'forest',blur:.04,env:1.1,bgi:.9,exp:1.5,fog:[0x9fae8c,22,120],models:['trees'],key:{p:[-10,13,9],i:3.6,c:0xffe8c4,r:13},amb:.35,sky:0xdfeeff,ground:0x4a4a2a};
const HALL={...BASE,hdri:'hall',blur:.35,env:.8,bgi:.55,exp:1.35,amb:.7,key:{p:[-6,10,9],i:2.6,c:0xfff2e0,r:10}};
const LAB={...BASE,hdri:'lab',blur:.4,env:.9,bgi:.6,exp:1.3,amb:.6,key:{p:[-5,9,8],i:2.6,c:0xfff6ea,r:8}};
const MIC={...BASE,bg:['#1c5a62','#06161c'],env:.8,exp:1.4,amb:.8,bloom:[.12,.92],key:{p:[-5,9,8],i:2.4,c:0xf4ffff,r:9}};
const line=(N,z,n,w,h=8)=>Array.from({length:n},(_,i)=>[['oak','ash','oak2','ash2'][i%4],(i+.5-n/2)*w/n+(N.rnd()-.5)*3,z-N.rnd()*9,h+N.rnd()*4,i*2.1]);
const txt=(K,s,h,p,o={})=>{const m=K.text(s,o);m.scale.multiplyScalar(h/m.scale.y);m.position.set(...p);K.cur.add(m);return m;};
const cvs=(K,w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new K.T.CanvasTexture(c);t.colorSpace=K.T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=K.T.RepeatWrapping;t.repeat.set(...rep);}return t;};
const smoke=(K,p,c,n=22,h=8,w=1.8)=>{const A=[];for(let i=0;i<n;i++){const m=K.glow(c,1,[0,-99,0],.3);m.material.blending=1;A.push(m);}return(t,k=1)=>A.forEach((m,i)=>{const u=((t*.08+i/n)%1);m.position.set(p[0]+u*w*2.4+.3*S(i*2.1+t*.4),p[1]+u*h,p[2]+.3*C(i*1.7));m.scale.setScalar(w*(.4+u*2));m.material.opacity=.45*k*(1-u)*Math.min(1,u*8);});};
const PK=K=>{if(K._pk)return;K._pk=1;for(const f of['group','put','cyl','sph','box','inst','vtube','lathe']){const o=K[f];K[f]=(p,...a)=>{if(p&&p.isObject3D){let r;K.in(p,()=>{r=o(null,...a);});return r;}return o(p,...a);};}};
const wallR=(K)=>{const T=K.T;K.box(null,40,.1,16,K.mat(0xb9a58a,{r:.45,c:.25,env:.7}),[0,-.05,-1],null,0);K.box(null,40,9,.2,K.mat(0xd9dfe0,{r:.9,c:0}),[0,4.5,-2.2],null,0);};
const fit=(K,n,s,ax)=>{const T=K.T,o=K.real(n);const g=K.group();if(!o)return g;const b=new T.Box3().setFromObject(o),z=b.getSize(new T.Vector3()),k=s/(ax==='y'?z.y:Math.max(z.x,z.y,z.z));o.scale.multiplyScalar(k);o.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material=m.material.clone();}});g.add(o);g.o=o;return g;};
