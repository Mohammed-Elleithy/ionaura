#!/usr/bin/env python3
"""Every film, loaded file by file as the browser does it, must have the same scenes as its sound file (films/times.js).
If the numbers differ, the player has no times for the voice and the film is silent (this happened to P7 on 24 Dec 2026).
It also opens the films one after another in one page: a film must stay the same when another film loads its own files."""
import subprocess,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS=r'''
const fs=require('fs'),vm=require('vm'),R=process.argv[1]+'/';let bad=0;
const src=fs.readFileSync(R+'film.js','utf8'),a=src.indexOf('const LIST=['),LIST=eval(src.slice(a+11,src.indexOf('].map(',a)+1));
const page=()=>{const F={},M2={};const w={console,Math,FILM_TIMES:{}};w.window=w;w.localStorage={getItem:()=>null};
 const join=id=>{const d=F[id],m=M2[id];if(!d||!m||d.full)return;d.full=1;Object.assign(d.worlds,m[0]);d.shots=d.shots.flatMap((s,i)=>[...m[1].filter(a=>a[0]===i).flatMap(a=>a.slice(1)),s]);};
 w.IonFilm={W:{},F,add:(id,d)=>{if(F[id]&&F[id].nl&&!d.nl)return;F[id]=d;join(id);},more:(id,x,s)=>{M2[id]=[x,s];join(id);}};vm.createContext(w);vm.runInContext(fs.readFileSync(R+'films/times.js','utf8'),w);
 const done={},DONE={};/* the same as make() in film.js */w.open=l=>{const M=w.IonFilm.F;for(const k in M)delete M[k];for(const k in M2)delete M2[k];for(const f of l[5].split('+')){if(f[0]==='@'||done[f])continue;if('man k r e'.split(' ').includes(f))done[f]=1;vm.runInContext(fs.readFileSync(R+'film_'+f+'.js','utf8'),w,{filename:f});}if(w.IonFilm.Z&&w.IonFilm.Z[l[0]]&&!M[l[0]].nl)w.IonFilm.Z[l[0]]();DONE[l[0]]=M[l[0]];for(const k in M)delete M[k];Object.assign(M,DONE);return M[l[0]];};return w;};
const cmp=(l,d,T,why)=>{const x=d.shots.map(s=>(s.say||'').split('|').filter(y=>y.trim()).length).join(),y=T&&T.s.map(q=>q.length).join();if(x!==y){bad++;console.log('NO SOUND',l[0],l[1],why,'scenes',d.shots.length,'sound',T&&T.at.length);}};
for(const l of LIST){const w=page();cmp(l,w.open(l),w.FILM_TIMES[l[0]],'alone');}
for(const L of[LIST,[...LIST].reverse()]){const w=page();for(const l of L)w.open(l);for(const l of L)cmp(l,w.IonFilm.F[l[0]],w.FILM_TIMES[l[0]],'after the others');}
const T=page().FILM_TIMES;for(const l of LIST)for(const f of[`film-${l[0]}-${T[l[0]].h}.mp3`,`film-${l[0]}-m-${T[l[0]].m}.mp3`])if(!fs.existsSync(R+'audio/'+f)){bad++;console.log('NO FILE',f);}
console.log(LIST.length,'films',bad?bad+' PROBLEMS':'ALL OK');process.exit(bad?1:0);'''
sys.exit(subprocess.run(['node','-e',JS,R]).returncode)
