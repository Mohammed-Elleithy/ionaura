cd /home/claude/ionaura; for i in "$@"; do timeout 280 python3 /tmp/tt/fit.py $i 1050x630 2>&1 | tail -1 | cut -c1-60; done
