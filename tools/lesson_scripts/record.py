import sys,os,json,hashlib,subprocess,time,re,numpy as np,soundfile as sf
sys.path.insert(0,'/home/claude/work/vid');from lib import *
OUT='/home/claude/work/vid/audio2/';os.makedirs(OUT,exist_ok=True)
SR=24000;SPEED=.98
sys.path.insert(0,'/home/claude/ionaura/tools');import voice
one=lambda p:voice.one(k,spoken(p))
if __name__=='__main__':
    k=voice.engine();w0=sys.argv[1]
    for key,title,B in load(w0):
        T=[spoken(b[1]) for b in B];h=hashlib.md5(('|'.join(T)+'#%d'%voice.ver(key)).encode()).hexdigest()[:10];b=OUT+key.replace('/','-')
        if os.path.exists(b+'.json') and json.load(open(b+'.json'))['h']==h:continue
        t0=time.time();A=[np.zeros(int(.3*SR),np.float32)];at=[];cs=[];p=len(A[0])
        for _,raw,_v in B:
            at.append(round(p/SR,2));c=[];ci=0
            parts=re.split(r'(?<=[.!?])\s+(?=[A-Z“"])',raw)
            for i,q in enumerate(parts):
                c.append([ci,round(p/SR,2)]);a=one(q);g=np.zeros(int((.34 if i<len(parts)-1 else .55)*SR),np.float32);A+=[a,g];p+=len(a)+len(g);ci+=len(shown(q))+1
            cs.append(c)
        w=np.concatenate(A);w=w/max(.01,np.abs(w).max())*.9;sf.write('/tmp/tts/w%s.wav'%w0,w,SR)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/w%s.wav'%w0,'-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','32k',b+'.mp3'],check=True)
        json.dump({'h':h,'at':at,'d':round(p/SR,2),'c':cs},open(b+'.json','w'));print(key,round(p/SR),'s in',round(time.time()-t0),'cut',voice.clean.n,flush=True)
    print('done',flush=True)
