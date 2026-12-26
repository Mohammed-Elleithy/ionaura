import bpy,math,random,time,sys
from mathutils import noise,Vector
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mat(n,c,r=.6,m=0,em=None,es=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=es
    return M
def bump(M,sc,st,dist,det=12,col=None):
    t=M.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];c=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=det;L.new(c.outputs['Object'],n.inputs['Vector']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=dist;L.new(n.outputs['Fac'],u.inputs['Height']);L.new(u.outputs['Normal'],b.inputs['Normal'])
    if col:
        r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.68;r.color_ramp.elements[0].color=(*col[0],1);r.color_ramp.elements[1].color=(*col[1],1);L.new(n.outputs['Fac'],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color'])
# mountain with snow and rock (slope decides)
def H(x,y):
    s=max(0,y+1);h=.62*s if s<40 else 24.8+.95*(s-40)
    side=max(0,abs(x)-3)
    v=Vector((x*.045,y*.045,2.1));h+=(noise.fractal(v,1,2.1,7))*min(9,.25+max(0,(y-6))*.22+side*.05)
    h+=.1*noise.noise(Vector((x*.5,y*.5,0)))+.03*noise.noise(Vector((x*2.2,y*2.2,4)))
    if y>-1:
        k=min(1,max(0,(abs(x)-1.9)/5.5));k=k*k*(3-2*k);q=min(1,max(0,(y-3)/11));q=q*q*(3-2*q);lo=.12*s+.05*noise.noise(Vector((x*.8,y*.8,3)));m=max(k,q);h=lo*(1-m)+h*m
    return h
n=520;V=[];F=[]
for j in range(n):
    y=-16+ (j/(n-1))**1.8*150
    for i in range(n):
        u=i/(n-1)*2-1;x=math.copysign(abs(u)**1.7*110,u);V.append((x,y,H(x,y)))
for j in range(n-1):
    for i in range(n-1):a=j*n+i;F.append((a,a+1,a+n+1,a+n))
me=bpy.data.meshes.new('land');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));o=bpy.data.objects.new('land',me);S.collection.objects.link(o)
M=mat('snow',(.86,.9,.96),.55);t=M.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];b.inputs['Subsurface Weight'].default_value=.0
g=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],sp.inputs[0]);nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.35;nz.inputs['Detail'].default_value=14;c=N.new('ShaderNodeTexCoord');L.new(c.outputs['Object'],nz.inputs['Vector'])
ad=N.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';L.new(nz.outputs['Fac'],ad.inputs[0]);ad.inputs[1].default_value=.55;L.new(sp.outputs['Z'],ad.inputs[2])
rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.86;rp.color_ramp.elements[1].position=.97;rp.color_ramp.elements[0].color=(.05,.045,.045,1);rp.color_ramp.elements[1].color=(.84,.89,.96,1);L.new(ad.outputs[0],rp.inputs[0]);L.new(rp.outputs[0],b.inputs['Base Color'])
n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=3;n2.inputs['Detail'].default_value=15;L.new(c.outputs['Object'],n2.inputs['Vector']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.15;L.new(n2.outputs['Fac'],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal']);me.materials.append(M)
# the entrance: a tall narrow concrete wedge that comes out of the mountain
con=mat('concrete',(.36,.37,.38),.85);bump(con,3.2,.3,.02,15,((.25,.255,.26),(.44,.45,.46)))
def box(sz,p,m,bev=.02,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot);q=bpy.context.object;q.scale=sz;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:k=q.modifiers.new('b','BEVEL');k.width=bev;k.segments=3
    q.data.materials.append(m);return q
W=1.55;box((.35,16,8.2),(-W,8,3.6),con,.04);box((.35,16,8.2),(W,8,3.6),con,.04);box((2.76,16,.35),(0,8,7.52),con,.0);box((2.8,.3,4.1),(0,1.6,5.4),con,.02)
steel=mat('steel',(.42,.44,.46),.32,.9);bump(steel,40,.05,.004);door=[box((1.32,.09,2.75),(-.68,1.35,1.42),steel,.015),box((1.32,.09,2.75),(.68,1.35,1.42),steel,.015)]
for x in(-.12,.12):box((.035,.07,.6),(x,1.24,1.35),mat('h',(.7,.7,.72),.2,1),.01)
box((2.9,.12,.12),(0,1.32,2.9),steel,.02)
# glowing facade of steel and glass pieces
for i in range(15):
    for j in range(22):
        c0=random.choice([(.10,.75,.72),(.2,.9,.85),(.5,.95,1.),(.05,.4,.5),(.75,1,1)]);e=random.random()**3*2.6+.12
        q=box((.17,.03,.17),(-1.28+i*.183,1.38+random.random()*.05,3.25+j*.192),mat(f'f{i}_{j}',c0,.12,.7,c0,e),0,(random.uniform(-.35,.35),random.uniform(-.2,.2),random.uniform(-.4,.4)))
# bridge and rails
gr=mat('grate',(.2,.21,.22),.5,.7);box((2.6,9,.14),(0,-3.1,-.02),gr,.02)
for x in(-1.3,1.3):
    for y in range(7):box((.05,.05,1.1),(x,-7.2+y*1.35,.55),steel,.01)
    for z in(.55,1.08):box((.045,8.5,.045),(x,-3.2,z),steel,.01)
# lights
def light(k,p,e,c,sz=.3,rot=None,ang=1.2):
    d=bpy.data.lights.new('l',k);d.energy=e;d.color=c
    if k!='SUN':d.shadow_soft_size=sz
    if k=='SPOT':d.spot_size=ang;d.spot_blend=.7
    q=bpy.data.objects.new('l',d);q.location=p
    if rot:q.rotation_euler=rot
    S.collection.objects.link(q)
light('POINT',(0,.75,3.0),60,(1,.74,.45),.1);light('POINT',(0,.1,5.4),45,(.35,.95,.95),.6)
for x in(-1.3,1.3):light('POINT',(x,-5.5,.35),16,(1,.68,.38),.06)
# dusk sky with a low red band
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;N=t.nodes;L=t.links;bg=N['Background'];tc=N.new('ShaderNodeTexCoord');sx=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sx.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=(.30,.24,.30,1);e[1].position=.9;e[1].color=(.012,.03,.09,1);k=e.new(.16);k.color=(.16,.21,.36,1);k=e.new(.4);k.color=(.05,.1,.22,1);L.new(sx.outputs['Z'],r.inputs[0]);L.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.15
light('SUN',(0,0,9),.55,(.62,.74,1),rot=(math.radians(58),0,math.radians(-52)))
# falling snow, sharp far away and soft near the lens
sn=mat('flake',(1,1,1),.6,0,(.8,.9,1),.12);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1);f=bpy.context.object;f.data.materials.append(sn);f.location=(0,-60,0)
for i in range(900):
    q=bpy.data.objects.new('s',f.data);y=random.uniform(-11.5,10);q.location=(random.uniform(-9,9),y,random.uniform(0,9));q.scale=[random.uniform(.008,.02)]*3;S.collection.objects.link(q)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cam.location=(4.4,-13.2,1.75);d=Vector((-.4,3,3.9))-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cd.lens=30;cd.dof.use_dof=True;cd.dof.focus_distance=15;cd.dof.aperture_fstop=1.6
if H(4.4,-13.2)>1:cam.location.z+=H(4.4,-13.2)
R=S.render;R.engine='CYCLES';S.cycles.samples=int(sys.argv[1]);S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=5;R.resolution_x=int(sys.argv[2]);R.resolution_y=int(sys.argv[2])*9//16;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.75;R.image_settings.file_format='PNG';R.filepath=sys.argv[3]
t0=time.time();bpy.ops.render.render(write_still=True);print('render seconds',round(time.time()-t0))
