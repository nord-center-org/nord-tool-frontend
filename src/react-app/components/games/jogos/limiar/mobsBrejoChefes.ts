import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { LADOS,LODO,JUNCO,MADEIRA,VELHA,BREU,PANTANO,BRONZE,OSS,LUZ } from "./mobsBrejoFauna.ts";
import { sino } from "./mobsBrejoGuardioes.ts";
export function hidra(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="hidra-juncos:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.585,-.145]),m=bancadaMob(corpo);
  m.ovo(LODO,[0,.585,-.145],[.447,.345,.548],-.08);
  m.galho(BREU,[[0,.546,-.559,.193],[.14,.309,-.712,.142],[.404,.205,-.921,.101],[.646,.258,-1.047,.056],[.77,.33,-.939,.004]],11).name="hidra-juncos:cauda";
  for(let i=0;i<3;i++){
    const s=i-1,x=s*.46,y=i===1?1.71:i===0?1.34:1.46,z=i===1?.34:.515;
    const cor=i===1?PANTANO:LODO;
    const pescoco=junta(corpo,"pescoco:"+i,[s*.12,.675,.096]);
    bancadaMob(pescoco).galho(cor,[[s*.12,.675,.096,.155],[s*.305,.934,.10,.129],[x*.91,y-.194,z-.163,.11]],11);
    const nuca=junta(pescoco,"nuca:"+i,[x*.91,y-.194,z-.163]);
    bancadaMob(nuca).ovo(cor,[x*.91,y-.194,z-.163],[.114,.114,.114]);
    bancadaMob(nuca).galho(cor,[[x*.91,y-.194,z-.163,.11],[x,y,z,.109]],10);
    const cabeca=junta(nuca,"cabeca:"+i,[x,y,z]),h=bancadaMob(cabeca);
    h.ovo(LODO,[x,y,z+.085],[.155,.118,.208],.17);
    bancadaMob(junta(cabeca,"mandibula:"+i,[x,y-.089,z+.04])).ovo(JUNCO,[x,y-.089,z+.154],[.123,.047,.189],.15);
    for(const t of LADOS){
      h.olho(x+t*.086,y+.037,z+.233,.034,LUZ);
      h.folha(BREU,[x+t*.057,y+.047,z-.037],[x+t*.162,y+.138,z-.06],[x+t*.220,y+.154,z-.162],.064,JUNCO);
      h.galho(OSS,[[x+t*.076,y-.043,z+.264,.019],[x+t*.081,y-.08,z+.276,.004]],6);
    }
  }
  for(const s of LADOS){
    for(const z of [-.45,.216]){
      const perna=junta(corpo,"perna:"+s+":"+z,[s*.303,.604,z]);
      bancadaMob(perna).galho(BREU,[[s*.303,.604,z,.104],[s*.486,.334,z-.042,.091]],8);
      const canela=junta(perna,"canela:"+s+":"+z,[s*.486,.334,z-.042]);
      bancadaMob(canela).galho(BREU,[[s*.486,.334,z-.042,.091],[s*.54,.081,z+.133,.059]],8);
      const pe=bancadaMob(junta(canela,"pe:"+s+":"+z,[s*.54,.081,z+.133]));
      for(let i=0;i<3;i++)pe.ovo(JUNCO,[s*.527+(i-1)*.065,.045,z+.224+(i===1?.048:0)],[.038,.043,.087]);
    }
    for(let i=0;i<5;i++)m.folha(i%2?MADEIRA:LODO,[s*.095,.857,.13-i*.125],[s*.198,.956,.015-i*.136],[s*.31,.861,-.061-i*.132],.079,JUNCO);
  }
}
export function campanario(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="campanario-andante:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.764,-.069]),m=bancadaMob(corpo);
  m.galho(MADEIRA,[[0,.366,-.021,.305],[0,.764,-.069,.486],[0,1.164,-.021,.454],[0,1.42,0,.364]],12);
  const h=bancadaMob(junta(corpo,"rosto",[0,1.026,.291]));
  h.ovo(BREU,[0,1.026,.291],[.297,.239,.187]);
  h.olho(-.114,1.085,.45,.072,LUZ);h.olho(.117,1.076,.45,.064,LUZ);
  h.galho(VELHA,[[-.25,.888,.352,.061],[-.09,.859,.462,.039],[.083,.869,.455,.02],[.198,.904,.406,.005]]);
  const torre=junta(corpo,"torre",[0,1.30,0]),k=bancadaMob(torre);
  for(const s of LADOS){
    for(const z of [-.36,.34]){
      const perna=junta(corpo,"perna:"+s+":"+z,[s*.305,.867,z*.7]);
      bancadaMob(perna).galho(MADEIRA,[[s*.305,.867,z*.7,.19],[s*.552,.686,z,.165],[s*.678,.382,z+.071,.115]],10);
      const canela=junta(perna,"canela:"+s+":"+z,[s*.678,.382,z+.071]);
      bancadaMob(canela).galho(MADEIRA,[[s*.678,.382,z+.071,.115],[s*.73,.128,z+.173,.067]],10);
      const pe=bancadaMob(junta(canela,"pe:"+s+":"+z,[s*.73,.128,z+.173]));
      for(let i=0;i<3;i++)pe.galho(i%2?LODO:VELHA,[[s*.72,.19,z+.17,.061],[s*(.742+i*.083),.077,z+.26-i*.105,.041],[s*(.79+i*.093),.032,z+.39-i*.174,.004]],7);
      k.galho(BREU,[[s*.292,1.22,z,.104],[s*.34,1.73,z,.094],[s*.301,2.375,z*.79,.066]],8);
    }
    k.galho(VELHA,[[s*.31,1.621,-.292,.086],[s*.333,1.644,.001,.081],[s*.36,1.668,.283,.067]],7);
    k.galho(MADEIRA,[[s*.297,2.227,.285,.087],[s*.16,2.51,.235,.072],[0,2.671,.236,.068]],8);
    k.galho(MADEIRA,[[s*.293,2.227,-.285,.078],[s*.131,2.54,-.27,.062],[0,2.669,-.263,.06]],8);
    for(let i=0;i<4;i++)bancadaMob(junta(torre,"folha:"+s+":"+i,[s*.27,1.34+i*.255,-.16+i*.052])).folha(i%2?PANTANO:LODO,[s*.27,1.34+i*.255,-.16+i*.052],[s*.39,1.35+i*.18,-.33+i*.048],[s*.51,1.13+i*.236,-.30+i*.052],.092,JUNCO);
  }
  const teto=k.malha(new T.BoxGeometry(.58,.107,.61),LODO,[0,2.264,0]);teto.rotation.z=-.078;
  const sinoRig=bancadaMob(junta(torre,"sino",[0,2.28,.081]));
  sinoRig.galho(BRONZE,[[0,2.28,.081,.04],[0,2.08,.081,.031]]);
  sino(sinoRig,[0,1.676,.081],.40);
}
