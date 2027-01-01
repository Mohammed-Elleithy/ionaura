/* small corrections made by hand: [words of the scene, what changes]. zm(shot,f,up) brings every camera of a scene closer (f<1) and moves it up */
{const wd=(s,...a)=>{s.wd=[...(s.wd||[]),a];},addl=(s,...a)=>{s.lab=[...(s.lab||[]),a];},zm=(s,f,u=0,r=0)=>{s.cj=s.cj.map(c=>{const[a,b,d,x,y,z]=c;return[x+r+(a-x)*f,y+u+(b-y)*f,z+(d-z)*f,x+r,y+u,z];});},lab=(s,t,p,c)=>(s.lab||[]).filter(l=>l[1].startsWith(t)).forEach(l=>{if(p)l[2]=p;if(c!==undefined)l[3]=c;});
IonFilm.Q={
root:[[/put them into dilute acid/,s=>zm(s,1.12,.42)],[/Along the bottom is the concentration/,s=>{zm(s,1.06,-.22);lab(s,'lighter',[3.1,2.05,.2]);lab(s,'heavier',[-1.3,3.5,.2]);}]],
genes:[[/^Go back to the forty-six/,s=>lab(s,'sex chrom',[5.6,-2.2,.2])]],
evolution:[[/^Now we measure one hundred/,s=>{zm(s,.84,-.2);lab(s,'31',[1.7,3.25,.35]);}],[/^If we draw a line over the bars/,s=>{zm(s,.84);lab(s,'middle',[2.3,2.9,.5]);lab(s,'very short',[-3.9,.75,.5]);lab(s,'very tall',[3.9,.75,.5]);}],[/^It is the same with people/,s=>zm(s,.82)],[/^There are two kinds of variation/,s=>zm(s,.9)],[/every value is possible, like height/,s=>zm(s,.8)]],
nature:[[/protect the habitat\. This is a national park/,s=>lab(s,'education',[-3.4,.35,1.95],'dn')]],
acid:[[/neutralisation in real life/,s=>{addl(s,[0,0,7],'lime',[2.2,.35,1.5]);addl(s,[0,0,2.4],'acidic soil',[-1.9,.05,.5]);}],[/^Universal indicator is a/,s=>zm(s,1.06,.25)]],
count:[[/^After each formula, you /,s=>zm(s,1.05,.3)],[/^What volume of carbon di/,s=>zm(s,1.05,.35)],[/^Each of these piles cont/,s=>zm(s,.82,0,2.6)]],
heat:[[/^Put thick, soft material/,s=>zm(s,1.08,.3)],[/^Now both cans are full o/,s=>zm(s,1.06,-.2)]],
metals:[[/^Second test: a hammer\. T/,s=>zm(s,1.06,.35)],[/^Most metals are found in/,s=>zm(s,1.05,.3)],[/^Iron is made in a blast /,s=>zm(s,1.05,.3)]],
nucleus:[[/women painted clocks/,s=>wd(s,0,0,6.2,'radium','a radioactive metal: this paint shines in the dark')],[/^Now we send all three th/,s=>zm(s,1.07,.3)]],
motor:[[/^Now calculate with me\. T/,s=>zm(s,1.06,0,1.9)],[/^Do we lose something\? A /,s=>zm(s,1.06,0,1.9)]],
forces:[[/^Now we can calculate it\./,s=>zm(s,1.06,0,.75)],[/^A force can do one more /,s=>zm(s,1.06,.2)]],
enzyme:[[/^One test is not enough\. /,s=>zm(s,1.06,0,.7)],[/^We changed only the pH, /,s=>zm(s,1.06,0,.7)]],
ions:[[/And this is concentrated s/,s=>wd(s,2,2,4.4,'Why hydrogen?','sodium is more reactive, so it stays in the solution as ions')]],
gut:[[/^Here are the organs in your body/,s=>{s.cj=s.cj.map((c,i)=>i<2?[c[0],c[1]+.9,c[2]+1.6,c[3],c[4]+.75,c[5]]:c);for(const[a,b]of[['mouth','rt'],['oeso','lt'],['stom','rt'],['small','rt'],['large','lt'],['anus','lt']])lab(s,a,0,b);}],[/^The second part is the rectum/,s=>{lab(s,'colon',0,'lt');lab(s,'rectum',0,'rt');lab(s,'anus',0,'rt');}]],
nerves:[[/^The temperature is controlled in a similar way/,s=>lab(s,'dead',[-.2,1.6,1])]],
leaf:[[/^A glass heat shield/,s=>lab(s,'glass',[.82,2.2,.3],'lt')]]
};}
