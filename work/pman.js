/* small corrections made by hand: [words of the scene, what changes]. zm(shot,f,up) brings every camera of a scene closer (f<1) and moves it up */
{const zm=(s,f,u=0,r=0)=>{s.cj=s.cj.map(c=>{const[a,b,d,x,y,z]=c;return[x+r+(a-x)*f,y+u+(b-y)*f,z+(d-z)*f,x+r,y+u,z];});},lab=(s,t,p,c)=>(s.lab||[]).filter(l=>l[1].startsWith(t)).forEach(l=>{if(p)l[2]=p;if(c!==undefined)l[3]=c;});
IonFilm.Q={
root:[[/put them into dilute acid/,s=>zm(s,1.12,.42)],[/Along the bottom is the concentration/,s=>{zm(s,1.06,-.22);lab(s,'lighter',[3.1,2.05,.2]);lab(s,'heavier',[-1.3,3.5,.2]);}]],
genes:[[/^Go back to the forty-six/,s=>lab(s,'sex chrom',[5.6,-2.2,.2])]],
evolution:[[/^Now we measure one hundred/,s=>{zm(s,.84,-.2);lab(s,'31',[1.7,3.25,.35]);}],[/^If we draw a line over the bars/,s=>{zm(s,.84);lab(s,'middle',[2.3,2.9,.5]);lab(s,'very short',[-3.9,.75,.5]);lab(s,'very tall',[3.9,.75,.5]);}],[/^It is the same with people/,s=>zm(s,.82)],[/^There are two kinds of variation/,s=>zm(s,.9)],[/every value is possible, like height/,s=>zm(s,.8)]],
nature:[[/protect the habitat\. This is a national park/,s=>lab(s,'education',[-3.4,.35,1.95],'dn')]],
acid:[[/^Universal indicator is a/,s=>zm(s,1.06,.25)]],
count:[[/^After each formula, you /,s=>zm(s,1.05,.3)],[/^What volume of carbon di/,s=>zm(s,1.05,.35)],[/^Each of these piles cont/,s=>zm(s,.82,0,2.6)]],
heat:[[/^Put thick, soft material/,s=>zm(s,1.08,.3)],[/^Now both cans are full o/,s=>zm(s,1.06,-.2)]],
metals:[[/^Second test: a hammer\. T/,s=>zm(s,1.06,.35)],[/^Most metals are found in/,s=>zm(s,1.05,.3)],[/^Iron is made in a blast /,s=>zm(s,1.05,.3)]],
nucleus:[[/^Now we send all three th/,s=>zm(s,1.07,.3)]],
motor:[[/^Now calculate with me\. T/,s=>zm(s,1.06,0,1.9)],[/^Do we lose something\? A /,s=>zm(s,1.06,0,1.9)]],
forces:[[/^Now we can calculate it\./,s=>zm(s,1.06,0,.75)],[/^A force can do one more /,s=>zm(s,1.06,.2)]],
enzyme:[[/^One test is not enough\. /,s=>zm(s,1.06,0,.7)],[/^We changed only the pH, /,s=>zm(s,1.06,0,.7)]]
};}
