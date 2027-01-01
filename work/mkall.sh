# builds all film files again, without pictures. dir/tm.json = measured times
m(){ cd /tmp; python3 $2/s1.py; [ -f $2/tm.json ] && python3 -c "
p='/tmp/v$1s.js';s=open(p).read();assert 'const TM={};' in s;open(p,'w').write(s.replace('const TM={};','const TM='+open('$2/tm.json').read()+';'))"; python3 shake.py $1 $2 >/dev/null; cat /tmp/v$1h.js /tmp/v$1w.js /tmp/v$1s.js > /home/claude/ionaura/film_v$1.js; cd /home/claude/ionaura; node --check film_v$1.js || echo BAD $1; node /tmp/chk.js $3 | head -3; }
for a in "$@"; do m ${a//:/ }; done
