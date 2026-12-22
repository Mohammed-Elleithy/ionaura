# Registers a new chapter everywhere it is needed and writes its question_bank migration.
# usage: python3 tools/register.py <id> <id of the chapter before it> <migration number>
import re,subprocess,sys
cid,prev,n=sys.argv[1:4]
def sub(p,a,b):
    s=open(p).read()
    if b in s: return
    assert a in s,(p,a); open(p,'w').write(s.replace(a,b,1))
s=open('index.html').read()
if f'chapters/{cid}.js' not in s:
    m=re.search(rf'<script src="chapters/{prev}\.js\?v=(\d+)"></script>',s)
    open('index.html','w').write(s.replace(m.group(0),m.group(0)+f'\n<script src="chapters/{cid}.js?v={m.group(1)}"></script>',1))
sub('tools/bank.js',f"'{prev}'",f"'{prev}','{cid}'")
s=open('tests/run.sh').read()
if not re.search(rf'for ch in [^;]*\b{cid}\b',s): open('tests/run.sh','w').write(re.sub(rf'(for ch in [^;]*\b{prev})\b',rf'\1 {cid}',s,count=1))
print(subprocess.run(['node','tools/guides.js','.'],capture_output=True,text=True).stdout.strip()[-120:])
o=subprocess.run(['node','tools/bank.js'],capture_output=True,text=True).stdout
r=[l.rstrip().rstrip(',;') for l in o.split('\n') if l.startswith(f"('{cid}'")]
open(f'migration_v{n}.sql','w').write(f"-- v{n}: question bank rows for {cid.upper()}\ndelete from public.question_bank where chapter='{cid}';\ninsert into public.question_bank(chapter,qid,marks,kind,min_ms) values\n"+',\n'.join(r)+';\n')
print(cid,'rows',len(r))
