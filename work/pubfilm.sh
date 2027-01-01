# pubfilm.sh "message" [unfinished id=N ...]
cd /home/claude/ionaura; m="$1"; shift
python3 /tmp/iso.py off "$@"
node tools/guides.js . >/dev/null; rm -f _f.html
# films.py is still running: publish the word list only for finished films
bash /tmp/pub.sh "$m"
for t in t144 t146 t147 t152; do echo "== $t"; python3 tests/$t.py 2>&1 | tail -2; done
python3 /tmp/iso.py on
