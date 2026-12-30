import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { MUSGO,RAIZ,CASCA,FOLHA,OURO,PEDRA } from "./mobsJardimAnimais.ts";
const LADOS=[-1,1],FERRO="#536466",BRONZE="#a98549",LUZ="#e5bb69";
export function golem(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="golem:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const bacia=junta(raiz,"bacia",[0,.73,0]);
  bancadaMob(bacia).rocha("#60685b",[0,.77,0],[.34,.37,.27],-.12);
  const tronco=junta(bacia,"tronco",[0,.94,0]),m=bancadaMob(tronco);
  m.rocha(PEDRA,[0,1.13,.03],[.42,.36,.31],.16);
  m.gema(LUZ,[.009,1.14,.32],[.13,.15,.066]);
  const cabeca=bancadaMob(junta(tronco,"cabeca",[.024,1.42,.10]));
  cabeca.rocha("#888775",[.024,1.55,.10],[.25,.25,.24],.37);
  for(const s of LADOS){
    cabeca.olho(s*.092,1.56,.277,.046);
    const perna=junta(raiz,"perna:"+s,[s*.23,.64,-.02]);
    bancadaMob(perna).rocha(PEDRA,[s*.23,.42,-.02],[.18,.27,.19],s*.26);
    const pe=junta(perna,"pe:"+s,[s*.24,.25,.035]);
    bancadaMob(pe).rocha("#626859",[s*.24,.17,.09],[.208,.188,.29],s*.14);
    const ombro=junta(tronco,"ombro:"+s,[s*.43,1.27,.02]),o=bancadaMob(ombro);
    o.rocha(s<0?"#737a61":"#898775",[s*.51,1.20,.02],[.233,.29,.24],s*.4);
    const cotovelo=junta(ombro,"cotovelo:"+s,[s*.59,1.04,.105]);
    bancadaMob(cotovelo).rocha("#515a4d",[s*.65,.88,.15],[.18,.235,.21],s*.27);
    const punho=bancadaMob(junta(cotovelo,"punho:"+s,[s*.67,.73,.19]));
    punho.rocha(PEDRA,[s*.68,.62,.25],[.219,.225,.258],s*.4);
    punho.galho(OURO,[[s*.62,.69,.45,.012],[s*.68,.66,.472,.011],[s*.72,.57,.452,.003]],5,true);
    for(let i=0;i<3;i++)o.folha(i%2?FOLHA:MUSGO,[s*.48,1.38,-.18+i*.10],[s*.56,1.55,-.18+i*.10],[s*.73,1.46,-.2+i*.16],.08,"#a4a265");
  }
}
export function mandragora(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="mandragora:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const tronco=junta(raiz,"tronco",[0,.45,0]),m=bancadaMob(tronco);
  m.galho(CASCA,[[0,.27,0,.25],[-.05,.65,-.03,.31],[.08,1.19,-.04,.37],[.02,1.54,.09,.18]]);
  const face=junta(tronco,"face",[.037,1.16,.21]),f=bancadaMob(face);
  f.ovo("#30281e",[.045,1.14,.269],[.24,.23,.097],.12);
  const labio=junta(face,"boca",[.038,1.024,.369]),b=bancadaMob(labio);
  b.ovo("#14100e",[.038,1.024,.369],[.085,.027,.013],.09);
  const contorno=b.malha(new T.TorusGeometry(1,.13,6,18),"#796046",[.038,1.024,.373]);
  contorno.scale.set(.086,.026,.036);
  for(const s of LADOS){
    f.olho(s*.105+.047,1.20,.357,.061,"#9ad979");
    const graveto=bancadaMob(junta(tronco,"escora:"+s,[s*.19,.68,-.07]));
    graveto.galho(RAIZ,[[s*.19,.68,-.07,.112],[s*.33,.90,-.22,.07],[s*.41,.49,-.31,.034],[s*.53,.14,-.32,.004]]);
    const haste=junta(tronco,"haste:"+s,[s*.23,1.12,.02]),h=bancadaMob(haste);
    h.galho(CASCA,[[s*.23,1.12,.02,.148],[s*.54,1.00,.07,.095],[s*.62,.62,.38,.055],[s*.79,.54,.54,.006]]);
    const rama=bancadaMob(junta(haste,"ramal:"+s,[s*.57,.76,.27]));
    rama.galho(RAIZ,[[s*.57,.76,.27,.06],[s*.74,.84,.34,.045],[s*.89,.79,.45,.004]]);
    m.bolor(s*.24,1.16,.10,.12);m.bolor(s*.37,1.07,-.10,.08);
    for(let i=0;i<3;i++){
      const z=-.26+i*.205;
      const ponta=junta(raiz,"raiz:"+s+":"+i,[s*.14,.42,z]),r=bancadaMob(ponta);
      const cor=i%2?RAIZ:CASCA;
      r.galho(cor,[[s*.14,.42,z,.117],[s*.37,.23,-.43+i*.33,.082],[s*.56,.06,-.53+i*.52,.041]]);
      const extremidade=bancadaMob(junta(ponta,"ponta:"+s+":"+i,[s*.56,.06,-.53+i*.52]));
      extremidade.galho(cor,[[s*.56,.06,-.53+i*.52,.045],[s*.65,.031,-.56+i*.55,.026],[s*.74,.025,-.59+i*.59,.005]],7);
      const folha=bancadaMob(junta(tronco,"folha:"+s+":"+i,[s*.09,1.4,-.06]));
      folha.folha(i%2?MUSGO:FOLHA,[s*.09,1.4,-.06],[s*.23,1.6,-.17],[s*.44,1.69,-.24+i*.26],.13,"#acac69");
    }
  }
}
export function guarda(obj:T.Group){
  const rig=new T.Group();rig.name="guarda:rig";obj.add(rig);
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="guarda:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const bacia=junta(rig,"bacia",[0,.95,0]);
  bancadaMob(bacia).ovo("#40453e",[0,.96,0],[.285,.37,.20]);
  const peito=junta(bacia,"peito",[0,1.12,0]),m=bancadaMob(peito);
  m.ovo(FERRO,[0,1.24,.018],[.362,.37,.234]);
  const elmo=bancadaMob(junta(peito,"elmo",[.01,1.48,.06]));
  elmo.ovo("#788179",[.01,1.70,.06],[.224,.256,.213]);
  elmo.ovo("#292d28",[.01,1.676,.236],[.19,.102,.041]);
  elmo.rocha(BRONZE,[0,1.70,.265],[.033,.126,.038],.12);
  bancadaMob(junta(peito,"capa",[-.07,1.50,-.13])).folha("#495037",[-.07,1.50,-.13],[-.32,.90,-.36],[-.39,.29,-.27],.34,"#68714b");
  for(const s of LADOS){
    elmo.olho(s*.076,1.69,.27,.035);
    const coxa=junta(bacia,"coxa:"+s,[s*.14,.95,0]);
    bancadaMob(coxa).galho("#4a4c42",[[s*.14,.95,0,.119],[s*.19,.52,.03,.101]]);
    const joelho=junta(coxa,"joelho:"+s,[s*.19,.52,.03]),j=bancadaMob(joelho);
    j.galho("#4a4c42",[[s*.19,.52,.03,.100],[s*.23,.15,.08,.084]]);
    j.rocha(FERRO,[s*.20,.50,.097],[.12,.19,.135],s*.22);
    bancadaMob(junta(joelho,"bota:"+s,[s*.23,.15,.08])).ovo("#77705a",[s*.23,.105,.16],[.116,.099,.18]);
    const ombro=junta(peito,"ombro:"+s,[s*.32,1.34,.03]),o=bancadaMob(ombro);
    o.rocha(s<0?FERRO:"#748174",[s*.36,1.40,.01],[.215,.166,.217],s*.28);
    o.galho("#454b45",[[s*.32,1.34,.03,.093],[s*.47,1.06,.04,.091]]);
    const cotovelo=junta(ombro,"cotovelo:"+s,[s*.47,1.06,.04]);
    bancadaMob(cotovelo).galho("#454b45",[[s*.47,1.06,.04,.091],[s*.46,.93,.29,.08]]);
    const equipamento=bancadaMob(junta(cotovelo,"mao:"+s,[s*.46,.93,.29]));
    equipamento.ovo("#5e6458",[s*.46,.93,.29],[.085,.079,.082]);
    if(s===1){
      equipamento.galho(BRONZE,[[.49,.44,.33,.032],[.48,1.49,.35,.031],[.51,2.01,.38,.022]]);
      equipamento.folha("#a6aa92",[.51,1.62,.38],[.58,1.86,.43],[.515,2.09,.39],.092,BRONZE);
    }else{
      const esc=equipamento.malha(new T.CylinderGeometry(.31,.28,.07,10),BRONZE,[-.47,1.01,.36]);esc.rotation.x=Math.PI/2;
      const placa=equipamento.malha(new T.CylinderGeometry(.27,.25,.08,10),"#696b56",[-.47,1.01,.39]);placa.rotation.x=Math.PI/2;
      equipamento.gema("#b29959",[-.47,1.01,.47],[.091,.12,.047]);
      equipamento.galho("#b7a471",[[-.62,.86,.439,.012],[-.54,.93,.454,.013],[-.58,1.06,.453,.012],[-.49,1.18,.43,.003]]);
      for(let i=0;i<5;i++)o.folha(i%2?MUSGO:FOLHA,[-.36,1.51,-.14+i*.06],[-.52,1.61,-.15+i*.06],[-.63,1.47,-.15+i*.07],.065,"#a6a968");
    }
  }
}
export function cantor(obj:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="cantor:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const nucleo=junta(obj,"nucleo",[0,.49,0]),m=bancadaMob(nucleo);
  m.galho("#49553d",[[0,.35,0,.235],[0,.55,-.025,.235],[-.02,.91,0,.16],[0,1.18,.03,.14]],13);
  const cabeca=junta(nucleo,"cabeca",[0,.99,.016]),c=bancadaMob(cabeca);
  c.ovo("#5f7557",[0,1.23,-.01],[.255,.30,.24],.18);
  c.ovo("#29392e",[0,1.18,.193],[.16,.165,.069]);
  bancadaMob(junta(cabeca,"boca",[0,1.113,.256])).ovo("#142c25",[0,1.113,.256],[.069,.013,.017]);
  let cajado=nucleo;
  for(const s of LADOS){
    c.olho(s*.068,1.20,.254,.034,"#a9ead6");
    bancadaMob(junta(nucleo,"manto:"+s,[s*.09,1.06,.139])).folha(s<0?"#65744a":"#42665b",[s*.09,1.06,.139],[s*.27,.60,.17],[s*.21,.10,.23],.145,"#a49659");
    bancadaMob(junta(cabeca,"ramo:"+s,[s*.07,1.37,-.02])).galho(CASCA,[[s*.07,1.37,-.02,.05],[s*.19,1.53,-.06,.031],[s*.31,1.54,.02,.003]]);
    const ombro=junta(nucleo,"ombro:"+s,[s*.14,.97,.03]);
    bancadaMob(ombro).galho("#566e50",[[s*.14,.97,.03,.085],[s*.32,.73,.08,.062],[s*.40,.83,.25,.051]]);
    if(s===1)cajado=junta(ombro,"cajado",[.40,.83,.25]);
    for(let i=0;i<2;i++){
      const z=i===0?-.12:.12;
      const raiz=junta(nucleo,"raiz:"+s+":"+i,[s*.09,.43,z]),r=bancadaMob(raiz);
      r.galho(i===0?RAIZ:"#49553d",[[s*.09,.43,z,.13],[s*.19,.24,z*.9,.114],[s*.22,.071,z*1.53,.077]]);
      bancadaMob(junta(raiz,"dedo:"+s+":"+i,[s*.22,.071,z*1.53])).galho(RAIZ,[[s*.22,.088,z*1.53,.079],[s*.28,.06,z*1.81,.052],[s*.33,.025,z*1.97,.010]]);
    }
  }
  const a=bancadaMob(cajado);
  a.galho(RAIZ,[[.46,.075,.24,.04],[.46,.85,.25,.034],[.48,1.47,.25,.029],[.59,1.68,.22,.025],[.73,1.58,.22,.024]]);
  a.galho(BRONZE,[[.73,1.58,.22,.018],[.73,1.38,.22,.016]]);
  a.gema("#a8e5cb",[.73,1.26,.22],[.103,.131,.099]).name="cantor:lanterna";
  for(let i=0;i<3;i++){
    const ang=i*Math.PI*2/3,x=.73+Math.cos(ang)*.113,z=.22+Math.sin(ang)*.113;
    a.galho(BRONZE,[[.73,1.40,.22,.022],[x,1.31,z,.017],[x,1.19,z,.016],[.73,1.11,.22,.014]]);
  }
  for(let i=0;i<2;i++){
    const onda=new T.Mesh(new T.TorusGeometry(1,.027,5,40),new T.MeshBasicMaterial({
      color:i===0?"#a9ead6":"#d5cf84",transparent:true,opacity:0,depthWrite:false,
    }));
    onda.name="cantor:onda:"+i;onda.scale.setScalar(0);onda.visible=false;
    obj.add(onda);
  }
}
