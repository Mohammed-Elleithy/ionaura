import sys
D="this is one long sentence so that the scene has enough time to move and move again and again"
L=eval(open('/tmp/e12/L.txt').read())
f=lambda c:'['+c+']'
sh=','.join("{w:'%s',id:'%s',at:'x',mu:'calm',hold:1,cj:[%s],say:'%s'}"%(w,i,','.join([f(c)]*(n+1)),' | '.join([D]*n)) for w,i,c,n in L)
open('/tmp/v53t.js','w').write("const sh=["+sh+"];\nIonFilm.add('lungs',{nl:1,sh3:1,full:1,worlds,shots:sh});if(IonFilm.F.lungs)IonFilm.F.lungs.voice='new';})();\n")
