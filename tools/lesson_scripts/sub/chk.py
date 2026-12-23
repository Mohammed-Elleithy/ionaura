import glob,re
N={};k=''
for f in'bcp':
    for l in open(f'/tmp/nar_{f}.txt',encoding='utf8').read().split('\n'):
        if l.startswith('@'):k=l[1:];N[k]=[]
        elif l:N[k].append(l)
for g in('pt','es'):
    S={}
    for f in sorted(glob.glob(g+'[0-9]*.txt')):
        for l in open(f,encoding='utf8').read().split('\n'):
            if l.startswith('@'):k=l[1:].strip();S[k]=[]
            elif l.strip():S[k].append(l.strip())
    bad=[(k,len(v),len(N.get(k,[]))) for k,v in S.items() if len(v)!=len(N.get(k,[]))]
    # numbers must survive
    nb=[]
    for k,v in S.items():
        if k in N and len(v)==len(N[k]):
            for i,(a,b) in enumerate(zip(N[k],v)):
                x=set(re.findall(r'\d+',a.replace(',','')));y=set(re.findall(r'\d+',re.sub(r'(?<=\d)[ .](?=\d{3})','',b)))
                if x-y:nb.append((k,i+1,x-y))
    print(g,len(S),'of',len(N),'bad',bad,'numbers',nb[:10],'next:',[k for k in N if k not in S][:1])
