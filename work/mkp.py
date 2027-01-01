# mkp.py : makes film_p.js from /tmp/fit_*.json ; /tmp/pskip.json {film:[scene or "scene.group"]} are left out
import json,glob,subprocess,os,re
skip=json.load(open('/tmp/pskip.json')) if os.path.exists('/tmp/pskip.json') else {}
says=json.loads(subprocess.check_output(['node','/tmp/says.js']))
P={};CP='water salt count ions energy rate acid table metals air carbon detective forces work heat waves wire circuits motor nucleus universe evolution'.split()
for f in sorted(glob.glob('/tmp/fit_*.json')):
    i=re.search(r'fit_(\w+)\.json',f)[1];R=json.load(open(f));sk=[str(x) for x in skip.get(i,[])]
    lim=1.2
    for x in R:
        if i not in CP or x['z']<lim or x['z']>(3.4 if x['mi'] else 2.2) or x['off'] or x['cut']: continue
        if str(x['k']) in sk or f"{x['k']}.{x['j']}" in sk or '*' in sk: continue
        P.setdefault(i,{}).setdefault(x['k'],[says[i][x['k']][:18],{}])[1][x['j']+1]=x['cj']
open('/home/claude/ionaura/film_p.js','w').write('/* closer cameras for scenes whose things were small on the screen: {film:{scene:[first letters of its text,{group+1:[camera,target]}]}} */\nIonFilm.P='+json.dumps(P,ensure_ascii=False,separators=(',',':'))+';\n'+open('/tmp/pman.js').read())
print({i:len(P[i]) for i in P})
