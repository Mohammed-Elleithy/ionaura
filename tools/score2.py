#!/usr/bin/env python3
"""Music that follows the topic (24 Dec 2026). Each shot has a mood (mu:'curious'|'drive'|'focus'|'calm'|'wonder'|'epic'); every part of the film gets its own key, tempo, instruments and melody,
so the same music does not come back. Quiet and simple while something is calculated. Original, composed by this script; sounds: FluidR3 GM (MIT).  tools/score2.py id ..."""
import sys,types,os,json,random,subprocess,numpy as np
sys.modules.setdefault('pyaudio',types.ModuleType('pyaudio'))
import tinysoundfont;from scipy.signal import fftconvolve,butter,sosfilt;import soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=44100;SF2=os.environ.get('SF2','/tmp/mus/sf_urish.sf2')
P=R+'/films/times.js';T=json.loads(open(P).read().split('FILM_TIMES=',1)[1].rstrip(';\n'))
M=json.loads(subprocess.run(['node',R+'/tools/filmlist.js','mu'],capture_output=True,text=True,check=True).stdout)
MIX2='s3'
MAJ=[0,2,4,5,7,9,11];LYD=[0,2,4,6,7,9,11];DOR=[0,2,3,5,7,9,10]
# mood: beats per minute, scale, chord roots (steps of the scale) to choose from
MO={'wonder':(63,LYD,[[0,1,5,3],[0,4,1,5],[3,0,1,4]]),'curious':(104,MAJ,[[0,3,1,4],[0,5,3,4],[0,2,3,4]]),'drive':(112,DOR,[[0,3,0,6],[0,6,3,4],[0,2,6,3]]),'focus':(76,MAJ,[[0,4,5,3],[5,3,0,4],[3,0,4,5]]),'calm':(69,MAJ,[[0,5,3,4],[0,2,3,0],[3,4,2,5]]),'epic':(84,DOR,[[0,5,2,6],[0,3,5,6]])}
def score(id):
    t=T[id];end=t['d'];m=M[id];at=t['at'];cut=[i for i in range(len(at)) if not i or m[i]['t']];X=np.zeros((int((end+1)*SR),2),np.float32)
    # one part of the film at a time (memory), each with its own music; the end of one sounds into the next
    for n,i in enumerate(cut):
        j=cut[n+1] if n+1<len(cut) else len(at);a=at[i];b=at[j] if j<len(at) else end;x=part(id,n,[q-a for q in at[i:j]],m[i:j],b-a,n==len(cut)-1);k=int(a*SR);x=x[:len(X)-k];X[k:k+len(x)]+=x
    import wave;p=10**(-18/20)/np.sqrt((X[SR*3:-SR*3]**2).mean());X=np.clip(X*p,-.98,.98)
    with wave.open('/tmp/mus/m.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);[w.writeframes((X[q:q+SR*60]*32767).astype('<i2').tobytes()) for q in range(0,len(X),SR*60)]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/mus/m.wav','-c:a','libmp3lame','-b:a','64k',R+f"/audio/film-{id}-m-{t['h']}{MIX2}.mp3"],check=True)
    import glob
    for q in glob.glob(R+f'/audio/film-{id}-m-*.mp3'):
        if not q.endswith(f"{t['h']}{MIX2}.mp3") and __import__("time").time()-os.path.getmtime(q)>4*86400:os.remove(q) # an open page may still use the older sound: keep it for 4 days
    print(id,round(end),'s music,',len(cut),'parts',flush=True)
def part(id,no,at,m,end,final):
    rnd=random.Random(id+'s3'+str(no));seg=[]
    for i in range(len(at)):
        mu=m[i]['mu'] or 'calm'
        if not seg or mu!=seg[-1][2] or m[i]['t']:seg.append([at[i],0,mu,bool(m[i]['t'])])
    for i,s in enumerate(seg):s[1]=seg[i+1][0] if i+1<len(seg) else end
    EV={};key=(no*5+rnd.randint(0,2))%12
    def n(ins,tm,ln,q,v):EV.setdefault(ins,[]).append((max(0,tm),ln,int(q),int(max(1,min(127,v)))))
    for si,(a,b,mu,ti) in enumerate(seg):
        bpm,sc,PRG=MO[mu];bpm*=rnd.uniform(.95,1.05);d=b-a;beat=60/bpm;nb=max(1,round(d/(4*beat)));beat=d/nb/4;key=(key+rnd.choice([2,3,5,7,9]))%12;root=48+(key if key<7 else key-12)
        pr=rnd.choice(PRG);pt=lambda s:root+sc[s%7]+12*(s//7);var=rnd.randint(0,3)
        # a melody of its own: a short motif, repeated and changed
        mot=[(rnd.choice([0,2,4,1,4,7]),rnd.choice([1,1,.5,1.5,2])) for _ in range(5)];mel=rnd.choice({'wonder':['flute','cel'],'curious':['clar','oboe','bsn'],'drive':['piano','horn'],'focus':['ep'],'calm':['cellos','flute','piano'],'epic':['horn']}[mu])
        if ti:n('cym',a,4,51,30);[n('harp',a+.07*e,2,pt(e*2+2)+12,44+2*e) for e in range(9)]
        for j in range(nb):
            tm=a+j*4*beat;c=pr[j%4] if j<nb-1 else 0;ch=[pt(c),pt(c+2),pt(c+4)];lo=ch[0]-12 if ch[0]>43 else ch[0];up=j/max(1,nb-1);bar=4*beat
            if mu=='wonder':
                n('warm',tm,bar*1.1,lo,60);[n('slow',tm-.1,bar*1.12,q+12,46+8*np.sin(np.pi*up)) for q in ch]
                if var%2:n('choir',tm,bar*1.1,ch[1]+12,38)
                ar=[ch[0]+12,ch[2]+12,ch[1]+24,ch[2]+24,ch[0]+24,ch[2]+12] if j%2 else [ch[1]+12,ch[2]+12,ch[0]+24,ch[1]+24,ch[2]+12,ch[0]+12]
                for e,q in enumerate(ar):n('harp' if var<2 else 'cel',tm+e*bar/6,bar/3,q,44+rnd.randint(0,10))
                if j%4==3:n('bell',tm+bar*.5,3,ch[2]+24,30)
            elif mu=='curious':
                for e in range(8):
                    if (e+j)%4!=3 or var==0:n('pizz',tm+e*bar/8,.25,[lo,ch[1],ch[2],ch[1]+12,ch[0]+12,ch[2],ch[1],ch[2]][e],50+(12 if e%4==0 else 0)+rnd.randint(0,6))
                if var!=1:
                    for e in(1,3,4,6):n('mar',tm+e*bar/8+(.02 if e%2 else 0),.3,ch[(e+j)%3]+12,42+rnd.randint(0,10))
                n('slow',tm,bar*1.05,ch[1]+12,26)
                if var>1:[n('shk',tm+e*bar/8,.1,70,22+(10 if e%2 else 0)) for e in range(8)]
            elif mu=='drive':
                for e in range(16):
                    q=[ch[0],ch[0]+12,ch[2],ch[0]+12][e%4] if var<2 else [ch[0],ch[2],ch[0]+12,ch[1]+12][e%4];n('cello',tm+e*bar/16,bar/16*.6,q,42+(16 if e%4==0 else 6 if e%2==0 else 0)+10*up)
                n('bass',tm,bar*.95,lo-12 if lo>40 else lo,64);[n('slow',tm,bar*1.05,q+12,34+14*up) for q in ch[1:]]
                n('taiko',tm,1,36,52);n('taiko',tm+2.5*beat,1,40,38);[n('shk',tm+(e+.5)*beat,.1,70,30) for e in range(4)]
                if j%2==0:n('gtr',tm+.5*beat,.4,ch[1]+12,46);n('gtr',tm+2*beat,.4,ch[2]+12,44)
            elif mu=='focus':
                n('warm',tm,bar*1.12,lo,48);[n('warm',tm,bar*1.12,q,40) for q in ch[1:]]
                for e in([0,3,5] if j%2 else [0,2,5,6]):n('ep',tm+e*bar/8,bar/3,ch[(e+var)%3]+12,34+rnd.randint(0,8))
            elif mu=='calm':
                n('slow',tm-.1,bar*1.1,lo,44);[n('slow',tm-.1,bar*1.1,q,36) for q in ch[1:]]
                for e,q in enumerate([ch[0],ch[2],ch[0]+12,ch[1]+12,ch[2]+12,ch[1]+12,ch[0]+12,ch[2]]):n('piano',tm+e*bar/8,bar/4,q,36+rnd.randint(0,9)+(6 if e==0 else 0))
            else:
                I=.45+.5*up;n('bass',tm,bar,lo-12 if lo>40 else lo,60+50*I);[n('strings',tm,bar*1.05,q+12,44+56*I) for q in ch];[n('choir',tm,bar*1.05,q+12,30+50*I) for q in ch[1:]]
                for e in range(8):n('cello',tm+e*bar/8,bar/12,[ch[0],ch[2],ch[0]+12,ch[2]][e%4],50+50*I)
                n('taiko',tm,2,36,60+50*I);n('taiko',tm+2.5*beat,1,40,40+40*I)
                if up>.4:[n('brass',tm,bar,q,40+50*I) for q in ch]
            # the melody: in some bars only, so that there is room for the voice
            if mu not in('focus',) and j%4 in((1,2) if mu!='epic' else (0,1,2,3)) and nb>3 or mu=='focus' and j%8==5:
                u=0
                for g,ln in mot[:4 if j%2 else 5]:
                    if u>=4:break
                    q=pt(c+g+(1 if j%8>4 and g<5 else 0))+12;q+=12 if mel in('flute','cel','piano','ep') and q<68 else 0;n(mel,tm+u*beat,ln*beat*.95,q,46+(14 if mu=='epic' else 0)+rnd.randint(0,6));u+=ln
        if final and si==len(seg)-1:
            for q in(0,2,4,7,9):n('slow',end-6.5,6,pt(q),66)
            n('timp',end-6.5,3,pt(0)-12,70)
    PG={'warm':(89,-9),'slow':(49,-5),'strings':(48,-6),'choir':(52,-8),'harp':(46,-5),'cel':(8,-6),'piano':(0,-6),'ep':(4,-5),'pizz':(45,-3),'mar':(12,-5),'clar':(71,-7),'oboe':(68,-9),'bsn':(70,-7),'flute':(73,-8),'cellos':(42,-6),'cello':(48,-8),'gtr':(28,-9),'bass':(43,-6),'horn':(60,-6),'brass':(61,-9),'timp':(47,-6),'taiko':(116,-10),'shk':('d',-17),'cym':('d',-17),'bell':(14,-15)}
    PAN={'cello':78,'bass':78,'harp':40,'piano':58,'pizz':50,'mar':80,'clar':74,'oboe':46,'flute':44,'horn':46,'gtr':84,'cel':44,'cellos':76}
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
        x=np.concatenate(out)[:N]*10**(db/20);dry[:len(x)]+=x*.75;wet[:len(x)]+=x*({'taiko':.5,'bass':.35,'cym':.5,'pizz':.6,'mar':.6,'shk':.3,'gtr':.5,'cello':.5}.get(ins,.95))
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
    f1=int(.4*SR);x[:f1]*=np.linspace(0,1,f1)[:,None];e=int((end+(1 if final else 2.6))*SR);x=x[:e];f2=int((3 if final else 2.6)*SR);x[-f2:]*=np.linspace(1,0,f2)[:,None]**1.3;return x.astype(np.float32)
for id in sys.argv[1:]:score(id);m=T[id]['h']+str(MIX2);T=json.loads(open(P).read().split('FILM_TIMES=',1)[1].rstrip(';\n'));T[id]['m']=m;open(P,'w').write('/* made by tools/films.py */window.FILM_TIMES='+json.dumps(T,separators=(',',':'))+';\n')
