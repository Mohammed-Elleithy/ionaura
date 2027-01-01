# gap.py : makes the end of a gap file. G=[(index, "shot"), ...]
def gap(nn,fid,G,mod=''):
    by={}
    for i,s in G: by.setdefault(i,[]).append(s)
    t="/* ---------- new scenes, and where they go ---------- */\nconst em=s=>'<em class=\"a\">'+s+'</em>',bd=(j,h,calc)=>({j,h,calc});\nconst sh=["+",\n".join("[%d,%s]"%(i,",\n".join(s.strip() for s in L)) for i,L in sorted(by.items()))+"];\nconst d=IonFilm.F."+fid+";if(!d||d.gap)return;d.gap=1;"+mod+"Object.assign(d.worlds,worlds);d.shots=d.shots.flatMap((s,i)=>[...sh.filter(a=>a[0]===i).flatMap(a=>a.slice(1)),s]);})();\n"
    open('/tmp/v%ss.js'%nn,'w').write(t)
