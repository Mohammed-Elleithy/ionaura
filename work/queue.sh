# records the films in /tmp/queue.list one after another (add or move lines at any time)
cd /home/claude/ionaura
while true; do while pgrep -f "tools/films.py immune" >/dev/null; do sleep 4; done
id=$(head -1 /tmp/queue.list); [ -z "$id" ] && { sleep 10; continue; }; sed -i 1d /tmp/queue.list
python3 tools/films.py $id > /tmp/recq_$id.log 2>&1; echo "$id $(date)" >> /tmp/queue.done; done
