import bpy
from mathutils import Vector
from pathlib import Path
p=Path(bpy.data.filepath)
bpy.ops.object.camera_add(location=(9,-13,10))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.60))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=9.25
s=bpy.context.scene;s.camera=cam
def light(pos,power,color,size):
    bpy.ops.object.light_add(type='AREA',location=pos)
    ob=bpy.context.object;ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
    ob.data.energy=power;ob.data.color=color;ob.data.shape='DISK';ob.data.size=size
g='geada' in p.stem
light((-3,-5,8),1200,(.83,.93,1) if g else (.91,.79,1),6)
light((4,4,6),940,(1,.80,.60) if g else (.65,.78,1),7)
s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.31,.33,.39,1);s.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.46
s.render.engine='CYCLES';s.cycles.samples=28;s.cycles.use_denoising=False
s.render.resolution_x=704;s.render.resolution_y=592;s.render.resolution_percentage=100
s.render.film_transparent=True;s.render.image_settings.file_format='WEBP';s.render.image_settings.color_mode='RGBA';s.render.image_settings.quality=88
s.render.filepath=str(p.with_suffix('.webp'))
bpy.ops.render.render(write_still=True)
