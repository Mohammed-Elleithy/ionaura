cd /home/claude/ionaura; python3 /tmp/mkp.py >/dev/null; mapfile -t A < <(bash /tmp/after.sh "$@"); bash /tmp/many.sh "${A[@]}" >/dev/null; rm -f /tmp/pg*.png; python3 -c "
from PIL import Image
I=Image.open('/tmp/film.png');h=229*12
n=(I.height+h-1)//h
for i in range(n):I.crop((0,i*h,1860,min(I.height,(i+1)*h))).save(f'/tmp/pg{i}.png')
print(n,I.size)"
