"""Segunda passada de acabamento para as oito últimas referências."""
from math import cos, sin, pi
from mathutils import Vector

def aplicar_acabamento(slug, t, a, d, ferramenta):
    R, jitter, hoop, rod, path, ell, reed, scatter, stone, stair, crystal = ferramenta
    def cog(batch,xyz,r,tone,axis=(0,0,1)):
        hoop(batch,xyz,r,.041,tone,axis,22)
        c=Vector(xyz);axis=Vector(axis).normalized()
        u=axis.cross(Vector((.3,.45,.64))).normalized();v=axis.cross(u)
        for i in range(15):
            az=i*2*pi/15
            v0=u*cos(az)+v*sin(az)
            rod(batch,tuple(c+v0*.97*r),tuple(c+v0*1.15*r),.033,tone,6,.78)

    def branchlet(batch,root,az,k,tone):
        x,y,z=root;
        end=(x+cos(az)*k*.87,y+sin(az)*k*.87,z+k)
        path(batch,[root,(x+cos(az)*k*.42,y+sin(az)*k*.52,z+k*.50),end],k*.068,tone,7,.26)
        for j in range(2):
            t=.42+j*.23
            xx=x+cos(az)*k*.87*t;yy=y+sin(az)*k*.87*t;zz=z+k*t
            b=az+(.69 if j else -.62)
            rod(batch,(xx,yy,zz),(xx+cos(b)*k*.34,yy+sin(b)*k*.34,zz+k*.24),k*.035,tone,5,.15)

    def acabamento(slug,t,a,d):
        R.seed(slug+'-acabamento-v2')
        if slug=="campo-esporos":
            for x,y,h,k in [(-2.11,.75,1.74,.92),(-1.02,1.48,2.05,.74),(.46,1.38,1.70,1.02),(1.97,1.01,1.19,.67),(2.13,-.35,.98,.65),(-2.59,-.51,.84,.49),(.90,-1.22,.91,.49)]:
                for j in range(14):
                    theta=j*2*pi/14
                    x1=x+cos(theta)*k*.79;y1=y+sin(theta)*k*.68
                    rod(a,(x+cos(theta)*k*.22,y+sin(theta)*k*.18,h+.05),(x1,y1,h+.135),.015,'bba18f',5,.74)
                    if j%2==0:
                        ell(d,(x+cos(theta)*k*.44,y+sin(theta)*k*.37,h+.43*k+.045),(.044,.038,.014),'d6aa9c',7,3)
                for n in range(3):
                    x0,y0=x+jitter(.46),y+jitter(.42);sk=R.uniform(.10,.29)
                    reed(d,x0,y0,.23,'8c9b68')
                    rod(a,(x0,y0,.21),(x0+.03,y0,sk+.21),sk*.16,'b99f8a',6)
                    ell(d,(x0+.03,y0,sk+.21),(sk*.58,sk*.48,sk*.24),R.choice(['a87896','b58c8e','d3aa92']),10,4)
            scatter(t,22,3.30,2.33,.13,['79765a','635847','928761'],.20)
        if slug=="bosque-invertido":
            for x,y,h in [(-2.37,.78,1.15),(-1.66,.14,1.06),(-1.16,1.03,1.42),(-.72,.30,1.28),(-.24,.58,1.02),(.22,1.03,.75)]:
                z=1.82
                for j in range(3):
                    dx=jitter(.23);dy=jitter(.18)
                    path(a,[(x,y,z),(x+dx*.23,y+dy*.35,z-h*.39),(x+dx,y+dy,z-h*.75),(x+dx*1.42,y+dy*1.4,z-h)],.047,R.choice(['79694f','645748','847058']),7,.15)
                    for i in range(4):ell(d,(x+dx+jitter(.16),y+dy+jitter(.13),z-h*.79+i*.071),(.095,.074,.050),'708761',8,3)
            for i in range(14):
                az=i*2.399;x=-1.01+cos(az)*1.91;y=.94+sin(az)*1.15
                stone(t,(x,y,1.88+jitter(.13)),(.55,.43,.43),R.choice(['798865','637761','84936e']),az,.15)
            for i in range(17):
                x=R.uniform(-3.3,2.78);y=R.uniform(-1.87,1.30)
                if abs(x+.25*y)<.53:continue
                reed(d,x,y,.19,'96a86c')
        if slug=="bastilha-trovao":
            for x,y,h in [(-2.17,.51,2.04),(2.17,.51,1.65),(-1.85,1.79,1.42),(1.80,1.86,1.40)]:
                for level in range(round(h/.18)):
                    z=.31+level*.18
                    for j in range(3):
                        xx=x+(j-1)*.24+(level%2)*.049
                        stone(a,(xx,y-.41,z),(.23,.12,.176),R.choice(['686b76','767a84','606571','7b7d84']),jitter(.05),.061)
                    if level%3==1:stone(a,(x+.44,y-.17+jitter(.19),z),(.11,.33,.182),'676e7b',jitter(.09),.09)
                cog(d,(x,y,h+.51),.23,'9d8067')
                for s in [-1,1]:rod(d,(x,y,h+.80),(x+s*.41,y-.38,h+.22),.020,'a28266',6,.94)
            for x in [-1.53,1.53]:
                for i in range(4):stone(a,(x+(i-1.5)*.26,.24,.56+(i%2)*.22),(.25,.08,.21),'777987',0,.06)
            for i in range(15):
                x=R.uniform(-1.59,1.59);y=R.uniform(-.26,1.42)
                stone(t,(x,y,.60),(.28,.32,.051),R.choice(['817d80','a19d99','6e717d']),jitter(.14),.04)
            for x in [-.68,.68]:rod(a,(x,-.09,.52),(x,-.09,1.64),.081,'7a7477',8)
            rod(a,(-.71,-.09,1.62),(.71,-.09,1.62),.071,'958987',8)
        if slug=="recife-madreperola":
            for x,y,z,k,az,tone in [(-2.1,.38,.20,.70,.25,'a56d78'),(-1.77,1.38,.26,.56,2.14,'bf998b'),(1.90,.49,.15,.89,.45,'ac818f'),(2.68,-.73,.09,.55,1.71,'d1a192'),(-1.48,-1.04,.22,.37,-.88,'b697a7')]:
                for i in range(10):
                    theta=az+(i-4.5)*.14
                    branchlet(a,(x,y,z),theta,k*(1.06-abs(i-4.5)*.065),tone)
            for i in range(23):
                x=R.uniform(-3.26,3.21);y=R.uniform(-2.1,1.91)
                if abs(x)<.85 and -.20<y<1.30:continue
                k=R.uniform(.09,.28)
                ell(d,(x,y,.18),(k,.69*k,.21*k),R.choice(['ceaf9b','937b97','dda89b','a3acad']),10,4,turb=.26)
            for j in range(7):
                az=j*.88;ell(d,(.32*cos(az),.49+.24*sin(az),.46),(.053,.053,.047),'dfc8a8',8,4)
        if slug=="salao-espelhos":
            # Colonnade broken at the entrance; inlays and frames are built geometry, not decals.
            for i,(x,y,h) in enumerate([(-1.91,.26,1.77),(-.89,1.11,2.03),(.29,1.30,2.24),(1.49,.97,1.83),(2.19,.35,1.46)]):
                for side in [-1,1]:
                    xx=x+side*.35
                    stone(a,(xx,y,.48),(.21,.23,.13),'ac8f70',0,.067)
                    for z in [.64,h+.24]:rod(a,(xx,y-.10,z),(xx,y-.11,z+.104),.062,'c5a67d',10)
                    for j in range(7):
                        z=.60+j*h/8
                        rod(d,(xx-.024,y-.069,z),(xx+.025,y-.069,z+.093),.015,'e4c998',5)
                cog(d,(x,y-.052,h+.50),.098,'c4a579',(0,-1,0))
            for x in [-2.34,2.34]:
                for y in [-.20,.54,1.29]:
                    stone(t,(x,y,.34),(.37,.39,.26),'7d6f84',jitter(.26),.095)
                    if y>.3:rod(a,(x,y,.42),(x,y,1.17),.113,'aa929c',10,.79)
            for j in range(20):
                az=j*2*pi/20;xx=cos(az)*.51;yy=-.39+sin(az)*.51
                stone(d,(xx,yy,.44),(.20,.066,.023),'c7a989',az+pi/2,.036)
            stair(t,.0,-2.38,.15,3,0,.23,.089,'a595a0')
            scatter(t,23,3.20,2.28,.10,['7a6a80','9d8794','827084'],.18)
        if slug=="pomar-celeste":
            for z,y,x0,n in [(.54,-.53,-2.44,12),(1.0,.10,-2.18,10),(.33,-1.33,-1.78,5)]:
                for i in range(n):
                    x=x0+i*.32
                    stone(t,(x,y+sin(i*.27)*.12,z-.16),(.32,.34,.23),R.choice(['8b8066','a09474','756b55']),jitter(.10),.082)
            for x,y,z in [(1.11,.55,1.11),(1.28,.28,.79),(1.56,-.22,.51),(1.37,-.84,.33),(.96,-1.39,.21)]:
                for i in range(4):
                    dx=jitter(.23);dy=jitter(.14)
                    ell(d,(x+dx,y+dy,z+jitter(.025)),(.10,.055,.028),R.choice(['c0d2c1','a1c5c0','809e9c']),9,4)
                stone(t,(x+.20,y,z-.08),(.28,.19,.24),'8a836e',z,.12)
            for i in range(22):
                x=R.uniform(-2.9,2.9);y=R.uniform(-2.0,1.79)
                if abs(x-.2)<.59:continue
                for j in range(2):
                    k=R.uniform(.06,.13);z=.20+(y>.15)*.47
                    ell(d,(x+jitter(.14),y+jitter(.12),z+k),(k*.77,k*.69,k*.65),R.choice(['9ea467','c9b278','87965d']),8,4)
        if slug=="vale-ossadas":
            for k,(x,y,h) in enumerate([(-2.18,.40,.42),(-1.27,-1.27,.29),(.36,.87,.36),(1.47,-1.31,.39),(2.43,.50,.28)]):
                ell(t,(x,y,.05),(1.04,.53,h),R.choice(['b99b74','a98665','c2a078']),16,5,.22,.26)
            for i in range(23):
                x=R.uniform(-3.45,3.37);y=R.uniform(-2.08,2.14)
                if abs(y-.33*x)<.38:continue
                k=R.uniform(.08,.24);theta=R.uniform(0,2*pi)
                stone(t,(x,y,.19),(k*1.3,k,k*.72),R.choice(['a68a6c','836d53','c5a882']),theta,.19)
            for i in range(11):
                x=-1.91+i*.36;y=-.99+.28*sin(i*.55);z=.34+(i%3)*.052
                ell(a,(x,y,z),(.085,.072,.060),'c6ae8e',9,4,turb=.28)
            for x,y in [(-2.51,-.27),(-1.85,.70),(.87,-.91)]:
                for j in range(3):
                    path(a,[(x+j*.19,y,.18),(x+j*.19-.07,y-.14,.43),(x+j*.19-.15,y-.25,.54)],.037,'cfb99a',6,.37)
        if slug=="cratera-rubra":
            for i in range(35):
                az=i*2*pi/35;r=R.uniform(1.1,1.71)
                if 4.35<az<5.52:continue
                x=-.38+r*cos(az);y=.65+r*.73*sin(az);z=R.uniform(.20,.47)
                k=R.uniform(.13,.38)
                stone(t,(x,y,z),(k*1.38,k,k*.67),R.choice(['695453','4c424b','7b5956','68474a']),az,.19)
            for i in range(15):
                x=.77+.32*sin(i*.49);y=-.41-i*.117;z=.17
                for sign in [-1,1]:
                    k=R.uniform(.04,.13)
                    stone(t,(x+sign*(.26+jitter(.06)),y,z),(k*.89,k*1.91,k),R.choice(['675054','4e3d46','937360']),i*.26,.18)
            for x,y,z in [(-2.11,-.54,.24),(1.86,-.35,.26),(2.14,.47,.45),(-1.46,1.32,.80)]:
                for j in range(3):
                    k=R.uniform(.10,.24);xx=x+jitter(.18);yy=y+jitter(.17)
                    crystal(a, (xx,yy,z),k,k*.29,R.choice(['584850','735259','493c46']),(jitter(.14),jitter(.17)))
            for x,y in [(-.53,.91),(-.76,.42),(.05,.63)]:
                path(d,[(x,y,.342),(x+.12,y-.20,.345),(x+.36,y-.3,.346)],.022,'edb160',5,.53)
    acabamento(slug,t,a,d)
