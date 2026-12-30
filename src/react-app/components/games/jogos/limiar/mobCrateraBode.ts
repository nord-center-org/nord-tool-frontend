import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function bodeDaFumarola(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:bode:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,.78,0]),b=bancadaMob(c),h=artic(c,"pescoco",[0,.80,.24]),hm=bancadaMob(h);
  const pelo='#47343e', topo='#56434d', junta='#342832', enxofre='#c2a16c'
  b.ovo(pelo,[0,.78,-.14],[.34,.37,.65])
  b.ovo(topo,[0,.86,.29],[.34,.36,.34],.24)
  b.ovo(pelo,[0,.81,-.49],[.315,.33,.31])
  hm.galho(pelo,[[0,.80,.24,.29],[0,1.05,.41,.238],[0,1.30,.48,.172]],12)
  hm.ovo(topo,[0,1.33,.57],[.216,.231,.268])
  hm.ovo('#71515a',[0,1.25,.744],[.163,.15,.211],.27)
  hm.ovo(junta,[0,1.194,.856],[.135,.078,.087])
  bancadaMob(artic(h,"barba",[0,1.147,.729])).galho(junta,[[0,1.147,.729,.099],[0,1.024,.736,.064],[0,.954,.67,.015]],9)
  bancadaMob(artic(c,"cauda",[0,.915,-.685])).galho(topo,[[0,.915,-.685,.082],[0,.98,-.808,.059],[0,1.04,-.873,.015]],8)
  for(const s of [-1,1]){
    for(const frente of [true,false]){
      const z=frente?.34:-.49
      const l=artic(c,"coxa:"+s+":"+z,[s*.223,.85,z]),lm=bancadaMob(l),k:[number,number,number]=[s*.245,.57,z+(frente?-.022:.129)];lm.galho(pelo,[[s*.223,.85,z,.153],[...k,.092]],10);const fm=bancadaMob(artic(l,"canela:"+s+":"+z,k));fm.ovo(pelo,k,[.093,.093,.093]);fm.galho(pelo,[[...k,.092],[s*.260,.30,z+(frente?-.065:-.036),.063],[s*.267,.094,z+.029,.051]],10)
      for(const d of [-1,1]){
        fm.ovo(junta,[s*.267+d*.039,.059,z+.066],[.048,.056,.105],.067)
      }
      lm.ovo(topo,[s*.226,.704,z],[.132,.197,.17])
    }
    const ear=bancadaMob(artic(h,"orelha:"+s,[s*.15,1.36,.54]));ear.ovo(topo,[s*.245,1.36,.54],[.17,.057,.081],-.28)
    hm.ovo(junta,[s*.174,1.407,.711],[.070,.059,.087])
    hm.olho(s*.205,1.414,.748,.039,'#eab672')
    hm.ovo(junta,[s*.224,1.416,.775],[.032,.009,.012])
    const fio=new T.CatmullRomCurve3([[.14,1.47,.52],[.265,1.64,.45],[.39,1.656,.32],[.49,1.56,.18],[.50,1.43,.04],[.441,1.36,.013],[.37,1.38,.068]].map(([x,y,z])=>new T.Vector3(s*x,y,z)))
    const g=new T.TubeGeometry(fio,42,.1,12)
    const pos=g.getAttribute('position')
    const cols:number[]=[]
    const a=new T.Color('#4f3739'),corChifre=new T.Color('#c2a16c')
    for(let k=0;k<=42;k++){
      const u=k/42, centro=fio.getPointAt(u)
      const veio=.138*Math.pow(Math.max(0,Math.cos(u*57)),7)
      const v=corChifre.clone().lerp(a,.22+.43*veio/.138+.15*(1-u))
      for(let j=0;j<=12;j++){
        const i=k*13+j,p=new T.Vector3().fromBufferAttribute(pos,i)
        p.sub(centro).multiplyScalar(.13+.90*Math.pow(1-u,.71)+veio*(1-u)).add(centro)
        pos.setXYZ(i,p.x,p.y,p.z);cols.push(v.r,v.g,v.b)
      }
    }
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    g.computeVertexNormals()
    hm.malha(g,'#ffffff').material.vertexColors=true
    for(let i=0;i<4;i++){
      b.galho(i%2 ? '#926b59':enxofre,[[s*(.21+i*.028),1.15-i*.03,.38-i*.146,.018],[s*(.285+i*.016),.965-i*.02,.329-i*.16,.025],[s*.284,.84-i*.025,.27-i*.14,.006]],7)
    }
  }
}
