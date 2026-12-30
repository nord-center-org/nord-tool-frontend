"""Wide-angle Wilddraw hub diorama. Run in Blender with --python; output paths at --."""
import bpy, math, random, sys
from mathutils import Vector
from mathutils.noise import noise_vector
from pathlib import Path
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
R=random.Random(61809)
def jitter(v): return R.uniform(-v,v)
def rgb(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c)
def material(name,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Pigmento'
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=rough
    m.node_tree.links.new(n.outputs['Color'],p.inputs['Base Color'])
    return m
surface=material("Minerais e solo",.92)
plants=material("Vegetação fosca",.84)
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
bed=Batch('01 Terreno e escarpa',surface); ruins=Batch('02 Ruínas e calçamento',surface)
forest=Batch('03 Árvores e raízes',surface); canopy=Batch('04 Folhas e forração',plants)
def paint(base,strength=.21):
    def color(v,_):
        n=noise_vector(Vector(v)*5.7)[0]
        return tuple(max(0,min(1,x*(1+n*strength))) for x in base)
    return color
def level(x,y): return .16+.052*sin(x*1.3+y*.68)+.041*cos(y*2.2-.43*x)+.031*sin(x*3.4+y*4.6)
def outline(a): return 1+.075*sin(a*3+.5)+.058*cos(a*5-.6)+.036*sin(a*9)
def stone(batch,loc,dim,h,angle=0,rough=.11):
    # 3 rings, chipped corners; coarse stone facet colour rather than repeated cubes.
    x,y,z=loc;w,d,k=dim; a=angle;ca,sa=cos(a),sin(a)
    seq=[(-.37,-.5),(.35,-.5),(.5,-.31),(.5,.33),(.31,.5),(-.32,.5),(-.5,.27),(-.5,-.33)]
    verts=[];faces=[]
    for j,(zeta,s) in enumerate([(-.5,.78),(-.28,1),(.28,1),(.5,.84)]):
        for xx,yy in seq:
            u=w*(s*xx+jitter(rough));v=d*(s*yy+jitter(rough))
            verts.append((x+u*ca-v*sa,y+u*sa+v*ca,z+k*(zeta+jitter(rough*.55))))
    for j in range(3):
        for i in range(8): faces.append((j*8+i,j*8+(i+1)%8,(j+1)*8+(i+1)%8,(j+1)*8+i))
    faces.extend([tuple(range(8))[::-1],tuple(range(24,32))])
    batch.add(verts,faces,paint(rgb(h),.39))

def cube(batch,loc,dim,tone):
    x,y,z=loc;a,b,c=[v*.5 for v in dim]
    v=[(x+i*a,y+j*b,z+k*c) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    batch.add(v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],paint(rgb(tone),.23))
def rod(batch,a,b,r,tone,n=8,taper=1):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.cross(Vector((.137,.863,.491))).normalized();v=axis.cross(u)
    ring=lambda p,k:[tuple(p+r*k*(u*cos(j*2*pi/n)+v*sin(j*2*pi/n))) for j in range(n)]
    vertices=ring(a,1)+ring(b,taper)
    fs=[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
    if taper: fs.extend([tuple(range(n))[::-1],tuple(range(n,2*n))])
    batch.add(vertices,fs,paint(rgb(tone),.29))
def ground(biome):
    n=58; verts=[]; faces=[]
    for j,(sc,z) in enumerate([(0.025,.22),(.24,.21),(.48,.21),(.72,.19),(1,.15),(1,-.13),(.92,-.34),(.80,-.62),(.63,-.94),(.39,-1.2)]):
        for i in range(n):
            a=i*2*pi/n
            if biome=='geada':
                f=1+.08*cos(a*4)+.065*sin(a*7+.2)
                x,y=3.72*sc*f*cos(a),2.52*sc*f*sin(a)
            else:
                f=1+.125*cos(a*3+.74)+.055*sin(a*8)
                x,y=3.71*sc*f*cos(a),2.57*sc*f*sin(a)
            verts.append((x,y,z+.035*cos(a*11+j)+(j>=4)*.075*sin(a*4+j*.39)))
            if j:
                ii=(i+1)%n
                faces.append(((j-1)*n+i,j*n+i,j*n+ii,(j-1)*n+ii))
    faces.extend([tuple(range(n)),tuple(range(9*n,10*n))[::-1]])
    cold=palette('d6e6ec','aec8d6','9ab8c6','708995','526971','394552')
    dark=palette('514658','5c4c5e','625166','4a3b50','3e3247','302c3c')
    def color(p,k):
        x,y,z=p;t=abs(noise_vector(Vector(p)*1.25)[0])
        c=(cold if biome=='geada' else dark)[min(5,int(abs(z)*3.3)+2 if z<0 else int(t*4.9))]
        return paint(c,.06 if biome=='geada' else .30)(p,k)
    bed.add(verts,faces,color)
    for i in range(33):
        a=i*2.399+jitter(.07);rad=R.uniform(.85,1.02)
        x,y=3.58*rad*cos(a),2.4*rad*sin(a)
        c=R.choice(['8da8b3','a5c6cf','bbd5df','586e7f','759eb0'] if biome=='geada' else ['51455c','6d5c77','483d54','392e47','594761'])
        stone(bed,(x,y,-.19+jitter(.16)),(R.uniform(.30,.79),R.uniform(.33,.68),R.uniform(.36,.85)),c,a,.16)
def cristal(batch,x,y,z,sz,tone,h=1.0,dx=.20):
    rod(batch,(x,y,z),(x+dx*sz,y-.15*sz,z+sz*h),sz*.26,tone,6,.42)
    rod(batch,(x+dx*sz,y-.15*sz,z+sz*h),(x+dx*sz+.10,y-.20*sz,z+sz*h+sz*.34),sz*.11,tone,6,.035)
def pane(batch,v,tone):
    batch.add(v,[(0,1,2,3)],paint(rgb(tone),.16))
def geada():
    ground('geada')
    # Northern greenhouse: three joined iron ribs, partially iced-over broken panes, warm growing beds.
    frame=ruins; crop=canopy; terr=bed; glazing=Batch('05 Vidro fosco e gelo',plants)
    iron='405b62'; patina='62818a'; copper='ba8651'
    xs=(-2.12,-1.05,.02,1.09,2.16)
    levels=[(-.10,.33),(-.10,1.45),(.41,2.22),(1.19,2.61),(1.90,2.18),(2.22,1.44),(2.22,.33)]
    stone(terr,(.03,1.01,.23),(4.85,2.81,.22),'8294a1',0,.035)
    for j,x in enumerate(xs):
        for i in range(len(levels)-1):
            (ya,za),(yb,zb)=levels[i:i+2]
            rod(frame,(x,ya,za),(x,yb,zb),.052,iron,7)
        for i,(y,z) in enumerate(levels):
            if j:
                rod(frame,(xs[j-1],y,z),(x,y,z),.042,patina,6)
            if i==1: rod(frame,(x,y,z),(x,y,.42),.062,iron)
    for j in range(4):
        for i in range(6):
            if (j,i) in {(1,0),(1,1),(2,0),(2,1),(2,2),(3,0),(3,1),(0,1),(0,2),(3,2),(1,4)}:continue
            (y0,z0),(y1,z1)=levels[i:i+2]
            p=[(xs[j]+.045,y0,z0),(xs[j+1]-.045,y0,z0),(xs[j+1]-.045,y1,z1),(xs[j]+.045,y1,z1)]
            p=[tuple(Vector(q).lerp(Vector((sum(o[0] for o in p)/4,sum(o[1] for o in p)/4,sum(o[2] for o in p)/4)),.045)) for q in p]
            pane(glazing,p,R.choice(['668e9f','719eac','9bbcc6','89b3bf','a8c5cc']))
            a=tuple(Vector(p[0]).lerp(Vector(p[1]),.35));b=tuple(Vector(p[3]).lerp(Vector(p[2]),.62))
            rod(glazing,a,b,.012,'c3d9df',5)
    # Copper flow leads from the furnace to the entrance. No flames needed to read the heat route.
    stone(frame,(1.29,1.40,.76),(.83,.69,.78),'43555e',0,.05)
    cube(frame,(1.29,1.037,.77),(.42,.027,.27),'e3a255')
    rod(frame,(1.43,1.46,1.03),(1.43,1.46,2.12),.102,'6d7776',9)
    rod(frame,(1.43,1.46,2.12),(1.43,1.46,2.27),.14,copper,9)
    for y in [1.39,.95,.42,-.08,-.50,-.96,-1.35]:
        rod(frame,(-.48,y,.313),(.46,y,.313),.026,copper,6)
        stone(frame,(0,y,.265),(1.19,.16,.12),'a29a83',0,.085)
    for x in [-1.22,.96]:
        for y in [.44,.94,1.54]:
            stone(frame,(x,y,.39),(.64,.42,.17),'6e6857',0,.059)
            for i in range(7):
                xx,yy=x+jitter(.255),y+jitter(.145)
                rod(crop,(xx,yy,.48),(xx+jitter(.08),yy+jitter(.06),.65+jitter(.12)),.034,R.choice(['8ba466','718942','bd9b53','9fa86b']),5,.13)
    for x,y in [(-2.92,-.16),(-2.46,-1.50),(1.93,-1.52),(2.83,-.54),(3.01,.86)]:
        for k in range(R.randint(4,8)):
            s=R.uniform(.16,.52);cristal(glazing,x+jitter(.38),y+jitter(.35),.23,s,R.choice(['b4d9e7','9ecad9','6fa5bd','d9edf0']),R.uniform(.72,1.8),jitter(.44))
    for i in range(11):
        x=R.uniform(-2.05,2.02);y=R.uniform(-2.12,-.66)
        if abs(x)<.66:continue
        stone(bed,(x,y,.17),(.39+jitter(.10),.25+jitter(.07),.11),'bcd6dc',jitter(.7),.13)
    return [terr,frame,crop,glazing]

def eclipse():
    ground('eclipse')
    # Raised stone observatory: fractured ring, recessed centre and a brass edge against basalt.
    obs=ruins; glow=canopy
    for i in range(34):
        a=i*2*pi/34
        if 4.05<a<5.28: continue
        for ring in [1.35,1.75,2.09]:
            x,y=ring*cos(a)+.05,.63+ring*.60*sin(a)
            h=.24+(.38 if ring<1.5 else .23 if ring<1.8 else .10)
            stone(obs,(x,y,h),(.42,.37,.27),R.choice(['77647a','938077','5f536c','856e80','6e5c71']),a,.105)
    for i in range(11):
        y=-2.03+i*.258;x=.18+sin(i*.35)*.47
        stone(obs,(x,y,.19+max(0,i-6)*.075),(1.04,.27,.16),R.choice(['8b746f','705e74','a18a7a']),-.03*i,.087)
    for x,y,h in [(-2.38,1.10,1.61),(-1.81,1.87,1.82),(1.90,1.81,1.47),(2.66,.77,1.24),(-2.42,-.57,.79),(2.19,-.63,.61)]:
        stone(obs,(x,y,.25),(.68,.69,.29),'7d6870',.21,.16)
        stone(obs,(x,y,.28+h*.49),(.48,.33,h),'53455b',.27,.109)
        for n in range(2):
            rod(glow,(x-.14+n*.22,y-.226,.53),(x-.14+n*.22,y-.226,.44+h*.70),.017,'b49b96',5,.75)
    # Eclipse disc built in 3D. Orientation faces the same southeast orthographic camera as the other chapters.
    c=Vector((.06,.82,1.91));normal=Vector((.51,-.83,.085)).normalized()
    u=normal.cross(Vector((0,0,1))).normalized();v=u.cross(normal)
    rod(obs,(.06,.82,.43),(.06,.82,1.53),.25,'746474',9,.72)
    rod(obs,tuple(c-normal*.16),tuple(c+normal*.02),.80,'ac8861',36)
    rod(obs,tuple(c+normal*.024+u*.097),tuple(c+normal*.067+u*.097),.735,'302938',40)
    for i in range(14):
        a=i*2*pi/14
        point=lambda radius: c+normal*.078+radius*(u*cos(a)+v*sin(a))
        rod(glow,tuple(point(.793)),tuple(point(.883)),.026,'c5a674',5,.67)
    for x,y in [(-2.69,-.83),(-1.77,-1.54),(-1.43,-.87),(1.74,-1.64),(2.66,-.44),(2.90,1.11),(-2.76,1.34)]:
        for j in range(R.randint(4,9)):
            k=R.uniform(.15,.49)
            cristal(obs,x+jitter(.40),y+jitter(.32),.2,k,R.choice(['514252','5d4963','765976','735b88','9f7b9c']),R.uniform(.7,1.28),jitter(.42))
    for i in range(8):
        x=R.choice([-1,1])*R.uniform(.66,1.14);y=-.39-i*.19
        stone(glow,(x,y,.225),(.09,.31,.06),'aa8f6d',.17,.087)
    return [bed,obs,glow]

args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]);out.mkdir(parents=True,exist_ok=True)
bioma=args[1]
name='estufas-geada' if bioma=='geada' else 'ruinas-eclipse'
for batch in (geada() if bioma=='geada' else eclipse()):batch.output()
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_yup=True,export_normals=True,export_materials='EXPORT')
