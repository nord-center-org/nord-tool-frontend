import * as T from "three";
import { bancadaMob,type BancadaMob } from "./malhasBestiario.ts";
import { LADOS,LODO,JUNCO,MADEIRA,VELHA,BREU,PANTANO,BRONZE,OSS,LUZ } from "./mobsBrejoFauna.ts";
type V=[number,number,number];
export function sino(m:BancadaMob,p:V,r:number,cor=BRONZE){
  const perfil=[[.10,.95],[.45,.77],[.58,.47],[.69,.14],[1,0],[1,-.11],[.88,-.13],[.62,.07],[.39,.52],[.09,.81]];
  const b=m.malha(new T.LatheGeometry(perfil.map(([x,y])=>new T.Vector2(x*r,y*r)),28),cor,p);
  m.malha(new T.TorusGeometry(r*.972,r*.028,7,24),VELHA,[p[0],p[1]-.067*r,p[2]]).rotateX(Math.PI/2);
  m.ovo(LUZ,[p[0],p[1]-.123*r,p[2]],[r*.15,r*.179,r*.15],0,true);
  return b;
}
export function badalo(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:V){
    const j=new T.Group(),g=new T.Group();j.name="badalo-quebrado:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.78,-.05]),m=bancadaMob(corpo);
  m.galho(MADEIRA,[[0,.42,0,.20],[.068,.781,-.051,.28],[.027,1.19,-.012,.265],[.016,1.46,.083,.174]],11);
  const h=bancadaMob(junta(corpo,"cabeca",[.02,1.33,.10]));
  h.ovo(BREU,[.02,1.38,.165],[.153,.184,.14]);
  for(const s of LADOS){
    h.olho(s*.058+.02,1.416,.292,.040,LUZ);
    const perna=junta(corpo,"perna:"+s,[s*.138,.70,-.036]);
    bancadaMob(perna).galho(s>0?MADEIRA:LODO,[[s*.138,.70,-.036,.111],[s*.235,.41,.023,.085]],8);
    const canela=junta(perna,"canela:"+s,[s*.235,.41,.023]);
    bancadaMob(canela).galho(s>0?MADEIRA:LODO,[[s*.235,.41,.023,.085],[s*.285,.103,.076,.069],[s*.342,.055,.25,.02]],8);
    const braco=junta(corpo,"braco:"+s,[s*.19,1.20,.078]);
    bancadaMob(braco).galho(VELHA,[[s*.19,1.20,.078,.123],[s*.47,.994,.214,.106],[s*.63,.743,.406,.088]],9);
    for(let i=0;i<3;i++)m.folha(LODO,[s*.196,1.32,-.19+i*.115],[s*.355,1.40,-.15+i*.14],[s*.488,1.302,-.14+i*.124],.089,JUNCO);
    if(s>0){
      const k=bancadaMob(junta(braco,"badalo",[.63,.743,.406]));
      k.galho(BRONZE,[[.63,.743,.406,.031],[.654,.628,.418,.033],[.676,.269,.45,.047]]);
      k.ovo(BRONZE,[.68,.257,.451],[.117,.134,.117]);k.rocha(VELHA,[.684,.183,.453],[.128,.164,.107],.44);
    }
  }
}
export function mosca(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:V){
    const j=new T.Group(),g=new T.Group();j.name="mosca-lamparina:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,1.018,-.062]),m=bancadaMob(corpo);
  m.ovo(BREU,[0,1.018,-.062],[.157,.142,.313],-.12);
  const abdomen=junta(corpo,"abdomen",[0,1.015,-.16]),a=bancadaMob(abdomen);
  a.ovo(BRONZE,[0,.975,-.277],[.167,.12,.205],.22,true).name="mosca-lamparina:luz";
  const cabeca=junta(corpo,"cabeca",[0,1.091,.135]),h=bancadaMob(cabeca);
  h.ovo(PANTANO,[0,1.091,.177],[.134,.124,.145],-.24);
  for(const s of LADOS){
    h.ovo("#b47f48",[s*.09,1.124,.245],[.056,.07,.054],.23,true);
    bancadaMob(junta(cabeca,"antena:"+s,[s*.047,1.149,.207])).galho(OSS,[[s*.047,1.149,.207,.016],[s*.114,1.269,.279,.011],[s*.175,1.273,.34,.002]],6);
    for(let i=0;i<2;i++){
      const z=.096-i*.145;
      bancadaMob(junta(corpo,"asa:"+s+":"+i,[s*.082,1.089,z])).folha(i%2?"#a49e74":"#c8c7a2",[s*.082,1.089,z],[s*.339,1.294,z+.031],[s*(.75-i*.104),1.337-i*.079,z-.204],.153,OSS);
    }
    for(let i=0;i<3;i++)bancadaMob(junta(corpo,"perna:"+s+":"+i,[s*.083,.968,.097-i*.117])).galho(BREU,[[s*.083,.968,.097-i*.117,.021],[s*.23,.828,.12-i*.095,.017],[s*.25,.779,.255-i*.111,.003]],7);
    a.galho(LODO,[[s*.06,.982,-.449,.023],[s*.14,1.008,-.34,.028],[s*.12,1.057,-.236,.019]],6);
  }
}
export function barqueiro(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:V){
    const j=new T.Group(),g=new T.Group();j.name="barqueiro-brejo:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.696,0]),m=bancadaMob(corpo);
  m.galho(BREU,[[0,.241,-.01,.215],[0,.696,0,.195],[.03,1.12,.02,.219],[.135,1.389,.06,.143]],11);
  const h=bancadaMob(junta(corpo,"cabeca",[.106,1.39,.1]));
  const aba=h.malha(new T.CylinderGeometry(.301,.334,.064,16),VELHA,[.107,1.532,.102]);aba.rotation.set(.18,0,-.24);
  const copa=h.malha(new T.CylinderGeometry(.109,.194,.18,13),MADEIRA,[.101,1.638,.113]);copa.rotation.z=-.214;
  h.ovo(BREU,[.106,1.437,.122],[.144,.123,.133]);
  h.olho(.047,1.453,.247,.024,LUZ);h.olho(.15,1.447,.249,.025,LUZ);
  for(const s of LADOS){
    const perna=junta(corpo,"perna:"+s,[s*.126,.709,.029]);
    bancadaMob(perna).galho(BREU,[[s*.126,.709,.029,.079],[s*.201,.336,-.041,.071]],8);
    const canela=junta(perna,"canela:"+s,[s*.201,.336,-.041]);
    bancadaMob(canela).galho(BREU,[[s*.201,.336,-.041,.071],[s*.217,.092,.094,.053]],8);
    bancadaMob(junta(canela,"pe:"+s,[s*.217,.092,.094])).ovo(MADEIRA,[s*.226,.072,.158],[.093,.068,.152]);
    const braco=junta(corpo,"braco:"+s,[s*.173,1.207,.012]);
    bancadaMob(braco).galho(PANTANO,[[s*.173,1.207,.012,.082],[s*.315,.961,.057,.062]],8);
    const ante=junta(braco,"antebraco:"+s,[s*.315,.961,.057]);
    bancadaMob(ante).galho(PANTANO,[[s*.315,.961,.057,.062],[s*.43,.973,.271,.054]],8);
    bancadaMob(ante).ovo(PANTANO,[s*.43,.973,.271],[.067,.068,.067]);
    for(let i=0;i<5;i++){
      const x=s*(.053+i*.043);
      bancadaMob(junta(corpo,"capa:"+s+":"+i,[x,1.263+i*.009,-.09])).folha(i%2?LODO:PANTANO,[x,1.263+i*.009,-.09],[x+s*.06,.76,-.24],[x+s*.17,.32+i*.059,-.217],.073,JUNCO);
    }
    if(s>0){
      const remo=bancadaMob(junta(ante,"remo",[.43,.973,.271]));
      remo.galho(MADEIRA,[[.28,.31,-.012,.043],[.43,.973,.271,.032],[.726,1.49,.564,.026]]);
      remo.folha(VELHA,[.67,1.372,.498],[.801,1.627,.618],[.874,1.868,.719],.148,MADEIRA);
    }
  }
}
export function boia(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:V){
    const j=new T.Group(),g=new T.Group();j.name="sineira-boia:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,1.17,0]),m=bancadaMob(corpo);
  m.malha(new T.TorusGeometry(.364,.087,11,32),VELHA,[0,1.17,0]).rotateX(Math.PI/2);
  sino(bancadaMob(junta(corpo,"sino",[0,1.042,0])),[0,.79,0],.265);
  for(let i=0;i<3;i++){
    const a=.289+i*2*Math.PI/3,x=Math.cos(a)*.36,z=Math.sin(a)*.36;
    m.galho(OSS,[[0,1.62,0,.032],[x*.72,1.419,z*.72,.029],[x,1.166,z,.027],[x,1.02,z,.017]],7);
    bancadaMob(junta(corpo,"gema:"+i,[x,1.166,z])).gema(i===1?"#c4e9b8":LUZ,[x,1.007,z],[.082,.104,.076]);
  }
  const topo=bancadaMob(junta(corpo,"topo",[0,1.56,0]));
  topo.ovo(MADEIRA,[0,1.56,0],[.122,.091,.103]);topo.gema("#d5e2a7",[0,1.62,0],[.071,.105,.079]);
}
