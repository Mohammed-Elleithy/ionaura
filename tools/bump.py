#!/usr/bin/env python3
"""Add a version stamp to every local script in index.html so browsers always load matching files after an update."""
import re,time,sys
# never publish a file that still has the leftovers of an unfinished merge (this happened on 26 Dec 2026)
import subprocess as _sp,sys as _sys
_bad=_sp.run(['git','grep','-lE','^(<<<<<<<|>>>>>>>) '],capture_output=True,text=True).stdout.split()
if _bad:_sys.exit('STOP: unfinished merge in '+', '.join(_bad))

p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
v=time.strftime('%Y%m%d%H%M')
if p=='index.html':
    import subprocess,os
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'aura_overrides.py')])
s=open(p).read()
if p=='index.html':
    # Two chats publish this site. If an old copy of index.html is saved over a newer one, scripts disappear without a sound (calc.js, 24 Dec 2026).
    MUST=[('calc.js','engine.js'),('quick.js','app.js'),('card.js','app.js'),('calq.js','quick.js')]  # (file, load it before this one). Add every new shared file here.
    for f,before in MUST:
        if f'src="{f}' not in s:
            s=re.sub(r'(<script src="'+re.escape(before)+')',f'<script src="{f}"></script>\n\\1',s,count=1);print('PUT BACK: index.html had lost',f)
s=re.sub(r'<script src="((?!https?:)[^"?]+)(\?v=\d+)?"',lambda m:f'<script src="{m.group(1)}?v={v}"',s)
s=re.sub(r'(<link rel="stylesheet" href="(?!https?:)[^"?]+)(\?v=\d+)?"',lambda m:f'{m.group(1)}?v={v}"',s)
open(p,'w').write(s);print('version',v)
if p=='index.html':
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_demo.py')])
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'embed.py')])
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'sample_report.py')],check=True)
