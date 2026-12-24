// all films as data: node tools/filmlist.js -> {id:[{w,say,hold,lead}]} with the extra scenes of film_x*.js in their places
const fs=require('fs'),path=require('path'),R=path.dirname(__dirname),F={},M=[];
global.window=global;const D={};global.IonFilm={W:{},F:D,add:(i,d)=>{F[i]=d.shots;D[i]=d;},more:(i,w,s)=>M.push([i,s])};
for(const f of fs.readdirSync(R).filter(f=>/^film_.*js$/.test(f)).sort())require(R+'/'+f);
for(const[i,m]of M)if(!D[i].full)F[i]=F[i].flatMap((s,k)=>[...m.filter(a=>a[0]===k).flatMap(a=>a.slice(1)),s]);
console.log(JSON.stringify(Object.fromEntries(Object.entries(F).map(([i,s])=>[i,s.map(s=>process.argv[2]==='w'?s.w:({say:s.say||'',hold:s.hold,lead:s.lead}))]))));
