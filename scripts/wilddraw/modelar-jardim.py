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
N=72
v=[];f=[]
for j,(sc,z) in enumerate([(.018,level(0,0)),(.2,0),(.39,0),(.59,0),(.78,0),(1,0),(1.013,-.17),(.965,-.35),(.87,-.62),(.72,-.91),(.57,-1.15),(.28,-1.32)]):
    for i in range(N):
        a=i*2*pi/N;rad=outline(a)*sc
        if j>5: rad*=1+.045*sin(a*17+j*.5)
        x=3.85*rad*cos(a);y=2.87*rad*sin(a)
        v.append((x,y,level(x,y) if j<6 else z+.067*sin(a*9+j)+.027*cos(a*17)))
        if j: f.append(((j-1)*N+i,j*N+i,j*N+(i+1)%N,(j-1)*N+(i+1)%N))
f.append(tuple(range(N)));f.append(tuple(range(11*N,12*N))[::-1])
ground=palette('59613a','657045','7a7e4b','7c684d','6a5949','4c463d')
def land(p,_):
    x,y,z=p
    if z>.01:
        n=noise_vector(Vector((x,y,2.2))*.9)[0]
        a=ground[0] if n<-.10 else ground[1] if n<.25 else ground[2]
        if abs(x-(.93-.56*y))<.43 and y<.30: a=ground[3]
    else: a=ground[min(5,3+int(abs(z)*2.15))]
    return paint(a,.29)(p,0)
bed.add(v,f,land)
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
stones=['9c8d76','a2947d','827964','a89d87','91856f','776d5b','b0a18a']
for i in range(49):
    a=i*2*pi/49+jitter(.034);s=outline(a)*R.uniform(.78,1.008)
    x=3.7*s*cos(a);y=2.78*s*sin(a)
    h=R.uniform(.23,.73)
    stone(bed,(x,y,-.34+jitter(.16)),(R.uniform(.32,.87),R.uniform(.33,.74),h),R.choice(['736653','62574b','776449','83725e','544c42']),a,.15)
for i in range(17):
    y=-2.04+i*.138;x=.91-.52*y+.13*sin(y*4)
    if (x/3.65)**2+(y/2.65)**2>.86:continue
    for j in (-1,0,1):
        if j and R.random()<.29:continue
        xx=x+j*.24+jitter(.055)
        stone(ruins,(xx,y+jitter(.04),level(xx,y)+.027),(.24+jitter(.068),.20+jitter(.057),.085),R.choice(stones),.50+jitter(.4),.12)
# Low entry steps and a ruined limestone gate: separate voussoirs keep its opening legible.
for i in range(3):
    y=-.66+i*.29
    stone(ruins,(.66,y,.233+i*.075),(1.86,.36,.17),stones[i],.02,.043)
for side,cnt in [(-1,7),(1,7)]:
    for i in range(cnt):
        stone(ruins,(.64+side*.79+jitter(.022),.22+jitter(.038),.38+i*.221),(.48-i*.008,.72,.239),R.choice(stones),jitter(.073),.062)
for i in range(12):
    a=(i+.52)*pi/12
    if i in (8,9):continue
    # rotate about the Y axis so arch stones radiate around the curve
    mark=len(ruins.v)
    x=.64+.77*cos(a);z=1.72+.68*sin(a)
    stone(ruins,(x,.22,z),(.44,.65,.255),R.choice(stones),0,.049)
    s,c=sin(a),cos(a)
    for j in range(mark,len(ruins.v)):
        xx,yy,zz=ruins.v[j];u=xx-x;t=zz-z
        ruins.v[j]=(x+u*c-t*s,yy,z+u*s+t*c)
# Broken nave walls and a partial apse behind the arch.
def wall(a,b,courses):
    ax,ay=a;bx,by=b
    length=math.hypot(bx-ax,by-ay);n=max(2,round(length/.39));angle=math.atan2(by-ay,bx-ax)
    for row in range(courses):
        for j in range(n):
            if row>=2 and (j+row*2)%7<row-1:continue
            u=(j+.5+(row%2-.5)*.32)/n
            if u<0 or u>1:continue
            x=ax+(bx-ax)*u;y=ay+(by-ay)*u
            stone(ruins,(x,y,level(x,y)+.15+row*.23),(length/n*1.07,.43,.25),R.choice(stones),angle+jitter(.06),.095)
wall((-.48,.25),(-.56,1.63),5)
wall((1.69,.27),(1.54,1.42),3)
wall((-.56,1.63),(.89,1.86),4)
for i in range(41):
    x=R.uniform(-2.9,2.9);y=R.uniform(-2.1,2.2)
    if (x/3.65)**2+(y/2.65)**2>.87 or (abs(x-(.93-.56*y))<.47 and y<.32):continue
    if -.25<x<1.4 and 0<y<1.45:continue
    k=R.uniform(.074,.28)
    stone(ruins,(x,y,level(x,y)+k*.23),(k*R.uniform(1.1,2.3),k*1.40,k),R.choice(stones),R.uniform(0,pi),.17)

def limb(points,radii,shade):
    vs=[];fs=[]
    for i,(p,r) in enumerate(zip(points,radii)):
        tangent=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)])).normalized()
        u=tangent.cross(Vector((1,.2,0))).normalized();v=tangent.cross(u)
        for j in range(7):
            a=j*2*pi/7
            vs.append(tuple(Vector(p)+(u*cos(a)+v*sin(a))*r*(.93+jitter(.10))))
    for i in range(len(points)-1):
        for j in range(7):fs.append((7*i+j,7*i+(j+1)%7,7*(i+1)+(j+1)%7,7*(i+1)+j))
    fs.append(tuple(range(7))[::-1]);fs.append(tuple(range(len(vs)-7,len(vs))))
    forest.add(vs,fs,paint(rgb(shade),.77))
greens=palette('444d2c','56653a','657543','77864c','889252','536440')
def foliage(x,y,z,k,flat=1):
    v=[];f=[]
    rows=4;sides=8
    for i in range(rows+1):
        b=.055+(pi-.11)*i/rows
        for j in range(sides):
            a=2*pi*j/sides
            rr=1+.14*sin(a*3+b*1.3)+jitter(.11)
            v.append((x+rr*k*sin(b)*cos(a),y+rr*k*sin(b)*sin(a),z+rr*k*cos(b)*flat))
    for i in range(rows):
        for j in range(sides):
            a=i*sides+j;b=i*sides+(j+1)%sides
            f.append((a,a+sides,b+sides,b))
    def shade(p,_):
        n=noise_vector(Vector(p)*12.1)[0]
        t=(p[2]-z)/(k*flat);tone=max(0,min(4,int(2.05+2.3*t+n*2.1)))
        return paint(greens[tone],.5)(p,0)
    canopy.add(v,f,shade)
def tree(x,y,h,bend):
    z=level(x,y)
    trunk=[(x,y,z-.09),(x-.05,y+.03,z+h*.34),(x+bend*.61,y+.025,z+h*.68),(x+bend,y+.18,z+h*.97)]
    limb(trunk,[h*.079,h*.052,h*.034,.012],'75634b')
    for i in range(5):
        a=i*2.399+jitter(.4);r=h*R.uniform(.23,.39)
        end=(x+cos(a)*r+bend*.73,y+sin(a)*r,z+h*R.uniform(.64,.91))
        start=(x+bend*.39,y,z+h*R.uniform(.38,.64))
        mid=((start[0]+end[0])*.5,(start[1]+end[1])*.5,end[2]-.14)
        limb([start,mid,end],[h*.033,h*.022,.009],'766149')
        for j in range(4):
            rr=h*R.uniform(.12,.23)
            foliage(end[0]+jitter(rr),end[1]+jitter(rr),end[2]+jitter(.19),rr,.62+jitter(.21))
    foliage(*trunk[-1],h*.23,.66)
    for i in range(4):
        a=i*1.57+jitter(.52);rr=h*R.uniform(.18,.42)
        xx=x+cos(a)*rr;yy=y+sin(a)*rr
        limb([(x,y,z+.1),(x+cos(a)*rr*.4,y+sin(a)*rr*.4,z+.034),(xx,yy,level(xx,yy)-.025)],[h*.044,h*.025,.011],'827056')
tree(-2.26,.94,2.50,-.18)
tree(-2.90,-.12,1.61,-.24)
tree(-1.45,1.91,1.29,.18)
tree(2.24,1.02,1.71,.19)
# Shrubs, ivy clumps and individually placed grass blades. Keep the entrance uncovered.
for i in range(104):
    x,y=R.uniform(-3.42,3.55),R.uniform(-2.67,2.53)
    if (x/3.65)**2+(y/2.66)**2>.95 or (abs(x-(.93-.56*y))<.65 and y<.38) or (-.62<x<1.62 and .00<y<1.81):continue
    z=level(x,y)
    if i%7==0:
        foliage(x,y,z+.12,R.uniform(.105,.21),.66)
    for j in range(R.randint(3,8)):
        a=R.uniform(0,2*pi);h=R.uniform(.06,.24);dx,dy=jitter(.13),jitter(.13)
        sx,sy=x+dx,y+dy
        v=[(sx-.015*sin(a),sy+.015*cos(a),z-.015),(sx+.015*sin(a),sy-.015*cos(a),z-.015),(sx+cos(a)*h*.44,sy+sin(a)*h*.44,z+h)]
        col=R.choice(greens)
        canopy.add(v,[(0,1,2)],paint(col,.52))
for i in range(22):
    x=.01+jitter(.19);y=-.15+jitter(.08);z=1.17+jitter(.64)
    foliage(x,y,z,.07+R.random()*.053,.76)
for batch in [bed,ruins,forest,canopy]: batch.output()
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]);out.mkdir(parents=True,exist_ok=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
# Work source retains named terrain, masonry, vegetation and foliage collections.
bpy.ops.wm.save_as_mainfile(filepath=str(out/'jardim-ruinas.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'jardim-ruinas.glb'),export_format='GLB',export_yup=True,export_normals=True,export_materials='EXPORT')
