#!/usr/bin/env python3
"""Write lessons/words.js (science words in English, Portuguese and Spanish) from tools/lesson_scripts/gloss.txt."""
import os,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));G={};c=''
for l in open(R+'/tools/lesson_scripts/gloss.txt',encoding='utf8').read().split('\n'):
    if l.startswith('@'):c=l[1:];G[c]=[]
    elif l:a=l.split('|');assert len(a)==3,l;G[c].append(a)
open(R+'/lessons/words.js','w',encoding='utf8').write('window.GLOSS='+json.dumps(G,ensure_ascii=False,separators=(',',':'))+';\n');print(sum(map(len,G.values())),'words')
