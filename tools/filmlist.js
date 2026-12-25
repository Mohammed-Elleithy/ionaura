// all films as data: node tools/filmlist.js -> {id:[{w,say,hold,lead}]} with the extra scenes of film_x*.js in their places
const fs=require('fs'),path=require('path'),R=path.dirname(__dirname),D={},M={};
const join=i=>{const d=D[i],m=M[i];if(!d||!m||d.full)return;d.full=1;Object.assign(d.worlds,m[0]);d.shots=d.shots.flatMap((s,k)=>[...m[1].filter(a=>a[0]===k).flatMap(a=>a.slice(1)),s]);};
global.window=global;global.IonFilm={W:{},F:D,add:(i,d)=>{D[i]=d;join(i);},more:(i,w,s)=>{M[i]=[w,s];join(i);}};
// first the old films, then the extra scenes (x), then the new versions (n), as in the browser
const rank=f=>/^film_x/.test(f)?1:/^film_n/.test(f)?2:/^film_z/.test(f)?3:/^film_[rv]/.test(f)?4:0;
for(const f of fs.readdirSync(R).filter(f=>/^film_.*js$/.test(f)).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b,'en',{numeric:true})))require(R+'/'+f);
for(const k in IonFilm.Z||{})if(!D[k]||!D[k].nl)IonFilm.Z[k]();// never change a new film
console.log(JSON.stringify(Object.fromEntries(Object.entries(D).map(([i,d])=>[i,d.shots.map(s=>process.argv[2]==='w'?s.w:process.argv[2]==='mu'?{mu:s.mu||'',t:s.title||''}:({say:s.say||'',hold:s.hold,lead:s.lead}))]))));
