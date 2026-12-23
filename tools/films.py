#!/usr/bin/env python3
"""Voice and times for the films. Reads the words from film_*.js, speaks each sentence slowly with a pause after it (Kokoro voice, Apache 2.0, computer-made),
writes audio/film-<id>.mp3 and films/times.js. Only films whose words or pauses changed are made again.  tools/films.py [id ...]"""
import sys,os,json,re,subprocess,hashlib,glob,numpy as np,soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=24000;LEAD,GAP,HOLD=.8,.55,1.8;SPEED=.98
js="const F={};global.IonFilm={add:(i,d)=>F[i]=d.shots.map(s=>({say:s.say||'',hold:s.hold,lead:s.lead}))};global.window=global;for(const f of %s)require(f);console.log(JSON.stringify(F))"%json.dumps(sorted(glob.glob(R+'/film_*.js')))
F=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout)
P=R+'/films/times.js';os.makedirs(R+'/films',exist_ok=True)
old=json.loads(open(P).read().split("FILM_TIMES=",1)[1].rstrip(';\n')) if os.path.exists(P) else {}
def spoken(s):
    s=re.sub(r'\{([^/}]*)/([^}]*)\}',r'\2',s);return re.sub(r'\s+',' ',s.replace('–',' ').replace('×',' times ')).strip()
def trim(a,th=.006):
    i=np.where(np.abs(a)>th)[0];return a if not len(i) else a[max(0,i[0]-500):min(len(a),i[-1]+2200)]
def clean(a):
    """This voice sometimes adds a short 'uh' after a last f, s, t or k. Find it (sound that is voiced again after a last hiss) and cut it off."""
    n=int(.02*SR);E=[float(np.sqrt(np.mean(a[i:i+n]**2))) for i in range(0,len(a)-n,n)];Z=[float(np.mean(np.abs(np.diff(np.sign(a[i:i+n])))>0)) for i in range(0,len(a)-n,n)]
    N=len(E);h=[i for i in range(max(0,N-26),N) if Z[i]>.28 and E[i]>.009]
    if not h:return a
    runs=[];
    for i in h:
        if runs and i-runs[-1][1]<=2:runs[-1][1]=i
        else:runs.append([i,i])
    for r in runs:
        if r[1]-r[0]<2:continue
        t=[i for i in range(r[1]+1,N) if E[i]>.02 and Z[i]<.2]
        if t and len(t)<=9 and not any(E[i]>.03 and Z[i]<.2 for i in range(max(0,t[-1]+4),N)):
            c=t[0]*n;b=a[:c].copy();f=min(len(b),int(.03*SR));b[-f:]*=np.linspace(1,0,f);clean.n+=1;return b
    return a
clean.n=0
def say(k,y):
    P=[p for p in re.split(r'(?<=[.!?:])\s+(?=[A-Z])',spoken(y)) if p];o=[]
    for i,p in enumerate(P):
        p=p[:-1] if p.endswith('.') else p
        a=trim(k.create(p,voice='bf_emma',speed=SPEED,lang='en-gb')[0]);hiss=re.sub(r'[^a-zA-Zʃθʒðŋɪəɑɒɔʌʊɛæɜːˈ]','',k.tokenizer.phonemize(p,'en-gb'))[-1:] in 'fsktpʃθ';o.append(clean(a) if hiss else a)
        if i<len(P)-1:o.append(np.zeros(int(.42*SR),np.float32))
    return np.concatenate(o)
k=None
for id,S in F.items():
    h=hashlib.md5(json.dumps([S,LEAD,GAP,HOLD,SPEED,3]).encode()).hexdigest()[:10]
    if sys.argv[1:] and id not in sys.argv[1:]:continue
    if old.get(id,{}).get('h')==h and os.path.exists(R+f'/audio/film-{id}.mp3'):continue
    if k is None:
        from kokoro_onnx import Kokoro
        k=Kokoro('/tmp/tts/f32.onnx','/tmp/tts/voices-v1.0.bin')
    A=[];p=0;at=[];st=[];en=[]
    def z(s):
        global p;n=int(s*SR);A.append(np.zeros(n,np.float32));p+=n
    for s in S:
        at.append(round(p/SR,2));z(s.get('lead') or LEAD);a1=[];e1=[]
        for y in [y.strip() for y in s['say'].split('|') if y.strip()]:
            a=say(k,y);a1.append(round(p/SR,2));A.append(a);p+=len(a);e1.append(round(p/SR,2));z(GAP)
        z(s['hold']*.85 if s.get('hold') is not None else HOLD);st.append(a1);en.append(e1)
    w=np.concatenate(A);w=w/max(.01,np.abs(w).max())*.9;sf.write('/tmp/tts/film.wav',w,SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/film.wav','-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','40k',R+f'/audio/film-{id}.mp3'],check=True)
    old[id]={'h':h,'d':round(p/SR,2),'at':at,'s':st,'e':en};print(id,round(p/SR),'s','cut',clean.n,flush=True)
old={i:old[i] for i in F if i in old}
open(P,'w').write('/* made by tools/films.py */window.FILM_TIMES='+json.dumps(old,separators=(',',':'))+';\n')
