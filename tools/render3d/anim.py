import sys;sys.path.insert(0,'/home/claude/work/b4');from sc import *
reset(cam=(0,-13.6,2.0),look=(0,0,.15),fstop=4);S=1.25
enzyme((0,0,-1.2),S,g=2);dust(45)
q=-1.2+.72*S+.04;y=-.5
O=[sugar((k*HX*S,y,3),S,double=False,col=AMB) for k in(-1,1)];G=[sugar((k*HX*S,y,3),S,double=False,col=PRO) for k in(-1,1)]
b=cyl((-.2,y-.45,0),(.2,y-.45,0),.105,mat((.85,.06,.05),.3,.1,.6))
g=mat((1,.85,.1),.3,0,.3,emit=7);sp=bpy.data.objects.new('sp',None);bpy.context.scene.collection.objects.link(sp)
for a in range(8):
    t=a*math.pi/4+.2;c=cyl((.13*math.cos(t),-.62,.13*math.sin(t)),(.40*math.cos(t),-.62,.40*math.sin(t)),.028,g);c.parent=sp
sp.location=(0,y,q)
def hide(o,h):
    for x in [o]+list(o.children): x.hide_render=h
ease=lambda u:u*u*(3-2*u);sc=bpy.context.scene;sc.render.resolution_x=840;sc.render.resolution_y=720;sc.render.resolution_percentage=100;sc.cycles.samples=12;sc.render.use_persistent_data=True;sc.render.image_settings.color_mode='RGB';N=44
for f in range(N):
    hide(sp,not 18<=f<=21);un=f>=20
    for o in O: hide(o,un)
    for o in G: hide(o,not un)
    b.hide_render=f>=19
    if f<20:
        u=ease(min(1,f/12));z=3.35+(q-3.35)*u
        for k,o in zip((-1,1),O): o.location=(k*HX*S,y,z)
        b.location.z=z
    else:
        u=ease(min(1,max(0,(f-23)/17)))
        for k,o in zip((-1,1),G): o.location=(k*(HX*S+.06+1.15*u),y,q+u*3.1);o.rotation_euler=(0,k*.5*u,0)
    sc.render.filepath=f'/home/claude/work/b4/fr/{f:03d}.png';bpy.ops.render.render(write_still=True)
