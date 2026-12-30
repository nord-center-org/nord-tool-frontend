import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function jardineiroDeEnxofre(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:jardineiro:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,.66,0]),b=bancadaMob(c),h=artic(c,"cabeca",[0,1.05,.05]),hm=bancadaMob(h),arms:T.Group[]=[];
  const pedra='#51414d', poro='#715263', gema='#dca65f', amarelo='#f2cd76'
  b.rocha(pedra,[0,.67,-.07],[.36,.41,.29],.27)
  b.rocha(poro,[0,.94,-.16],[.31,.24,.25],.12)
  hm.rocha(pedra,[0,1.20,.13],[.197,.192,.177],-.29)
  hm.rocha('#3b2e3d',[0,1.132,.234],[.169,.114,.095],-.3)
  hm.galho('#b8a074',[[.01,1.207,.266,.023],[.032,1.153,.325,.037],[.008,1.105,.291,.014]],7)
  for(const s of [-1,1]){
    hm.olho(s*.085,1.202,.288,.032,'#f6c775')
    const lm=bancadaMob(artic(c,"perna:"+s,[s*.20,.51,-.032]));lm.galho(pedra,[[s*.20,.51,-.032,.131],[s*.259,.33,.017,.1],[s*.272,.09,.071,.071]],9)
    lm.rocha(poro,[s*.274,.079,.151],[.127,.078,.15],.15)
    const arm=artic(c,"braco:"+s,[s*.258,.91,.02]),am=bancadaMob(arm);arms.push(arm);am.galho(pedra,[[s*.258,.91,.02,.109],[s*.386,.68,.069,.091],[s*.447,.67,.267,.065]],9)
    am.rocha(poro,[s*.454,.676,.269],[.095,.073,.089],.21)
  }
  const cajado=artic(arms[1],'cajado',[.454,.676,.269]),staff=bancadaMob(cajado),bowl=bancadaMob(artic(arms[0],'canteiro',[-.332,.747,.337]));staff.galho('#8e6556',[[.48,.036,.27,.032],[.45,.54,.25,.036],[.45,.91,.267,.038],[.49,1.29,.25,.031],[.57,1.52,.219,.025]],9)
  const mineral=(x:number,y:number,z:number,r:number,h:number,k:number,bm=b)=>{
    const g=new T.CylinderGeometry(r*.52,r,h,5,1)
    const collar=new T.ConeGeometry(r*.52,h*.31,5)
    g.rotateZ(k); collar.rotateZ(k)
    bm.malha(g,k>.06?gema:amarelo,[x,y,z])
    bm.malha(collar,'#ffcf86',[x-Math.sin(k)*h*.63,y+Math.cos(k)*h*.63,z])
  }
  for (const [x,y,z,r,h,k] of [[.57,1.56,.219,.085,.19,-.1],[.49,1.52,.219,.057,.15,.38],[.687,1.50,.219,.054,.14,-.53],[.62,1.46,.302,.061,.113,-.32],[-.29,1.04,-.18,.071,.16,.42],[-.21,1.15,-.21,.063,.24,.37],[-.112,1.18,-.27,.083,.31,.12],[.024,1.15,-.29,.065,.24,-.06],[.148,1.09,-.24,.063,.19,-.36],[.231,1.02,-.21,.066,.144,-.44]]){
    const p=artic(x>.40?cajado:c,"mineral:"+x,[x,y,z]);mineral(x,y,z,r,h,k,bancadaMob(p))
  }
  const g=new T.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*.60)
  const p=g.getAttribute('position'), cols:number[]=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const buraco=Math.cos(x*37+z*7)*Math.sin(z*35-y*15)
    p.setXYZ(i,x*.227,y*.127+buraco*.01,z*.157)
    const t=new T.Color('#9d6d53').lerp(new T.Color(amarelo),Math.max(.12,.4+y*.21+buraco*.16))
    cols.push(t.r,t.g,t.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.computeVertexNormals()
  const canteiro=bowl.malha(g,'#fff',[-.332,.808,.337])
  canteiro.material.vertexColors=true; canteiro.material.side=T.DoubleSide
  bowl.ovo(pedra,[-.332,.747,.337],[.189,.114,.133])
  for(let i=0;i<5;i++){
    const theta=i*2.399
    mineral(-.332+.152*Math.cos(theta),.892+.016*(i%2),.337+.093*Math.sin(theta),.031,.109+.018*i,-Math.cos(theta)*.34,bowl)
  }
}
