#!/usr/bin/env python3
"""Listens to the finished films and lessons (speech recognition) and compares every sentence with the text. Shows sentences whose last two words are different or where many words are missing.  tools/listen.py film:gut lesson:b5-test ..."""
import sys,re,os,json,subprocess,glob,numpy as np
sys.path.insert(0,'/tmp/asr');R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R+'/tools');import asr,voice
def pcm(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ar','24000','-ac','1','-'],capture_output=True).stdout,np.float32)
def sp(s):s=re.sub(r'\{([^/}]*)/([^}]*)\}',r'\2',s);return re.sub(r'\s+',' ',s.replace('–',' ').replace('×',' times ')).strip()
T=json.loads(open(R+'/films/times.js').read().split('FILM_TIMES=',1)[1].rstrip(';\n'));F=json.loads(subprocess.run(['node',R+'/tools/filmlist.js'],capture_output=True,text=True).stdout)
def cmp(tag,txt,a):
    h=asr.hear(a);w,g=voice.words(txt),voice.words(h);k=''.join(w[-2:])==''.join(g[-2:]) or w[-1:]==g[-1:];miss=sum(1 for x in w if x not in g)
    if not k or miss>max(2,len(w)*.25):print(tag,'|',txt[-70:],'| heard |',h[-70:],flush=True);return 1
    return 0
n=b=0
for q in sys.argv[1:]:
    t,i=q.split(':')
    if t=='film':
        v=T[i];a=pcm(glob.glob(f"{R}/audio/film-{i}-{v['h']}.mp3")[0])
        for k,s in enumerate(F[i]):
            for j,y in enumerate([y.strip() for y in s['say'].split('|') if y.strip()]):
                n+=1;b+=cmp(f'{i} {k}.{j} {v["s"][k][j]}',sp(y),a[int((v['s'][k][j]-.05)*24000):int((v['e'][k][j]+.1)*24000)])
print('listened to',n,'sentences,',b,'to check')
