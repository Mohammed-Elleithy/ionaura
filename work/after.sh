# after.sh film... : pictures of the patched groups at the end of each group
for f in "$@"; do python3 - $f <<'P' > /tmp/_parts
import json,re,sys
t=open('/home/claude/ionaura/film_p.js').read();P=json.loads(t[t.index('IonFilm.P=')+10:].rstrip().rstrip(';'));i=sys.argv[1]
T=open('/home/claude/ionaura/films/times.js').read();T=json.loads(T[T.index('{'):].rstrip().rstrip(';'))[i]
o=[]
for k,(s,g) in sorted(P.get(i,{}).items(),key=lambda a:int(a[0])):
    k=int(k);a=T['at'][k];e=T['at'][k+1] if k+1<len(T['at']) else T['d'];S=T['s'][k]
    js=sorted(int(j) for j in g);js=[js[0],js[-1]] if len(js)>1 else js
    for j in js:
        b=S[j] if j<len(S) else e
        o.append(f"{k}:{(b-(.5 if j<len(S) else 1.7)-a)/(e-a):.3f}")
print(','.join(o))
P
echo "$f $(cat /tmp/_parts)"; done
