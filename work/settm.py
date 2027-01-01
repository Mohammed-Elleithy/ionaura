# settm.py DIR ID [gap] ['{"12":{"ht":3}}'] : writes the measured times into DIR/s1.py (own numbers win)
import sys,subprocess,json,re
d,i=sys.argv[1:3];gap='gap' in sys.argv;own=json.loads(sys.argv[-1]) if sys.argv[-1].startswith('{') else {}
T=json.loads(subprocess.check_output(['node','/tmp/tm.js',i]+(['gap'] if gap else [])))
for k,v in own.items():T.setdefault(k,{}).update(v)
open(d+'/tm.json','w').write(json.dumps(T))
print(i,len(T),'scenes timed')
