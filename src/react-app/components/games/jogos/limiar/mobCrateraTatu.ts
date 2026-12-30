import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function tatuDeObsidiana(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:tatu:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,.46,-.10]),b=bancadaMob(c),h=artic(c,"cabeca",[0,.40,.42]),hm=bancadaMob(h),tail=artic(c,"cauda",[0,.37,-.65]),tm=bancadaMob(tail);
  const couro='#44303c', carvao='#251f2a', veio='#a44742'
  b.ovo(couro,[0,.45,-.25],[.41,.31,.67])
  hm.ovo(couro,[0,.40,.42],[.28,.22,.39],.28)
  hm.ovo(carvao,[0,.31,.70],[.203,.17,.30],.27)
  hm.ovo('#624752',[0,.269,.925],[.118,.078,.092])
  tm.galho(couro,[[0,.37,-.65,.187],[0,.23,-.93,.122],[.115,.152,-1.17,.086],[.266,.081,-1.39,.047],[.427,.039,-1.45,.013]],9)

  const obsidiana=(z:number, largura:number, altura:number, espessura:number, k:number, bm:ReturnType<typeof bancadaMob>)=>{
    const g=new T.IcosahedronGeometry(1,2)
    const p=g.getAttribute('position'), cores:number[]=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i), depth=p.getZ(i)
      const cor=new T.Color('#302837')
      const vinco=Math.sin(x*14+depth*6+k*.7)+.54*Math.cos(y*11-depth*3)
      cor.lerp(new T.Color('#78616a'),.32*Math.max(y,0)+.20*Math.max(0,depth*x))
      if(vinco>.91&&vinco<1.19)cor.lerp(new T.Color(veio),.57*Math.max(y,0))
      p.setXYZ(i, x*largura*(1+.08*depth), .60+y*altura+.017*Math.sin(x*13+k), z+depth*espessura-.058*x*x+.027*y)
      cores.push(cor.r,cor.g,cor.b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(cores,3))
    g.computeVertexNormals()
    const m=bm.malha(g,'#ffffff');m.material.vertexColors=true;m.material.roughness=.38
  }
  for(let i=0;i<7;i++){
    const amplitude=Math.sin((i+.72)/7.6*Math.PI)
    const z=.48-i*.195
    const plate=artic(c,"placa:"+i,[0,.60,z]),pm=bancadaMob(plate);obsidiana(z,.31+.21*amplitude,.158+.19*amplitude,.136,i,pm)
    for(const s of [-1,1]){
      pm.rocha(i%2 ? '#4f3a4b' : '#3b2d40',[s*(.277+.193*amplitude),.527,z-.043],[.092,.104,.144],.19)
    }
  }
  for(let i=0;i<5;i++){
    tm.rocha('#463342',[.022*i*i,.266-i*.047,-.83-.146*i],[.116-i*.016,.085-i*.009,.116],-.57)
  }
  for(const s of [-1,1]){
    hm.galho(couro,[[s*.16,.46,.57,.087],[s*.20,.58,.65,.04],[s*.246,.645,.612,.006]],8)
    hm.olho(s*.203,.375,.794,.036,'#f19a53')
    for(const z of [.32,-.50]){
      const lm=bancadaMob(artic(c,"pata:"+s+":"+z,[s*.292,.32,z]));lm.ovo(couro,[s*.292,.23,z],[.137,.172,.16])
      lm.ovo(carvao,[s*.355,.064,z+.053],[.123,.064,.128])
      for(let i=-1;i<=1;i++){
        const x=s*.348+i*.059
        lm.galho('#a5897c',[[x,.067,z+.12,.024],[x+s*.014,.037,z+.212,.014],[x+s*.017,.016,z+.241,.004]],7)
      }
    }
  }
}
