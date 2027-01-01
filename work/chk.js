// chk.js film : number of sentences and camera points
const {execSync}=require('child_process');global.window=global;const D={},M={};const fs=require('fs'),R='/home/claude/ionaura';
const join=i=>{const d=D[i],m=M[i];if(!d||!m||d.full)return;d.full=1;Object.assign(d.worlds,m[0]);d.shots=d.shots.flatMap((s,k)=>[...m[1].filter(a=>a[0]===k).flatMap(a=>a.slice(1)),s]);};
global.IonFilm={W:{},F:D,add:(i,d)=>{if(D[i]&&D[i].nl&&!d.nl)return;D[i]=d;join(i);},more:(i,w,s)=>{M[i]=[w,s];join(i);}};
const src=fs.readFileSync(R+'/film.js','utf8'),a=src.indexOf('const LIST=['),LIST=eval(src.slice(a+11,src.indexOf('].map(',a)+1));const l=LIST.find(q=>q[0]===process.argv[2]);
for(const f of l[5].split('+'))require(R+'/film_'+f+'.js');const S=D[l[0]].shots;let c=0;S.forEach((s,k)=>{c+=s.say.length;const n=s.say.split('|').length;if(s.cj&&s.cj.length!==n+1||!s.cj&&!s.c)console.log('BAD',k,s.w,s.id||'',n,s.cj.length);if(!D[l[0]].worlds[s.w])console.log('NO WORLD',k,s.w);});console.log(l[0],S.length,'letters',c);
