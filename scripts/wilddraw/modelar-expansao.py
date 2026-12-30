"""Coleção de 17 maquetes para o hub do Wilddraw (Blender 4.3.2)."""
import bpy, math, random, sys
from mathutils import Vector
from mathutils.noise import noise_vector
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from acabamento_biomas import aplicar_acabamento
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

from math import sqrt, atan2

def pane(batch,vertices,tone):
    batch.add(vertices,[(0,1,2,3)],paint(rgb(tone),.16))

def ell(batch,xyz,scale,tone,segments=11,rings=6,turn=0,turb=.0):
    x,y,z=xyz;w,d,h=scale;verts=[];faces=[]
    for i in range(rings+1):
        b=.025+(pi-.05)*i/rings
        for j in range(segments):
            a=2*pi*j/segments+turn
            n=1+turb*(.60*sin(a*3+b)+.40*cos(a*7-b*2))
            verts.append((x+w*n*sin(b)*cos(a),y+d*n*sin(b)*sin(a),z+h*n*cos(b)))
    for i in range(rings):
        for j in range(segments):
            a=i*segments+j;b=i*segments+(j+1)%segments
            faces.append((a,a+segments,b+segments,b))
    faces.append(tuple(range(segments)))
    faces.append(tuple(range(rings*segments,(rings+1)*segments))[::-1])
    batch.add(verts,faces,paint(rgb(tone),.25))

def path(batch,pts,r,tone,n=7,taper=1):
    for i in range(len(pts)-1):
        rod(batch,pts[i],pts[i+1],r*(1+(taper-1)*i/(len(pts)-1)),tone,n,taper=1+(taper-1)/(len(pts)-1))
def hoop(batch,xyz,r,tube,tone,normal=(0,0,1),n=22):
    c=Vector(xyz);normal=Vector(normal).normalized()
    u=normal.cross(Vector((.27,.83,.39))).normalized();v=normal.cross(u)
    path(batch,[tuple(c+r*(u*cos(i*2*pi/n)+v*sin(i*2*pi/n))) for i in range(n+1)],tube,tone,6)
def deck(batch,pts,wide,tone,gap=.19):
    for a,b in zip(pts[:-1],pts[1:]):
        ax,ay,az=a;bx,by,bz=b
        length=sqrt((bx-ax)**2+(by-ay)**2);n=max(1,int(length/gap))
        for i in range(n):
            t=(i+.5)/n
            stone(batch,(ax+(bx-ax)*t,ay+(by-ay)*t,az+(bz-az)*t),(wide,length/n*.95,.081),tone,atan2(by-ay,bx-ax)+pi/2,.027)
def stair(batch,x,y,z,n,dx,dy,dz,tone):
    for i in range(n):
        cube(batch,(x+i*dx,y+i*dy,z+i*dz),(1.07,.29,.13),tone)
def crystal(batch,xyz,h,r,tone,lean=(0,0)):
    x,y,z=xyz;dx,dy=lean
    a=(x+dx*.63,y+dy*.63,z+h*.80);b=(x+dx,y+dy,z+h)
    rod(batch,(x,y,z),a,r,tone,6,.84)
    rod(batch,a,b,r*.84,tone,6,.08)
def slab(batch,xyz,rx,ry,depth,top,side,style=0,risers=None):
    x,y,z=xyz;n=38
    def height(a,rad):
        return ((.33 if style%4==1 else .17)*sin(a*2+.3)+.12*cos(a*3+.6)+.037*sin(a*10))*rad + (risers(a,rad) if risers else 0)
    v=[];f=[]
    sizes=[(.017,0),(.39,0),(.72,0),(1,0),(1,-depth*.29),(.92,-depth*.63),(.66,-depth)]
    for j,(s,dz) in enumerate(sizes):
        for i in range(n):
            a=i*2*pi/n
            scale=1+.085*sin(a*(3+style%3)+style)+.046*cos(a*7-style)+.024*sin(a*13)
            if style%4==2: scale/=max(abs(cos(a)),abs(sin(a)))**.47
            v.append((x+s*scale*rx*cos(a),y+s*scale*ry*sin(a),z+dz+height(a,s)*(1 if j<4 else .73)+.028*sin(i*1.7+j)))
            if j:
                k=(i+1)%n;f.append(((j-1)*n+i,j*n+i,j*n+k,(j-1)*n+k))
    f.extend([tuple(range(n)),tuple(range((len(sizes)-1)*n,len(sizes)*n))[::-1]])
    def col(p,k):
        px,py,pz=p
        c=top if pz>z-.16 or (pz>z-.28 and style%2==0) else side
        return paint(rgb(c),.42)(p,k)
    batch.add(v,f,col)
def scatter(batch,n,rx,ry,z,tones,s=.23):
    for i in range(n):
        a=R.uniform(0,2*pi);rad=R.uniform(.73,1)
        x=cos(a)*rx*rad;y=sin(a)*ry*rad;w=s*R.uniform(.45,1.8)
        stone(batch,(x,y,z+jitter(.14)),(w*1.35,w,w*.66),R.choice(tones),a,.17)
def posts(batch,pts,h,tone):
    for x,y,z in pts: rod(batch,(x,y,z),(x,y,z+h),.065,tone,7,.89)
def reed(batch,x,y,z,color):
    h=R.uniform(.16,.48)
    for i in range(4):
        dx,dy=jitter(.11),jitter(.11)
        rod(batch,(x+dx*.2,y+dy*.2,z),(x+dx,y+dy,z+h+jitter(.11)),.012,color,5,.12)

def brejo(t,a,d):
    slab(t,(0,0,-.09),3.85,2.63,.87,'486053','3e3b31',5)
    slab(t,(-1.90,.75,.13),1.64,1.39,.41,'66714c','414237',7)
    slab(t,(1.62,.96,.18),1.24,1.15,.38,'5f6948','423f32',8)
    pts=[(1.58,-2.21,.23),(.66,-1.25,.29),(-.54,-.52,.31),(-1.88,.65,.34),(0.05,1.02,.31),(1.55,1.10,.36)]
    deck(a,pts,.56,'796247')
    posts(a,pts,.42,'574237')
    for idx,(x,y,z) in enumerate([(-1.54,.68,1.32),(1.38,1.23,.91),(-.48,-.55,.76)]):
        for dx in [-.37,.37]:rod(a,(x+dx,y,.2),(x+dx,y,1.14+z*.52),.074,'594536',7)
        rod(a,(x-.46,y,1.14+z*.52),(x+.46,y,1.14+z*.52),.073,'745b43',7)
        rod(a,(x,y,1.14+z*.52),(x,y,1.02+z*.52),.018,'684d3a',6)
        h=.28+idx*.035;b=1.02+z*.52
        rod(d,(x,y,b-h),(x,y,b),.21,'a7844f',14,.42)
        hoop(d,(x,y,b-h),.195,.026,'b98f52')
        rod(d,(x,y,b-h*.75),(x,y,b-h-.081),.031,'6e553e',7)
    for i in range(35):
        x=R.uniform(-3,3);y=R.uniform(-2.0,2.02)
        if abs(x+.73*y)<.48:continue
        if i%4==0:
            ell(d,(x,y,.045),(.27,.18,.019),'69784b',9,3,turb=.2)
        else:reed(d,x,y,.11,R.choice(['879257','667e55','9c9b65']))
    scatter(t,14,2.8,2,.1,['66594a','535449'],.17)

def costa(t,a,d):
    slab(t,(0,0,-.17),3.97,2.63,.88,'497c80','3d5354',2)
    slab(t,(-1.62,1.03,.09),1.95,1.47,.37,'ac976c','6b6958',4)
    slab(t,(2.44,-.86,-.01),1.04,.91,.29,'8f8e72','555f54',7)
    # Bow and split ship ribs; their dark silhouette reads even at thumbnail size.
    keel=[(-2.9,-.97,.07),(-2.18,-.62,.24),(-1.18,-.20,.30),(-.02,.33,.27),(.98,.70,.12)]
    path(a,keel,.108,'62432d')
    for ix,(x,y,z) in enumerate(keel):
        if ix==4:continue
        for sign in [-1,1]:
            path(a,[(x,y,z),(x+.14,y+sign*.39,z+.18),(x+.26,y+sign*.62,z+.51),(x+.29,y+sign*.73,z+.81-jitter(.11))],.057,'795338',6,.68)
    for sign in [-1,1]:
        path(a,[(x+.17,y+sign*.61,z+.53) for x,y,z in keel[:-1]],.078,'8e6540')
    path(a,[(-1.12,-.25,.35),(-.93,-.10,1.50),(-.74,.04,2.66)],.085,'74533f',7,.63)
    rod(a,(-1.96,-.22,1.99),(.15,.23,2.41),.044,'7b5b43')
    pane(d,[(-1.8,-.18,2.01),(-.5,.07,2.27),(-.81,-.11,1.36),(-1.38,-.41,1.56)],'d1b69a')
    for i in range(30):
        x=R.uniform(-3.2,3.2);y=R.uniform(-2.02,1.88)
        if abs(y-.31*x)<.43:continue
        rr=R.uniform(.13,.51)
        ell(t,(x,y,.02),(rr,rr*.68,rr*.45),R.choice(['a79c7a','697d72','536964']),9,4,turb=.2)
    for x,y in [(1.61,-.37),(2.6,-1.7),(.6,-1.87)]:
        for j in range(4):reed(d,x+jitter(.22),y+jitter(.22),.02,'688c69')

def mina(t,a,d):
    slab(t,(0,0,.03),3.55,2.70,.98,'8b6951','594434',6)
    for x,y,h in [(-2.36,1.06,2.1),(-1.38,1.40,2.39),(-.47,1.64,2.65),(.44,1.71,2.22),(1.37,1.02,1.52)]:
        stone(t,(x,y,h*.46),(.99,1.12,h),R.choice(['866751','725449','8f6c52']),jitter(.28),.15)
    posts(a,[(-1.04,.77,.2),(.16,.77,.2)],1.18,'69472f')
    rod(a,(-1.17,.77,1.38),(.29,.77,1.38),.107,'986b46',7)
    for x in [-.83,-.39,.04]:rod(a,(x,.81,1.36),(x,1.40,1.38),.068,'805838')
    deck(a,[(1.35,-2.31,.16),(.39,-1.34,.22),(-.43,.87,.26)],.79,'876247')
    for dx in [-.23,.23]:
        path(a,[(1.35+dx,-2.31,.25),(.39+dx,-1.34,.30),(-.43+dx,.87,.35)],.022,'5b5a53')
    stone(a,(.46,-1.36,.49),(.69,.91,.32),'5f4736',-.53,.034)
    for i in range(12):
        x=R.uniform(-2.8,2.65);y=R.uniform(-.1,1.83);z=R.choice([.19,.23,.42,1.05])
        for j in range(3):crystal(d,(x+jitter(.25),y+jitter(.22),z),R.uniform(.17,.53),R.uniform(.063,.16),R.choice(['b96835','db9f4e','f0bc57','df974b']),(jitter(.11),jitter(.12)))
    scatter(t,19,3.20,2.38,.19,['876950','ac8867','604c3f'])

def sal(t,a,d):
    slab(t,(0,0,.08),3.97,2.56,.76,'cabba5','887b71',10)
    for x,y,h in [(-2.16,1.06,2.04),(-2.61,.58,1.59),(2.12,.81,1.71),(2.72,1.29,2.06)]:
        for j in range(5):
            factor=1-j*.085
            stone(t,(x+jitter(.06),y+jitter(.07),h*j/5+.27),(1.12*factor,1.07*factor,h*.24),['ddcdb4','cdb99f','b6a896','d7c5ac','af9e88'][j],.35+jitter(.12),.15)
    pts=[(-2.1,.78,1.87),(-1.43,.78,2.32),(-.61,.82,2.62),(.34,.85,2.58),(1.20,.87,2.15),(2.2,.96,1.49)]
    for x,y,z in pts: stone(t,(x,y,z),(.85,.70,.40),'cbb799',0,.17)
    for i in range(15):
        x=-2.32+i%5*1.03+(i//5%2)*.48;y=-1.95+i//5*.56
        rod(d,(x,y,.06),(x,y,.145),.46,R.choice(['e3dcc6','d9cfb7','e7dfcd']),6,.98)
    for x,y,h in [(-1.48,-.47,.88),(1.19,-.65,.87)]:
        rod(a,(x,y,.2),(x,y,h+1),.041,'715c49',7)
        pane(d,[(x,y,h+.92),(x+.74,y+.19,h+.86),(x+.52,y+.20,h+.54),(x,y,h+.63)],'ae795a')
    scatter(t,14,3.56,2.24,.18,['c3b29b','bbaa87','e2d0b2'],.22)

def forja(t,a,d):
    slab(t,(0,0,-.14),3.68,2.63,.92,'416e75','3c4a48',14)
    for x in [-1.76,1.48]:
        slab(t,(x,.37,.17),1.3,1.95,.49,'666d66','484e4d',2)
    deck(a,[(.40,-2.34,.29),(.35,-1.47,.29),(-1.42,-.53,.30),(1.64,.39,.36)],.66,'777463')
    for ix,(x,y,h) in enumerate([(-1.58,.68,1.25),(-2.43,1.04,.86),(1.68,1.16,1.18)]):
        rod(a,(x,y,.23),(x,y,h+.32),.48,'526460',14,.93)
        ell(a,(x,y,h+.29),(.47,.47,.33),'6f7365',12,4)
        for z in [.39,h-.03]:hoop(a,(x,y,z),.49,.043,'aa7650',n=14)
        rod(d,(x,y-.426,.66),(x,y-.485,.66),.16,'ce9853',12)
        route=[(x,y,h+.53),(x,y,2.25+ix*.13),(x*.52,y,2.25+ix*.13),(x*.52,y,.32)]
        path(a,route,.091,'b68058',9)
        cx=x*.73;cy=y-.27;cz=1.04
        hoop(d,(cx,cy,cz),.24,.027,'c09266',(0,1,0),15)
        for k in range(4):
            q=k*pi/2;rod(d,(cx,cy,cz),(cx+.22*cos(q),cy,cz+.22*sin(q)),.018,'b48061',5)
    for y in [-.48,.08,.64]:rod(a,(-.52,y,.26),(1.02,y,.26),.039,'939481',6)
    scatter(t,12,3.15,2.3,.04,['576668','697674','635e58'],.20)

def picos(t,a,d):
    for loc,rx,ry,dep in [((-1.89,.78,.28),1.51,1.52,1.03),((1.29,.92,.12),1.49,1.12,.81),((.53,-1.35,.04),1.58,1.00,.85)]:
        slab(t,loc,rx,ry,dep,'829fa7','465b71',13)
    for x,y,h,r in [(-2.48,1.04,2.46,.38),(-1.57,1.38,2.78,.42),(-1.05,.68,1.64,.28),(1.8,1.23,2.19,.34),(2.59,.57,1.38,.31),(.21,-1.51,.77,.29),(1.45,-1.36,1.15,.19)]:
        crystal(a,(x,y,.22),h,r,'8ebace',(jitter(.48),jitter(.48)))
        for j in range(3):crystal(d,(x+jitter(.44),y+jitter(.39),.15),R.uniform(.31,.92),R.uniform(.09,.18),R.choice(['a8d9df','72a7bd','c9e5e7']),(jitter(.38),jitter(.26)))
    deck(a,[(-1.64,.45,.34),(-.51,.08,.27),(.55,-.73,.23)],.44,'a8c0c0',.22)
    deck(a,[(.63,-.79,.23),(1.00,-.07,.24),(1.50,.54,.32)],.46,'b8cdd1',.19)

def cinza(t,a,d):
    slab(t,(0,0,.04),3.99,2.47,.86,'8b7e76','5d514d',3,lambda a,r:.18*sin(a*3)*r)
    for k, (x,y,h) in enumerate([(-1.8,-.4,.42),(-.84,-.51,.26),(.55,.44,.24),(1.72,-.45,.55),(1.27,1.24,.43)]):
        ell(t,(x,y,.02),(1.24,.72,h),['a19488','93837a','a49584','8a7975','a28b7c'][k],20,6,.31,.25)
    for i in range(7):
        z=.25+i*.218
        stone(a,(-1.36+i*.049,.98,z),(1.31-i*.08,.95-i*.069,.26),R.choice(['665454','85726a','746565']),.14+jitter(.11),.117)
    for i in range(4):stone(a,(-1.47+i*.37,.92,1.86+jitter(.13)),(.29,.39,.34),'7a655d',jitter(.17),.15)
    for x,y in [(1.91,-.13),(.9,-.53),(-.02,-1.29)]:
        rod(a,(x,y,.15),(x,y,1.42),.035,'5d4c45',7)
        pane(d,[(x,y,1.37),(x+.55,y+.13,1.28),(x+.43,y+.21,.91),(x,y,1.01)],'955e57')
    scatter(t,18,3.66,2.1,.09,['786963','ae9a8e','6b5f56'],.20)

def cobre(t,a,d):
    slab(t,(-1.27,.37,.02),2.59,2.39,.86,'8d6b55','59453b',6)
    slab(t,(1.62,.43,.48),1.96,1.94,1.12,'a18366','664e3e',11)
    slab(t,(1.87,.83,1.22),1.33,1.33,1.24,'9a7b61','6a5141',15)
    for x,y,z,k in [(2.1,.35,1.25,.80),(-2.27,.21,.33,.66),(.98,.66,1.04,.73)]:
        for i in range(5):crystal(d,(x+jitter(.30),y+jitter(.38),z+jitter(.21)),R.uniform(.09,k),.09,R.choice(['80927a','5f9687','ba885b']),(.14,jitter(.2)))
    for x in [1.02,2.43]:
        for y in [-.99,-.17]:
            rod(a,(x,y,.12),(x,y,2.71),.076,'735646',8)
    for z in [.39,1.19,2.62]:
        deck(a,[(1.05,-.57,z),(2.42,-.57,z)],.81,'b38761')
    for z in [.2,1.24]:
        deck(a,[(-2.18,-1.52,z),(-1.04,-1.21,z),(.34,-.91,z),(1.2,-.63,z)],.45,'8c684f')
    for x in [1.8,2.08]:rod(a,(x,-.59,.25),(x,-.59,2.60),.016,'d99e5f',5)
    hoop(d,(1.71,-.63,2.52),.26,.052,'a26c4a',(0,1,0),18)
    scatter(t,19,3.12,2.2,.12,['886a53','b18868','826f58'],.19)

def biblioteca(t,a,d):
    slab(t,(0,0,.06),3.61,2.72,.81,'6c594e','4a3d38',6)
    slab(t,(0,.08,.24),2.74,2.12,.31,'a08461','68513f',10)
    # Open-roof library deliberately exposes the books and tables from the hub camera.
    for x,y,side in [(-1.98,.32,0),(-1.34,1.30,1),(-.22,1.45,1),(1.02,1.28,1),(2.00,.65,0)]:
        dim=(.29,.94,1.91) if side==0 else (.96,.29,1.91)
        cube(a,(x,y,1.14),dim,'72523f')
        for h in [.45,.84,1.23,1.65,1.99]:
            dim=(.39,1.00,.093) if side==0 else (1.00,.39,.093)
            cube(a,(x,y,h),dim,'b18b5c')
            if h>1.8:continue
            for i in range(6):
                v=(i-2.5)*.127;hz=R.uniform(.10,.27)
                xx=x+.18 if side==0 else x+v
                yy=y+v if side==0 else y-.18
                cube(d,(xx,yy,h+.05+hz/2),(.12,.093,hz) if side==0 else (.093,.12,hz),R.choice(['84554f','9c7d4e','598178','779183','664e53','ae8a64']))
    for x,y in [(-.72,-.39),(.85,-.54)]:
        cube(a,(x,y,.66),(.92,.60,.09),'a07a53')
        for dx in [-.34,.34]:
            for dy in [-.20,.20]:rod(a,(x+dx,y+dy,.23),(x+dx,y+dy,.62),.034,'6b5140')
        cube(d,(x-.08,y,.725),(.39,.27,.04),'d7c6a4')
    for i in range(8):
        az=i*2.399
        pts=[(-2.36,.94,2.17),(-1.93+.24*cos(az),.90+.28*sin(az),1.92),(-1.03+.4*cos(az),.66+.22*sin(az),1.27+jitter(.29)),(.12+.45*cos(az),.38+.35*sin(az),.35+jitter(.21))]
        path(d,pts,.036,R.choice(['63704b','74624b','7b784e']),6,.35)
    scatter(t,12,3.34,2.35,.1,['7d6b58','836a58','9f886f'],.19)

def esporos(t,a,d):
    slab(t,(0,0,.04),3.71,2.74,.86,'626548','48453a',9)
    for ix,(x,y,h,k) in enumerate([(-2.11,.75,1.74,.92),(-1.02,1.48,2.05,.74),(.46,1.38,1.70,1.02),(1.97,1.01,1.19,.67),(2.13,-.35,.98,.65),(-2.59,-.51,.84,.49),(.90,-1.22,.91,.49)]):
        dx=jitter(.21)
        path(a,[(x,y,.16),(x+dx*.35,y,.36+h*.27),(x+dx,y,.19+h)],k*.105,'a38c7b',9,.71)
        ell(d,(x+dx,y,h+.21),(k,k*.83,k*.33),['956394','9c729a','be786e','a96592','a4759b','b2869b','c58578'][ix],16,5,turb=.12)
        ell(a,(x+dx,y,h+.10),(k*.83,k*.74,k*.092),'c9af9c',14,3,turb=.1)
        for j in range(10):
            theta=j*2*pi/10
            rod(a,(x+dx+cos(theta)*k*.25,y+sin(theta)*k*.20,h+.09),(x+dx+cos(theta)*k*.70,y+sin(theta)*k*.61,h+.105),.011,'866874',5)
    for i in range(24):
        x=R.uniform(-2.95,3);y=R.uniform(-2,2)
        if abs(x-.24*y)<.51:continue
        k=R.uniform(.071,.19)
        ell(d,(x,y,.17+k),(k,k*.82,k*.42),R.choice(['a06c8f','d0a996','8d925e','b7828d']),8,4,turb=.22)
        if i%3==0:reed(d,x-.14,y,.14,'85935e')

def arvore(a,d,x,y,z,h,inversa=False,tone='728345'):
    dir=-1 if inversa else 1; branch=[]
    for i in range(4):
        phi=i*2.399;x1=x+cos(phi)*h*.30;y1=y+sin(phi)*h*.33
        z1=z+dir*h*(.71+i*.065)
        branch.append((x1,y1,z1))
        path(a,[(x,y,z+dir*h*.36),(x1*.5+x*.5,y1*.5+y*.5,z+dir*h*.61),(x1,y1,z1)],h*.042,'74614a',6,.24)
    path(a,[(x,y,z),(x-.06,y,z+dir*h*.33),(x+.09,y-.06,z+dir*h*.73)],h*.066,'6d5843',8,.25)
    for i,(xx,yy,zz) in enumerate(branch):
        rr=h*(.28+(i%3)*.042)
        ell(d,(xx,yy,zz),(rr,rr*.79,rr*.62),tone,11,5,turb=.24)

def invertido(t,a,d):
    slab(t,(0,0,.10),3.68,2.63,.85,'586e52','3f5046',7)
    slab(t,(-.96,.90,2.07),2.30,1.37,.51,'758565','4f6457',13)
    slab(t,(1.79,1.31,1.12),1.07,.92,.67,'70805e','4c5e52',8)
    for x,y,h in [(-2.20,.94,1.19),(-1.29,.66,1.37),(-.14,1.01,1.13)]:
        arvore(a,d,x,y,1.68,h,True,'617b62')
    for x,y,h in [(1.83,.83,1.30),(2.63,-.38,.92),(-2.64,-.48,.71)]:
        arvore(a,d,x,y,.21,h,False,'8a9b61')
    path(a,[(.90,1.2,1.20),(.42,.70,1.26),(.04,.56,1.73),(-.33,.34,2.09)],.044,'846448',7)
    stair(a,1.62,-.28,.26,6,-.14,.16,.142,'a29975')
    for i in range(13):
        x,y=R.uniform(-3.1,2.9),R.uniform(-2.10,.90)
        if abs(x)<.5:continue
        reed(d,x,y,.16,'9ba56a')

def bastilha(t,a,d):
    slab(t,(0,0,.08),3.55,2.65,1.00,'5f6674','414552',10)
    stone(t,(0,.56,.34),(5.40,3.32,.48),'6e7077',0,.044)
    for x,y,h in [(-2.17,.51,2.04),(2.17,.51,1.65),(-1.85,1.79,1.42),(1.80,1.86,1.40)]:
        stone(a,(x,y,h*.52+.26),(.85,.85,h),'555b6a',.0,.058)
        cube(a,(x,y,h+.22),(1.00,1.00,.18),'7b7e88')
        for dx,dy in [(-.37,-.37),(-.37,.37),(.37,-.37),(.37,.37)]:
            cube(a,(x+dx,y+dy,h+.41),(.2,.2,.23),'646978')
        rod(d,(x,y,h+.24),(x,y,h+.96),.054,'bf9568',8,.39)
        hoop(d,(x,y,h+.79),.18,.014,'c4ab83',n=13)
    for x in [-1.53,1.53]:
        cube(a,(x,.54,.75),(1.13,.53,.79),'606572')
        for j in range(4):cube(a,(x-.41+j*.28,.54,1.24),(.17,.42,.23),'7a7a81')
    cube(a,(0,1.80,.75),(3.86,.44,.77),'626678')
    stair(a,.0,-2.19,.15,7,0,.24,.067,'85929b')
    for x in [-.73,.73]:rod(d,(x,-.02,.40),(x,-.02,1.28),.032,'b19171',7,.37)
    scatter(t,15,3.2,2.22,.06,['666777','777c86','53576a'])

def recife(t,a,d):
    slab(t,(0,0,-.05),3.72,2.68,.84,'6a9d9b','385e61',8)
    slab(t,(-.26,.43,.17),2.7,1.76,.32,'a5a68b','60756a',5)
    for sign in [-1,1]:
        # Two curved shell leaves with radial growth lines.
        v=[];f=[];n=19;m=5
        for i in range(m+1):
            rr=.04+i*.258
            for j in range(n):
                az=(-1.25+j*2.5/(n-1));corr=1+.048*sin(j*1.9)
                v.append((rr*sin(az)*corr, .62+sign*rr*cos(az)*.82, .48+rr*(.22 if sign<0 else 1.07)+.046*cos(j*1.8)))
                if i and j:
                    idx=len(v)-1;f.append((idx-n-1,idx-1,idx,idx-n))
        d.add(v,f,paint(rgb('dfc4aa' if sign<0 else 'd6a9a0'),.29))
        for j in range(0,n,2):
            path(a,[v[i*n+j] for i in range(m+1)],.019,'b88f84',5)
    ell(d,(0,.49,.72),(.31,.31,.29),'eee1c7',15,7)
    for i in range(17):
        x=R.uniform(-3.1,3.1);y=R.uniform(-2.01,2.02)
        if (x/.96)**2+((y-.37)/1.28)**2<1.3:continue
        k=R.uniform(.20,.52);col=R.choice(['c99081','9c839f','d6ae91','a75f68','bc9e9e'])
        for j in range(6):
            theta=j*2.399
            path(a,[(x,y,.17),(x+cos(theta)*k*.60,y+sin(theta)*k*.58,.25+k*.50),(x+cos(theta)*k,y+sin(theta)*k,.22+k+.12*j)],.033,col,6,.19)
    scatter(t,21,3.27,2.32,.035,['a99987','778d7f','9da786'],.27)

def espelhos(t,a,d):
    slab(t,(0,0,.05),3.57,2.67,.83,'79677c','4f465d',2)
    stone(t,(0,.05,.25),(5.65,3.86,.30),'9a8ca0',0,.04)
    for i in range(7):
        for j in range(5):
            cube(t,(-2.27+i*.76,-1.53+j*.73,.411),(.736,.708,.036),['c6b6ad','73687c','a398aa'][(i+j*2)%3])
    for i,(x,y,h) in enumerate([(-1.91,.26,1.77),(-.89,1.11,2.03),(.29,1.30,2.24),(1.49,.97,1.83),(2.19,.35,1.46)]):
        half=.34
        for dx in [-half,half]:
            cube(a,(x+dx,y,h*.5+.42),(.065,.10,h),'b99566')
        for z in [.44,h+.43]:
            cube(a,(x,y,z),(.73,.10,.09),'ceb385')
        cube(d,(x,y-.004,h*.5+.43),(.574,.048,h-.12),['8e9fb0','8fa1ba','bac1cf','687c98','9ba8be'][i])
        for j in range(3):
            rod(d,(x-.23+j*.145,y-.034,.64+j*.18),(x-.11+j*.145,y-.034,.99+j*.17),.016,'cad2da',4,.55)
    for x in [-2.27,2.27]:
        rod(a,(x,-.81,.42),(x,-.81,1.13),.07,'a78767',8)
        ell(d,(x,-.81,1.19),(.097,.097,.13),'dfc58c',9,5)
    for j in range(6):
        cube(a,(-1.91+j*.7,-1.87,.42),(.43,.1,.1),'a18a94')

def pomar(t,a,d):
    slab(t,(0,0,.10),3.68,2.63,.88,'717852','4f5340',5)
    slab(t,(-.43,.67,.57),2.75,1.83,.66,'849061','615e4d',10)
    slab(t,(-.73,1.05,1.02),2.03,1.39,.80,'869769','66684e',11)
    for x,y,z,h in [(-1.92,.84,1.12,.87),(-.80,1.55,1.11,.89),(.30,1.08,1.08,.95),(1.55,.37,.66,.78),(2.47,-.57,.27,.91),(-2.35,-.49,.60,.84),(-1.39,-1.32,.22,.66)]:
        arvore(a,d,x,y,z,h,False,R.choice(['849853','688951','9a9c63']))
        for j in range(6):
            az=j*2.399;ell(d,(x+cos(az)*h*.29,y+sin(az)*h*.28,z+h*.78+jitter(.11)),(.071,.066,.072),'caa25e',7,4)
    path(d,[(.99,1.07,1.10),(1.11,.56,1.12),(1.34,.36,.71),(1.51,-.03,.68),(1.58,-.44,.30),(1.10,-1.01,.30),(.81,-1.58,.21)],.145,'7bb3b6',9)
    ell(d,(.72,-1.43,.201),(.70,.48,.046),'7b9f9f',14,4)
    stair(a,-.56,-2.03,.20,7,-.05,.22,.112,'b8aa84')
    scatter(t,13,3.09,2.29,.06,['968b6b','857b61','6f6b53'],.19)

def ossadas(t,a,d):
    slab(t,(0,0,.08),3.96,2.49,.92,'ad8f68','6d5749',3)
    slab(t,(-2.02,1.00,.18),1.46,1.31,.94,'9d775c','765644',5)
    for i in range(7):
        z=1.16+.27*sin(i*.46);x=-1.76+i*.47;y=.36+i*.112
        ell(a,(x,y,z),(.25,.25,.19),'cfbb94',11,5,turb=.12)
        for s in [-1,1]:
            pts=[(x,y,z),(x-.09,y+s*.46,z+.18),(x-.17,y+s*.82,z-.02),(x-.24,y+s*1.04,z-.37),(x-.36,y+s*1.13,z-.79)]
            path(a,pts,.085,'c5b395',8,.39)
    # Weathered fossil, no living anatomy or gore.
    ell(a,(1.97,1.27,.83),(.70,.55,.41),'d2bc99',13,6,turb=.16)
    ell(a,(2.33,.91,.58),(.54,.34,.19),'c4ae88',11,6,turb=.13)
    ell(d,(2.04,.768,.84),(.18,.042,.15),'675544',9,5)
    for i in range(5):
        rod(a,(2.10+i*.11,.652,.60),(2.10+i*.11,.642,.47),.035,'ddc4a0',7,.42)
    for x,y in [(-2.39,-1.06),(-1.53,-1.79),(.14,-1.68),(2.16,-.65)]:
        path(a,[(x-.48,y,.20),(x,y+.08,.28),(x+.53,y+.28,.21)],.081,'c4ab85',7,.72)
    scatter(t,25,3.57,2.16,.09,['ae8a69','967459','b89b75'],.24)

def rubra(t,a,d):
    slab(t,(0,0,-.07),3.81,2.66,1.08,'574746','3f3338',9)
    # A caldera, not a cone: the high ring breaks toward a cooled lava channel.
    for i in range(21):
        phi=i*2*pi/21
        if 4.40<phi<5.55:continue
        x=1.76*cos(phi)-.38;y=1.34*sin(phi)+.65
        h=.66+R.uniform(0,1.23)
        stone(t,(x,y,.15+h*.48),(.80,.66,h),R.choice(['534449','675054','463940','70554f']),phi,.155)
    ell(d,(-.39,.65,.27),(1.33,.97,.071),'ce6343',20,6,turb=.20)
    ell(d,(-.43,.69,.32),(.71,.61,.037),'eca250',17,5,turb=.18)
    for i in range(7):
        x=R.uniform(-1.58,.72);y=R.uniform(-.24,1.40)
        ell(a,(x,y,.34),(.24,.16,.044),'76504a',9,4,turb=.3)
    path(d,[(.69,-.18,.22),(.11,-.44,.15),(.36,-.83,.13),(1.02,-1.19,.18),(1.23,-1.69,.14),(.91,-2.12,.12)],.16,'e17d43',10)
    path(d,[(.71,-.21,.31),(.11,-.44,.25),(.38,-.81,.23),(1.03,-1.18,.28),(1.24,-1.68,.24),(.91,-2.12,.22)],.046,'edaa5e',7)
    for x,y,h in [(-2.72,-.16,.91),(2.47,.02,1.17),(2.13,-1.12,.69),(-1.96,-1.37,.43)]:
        for j in range(4):
            crystal(a,(x+jitter(.39),y+jitter(.36),.15),h*R.uniform(.50,1.22),.23,R.choice(['655259','4a3d48','5c4e54']),(jitter(.21),jitter(.20)))
    scatter(t,22,3.34,2.21,.08,['685052','523e48','604b51'],.21)

BIOMAS=[
("brejo-sinos",brejo),("costa-afundada",costa),("mina-ambar",mina),("desfiladeiro-sal",sal),("forja-submersa",forja),
("picos-vidro",picos),("deserto-cinza",cinza),("falesias-cobre",cobre),("biblioteca-viva",biblioteca),
("campo-esporos",esporos),("bosque-invertido",invertido),("bastilha-trovao",bastilha),("recife-madreperola",recife),
("salao-espelhos",espelhos),("pomar-celeste",pomar),("vale-ossadas",ossadas),("cratera-rubra",rubra)]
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

def exportar(slug,fn,out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0; bpy.context.scene.unit_settings.system='METRIC'
    R.seed(slug)
    natural=material('Solo e arquitetura',.89); accents=material('Detalhes e vegetação',.78)
    terreno=Batch('01 Terreno',natural); arquitetura=Batch('02 Marco do bioma',natural); detalhes=Batch('03 Detalhes e revestimentos',accents)
    fn(terreno,arquitetura,detalhes)
    aplicar_acabamento(slug,terreno,arquitetura,detalhes,(R,jitter,hoop,rod,path,ell,reed,scatter,stone,stair,crystal))
    for b in (terreno,arquitetura,detalhes):
        if b.v:b.output()
    bpy.ops.export_scene.gltf(filepath=str(out/(slug+'.glb')),export_format='GLB',export_yup=True,export_normals=True,export_materials='EXPORT')
    s=iluminar(slug)
    s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
    s.render.resolution_x=640;s.render.resolution_y=538;s.render.resolution_percentage=100
    s.render.film_transparent=True;s.render.image_settings.file_format='WEBP'
    s.render.image_settings.color_mode='RGBA';s.render.image_settings.quality=88;s.render.filepath=str(out/(slug+'.webp'))
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(slug+'.blend')),compress=True)
    bpy.ops.render.render(write_still=True)
    print('WILDDRAW OK: '+slug,flush=True)

args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]);out.mkdir(parents=True,exist_ok=True)
selecao=set(args[1:])
assert selecao.issubset(set(n for n,f in BIOMAS))
for slug,fn in BIOMAS:
    if not selecao or slug in selecao: exportar(slug,fn,out)
