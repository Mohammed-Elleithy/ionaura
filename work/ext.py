# ext.py film.js name name ... -> prints top-level definitions
import re,sys
def defs(f):
    D={};cur=None
    for l in open(f).read().split('\n'):
        m=re.match(r'const ([A-Za-z0-9_$]+)=',l)
        if m: cur=m.group(1); D.setdefault(cur,[]); D[cur].append(l)
        elif l.startswith('/*') : cur=None
        elif cur: D[cur].append(l)
    return D
if __name__=='__main__':
    D=defs(sys.argv[1])
    if len(sys.argv)==2: print(' '.join(f'{k}:{len(chr(10).join(v))}' for k,v in D.items()))
    else:
        for n in sys.argv[2:]: print('\n'.join(D[n]))
