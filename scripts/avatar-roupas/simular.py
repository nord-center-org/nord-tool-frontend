import bpy, sys, os, bmesh, mathutils
argv=sys.argv[sys.argv.index("--")+1:]
pasta, peca, tipo, saida = argv[0], argv[1], argv[2], argv[3]
quadros=int(argv[4]) if len(argv)>4 else 40
folga=float(argv[5]) if len(argv)>5 else -0.06
bpy.ops.wm.read_factory_settings(use_empty=True)
def importar(n):
    bpy.ops.wm.obj_import(filepath=os.path.join(pasta,n+".obj"),forward_axis="Y",up_axis="Z")
    return bpy.context.selected_objects[0]
corpo=importar("corpo"); roupa=importar(peca)
# corpo vira colisor; o pano não entra em mamilo, umbigo e vincos finos, então o colisor é o corpo alisado
bpy.context.view_layer.objects.active=corpo
corpo.modifiers.new("col","COLLISION")
corpo.collision.thickness_outer=0.005; corpo.collision.cloth_friction=1.5
# roupa: solda pontos repetidos da costura, refina e prende
bpy.context.view_layer.objects.active=roupa
bm=bmesh.new(); bm.from_mesh(roupa.data)
# Atributos que acompanham a malha em todas as etapas: quanto é manga (do esqueleto) e o ponto da pele de onde saiu.
so_preparo=len(argv)>6 and argv[6]=="preparo"
camadas={k:bm.verts.layers.float.new(k) for k in ("braco","fx","fy","fz")}
bm.verts.ensure_lookup_table()
fb=os.path.join(pasta,peca+".braco.txt")
if os.path.exists(fb):
    vals=[float(x) for x in open(fb).read().split()]
    if len(vals)==len(bm.verts):
        for v in bm.verts: v[camadas["braco"]]=vals[v.index]
    else: print("BRACO tamanho difere",len(vals),len(bm.verts))
ff=os.path.join(pasta,peca+".fonte.txt")
if os.path.exists(ff):
    vals=[float(x) for x in open(ff).read().split()]
    if len(vals)==3*len(bm.verts):
        for v in bm.verts:
            for e,k in enumerate(("fx","fy","fz")): v[camadas[k]]=vals[3*v.index+e]
    else: print("FONTE tamanho difere",len(vals),len(bm.verts))
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.003)
# Malha da roupa vem da topologia do corpo: anéis densos em mamilo e umbigo viram redemoinho no pano.
# Uniformiza: colapsa arestas curtas até o tamanho ficar parelho, depois refaz triângulos bons.
import statistics
for _ in range(6):
    comp=[e.calc_length() for e in bm.edges]
    med=statistics.median(comp)
    curtas=[e for e in bm.edges if e.calc_length()<0.55*med and not e.is_boundary and not any(v.is_boundary for v in e.verts)]
    if not curtas: break
    bm.verts.index_update(); usadas=set(); lote=[]
    for e in sorted(curtas,key=lambda e:e.calc_length()):
        a,b=e.verts
        if a.index in usadas or b.index in usadas: continue
        usadas.update((a.index,b.index)); lote.append(e)
    bmesh.ops.collapse(bm,edges=lote,uvs=False)
    bm.verts.ensure_lookup_table(); bm.verts.index_update()
bmesh.ops.triangulate(bm,faces=bm.faces,quad_method="BEAUTY",ngon_method="BEAUTY")
bmesh.ops.beautify_fill(bm,faces=bm.faces,edges=[e for e in bm.edges if not e.is_boundary])
for _ in range(3):
    bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary],factor=0.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
# Bordas (barra, gola, punho) alisadas ao longo delas mesmas: tira o serrilhado que vira babado no pano.
for _ in range(4):
    novo={}
    for v in bm.verts:
        if not v.is_boundary: continue
        viz=[e.other_vert(v) for e in v.link_edges if e.is_boundary]
        if len(viz)==2: novo[v]=v.co*0.5+(viz[0].co+viz[1].co)*0.25
    for v,c in novo.items(): v.co=c
bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=1,use_grid_fill=True)
bmesh.ops.triangulate(bm,faces=bm.faces)
bm.to_mesh(roupa.data); bm.free()
def gravar_atributos():
    at=roupa.data.attributes
    if "braco" in at: open(saida.replace(".obj",".braco.txt"),"w").write("\n".join(f"{d.value:.3f}" for d in at["braco"].data))
    if "fx" in at:
        xs,ys,zs=at["fx"].data,at["fy"].data,at["fz"].data
        open(saida.replace(".obj",".fonte.txt"),"w").write("\n".join(f"{xs[i].value:.5f} {ys[i].value:.5f} {zs[i].value:.5f}" for i in range(len(xs))))
    print("VERTS",len(roupa.data.vertices))
if so_preparo:
    gravar_atributos(); sys.exit(0)
# Malha antes do pano cair (mesma ordem de vértices): serve para saber o que é manga e o que é tronco.
roupa.select_set(True); corpo.select_set(False); bpy.context.view_layer.objects.active=roupa
bpy.ops.wm.obj_export(filepath=saida.replace(".obj",".pre.obj"),export_selected_objects=True,export_materials=False,export_uv=False,export_normals=False,forward_axis="Y",up_axis="Z")
zs=[v.co.z for v in roupa.data.vertices]
topo=max(zs)
g=roupa.vertex_groups.new(name="pino")
for v in roupa.data.vertices:
    if tipo=="cima":
        # ombros e gola: a parte de cima segura a peça
        if v.co.z>topo-0.07 and abs(v.co.x)<0.2: g.add([v.index],1.0,"REPLACE")
    else:
        if v.co.z>topo-0.03: g.add([v.index],1.0,"REPLACE")
# Barra, gola e punho mais firmes (como bainha costurada): evita babado na borda solta.
gb=roupa.vertex_groups.new(name="bainha")
me=roupa.data
borda=set()
for e in me.edges:
    pass
import collections
viz=collections.defaultdict(set); cont=collections.Counter()
for p in me.polygons:
    vs=list(p.vertices)
    for i in range(len(vs)):
        a,b=vs[i],vs[(i+1)%len(vs)]; viz[a].add(b); viz[b].add(a); cont[tuple(sorted((a,b)))]+=1
anel={v for (a,b),n in cont.items() if n==1 for v in (a,b)}
dist={v:0 for v in anel}; frente=list(anel)
for d in (1,2,3):
    prox=[]
    for v in frente:
        for w in viz[v]:
            if w not in dist: dist[w]=d; prox.append(w)
    frente=prox
for v,d in dist.items(): gb.add([v],1.0-d*0.25,"REPLACE")
cl=roupa.modifiers.new("pano","CLOTH"); s=cl.settings
s.quality=8; s.mass=0.25; s.tension_stiffness=12; s.compression_stiffness=12; s.shear_stiffness=6; s.bending_stiffness=0.6
s.air_damping=1.5; s.vertex_group_bending="bainha"; s.bending_stiffness_max=15; s.pin_stiffness=1; s.vertex_group_mass="pino"; s.shrink_min=folga
cl.collision_settings.use_self_collision=True; cl.collision_settings.self_distance_min=0.003
cl.collision_settings.distance_min=0.004
cl.point_cache.frame_start=1; cl.point_cache.frame_end=quadros
cena=bpy.context.scene; cena.frame_start=1; cena.frame_end=quadros
for f in range(1,quadros+1): cena.frame_set(f)
bpy.ops.object.modifier_apply(modifier="pano")
bpy.ops.object.shade_smooth()
bpy.ops.wm.obj_export(filepath=saida,export_selected_objects=True,export_materials=False,export_uv=False,export_normals=False,apply_modifiers=True) if False else None
roupa.select_set(True); corpo.select_set(False); bpy.context.view_layer.objects.active=roupa
bpy.ops.wm.obj_export(filepath=saida,export_selected_objects=True,export_materials=False,export_uv=False,export_normals=False,forward_axis="Y",up_axis="Z")
gravar_atributos()
