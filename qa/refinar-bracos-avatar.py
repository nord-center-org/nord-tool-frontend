"""Remodela os braços da base aprovada preservando a malha e a mão.
Executar: blender -b base.blend --python qa/refinar-bracos-avatar.py -- delta.ts revisao.blend
"""
from pathlib import Path
import base64
import math
import struct
import sys
import bpy
from mathutils import Vector

out_ts, out_blend = (Path(s) for s in sys.argv[sys.argv.index("--")+1:])
obj = bpy.data.objects["NordTool | base aprovada"]
assert len(obj.data.vertices) == 13380
assert obj.data.shape_keys is None, "Usar a base aprovada original, não o derivado."
groups = {g.index:g.name for g in obj.vertex_groups}
pos = [v.co.copy() for v in obj.data.vertices]
adj = [set() for _ in pos]
for e in obj.data.edges:
    a,b=e.vertices
    adj[a].add(b)
    adj[b].add(a)

def s(a,b,x):
    t=min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)

def gauss(x,centre,width):
    return math.exp(-((x-centre)/width)**2)

# Altura, centro transversal (|x|), centro ântero-posterior,
# escala transversal, escala em profundidade e deslocamento medial.
# A dobra antiga alargava mais que o bíceps. A seção passa a estreitar no
# cotovelo, ganhar um pouco de volume logo após e convergir para o punho.
secoes=[
    (1.05,.247,.046,1.00,1.00,0),
    (1.08,.243,.033,.96,.97,-.002),
    (1.12,.228,.011,.90,.91,-.003),
    (1.15,.220,-.019,.86,.94,.001),
    (1.18,.215,-.028,.77,.94,.006),
    (1.20,.212,-.030,.79,.95,.005),
    (1.23,.211,-.033,.92,.99,.001),
    (1.26,.212,-.037,1.17,1.04,-.005),
    (1.29,.210,-.039,1.30,1.055,-.007),
    (1.32,.209,-.041,1.17,1.035,-.005),
    (1.35,.211,-.042,1.045,1.01,-.002),
    (1.39,.212,-.041,1.00,1.00,0),
    (1.45,.217,-.040,1.00,1.00,0),
]

def perfil(z):
    for a,b in zip(secoes[:-1],secoes[1:]):
        if z<=b[0]:
            t=s(a[0],b[0],z)
            return [u+(v-u)*t for u,v in zip(a[1:],b[1:])]
    return secoes[-1][1:]

alvo=[]
mascara=[]
for v in obj.data.vertices:
    x,y,z=v.co
    w=sum(g.weight for g in v.groups if groups[g.group].startswith(("upperarm.","forearm.")))
    m=s(.29,.74,w)*s(.153,.178,abs(x))*s(1.054,1.095,z)*(1-s(1.38,1.434,z))
    mascara.append(m)
    if m<=0:
        alvo.append(Vector((0,0,0))); continue
    cx,front,larg,prof,shift=perfil(z)
    f=-y
    dx=(abs(x)-cx)*(larg-1)+shift
    df=(f-front)*(prof-1)
    # Dobra interna suave; o ponto ósseo atrás do cotovelo continua legível.
    df-=.0036*gauss(z,1.184,.021)*s(-.029,-.004,f)*gauss(abs(x),.213,.026)
    df-=.0028*gauss(z,1.185,.014)*(1-s(-.060,-.035,f))*gauss(abs(x),.206,.024)
    alvo.append(Vector((math.copysign(1,x)*dx,-df,0))*m)

# Difunde só o delta, não as posições originais: os detalhes não encolhem,
# as bordas do recorte não ficam marcadas e mãos e tronco continuam intactos.
for _ in range(4):
    antes=alvo
    alvo=[d.lerp(sum((antes[j] for j in adj[i]),Vector((0,0,0)))/len(adj[i]),
                  .42*mascara[i]) if mascara[i]>0 and adj[i] else d
          for i,d in enumerate(antes)]

obj.shape_key_add(name="Base aprovada")
key=obj.shape_key_add(name="Escultura dos braços | deltoide, cotovelo e antebraço")
delta=bytearray()
maximo=0
for i,(a,d) in enumerate(zip(pos,alvo)):
    if d.length>.019:
        d=d.normalized()*.019
    v=tuple(round(n*1000000) for n in (d.x,d.z,-d.y))
    if max(map(abs,v))<80:
        continue
    maximo=max(maximo,d.length)
    delta+=struct.pack("<Hhhh",i,*v)
    key.data[i].co=(a.x+v[0]/1e6,a.y-v[2]/1e6,a.z+v[1]/1e6)
assert 350 < len(delta)//8 < 3000 and maximo>.009
key.value=1
bpy.context.view_layer.update()
out_ts.write_text("// Gerado em Blender por qa/refinar-bracos-avatar.py (índice + delta em µm).\n"
                  "export const DELTA_BRACOS_BASE = \""+base64.b64encode(delta).decode()+"\";\n",encoding="utf-8")
bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
print("DELTA_VERTICES",len(delta)//8,"MAX_MM",round(maximo*1000,2))
