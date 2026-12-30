import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function anciaoDaCratera(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:anciao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const body=artic(root,"corpo",[0,1.13,0]),b=bancadaMob(body),head=artic(body,"cabeca",[0,1.62,.16]),hm=bancadaMob(head),crown=artic(head,"coroa",[0,1.94,-.19]),cm=bancadaMob(crown);
  const basalto='#41323f', corte='#65515d', carvão='#2a2532', magma='#d55b40', luminoso='#ff9463'
  const crosta=(x:number,y:number,z:number,a:number,d:number,h:number,k:number,bm=b)=>{
    const g=new T.IcosahedronGeometry(1,3)
    const p=g.getAttribute('position'), cores:number[]=[]
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
      const irregular=Math.cos(15*u+9*v+k)*Math.sin(17*v-3*w)
      const camada=Math.cos(v*20+u*6+Math.sin(9*u)*.65)
      p.setXYZ(i,u*a+x+.058*v,v*h+y+.020*irregular,w*d+z+.023*camada)
      const c=new T.Color(basalto).lerp(new T.Color(corte),.23+.13*v+.19*Math.max(0,camada)+.14*Math.max(0,w))
      if(irregular>.52&&camada<-.48)c.lerp(new T.Color(magma),.47+.21*irregular)
      cores.push(c.r,c.g,c.b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(cores,3));g.computeVertexNormals()
    bm.malha(g,'#fff').material.vertexColors=true
  }
  crosta(0,.94,-.14,.44,.34,.42,2)
  crosta(0,1.54,-.178,.64,.37,.516,3)
  b.ovo(magma,[0,1.39,.188],[.233,.39,.21],-.2,true).name="cratera:anciao:fenda"
  b.gema(luminoso,[0,1.42,.312],[.124,.191,.124]).name="cratera:anciao:nucleo"
  for(const s of [-1,1]){
    crosta(s*.32,1.47,.215,.276,.216,.427,1+s)
    const l=artic(body,"coxa:"+s,[s*.33,.88,-.068]),lm=bancadaMob(l);crosta(s*.31,.747,-.028,.272,.259,.303,4+s,lm)
    const k:[number,number,number]=[s*.44,.47,.027];lm.galho(carvão,[[s*.33,.88,-.068,.227],[...k,.207]],8);const fm=bancadaMob(artic(l,"canela:"+s,k));fm.ovo(carvão,k,[.208,.207,.208]);fm.galho(carvão,[[...k,.207],[s*.49,.17,.134,.123]],8)
    crosta(s*.429,.308,.13,.248,.223,.265,6+s,fm)
    crosta(s*.504,.129,.315,.269,.295,.128,5+s,fm)
    for(let i=0;i<3;i++){
      fm.rocha(corte,[s*.51+(i-1)*.117,.068,.539],[.076,.063,.122],.31)
    }
    const arm=artic(body,"braco:"+s,[s*.634,1.65,-.072]),am=bancadaMob(arm);crosta(s*.676,1.646,-.087,.34,.31,.331,7+s,am)
    const k2:[number,number,number]=[s*.812,1.08,.071];am.galho(carvão,[[s*.634,1.65,-.072,.242],[...k2,.184]],9);const af=bancadaMob(artic(arm,"antebraco:"+s,k2));af.ovo(carvão,k2,[.185,.185,.185]);af.galho(carvão,[[...k2,.184],[s*.937,.642,.259,.138]],9)
    crosta(s*.839,1.01,.103,.237,.236,.303,8+s,af)
    crosta(s*.936,.612,.281,.226,.236,.257,11+s,af)
    for(let i=0;i<3;i++){
      af.galho(corte,[[s*(.831+i*.104),.572,.405,.070],[s*(.828+i*.104),.459,.446,.055],[s*(.841+i*.092),.379,.372,.02]],7)
    }
    b.galho(magma,[[s*.24,1.70,.405,.015],[s*.35,1.54,.432,.028],[s*.30,1.40,.425,.018],[s*.39,1.28,.387,.01]],7,true).name="cratera:anciao:fratura:"+s
    am.galho(magma,[[s*.665,1.763,.210,.021],[s*.705,1.65,.229,.026],[s*.811,1.545,.173,.011]],7,true).name="cratera:anciao:ombro:"+s
  }
  const borda=new T.TorusGeometry(.37,.063,8,34)
  borda.rotateX(Math.PI/2)
  cm.malha(borda,magma,[0,1.962,-.19],true).name="cratera:anciao:borda"
  cm.ovo(carvão,[0,1.892,-.18],[.408,.12,.376])
  cm.ovo('#ff804b',[0,1.935,-.23],[.275,.051,.261],0,true).name='cratera:anciao:caldeira'
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6
    if(i===2||i===3||i===4)continue
    crosta(.416*Math.cos(t),2.009+.142*(.5+.5*Math.cos(i*2.4)),-.18+.392*Math.sin(t),.127,.133,.17+.041*Math.cos(i*1.94),i+14,bancadaMob(artic(crown,"pedra:"+i,[.416*Math.cos(t),2.009+.142*(.5+.5*Math.cos(i*2.4)),-.18+.392*Math.sin(t)])))
  }
  crosta(0,1.76,.314,.248,.165,.225,12,hm)
  hm.rocha(corte,[0,1.633,.375],[.193,.101,.141],.18)
  hm.galho(carvão,[[-.121,1.679,.476,.036],[0,1.641,.501,.032],[.132,1.677,.473,.036]],7)
  for(const s of [-1,1]){
    hm.ovo(carvão,[s*.12,1.80,.45],[.086,.053,.058],.29)
    hm.olho(s*.122,1.798,.498,.041,luminoso)
    hm.galho(corte,[[s*.058,1.848,.478,.042],[s*.139,1.869,.456,.051],[s*.23,1.844,.402,.024]],7)
  }
}
