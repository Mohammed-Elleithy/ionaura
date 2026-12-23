import sys;sys.path.insert(0,'/home/claude/work/b4');from r3d import *
import r3d

def cross(c,s=.32):
    m=mat((1,.03,.03),.35,.1,.6,emit=.5);x,y,z=c;cyl((x-s,y,z-s),(x+s,y,z+s),s*.27,m);cyl((x-s,y,z+s),(x+s,y,z-s),s*.27,m)
def tick(c,s=.32):
    m=mat((.05,.85,.15),.35,.1,.6,emit=.5);x,y,z=c;cyl((x-s,y,z),(x-s*.25,y,z-s*.8),s*.25,m);cyl((x-s*.33,y,z-s*.86),(x+s*1.1,y,z+s*.9),s*.25,m)
def hero():
    reset(fstop=2.5);enzyme((0,0,-1.15),1.35,g=2);sugar((.3,-.45,1.75),1.35,rot=-14);dust();arrow((1.75,-.6,1.75),(1.75,-.6,.75),.06)
    lab('enzyme',(-1.7,-1.2,-1.3));lab('site',(-.75,-.4,-.35));lab('sub',(-.6,-.9,2.1));lab('sub2',(-.6,-.9,2.1))
def steps():
    reset(cam=(0,-17,1.6),fstop=3);S=.92
    P=[(-2.35,1.85),(2.35,1.85),(2.35,-2.25),(-2.35,-2.25)]
    for x,z in P: enzyme((x,0,z-.5),S)
    y=-.55*S;sugar((P[0][0],y,P[0][1]+1.55),S,rot=-10);sugar((P[1][0],y+.2,P[1][1]-.5+.72*S+.03),S)
    sugar((P[2][0],y,P[2][1]+.8),S,gap=.16,rot=0);sugar((P[3][0]-.85,y,P[3][1]+1.45),S,double=False,rot=-15);sugar((P[3][0]+.85,y,P[3][1]+1.5),S,double=False,rot=20)
    arrow((-.35,-.5,1.5),(.35,-.5,1.5));arrow((4.05,-.5,.25),(4.05,-.5,-.45));arrow((.35,-.5,-2.7),(-.35,-.5,-2.7));dust(40)
    for i,(x,z) in enumerate(P): lab(f's{i+1}',(x,-1,z-2.05))
def fit():
    reset(cam=(0,-15,2.2),fstop=3);enzyme((0,0,-1.5),1.3)
    sugar((0,-.6,1.15),1.1);tick((1.75,-.9,.95),.3);arrow((-1.55,-.6,1.4),(-1.55,-.6,.55),.055)
    p=mat((.85,.05,.35),.25,.3,.8);g=mat((.12,.65,.12),.25,.3,.8)
    prism([ngon(-3.05,1.75,.78,3)],-.95,-.3,.12,p);prism([[(3.05+(.8 if i%2==0 else .38)*math.sin(i*math.pi/5),1.85+(.8 if i%2==0 else .38)*math.cos(i*math.pi/5)) for i in range(10)]],-.95,-.3,.06,g)
    cross((-3.05,-.8,.55),.28);cross((3.05,-.8,.55),.28);dust(50)
    lab('yes',(0,-.9,1.75));lab('n1',(-3.05,-.9,2.65));lab('n2',(3.05,-.9,2.75));lab('enzyme',(1.3,-1.4,-2.2));lab('site',(-.75,-.5,-.75))
def denat():
    reset(cam=(0,-15,1.9),fstop=3);enzyme((-2.2,0,-1),.95);sugar((-2.2,-.36,-1+.72*.95+.03),.95)
    enzyme((2.2,0,-1),.92,den=1,col=(.55,.08,.06),glow=(1,.25,.03));sugar((2.0,-.7,1.5),.95,rot=12);cross((3.6,-.7,1.3),.28);tick((-.75,-.8,1.2),.3);dust(50);arrow((-.35,-.5,-1),(.35,-.5,-1))
    lab('a',(-2.2,-1,-2.75));lab('b',(2.2,-1,-2.75));lab('sa',(-2.8,-.8,.35));lab('sb',(2.9,-.5,-.35));lab('n',(2.3,-1,2.6))
def thermo(x,z,f,col):
    gl=mat((.9,.97,1),.03,0,0,trans=1);r=mat(col,.3,.1,.6,emit=.35);w=mat((.95,.97,1),.4,.1,.3)
    cyl((x,-.3,z),(x,-.3,z+2.2),.17,gl);sphere((x,-.3,z),.30,r);cyl((x,-.3,z),(x,-.3,z+.3+1.75*f),.085,r)
    for i in range(6): cyl((x+.2,-.36,z+.45+i*.3),(x+.36,-.36,z+.45+i*.3),.02,w)
def temp():
    reset(cam=(0,-17,1.5),fstop=4);S=.72;X=(-2.95,0,2.95)
    enzyme((X[0],0,-1.7),S,col=(.12,.38,.75));enzyme((X[1],0,-1.7),S,col=(.03,.42,.30));enzyme((X[2],0,-1.7),S,den=1,col=(.60,.07,.04))
    sugar((X[0]+.35,-.5,.15),.52,rot=15);sugar((X[1],-.3,-1.7+.75*S),S)
    for i,(dx,dz,r) in enumerate(((-.85,.15,30),(.75,.35,-25),(-.15,.95,10))):
        sugar((X[1]+dx,-.5,dz),.5,rot=r);m=mat((.4,.9,1),.4,0,0,emit=1.2)
        for k in (-.12,0,.12): cyl((X[1]+dx+k*1.3,-.4,dz+.42),(X[1]+dx+k*1.3+.02,-.4,dz+.72),.017,m)
    for i,(dx,dz,r) in enumerate(((-.7,.25,50),(.65,.1,-40),(-.72,1.05,-20))): sugar((X[2]+dx,-.5,dz),.5,rot=r)
    for x,f,c in zip(X,(.12,.5,.95),((.05,.3,1),(.05,.75,.2),(1,.05,.02))): thermo(x,1.45,f,c)
    dust(40)
    for i,x in enumerate(X): lab(f't{i}',(x,-1,-3.05))
def ph():
    reset(cam=(0,-17,2.2),fstop=4);S=.72;X=(-2.95,0,2.95)
    enzyme((X[0],0,.1),S,den=1,seed=3,col=(.62,.06,.05));enzyme((X[1],0,.1),S,col=(.03,.42,.28));enzyme((X[2],0,.1),S,den=.8,seed=8,col=(.30,.07,.55))
    sugar((X[1],-.33,.1+.75*S),S);sugar((X[0],-.6,2.2),.72,rot=16);sugar((X[2],-.6,2.2),.72,rot=-20);cross((X[0]+1.05,-.8,1.55),.22);cross((X[2]+1.0,-.8,1.5),.22);tick((X[1]+1.3,-.8,1.45),.22)
    import colorsys
    for i in range(14):
        h=(0,.02,.05,.08,.12,.17,.33,.42,.50,.57,.62,.67,.72,.77)[i];c=colorsys.hsv_to_rgb(h,.95,.85);x=-4.05+i*.623;o=sphere((x,-.6,-2.35),.27,mat(tuple(v**2.2 for v in c),.2,.3,.9));lab(f'p{i+1}',(x,-.9,-2.35))
    dust(40)
    for i,x in enumerate(X): lab(f't{i}',(x,-1,-1.35))
def starch():
    reset(cam=(0,-15,1.8),fstop=3);E=1.15
    enzyme((.2,0,-1.75),E,col=(.42,.10,.50));sugar((.2,-.45,-1.75+.74*E),E)
    m=mat(AMB,.22,.35,.8);r=mat((.85,.06,.05),.3,.1,.6);p0=None
    for i in range(7):
        t=i/6;x=-.35-3.5*t;z=1.15+1.15*math.sin(t*3.0)+.15;y=-.4+.3*t;o=sugar((x,y,z),.50,m,rot=i*17,double=False)
        if p0: a=__import__('mathutils').Vector(p0);b=__import__('mathutils').Vector((x,y,z));u=(b-a).normalized();cyl(a+u*.2,b-u*.2,.07,r)
        p0=(x,y,z)
    for x,z,q in((2.6,.2,20),(3.3,1.6,-25),(2.0,2.2,35)): sugar((x,-.5,z),.50,rot=q)
    arrow((-1.75,-.6,.55),(-1.05,-.6,.0),.06);arrow((1.75,-.6,.45),(2.0,-.6,1.2),.06);dust(50)
    lab('chain',(-3.0,-.5,2.6));lab('enzyme',(1.4,-1.2,-2.2));lab('malt',(3.3,-.9,2.1));lab('bond',(-1.9,-.6,2.1));lab('chaintop',(-2.35,-.6,2.75))
def bench():
    for o in list(bpy.data.objects):
        if o.type=='LIGHT' and o.location.x<-5.5: bpy.data.objects.remove(o)
    area((0,14,9),(0,0,2),2600,9,(.55,.85,1));area((0,-9,10),(0,0,1),1300,7,(1,.97,.92))
    b=mat((.05,.13,.17),.55,0,.1);me=bpy.data.meshes.new('t');me.from_pydata([(-40,-14,0),(40,-14,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]);link(me,'t',b,False)
def lathe(P,loc,m,seg=72):
    vs=[(r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),z) for r,z in P for i in range(seg)];n=len(P);fs=[(a*seg+i,a*seg+(i+1)%seg,(a+1)*seg+(i+1)%seg,(a+1)*seg+i) for a in range(n-1) for i in range(seg)]
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=link(me,'l',m);o.location=loc;return o
def GL():
    m=mat((.96,.99,1),.01,0,0,trans=1,ior=1.17);return clear(m)
def clear(m,col=(1,1,1)):
    n=m.node_tree;o=[x for x in n.nodes if x.type=='OUTPUT_MATERIAL'][0];p=[x for x in n.nodes if x.type=='BSDF_PRINCIPLED'][0];lp=n.nodes.new('ShaderNodeLightPath');t=n.nodes.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(*col,1);mx=n.nodes.new('ShaderNodeMixShader');a=n.nodes.new('ShaderNodeMath');a.operation='MAXIMUM'
    n.links.new(lp.outputs['Is Shadow Ray'],a.inputs[0]);n.links.new(lp.outputs['Is Diffuse Ray'],a.inputs[1]);n.links.new(a.outputs[0],mx.inputs[0]);n.links.new(p.outputs[0],mx.inputs[1]);n.links.new(t.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],o.inputs[0]);return m
def tube(x,y,z0,h,r,liq,lh,op=.0):
    t=.05;lathe([(0,0),(r*.5,.07*r+0.03),(r*.86,.4*r),(r,r),(r,h),(r+.05,h+.03),(r-t,h+.03),(r-t,r),((r-t)*.86,.45*r+t),(0,t+.02)],(x,y,z0),GL())
    if liq: lathe([(0,t+.03),((r-t)*.84,.47*r+t),(r-t-.008,r),(r-t-.008,lh),(0,lh)],(x,y,z0),liq)
def lab1():
    reset(cam=(0,-15,6.2),look=(.15,0,1.75),lens=61,fstop=6,bg=((.012,.05,.07),(.003,.012,.02)));bench()
    # water bath: beaker, water, test tube, thermometer
    X=-2.35;w=clear(mat((.50,.86,1),.0,0,0,trans=1,ior=1.09),(.8,.95,1));R=1.45
    lathe([(0,.02),(R-.1,.02),(R,.12),(R,3.1),(R+.1,3.2),(R-.07,3.18),(R-.07,.15),(R-.15,.09),(0,.09)],(X,.8,0),GL());lathe([(0,.10),(R-.16,.10),(R-.08,.17),(R-.08,2.25),(0,2.25)],(X,.8,0),w)
    milk=mat((.88,.92,.95),.25,.4,.2);tube(X-.45,.45,.35,3.5,.34,milk,1.5)
    r=mat((1,.03,.02),.3,.1,.5,emit=.4);cyl((X+.55,.5,.5),(X+.85,.5,4.2),.09,mat((.95,.98,1),.05,.1,.3,trans=.6));cyl((X+.55,.42,.5),(X+.72,.42,2.6),.04,r);sphere((X+.55,.45,.48),.13,r)
    # spotting tile
    ti=mat((.86,.89,.90),.18,.2,.7);TX,TY=1.75,-.75;W,D=2.35,1.75
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);me=bpy.data.meshes.new('q');bm.to_mesh(me);bm.free();o=link(me,'tile',ti,False);o.scale=(2*W,2*D,.32);o.location=(TX,TY,.17);q=o.modifiers.new('b','BEVEL');q.width=.04;q.segments=4
    cols=[(.008,.008,.035)]*3+[(.012,.012,.05),(.03,.014,.045),(.07,.025,.02),(.17,.06,.01),(.34,.13,.008)]+[(.50,.21,.01)]*4
    cs=[]
    for i in range(12):
        x=TX-W+.62+(i%4)*1.12;y=TY+D-.55-(i//4)*1.17;c=sphere((x,y,.50),.52,None or ti,4);c.hide_render=True;cs.append(c);d=sphere((x,y,.27),.36,mat(cols[i],.06,.05,1));d.scale=(1,1,.30);d.location=(x,y,.27)
        d.data.transform(__import__('mathutils').Matrix.Translation((-x,-y,-.27)));lab(f'w{i+1}',(x,y-.0,.4))
    for c in cs:
        q=o.modifiers.new('h','BOOLEAN');q.operation='DIFFERENCE';q.object=c;q.solver='EXACT'
    # dropping pipette above well 1... with a drop
    x,y=TX-W+.62,TY+D-.55;g=GL();cyl((x+.05,y,1.15),(x+.4,y,2.7),.06,g,.15);cyl((x+.4,y,2.7),(x+.62,y,3.7),.15,g);cyl((x+.11,y,1.45),(x+.4,y,2.7),.03,milk,.11);rb=mat((.60,.03,.03),.4,.2,.3);s=sphere((x+.74,y,4.15),.34,rb);cyl((x+.60,y,3.6),(x+.68,y,3.95),.2,rb);sphere((x+.03,y,.9),.08,milk)
    # iodine bottle
    BX=3.6;br=clear(mat((.42,.13,.01),.05,0,.3,trans=.8),(.6,.3,.1));lathe([(0,.02),(.55,.02),(.62,.1),(.62,1.35),(.5,1.6),(.25,1.75),(.25,2.05),(0,2.05)],(BX,2.0,0),br);cyl((BX,2.0,2.0),(BX,2.0,2.45),.31,mat((.02,.02,.02),.4,0,.4))
    lb=cyl((BX,2.0,.45),(BX,2.0,1.15),.635,mat((.9,.9,.86),.6,.1,0));
    lab('bath',(X-R,.3,1.3));lab('mix',(X-.45,.2,1.2));lab('th',(X+.8,.5,3.6));lab('tile',(TX-W+.3,TY-D,.3));lab('pip',(x+.5,y,3.2));lab('iod',(BX,1.4,1.2));lab('iodlab',(BX,1.36,.8))
def lab2():
    reset(cam=(0,-15,3.6),look=(0,0,2.15),lens=66,fstop=6,bg=((.012,.05,.07),(.003,.012,.02)));bench()
    R=random.Random(4);liqm=lambda:clear(mat((.72,.90,1),.02,0,0,trans=1,ior=1.12),(.85,.95,1));foam=mat((.96,.97,.98),.45,.5,.1)
    for i,(x,fh) in enumerate(((-2.7,.35),(0,2.15),(2.7,.75))):
        tube(x,0,.30,3.9,.62,liqm(),1.05);L=[]
        for k in range(int(230*fh)+60):
            a=R.uniform(0,6.283);q=.45*math.sqrt(R.random());L.append(((x+q*math.cos(a),q*math.sin(a),.30+1.05+R.uniform(.02,fh)),R.uniform(.045,.085)))
        me=balls(L,2);o=link(me,'f',foam);cyl((x,0,1.33),(x,0,1.35+fh*.96),.44,foam)
        for k in range(16): sphere((x+R.uniform(-.4,.4),R.uniform(-.4,.1),R.uniform(.6,1.3)),R.uniform(.02,.05),mat((1,1,1),.02,0,0,trans=1,ior=.8),2)
        lv=mat((.35,.05,.03),.4,.2,.3);sphere((x+.1,-.05,.62),.2,lv,3);sphere((x-.12,.0,.6),.17,lv,3);lab(f't{i}',(x,-.6,.0));lab(f'f{i}',(x+.3,-.5,1.35+fh*.8));lab(f'l{i}',(x+.1,-.25,.62));lab(f'q{i}',(x-.35,-.5,1.1))
    wd=mat((.32,.15,.05),.5,.05,.3)
    for z,y in((.25,.0),):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);me=bpy.data.meshes.new('q');bm.to_mesh(me);bm.free();o=link(me,'rk',wd,False);o.scale=(7.6,1.7,.42);o.location=(0,0,.21);q=o.modifiers.new('b','BEVEL');q.width=.02;q.segments=4
    for i in (-1,1): cyl((i*3.55,.4,.3),(i*3.55,.4,3.1),.13,wd)
    cyl((-3.7,.75,3.05),(3.7,.75,3.05),.12,wd)

PRO=(.10,.62,.10)   # products are green, substrates orange
V=__import__('mathutils').Vector
def bond(a,b,r=.075,m=None,g=.3):
    a,b=V(a),V(b);u=(b-a).normalized();cyl(a+u*g,b-u*g,r,m or mat((.85,.06,.05),.3,.1,.6))
def pair(p,s,c1,c2,rot=0):
    e1=sugar(p,s,double=False,col=c1);d=HX*s;a=math.radians(rot);x,y,z=p;e1.location=(x-d*math.cos(a),y,z+d*math.sin(a));e1.rotation_euler=(0,a,0)
    e2=sugar(p,s,double=False,col=c2);e2.location=(x+d*math.cos(a),y,z-d*math.sin(a));e2.rotation_euler=(0,a,0)
    cyl((x-.16*s*math.cos(a),y-.36*s,z+.16*s*math.sin(a)),(x+.16*s*math.cos(a),y-.36*s,z-.16*s*math.sin(a)),.085*s,mat((.85,.06,.05),.3,.1,.6))
def steps():
    reset(cam=(0,-17,1.6),fstop=3);S=.92
    P=[(-2.35,1.85),(2.35,1.85),(2.35,-2.25),(-2.35,-2.25)]
    for x,z in P: enzyme((x,0,z-.5),S)
    y=-.55*S;sugar((P[0][0],y,P[0][1]+1.55),S,rot=-10);sugar((P[1][0],y+.2,P[1][1]-.5+.72*S+.03),S)
    for k in(-1,1): sugar((P[2][0]+k*.70*S,y,P[2][1]+.72),S,double=False,col=PRO)
    sugar((P[3][0]-.95,y,P[3][1]+1.45),S,double=False,rot=-15,col=PRO);sugar((P[3][0]+.95,y,P[3][1]+1.5),S,double=False,rot=20,col=PRO)
    arrow((-.35,-.5,1.5),(.35,-.5,1.5));arrow((4.05,-.5,.25),(4.05,-.5,-.45));arrow((.35,-.5,-2.7),(-.35,-.5,-2.7));dust(40)
def starch():
    reset(cam=(0,-15.6,1.6),look=(0,0,.05),fstop=4);E=.98;z0=-.75
    enzyme((0,0,z0),E,col=(.36,.09,.46));y=-.40;q=z0+.72*E+.03;S=E*.98
    L=[(-3.75,2.05),(-3.15,2.72),(-2.35,2.95),(-1.62,2.45),(-1.12,1.68),(-.56,q)]
    C=L+[(-x,z) for x,z in L[::-1]];m=mat(AMB,.22,.35,.8)
    for i,(x,z) in enumerate(C): sugar((x,y,z),S if i in(5,6) else S*.72,m,double=False,rot=0 if i in(5,6) else i*21)
    for i in range(11):
        if i!=5: bond((C[i][0],y-.1,C[i][1]),(C[i+1][0],y-.1,C[i+1][1]),.075,None,.36)
    # the bond in the active site is breaking
    g=mat((1,.85,.1),.3,0,.3,emit=7)
    r=mat((.9,.05,.04),.3,.1,.6);cyl((-.20,-.80,q),(-.07,-.80,q+.02),.085,r);cyl((.07,-.80,q-.02),(.20,-.80,q),.085,r)
    for a in range(8):
        t=a*math.pi/4+.2;cyl((.10*math.cos(t),-.86,q+.10*math.sin(t)),(.30*math.cos(t),-.86,q+.30*math.sin(t)),.022,g)
    for x,rt in((-2.6,-12),(0,8),(2.6,-6)): pair((x,-.7,-3.0),.72,PRO,PRO,rt)
    arrow((-2.35,-.6,-1.2),(-2.6,-.6,-2.05),.06);arrow((2.35,-.6,-1.2),(2.6,-.6,-2.05),.06);dust(40)
    lab('chain',(-2.8,-.8,2.85));lab('cut',(0,-.9,q));lab('enz',(1.2,-1.1,-1.2));lab('m',(0,-.8,-3.0))
def lact():
    reset(cam=(0,-16,1.7),fstop=4);GAL=(.10,.35,.95);S=.95
    for x in(-2.25,2.25): enzyme((x,0,-1.15),S,col=(.05,.40,.42))
    pair((-2.25,-.33,-1.15+.72*S+.03),S,AMB,GAL,0)
    sugar((1.35,-.5,1.25),S,double=False,col=AMB,rot=-15);sugar((3.1,-.5,1.35),S,double=False,col=GAL,rot=18);arrow((-.4,-.5,-1.1),(.4,-.5,-1.1));dust(45)
    lab('lac',(-2.25,-.8,-.4));lab('g1',(1.35,-.9,1.25));lab('g2',(3.1,-.9,1.35))
def join():
    reset(cam=(0,-16,1.7),fstop=4);S=.95;A1=(.85,.06,.35);A2=(.95,.55,.02)
    for x in(-2.25,2.25): enzyme((x,0,-1.15),S,col=(.07,.28,.60))
    sugar((-3.05,-.5,1.15),S,double=False,col=A1,rot=-18);sugar((-1.45,-.5,1.3),S,double=False,col=A2,rot=14);arrow((-2.25,-.6,1.15),(-2.25,-.6,.3),.055)
    pair((2.25,-.5,1.35),S,A1,A2,-8);arrow((3.75,-.6,.2),(3.75,-.6,1.05),.055);arrow((-.4,-.5,-1.1),(.4,-.5,-1.1));dust(45)
def names():
    reset(cam=(0,-17,1.3),look=(0,0,.05),fstop=5);S=.74;X=(-2.95,0,2.95)
    for x,c in zip(X,((.36,.09,.46),(.05,.27,.62),(.03,.42,.28))): enzyme((x,0,-1.05),S,col=c)
    m=mat(AMB,.22,.35,.8);p0=None
    for i in range(4):
        p=(X[0]-1.02+i*.68,-.5,1.45+(.22 if i%2 else 0));sugar(p,.52,m,double=False,rot=i*20)
        if p0: bond(p0,p,.055,None,.22)
        p0=p
    p0=None
    for i,c in enumerate(((.85,.06,.35),(.95,.55,.02),(.12,.35,.95),(.10,.62,.10),(.55,.12,.75))):
        p=(X[1]-1.08+i*.54,-.5,1.5+.22*math.sin(i*1.7));sphere(p,.245,mat(c,.25,.3,.8))
        if p0: bond(p0,p,.05,mat((.8,.8,.85),.4,0,.3),.2)
        p0=p
    gy=mat((.9,.75,.05),.25,.3,.8);fa=mat((.95,.35,.10),.3,.3,.6);prism([[(X[2]-1.0,.85),(X[2]-.62,.85),(X[2]-.62,2.25),(X[2]-1.0,2.25)]],-.7,-.35,.08,gy)
    for z in(1.05,1.55,2.05):
        q=None
        for i in range(6):
            p=(X[2]-.42+i*.25,-.5,z+(.09 if i%2 else -.05));sphere(p,.13,fa,3)
            q=p
    for x in X: arrow((x,-.6,.62),(x,-.6,.02),.05)
    dust(40)
def foam():
    reset(cam=(0,-15,3.6),look=(0,0,2.15),lens=66,fstop=6,bg=((.012,.05,.07),(.003,.012,.02)));bench();R=random.Random(4);fo=mat((.96,.97,.98),.45,.5,.1)
    for x,fh,lc in((-1.75,2.2,(.35,.05,.03)),(1.75,0,(.30,.20,.13))):
        tube(x,0,.30,3.9,.72,clear(mat((.72,.90,1),.02,0,0,trans=1,ior=1.12),(.85,.95,1)),1.05)
        if fh:
            L=[]
            for k in range(620):
                a=R.uniform(0,6.283);q=.53*math.sqrt(R.random());L.append(((x+q*math.cos(a),q*math.sin(a),1.35+R.uniform(.02,fh)),R.uniform(.05,.095)))
            link(balls(L,2),'f',fo);cyl((x,0,1.33),(x,0,1.35+fh*.96),.52,fo)
            for k in range(20): sphere((x+R.uniform(-.45,.45),R.uniform(-.4,.1),R.uniform(.7,1.3)),R.uniform(.02,.05),mat((1,1,1),.02,0,0,trans=1,ior=.8),2)
        lv=mat(lc,.4,.2,.3);sphere((x+.13,-.05,.66),.23,lv,3);sphere((x-.16,0,.63),.2,lv,3)
    wd=mat((.32,.15,.05),.5,.05,.3);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);me=bpy.data.meshes.new('q');bm.to_mesh(me);bm.free();o=link(me,'rk',wd,False);o.scale=(6.0,1.9,.42);o.location=(0,0,.21);q=o.modifiers.new('b','BEVEL');q.width=.02;q.segments=4
    for i in(-1,1): cyl((i*2.75,.45,.3),(i*2.75,.45,3.1),.13,wd)
    cyl((-2.9,.85,3.05),(2.9,.85,3.05),.12,wd)
    lab('f',(-1.45,-.6,2.6));lab('l',(-1.62,-.3,.66));lab('b',(1.88,-.3,.66));lab('h',(1.4,-.6,1.1))
def beaker(X,Y,R,H,liq,lh):
    lathe([(0,.02),(R-.1,.02),(R,.12),(R,H),(R+.08,H+.08),(R-.06,H+.06),(R-.06,.15),(R-.14,.09),(0,.09)],(X,Y,0),GL());lathe([(0,.10),(R-.15,.10),(R-.07,.17),(R-.07,lh),(0,lh)],(X,Y,0),liq)
def lab2():
    reset(cam=(0,-15,3.2),look=(.1,0,2.0),lens=64,fstop=6,bg=((.012,.05,.07),(.003,.012,.02)));bench()
    gr=mat((.30,.50,.06),.15,.3,.3);beaker(-2.7,.3,1.15,2.5,gr,1.35);w=lambda:clear(mat((.60,.88,1),0,0,0,trans=1,ior=1.09),(.85,.96,1))
    pp=mat((.95,.80,.25),.6,.2,0)
    def paper(x,y,z,r=0):
        o=prism([[(-.30,-.30),(.30,-.30),(.30,.30),(-.30,.30)]],-.03,.03,0,pp);o.location=(x,y,z);o.rotation_euler=(math.radians(68),0,math.radians(r));o.visible_shadow=False;return o
    for x in(.75,3.15): beaker(x,.3,.98,2.1,w(),1.35)
    paper(.75,.0,.42,12);paper(3.15,-.05,1.38,-8);R=random.Random(3);bb=mat((.95,1,1),.02,0,0,trans=1,ior=.75);bb=mat((1,1,1),.1,.2,.8,emit=.25)
    for k in range(46): sphere((.75+R.uniform(-.34,.34),.0+R.uniform(-.2,.2),.46+abs(R.gauss(0,.10))),R.uniform(.022,.05),bb,2)
    for k in range(60): sphere((3.15+R.uniform(-.36,.36),-.05+R.uniform(-.2,.2),1.34+R.uniform(-.07,.10)),R.uniform(.022,.055),bb,2)
    arrow((.75,-.85,.75),(.75,-.85,1.22),.03)
    st=mat((.75,.78,.82),.2,0,.4,metal=1)   # forceps holding a square
    paper(-1.05,-.6,3.05,20)
    for k in(-1,1): cyl((-1.05+k*.02,-.62,3.12),(-.35+k*.16,-.62,4.7),.035,st)
    cyl((-.51,-.62,4.7),(-.19,-.62,4.7),.05,st)
    lab('cat',(-2.7,-.8,.8));lab('for',(-.6,-.62,4.1));lab('pap',(-1.05,-.65,3.05));lab('b1',(.75,-.1,.45));lab('b2',(3.15,-.15,1.4));lab('h',(3.7,-.4,.7))
def lab3():
    reset(cam=(0,-15,3.6),look=(0,0,2.0),lens=62,fstop=6,bg=((.012,.05,.07),(.003,.012,.02)));bench()
    X=(-3.3,-1.65,0,1.65,3.3);cs=((.03,.10,.62),(.22,.34,.78),(.88,.88,.84),(.30,.42,.80),(.03,.10,.62))
    for i,(x,c) in enumerate(zip(X,cs)):
        tube(x,0,.30,3.5,.50,mat(c,.25,.35,.3),2.0);lab(f't{i}',(x,-.6,0));lab(f'm{i}',(x,-.5,1.5))
    wd=mat((.32,.15,.05),.5,.05,.3);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);me=bpy.data.meshes.new('q');bm.to_mesh(me);bm.free();o=link(me,'rk',wd,False);o.scale=(8.3,1.6,.42);o.location=(0,0,.21);q=o.modifiers.new('b','BEVEL');q.width=.02;q.segments=4
    for i in(-1,1): cyl((i*3.98,.4,.3),(i*3.98,.4,2.9),.12,wd)
    cyl((-4.1,.72,2.85),(4.1,.72,2.85),.11,wd)
F={k:v for k,v in globals().items() if callable(v) and getattr(v,'__module__','')=='__main__'}
if __name__=='__main__':
    n,p,s=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F[n]();render(n,p,s)
