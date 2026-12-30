import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function mariposaDaPomes(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:mariposa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,.48,0]),b=bancadaMob(c),h=artic(c,"cabeca",[0,.53,.23]),hm=bancadaMob(h);
  const pedra = '#846966', junta = '#473440', ocre = '#bd947a'
  b.ovo(pedra, [0,.50,-.12],[.146,.21,.40],-.17)
  b.ovo(junta,[0,.46,-.19],[.12,.15,.33])
  b.ovo(pedra,[0,.53,.20],[.21,.215,.23])
  b.ovo(ocre,[0,.64,.23],[.16,.14,.17])
  hm.ovo(pedra,[0,.56,.405],[.129,.134,.137])
  for (const s of [-1,1]) {
    for(let i=0;i<3;i++){
      const z=.23-i*.21, x=s*(.22+i*.038)
      const lm=bancadaMob(artic(c,"pata:"+s+":"+i,[s*.095,.44,z]));lm.galho(junta,[[s*.095,.44,z,.045],[x,.19,z-.03,.029],[x+s*.073,.014,z+.087,.01]],8)
      lm.rocha(ocre,[x+s*.068,.036,z+.077],[.04,.027,.055])
    }
    hm.olho(s*.087,.585,.493,.041,'#ff9f66')
    const am=bancadaMob(artic(h,"antena:"+s,[s*.058,.63,.46]));am.galho(junta,[[s*.058,.63,.46,.026],[s*.135,.85,.51,.019],[s*.22,.94,.59,.012]],8)
    am.ovo(ocre,[s*.22,.94,.59],[.037,.059,.034],.3)
    const pares = [
      { ponta:[.46,1.11,-.24], larg:.26, cor:'#967575' },
      { ponta:[.67,.83,-.57], larg:.28, cor:'#665263' },
      { ponta:[.48,.50,-.77], larg:.22, cor:'#5b4656' },
    ]
    for (const [i,a] of pares.entries()) {
      const [px,py,pz]=a.ponta
      const p=new T.Vector3(s*.113,.57-i*.051,.13-i*.09)
      const e=new T.Vector3(s*px,py,pz)
      const n=new T.Vector3(s*.19,.47,.86).normalize()
      const side = new T.Vector3().crossVectors(e.clone().sub(p),n).normalize()
      const g = new T.IcosahedronGeometry(1,4)
      const pos=g.getAttribute('position'), cols:number[]=[]
      const base=new T.Color(a.cor), borda=new T.Color('#d5ad8b'), sulco=new T.Color('#512b38')
      for(let j=0;j<pos.count;j++){
        const x=pos.getX(j), y=pos.getY(j), z=pos.getZ(j), u=(z+1)*.5
        const brilho=Math.sin(44*u+6*x)*Math.cos(17*x-28*u)
        const pt=p.clone().lerp(e,u).addScaledVector(side,x*a.larg*(.62+.54*u)).addScaledVector(n,y*(.052+.014*brilho)+.054*Math.sin(Math.PI*u))
        pos.setXYZ(j,pt.x,pt.y,pt.z)
        const c=base.clone().lerp(borda,Math.max(0,(Math.abs(x)-.50)*1.5)+.11*Math.max(0,brilho))
        c.lerp(sulco,.58*Math.max(0,(brilho-.43)/.57)*Math.max(0,y))
        cols.push(c.r,c.g,c.b)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
      g.computeVertexNormals()
      const wm=bancadaMob(artic(c,"asa:"+s+":"+i,[p.x,p.y,p.z]));const asa=wm.malha(g,'#ffffff')
      asa.material.vertexColors=true
    }
    for (let i=0;i<5;i++){
      b.rocha(i%2 ? ocre:pedra,[s*(.106+i*.005),.648-i*.016,-.03-i*.06],[.055,.049,.088],.16)
    }
  }
}
