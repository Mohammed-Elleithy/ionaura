(cd /home/claude/ionaura; exec python3 -m http.server 8099 >/dev/null 2>&1) & SRV=$!; trap "kill $SRV 2>/dev/null" EXIT; sleep .7
# t.sh ID NN PARTS  (v NN h/w/x)
rm -f /tmp/film.png; cd /home/claude/ionaura; cat /tmp/v$2h.js /tmp/v$2w.js /tmp/v$2$4.js > film_v$2.js; node --check film_v$2.js || exit 1; node /tmp/chk.js $1
timeout 580 python3 /tmp/tt/film0.py $1 "$3" ${5:-1100x420} 2>&1 | grep -v "^ \+at\|^[0-9]*$" | cut -c1-900
