import sys
D="this is one long sentence so that the scene has enough time to move and move again and again"
L=eval(open('/tmp/e13/L.txt').read())
f=lambda c:'['+c+']'
sh=','.join("{w:'%s',id:'%s',at:'x',mu:'calm',hold:1,cj:[%s],say:'%s'}"%(w,i,','.join([f(c)]*(n+1)),' | '.join([D]*n)) for w,i,c,n in L)
open('/tmp/v54t.js','w').write("const sh=["+sh+"];\nIonFilm.add('nerves',{nl:1,sh3:1,full:1,worlds,shots:sh});if(IonFilm.F.nerves)IonFilm.F.nerves.voice='new';})();\n")
