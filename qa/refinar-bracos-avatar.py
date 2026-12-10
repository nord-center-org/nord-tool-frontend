"""Refina transições do deltoide e da dobra do cotovelo na base oficial.
A saída é um delta de escultura, sem reindexar a pele ou alterar os pesos.
Executar: blender -b base.blend --python qa/refinar-bracos-avatar.py -- delta.ts revisao.blend
"""
from pathlib import Path
import base64
import math
import struct
import sys
import bpy

out_ts, out_blend = (Path(s) for s in sys.argv[sys.argv.index("--")+1:])
obj = bpy.data.objects["NordTool | base aprovada"]
assert len(obj.data.vertices) == 13380
groups = {g.index:g.name for g in obj.vertex_groups}
adj = [set() for _ in obj.data.vertices]
for e in obj.data.edges:
    a,b = e.vertices
    adj[a].add(b)
    adj[b].add(a)
pos = [v.co.copy() for v in obj.data.vertices]
def smoothstep(a,b,x):
    t = min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)
def envelope(v):
    x,y,z = v.co
    braco = sum(g.weight for g in v.groups
        if groups[g.group].startswith(("upperarm.","forearm.")))
    # Sem alterar a palma, o punho, a cintura ou o volume externo do deltoide.
    medial = 1-smoothstep(.225,.267,abs(x))
    borda = smoothstep(.157,.187,abs(x))
    cotovelo = math.exp(-((z-1.180)/.068)**2)*medial*borda
    axila = math.exp(-((z-1.325)/.065)**2)*medial*borda
    return min(.72,(.44*cotovelo+.48*axila)*smoothstep(.28,.74,braco))
pesos=[envelope(v) for v in obj.data.vertices]
cur=[v.copy() for v in pos]
for forca in (.52,-.45,.52,-.45,.44,-.38):
    old=cur
    cur=[]
    for i,p in enumerate(old):
        if not adj[i] or pesos[i]<.015:
            cur.append(p.copy()); continue
        m=sum((old[j] for j in adj[i]),p*0)/len(adj[i])
        cur.append(p+(m-p)*forca*pesos[i])
basis=obj.shape_key_add(name="Base aprovada")
key=obj.shape_key_add(name="Transição de braço | cotovelo e axila")
delta=bytearray()
for i,(a,b) in enumerate(zip(pos,cur)):
    d=b-a
    if d.length>.0016:
        d=d.normalized()*.0016
    v=tuple(round(n*1000000) for n in (d.x,d.z,-d.y))
    if max(map(abs,v))<22:
        continue
    delta+=struct.pack("<Hhhh",i,*v)
    key.data[i].co=(a.x+v[0]/1e6,a.y-v[2]/1e6,a.z+v[1]/1e6)
assert 100 < len(delta)//8 < 2500
key.value=1
bpy.context.view_layer.update()
out_ts.write_text("// Determinístico: qa/refinar-bracos-avatar.py; pares índice + delta XYZ em µm.\n"
                  "export const DELTA_BRACOS_BASE = \""+base64.b64encode(delta).decode()+"\";\n",encoding="utf-8")
bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
print("DELTA_VERTICES",len(delta)//8)
