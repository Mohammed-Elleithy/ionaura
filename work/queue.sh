cd /home/claude/ionaura
while pgrep -f "tools/films.py blood" >/dev/null; do sleep 5; done
for id in immune lungs nerves water salt count ions energy rate acid table metals air carbon detective $(cat /tmp/queue.more 2>/dev/null); do python3 tools/films.py $id > /tmp/recq_$id.log 2>&1; echo "$id $(date)" >> /tmp/queue.done; done
