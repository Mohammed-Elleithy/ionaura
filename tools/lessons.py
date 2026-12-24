#!/usr/bin/env python3
"""Build lessons/<chapter>.js and lessons/index.js from the lesson scripts (kept outside the repo in work/vid) and the timing files of the recorded narration."""
import sys,os,json,re,shutil
sys.path.insert(0,'/home/claude/work/vid');from lib import *
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import voice
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A='/home/claude/work/vid/audio2/';os.makedirs(R+'/lessons',exist_ok=True);os.makedirs(R+'/audio',exist_ok=True)
D={};I={};miss=[];KEEP=set()
for key,title,B in load():
    c,s=key.split('/');f=A+key.replace('/','-');T=[]
    if os.path.exists(f+'.json'):
        j=json.load(open(f+'.json'));t=[spoken(b[1]) for b in B];import hashlib
        if j['h']!=hashlib.md5(('|'.join(t)+'#%d'%voice.ver(key)).encode()).hexdigest()[:10]:j=None
    else:j=None
    if not j:
        miss.append(key);at=[];p=.25
        for b in B:at.append(round(p,2));p+=len(b[1])/14.2+.6
        j={'h':'0','at':at,'d':round(p,2)}
        if '--only' in sys.argv:continue
    else:
        g=R+'/audio/'+key.replace('/','-')+'-'+j['h']+'.mp3';KEEP.add(os.path.basename(g))
        if not os.path.exists(g):shutil.copy(f+'.mp3',g)
    D.setdefault(c,{})[s]={'b':[[shown(b[0].lstrip('+')),shown(b[1]),b[2]]+([1] if b[0][0]=='+' else []) for b in B],'at':j['at'],'d':j['d'],'h':j['h'],**({'c':j['c']} if 'c' in j else {})}
    I[key]=[title,round(j['d'])]
for c in D:open(f'{R}/lessons/{c}.js','w',encoding='utf8').write('(window.LESSON_DATA=window.LESSON_DATA||{})'+json.dumps([c])+'='+json.dumps(D[c],ensure_ascii=False,separators=(',',':'))+';\n')
open(R+'/lessons/index.js','w',encoding='utf8').write('window.LESSON_INDEX='+json.dumps(I,ensure_ascii=False,separators=(',',':'))+';\n')
if not miss:
    for q in os.listdir(R+'/audio'):
        if q[0] in 'bcp' and q not in KEEP:os.remove(R+'/audio/'+q)
print(len(I),'lessons,',len(miss),'without sound yet, total min',round(sum(v[1] for v in I.values())/60))
# subtitles in Portuguese and Spanish: work/vid/sub/pt*.txt and es*.txt, one line for each scene
import glob
for g in('pt','es'):
    S={};k=''
    for f in sorted(glob.glob('/home/claude/work/vid/sub/'+g+'[0-9]*.txt')):
        for l in open(f,encoding='utf8').read().split('\n'):
            if l.startswith('@'):k=l[1:].strip();S[k]=[]
            elif l.strip():S[k].append(re.sub(r'(\d)\.(\d)',r'\1,\2',re.sub(r'(?<=\d) (?=000\b)','\u00a0',l.strip())))
    os.makedirs(R+'/lessons/'+g,exist_ok=True);n=0
    for c in D:
        o={s:S[c+'/'+s] for s in D[c] if len(S.get(c+'/'+s,[]))==len(D[c][s]['b'])};n+=len(o)
        for s in D[c]:
            if s not in o:print('no',g,'subtitles for',c,s)
        open(f'{R}/lessons/{g}/{c}.js','w',encoding='utf8').write('(window.LESSON_SUB=window.LESSON_SUB||{})'+json.dumps([g+'/'+c])+'='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';\n')
    print(n,'lessons with',g,'subtitles')
