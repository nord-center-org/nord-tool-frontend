import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function gargulaDaChamine(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:gargula:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const body=artic(root,"corpo",[0,.71,-.10]),b=bancadaMob(body),h=artic(body,"cabeca",[0,1.05,.10]),hm=bancadaMob(h);
  const basalto='#50434e', sombra='#322936', fratura='#a64940'
  b.rocha(basalto,[0,.63,-.25],[.39,.405,.36],.38)
  b.rocha('#635360',[0,.90,-.11],[.37,.42,.38],-.27)
  b.rocha(sombra,[0,.925,.13],[.258,.325,.158],-.18)
  hm.ovo(basalto,[0,1.20,.11],[.23,.22,.24])
  hm.rocha('#655362',[0,1.138,.30],[.218,.136,.184],-.49)
  bancadaMob(artic(h,"mandibula",[0,1.075,.17])).rocha(sombra,[0,1.055,.298],[.192,.077,.134],.25)
  bancadaMob(artic(body,"cauda",[0,.52,-.38])).galho(basalto,[[0,.52,-.38,.17],[0,.26,-.56,.12],[.21,.146,-.71,.066],[.44,.106,-.68,.019]],9)
  for (const s of [-1,1]) {
    const wing=artic(body,"asa:"+s,[s*.24,.87,-.27]),wm=bancadaMob(wing);wm.galho(sombra,[[s*.272,.90,-.24,.144],[s*.60,1.19,-.34,.101],[s*1.02,1.30,-.62,.053],[s*1.22,1.14,-.78,.013]],9)
    const base=new T.Vector3(s*.24,.87,-.27)
    const veios=[[s*.70,1.29,-.42,s*1.24,1.14,-.79],[s*.69,1.17,-.37,s*1.12,.75,-.65],[s*.62,1.04,-.31,s*.95,.51,-.56],[s*.49,.92,-.28,s*.70,.43,-.43]]
    for(const [i,[x,y,z,u,v,w]] of veios.entries()){
      const meio=new T.Vector3(x,y,z), ponta=new T.Vector3(u,v,w)
      const g=new T.IcosahedronGeometry(1,2)
      const p=g.getAttribute('position'), colors:number[]=[]
      const eixo=ponta.clone().sub(base).normalize()
      const lado=new T.Vector3().crossVectors(eixo,new T.Vector3(0,0,1)).normalize()
      for(let j=0;j<p.count;j++){
        const a=p.getX(j), n=p.getY(j), t=(p.getZ(j)+1)/2
        const irregular=Math.cos(23*t+4*a+i)*Math.sin(a*19-t*6)
        const pt=base.clone().lerp(ponta,t).addScaledVector(lado,a*(.085+.055*Math.sin(Math.PI*t)))
        pt.z+=n*(.043+.011*irregular)-.079*Math.sin(Math.PI*t)
        p.setXYZ(j,pt.x,pt.y,pt.z)
        const c=new T.Color(i%2?'#5c4654':'#443743').lerp(new T.Color('#af7f71'),.22*Math.max(0,a)+.12*Math.max(0,irregular))
        colors.push(c.r,c.g,c.b)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.computeVertexNormals()
      wm.malha(g,'#fff').material.vertexColors=true
      wm.galho('#76626b',[[base.x,base.y,base.z,.045],[meio.x,meio.y,meio.z,.035],[ponta.x,ponta.y,ponta.z,.012]],7)
    }
    const lm=bancadaMob(artic(body,"perna:"+s,[s*.20,.56,-.23]));lm.galho(basalto,[[s*.20,.56,-.23,.20],[s*.39,.30,-.03,.146],[s*.35,.105,.15,.085]],9)
    const arm=artic(body,"braco:"+s,[s*.27,.91,-.01]),am=bancadaMob(arm),k:[number,number,number]=[s*.47,.56,.18];am.galho(basalto,[[s*.27,.91,-.01,.137],[...k,.105]],9);const fm=bancadaMob(artic(arm,"antebraco:"+s,k));fm.ovo(basalto,k,[.106,.106,.106]);fm.galho(basalto,[[...k,.105],[s*.46,.125,.37,.073]],9)
    fm.rocha('#635461',[s*.44,.089,.414],[.139,.088,.132])
    for(let i=-1;i<=1;i++){
      fm.galho('#977a70',[[s*.44+i*.063,.061,.475,.025],[s*.44+i*.067,.037,.536,.012],[s*.44+i*.07,.015,.57,.003]],7)
    }
    lm.rocha(basalto,[s*.355,.068,.17],[.111,.066,.16])
    hm.galho(sombra,[[s*.139,1.31,.075,.078],[s*.212,1.49,.008,.041],[s*.274,1.54,-.09,.005]],7)
    hm.ovo(sombra,[s*.136,1.234,.294],[.071,.045,.052],.3)
    hm.olho(s*.158,1.230,.328,.034,'#ffab6b')
    b.galho(fratura,[[s*.10,.965,.282,.014],[s*.143,.876,.274,.012],[s*.116,.81,.258,.008]],6)
  }
}
