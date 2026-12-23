"""One sentence with the computer voice (Kokoro, Apache 2.0), used by the films and the lessons."""
import re,numpy as np
SR=24000;SPEED=.98;VER=4
def trim(a,th=.0035):
    i=np.where(np.abs(a)>th)[0];return a if not len(i) else a[max(0,i[0]-600):min(len(a),i[-1]+3600)]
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

def last(k,p):return re.sub(r'[^a-zA-Zʃθʒðŋɪəɑɒɔʌʊɛæɜː]','',k.tokenizer.phonemize(p,'en-gb'))[-1:]
def one(k,p):
    """After a last f, v, th, sh, ch or j the voice adds an 'uh' when there is a full stop, so these sentences are spoken without it."""
    p=p.strip();h=last(k,p) in tuple('fvθðʒʃ')
    if h and p.endswith('.'):p=p[:-1]
    a=trim(k.create(p,voice='bf_emma',speed=SPEED,lang='en-gb')[0]);return clean(a) if h else a
def engine():
    from kokoro_onnx import Kokoro
    return Kokoro('/tmp/tts/f32.onnx','/tmp/tts/voices-v1.0.bin')
