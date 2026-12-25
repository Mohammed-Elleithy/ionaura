# subtitles of at most two lines: when does each part start? The pauses in the voice tell us.
# python3 tools/subs.py [film ids] -> writes "c" (seconds after the start of the text) into films/times.js. Run it after films.py.
import sys,os,json,re,subprocess,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=R+'/films/times.js'
s=open(R+'/film.js').read();a=s.index('const MAXC=');b=s.index('/* ---------- the player',a)
F=json.loads(subprocess.check_output(['node',R+'/tools/filmlist.js']))
CUT=json.loads(subprocess.run(['node','-e',s[a:b]+"const F=JSON.parse(require('fs').readFileSync(0));for(const k in F)F[k]=F[k].map(s=>(s.say||'').split('|').map(x=>x.trim()).filter(Boolean).map(x=>cut(x.replace(/\\{([^|}]*)\\/([^}]*)\\}/g,'$1'))));console.log(JSON.stringify(F))"],input=json.dumps(F),capture_output=True,text=True,check=True).stdout)
t=open(P).read();T=json.loads(t[t.index('=')+1:].strip().rstrip(';'));SR=8000;H=80
def wgt(x):return len(x)+(6 if re.search(r'[.!?:]$',x) else 3)
long=0;far=[]
for id in T:
    if sys.argv[1:] and id not in sys.argv[1:]:continue
    f=R+f"/audio/film-{id}-{T[id]['h']}.mp3"
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-']),np.int16).astype(np.float32)/32768
    n=len(x)//H;db=20*np.log10(np.sqrt((x[:n*H].reshape(n,H)**2).mean(1))+1e-6);C=[]
    for k,S in enumerate(CUT[id]):
        ck=[]
        for i,L in enumerate(S):
            long=max(long,max(map(len,L)))
            if len(L)<2:ck.append([0]);continue
            s0=T[id]['s'][k][i];e0=T[id]['e'][k][i];d=db[int(s0*100):int(e0*100)];th=np.percentile(d,75)-24;q=d<th;G=[];j=0
            while j<len(q):
                if q[j]:
                    m=j
                    while m<len(q) and q[m]:m+=1
                    if m-j>=5 and j>8 and m<len(q)-8:G.append((j/100,m/100))
                    j=m
                else:j+=1
            w=[wgt(y) for y in L];tot=sum(w);est=[sum(w[:z])/tot*(e0-s0) for z in range(1,len(L))]
            # each boundary takes a pause (in order), or its estimated time
            best={(-1,0.0):(0,[])}
            for z,y in enumerate(est):
                full=bool(re.search(r'[.!?:,;]$',L[z]));nb={}
                for (g0,last),(c,o) in best.items():
                    opt=[(abs(y-last)*0+1.3,g0,y)] if y>last+.4 else [(9,g0,last+.5)]
                    for g in range(g0+1,len(G)):
                        a1,b1=G[g];dd=abs(b1-y)
                        if dd>2.2 or b1<last+.4:continue
                        opt.append((dd-(1.6 if full else .5)*min(.5,b1-a1),g,b1))
                    for cc,g,v in opt:
                        key=(g,round(v,2));c2=c+cc
                        if key not in nb or nb[key][0]>c2:nb[key]=(c2,o+[v])
                best=dict(sorted(nb.items(),key=lambda r:r[1][0])[:40])
            o=min(best.values())[1];far+=[abs(p-q1) for p,q1 in zip(o,est)];ck.append([0]+[round(max(.1,v-.08),2) for v in o])
        C.append(ck)
    T[id]['c']=C
open(P,'w').write('/* made by tools/films.py and tools/subs.py */window.FILM_TIMES='+json.dumps(T,separators=(',',':'))+';\n')
print('longest part',long,'letters; mean distance from the estimate',round(float(np.mean(far)),2),'s, 95%',round(float(np.percentile(far,95)),2))
