# many.sh "id parts" "id parts" ... -> /tmp/film.png
n=0;L="";for a in "$@"; do set -- $a; n=$((n+1)); bash /tmp/sh.sh $1 "$2" 1000x370 | tail -1|cut -c1-150; cp /tmp/film.png /tmp/mm$n.png; L="$L /tmp/mm$n.png"; done
python3 - $L <<'P'
import sys
from PIL import Image
T=[];
for f in sys.argv[1:]:
    I=Image.open(f).convert('RGB'); 
    k=620 if I.width==1860 else 1000;h=229 if k==620 else 370
    for y in range(0,I.height-h+1,h):
        for x in range(0,I.width-k+1,k):
            t=I.crop((x,y,x+k,y+h))
            if t.getbbox(): T.append(t.resize((620,229)))
o=Image.new('RGB',(1860,229*((len(T)+2)//3)))
for i,t in enumerate(T):o.paste(t,(i%3*620,i//3*229))
o.save('/tmp/film.png')
P
