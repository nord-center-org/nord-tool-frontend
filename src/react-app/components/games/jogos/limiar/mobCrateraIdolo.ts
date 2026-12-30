import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function idoloDeEscoria(root:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:idolo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,.9,0]),core=artic(c,"nucleo",[0,.82,.03]),b=bancadaMob(core),mid=bancadaMob(artic(c,"boca",[0,1.06,.25])),parts:T.Group[]=[];
  const rocha='#4a3745', sombra='#2a2330', cinza='#7e626c', chama='#ef734e'
  b.gema('#ffb070',[0,.82,.03],[.22,.35,.22]).name='cratera:idolo:brasa'
  b.ovo(chama,[0,.82,.01],[.29,.38,.24],-.19,true).name="cratera:idolo:halo"
  const placas: [number,number,number,number,number,number][] = [
    [-.23,.53,.041,.18,.21,.28],[.21,.53,.045,.166,.20,.28],[-.26,.88,.037,.20,.26,.30],
    [.25,.93,.018,.186,.29,.30],[-.176,1.23,.035,.20,.27,.28],[.174,1.31,.004,.167,.28,.251],
    [-.10,1.51,-.037,.17,.16,.21],[.125,1.52,-.065,.141,.14,.177],
  ]
  for (const [i,[x,y,z,l,h,d]] of placas.entries()) {
    const g=new T.IcosahedronGeometry(1,2)
    const p=g.getAttribute('position'), cores:number[]=[]
    for(let j=0;j<p.count;j++){
      const a=p.getX(j),w=p.getY(j),v=p.getZ(j)
      const dist=Math.sin(12*a+6*w+i)+.31*Math.cos(v*16+i)
      p.setXYZ(j, x+l*(a+.11*w)+.011*dist,y+h*w,z+d*(v-.095*w))
      const c=new T.Color(rocha).lerp(new T.Color(cinza),.21+.24*Math.max(0,w))
      c.lerp(new T.Color(sombra),.24*Math.max(0,-dist))
      if(dist>.76&&dist<1.08)c.lerp(new T.Color(chama),.45*Math.max(0,v))
      cores.push(c.r,c.g,c.b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(cores,3))
    g.computeVertexNormals(); const part=artic(c,'placa:'+i,[x,y,z]);parts.push(part);bancadaMob(part).malha(g,'#ffffff').material.vertexColors=true
  }
  for (const s of [-1,1]){
    const hm=bancadaMob(parts[s===1?5:4]);hm.rocha(sombra,[s*.177,1.22,.247],[.133,.09,.067],s*.37)
    hm.olho(s*.151,1.226,.308,.047,'#ffac6e')
    hm.galho(cinza,[[s*.07,1.28,.289,.028],[s*.18,1.32,.288,.057],[s*.28,1.28,.252,.026]],8)
    const am=bancadaMob(artic(c,"braco:"+s,[s*.29,.95,-.066]));am.galho(rocha,[[s*.29,.95,-.066,.092],[s*.51,1.08,-.086,.069],[s*.66,1.25,-.10,.035],[s*.68,1.32,-.059,.005]],9)
    am.rocha(cinza,[s*.546,1.246,-.07],[.115,.125,.082],.29)
    am.gema(s===1?'#ff9658':'#ffc483',[s*.58,1.48,-.048],[.089,.176,.091]).name="cratera:idolo:cristal:"+s
    am.gema('#b45f69',[s*.71,.886,-.098],[.047,.078,.05])
  }
  mid.galho(sombra,[[-.127,1.064,.25,.036],[-.057,1.035,.305,.035],[0,1.062,.307,.035],[.076,1.041,.282,.032]],8)
  bancadaMob(artic(c,"fragmento:0",[.041,.37,.02])).gema(chama,[.041,.37,.02],[.10,.085,.09])
  bancadaMob(artic(c,'fragmento:1',[-.21,.40,-.04])).gema('#a9564d',[-.21,.40,-.04],[.059,.083,.08])
}
