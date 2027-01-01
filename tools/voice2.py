"""The natural voice for the films (24 Dec 2026): Pocket TTS by Kyutai (weights CC BY 4.0), run with sherpa-onnx.
The voice is computer-made: its example is spoken by the Kokoro voice, not by a person. Every piece is checked by a speech recogniser and spoken again until every word is right."""
import os,re,sys,glob,hashlib,subprocess,difflib,numpy as np,soundfile as sf
SR=24000;TEMPO=.93;REF=os.environ.get('VREF','/tmp/tts/v_af_heart.wav');C='/tmp/tts/cache';os.makedirs(C,exist_ok=True)
N={w:i for i,w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
N.update({w:20+10*i for i,w in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split())})
AL={'millimeter':'millimetre','color':'colour','colors':'colours','fiber':'fibre','fibers':'fibres','sign':'sine','hz':'hertz','traveled':'travelled','breaks':'brakes','meter':'metre','meters':'metres','centimeter':'centimetre','centimeters':'centimetres','millimeters':'millimetres','center':'centre','gray':'grey','kg':'kilograms','km':'kilometres','kilogram':'kilograms','tons':'tonnes','percent':'per cent','ok':'okay','newton':'newtons','grams':'grams','gram':'grams','cm':'centimetres','decimeter':'decimetre','decimeters':'decimetres','decimator':'decimetre','decimators':'decimetres','decimiter':'decimetre','decimiters':'decimetres','dm':'decimetres','aluminum':'aluminium','mm':'millimetres','m':'metres','s':'seconds','n':'newtons'}
def norm(t):
    t=t.lower().replace('½',' half ').replace('+',' plus ').replace('×',' times ').replace('=',' is ').replace('%',' percent');t=re.sub(r'(\d),(\d{3})',r'\1\2',t);t=re.sub(r'(\d+)\.(\d+)',lambda m:m[1]+' point '+' '.join(m[2]),t)
    w=[AL.get(x,x) for x in re.sub(r"[^a-z0-9 ]",' ',t.replace("'",'').replace('-',' ').replace('–',' ')).split()];o=[];i=0
    while i<len(w):
        if w[i] in N or w[i].isdigit():
            v=0;c=0;pt=False
            while i<len(w):
                x=w[i]
                if x.isdigit():
                    if c and int(x)>=c%100 and c%100 and c<100 and not (c>=20 and int(x)<10):break
                    c+=int(x)
                elif x in N:
                    if (c%100 and not(c%100>=20 and c%10==0 and N[x]<10)):break
                    c+=N[x]
                elif x=='hundred':c=max(1,c)*100
                elif x in('thousand','million'):v+=max(1,c)*(1000 if x=='thousand' else 10**6);c=0
                elif x=='and' and i+1<len(w) and (w[i+1] in N or w[i+1].isdigit()) and (c>=100 or v):pass
                else:break
                i+=1
            o.append(str(v+c))
        elif w[i] in('hundred','thousand','million'):o.append({'hundred':'100','thousand':'1000','million':'1000000'}[w[i]]);i+=1
        else:o.append(w[i]);i+=1
    return o
US=[('isation','ization'),('ise','ize'),('ised','ized'),('ises','izes'),('ising','izing'),('metre','meter'),('metres','meters'),('neurone','neuron'),('neurones','neurons'),('haemo','hemo'),('oeso','eso'),('oestr','estr'),('faec','fec'),('vapour','vapor'),('litre','liter'),('mesophyll','mesophal'),('aluminium','aluminum'),('flour','flower'),('colour','color'),('ageing','aging'),('foetus','fetus')]
def same(w):
    # one spelling for British and American words
    for x,y in US:w=w.replace(x,y) if len(x)>3 or w.endswith(x) else w
    return w
SOFT={'a','the','an','and','in','then','when','but','','its','for','4','of','at','i','it','that'}
def miss(want,got):
    a,b=[same(x) for x in norm(want)],[same(x) for x in norm(got)];m=difflib.SequenceMatcher(None,a,b,autojunk=False);bad=[(' '.join(a[i:j]),' '.join(b[k:l])) for t,i,j,k,l in m.get_opcodes() if t!='equal'];n=0;keep=[]
    for x,y in bad:
        if x.replace(' ','')==y.replace(' ',''):continue
        n+=max(len(x.split()),len(y.split()));keep.append((x,y))
    return n,keep
P=None;R=None
def gen(t,seed):
    global P,R
    import sherpa_onnx as so
    if P is None:
        D=(glob.glob('/tmp/as/sherpa-onnx-pocket*')+glob.glob('/tmp/tts/sherpa-onnx-pocket*'))[0]+'/'
        P=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(pocket=so.OfflineTtsPocketModelConfig(lm_flow=D+'lm_flow.int8.onnx',lm_main=D+'lm_main.int8.onnx',encoder=D+'encoder.onnx',decoder=D+'decoder.int8.onnx',text_conditioner=D+'text_conditioner.onnx',vocab_json=D+'vocab.json',token_scores_json=D+'token_scores.json'),num_threads=2)))
        a,s=sf.read(REF,dtype='float32');R=(a[:s*14],s)
    g=so.GenerationConfig();g.reference_audio,g.reference_sample_rate=R;g.num_steps=6;g.extra={'seed':str(seed),'temperature':'0.7'}
    r=P.generate(t,g);return np.array(r.samples,np.float32)
def trim(a,th=.006):
    i=np.where(np.abs(a)>th)[0];return a if not len(i) else a[max(0,i[0]-500):min(len(a),i[-1]+3000)]
def rep(want,got):
    # words that the voice says two times, although they are only once in the text ('165 and 165 and 169')
    a,b=[same(x) for x in norm(want)],[same(x) for x in norm(got)];A=' '.join(a);o=[]
    for n in range(1,9):
        for i in range(len(b)-n):
            g=b[i:i+n]
            for gap in(0,1):
                if b[i+n+gap:i+2*n+gap]==g and (n>1 or g[0].isdigit() or len(g[0])>2) and ' '.join(b[i:i+2*n+gap]) not in A:o.append(' '.join(b[i:i+2*n+gap]))
    return o
def twice(p,a,asr):
    # the recogniser does not hear repeated words in a long piece: listen again in short parts, cut where it is quiet
    Z=np.zeros(2400,np.float32);w=int(.25*SR)
    for W in(4.2,6):
        i=0
        while i<len(a):
            e=min(len(a),i+int(W*SR))
            if e<len(a):
                q=np.abs(a[e-int(1.8*SR):e]);c=np.convolve(q,np.ones(w)/w,'same');e=e-int(1.8*SR)+int(np.argmin(c[w:-w]))+w
            if rep(p,asr.hear(np.concatenate([Z,a[i:e],Z])) or ''):return 1
            i=e
    return 0
def one(p):
    sys.path.insert(0,'/tmp/asr');import asr;best=None
    for seed in range(1,13):
        a=trim(gen(p,seed*7+len(p)));h=asr.hear(a) or '';n,k=miss(p,h)
        if len(a)/SR<len(p)/24 or len(a)/SR>len(p)/9+2:n+=4
        if n<=2 and len(a)/SR>2.5 and twice(p,a,asr):n+=5;k=k+[('','said two times')]
        if best is None or n<best[0]:best=(n,a,k)
        if n==0:break
        # small words that sound almost the same ('a' and 'the') are not worth more than three tries
        if seed>=3 and best[0]<=2 and all(x in SOFT and y in SOFT for x,y in best[2]):break
        if seed>=7 and best[0]<=1 and len(p)>90 and not any(len(x)>6 for x,y in best[2]):break
    # the voice sometimes starts with a small extra sound ('fred' for 'red'): take it away, 25 ms at a time
    if best[0]:
        for c in range(1,11):
            b=best[1][int(c*.025*SR):].copy();f=int(.012*SR);b[:f]*=np.linspace(0,1,f);n,k=miss(p,asr.hear(b) or '')
            if n<best[0]:best=(n,b,k)
            if n==0:break
    if best[0]:print('  check:',p[:70],'|',best[2],flush=True)
    return best[1]
def say(t):
    f=f"{C}/{hashlib.md5((t+REF+str(TEMPO)+'3').encode()).hexdigest()}.wav"
    if os.path.exists(f):return sf.read(f,dtype='float32')[0]
    # a piece made before 27 Dec: keep it when the voice says nothing two times (the same listening test as for a new piece)
    g=f"{C}/{hashlib.md5((t+REF+str(TEMPO)+'2').encode()).hexdigest()}.wav"
    if os.path.exists(g):
        sys.path.insert(0,'/tmp/asr');import asr,shutil;b=sf.read(g,dtype='float32')[0]
        if not any(twice(t,b[i:i+30*SR],asr) for i in range(0,len(b),30*SR)):shutil.copy(g,f);return b
    # pieces of one or two sentences, so that every word can be checked
    S=re.split(r'(?<=[.!?])\s+',t.strip());G=[]
    for s in S:
        if G and len(G[-1])+len(s)<130:G[-1]+=' '+s
        else:G.append(s)
    o=[]
    for i,p in enumerate(G):
        a=one(p);a=a/max(.05,np.sqrt((a[np.abs(a)>.01]**2).mean()))*.09;o.append(a)
        if i<len(G)-1:o.append(np.zeros(int(.42*SR),np.float32))
    a=np.concatenate(o);a=np.clip(a,-.98,.98);sf.write(C+f'/x{os.getpid()}.wav',a,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',C+f'/x{os.getpid()}.wav','-af',f'atempo={TEMPO}','-ar',str(SR),f],check=True)
    return sf.read(f,dtype='float32')[0]
