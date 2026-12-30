import bpy
from mathutils import Vector

def rgb(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c)

def material(name,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Pigmento'
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=rough
    m.node_tree.links.new(n.outputs['Color'],p.inputs['Base Color'])
    return m

class Batch:
    def __init__(self,name,mat): self.name=name;self.mat=mat;self.v=[];self.f=[];self.c=[]
    def add(self,v,f,paint):
        i=len(self.v);self.v+=v
        for face in f:
            self.f.append(tuple(i+k for k in face))
            self.c.append([paint(v[k],q) for q,k in enumerate(face)])
    def output(self):
        mesh=bpy.data.meshes.new(self.name);mesh.from_pydata(self.v,[],self.f);mesh.update()
        if mesh.validate(): raise RuntimeError(f'Malha inválida: {self.name}')
        color=mesh.color_attributes.new(name='Pigmento',type='BYTE_COLOR',domain='CORNER')
        for poly,colors in zip(mesh.polygons,self.c):
            for idx,c in zip(poly.loop_indices,colors): color.data[idx].color=(*c,1)
        mesh.materials.append(self.mat)
        ob=bpy.data.objects.new(self.name,mesh)
        coll=bpy.data.collections.new(self.name);bpy.context.scene.collection.children.link(coll);coll.objects.link(ob)
        return ob

def palette(*hexes): return [rgb(h) for h in hexes]

def iluminar(slug):
    bpy.ops.object.camera_add(location=(9,-13,10))
    s=bpy.context.scene;c=bpy.context.object
    c.rotation_euler=(Vector((0,0,.70))-c.location).to_track_quat('-Z','Y').to_euler()
    c.data.type='ORTHO';c.data.ortho_scale=9.6;s.camera=c
    def light(pos,power,color):
        bpy.ops.object.light_add(type='AREA',location=pos)
        o=bpy.context.object;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
        o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=6
    light((-3,-5,8),1250,(1,.88,.73));light((4,4,6),980,(.70,.83,1))
    s.world=bpy.data.worlds.new('Ambiente '+slug);s.world.use_nodes=True
    bg=s.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.33,.37,.43,1);bg.inputs['Strength'].default_value=.53
    return s
