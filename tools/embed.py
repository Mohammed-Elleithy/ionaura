#!/usr/bin/env python3
"""Build embed.html: one lesson (#vid-b7~heart) or one 3D model (#m3d-heart) on a page of its own, without a login. For the public guides, the front page, school websites, Google Classroom and Teams."""
import os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(os.path.join(R,'index.html'),encoding='utf8').read()
v=(re.search(r'vid\.js\?v=(\d+)',h) or [0,'1'])[1]
css='\n'.join(re.findall(r'<style>(.*?)</style>',h,re.S))
font=re.search(r'<link href="https://fonts\.googleapis[^>]*>',h).group(0)
t=open(os.path.join(R,'tools','embed.tpl.html'),encoding='utf8').read()
open(os.path.join(R,'embed.html'),'w',encoding='utf8').write(t.replace('{{CSS}}',css).replace('{{FONT}}',font).replace('{{V}}',v))
print('embed built')
