#!/usr/bin/env python3
"""Add a version stamp to every local script in index.html so browsers always load matching files after an update."""
import re,time,sys
p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
v=time.strftime('%Y%m%d%H%M')
s=open(p).read()
s=re.sub(r'<script src="((?!https?:)[^"?]+)(\?v=\d+)?"',lambda m:f'<script src="{m.group(1)}?v={v}"',s)
open(p,'w').write(s);print('version',v)
