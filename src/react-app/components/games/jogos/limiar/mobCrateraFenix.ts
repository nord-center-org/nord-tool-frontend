import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function fenixDeBasalto(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:fenix:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const body=artic(root,"corpo",[0,.87,-.08]),b=bancadaMob(body),h=artic(body,"cabeca",[0,1.02,.03]),hm=bancadaMob(h),tail=artic(body,"cauda",[0,.86,-.36]),tm=bancadaMob(tail);
  const asa='#382a39', quente='#9c454b', crista='#d5805b'
  const pena=(a:number[],m:number[],e:number[],w:number,cor:string,bm=b)=>{
    const p=new T.Vector3(...a), meio=new T.Vector3(...m), end=new T.Vector3(...e)
    const curva=new T.QuadraticBezierCurve3(p,meio,end)
    const lado=new T.Vector3().crossVectors(end.clone().sub(p),new T.Vector3(0,.2,.98)).normalize()
    const g=new T.IcosahedronGeometry(1,3), at=g.getAttribute('position')
    const cores:number[]=[]
    const grafite=new T.Color(cor), brasa=new T.Color(crista)
    for(let i=0;i<at.count;i++){
      const x=at.getX(i),y=at.getY(i),u=(at.getZ(i)+1)*.5
      const corte=Math.cos(24*u+7*x)>0?.92:1
      const v=curva.getPoint(u).addScaledVector(lado,w*x*corte)
      v.z+=y*w*.32+x*x*w*.20
      at.setXYZ(i,v.x,v.y,v.z)
      const c=grafite.clone().lerp(brasa,Math.pow(u,4)*(.35+.4*Math.abs(x))+.11*Math.max(0,Math.cos(u*24+6*x)))
      cores.push(c.r,c.g,c.b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(cores,3));g.computeVertexNormals()
    bm.malha(g,'#ffffff').material.vertexColors=true
  }
  b.ovo(asa,[0,.87,-.12],[.25,.35,.39],-.57)
  b.ovo(quente,[0,1.00,.075],[.214,.27,.255],-.3)
  hm.galho(asa,[[0,1.02,.03,.17],[0,1.20,.11,.133],[0,1.40,.251,.106]],9)
  hm.ovo(asa,[0,1.43,.29],[.143,.142,.191],-.18)
  hm.galho('#bb765f',[[0,1.445,.401,.078],[0,1.416,.531,.047],[0,1.35,.546,.008]],8)
  for(let i=-2;i<=2;i++){
    pena([i*.049,1.50,.257],[i*.06,1.68,.22],[i*.106,1.69-Math.abs(i)*.044,.03],.053,quente,hm)
    pena([i*.054,.86,-.36],[i*.149,.60,-.67],[i*.225,.42-Math.abs(i)*.028,-1.06+.081*Math.abs(i)],.142,asa,tm)
  }
  for (const s of [-1,1]) {
    hm.olho(s*.106,1.458,.402,.033,'#ffa451')
    const wing=artic(body,"asa:"+s,[s*.17,1.04,-.047]),wm=bancadaMob(wing);wm.galho(asa,[[s*.17,1.04,-.047,.127],[s*.55,1.32,-.089,.103],[s*.90,1.52,-.15,.062],[s*1.18,1.53,-.29,.017]],10)
    for(let i=0;i<8;i++){
      const x=.37+i*.102,y=1.21+i*.052
      const feather=bancadaMob(artic(wing,"pena:"+s+":"+i,[s*x,y,-.11]));pena([s*x,y,-.11],[s*(x+.13),y-.08,-.29],[s*(x+.31),y-.36+i*.024,-.56-i*.041],.115,i%2?'#482f3e':asa,feather)
      if(i<6)pena([s*(x-.128),y+.008,-.024],[s*(x+.015),y-.055,-.129],[s*(x+.115),y-.19,-.34-i*.019],.10,i%2?quente:'#713d4c',wm)
    }
    for(let i=0;i<4;i++){
      pena([s*.11,1.20-i*.047,.176],[s*.14,1.092-i*.036,.246],[s*.064,1.005-i*.048,.274],.076,i%2 ? quente:'#743442')
    }
    const lm=bancadaMob(artic(body,'perna:'+s,[s*.128,.76,.02]));lm.galho('#85574e',[[s*.128,.76,.02,.070],[s*.17,.45,-.014,.047],[s*.139,.124,.119,.033]],9)
    for(let i=-1;i<=1;i++){
      const x=s*.144+i*.059
      lm.galho('#af7b62',[[s*.139,.124,.12,.033],[x,.065,.201,.024],[x+i*.026,.017,.312,.006]],7)
    }
  }
}
