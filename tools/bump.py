#!/usr/bin/env python3
"""Add a version stamp to every local script in index.html so browsers always load matching files after an update."""
import re,time,sys
p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
v=time.strftime('%Y%m%d%H%M')
if p=='index.html':
    import subprocess,os
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'aura_overrides.py')])
s=open(p).read()
s=re.sub(r'<script src="((?!https?:)[^"?]+)(\?v=\d+)?"',lambda m:f'<script src="{m.group(1)}?v={v}"',s)
s=re.sub(r'(<link rel="stylesheet" href="(?!https?:)[^"?]+)(\?v=\d+)?"',lambda m:f'{m.group(1)}?v={v}"',s)
open(p,'w').write(s);print('version',v)
if p=='index.html':
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_demo.py')])
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'embed.py')])
