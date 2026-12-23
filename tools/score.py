#!/usr/bin/env python3
"""Original orchestral music for the films, composed by this script for the times of each film: it grows before every dive, lands on it, and becomes quiet while somebody speaks.
Sounds: FluidR3 GM (MIT licence). Writes audio/film-<id>-m.mp3.  tools/score.py [id ...]   Needs: pip install --no-deps tinysoundfont, SF2 in $SF2"""
import sys,types,os,json,random,subprocess,hashlib,numpy as np
sys.modules.setdefault('pyaudio',types.ModuleType('pyaudio'))
import tinysoundfont;from scipy.signal import fftconvolve,butter,sosfilt;import soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=44100;SF2=os.environ.get('SF2','/tmp/mus/sf_urish.sf2')
P=R+'/films/times.js';T=json.loads(open(P).read().split('FILM_TIMES=',1)[1].rstrip(';\n'))
js="const F={};global.IonFilm={add:(i,d)=>F[i]=d.shots.map(s=>s.w)};global.window=global;for(const f of require('fs').readdirSync(%s).filter(f=>/^film_.*js$/.test(f)))require(%s+'/'+f);console.log(JSON.stringify(F))"%(json.dumps(R),json.dumps(R))
W=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout)
MIX=2 # version of the mix
KEY={'leaf':0,'lungs':-2,'blood':-4,'gut':1,'cell':3}
# chords in D minor: name -> notes (bass first), scale tones for the melody
CH={'Dm':[38,57,62,65],'Bb':[34,58,62,65],'F':[41,57,60,65],'C':[36,55,60,64],'Gm':[31,58,62,67],'A':[33,57,61,64],'D':[38,57,62,66],'Am':[33,57,60,64]}
PR=[['Dm','Bb','F','C'],['Dm','Bb','Gm','A'],['Bb','F','C','Dm'],['Gm','Bb','F','C']]
TH=[[(62,2),(69,2)],[(70,3),(69,1)],[(69,2),(72,2)],[(67,4)],[(74,2),(77,2)],[(74,3),(72,1)],[(70,2),(74,2)],[(73,2),(76,2)]]
THC=['Dm','Bb','F','C','Dm','Bb','Gm','A']
def score(id):
    t=T[id];w=W[id];at=t['at'];end=t['d'];rnd=random.Random(id);k=KEY.get(id,rnd.randint(-4,3))
    A=[0]+[at[i] for i in range(1,len(at)) if w[i]!=w[i-1]]+[end];seg=[[A[i],A[i+1]] for i in range(len(A)-1)]
    EV={} # instrument -> list of (time,length,note,velocity)
    def n(ins,tm,ln,note,v):EV.setdefault(ins,[]).append((tm,ln,note+(0 if ins in('taiko','cym','rev') else k),int(max(1,min(127,v)))))
    NS=len(seg)
    for si,(a,b) in enumerate(seg):
        d=b-a;nb=max(1,round(d/3.5));bl=d/nb;beat=bl/4;pos=si/max(1,NS-1);last=si==NS-1
        base=.28+.42*min(1,pos*1.25)*(1-(.35 if last else 0));theme=(si%2==1 or pos>.6) and nb>=4
        pr=THC if theme else PR[(si+rnd.randint(0,1))%4]
        for j in range(nb):
            tm=a+j*bl;c=CH[pr[j%len(pr)]] if not(last and j>=nb-2) else CH['D' if j==nb-1 else 'A'];left=nb-1-j
            I=base+.12*np.sin(np.pi*(j+1)/(nb+1));
            if si<NS-1 and left<2 and nb>2:I=min(1,I+(.32 if left==0 else .14)) # grows before the dive
            hit=j==0 and si>0
            if hit:I=min(1,I+.3)
            # long low notes and warm strings
            n('bass',tm,bl*1.04,c[0],50+60*I);n('bass',tm,bl*1.04,c[0]+12,42+56*I)
            for q in c[1:]:n('slow',tm-.12 if tm>.2 else tm,bl*1.12,q,40+52*I)
            if I>.5:
                for q in c[1:]:n('strings',tm,bl*1.05,q+12,34+58*I)
            if I>.55:
                for q in c[1:]:n('choir',tm,bl*1.08,q,38+60*I)
                n('choir',tm,bl*1.08,c[2]+12,34+56*I)
            # quiet parts: harp and piano
            if I<.62:
                pat=[c[1],c[2],c[3],c[1]+12,c[2]+12,c[1]+12,c[3],c[2]]
                for e in range(8):n('harp',tm+e*beat/2,beat*1.6,pat[e],46+rnd.randint(0,12)+(8 if e==0 else 0))
                if j%2==0:
                    for e,q in enumerate([c[3]+12,c[2]+12]):n('piano',tm+e*beat*2,beat*3.4,q,52+rnd.randint(0,8))
            # driving strings
            if I>.42 and not(last and left<2):
                pat=[c[1]-12,c[1],c[2]-12,c[1],c[3]-12,c[1],c[2]-12,c[1]] ;sub=8
                for e in range(sub):n('cello',tm+e*bl/sub,bl/sub*.55,pat[e%8],44+58*I+(14 if e%4==0 else 0))
            if I>.72:
                for e in range(16):n('vln',tm+e*bl/16,bl/16*.6,[c[3],c[2],c[3],c[1]+12][e%4]+12,38+44*I+(10 if e%4==0 else 0))
            # the theme, on horns, then with high violins
            if theme and not last:
                u=0
                for q,ln in TH[j%8]:
                    n('horn',tm+u*beat,ln*beat*.98,q,54+58*I)
                    if pos>.55:n('strings',tm+u*beat,ln*beat*1.0,q+12,50+60*I)
                    u+=ln
            # drums
            if I>.5:
                for e,v in((0,1),(1.5,.55),(2,.8),(3,.5),(3.5,.62)):n('taiko',tm+e*beat,1.2,36 if e in(0,2) else 40,(48+66*I)*v)
            elif I>.4 and j%2==0:n('taiko',tm,1.4,36,58)
            if hit:
                for q in(c[0],c[0]+12):n('brass',tm,bl*.9,q,78);n('timp',tm,2.2,q if q>=36 else q+12,84)
                n('taiko',tm,2,36,88);n('cym',tm,4,49,58)
                for q in c[1:]:n('brass',tm,bl*.8,q,66)
            if si<NS-1 and left==0 and nb>2:
                r=min(bl,2.6);m=int(r/.075)
                for e in range(m):n('timp',b-r+e*r/m,.16,c[0]+12 if c[0]<40 else c[0],22+44*(e/m)**1.7)
                n('rev',b-min(bl,2.0),2.1,60,100);n('cym',b-r*.55,3,51,44)
            if last and left==0:
                for q in(38,50,57,62,66,69,74):n('slow',tm,bl*1.0,q,74);
                n('timp',tm,3,38,84);n('bell',tm,4,74,58)
    PG={'bass':(43,-6),'slow':(49,-3),'strings':(48,-5),'choir':(52,-4),'harp':(46,-5),'piano':(0,-7),'cello':(48,-7),'vln':(48,-12),'horn':(60,-3),'brass':(61,-6),'timp':(47,-4),'taiko':(116,-6),'cym':('d',-13),'rev':(119,-17),'bell':(14,-14)}
    PAN={'cello':78,'bass':82,'vln':42,'horn':46,'harp':38,'brass':74,'piano':58}
    N=int((end+4)*SR);dry=np.zeros((N,2),np.float32);wet=np.zeros((N,2),np.float32)
    for ins,ev in EV.items():
        s=tinysoundfont.Synth(samplerate=SR,gain=-6);f=s.sfload(SF2);p,db=PG[ins]
        s.program_select(0,f,128 if p=='d' else 0,0 if p=='d' else p,p=='d')
        if ins in PAN:s.control_change(0,10,PAN[ins])
        q=[];[q.extend([(max(0,a),1,m,v),(max(0,a)+l,0,m,0)]) for a,l,m,v in ev];q.sort(key=lambda e:(e[0],e[1]))
        out=[];pos=0
        for tm,on,m,v in q:
            i=min(N,int(tm*SR))
            if i>pos:out.append(np.frombuffer(bytes(s.generate(i-pos)),np.float32).reshape(-1,2));pos=i
            s.noteon(0,m,v) if on else s.noteoff(0,m)
        if pos<N:out.append(np.frombuffer(bytes(s.generate(N-pos)),np.float32).reshape(-1,2))
        x=np.concatenate(out)[:N]*10**(db/20);dry[:len(x)]+=x*.75;wet[:len(x)]+=x*({'taiko':.55,'bass':.4,'cym':.5}.get(ins,.95))
    # a large hall
    L=int(3.4*SR);rs=np.random.RandomState(3);tt=np.arange(L)/SR;ir=np.stack([rs.randn(L),rs.randn(L)],1)*np.exp(-tt/ .85)[:,None]*np.minimum(1,tt/.018)[:,None]
    ir=sosfilt(butter(2,5200,'low',fs=SR,output='sos'),ir,axis=0);ir=sosfilt(butter(2,140,'high',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
    rev=np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1);x=dry+.62*rev
    x=x/np.percentile(np.abs(x),99.7)*.8;x=np.tanh(x*1.15)/np.tanh(1.15)
    # one steady level from the beginning to the end (Mo, 23 Dec 2026): the student sets how loud it is with the slider
    band=sosfilt(butter(2,[900,3600],'band',fs=SR,output='sos'),x,axis=0);x=x-band*.3
    def level(x,win,k,lim):
        n=int(win*SR);h=441;p=np.convolve((x**2).mean(1),np.ones(h)/h,'same')[::h];w=np.hanning(max(3,int(win*100)));w/=w.sum();L=np.sqrt(np.convolve(np.pad(p,len(w)//2,mode='edge'),w,'valid')[:len(p)]+1e-9)
        g=np.clip((np.median(L)/L)**k,1/lim,lim);return x*np.interp(np.arange(len(x)),np.arange(len(g))*h,g)[:,None]
    x=level(x,5,1.0,6);x=level(x,1.2,.75,3);x*=10**(-18/20)/np.sqrt((x**2).mean());x=np.tanh(x*1.6)/1.6
    fo=int(3.2*SR);e=int(end*SR);x=x[:e+int(.5*SR)];x[-fo:]*=np.linspace(1,0,fo)[:,None]**1.4;x[:int(.6*SR)]*=np.linspace(0,1,int(.6*SR))[:,None]
    sf.write('/tmp/mus/m.wav',x,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/mus/m.wav','-c:a','libmp3lame','-b:a','80k','-ar','44100',R+f"/audio/film-{id}-m-{t['h']}{MIX}.mp3"],check=True);
    import glob
    for q in glob.glob(R+f'/audio/film-{id}-m-*.mp3'):
        if not q.endswith(f"{t['h']}{MIX}.mp3"):os.remove(q)
    r=[20*np.log10(np.sqrt((x[i:i+SR]**2).mean())+1e-6) for i in range(SR*4,len(x)-SR*5,SR)];print(id,round(len(x)/SR),'s music; level from',round(min(r),1),'to',round(max(r),1),'dB',flush=True)
for id in(sys.argv[1:] or W):
    if id not in T:continue
    if not sys.argv[1:] and os.path.exists(R+f"/audio/film-{id}-m-{T[id]['h']}{MIX}.mp3") and T[id].get('m')==T[id]['h']+str(MIX):continue
    score(id);T[id]['m']=T[id]['h']+str(MIX);open(P,'w').write('/* made by tools/films.py */window.FILM_TIMES='+json.dumps(T,separators=(',',':'))+';\n')
