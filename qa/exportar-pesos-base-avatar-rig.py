"""Exporta contrato de deformação do rig aprovado sem copiar geometria adicional."""
from pathlib import Path
from mathutils import Vector
import bpy, base64, hashlib, math, struct, sys, json
base=Path(bpy.data.filepath)
out=Path(sys.argv[sys.argv.index("--")+1])
scene=bpy.context.scene
obj=bpy.data.objects["NordTool | base aprovada"]
rig=bpy.data.objects["NordTool | esqueleto"]
bones=list(rig.data.bones)
ids={b.name:i for i,b in enumerate(bones)}
names={g.index:g.name for g in obj.vertex_groups}
vbuf=[]
for v in obj.data.vertices:
    pairs=sorted(((g.weight,ids[names[g.group]]) for g in v.groups if g.weight>0 and names[g.group] in ids),reverse=True)[:4]
    assert pairs
    vals=[round(w*65535/sum(v for v,_ in pairs)) for w,_ in pairs]
    vals[0]+=65535-sum(vals)
    packed=[(idx,w) for (_,idx),w in zip(pairs,vals)]
    packed += [(0,0)]*(4-len(packed))
    for idx,w in packed:vbuf.append(struct.pack("<BH",idx,w))
assert len(vbuf)==13380*4
# Remove o clipe de teste antes de ler as matrizes da posição elevada.
rig.animation_data_clear()
poses=rig.pose.bones
for pb in poses:
    pb.rotation_mode="QUATERNION"
    pb.rotation_quaternion=(1,0,0,0)
bpy.context.view_layer.update()

def turn(name,d):
    pb=poses[name]
    rest=pb.bone
    base_q=rest.matrix_local.to_quaternion()
    parent_delta=(pb.parent.matrix @ pb.parent.bone.matrix_local.inverted()).to_quaternion() if pb.parent else base_q.copy()
    original=(rest.tail_local-rest.head_local).normalized()
    desired=Vector(d).normalized()
    theoretical_current=parent_delta @ original
    diff=theoretical_current.rotation_difference(desired)
    pb.rotation_quaternion=base_q.inverted() @ parent_delta.inverted() @ diff @ parent_delta @ base_q
    bpy.context.view_layer.update()
for side,s in [("L",1),("R",-1)]:
    turn("clavicle."+side,(s*.96,.05,.28))
    turn("upperarm."+side,(s*.64,.055,.76))
    turn("forearm."+side,(s*.45,-.05,.89))
    turn("hand."+side,(s*.36,-.09,.94))

fmt=lambda q:round(q,8)
web=lambda v:[fmt(v.x),fmt(v.z),fmt(-v.y)]
palette=[]
for b in bones:
    M=poses[b.name].matrix @ b.matrix_local.inverted()
    # V = (x,z,-y) e inversa (x,-z,y): a mesma convenção do Estúdio.
    vs=[Vector((1,0,0,0)),Vector((0,0,1,0)),Vector((0,-1,0,0)),Vector((0,0,0,1))]
    palette.append([web(M@a) for a in vs])
checked=[v.index for v in obj.data.vertices if v.co.z<.8 or (abs(v.co.x)<.11 and v.co.z<1.20)]
dg=bpy.context.evaluated_depsgraph_get()
ev=obj.evaluated_get(dg)
mesh=ev.to_mesh()
top=max(v.co.z for v in mesh.vertices if abs(v.co.x)>.20)
rest_diff=max((v.co-obj.data.vertices[v.index].co).length for v in mesh.vertices if v.index in set(checked))
print("RIG",len(bones),"TOP",top,"REST",rest_diff)
assert top>1.78 and rest_diff<.011
ev.to_mesh_clear()
data={
  "source":hashlib.sha256(base.read_bytes()).hexdigest(),
  "bones":[b.name for b in bones],
  "segments":[[web(b.head_local), web(b.tail_local)] for b in bones],
  "palette":palette
}
out.write_text("// Contrato autogerado do rig local, não editar.\nexport const RIG_BASE_AVATAR = "+json.dumps(data,separators=(',',':'),ensure_ascii=False)+" as const;\nexport const PESOS_RIG_BASE_AVATAR = "+json.dumps(base64.b64encode(b''.join(vbuf)).decode())+";\n",encoding="utf8")
