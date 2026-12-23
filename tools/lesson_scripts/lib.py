import re,glob,os
D='/home/claude/work/vid/'
def load(files='bcp'):
    L=[]
    for f in files:
        p=D+f+'.txt'
        if not os.path.exists(p):continue
        cur=None
        for ln in open(p,encoding='utf8'):
            ln=ln.rstrip('\n')
            if not ln.strip():continue
            if ln[0]=='@':
                k,t=ln[1:].split(' ',1);cur=[k,t,[]];L.append(cur)
            else:
                a=[x.strip() for x in ln.split(' | ')]
                assert len(a)==3,(k,ln)
                cur[2].append(a)
    return L
shown=lambda s:re.sub(r'\{([^|}]*)\|([^}]*)\}',r'\1',s)
def spoken(s):
    s=re.sub(r'\{([^|}]*)\|([^}]*)\}',r'\2',s)
    s=s.replace('–',' ').replace('×',' times ').replace('&',' and ')
    return re.sub(r'\s+',' ',s).strip()
