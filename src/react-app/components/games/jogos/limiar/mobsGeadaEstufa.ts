import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ACO,COBRE,GELO,NEVE,AZUL,LENTE,ESC,AMBAR,LADOS,placaGeada,aroGeada,rebites,sinoGeada } from "./mobsGeadaMateriais.ts";
export function jardineiroEstufa(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();p.name="jardineiro-estufa:"+nome;p.position.set(x,y,z);
    g.position.set(-x,-y,-z);p.add(g);pai.add(p);return g;
  };
  const carro=junta(raiz,"chassi",[0,.66,.02]),corpo=junta(carro,"caldeira",[0,.73,0]),m=bancadaMob(corpo);
  m.malha(new T.CylinderGeometry(.39,.31,.69,12),ACO,[0,.903,0]);
  m.malha(new T.CylinderGeometry(.421,.421,.074,16),COBRE,[0,1.248,0]);
  m.malha(new T.CylinderGeometry(.344,.344,.073,16),COBRE,[0,.584,0]);
  const cabeca=bancadaMob(junta(corpo,"cabeca",[0,1.27,.01]));
  cabeca.ovo(ESC,[0,1.39,.01],[.22,.17,.23]);
  const lente=bancadaMob(junta(corpo,"lente",[0,.978,.383]));
  aroGeada(m,[0,.979,.355],.202,.034);m.ovo(AZUL,[0,.979,.351],[.189,.19,.035]);lente.ovo(LENTE,[0,.978,.385],[.095,.107,.036],.02,true);rebites(m,[0,.979,.385],.201,6);
  const respiro=bancadaMob(junta(corpo,"respiro",[.14,1.28,-.15]));
  respiro.galho(COBRE,[[.14,1.28,-.15,.07],[.20,1.55,-.18,.059],[.18,1.68,-.18,.063]]);
  respiro.malha(new T.CylinderGeometry(.094,.084,.056,10),ESC,[.18,1.65,-.18]);
  for(const s of LADOS){
    cabeca.olho(s*.084,1.414,.211,.038,AMBAR);
    const ombro=junta(corpo,"ombro:"+s,[s*.39,1.10,.05]),b=bancadaMob(ombro);
    b.ovo(COBRE,[s*.38,1.117,0],[.10,.118,.118]);
    b.galho(ACO,[[s*.39,1.10,.05,.093],[s*.52,.84,.073,.064],[s*.57,.72,.27,.056]],7);
    const ferramenta=bancadaMob(junta(ombro,"punho:"+s,[s*.57,.72,.27]));
    if(s>0)ferramenta.folha("#8eacb5",[.57,.72,.27],[.69,.43,.34],[.77,.18,.48],.193,"#c2d1d1");
    else{
      ferramenta.galho(COBRE,[[-.57,.718,.272,.032],[-.61,1.25,.31,.032],[-.65,1.52,.34,.032]]);
      placaGeada(ferramenta,[-.65,1.50,.34],[.12,.27,.11],NEVE,.2);
    }
    const quadril=junta(carro,"quadril:"+s,[s*.18,.67,.02]),a=bancadaMob(quadril);
    a.galho(ESC,[[s*.18,.67,.02,.117],[s*.245,.31,-.06,.097]],8);
    a.ovo(COBRE,[s*.245,.31,-.06],[.104,.105,.108]);
    const joelho=junta(quadril,"joelho:"+s,[s*.245,.31,-.06]),k=bancadaMob(joelho);
    k.galho(ESC,[[s*.245,.31,-.06,.093],[s*.238,.136,.07,.085]],8);
    placaGeada(k,[s*.26,.273,-.029],[.113,.126,.122],GELO,.22+s*.4);
    bancadaMob(junta(joelho,"bota:"+s,[s*.238,.136,.07])).rocha(ACO,[s*.25,.125,.165],[.146,.128,.205],s*.12);
  }
}
export function olhoBruma(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();p.name="olho-bruma:"+nome;p.position.set(x,y,z);
    g.position.set(-x,-y,-z);p.add(g);pai.add(p);return g;
  };
  const y=1.02,corpo=junta(raiz,"corpo",[0,y,0]),m=bancadaMob(corpo);
  m.ovo(ESC,[0,y,0],[.27,.25,.208]);
  m.ovo(AZUL,[0,y,.168],[.24,.24,.08]);
  aroGeada(m,[0,y,.2],.24,.03,ACO);
  const lente=bancadaMob(junta(corpo,"lente",[0,y,.23]));
  aroGeada(lente,[0,y,.23],.168,.027);
  lente.ovo(GELO,[0,y,.239],[.158,.158,.065]);
  lente.ovo(LENTE,[0,y,.294],[.092,.087,.04],.02,true);
  const pupila=bancadaMob(junta(corpo,"pupila",[.008,y,.327]));
  pupila.ovo("#294a61",[.008,y,.327],[.045,.070,.018]);
  for(let i=0;i<3;i++){
    const a=.52+i*2*Math.PI/3,cs=Math.cos(a),sn=Math.sin(a);
    const raio=junta(corpo,"raio:"+i,[cs*.18,y+sn*.18,-.06]),b=bancadaMob(raio);
    b.galho(ACO,[[cs*.18,y+sn*.18,-.06,.064],[cs*.44,y+sn*.44,-.04,.05],[cs*.50,y+sn*.50,.24,.045],[cs*.35,y+sn*.35,.37,.005]],8);
    placaGeada(b,[cs*.43,y+sn*.43,.03],[.08,.218,.08],i===1?NEVE:GELO,a).rotateZ(a);
    b.gema(LENTE,[cs*.273,y+sn*.273,.25],[.038,.038,.041]);
  }
}
export function lanceiroPista(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();p.name="lanceiro-pista:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);p.add(g);pai.add(p);return g;
  };
  const base=junta(raiz,"base",[0,.91,-.034]),baixo=bancadaMob(base);
  baixo.ovo(ESC,[0,.97,-.05],[.215,.30,.16],-.23);
  const torax=junta(base,"torax",[0,1.08,-.02]),m=bancadaMob(torax);
  m.rocha("#7d949e",[.04,1.25,.07],[.267,.33,.20],-.27);
  const elmo=bancadaMob(junta(torax,"elmo",[.065,1.48,.13]));
  elmo.ovo(ACO,[.07,1.61,.17],[.168,.193,.18],-.33);
  elmo.ovo(ESC,[.063,1.59,.324],[.131,.063,.031]);
  elmo.galho(LENTE,[[-.032,1.609,.351,.012],[.078,1.604,.35,.012],[.174,1.616,.318,.005]],6,true);
  bancadaMob(junta(torax,"manto",[.022,1.44,-.1])).folha("#3e647e",[.022,1.44,-.1],[-.31,1.06,-.53],[-.56,.44,-.48],.30,"#8eabb9");
  for(const s of LADOS){
    const z=s>0?.21:-.28;
    const coxa=junta(base,"coxa:"+s,[s*.101,.91,-.034]),a=bancadaMob(coxa);
    a.galho(ESC,[[s*.101,.91,-.034,.106],[s*.19,.57,z+.115,.089]],8);
    a.ovo(ACO,[s*.19,.57,z+.115],[.091,.094,.09]);
    const joelho=junta(coxa,"joelho:"+s,[s*.19,.57,z+.115]);
    bancadaMob(joelho).galho(ESC,[[s*.19,.57,z+.115,.086],[s*.27,.17,z,.058]],8);
    const patim=bancadaMob(junta(joelho,"patim:"+s,[s*.27,.17,z]));
    patim.ovo(ACO,[s*.267,.124,z+.076],[.089,.087,.201],.16);
    patim.galho(NEVE,[[s*.27,.096,z-.12,.021],[s*.27,.035,z+.04,.027],[s*.27,.045,z+.26,.025],[s*.29,.067,z+.32,.003]],7);
    const ombro=junta(torax,"ombro:"+s,[s*.20,1.33,.048]),braco=bancadaMob(ombro);
    braco.galho(ACO,[[s*.20,1.33,.048,.087],[s*.29,1.09,.12,.07],[s*.43,1.07,.35,.048]],7);
    if(s>0){
      const arma=bancadaMob(junta(ombro,"lanca",[.43,1.07,.35]));
      arma.galho(COBRE,[[.21,.42,-.04,.031],[.45,1.09,.35,.028],[.62,1.58,.64,.024]]);
      arma.folha(NEVE,[.58,1.49,.59],[.73,1.68,.74],[.86,2.04,.9],.113,LENTE);
    }else braco.rocha(GELO,[-.19,1.34,.065],[.136,.173,.119],.62);
  }
}
export function sinoOrvalho(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();p.name="sino-orvalho:"+nome;p.position.set(x,y,z);
    g.position.set(-x,-y,-z);p.add(g);pai.add(p);return g;
  };
  const corpo=junta(raiz,"corpo",[0,1.28,0]),m=bancadaMob(corpo);
  aroGeada(m,[0,1.34,0],.48,.046).rotation.x=-1.13;
  aroGeada(bancadaMob(junta(corpo,"aro",[0,1.23,0])),[0,1.23,0],.36,.024,ACO).rotation.y=.80;
  const nucleo=m.gema(LENTE,[0,1.28,0],[.153,.226,.153]);
  nucleo.name="sino-orvalho:nucleo";
  m.galho(COBRE,[[0,1.52,0,.05],[0,1.68,0,.048],[0,1.792,0,.014]]);
  for(let i=0;i<3;i++){
    const q=i*Math.PI*2/3+.12, x=.384*Math.cos(q),z=.384*Math.sin(q),y=.83+(i===1?.08:0);
    const sino=junta(corpo,"sino:"+i,[x,1.33,z]),b=bancadaMob(sino);
    b.galho(ACO,[[x,1.33,z,.024],[x,y+.16,z,.017]],6);
    sinoGeada(b,[x,y,z],.54);
    const badalo=bancadaMob(junta(sino,"badalo:"+i,[x,y+.02,z]));
    badalo.galho(COBRE,[[x,y+.02,z,.012],[x,y-.085,z,.010]],6);
    badalo.gema(AMBAR,[x,y-.094,z],[.04,.056,.045]);
  }
}
