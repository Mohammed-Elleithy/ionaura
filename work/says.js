const {execSync}=require('child_process');const fs=require('fs');const src=fs.readFileSync('/home/claude/ionaura/film.js','utf8'),a=src.indexOf('const LIST=['),LIST=eval(src.slice(a+11,src.indexOf('].map(',a)+1));
const o={};for(const l of LIST){o[l[0]]=JSON.parse(execSync(`node -e "process.argv[2]='${l[0]}';const src=require('fs').readFileSync('/tmp/chk.js','utf8').replace(/const S=D\\[l\\[0\\]\\]\\.shots[\\s\\S]*$/,'');eval(src+';process.stdout.write(JSON.stringify(D[l[0]].shots.map(s=>s.say||\\'\\')))')" x ${l[0]}`,{maxBuffer:1e8}));}
process.stdout.write(JSON.stringify(o));
