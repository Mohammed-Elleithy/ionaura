# estimated time of every sentence/comma piece in its group (seconds from the start of the group)
import json,subprocess,sys,re
t=open('films/times.js').read();t=json.loads(t[t.index('{'):].rstrip().rstrip(';'));q=t[sys.argv[1]]
F=json.loads(subprocess.check_output(['node','tools/filmlist.js']))[sys.argv[1]]
for i in range(len(F)):
  for g,(p,s,e) in enumerate(zip(F[i]['say'].split(' | '),q['s'][i],q['e'][i])):
    L=re.split(r'(?<=[.,:?!])\s+',p);n=sum(len(x)+4 for x in L);a=0;o=[]
    for x in L:o.append('%.1f %s'%((e-s)*a/n,x[:26]));a+=len(x)+4
    print(i,g,' | '.join(o))
