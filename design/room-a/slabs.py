"""Export slab transforms and selected stone variants from the approved Room A scene."""
import bpy, json
from pathlib import Path
scene=bpy.context.scene
slabs=[]
for obj in scene.objects:
    if not obj.name.startswith('Honed slab '): continue
    x,y,_=obj.location
    variant=int(obj.active_material.name.split()[-1])
    shader=obj.active_material.node_tree
    tint=next(n for n in shader.nodes if n.type=='VALTORGB' and n.location.y==350)
    crop=next(n for n in shader.nodes if n.type=='VECT_MATH' and n.operation=='MULTIPLY_ADD')
    u,v,_=crop.inputs[2].default_value
    slabs.append([round(x,3),round(-y,3),round(obj.rotation_euler.z,6),round(u,4),round(v,4),round(tint.color_ramp.elements[0].color[0]+.047,5)])
path=Path(__file__).resolve().parents[2]/'src'/'roomASlabs.json'
path.write_text('[\n'+',\n'.join('  '+json.dumps(row) for row in sorted(slabs))+'\n]\n')
