# iso.py off id=N ... : unfinished films get their published LIST line and sound times back, and their film_vN.js is not published; iso.py on: put the new ones back
import sys,subprocess,json,re
R='/home/claude/ionaura/';ex=R+'.git/info/exclude';P=R+'films/times.js'
def line(t,i):
    return re.search(r"^\['%s',.*$"%i,t,re.M).group(0)
rd=lambda t:json.loads(t.split('FILM_TIMES=',1)[1].rstrip(';\n'))
def wr(d):open(P,'w').write('/* made by tools/films.py */window.FILM_TIMES='+json.dumps(d,separators=(',',':'))+';\n')
show=lambda f:subprocess.run(['git','-C',R,'show','HEAD:'+f],capture_output=True,text=True).stdout
f=open(R+'film.js').read();T=rd(open(P).read())
if sys.argv[1]=='off':
    old=show('film.js');oT=rd(show('films/times.js'));sv={};st={}
    for a in sys.argv[2:]:
        i,n=a.split('=');sv[i]=line(f,i);f=f.replace(sv[i],line(old,i));open(ex,'a').write(f'film_v{n}.js\n')
        if T[i]['h']!=oT[i]['h']:st[i]=T[i];T[i]=oT[i]
        if subprocess.run(['git','-C',R,'cat-file','-e',f'HEAD:film_v{n}.js'],capture_output=True).returncode==0:import shutil;shutil.copy(R+f'film_v{n}.js',f'/tmp/keep_v{n}.js');subprocess.run(['git','-C',R,'checkout','-q','HEAD','--',f'film_v{n}.js'])
        subprocess.run('git checkout HEAD -- '+' '.join(x for x in subprocess.run(['git','-C',R,'ls-tree','--name-only','HEAD','audio/'],capture_output=True,text=True).stdout.split() if re.match(r'audio/film-%s-(m-)?%s'%(i,oT[i]['h']),x)),shell=True,cwd=R)
    json.dump([sv,st],open('/tmp/iso.json','w'))
else:
    sv,st=json.load(open('/tmp/iso.json'));oT=rd(show('films/times.js'))
    for i,l in sv.items():f=f.replace(line(f,i),l)
    import glob,os,shutil
    for k in glob.glob('/tmp/keep_v*.js'):shutil.move(k,R+'film_'+os.path.basename(k)[5:])
    for i,l in st.items():
        if T[i]['h']==oT[i]['h']:T[i]=l
    t=open(ex).read();open(ex,'w').write(re.sub(r'film_v[g\d]+\.js\n','',t))
open(R+'film.js','w').write(f);wr(T)
