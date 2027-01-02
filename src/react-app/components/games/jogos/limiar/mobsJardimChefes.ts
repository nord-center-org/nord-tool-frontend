import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { MUSGO,RAIZ,CASCA,FOLHA,OURO,MARFIM,PEDRA } from "./mobsJardimAnimais.ts";
const LADOS=[-1,1];
export function mantis(obj:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="mantis:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const corpo=junta(obj,"corpo",[0,.83,-.08]),m=bancadaMob(corpo);
  const abdomen=bancadaMob(junta(corpo,"abdomen",[0,.84,-.16]));
  abdomen.ovo("#756741",[0,.84,-.33],[.29,.26,.5],-.18);
  const torax=junta(corpo,"torax",[0,1.02,.015]),t=bancadaMob(torax);
  t.galho("#586442",[[0,.83,-.08,.24],[0,1.26,.07,.184],[0,1.75,.27,.133],[0,1.92,.38,.096]],10);
  const cabeca=junta(torax,"cabeca",[0,1.76,.28]),c=bancadaMob(cabeca);
  c.rocha("#7d8650",[0,1.86,.42],[.24,.164,.21],.22);
  for(const s of LADOS){
    c.ovo("#be9557",[s*.144,1.916,.536],[.084,.065,.075],-.15,true).name="mantis:olho:"+s;
    bancadaMob(junta(cabeca,"antena:"+s,[s*.105,1.985,.39])).galho(OURO,[[s*.105,1.985,.39,.022],[s*.19,2.12,.43,.012],[s*.33,2.20,.48,.002]],6);
    for(const [i,z] of [-.47,.06].entries()){
      const perna=junta(corpo,"perna:"+s+":"+i,[s*.16,.8,z]);
      bancadaMob(perna).galho("#626b46",[[s*.16,.8,z,.092],[s*.57,.89,z-.14,.077]]);
      const joelho=junta(perna,"joelho:"+s+":"+i,[s*.57,.89,z-.14]);
      bancadaMob(joelho).galho("#626b46",[[s*.57,.89,z-.14,.077],[s*.74,.30,z+.11,.052],[s*.78,.08,z+.25,.035]]);
      bancadaMob(junta(joelho,"tarso:"+s+":"+i,[s*.78,.08,z+.25])).galho("#626b46",[[s*.78,.08,z+.25,.034],[s*.86,.036,z+.39,.004]]);
    }
    const braco=junta(torax,"braco:"+s,[s*.098,1.58,.16]);
    bancadaMob(braco).galho("#8b794d",[[s*.098,1.58,.16,.085],[s*.45,1.34,.36,.096],[s*.65,1.50,.56,.095]],9);
    const foice=bancadaMob(junta(braco,"foice:"+s,[s*.65,1.50,.56]));
    foice.galho("#8b794d",[[s*.65,1.50,.56,.096],[s*.72,1.83,.68,.076],[s*.61,2.18,.72,.026],[s*.46,2.29,.67,.002]],9);
    foice.folha("#c1aa65",[s*.69,1.62,.65],[s*.84,2.04,.73],[s*.47,2.28,.672],.16,MARFIM);
    for(let i=0;i<4;i++)foice.galho(MARFIM,[[s*(.69-i*.02),1.73+i*.092,.716,.029],[s*(.56-i*.042),1.77+i*.10,.723,.009],[s*(.52-i*.039),1.83+i*.10,.716,.001]],5);
    m.folha(FOLHA,[s*.08,1.04,-.13],[s*.27,.94,-.53],[s*.20,.76,-.82],.165,MUSGO);
  }
}

export function cervo(obj:T.Group){
  const junta=(pai:T.Group,nome:string,[x,y,z]:[number,number,number])=>{
    const p=new T.Group(),g=new T.Group();
    p.name="cervo:"+nome;p.position.set(x,y,z);g.position.set(-x,-y,-z);
    p.add(g);pai.add(p);return g;
  };
  const peito=junta(obj,"peito",[0,1.12,-.24]),m=bancadaMob(peito);
  const pescoco=junta(peito,"pescoco",[0,1.19,.29]),n=bancadaMob(pescoco);
  const cabeca=junta(pescoco,"cabeca",[0,2.03,.57]),c=bancadaMob(cabeca);
  m.ovo("#534736",[0,1.12,-.24],[.404,.369,.735],.03);
  m.ovo(CASCA,[0,1.24,.31],[.37,.455,.361],.28);
  n.galho(RAIZ,[[0,1.19,.29,.34],[0,1.60,.46,.259],[0,2.03,.57,.17],[0,2.16,.62,.139]],12);
  c.ovo("#765f43",[0,2.055,.71],[.195,.159,.296],.39); c.rocha("#8f8970",[0,2.163,.749],[.156,.103,.17],.29);
  c.ovo("#71563d",[0,1.93,.87],[.13,.12,.21],.36);
  c.ovo("#3c312b",[0,1.925,1.04],[.111,.067,.047]);
  m.gema("#ffb94d",[0,1.27,.697],[.155,.242,.1]).name="cervo:coracao";
  for(const s of LADOS){
    c.ovo("#30271e",[s*.111,2.087,.885],[.063,.036,.039]).rotation.z=s*.48; c.ovo("#e7a850",[s*.113,2.083,.917],[.036,.014,.014],0,true).rotation.z=s*.48; c.galho("#6c6249",[[s*.051,2.107,.909,.026],[s*.113,2.129,.903,.033],[s*.183,2.133,.848,.012]],7);
    for(const [i,z] of [-.73,.33].entries()){
      const a=z<0?.32:.30,coxa=junta(peito,"coxa:"+s+":"+i,[s*a,1.14,z]),l=bancadaMob(coxa);
      l.galho(RAIZ,[[s*a,1.14,z,.142],[s*.36,.74,z-.08,.118],[s*.38,.45,z+.05,.078]]);
      l.folha(FOLHA,[s*.38,.54,z],[s*.42,.70,z-.07],[s*.55,.79,z-.14],.089,MUSGO);
      const jarrete=junta(coxa,"jarrete:"+s+":"+i,[s*.38,.45,z+.05]);
      bancadaMob(jarrete).galho(RAIZ,[[s*.38,.45,z+.05,.078],[s*.36,.11,z+.12,.059]]);
      bancadaMob(junta(jarrete,"casco:"+s+":"+i,[s*.36,.11,z+.12])).rocha("#39332a",[s*.36,.092,z+.157],[.092,.105,.114],s*.09);
    }
    const g=bancadaMob(junta(cabeca,"galhada:"+s,[s*.105,2.146,.57]));
    g.galho("#ad9e79",[[s*.105,2.146,.57,.086],[s*.225,2.44,.42,.077],[s*.48,2.69,.21,.061],[s*.70,2.86,.02,.041],[s*.83,3.19,-.11,.004]],10);
    for(let i=0;i<3;i++){
      const x=.23+i*.19,y=2.45+i*.16,z=.42-i*.16;
      g.galho(i%2?OURO:MARFIM,[[s*x,y,z,.056],[s*(x+.068),y+.23,z-.02,.041],[s*(x+.016),y+.49,z+.11,.003]],8);
      g.folha(FOLHA,[s*(x+.022),y+.06,z],[s*(x+.136),y+.12,z-.14],[s*(x+.184),y+.05,z-.22],.075,MUSGO);
    }
    g.rocha(PEDRA,[s*.47,2.67,.22],[.111,.126,.092],s*.4);
    bancadaMob(junta(cabeca,"orelha:"+s,[s*.07,2.074,.60])).folha("#846a49",[s*.07,2.074,.60],[s*.27,2.13,.48],[s*.39,2.19,.35],.10,CASCA);
    m.galho(CASCA,[[s*.31,1.40,.29,.064],[s*.24,1.36,.59,.056],[s*.135,1.25,.71,.039],[s*.086,1.08,.64,.006]]);
    m.galho(CASCA,[[s*.33,1.22,.28,.063],[s*.27,1.15,.56,.049],[s*.171,1.09,.67,.031],[s*.099,1.08,.66,.004]]);
    m.rocha(PEDRA,[s*.26,1.43,.43],[.166,.195,.146],s*.19); m.folha("#566345",[s*.08,1.55,.34],[s*.20,1.91,.234],[s*.28,1.77,.07],.12,MUSGO);
    m.bolor(s*.30,1.31,-.36,.10);
  }
  m.folha(MUSGO,[0,1.45,.28],[0,1.65,-.21],[0,1.36,-.81],.335,"#aca263");
  for(let i=0;i<5;i++)m.rocha(i%2?PEDRA:"#8b8572",[.13*Math.sin(i*1.7),1.43+.16*Math.cos(i*.5),.36-i*.19],[.14,.125,.105],i*.73);
}
