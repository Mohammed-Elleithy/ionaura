#!/usr/bin/env python3
"""Voice and times for the films. Reads the words from film_*.js, speaks each sentence slowly with a pause after it (Kokoro voice, Apache 2.0, computer-made),
writes audio/film-<id>.mp3 and films/times.js. Only films whose words or pauses changed are made again.  tools/films.py [id ...]"""
import sys,os,json,re,subprocess,hashlib,glob,numpy as np,soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=24000;LEAD,GAP,HOLD=.8,.5,1.8
# the words come from tools/filmlist.js
F=json.loads(subprocess.run(['node',R+'/tools/filmlist.js'],capture_output=True,text=True,check=True).stdout)
P=R+'/films/times.js';os.makedirs(R+'/films',exist_ok=True)
old=json.loads(open(P).read().split("FILM_TIMES=",1)[1].rstrip(';\n')) if os.path.exists(P) else {}
def spoken(s):
    s=re.sub(r'\{([^/}]*)/([^}]*)\}',r'\2',s);return re.sub(r'\s+',' ',s.replace('–',' ').replace('×',' times ')).strip()
sys.path.insert(0,os.path.join(R,'tools'));import voice
def say(k,y):
    P=[p for p in re.split(r'(?<=[.!?:])\s+(?=[A-Z])',spoken(y)) if p];o=[]
    for i,p in enumerate(P):
        o.append(voice.one(k,p))
        if i<len(P)-1:o.append(np.zeros(int(.36*SR),np.float32))
    return np.concatenate(o)
# films with the new, more natural voice (tools/voice2.py): the whole piece between two | marks is spoken in one breath
NEW=set(['forces','waves','work','wire','circuits','motor','heat','universe','nucleus','water','salt','count','ions','energy','rate','acid','table','metals','air','carbon','detective','cell','root','food','enzyme','leaf','gut','blood','immune','lungs','nerves','repro','genes','evolution','cycle','nature'])
k=None
for id,S in F.items():
    h=hashlib.md5(json.dumps([S,LEAD,GAP,HOLD,voice.SPEED,('v2-2' if id=='forces' else 'v2-1') if id in NEW else voice.ver(id)]).encode()).hexdigest()[:10]
    if sys.argv[1:] and id not in sys.argv[1:]:continue
    if old.get(id,{}).get('h')==h and os.path.exists(R+f'/audio/film-{id}-{h}.mp3'):continue
    if id in NEW:import voice2
    elif k is None:k=voice.engine()
    A=[];p=0;at=[];st=[];en=[]
    def z(s):
        global p;n=int(s*SR);A.append(np.zeros(n,np.float32));p+=n
    for s in S:
        at.append(round(p/SR,2));z(s.get('lead') or LEAD);a1=[];e1=[]
        for y in [y.strip() for y in s['say'].split('|') if y.strip()]:
            a=voice2.say(spoken(y)) if id in NEW else say(k,y);a1.append(round(p/SR,2));A.append(a);p+=len(a);e1.append(round(p/SR,2));z(.75 if id in NEW else GAP)
        z(s['hold']*.85 if s.get('hold') is not None else HOLD);st.append(a1);en.append(e1)
    w=np.concatenate(A);w=w/max(.01,np.abs(w).max())*.9;sf.write(f'/tmp/tts/film-{id}.wav',w,SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/tts/film-{id}.wav','-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','40k',R+f'/audio/film-{id}-{h}.mp3'],check=True)
    for q in glob.glob(R+f'/audio/film-{id}*.mp3'):
        if not q.endswith(f'-{h}.mp3') and __import__("time").time()-os.path.getmtime(q)>4*86400:os.remove(q) # an open page may still use the older sound: keep it for 4 days
    old[id]={'h':h,'d':round(p/SR,2),'at':at,'s':st,'e':en}
    # another program may have written the file in the meantime: change only this film
    now=json.loads(open(P).read().split('FILM_TIMES=',1)[1].rstrip(';\n')) if os.path.exists(P) else {};now[id]=old[id];now={i:now[i] for i in F if i in now}
    open(P,'w').write('/* made by tools/films.py */window.FILM_TIMES='+json.dumps(now,separators=(',',':'))+';\n')
    print(id,round(p/SR),'s','fixed endings',voice.clean.n,flush=True)
subprocess.run([sys.executable,R+'/tools/subs.py']+sys.argv[1:],check=True) # the subtitles, in parts of two lines
