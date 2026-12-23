#!/usr/bin/env python3
"""Voice and times for the films. Reads the words from film_*.js, speaks each sentence slowly with a pause after it (Kokoro voice, Apache 2.0, computer-made),
writes audio/film-<id>.mp3 and films/times.js. Only films whose words or pauses changed are made again.  tools/films.py [id ...]"""
import sys,os,json,re,subprocess,hashlib,glob,numpy as np,soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=24000;LEAD,GAP,HOLD=.9,.85,2.0
js="const F={};global.IonFilm={add:(i,d)=>F[i]=d.shots.map(s=>({say:s.say||'',hold:s.hold,lead:s.lead}))};global.window=global;for(const f of %s)require(f);console.log(JSON.stringify(F))"%json.dumps(sorted(glob.glob(R+'/film_*.js')))
F=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout)
P=R+'/films/times.js';os.makedirs(R+'/films',exist_ok=True)
old=json.loads(open(P).read().split("FILM_TIMES=",1)[1].rstrip(';\n')) if os.path.exists(P) else {}
def spoken(s):
    s=re.sub(r'\{([^/}]*)/([^}]*)\}',r'\2',s);return re.sub(r'\s+',' ',s.replace('–',' ').replace('×',' times ')).strip()
def trim(a,th=.006):
    i=np.where(np.abs(a)>th)[0];return a if not len(i) else a[max(0,i[0]-500):min(len(a),i[-1]+2200)]
k=None
for id,S in F.items():
    h=hashlib.md5(json.dumps([S,LEAD,GAP,HOLD]).encode()).hexdigest()[:10]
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
            a=trim(k.create(spoken(y),voice='bf_emma',speed=.84,lang='en-gb')[0]);a1.append(round(p/SR,2));A.append(a);p+=len(a);e1.append(round(p/SR,2));z(GAP)
        z(s['hold'] if s.get('hold') is not None else HOLD);st.append(a1);en.append(e1)
    w=np.concatenate(A);w=w/max(.01,np.abs(w).max())*.9;sf.write('/tmp/tts/film.wav',w,SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/film.wav','-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','40k',R+f'/audio/film-{id}.mp3'],check=True)
    old[id]={'h':h,'d':round(p/SR,2),'at':at,'s':st,'e':en};print(id,round(p/SR),'s',flush=True)
old={i:old[i] for i in F if i in old}
open(P,'w').write('/* made by tools/films.py */window.FILM_TIMES='+json.dumps(old,separators=(',',':'))+';\n')
