# verify.py film...: measures again with film_p.js on; groups that are cut go to /tmp/pskip.json
import json,subprocess,sys,os,shutil
t=open('film_p.js').read();P=json.loads(t[t.index('IonFilm.P=')+10:].rstrip().rstrip(';'))
sk=json.load(open('/tmp/pskip.json')) if os.path.exists('/tmp/pskip.json') else {}
for i in sys.argv[1:]:
    if i not in P: continue
    shutil.copy(f'/tmp/fit_{i}.json','/tmp/_keep.json')
    subprocess.run(['timeout','280','python3','/tmp/tt/fit.py',i,'1050x630'],capture_output=True)
    R=json.load(open(f'/tmp/fit_{i}.json'));shutil.move('/tmp/_keep.json',f'/tmp/fit_{i}.json');b=[]
    for x in R:
        g=P[i].get(str(x['k']))
        if g and str(x['j']+1) in g[1] and (x['off'] or x['cut'] or x['z']<.9): b.append(f"{x['k']}.{x['j']}")
    sk.setdefault(i,[]);sk[i]=sorted(set(map(str,sk[i]))|set(b));print(i,b)
json.dump(sk,open('/tmp/pskip.json','w'))
