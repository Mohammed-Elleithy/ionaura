"""Builds dark 'Aura look' versions of every CSS rule in index.html that hard-codes a light background
(or dark text), so pages look right on the night background. Figures, QR codes and print-only styles keep their light look.
Run: python3 tools/aura_overrides.py  -> rewrites the block between /*AURA-AUTO*/ markers in index.html."""
import re,colorsys
F='index.html';h=open(F).read()
css=''.join(re.findall(r'<style[^>]*>(.*?)</style>',h,re.S))
css=re.sub(r'/\*AURA-AUTO\*/.*?/\*AURA-AUTO-END\*/','',css,flags=re.S)
# drop print blocks
def strip_media(s):
    out='';i=0
    while True:
        m=re.search(r'@media[^{]*print[^{]*\{',s[i:])
        if not m: out+=s[i:];break
        out+=s[i:i+m.start()];j=i+m.end();d=1
        while d and j<len(s):
            d+= {'{':1,'}':-1}.get(s[j],0);j+=1
        i=j
    return out
css=strip_media(css)
SKIP=re.compile(r'look-aura|gfig|qr|g2code|svg|canvas|print|\.art|figure|\.fig|\.sim|\.gl\b|section\.gl|\.g2|gopt|gchip|gm2c|\.pd|\.blk|\.chip|dchip|hkt|\.sea|cres|g2note|g2fz|upg|\.chest|\.ion|mutagen|kbd|\.swatch|\.dot\b|::-webkit|:root|\[data-theme|@keyframes|\bhtml\b|\bbody\b|\.top\b|\.au\b|\.brand|\.xcta|\.tile|\.tic|\.btn\.p|\.btn\.g|\.hero|\.deep|\.auth\b|\.slide|\.deck|\.pres|\.proj|\.full|\.seg\b|gbar|atm2|\.vis\b|draw|\.pad\b|option|\.lb \.rk')
def hexrgb(x):
    x=x.lstrip('#')
    if len(x)==3: x=''.join(c*2 for c in x)
    return tuple(int(x[i:i+2],16)/255 for i in (0,2,4))
def lum(c): return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
rules=re.findall(r'([^{}@]+)\{([^{}]*)\}',css)
out=[]
for sel,body in rules:
    sel=sel.strip()
    if not sel or SKIP.search(sel) or sel.startswith('from') or sel.startswith('to') or re.match(r'^\d',sel): continue
    decl=[]
    m=re.search(r'background(?:-color)?\s*:\s*(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))(?![0-9a-fA-F])',body)
    if m:
        c=hexrgb(m.group(1));L=lum(c)
        if L>0.78:
            hh,ll,ss=colorsys.rgb_to_hls(*c)
            if ss<0.25 or ll>0.97 and ss<0.5: decl.append('background:rgba(255,255,255,.06)')
            else:
                r,g,bb=colorsys.hls_to_rgb(hh,0.55,min(1,ss*0.9+0.2))
                decl.append(f'background:rgba({int(r*255)},{int(g*255)},{int(bb*255)},.16)')
    m2=re.search(r'(?<![-\w])color\s*:\s*(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))(?![0-9a-fA-F])',body)
    if m2 and lum(hexrgb(m2.group(1)))<0.28: decl.append('color:var(--ink)')
    m3=re.search(r'border(?:-color)?\s*:[^;]*?(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))(?![0-9a-fA-F])',body)
    if decl and m3 and lum(hexrgb(m3.group(1)))>0.6: decl.append('border-color:rgba(255,255,255,.18)')
    if decl:
        sels=','.join('html.look-aura '+s.strip() for s in sel.split(',') if s.strip())
        out.append(sels+'{'+';'.join(decl)+'}')
block='/*AURA-AUTO*/\n'+'\n'.join(dict.fromkeys(out))+'\n/*AURA-AUTO-END*/'
if '/*AURA-AUTO*/' in h: h=re.sub(r'/\*AURA-AUTO\*/.*?/\*AURA-AUTO-END\*/',lambda m:block,h,flags=re.S)
else: h=h.replace('/* ===== "Aura" look',block+'\n/* ===== "Aura" look',1)
open(F,'w').write(h);print(len(out),'override rules')
