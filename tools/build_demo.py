#!/usr/bin/env python3
"""Build /demo/: a copy of the app that runs on made-up data saved only in the visitor's browser (no sign-up, no database)."""
import os,re,shutil,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=os.path.join(R,'demo')
shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
for f in ['app.js','calc.js','quick.js','quick.css','card.js','card.css','calq.js','engine.js','backend.js','practicals.js','labsteps.js','paper6.js','labfix.js','m3d.js','vid.js','film.js','body.js','film.css','ten.js','words.js','vid.css','m3d.css','m3d_b.js','m3d_c.js','m3d_p.js','help.js','papers.css','papers.js','polls.js','pwa.js','bench.js','calendar.js','study.js','simlabs.js','smart.js','mark.js','planner.js','classroom.js','lesson.js']+[os.path.basename(x) for x in glob.glob(os.path.join(R,'i18n*.js'))+glob.glob(os.path.join(R,'film_*.js'))]:
    if os.path.exists(os.path.join(R,f)):shutil.copy(os.path.join(R,f),D)
for d in ['chapters','vendor','img','lessons','films']:
    if os.path.isdir(os.path.join(R,d)):shutil.copytree(os.path.join(R,d),os.path.join(D,d))
c=open(os.path.join(R,'config.js')).read()
c=re.sub(r'supabaseUrl: "[^"]*"','supabaseUrl: "YOUR-URL"',c);c=re.sub(r'supabaseAnonKey: "[^"]*"','supabaseAnonKey: ""',c)
open(os.path.join(D,'config.js'),'w').write(c)
h=open(os.path.join(R,'index.html')).read()
h=h.replace('<head>','<head><meta name="robots" content="noindex">',1)
h=re.sub(r'<link rel="canonical"[^>]*>','',h)
h=h.replace('<link rel="manifest" href="/manifest.webmanifest">','')
h=re.sub(r'href="((?:about|contact|faq|features|privacy|schools|status|terms|trust)\.html|guides/)"',r'href="/\1"',h)  # public pages live one level up
open(os.path.join(D,'index.html'),'w').write(h)
print('demo built')
