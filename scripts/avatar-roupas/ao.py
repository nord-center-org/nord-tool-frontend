# Assa a oclusão de ambiente (sombras das dobras e do contato com o corpo) nos vértices de uma peça simulada.
# Uso: blender -b -P ao.py -- corpo.obj peca.obj saida.txt
import bpy, sys
argv=sys.argv[sys.argv.index("--")+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(f):
    bpy.ops.wm.obj_import(filepath=f,forward_axis="Y",up_axis="Z"); return bpy.context.selected_objects[0]
corpo=imp(argv[0]); peca=imp(argv[1])
cena=bpy.context.scene; cena.render.engine="CYCLES"; cena.cycles.device="CPU"; cena.cycles.samples=64
mundo=bpy.data.worlds.new("m"); cena.world=mundo; mundo.use_nodes=True
mundo.light_settings.distance=0.12
for o in (corpo,peca):
    m=bpy.data.materials.new("m"); m.use_nodes=True; o.data.materials.append(m)
bpy.ops.object.select_all(action="DESELECT"); peca.select_set(True); bpy.context.view_layer.objects.active=peca
bpy.ops.object.shade_smooth()
peca.data.color_attributes.new("ao","FLOAT_COLOR","POINT")
peca.data.color_attributes.active_color=peca.data.color_attributes["ao"]
cena.render.bake.target="VERTEX_COLORS"
bpy.ops.object.bake(type="AO",target="VERTEX_COLORS")
a=peca.data.color_attributes["ao"].data
open(argv[2],"w").write("\n".join(f"{d.color[0]:.3f}" for d in a))
print("AO",len(a),min(d.color[0] for d in a),sum(d.color[0] for d in a)/len(a))
