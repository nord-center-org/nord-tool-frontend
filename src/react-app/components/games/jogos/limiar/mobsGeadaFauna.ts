import { Group } from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ACO,COBRE,GELO,NEVE,AZUL,LENTE,ESC,LADOS } from "./mobsGeadaMateriais.ts";
export function aranhaEstufa(raiz:Group){
  const junta=(pai:Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new Group(),g=new Group();p.name="aranha-estufa:"+nome;p.position.set(x,y,z);
    g.position.set(-x,-y,-z);p.add(g);pai.add(p);return g;
  };
  const corpo=junta(raiz,"corpo",[0,.34,0]),m=bancadaMob(corpo);
  const frente=bancadaMob(junta(corpo,"frente",[0,.37,.24]));
  m.ovo(ESC,[0,.34,-.03],[.27,.20,.4]);frente.ovo(ACO,[0,.37,.32],[.21,.164,.19]);
  m.rocha(GELO,[0,.51,-.20],[.32,.19,.38],.43);
  for(const s of LADOS){
    frente.olho(s*.088,.41,.465,.034,LENTE);
    m.galho(COBRE,[[s*.07,.58,.13,.024],[s*.21,.62,-.12,.020],[s*.22,.54,-.34,.02],[s*.09,.42,-.54,.012]]);
    const presa=bancadaMob(junta(corpo,"presa:"+s,[s*.11,.34,.445]));
    presa.galho(ACO,[[s*.11,.34,.445,.044],[s*.16,.25,.54,.034],[s*.10,.19,.52,.005]]);
    for(let i=0;i<4;i++){
      const z=.28-i*.17,f=.39+.12*Math.sin(i+.5),t=z+.23-i*.14;
      const coxa=junta(raiz,"coxa:"+s+":"+i,[s*.18,.36,z]);
      const quadril=bancadaMob(coxa),pata=bancadaMob(junta(coxa,"joelho:"+s+":"+i,[s*f,.52,z]));
      quadril.galho(ESC,[[s*.165,.36,z,.060],[s*f,.52,z,.047]],7);
      quadril.ovo(COBRE,[s*f,.51,z],[.057,.065,.060]);
      pata.galho(ESC,[[s*f,.52,z,.049],[s*(f+.12),.34,t,.026],[s*(f+.21),.055,t+.11,.008]],7);
      pata.galho(ACO,[[s*f,.49,z,.027],[s*(f+.12),.36,t,.022],[s*(f+.19),.093,t+.09,.014]],6);
    }
  }
  m.gema("#a5e4f0",[0,.61,-.14],[.081,.037,.12]);
}
export function lebreNeve(raiz:Group){
  const junta=(pai:Group,nome:string,[x,y,z]:[number,number,number])=>{
    const piv=new Group(),pecas=new Group();piv.name="lebre-neve:"+nome;piv.position.set(x,y,z);
    pecas.position.set(-x,-y,-z);piv.add(pecas);pai.add(piv);return pecas;
  };
  const tronco=junta(raiz,"tronco",[0,.35,-.15]),m=bancadaMob(tronco);
  const cabeca=junta(tronco,"cabeca",[0,.65,.18]),c=bancadaMob(cabeca);
  m.ovo("#d2e4e7",[0,.35,-.16],[.22,.29,.34],.37);
  m.ovo(NEVE,[0,.56,.08],[.19,.26,.205],-.15);
  c.ovo("#eff6ef",[0,.72,.235],[.169,.159,.171],-.13);
  c.ovo("#d8ded6",[0,.67,.367],[.101,.077,.072]);c.ovo("#64788a",[0,.701,.425],[.05,.028,.029]);
  bancadaMob(junta(tronco,"cauda",[0,.35,-.45])).ovo("#f2f8ed",[0,.35,-.49],[.104,.117,.107]);
  for(const s of LADOS){
    const coxa=junta(tronco,"coxa:"+s,[s*.157,.31,-.153]),pata=bancadaMob(coxa);
    const pe=bancadaMob(junta(coxa,"pe:"+s,[s*.171,.11,.017]));
    pata.ovo(NEVE,[s*.179,.20,-.09],[.13,.18,.18],-.43);
    pe.ovo("#e5eeed",[s*.171,.067,.12],[.099,.066,.23]);
    const ombro=junta(tronco,"ombro:"+s,[s*.09,.55,.174]),bra=bancadaMob(ombro);
    const mao=bancadaMob(junta(ombro,"mao:"+s,[s*.12,.29,.28]));
    bra.galho("#b9d4dd",[[s*.09,.55,.174,.065],[s*.12,.29,.28,.060]]);
    mao.galho("#b9d4dd",[[s*.12,.31,.273,.055],[s*.12,.29,.28,.054],[s*.12,.07,.37,.042]]);
    const o=bancadaMob(junta(cabeca,"orelha:"+s,[s*.083,.81,.19]));
    o.folha("#dce9e9",[s*.083,.80,.19],[s*.16,1.14,.087],[s*.21,1.26,-.03],.096,"#bbd4db");
    o.folha("#819faf",[s*.096,.833,.203],[s*.16,1.10,.115],[s*.209,1.22,.018],.056,"#c0b6c1");
    c.ovo(ESC,[s*.100,.755,.359],[.041,.035,.024]);c.ovo("#acc9d3",[s*.108,.766,.377],[.009,.009,.008]);
  }
}
export function ursoBruma(raiz:Group){
  const junta=(pai:Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new Group(),g=new Group();p.name="urso-bruma:"+nome;p.position.set(x,y,z);
    g.position.set(-x,-y,-z);p.add(g);pai.add(p);return g;
  };
  const corpo=junta(raiz,"corpo",[0,.82,-.26]),m=bancadaMob(corpo);
  const frente=junta(corpo,"cangote",[0,1.01,.11]),o=bancadaMob(frente);
  const cabeca=junta(frente,"cabeca",[0,1.07,.48]),c=bancadaMob(cabeca);
  const boca=bancadaMob(junta(cabeca,"boca",[0,.992,.73]));
  m.ovo("#c5d5d6",[0,.87,-.15],[.51,.43,.73],.19);
  o.ovo(NEVE,[0,1.06,.28],[.52,.52,.43],.32);
  c.ovo("#dcebeb",[0,1.09,.63],[.326,.268,.33],.22);
  boca.ovo("#42444b",[0,.960,.899],[.143,.045,.12]);
  boca.ovo("#b9cbd3",[0,.952,.865],[.184,.103,.177],.16);
  c.ovo("#d2e2e3",[0,1.021,.853],[.222,.103,.216],.16);
  c.ovo(ESC,[0,1.063,1.022],[.137,.072,.062],.17);
  for(const s of LADOS){
    c.ovo(NEVE,[s*.222,1.274,.57],[.095,.11,.073],.13);
    c.ovo("#839daa",[s*.224,1.292,.617],[.058,.063,.02]);
    c.ovo(ESC,[s*.170,1.183,.866],[.039,.028,.023]);
    c.galho(NEVE,[[s*.092,1.001,.967,.024],[s*.102,.944,1,.017],[s*.108,.916,1.007,.001]],7);
    for(const z of [-.53,.38]){
      const id=(z>0?"frente:":"tras:")+s;
      const p=junta(z>0?frente:corpo,"pata:"+id,[s*.342,.86,z]),perna=bancadaMob(p);
      const mao=bancadaMob(junta(p,"mao:"+id,[s*.347,.20,z+.03]));
      perna.ovo(z>0?NEVE:"#b4c9cf",[s*.342,.54,z],[.192,.41,.214],z>0?.1:-.21);
      mao.ovo("#c7dadb",[s*.348,.135,z+.08],[.18,.126,.23]);
      for(let i=0;i<3;i++){const x=s*.35+(i-1)*.083;
        mao.galho("#92bbc8",[[x,.101,z+.20,.033],[x,.074,z+.284,.023],[x,.047,z+.367,.003]],6);
      }
    }
    for(let i=0;i<4;i++)o.rocha(i%2?NEVE:GELO,[s*(.16+i*.067),1.36-i*.047,.42-i*.071],[.12,.15,.141],s*(.36+i*.29));
  }
}
export function caranguejoTanque(raiz:Group){
  const junta=(pai:Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new Group(),g=new Group();p.name="caranguejo-tanque:"+nome;p.position.set(x,y,z);
    g.position.set(-x,-y,-z);p.add(g);pai.add(p);return g;
  };
  const casco=junta(raiz,"casco",[0,.52,0]),m=bancadaMob(casco);
  m.ovo(ESC,[0,.52,0],[.477,.22,.34]);
  m.rocha(AZUL,[0,.66,-.12],[.495,.24,.337],.33);
  m.rocha(GELO,[.13,.81,-.04],[.28,.13,.25],.22);
  for(const s of LADOS){
    const olho=bancadaMob(junta(casco,"olho:"+s,[s*.169,.52,.24]));
    olho.galho(ESC,[[s*.169,.52,.24,.043],[s*.211,.70,.344,.035]],6);
    olho.olho(s*.211,.695,.369,.051,LENTE);
    for(let i=0;i<3;i++){
      const z=.09-i*.17;
      bancadaMob(junta(casco,"perna:"+s+":"+i,[s*.30,.50,z])).galho(ACO,[[s*.30,.50,z,.077],[s*(.49+i*.065),.53,z,.062],[s*(.65+i*.066),.27,z-.11,.052],[s*(.62+i*.098),.05,z-.013,.009]],8);
    }
    const q=s>0?1.16:.72,x=s*(.46+.18*q);
    const braco=junta(casco,"braco:"+s,[s*.30,.49,.18]),mao=bancadaMob(braco);
    mao.galho(ACO,[[s*.30,.49,.18,.116],[s*.53,.42,.34,.103],[x,.48,.57,.11]],8);
    mao.ovo(s>0?AZUL:GELO,[x,.48,.65],[.182*q,.133*q,.193*q],.35).rotation.z=s*.33;
    bancadaMob(junta(braco,"pinca:"+s+":-1",[x-.102*q,.49,.68])).galho(s>0?GELO:NEVE,[[x-.102*q,.49,.68,.093*q],[x-.137*q,.54,.897,.078*q],[x-.085*q,.55,1.034,.046*q],[x-.035*q,.51,1.07,.004]],8);
    bancadaMob(junta(braco,"pinca:"+s+":1",[x+.119*q,.475,.67])).galho(NEVE,[[x+.119*q,.475,.67,.075*q],[x+.156*q,.465,.86,.055*q],[x+.107*q,.49,.996,.027*q],[x+.039*q,.53,1.035,.004]],8);
  }
}
