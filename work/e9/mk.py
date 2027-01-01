import sys
D="this is one long sentence so that the scene has enough time to move and move again and again"
L=eval(open('/tmp/e9/L.txt').read())
f=lambda c:'['+c+']'
sh=','.join("{w:'%s',id:'%s',at:'x',mu:'calm',hold:1,cj:[%s],say:'%s'}"%(w,i,','.join([f(c)]*(n+1)),' | '.join([D]*n)) for w,i,c,n in L)
open('/tmp/v50t.js','w').write("const sh=["+sh+"];\nIonFilm.add('gut',{nl:1,sh3:1,full:1,worlds,shots:sh});if(IonFilm.F.gut)IonFilm.F.gut.voice='new';})();\n")
