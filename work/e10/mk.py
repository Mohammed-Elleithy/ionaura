import sys
D="this is one long sentence so that the scene has enough time to move and move again and again"
L=eval(open('/tmp/e10/L.txt').read())
f=lambda c:'['+c+']'
sh=','.join("{w:'%s',id:'%s',at:'x',mu:'calm',hold:1,cj:[%s],say:'%s'}"%(w,i,','.join([f(c)]*(n+1)),' | '.join([D]*n)) for w,i,c,n in L)
open('/tmp/v51t.js','w').write("const sh=["+sh+"];\nIonFilm.add('blood',{nl:1,sh3:1,full:1,worlds,shots:sh});if(IonFilm.F.blood)IonFilm.F.blood.voice='new';})();\n")
