(cd /home/claude/ionaura; exec python3 -m http.server 8099 >/dev/null 2>&1) & SRV=$!; trap "kill $SRV 2>/dev/null" EXIT; sleep .7
# sh.sh ID PARTS [size]  -> /tmp/film.png
rm -f /tmp/film.png; cd /home/claude/ionaura; timeout 580 python3 /tmp/tt/film0.py $1 "$2" ${3:-1100x420} 2>&1 | grep -v "^ \+at\|^[0-9]*$" | cut -c1-200
