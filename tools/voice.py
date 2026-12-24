"""One sentence with the computer voice (Kokoro, Apache 2.0), used by the films and the lessons."""
import re,numpy as np
SR=24000;SPEED=.98;VER=4
FIX=set(['blood', 'carbon', 'enzyme', 'food', 'genes', 'ions', 'lungs', 'motor', 'wire', 'b1/chars', 'b13/nat', 'b3/carb', 'b5/test', 'b6/diet', 'c2/atom', 'c8/ng', 'c8/tm', 'c9/cor', 'c9/rs', 'p5/chg', 'p5/cur', 'p5/res', 'p6/saf', 'p7/tra']) # recorded again on 24 Dec because the old filter cut the end of a word
def trim(a,th=.0035):
    i=np.where(np.abs(a)>th)[0];return a if not len(i) else a[max(0,i[0]-600):min(len(a),i[-1]+3600)]
class clean:n=0 # how many sentences needed another way of speaking
def heard(a):
    """What a speech recogniser hears (sherpa-onnx, whisper base.en in /tmp/asr); None when it is not installed."""
    try:
        import sys;sys.path.insert(0,'/tmp/asr');import asr;return asr.hear(a)
    except Exception:return None
NUM=dict(zip('zero one two three four five six seven eight nine ten eleven twelve'.split(),map(str,range(13))))
def words(t):return [NUM.get(w,w) for w in words0(t)]
def words0(t):return re.sub(r"[^a-z0-9' ]",' ',t.lower().replace('-',' ')).split()
def last(k,p):return re.sub(r'[^a-zA-Zʃθʒðŋɪəɑɒɔʌʊɛæɜː]','',k.tokenizer.phonemize(p,'en-gb'))[-1:]
def one(k,p):
    """After a last f, v, th, sh, ch or j the voice sometimes adds an 'uh'. Never cut the sound (that cut real words, 24 Dec): speak it in other ways until the recogniser hears exactly the last two words."""
    p=p.strip();mk=lambda q,sp=SPEED:trim(k.create(q,voice='bf_emma',speed=sp,lang='en-gb')[0])
    if last(k,p) not in tuple('fvθðʒʃ'):
        a=mk(p);h=words(heard(a) or '');w=words(p)
        # an extra small sound at the end ('warmer' for 'warm', 'doer' for 'do'): try it without the full stop
        if h and w and p.endswith('.') and h[-1]!=w[-1] and (h[-1].startswith(w[-1]) or h[-2:-1]==w[-1:]):
            for q,sp in((p[:-1],SPEED),(p[:-1]+',',SPEED),(p[:-1],SPEED+.03)):
                b=mk(q,sp)
                if words(heard(b) or '')[-1:]==w[-1:]:clean.n+=1;return b
        return a
    b=p[:-1] if p.endswith('.') else p;want=words(p)[-2:];first=None
    for n,(q,sp) in enumerate([(b,SPEED),(p,SPEED),(b+',',SPEED)]):
        a=mk(q,sp);h=heard(a);first=a if first is None else first
        if h is None or words(h)[-2:]==want:clean.n+=n>0;return a
    # still an extra sound: take away as little as possible from the end, 30 ms at a time, until exactly the right words are heard
    for c in range(1,17):
        b2=first[:len(first)-int(c*.03*SR)].copy();f=int(.025*SR);b2[-f:]*=np.linspace(1,0,f)
        if words(heard(b2) or '')[-2:]==want:clean.n+=1;return np.concatenate([b2,np.zeros(int(.05*SR),np.float32)])
    print('listen:',p,'| heard',h);return first
def engine():
    from kokoro_onnx import Kokoro
    return Kokoro('/tmp/tts/f32.onnx','/tmp/tts/voices-v1.0.bin')
def ver(i):return 6 if i in('gut','lungs','blood') else 5 if i in FIX else VER
