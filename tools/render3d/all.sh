cd /home/claude/work/b4; for k in $3; do timeout 900 /tmp/bl/bin/python sc.py $k $1 $2 2>&1 | grep -A3 -i "error\|Traceback" | tail -6; done
