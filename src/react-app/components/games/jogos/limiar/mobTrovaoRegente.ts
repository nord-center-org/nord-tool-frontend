import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob} from "./malhasBestiario.ts";
const ferro="#313c4c", pedra="#667587", latão="#bc9164", luz="#9fdefe";
export function regenteDoPararraios(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:regente:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const corpo=junta(g,"corpo",[0,.739,0]),mn=bancadaMob(junta(corpo,"nucleo",[0,.739,0]));

  // Um relicário sem rosto: o vazio central e a coroa recortam a silhueta.
  for(let setor=0;setor<7;setor++){
    const a=setor*2*Math.PI/7, x=Math.cos(a),z=Math.sin(a);
    const m=bancadaMob(junta(corpo,"setor:"+setor,[x*.362,.802,z*.362]));const arm=m.malha(new RoundedBoxGeometry(.149,.45,.106,2,.022),setor%2?pedra:ferro,[x*.362,.802,z*.362]);
    arm.rotation.set(x*.34,-a,z*.34,"YXZ");
    m.galho(latão,[[x*.26,.505,z*.26,.031],[x*.38,.708,z*.38,.026],[x*.409,.896,z*.409,.018],[x*.313,1.004,z*.313,.011]],8);
    const a2=a+2*Math.PI/7;
    m.galho(ferro,[[x*.337,.921,z*.337,.032],[Math.cos((a+a2)/2)*.326,.948,Math.sin((a+a2)/2)*.326,.045],[Math.cos(a2)*.337,.921,Math.sin(a2)*.337,.032]],7);
    const altura=setor%3===0?.39:.24;
    const coluna=m.malha(new RoundedBoxGeometry(.124,altura,.113,2,.014),pedra,[x*.30,1.008+altura*.38,z*.30]);coluna.rotation.y=-a;
    m.rocha("#98a6ae",[x*.30,1.011+altura*.92,z*.30],[.088,.034,.090],a);
    m.gema(luz,[x*.396,.84,z*.396],[.026,.036,.027]);
    if(setor%2===0){
      m.galho(latão,[[x*.243,.56,z*.243,.037],[x*.196,.388,z*.196,.033],[x*.103,.315,z*.103,.011]],8);
      m.gema("#609bea",[x*.151,.375,z*.151],[.045,.081,.048]);
    }
  }
  const core=mn.gema("#99caff",[0,.739,0],[.181,.293,.164]);core.rotation.set(.27,.47,-.14);
  const face=new T.OctahedronGeometry(.101,0);const olho=mn.malha(face,"#def6fa",[0,.801,.158],true);olho.scale.set(.59,1.20,.43);
  for(const [r,h,c] of [[.226,.684,latão],[.186,.584,"#758792"]] as const){
    const anel=bancadaMob(junta(corpo,"anel:"+h,[0,h,0])).malha(new T.TorusGeometry(r,.013,7,31),c,[0,h,0]);anel.rotation.set(1.23,.26,.19);
  }
  // Três braços recolhidos, com dedos estriados e contrapesos, distinguem o chefe do Aríete.
  for(const a of [.28,2.52,4.61]){
    const p=(r:number,y:number,q=0)=>[Math.cos(a+q)*r,y,Math.sin(a+q)*r] as [number,number,number];
    const u=junta(corpo,"braco:"+a,p(.330,.839)),mu=bancadaMob(u),ml=bancadaMob(junta(u,"cotovelo:"+a,p(.592,.526,.24)));mu.galho(ferro,[[...p(.330,.839),.075],[...p(.535,.714,.13),.064],[...p(.592,.526,.24),.043]],10);ml.galho(ferro,[[...p(.592,.526,.24),.043],[...p(.439,.456,.36),.049]],10);
    mu.rocha(pedra,p(.570,.553,.23),[.088,.082,.078],a);
    for(const q of [.258,.373,.49])ml.galho(latão,[[...p(.444,.455,q),.023],[...p(.387,.432,q+.04),.018],[...p(.321,.481,q+.08),.007]],7);
  }
}
