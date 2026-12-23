import bpy,math,random,sys,json,bmesh
from mathutils import Vector,Euler
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view as w2c
A={}   # label anchors
def reset(cam=(0,-13,2.6),look=(0,0,0),lens=62,fstop=4.0,bg=((.010,.045,.065),(.002,.008,.014))):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.use_denoising=True;c.max_bounces=10;c.transmission_bounces=10;c.glossy_bounces=4;c.diffuse_bounces=3;c.caustics_reflective=False;c.caustics_refractive=False;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Punchy';s.view_settings.exposure=.55
    cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);s.collection.objects.link(co);s.camera=co;co.location=cam;co.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler();cd.lens=lens
    cd.dof.use_dof=True;cd.dof.focus_distance=(Vector(look)-Vector(cam)).length;cd.dof.aperture_fstop=fstop*.12
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree;b=n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground')
    # camera sees a dark teal glow; objects are lit by soft studio light
    tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(-.5,-.55,0);g=n.nodes.new('ShaderNodeTexGradient');g.gradient_type='SPHERICAL';r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*bg[1],1);r.color_ramp.elements[1].color=(*bg[0],1);r.color_ramp.elements[0].position=.25
    b2=n.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=(.10,.17,.21,1);b2.inputs[1].default_value=.55;lp=n.nodes.new('ShaderNodeLightPath');mx=n.nodes.new('ShaderNodeMixShader')
    L=n.links.new;L(tc.outputs['Window'],mp.inputs[0]);L(mp.outputs[0],g.inputs[0]);L(g.outputs[1],r.inputs[0]);L(r.outputs[0],b.inputs[0]);b.inputs[1].default_value=1.5;L(lp.outputs['Is Camera Ray'],mx.inputs[0]);L(b2.outputs[0],mx.inputs[1]);L(b.outputs[0],mx.inputs[2])
    o=[x for x in n.nodes if x.type=='OUTPUT_WORLD'][0] if any(x.type=='OUTPUT_WORLD' for x in n.nodes) else n.nodes.new('ShaderNodeOutputWorld');L(mx.outputs[0],o.inputs[0])
    area((-5,-7,7),(0,0,0),900,5,(1,.93,.84));area((6,4,5),(0,0,0),1100,4,(.45,.85,1));area((-6,5,1),(0,0,0),500,3,(.75,.55,1));area((2,-9,-4),(0,0,0),120,6,(.6,.85,1))
def area(p,t,e,size,col):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=col;o=bpy.data.objects.new('l',l);bpy.context.scene.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
def mat(col,rough=.35,sss=.25,coat=.4,emit=0,ecol=None,metal=0,trans=0,ior=1.45,alpha=1):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];i=p.inputs
    i['Base Color'].default_value=(*col,1);i['Roughness'].default_value=rough;i['Subsurface Weight'].default_value=sss;i['Subsurface Radius'].default_value=(.3,.2,.2);i['Subsurface Scale'].default_value=.5;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.15;i['Metallic'].default_value=metal;i['Transmission Weight'].default_value=trans;i['IOR'].default_value=ior;i['Alpha'].default_value=alpha
    if emit: i['Emission Color'].default_value=(*(ecol or col),1);i['Emission Strength'].default_value=emit
    return m
def link(me,name='o',m=None,smooth=True):
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def balls(L,seg=2):
    bm=bmesh.new()
    for (x,y,z),r in L:
        from mathutils import Matrix
        bmesh.ops.create_icosphere(bm,subdivisions=seg,radius=r,matrix=Matrix.Translation((x,y,z)))
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();return me
def sphere(p,r,m,seg=4): return link(balls([(p,r)],seg),'s',m)
def apply(o):
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me;return o
def prism(polys,y0,y1,bev=0,m=None,name='p'):
    bm=bmesh.new()
    for P in polys:
        a=[bm.verts.new((x,y0,z)) for x,z in P];b=[bm.verts.new((x,y1,z)) for x,z in P];n=len(P);bm.faces.new(a);bm.faces.new(b[::-1])
        for i in range(n): bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=link(me,name,m)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=6;q.limit_method='ANGLE';q.angle_limit=.5;apply(o);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
        if m and not o.data.materials: o.data.materials.append(m)
    return o
def ngon(cx,cz,r,n=6,a0=90): return [(cx+r*math.cos(math.radians(a0+360/n*i)),cz+r*math.sin(math.radians(a0+360/n*i))) for i in range(n)]
HR=.56;HX=.50
# ---- the enzyme: lumpy protein with a pocket that fits two sugar rings
_cache={}
def enzyme(loc=(0,0,0),scale=1,seed=3,col=(.05,.27,.62),glow=(1,.36,.03),den=0,rot=0,g=1.6):
    k=(seed,den)
    if k not in _cache:
        R=random.Random(seed);L=[((0,0,-.35),1.15),((.75,0,-.3),.95),((-.75,0,-.3),.95),((1.0,.1,.45),.62),((-1.0,.1,.45),.62),((0,.6,.2),.95)]
        me=balls(L,4);t=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices[:] for p in me.polygons]);out=[]
        for i in range(330):
            z=1-2*(i+.5)/330;a=i*2.399963;d=Vector((math.sqrt(1-z*z)*math.cos(a),math.sqrt(1-z*z)*math.sin(a),z));h=t.ray_cast(Vector((0,0,-.1))+d*5,-d)
            if h[0]: out.append((tuple(h[0]-d*.05+Vector([R.uniform(-.05,.05) for _ in range(3)])),R.uniform(.17,.29)))
        o=link(balls(L+out,3),'enz');q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.035;q=o.modifiers.new('s','SMOOTH');q.iterations=5;q.factor=.5;apply(o)
        P=[]
        for sx in(-1,1):
            h=ngon(sx*HX,.72,HR*1.07);P.append(h)
        w=HR*1.07*math.cos(math.radians(30));P.append([(-HX-w,.74),(HX+w,.74),(HX+w,3),(-HX-w,3)])
        c1=[prism([x],-3,.45) for x in P]
        for c in c1:
            q=o.modifiers.new('d','BOOLEAN');q.operation='DIFFERENCE';q.object=c;q.solver='EXACT'
        apply(o);bv=[]
        for c in c1: bv.append(BVHTree.FromPolygons([v.co for v in c.data.vertices],[p.vertices[:] for p in c.data.polygons]))
        q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.026;q=o.modifiers.new('s','SMOOTH');q.iterations=3;q.factor=.5;apply(o)
        for c in c1: bpy.data.objects.remove(c)
        me=o.data;at=me.attributes.new('glow','FLOAT','POINT');V=[]
        for v in me.vertices:
            d=min(b.find_nearest(v.co)[3] for b in bv);V.append(max(0,1-d/.07) if v.co.z>.05 and abs(v.co.x)<1.15 else 0)
        at.data.foreach_set('value',V)
        if den:
            from mathutils import noise
            for v in me.vertices:
                p=v.co.copy();n=noise.noise_vector(p*.8+Vector((7,2,5)));f=1 if True else 0
                a=.55*den*(p.z);x,y=p.x,p.y;p.x=x*math.cos(a)-y*math.sin(a);p.y=x*math.sin(a)+y*math.cos(a)
                v.co=p+n*.60*den+Vector((0,0,-.10*p.x*p.x*den+.28*den*math.exp(-((p.x-.35)/.42)**2)*(1 if p.z<.9 else 0)*(max(0,p.z+.2))))
            q=o.modifiers.new('r','SMOOTH');q.iterations=2;q.factor=.4;apply(o)
        _cache[k]=o.data;bpy.data.objects.remove(o)
    me=_cache[k].copy();me.materials.clear();m=mat(col,.38,.30,.35);n=m.node_tree;p=[x for x in n.nodes if x.type=='BSDF_PRINCIPLED'][0]
    a=n.nodes.new('ShaderNodeAttribute');a.attribute_name='glow';mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*col,1);mx.inputs[7].default_value=(*glow,1)
    ge=n.nodes.new('ShaderNodeNewGeometry');rp=n.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.42;rp.color_ramp.elements[1].position=.56;rp.color_ramp.elements[0].color=(col[0]*.35,col[1]*.35,col[2]*.45,1);rp.color_ramp.elements[1].color=(min(1,col[0]*1.5+.02),min(1,col[1]*1.5+.02),min(1,col[2]*1.4),1)
    n.links.new(ge.outputs['Pointiness'],rp.inputs[0]);n.links.new(rp.outputs[0],mx.inputs[6]);n.links.new(a.outputs['Fac'],mx.inputs[0]);n.links.new(mx.outputs[2],p.inputs['Base Color'])
    mu=n.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=g*.10;n.links.new(a.outputs['Fac'],mu.inputs[0]);n.links.new(mu.outputs[0],p.inputs['Emission Strength']);p.inputs['Emission Color'].default_value=(*glow,1)
    o=link(me,'enz',m);o.location=loc;o.scale=(scale,)*3;o.rotation_euler=(0,math.radians(rot),0);return o
AMB=(1,.30,.01)
def sugar(loc,s=1,m=None,rot=0,double=True,col=AMB,gap=0,tilt=0):
    m=m or mat(col,.22,.35,.8);e=bpy.data.objects.new('e',None);bpy.context.scene.collection.objects.link(e);obs=[]
    for sx in ((-1,1) if double else (0,)):
        cx=sx*(HX+gap);o=prism([ngon(cx,0,HR*.96)],-.36,.36,.10,m);o.parent=e;obs.append(o)
        i=prism([ngon(cx,0,HR*.55)],-.40,-.30,.04,mat(tuple(min(1,c*1.0+.12) for c in col),.3,.2,.5));i.parent=e
    if double and gap<.1:
        b=cyl((-.16,-.36,0),(.16,-.36,0),.085,mat((.85,.06,.05),.3,.1,.6));b.parent=e
    e.location=loc;e.scale=(s,)*3;e.rotation_euler=(math.radians(tilt),math.radians(rot),0);return e
def cyl(a,b,r,m,r2=None,seg=48):
    a,b=Vector(a),Vector(b);bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=(b-a).length);me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=link(me,'c',m);o.location=(a+b)/2;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
def arrow(a,b,r=.07,col=(.55,.9,1),e=1.2):
    m=mat(col,.4,0,.3,emit=e);a,b=Vector(a),Vector(b);d=(b-a).normalized();cyl(a,b-d*r*4,r,m);cyl(b-d*r*4.5,b,r*2.4,m,0)
def dust(n=60,seed=1,box=(8,6,5),y=(1.6,9),r=(.02,.09)):
    R=random.Random(seed);m=mat((.35,.75,.9),.3,.2,.5,emit=.25);link(balls([((R.uniform(-box[0],box[0]),R.uniform(*y),R.uniform(-box[2],box[2])),R.uniform(*r)) for _ in range(n)],2),'d',m)
def lab(k,p): A[k]=p
def render(name,pct=100,spp=64):
    s=bpy.context.scene;s.render.resolution_x=1600;s.render.resolution_y=1368;s.render.resolution_percentage=pct;s.cycles.samples=spp;s.render.filepath=f'/home/claude/work/b4/out/{name}.png';s.render.image_settings.color_mode='RGB';bpy.context.view_layer.update()
    P={}
    for k,p in A.items():
        for i,q in enumerate(p if isinstance(p,list) else [p]): v=w2c(s,s.camera,Vector(q));P.setdefault(k,[]).append((round(v.x*1600),round((1-v.y)*1368)))
    json.dump(P,open(f'/home/claude/work/b4/out/{name}.json','w'));A.clear();_cache.clear();bpy.ops.render.render(write_still=True)
