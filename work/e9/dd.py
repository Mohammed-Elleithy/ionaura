import re
fs='helpers.js food0.js body0.js hp.js hl.js w0.js enz.js w1.js w3.js w4.js w2.js w5.js w6.js w7.js e4w1.js e4w2.js w9.js'.split()
import os
seen={};out=[]
for f in fs:
    if not os.path.exists(f): continue
    cur=None;blk=[]
    def flush():
        global blk
        if not blk: return
        m=re.match(r'const ([A-Za-z0-9_$]+)=',blk[0])
        if m:
            n=m.group(1)
            if n in seen: print('dup',n,f,'first in',seen[n]) if f.startswith('w') else 0; blk=[]; return
            seen[n]=f
        out.extend(blk); blk=[]
    for l in open(f).read().split('\n'):
        if re.match(r'(const |/\*|let |function )',l): flush(); blk=[l]
        else: blk.append(l)
    flush()
# keep only what is used: start from worlds
open('/tmp/v50w.js','w').write('\n'.join(out)+'\n')
