"""Offline Room A Cycles study. Blender -b --factory-startup -P studio-v2.py -- 1440 32 entry side"""
import bpy, json, math, sys, random
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi

base = Path(__file__).resolve().parent
public = base.parents[1] / "public"
layout = json.loads((base/"layout.json").read_text(encoding="utf-8-sig"))
args = sys.argv[sys.argv.index("--")+1:]
size, samples = map(int,args[:2])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 3
scene.cycles.sample_clamp_indirect = 5
scene.cycles.adaptive_threshold = .035
scene.render.resolution_x = size
scene.render.resolution_y = round(size * 9/16)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.use_persistent_data = True
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = -1.5
scene.world = bpy.data.worlds.new('Interior')
scene.world.color = (.01,.015,.024)
def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c
shell = collection("01  |  Architecture")
art = collection("02  |  Collection")
lights = collection("03  |  Museum lighting")
furniture = collection("04  |  Upholstery")
views = collection("05  |  Review cameras")
context = collection("06  |  Portal backdrop - preview only")
def obj(name,data,col):
    o = bpy.data.objects.new(name,data)
    col.objects.link(o)
    return o

def mat(name,c,r=.5,m=0,glow=0):
    a = bpy.data.materials.new(name)
    a.use_nodes = True
    bs = a.node_tree.nodes.get("Principled BSDF")
    bs.location = (50,50)
    bs.inputs["Base Color"].default_value = (*c,1)
    bs.inputs["Roughness"].default_value = r
    bs.inputs["Metallic"].default_value = m
    if glow:
        bs.inputs['Emission Color'].default_value = (*c,1)
        bs.inputs['Emission Strength'].default_value = glow
    return a

def node(a,kind,x,y):
    n = a.node_tree.nodes.new('ShaderNode'+kind)
    n.location = (x,y)
    return n
def wire(a,n,out,d,inp):
    a.node_tree.links.new(n.outputs[out],d.inputs[inp])
def surface(a,scale,strength,dist,low,high,pattern=None):
    bs = a.node_tree.nodes.get("Principled BSDF")
    coord = node(a,"TexCoord",-1180,0)
    tex = node(a,"TexNoise",-960,0)
    tex.inputs["Scale"].default_value = scale
    tex.inputs["Detail"].default_value = 5
    tex.inputs["Roughness"].default_value = .68
    wire(a,coord,"Object",tex,"Vector")
    ramp = node(a,"ValToRGB",-480,350)
    ramp.color_ramp.elements[0].color = (*low,1)
    ramp.color_ramp.elements[1].color = (*high,1)
    ramp.color_ramp.elements[0].position = .27
    ramp.color_ramp.elements[1].position = .73
    wire(a,tex,'Fac',ramp,0)
    wire(a,ramp,0,bs,'Base Color')
    bump = node(a,'Bump',-240,-150)
    bump.inputs['Strength'].default_value = strength
    bump.inputs['Distance'].default_value = dist
    if pattern:
        image = node(a,'TexImage',-680,-230)
        image.image = bpy.data.images.load(str(public/'materials'/('room-a-'+pattern+'-albedo.webp')),check_existing=True)
        mapping = node(a,"VectorMath",-935,-340)
        mapping.operation = 'SCALE'
        mapping.inputs['Scale'].default_value = 2.1 if pattern=='linen' else .51
        wire(a,coord,'Object',mapping,0)
        wire(a,mapping,0,image,0)
        image.projection='BOX'
        image.projection_blend=.15
        wire(a,image,0,bump,'Height')
    else:
        wire(a,tex,0,bump,'Height')
    wire(a,bump,0,bs,'Normal')
    return a

navy = surface(mat('Midnight | mineral plaster',(.02,.04,.08),.72),19,.83,.036,(.003,.009,.021),(.008,.019,.041),'plaster')
ceiling = mat('Pearl | lacquer',(.67,.66,.65),.6,0,.135)
reveal = mat('Skylight reveal',(.66,.7,.77),.52)
steel = mat('Satin silver',(.77,.75,.72),.23,.55)
pewter = mat('Brushed pewter',(.48,.46,.44),.26,.68)
black = mat('Shadow gap',(.008,.011,.017),.48,.26)
white = mat('Porcelain',(.75,.75,.73),.73)
lamp = mat('Lens', (1,.965,.91),.42,0,20)
glass = mat('Opal diffuser',(.68,.825,1),.5,0,6.4)
strip = mat('Linear wash',(.65,.79,1),.5,0,3.6)
linen = surface(mat('Pearl grey | linen',(.35,.34,.33),.86),190,.5,.006,(.19,.18,.18),(.62,.60,.58),'linen')
piping = mat("Stitch",(.26,.245,.23),.68)
grout = mat('Honed joint',(.27,.26,.25),.65)
def box(name,pos,dim,a,b=0,rot=0,col=shell,seg=3):
    x,y,z=[v/2 for v in dim]
    v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    mesh.materials.append(a)
    o=obj(name,mesh,col)
    o.location=pos
    o.rotation_euler.z=rot
    if b:
        bevel=o.modifiers.new('Edge glints','BEVEL')
        bevel.width=b
        bevel.segments=seg
        bevel.harden_normals=True
        o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o

def lum(name,kind,pos,target,power,color=(1,.97,.935),radius=.2,angle=48):
    data=bpy.data.lights.new(name,kind)
    data.energy=power
    data.color=color
    if kind=='AREA':
        data.shape="RECTANGLE"
        data.size,data.size_y=radius
    else:
        data.shadow_soft_size=radius
        data.spot_size=math.radians(angle)
        data.spot_blend=.9
    o=obj(name,data,lights)
    o.location=pos
    o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    return o
def cyl(name,p,q,r,a):
    v=Vector(q)-Vector(p)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=v.length,location=(Vector(p)+Vector(q))*.5)
    o=bpy.context.object
    o.name=name
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    o.data.materials.append(a)
    for c in list(o.users_collection):c.objects.unlink(o)
    lights.objects.link(o)

H=layout['ROOM_A_HEIGHT']
cx=-layout['ROOM_A_CENTER_Z']
# The web scene's up axis is Y. Blender's up axis is Z.
def xyz(v):return Vector((v[0],-v[2],v[1]))
for w in layout['roomAWalls']:
    length=w['length']
    h=4.2 if w.get('kind')=='connector' else H
    x,y,z=xyz(w["position"])
    t=w["rotationY"]
    box(w["id"],(x,y,h/2),(length,.16,h),navy,.003,t)
    for level,high,deep,finish in [(.017,.034,.023,black),(.074,.08,.026,pewter),(.12,.012,.03,steel)]:
        d=w["interiorSign"]*(.08+deep/2)
        box('Skirting | '+w['id'],(x+d*sin(t),y-d*cos(t),level),(length,deep,high),finish,.002,t)
box("Lintel",(1.55,4.4,(H+3.52)/2),(2.4,.16,H-3.52),navy,.004)
for x in [.371,2.729]:
    box("Portal | jamb",(x,4.4,1.76),(.044,.19,3.52),pewter,.003)
box("Portal | header",(1.55,4.4,3.52),(2.39,.19,.036),steel,.003)
box("Corridor ceiling",(1.55,5.12,4.23),(2.4,1.42,.09),ceiling)
def letters(text,pos,sz,material,rot=0,col=shell):
    font=bpy.data.curves.new(text,'FONT')
    font.body=text
    font.size=sz
    font.align_x='CENTER'
    font.align_y='CENTER'
    font.extrude=.002
    font.materials.append(material)
    o=obj(text,font,col)
    o.location=pos
    o.rotation_euler=(pi/2,0,rot)
letters('R  O  O  M     B',(1.55,4.31,3.84),.158,mat("Etching",(.84,.83,.79),.35,.32,3.3))
# A neutral, shallow mockup through the existing doorway. No changes to Room B.
for x in [-2.4,5.5]:box("Return",(x,8,2.3),(.2,5,4.6),navy,col=context)
box("Beyond",(1.55,10.4,2.3),(8,.2,4.6),navy,col=context)
box("Beyond | lid",(1.55,8,4.55),(8,5,.14),ceiling,col=context)
box("Beyond | floor",(1.55,8,-.09),(8,5,.16),mat("Beyond | floor",(.19,.16,.14),.48),col=context)
lum("Threshold",'AREA',(1.55,7.6,4.2),(1.55,9,0),1000,radius=(3,2))
box("Beyond | partition",(1.55,10.2,2.1),(3.8,.32,4.2),navy,col=context)
back=bpy.data.images.load(str(public/'artworks'/'artwork-b-08.webp'))
panel=mat('Beyond | B-08',(.4,.4,.4),.75)
image=node(panel,'TexImage',-300,30)
image.image=back
wire(panel,image,0,panel.node_tree.nodes.get('Principled BSDF'),'Base Color')
width=2.05*back.size[0]/back.size[1]
mesh=bpy.data.meshes.new('B-08')
mesh.from_pydata([(-width/2,0,-1.025),(width/2,0,-1.025),(width/2,0,1.025),(-width/2,0,1.025)],[],[(0,1,2,3)])
uv=mesh.uv_layers.new()
for k,coord in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[k].uv=coord
mesh.materials.append(panel)
obj('B-08 preview',mesh,context).location=(1.55,9.97,1.88)
box('Beyond | frame',(1.55,10.01,1.88),(width+.12,.07,2.17),pewter,col=context)
lum('Beyond | spot','SPOT',(1.55,8.15,3.94),(1.55,9.97,1.9),670,radius=.12,angle=54)

# Large-format honed stone. The same 2.16 m pitch continues into the opening.
random.seed(412)
slabs=[]
for i in range(5):
    c=.297+random.uniform(-.023,.023)
    a=surface(mat('Limestone %02d'%i,(c,c,c),.14),4.1,.14,.002,
              (c-.047,c-.055,c-.061),(c+.056,c+.049,c+.045))
    a.node_tree.nodes.get("Principled BSDF").inputs["Specular IOR Level"].default_value=.78
    bs=a.node_tree.nodes.get('Principled BSDF')
    # Sample individual stone interiors so their photographed joints never repeat across slabs.
    u,v=[(.234,.67),(.15,.435),(.457,.434),(.19,.139),(.692,.14)][i]
    stone=node(a,'TexImage',-760,690)
    stone.image=bpy.data.images.load(str(public/'materials'/'room-a-stone-albedo.webp'),check_existing=True)
    coord=node(a,'TexCoord',-1530,760)
    uv=node(a,'VectorMath',-1190,700)
    uv.operation='MULTIPLY_ADD'
    uv.inputs[1].default_value=(.192,.192,0)
    uv.inputs[2].default_value=(u-.096,v-.096,0)
    wire(a,coord,'Generated',uv,0)
    wire(a,uv,0,stone,0)
    detail=node(a,'ValToRGB',-480,710)
    for e,pos,tint in zip(detail.color_ramp.elements,[.18,.5],[.49,1.47]):
        e.position=pos
        e.color=(tint,tint,tint,1)
    wire(a,stone,0,detail,0)
    mix=node(a,'MixRGB',-175,440)
    mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=.55
    wire(a,bs.inputs['Base Color'].links[0].from_node,0,mix,1)
    wire(a,detail,0,mix,2)
    wire(a,mix,0,bs,'Base Color')
    rough=node(a,'MapRange',-200,800)
    for idx,val in enumerate([.17,.52,.175,.067],1): rough.inputs[idx].default_value=val
    wire(a,stone,0,rough,0)
    wire(a,rough,0,bs,'Roughness')
    slabs.append(a)
box("Grout",(0,-.45,-.056),(13.6,12.4,.1),grout)
for i in range(-3,4):
    for j in range(-3,4):
        x=i*2.16
        y=(j+.5)*2.16
        if y>4.4 and i not in (0,1):continue
        box('Honed slab %d %d'%(i,j),(x,y,-.032),(2.156,2.156,.064),random.choice(slabs),.0016,random.choice([0,pi/2,pi,pi*1.5]))
# Three-tier coffer. The luminous ceiling is diffused over a wide rectangular area.
for side in [-1,1]:
    for w,d,z,th,a in [(4.02,2.6,0,.10,ceiling),(3.93,2.51,.08,.035,steel),
                      (3.9,2.48,.109,.16,reveal),(3.81,2.39,.25,.06,strip),
                      (3.78,2.36,.296,.11,reveal)]:
        box('Coffer long',(0,cx+side*(5.5+d)/2,H+z+th/2),(w*2,5.5-d,th),a,.004)
        box('Coffer return',(side*(6.75+w)/2,cx,H+z+th/2),(6.75-w,11,th),a,.004)
    box("Edge wash",(side*6.65,cx,H-.018),(.04,10.85,.029),strip,.003)
    box("Edge wash",(0,cx+side*5.406,H-.018),(13.33,.038,.029),strip,.003)
    box("Rail",(side*4.15,cx,H-.034),(.052,7.5,.064),black,.004,col=lights)
    box("Rail",(0,cx+side*2.75,H-.034),(8.24,.052,.064),black,.004,col=lights)
box('Diffuser',(0,cx,H+.41),(7.6,4.8,.04),glass,.005)
for i in range(-4,5):
    box('Glazing bar',(i*.84,cx,H+.364),(.042,4.77,.088),pewter,.002)
for i in range(-2,3):
    box('Glazing bar',(0,cx+i*.944,H+.364),(7.6,.042,.088),pewter,.002)
lum('Sky fill','AREA',(0,cx,H+.28),(0,cx,0),1380,(.97,.985,1),radius=(7.4,4.5))

for sign in [-1,1]:
    lum('Cove | side','AREA',(sign*6.32,cx,H-.135),(sign*6.75,cx,H-.41),68,(.71,.82,1),radius=(10.7,.1))
    lum('Cove | end','AREA',(0,cx+sign*5.05,H-.135),(0,cx+sign*5.5,H-.41),88,(.71,.82,1),radius=(13.15,.1))
def painting(work,opacity=1.42):
    name=work['id']
    t=work['rotationY']
    center=xyz(work['position'])
    def at(u,v,h): return center+Vector((u*cos(t)-v*sin(t),u*sin(t)+v*cos(t),h))
    img=bpy.data.images.load(str(public/'artworks'/('' if name.endswith('01') else 'detail')/(name+'.webp')))
    h=work['height']
    w=h*img.size[0]/img.size[1]
    a=mat('Pigment | '+name,(1,1,1),.88)
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Specular IOR Level'].default_value=.025
    tex=node(a,'TexImage',-380,170)
    tex.image=img
    sat=node(a,"HueSaturation",-155,270)
    sat.inputs["Saturation"].default_value=1.19
    wire(a,tex,0,sat,"Color")
    wire(a,sat,0,bs,'Base Color')
    wire(a,tex,0,bs,'Emission Color')
    bs.inputs['Emission Strength'].default_value=opacity
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)])
    uv=mesh.uv_layers.new()
    for k,coord in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[k].uv=coord
    mesh.materials.append(a)
    o=obj(name,mesh,art)
    o.location=at(0,-.066,0)
    o.rotation_euler.z=t
    box(name+' | backing',at(0,-.021,0),(w+.074,.079,h+.074),black,.003,t,art)
    for side in [-1,1]:
        box(name+' | silver',at(0,-.043,side*(h/2+.024)),(w+.082,.094,.034),steel,.003,t,art)
        box(name+' | silver',at(side*(w/2+.024),-.043,0),(.034,.094,h+.014),steel,.003,t,art)
    plaque=at(w/2+.29,.03,1.46-center.z)
    box(name+' | plaque',plaque,(.232,.014,.13),white,.003,t,art)
    letters('ROOM  A    /    '+name[-2:],at(w/2+.29,.021,1.47-center.z),.019,black,t,art)
    anchor=xyz(work['lightPosition'])
    target=center+Vector((0,0,.24))
    direction=(target-anchor).normalized()
    for u in ([-.78,.78] if h>3 else [0]):
        p=anchor+Vector((cos(t)*u,sin(t)*u,0))
        cyl('Spindle',p,p+Vector((0,0,.235)),.017,black)
        cyl('Focusing sleeve',p-direction*.07,p+direction*.202,.071,black)
        cyl('Lens trim',p+direction*.194,p+direction*.209,.072,pewter)
        cyl('Lens',p+direction*.21,p+direction*.213,.057,lamp)
        lum(name,'SPOT',p+direction*.23,target+(p-anchor),1220 if h>3 else 1720,
            radius=.19,angle=47 if h>3 else 37)
        lum(name+' | spill','SPOT',p+direction*.25,at(u,-.51,-center.z),2750 if h>3 else 4120,(1,.88,.76),radius=.23,angle=19)
        lum(name+' | wash','AREA',at(u,-.92,h/2+.92),at(u,0,h/2-.12),24 if h>3 else 39,(.84,.91,1),radius=(1.05,.42))
for work in layout['roomAArtworkPlacements']:painting(work)
bench=layout['ROOM_A_BENCH']
x,y,w,d=bench['x'],-bench['z'],bench['width'],bench['depth']
box("Plinth | recessed",(x,y,.077),(w-.16,d-.16,.139),pewter,.012,col=furniture)
box("Seat | shadow",(x,y,.152),(w-.10,d-.10,.023),black,.008,col=furniture)
box("Upholstery",(x,y,.305),(w,d,.291),linen,.065,col=furniture,seg=8)
linen.node_tree.nodes.get('Principled BSDF').inputs["Sheen Weight"].default_value=.27
for sign in [-1,1]:
    box('Seam',(x,y+sign*d/2,.335),(w-.127,.004,.005),piping,.001,col=furniture)
    box('Seam',(x+sign*w/2,y,.335),(.004,d-.127,.005),piping,.001,col=furniture)

def camera(name,loc,aim,lens,shift):
    data=bpy.data.cameras.new(name)
    data.lens=lens
    data.shift_y=shift
    data.clip_start=.045
    o=obj(name,data,views)
    o.location=loc
    o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
cams={
 'entry': camera('01 | Arrival',(-.8,-6.19,1.65),(-.25,4.3,1.65),15.65,.090),
 'side': camera('02 | East wall',(-5.8,-4.6,1.65),(4.4,.85,1.65),20,.09),
 'rear': camera('03 | Return',(4.65,3.55,1.65),(-2.05,-5,1.65),22,.069)
}
scene.camera=cams['entry']
if size>=1000:
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(base/'Room-A-v2.blend'),compress=True)
for key in args[2:]:
    scene.camera=cams[key]
    scene.render.filepath=str(base/(key+'-v2'+('-draft' if size<1000 else '')+'.png'))
    bpy.ops.render.render(write_still=True)



