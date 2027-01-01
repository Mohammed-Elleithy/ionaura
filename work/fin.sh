(cd /home/claude/ionaura; exec python3 -m http.server 8099 >/dev/null 2>&1) & SRV=$!; trap "kill $SRV 2>/dev/null" EXIT; sleep .7
# fin.sh ID "k:p" (cover)  : music, clean old sound, late cards, cover picture
cd /home/claude/ionaura; timeout 400 python3 tools/score2.py $1 2>&1 | tail -1; H=$(grep -o "\"$1\":{\"h\":\"[^\"]*" films/times.js | sed 's/.*"//'); for f in audio/film-$1-*; do case $f in *$H*) ;; *) rm -f $f;; esac; done; ls audio/film-$1*; node /tmp/bdt2.js $1 | tail; THUMB=1 timeout 200 python3 /tmp/tt/film0.py $1 "$2" 960x540 | tail -1; python3 -c "
from PIL import Image
Image.open('/tmp/film.png').convert('RGB').resize((480,270),Image.LANCZOS).save('img/film/$1.webp',quality=82)"
