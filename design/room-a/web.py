"""Run with Blender -b design/room-a/Room-A-v2.blend -P design/room-a/web.py."""
import bpy
from pathlib import Path
from mathutils import Vector
root=Path(bpy.data.filepath).parent
out=root.parents[1]/"public"
scene=bpy.context.scene
# World-space planar charts. Leave padding around each elevation.
def chart(i,x,y,z):
    if i<4:
        s=(x/13.5 if i<2 else (y+1.1)/11)+.5
        return (.006+.488*s,.006+.25*i+.238*z/6.5)
    return (.506+.488*(x/13.5+.5),.006+.488*((y+6.6)/12.3)+.5*(i-4))
walls={"back-feature":0,"back-return":0,"Lintel":0,"front":1,"left":2,"right":3}
def index(o):
    if o.name.startswith("Coffer") and abs(o.location.z-6.55)<.01:return 5
    return walls.get(o.name)
def face(i,n):
    return [ -n.y,n.y,n.x,-n.x,n.z,-n.z ][i]>.999
def unwrap(o,i):
    uv=o.data.uv_layers.new()
    for loop in o.data.loops:
        v=o.matrix_world@o.data.vertices[loop.vertex_index].co
        uv.data[loop.index].uv=chart(i,*v)
# Export only static architecture. Interactive canvases, labels and reflective floor stay in React.
bpy.ops.object.select_all(action='DESELECT')
for o in scene.objects:
    if "plaque" in o.name or o.type=="FONT":o.hide_render=True
    if o.type!='MESH' or o.users_collection[0].name.startswith('06'):continue
    if o.name.startswith(('Honed slab','Grout')) or 'plaque' in o.name or o.name.startswith('artwork-a-') and ' | ' not in o.name: continue
    i=index(o)
    if i!=None: unwrap(o,i)
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'models/room-a.glb'),use_selection=True,export_apply=True,export_materials='PLACEHOLDER',export_animations=False,export_cameras=False,export_lights=False)
if '--model-only' in __import__('sys').argv:quit()
# Bake the incident lighting on inset, non-occluding receivers, including the cut-out doorway.
bpy.ops.object.select_all(action='DESELECT')
verts=[];faces=[];uvs=[];ids=[]
for o in scene.objects:
    i=index(o)
    if i is None:continue
    for f in o.data.polygons:
        n=o.matrix_world.to_3x3()@f.normal
        if not face(i,n):continue
        faces.append(tuple(range(len(verts),len(verts)+len(f.vertices))))
        ids.append(i)
        for k in f.vertices:
            v=o.matrix_world@o.data.vertices[k].co+n*.002
            verts.append(v);uvs.append(chart(i,*v))
ids.append(4)
faces.append(tuple(range(len(verts),len(verts)+4)))
for v in [(-6.75,-6.6,.002),(6.75,-6.6,.002),(6.75,5.7,.002),(-6.75,5.7,.002)]:
    verts.append(v);uvs.append(chart(4,*v))
mesh=bpy.data.meshes.new('Bake');mesh.from_pydata(verts,[],faces)
layer=mesh.uv_layers.new()
for l,uv in zip(layer.data,uvs):l.uv=uv
obj=bpy.data.objects.new('Bake',mesh)
scene.collection.objects.link(obj)
obj.visible_shadow=False
obj.visible_diffuse=False
img=bpy.data.images.new('Room A',width=1280,height=1280,float_buffer=True)
for k,c in enumerate([(.006,.015,.034),(.29,.284,.28),(.67,.66,.65)]):
    a=bpy.data.materials.new(str(k));a.use_nodes=True
    a.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1)
    tex=a.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;a.node_tree.nodes.active=tex
    mesh.materials.append(a)
for f,i in zip(mesh.polygons,ids):f.material_index=max(0,i-3)
obj.select_set(True);bpy.context.view_layer.objects.active=obj
scene.cycles.samples=12
scene.cycles.diffuse_bounces=2
scene.render.bake.margin=5
scene.render.bake.margin_type='EXTEND'
scene.render.bake.use_pass_glossy=False
scene.render.bake.use_pass_transmission=False
scene.render.use_persistent_data=False
bpy.ops.object.bake(type='COMBINED')
scene.render.image_settings.color_mode='RGB'
img.save_render(str(root/'atlas.png'),scene=scene)

