import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function crocodiloDaCaldeira(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:crocodilo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,.41,-.15]),b=bancadaMob(c),h=artic(c,"cabeca",[0,.44,.44]),hm=bancadaMob(h),jm=bancadaMob(artic(h,"mandibula",[0,.30,.57])),tail=artic(c,"cauda",[0,.40,-.73]),tm=bancadaMob(tail);
  const sombra='#29222e', pele='#51404d', laca='#7b4e51', marfim='#c7a28a'
  const lombo = new T.SphereGeometry(1,36,24)
  const p=lombo.getAttribute('position'), cores:number[]=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const grao=Math.sin(39*x+17*z)*Math.cos(32*z-4*y)
    p.setXYZ(i,x*(.47+.022*grao),y*(.31+.02*grao),z*.79)
    const base=new T.Color(pele).lerp(new T.Color(sombra),.35-.20*y+.12*grao)
    if(grao>.69)base.lerp(new T.Color(laca),.30)
    cores.push(base.r,base.g,base.b)
  }
  lombo.setAttribute('color',new T.Float32BufferAttribute(cores,3));lombo.computeVertexNormals()
  b.malha(lombo,'#ffffff',[0,.406,-.237]).material.vertexColors=true
  hm.ovo(pele,[0,.436,.44],[.346,.26,.42],.12)
  hm.ovo(sombra,[0,.42,.721],[.263,.16,.463],.04)
  hm.ovo(laca,[0,.406,.954],[.225,.117,.235],.04)
  jm.ovo(sombra,[0,.28,.840],[.247,.067,.335],.05)
  jm.ovo('#6f343e',[0,.325,.946],[.212,.039,.215])
  const tip=artic(tail,"cauda-ponta",[-.37,.19,-1.35]),pm=bancadaMob(tip);tm.galho(pele,[[0,.40,-.73,.29],[-.15,.29,-1.05,.225],[-.37,.19,-1.35,.156]],12);pm.ovo(pele,[-.37,.19,-1.35],[.157,.157,.157]);pm.galho(pele,[[-.37,.19,-1.35,.156],[-.62,.12,-1.57,.103],[-.82,.14,-1.60,.064],[-.982,.227,-1.49,.021]],12)
  for(let i=0;i<6;i++){
    const t=i/5
    const pt=i<3?tm:pm;pt.rocha(i%2 ? laca : '#655361',[-.06-.79*t,.56-.324*t,-.84-.75*t],[.216-.149*t,.111-.072*t,.135-.078*t],.30)
  }
  for(const s of [-1,1]){
    hm.rocha(pele,[s*.219,.568,.62],[.151,.139,.203],-.45)
    hm.ovo(sombra,[s*.220,.572,.745],[.073,.067,.061])
    hm.olho(s*.239,.582,.768,.049,'#f9a258')
    hm.ovo('#3e2531',[s*.138,.487,1.116],[.038,.019,.025])
    for(let i=0;i<7;i++){
      const z=.67+i*.066, x=s*(.234-.041*i/6)
      hm.galho(marfim,[[x,.374,z,.031],[x,.328-(i%3)*.012,z-.018,.021],[x-s*.008,.293-(i%3)*.012,z-.03,.005]],6)
      if(i%2===0)jm.galho(marfim,[[x-s*.017,.299,z-.034,.021],[x-s*.022,.345,z-.050,.004]],6)
    }
    for(const [j,z] of [.38,-.58].entries()){
      const delta=j===0?.10:-.12
      const leg=artic(c,"pata:"+s+":"+j,[s*.264,.44,z]),lm=bancadaMob(leg),k:[number,number,number]=[s*.428,.214,z+delta];lm.galho(pele,[[s*.264,.44,z,.159],[...k,.106]],10);const fm=bancadaMob(artic(leg,"cotovelo:"+s+":"+j,k));fm.ovo(pele,k,[.107,.108,.107]);fm.galho(pele,[[...k,.106],[s*.562,.073,z+.037,.064]],10)
      fm.ovo(sombra,[s*.573,.06,z+.089],[.117,.057,.136])
      for(let i=-1;i<=1;i++){
        const x=s*.578+i*.06
        fm.galho(marfim,[[x,.05,z+.16,.027],[x+s*.021,.029,z+.237,.018],[x+s*.033,.016,z+.265,.005]],7)
      }
    }
    for(let i=0;i<8;i++){
      const x=s*(.17+.026*Math.sin(i*.45)), z=.28-i*.151
      b.rocha(i%2?laca:'#6a515c',[x,.633-.086*(i/7)**2,z],[.124,.095+.018*Math.sin(i),.122],.4)
      if(i<5)b.rocha('#594450',[s*.326,.563-i*.014,z-.066],[.103,.066,.095],.23)
    }
  }
}
