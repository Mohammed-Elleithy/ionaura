import json,os
# gap.py : makes the end of a gap file. G=[(index, "shot"), ...]
def cards(nn):
    # silent word cards on older scenes: /tmp/cards.json {pack:[[text of the scene, sentence group, seconds, word, meaning]]}
    L=json.load(open('/tmp/cards.json')).get(nn,[]) if os.path.exists('/tmp/cards.json') else []
    if not L:return ''
    return json.dumps(L,ensure_ascii=False)+".forEach(([r,j,t,w,m])=>{const q=d.shots.find(s=>new RegExp(r).test(s.say));if(q&&!(q.wd||[]).some(a=>j>=a[0]&&j<=a[1]))q.wd=[...(q.wd||[]),[j,j,t,w,m]];});"
def gap(nn,fid,G,mod=''):
    by={}
    for i,s in G: by.setdefault(i,[]).append(s)
    t="/* ---------- new scenes, and where they go ---------- */\nconst em=s=>'<em class=\"a\">'+s+'</em>',bd=(j,h,calc)=>({j,h,calc});\nconst sh=["+",\n".join("[%d,%s]"%(i,",\n".join(s.strip() for s in L)) for i,L in sorted(by.items()))+"];\nconst d=IonFilm.F."+fid+";if(!d||d.gap)return;d.gap=1;"+mod+"Object.assign(d.worlds,worlds);sh.forEach(a=>a.slice(1).forEach(q=>q.gp=1));d.shots=d.shots.flatMap((s,i)=>[...sh.filter(a=>a[0]===i).flatMap(a=>a.slice(1)),s]);"+cards(nn)+"const TM={};Object.entries(TM).forEach(([i,m])=>{const q=d.shots[i];(m.l||[]).forEach((v,k)=>q.lab[k][0][2]=v);(m.w||[]).forEach((v,k)=>q.wd[k][2]=v);if(m.b){const c=q.bd.flatMap(b=>b.calc);m.b.forEach((v,k)=>c[k][1]=v);}for(const k of['ht','bt','rt'])if(m[k]!==undefined)q[k]=m[k];});})();\n"
    open('/tmp/v%ss.js'%nn,'w').write(t)
