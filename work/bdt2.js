// chk.js film : number of sentences and camera points
const {execSync}=require('child_process');global.window=global;const D={},M={};const fs=require('fs'),R='/home/claude/ionaura';
const join=i=>{const d=D[i],m=M[i];if(!d||!m||d.full)return;d.full=1;Object.assign(d.worlds,m[0]);d.shots=d.shots.flatMap((s,k)=>[...m[1].filter(a=>a[0]===k).flatMap(a=>a.slice(1)),s]);};
global.IonFilm={W:{},F:D,add:(i,d)=>{if(D[i]&&D[i].nl&&!d.nl)return;D[i]=d;join(i);},more:(i,w,s)=>{M[i]=[w,s];join(i);}};
const src=fs.readFileSync(R+'/film.js','utf8'),a=src.indexOf('const LIST=['),LIST=eval(src.slice(a+11,src.indexOf('].map(',a)+1));const l=LIST.find(q=>q[0]===process.argv[2]);
for(const f of l[5].split('+'))if(f[0]!=='@')require(R+'/film_'+f+'.js');
global.window=global;require(R+'/films/times.js');const T=FILM_TIMES[l[0]],d=D[l[0]],F=d.fit||1,S=d.shots,o=new Set();console.log(l[0],'total',T.d);
S.forEach((s,k)=>{if((T.s[k]||[]).length!==s.say.split('|').length)return console.log('OLD SOUND',k);const L=T.s[k].map((x,i)=>+((i+1<T.s[k].length?T.s[k][i+1]:(T.at[k+1]??T.d))-x).toFixed(1)),w=[];(s.bd||[]).forEach(b=>{(b.calc||[]).forEach(c=>{if(c[1]*F>L[c[0]]-1)w.push(['calc',c[0],c[1],c[2].replace(/<[^>]*>/g,'').slice(0,30)])});b.g&&(b.g.m||[]).forEach(m=>{if(m[2]*F>L[m[0]]-1)w.push(['mark',m[0],m[2]])})});(s.wd||[]).forEach(c=>{if(c[2]*F>L[c[0]]-1.5)w.push(['word',c[0],c[2],c[3]])});if(w.length)console.log(k,s.w,s.id||'',JSON.stringify(L),'LATE',JSON.stringify(w));});
