import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
export const MUSGO="#74854a",RAIZ="#59442d",CASCA="#795539",FOLHA="#49663c",OURO="#dcb466",MARFIM="#d7c29a",PEDRA="#757b6e";
const LADOS=[-1,1];
export function broto(raiz:T.Group){
  // Os pontos de giro ficam dentro da casca, com as raízes sobrepostas ao tronco.
  const junta=(pai:T.Group,nome:string,x:number,y:number,z:number)=>{
    const p=new T.Group(),g=new T.Group();p.name="broto:"+nome;p.position.set(x,y,z);
    g.position.set(-x,-y,-z);p.add(g);pai.add(p);return {p,g};
  };
  const torso=junta(raiz,"tronco",0,.38,0),corpo=bancadaMob(torso.g);
  const folhas=bancadaMob(junta(torso.g,"copa",0,.73,.02).g);
  corpo.ovo(CASCA,[0,.48,0],[.24,.39,.205],-.22);
  for(const s of LADOS){
    const pe=bancadaMob(junta(raiz,"raiz:"+s,s*.11,.41,.02).g);
    const braco=bancadaMob(junta(torso.g,"ramo:"+s,s*.18,.65,0).g);
    pe.galho(RAIZ,[[s*.11,.41,.02,.095],[s*.22,.16,-.07,.056],[s*.22,.08,.23,.041],[s*.29,.045,.33,.004]]);
    braco.galho(CASCA,[[s*.18,.65,0,.063],[s*.3,.42,.12,.033],[s*.38,.33,.19,.006]]);
    folhas.folha(MUSGO,[s*.08,.72,.01],[s*.21,1.01,-.06],[s*.41,1.10,.06],.13,"#aeb569");
    corpo.olho(s*.089,.62,.197,.047);
  }
  folhas.folha(FOLHA,[0,.73,.02],[.04,1.10,.13],[-.07,1.28,.29],.14,MUSGO);
  corpo.ovo("#a0774c",[0,.48,.17],[.09,.055,.05]);
  corpo.bolor(.12,.49,-.15,.075);
}

export function besouro(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="besouro:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const corpo=junta(raiz,"corpo",[0,.34,0]),m=bancadaMob(corpo);
  m.ovo("#54402b",[0,.34,-.07],[.37,.26,.48]);
  const cabeca=junta(corpo,"cabeca",[0,.34,.25]),c=bancadaMob(cabeca);
  c.ovo("#735c38",[0,.34,.37],[.22,.18,.23]);
  for(const s of LADOS){
    const elitro=bancadaMob(junta(corpo,"elitro:"+s,[s*.05,.58,-.17]));
    elitro.ovo(s<0?"#516c41":"#5a7647",[s*.166,.48,-.14],[.198,.222,.44],-.17).rotation.z=s*.25;
    c.olho(s*.128,.39,.541,.04);
    const antena=bancadaMob(junta(cabeca,"antena:"+s,[s*.075,.45,.45]));
    antena.galho(OURO,[[s*.075,.45,.45,.018],[s*.19,.65,.55,.013],[s*.31,.70,.65,.002]],6);
    for(let i=0;i<3;i++){
      const z=.25-i*.32;
      const coxa=junta(corpo,"coxa:"+s+":"+i,[s*.21,.32,z]),pata=bancadaMob(coxa);
      pata.galho(CASCA,[[s*.21,.32,z,.062],[s*.37,.37,z-.033,.049],[s*.47,.38,z-.04,.039]],7);
      const pe=bancadaMob(junta(coxa,"pe:"+s+":"+i,[s*.47,.38,z-.04]));
      pe.galho(CASCA,[[s*.47,.38,z-.04,.044],[s*.56,.09,z+.16,.024],[s*.66,.045,z+.24,.003]],7);
      elitro.folha(i===1?MUSGO:FOLHA,[s*.16,.65,z-.14],[s*.31,.63,z-.14],[s*.35,.5,z-.26],.07,"#a2a361");
    }
  }
  m.galho(OURO,[[0,.59,.32,.015],[0,.72,-.14,.013],[0,.52,-.55,.006]]);
}
export function cao(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="cao:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const corpo=junta(raiz,"corpo",[0,.58,0]),m=bancadaMob(corpo);
  m.ovo("#534633",[0,.58,-.02],[.25,.245,.52],.15);
  m.ovo(CASCA,[0,.64,.25],[.23,.25,.29],-.22);
  const head=junta(corpo,"cabeca",[0,.69,.32]),c=bancadaMob(head);
  c.ovo("#7b6545",[0,.75,.48],[.17,.17,.22],.18);
  c.ovo(RAIZ,[0,.716,.64],[.135,.078,.23],.10);
  c.ovo("#342b22",[0,.75,.821],[.09,.055,.05]);
  const boca=bancadaMob(junta(head,"mandibula",[0,.675,.53]));
  boca.ovo("#3e3025",[0,.643,.654],[.113,.051,.193],.03);
  for(const s of LADOS){
    boca.galho("#cbc29a",[[s*.072,.65,.754,.022],[s*.072,.70,.76,.002]],6);
    c.olho(s*.098,.79,.659,.034,"#cde287");
    const o=bancadaMob(junta(head,"orelha:"+s,[s*.115,.80,.46]));
    o.galho(CASCA,[[s*.115,.80,.46,.078],[s*.18,.92,.37,.045],[s*.16,1.04,.34,.003]]);
    for(const frente of [true,false]){
      const k=frente?"f":"t", id=k+":"+s, cor=frente?CASCA:RAIZ;
      const a:[number,number,number]=frente?[s*.16,.63,.29]:[s*.17,.53,-.34];
      const b:[number,number,number]=frente?[s*.19,.30,.34]:[s*.24,.36,-.25];
      const h:[number,number,number]=frente?[s*.21,.105,.41]:[s*.23,.18,-.44];
      const v:[number,number,number]=frente?[s*.23,.05,.52]:[s*.23,.055,-.34];
      const ombro=junta(corpo,"anca:"+id,a),upper=bancadaMob(ombro);
      const perna=junta(ombro,"joelho:"+id,b),joelho=bancadaMob(perna);
      upper.galho(cor,[[...a,frente?.092:.102],[...b,.068]]);
      joelho.galho(cor,[[...b,.073],[...h,.045]]);
      joelho.ovo(cor,b,[.069,.066,.069]);
      const pe=junta(perna,"pe:"+id,h),paw=bancadaMob(pe);
      paw.galho(cor,[[...h,.047],[...v,.032]]);
      paw.ovo(cor,h,[.044,.043,.044]);
      const solo=new T.Object3D();solo.name="cao:solo:"+id;solo.position.set(v[0],v[1]-.026,v[2]);pe.add(solo);
    }
  }
  const cauda=bancadaMob(junta(corpo,"cauda",[0,.58,-.44]));
  cauda.galho(RAIZ,[[0,.58,-.44,.09],[-.11,.62,-.70,.06],[-.26,.81,-.86,.026],[-.4,.78,-.98,.003]]);
  for(let i=0;i<5;i++){const z=.29-i*.18,s=i%2?-1:1;
    m.folha(i%2?MUSGO:FOLHA,[s*.04,.77,z],[s*.23,.9,z-.09],[s*.31,.78,z-.21],.095,"#b5a760");
  }
}
export function javali(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="javali:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const tronco=junta(raiz,"tronco",[0,.64,-.06]),m=bancadaMob(tronco);
  m.ovo("#674236",[0,.66,-.14],[.45,.40,.67],-.12);
  const cabeca=junta(tronco,"cabeca",[0,.64,.30]),c=bancadaMob(cabeca);
  c.ovo("#7a5142",[0,.61,.40],[.36,.34,.424],.29);
  c.ovo("#9a6f51",[0,.44,.76],[.228,.169,.17]);
  for(const s of LADOS){
    c.olho(s*.19,.619,.68,.049,"#ffab54");
    c.ovo("#412c21",[s*.10,.46,.896],[.045,.055,.02]);
    c.galho(MARFIM,[[s*.16,.41,.74,.081],[s*.31,.43,.86,.061],[s*.38,.59,.92,.042],[s*.34,.78,.94,.003]],10);
    const o=bancadaMob(junta(cabeca,"orelha:"+s,[s*.23,.78,.40]));
    o.galho(CASCA,[[s*.23,.78,.40,.104],[s*.38,.97,.30,.062],[s*.47,1.08,.22,.003]]);
    for(const id of ["f","t"]){
      const z=id==="f"?.28:-.5;
      const perna=junta(tronco,id+":anca:"+s,[s*.29,.53,z]),p=bancadaMob(perna);
      const canela=junta(perna,id+":canela:"+s,[s*.30,.24,z-.035]),j=bancadaMob(canela);
      p.galho("#553729",[[s*.29,.53,z,.132],[s*.30,.24,z-.035,.100]]);
      j.ovo("#553729",[s*.30,.24,z-.035],[.096,.086,.096]);
      j.galho("#553729",[[s*.30,.24,z-.035,.100],[s*.29,.065,z+.05,.088]]);
      const casco=bancadaMob(junta(canela,id+":casco:"+s,[s*.29,.085,z+.065]));
      casco.rocha("#362d25",[s*.29,.085,z+.10],[.113,.084,.117],.14);
    }
    for(let i=0;i<4;i++)m.rocha(i%2?"#7c7151":"#615743",[s*(.344+.033*Math.sin(i)),.711,.26-i*.22],[.12,.162,.18],i*.59);
  }
  for(let i=0;i<7;i++){const z=.38-i*.16;
    const cardo=bancadaMob(junta(tronco,"cardo:"+i,[0,.85,z]));
    cardo.galho(i%2?"#ad783c":"#70492e",[[0,.85,z,.092],[.04,1.12,z-.045,.068],[.07,1.25+.13*Math.sin(i*.7),z-.19,.002]],7);
  }
}
export function mariposa(raiz:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="mariposa:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const corpo=junta(raiz,"corpo",[0,.94,0]),m=bancadaMob(corpo);
  m.ovo("#625039",[0,.94,0],[.135,.16,.42],-.18);
  const cabeca=junta(corpo,"cabeca",[0,1.00,.26]),c=bancadaMob(cabeca);
  c.ovo("#735c45",[0,1.04,.34],[.12,.12,.14]);
  const abdome=bancadaMob(junta(corpo,"abdome",[0,.90,-.18]));
  abdome.ovo("#b37e38",[0,.83,-.29],[.16,.14,.20],.36);
  abdome.gema("#ffc86c",[0,.73,-.34],[.088,.065,.11]).name="mariposa:lanterna";
  for(const s of LADOS){
    const asa=bancadaMob(junta(corpo,"asa:"+s,[s*.07,.95,.13]));
    asa.folha(s<0?"#b5a17c":"#c5b592",[s*.07,.95,.13],[s*.66,1.55,.23],[s*.91,1.31,.57],.32,"#90633f");
    asa.ovo("#695244",[s*.52,1.229,.35],[.12,.036,.12],-.19);
    asa.ovo("#e3af61",[s*.52,1.26,.35],[.055,.024,.056],-.19,true);
    const posterior=bancadaMob(junta(corpo,"posterior:"+s,[s*.08,.90,-.03]));
    posterior.folha("#947b70",[s*.08,.90,-.03],[s*.50,1.27,-.3],[s*.76,.99,-.49],.27,"#deb19a");
    const a=bancadaMob(junta(cabeca,"antena:"+s,[s*.055,1.10,.39]));
    a.galho(MARFIM,[[s*.055,1.10,.39,.019],[s*.14,1.25,.54,.012],[s*.20,1.22,.70,.003]],6);
    c.olho(s*.07,1.04,.454,.036,"#ffd380");
    for(let i=0;i<3;i++){
      const z=.17-i*.12;
      const perna=bancadaMob(junta(corpo,"perna:"+s+":"+i,[s*.07,.88,z]));
      perna.galho(RAIZ,[[s*.07,.88,z,.018],[s*.18,.74,z+.07,.013],[s*.21,.70,z+.16,.003]],5);
    }
  }
  const geo=new T.IcosahedronGeometry(1,0);
  const mat=new T.MeshBasicMaterial({color:"#f6dc8d",transparent:true,opacity:0,depthWrite:false});
  for(let i=0;i<9;i++){
    const grao=new T.Mesh(geo,mat);grao.name="mariposa:grao:"+i;
    grao.scale.setScalar(0);grao.position.set(0,.94,0);grao.visible=false;raiz.add(grao);
  }
}
