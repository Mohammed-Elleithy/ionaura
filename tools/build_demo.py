#!/usr/bin/env python3
"""Build /demo/: a copy of the app that runs on made-up data saved only in the visitor's browser (no sign-up, no database)."""
import os,re,shutil,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=os.path.join(R,'demo')
shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
for f in ['app.js','engine.js','backend.js','practicals.js','paper6.js','help.js','papers.css','papers.js','polls.js','pwa.js','bench.js','calendar.js','study.js']+[os.path.basename(x) for x in glob.glob(os.path.join(R,'i18n*.js'))]:
    shutil.copy(os.path.join(R,f),D)
for d in ['chapters','vendor','img']:
    if os.path.isdir(os.path.join(R,d)):shutil.copytree(os.path.join(R,d),os.path.join(D,d))
c=open(os.path.join(R,'config.js')).read()
c=re.sub(r'supabaseUrl: "[^"]*"','supabaseUrl: "YOUR-URL"',c);c=re.sub(r'supabaseAnonKey: "[^"]*"','supabaseAnonKey: ""',c)
open(os.path.join(D,'config.js'),'w').write(c)
h=open(os.path.join(R,'index.html')).read()
h=h.replace('<head>','<head><meta name="robots" content="noindex">',1)
h=re.sub(r'<link rel="canonical"[^>]*>','',h)
h=h.replace('<link rel="manifest" href="/manifest.webmanifest">','')
import sys;sys.path.insert(0,os.path.join(R,'tools'))
from expand import expand
h=expand(h,'lessons')
open(os.path.join(D,'index.html'),'w').write(h)
print('demo built')
