# shake.py NN dir : joins what is used: dir/w*.js first, then the pool; writes /tmp/vNNw.js
import re,sys,glob,os
nn,d=sys.argv[1:3]
def bal(t):
    return sum(t.count(c) for c in '{[(')-sum(t.count(c) for c in '}])')
def defs(f):
    D=[];cur=None
    for l in open(f).read().split('\n'):
        m=re.match(r'const ([A-Za-z0-9_$]+)=',l)
        op=D and cur and bal('\n'.join(D[-1][1]))>0
        if op: D[-1][1].append(l); continue
        if m: cur=m.group(1); D.append([cur,[l]])
        else: cur=None
    return D
head=set(re.findall(r'(?:const |,)([A-Za-z0-9_$]+)=',open(f'/tmp/v{nn}h.js').read()))
R='/home/claude/ionaura/'
if os.path.exists(f'/tmp/v{nn}s.js'): head|=set(re.findall(r'(?:const |,)([A-Za-z0-9_$]+)=',''.join(l for l in open(f'/tmp/v{nn}s.js') if l.startswith('const '))))
pool=sorted(glob.glob(d+'/w*.js'))+[p for p in ['/tmp/e14/w1.js','/tmp/e14/w3.js','/tmp/e13/w1.js','/tmp/e13/w2.js','/tmp/e13/w3.js','/tmp/e12/w1.js','/tmp/e12/w2.js','/tmp/e11/w1.js','/tmp/e11/w2.js','/tmp/e11/w3.js','/tmp/e10/w1.js','/tmp/e10/w2.js','/tmp/e10/w3.js','/tmp/e9/w1.js','/tmp/e9/w2.js','/tmp/e9/w5.js','/tmp/e9/w6.js','/tmp/e8/w1.js','/tmp/e8/w2.js','/tmp/e8/w3.js','/tmp/e8/w4.js','/tmp/e8/w5.js','/tmp/e8/w6.js','/tmp/e8/helpers.js','/tmp/e8/hp.js','/tmp/e8/hl.js','/tmp/e8/w0.js'] if os.path.dirname(p)!=d]+[R+f'film_v{i}.js' for i in (47,48,46,45,44,43,42)]
DD={};order=[];AL={}
def names(b):
    d=0;o=[];i=0;t=b[6:]
    for m in re.finditer(r"[\[({]|[\])}]|(?:,|;const )([A-Za-z_$][\w$]*)=(?![=>])",t):
        c=m.group(0)
        if c in '[({': d+=1
        elif c in '])}': d-=1
        elif d==0: o.append(m.group(1))
    return o
for p in pool:
    for n,b in defs(p):
        if n in ('sh','worlds','WL','bd','ql','TM') and not p.startswith(d): continue
        if '/film_v' in p and re.match(r'const [A-Z]{2}=\[[-\d.]+,[-\d.]+,[-\d.]+,[-\d.]+,[-\d.]+,[-\d.]+\]','\n'.join(b)): continue
        if '/film_v' in p and re.match(r"const [A-Z]{2}='",'\n'.join(b)): continue
        if n in head or n in DD or n in AL: continue
        DD[n]='\n'.join(b);order.append(n)
        for a in names(DD[n]):
            if a not in DD and a not in AL and a not in head: AL[a]=n
need=set();st=['worlds']
story=open(f'/tmp/v{nn}s.js').read() if os.path.exists(f'/tmp/v{nn}s.js') else ''
st+=[n for n in order if re.search(r'(?<![\w$.\'])'+re.escape(n)+r'(?![\w$\'])',re.sub(r"say:'[^']*'",'',story)) and n not in('sh','TM','bd','ql')]
W=re.compile(r'[A-Za-z0-9_$]+')
while st:
    n=st.pop(); n=AL.get(n,n) if n not in DD else n
    if n in need or n not in DD: continue
    need.add(n); st+=[w for w in set(W.findall(DD[n])) if (w in DD and w not in need) or (w in AL and AL[w] not in need)]
last=['WL','worlds']
eager=[n for n in order if n in need and n not in last and not re.match(r'const [\w$]+=(\(|[a-zA-Z_$][\w$]*=>)',DD[n])]
fn=[n for n in order if n in need and n not in last and n not in eager]
open(f'/tmp/v{nn}w.js','w').write('\n'.join(DD[n] for n in fn+eager+last)+'\n')
print('used',len(need),'bytes',sum(len(DD[n]) for n in need), 'eager',eager)
