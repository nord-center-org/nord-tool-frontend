import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
export const LADOS=[-1,1] as const,LODO="#4a553b",JUNCO="#879061",MADEIRA="#614939",VELHA="#8c694b",BREU="#2e392d",PANTANO="#778466",BRONZE="#ac7946",OSS="#c6b78d",LUZ="#ffd88a";
export function sanguessuga(raiz:T.Group){
  const m=bancadaMob(raiz);
  const p=[[0,.15,-.53,.082],[-.06,.198,-.31,.159],[-.13,.286,-.016,.172],[-.037,.36,.25,.17],[.146,.49,.44,.16],[.21,.528,.571,.127]] as [number,number,number,number][];
  m.galho(BREU,p,13).name="sanguessuga:corpo";
  const curva=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(v[0],v[1],v[2])));
  for(let i=0;i<8;i++){
    const q=.055+i*.119,centro=curva.getPointAt(q),passo=q*(p.length-1),j=Math.floor(passo);
    const r=T.MathUtils.lerp(p[j][3],p[j+1][3],passo-j)*1.055;
    const tor=m.malha(new T.TorusGeometry(r,.022,8,26),i%2?LODO:PANTANO,[centro.x,centro.y,centro.z]);
    tor.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),curva.getTangentAt(q));tor.name="sanguessuga:anel:"+i;
  }
  const h=new T.Group();h.name="sanguessuga:cabeca";h.position.set(.21,.532,.581);raiz.add(h);
  const k=bancadaMob(h);
  const boca=k.malha(new T.TorusGeometry(.101,.027,8,20),VELHA);boca.rotation.set(-.25,.3,0);boca.name="sanguessuga:boca";
  k.ovo(BREU,[-.002,.001,-.012],[.095,.095,.03]);
  for(const s of LADOS)k.olho(-.002+s*.093,.058,-.023,.023,LUZ);
}
export function sapo(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="sapo-taboa:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.30,-.107]),m=bancadaMob(corpo);
  m.ovo(LODO,[0,.302,-.107],[.35,.217,.38]);
  const cabeca=junta(corpo,"cabeca",[0,.251,.176]),h=bancadaMob(cabeca);
  h.ovo(JUNCO,[0,.251,.176],[.306,.164,.264],.25);
  h.ovo("#b9ad7f",[0,.203,.296],[.209,.104,.161]).name="sapo-taboa:garganta";
  const lingua=new T.Group();lingua.name="sapo-taboa:lingua";lingua.position.set(0,.217,.44);cabeca.add(lingua);
  const l=bancadaMob(lingua);l.galho("#aa6962",[[0,0,0,.037],[.018,.012,.33,.032],[.008,.04,.65,.054],[0,.065,.70,.004]],10);
  lingua.scale.setScalar(.001);
  const boca=junta(cabeca,"boca",[0,.226,.34]);
  bancadaMob(boca).galho(BREU,[[-.238,.246,.341,.014],[0,.217,.45,.012],[.23,.242,.343,.004]],6);
  for(const s of LADOS){
    h.ovo(PANTANO,[s*.196,.437,.206],[.108,.105,.125]);h.olho(s*.195,.455,.315,.052,"#e8ce89");
    const coxa=junta(corpo,"coxa:"+s,[s*.29,.26,-.22]);bancadaMob(coxa).ovo(LODO,[s*.389,.199,-.239],[.153,.182,.25],-.4);
    const perna=junta(coxa,"perna:"+s,[s*.37,.18,-.228]);bancadaMob(perna).galho(BREU,[[s*.37,.18,-.228,.088],[s*.481,.098,-.065,.066],[s*.515,.055,-.129,.038]]);
    const ombro=junta(corpo,"ombro:"+s,[s*.177,.307,.181]);
    bancadaMob(ombro).galho(PANTANO,[[s*.177,.307,.181,.056],[s*.257,.132,.276,.052],[s*.326,.052,.357,.035]]);
    const mao=bancadaMob(junta(ombro,"mao:"+s,[s*.326,.052,.357]));
    for(let i=0;i<3;i++)mao.galho(JUNCO,[[s*.325,.05,.35,.025],[s*(.31+.054*i),.036,.406,.017],[s*(.28+.087*i),.029,.462,.006]],6);
    for(let i=0;i<4;i++)m.ovo("#99724d",[s*(.18+.033*Math.sin(i)),.448-.015*i,.04-.084*i],[.036,.015,.035]);
  }
}
export function garca(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="garca-lodo:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.756,-.145]),m=bancadaMob(corpo);
  m.ovo("#b5ad8e",[0,.756,-.145],[.173,.171,.356],.31).name="garca-lodo:dorso";
  const pescoco=junta(corpo,"pescoco",[0,.793,.034]);
  bancadaMob(pescoco).galho(PANTANO,[[0,.793,.034,.09],[0,.864,.233,.077],[0,1.032,.203,.057]],9);
  const nuca=junta(pescoco,"nuca",[0,1.032,.203]);
  bancadaMob(nuca).ovo(PANTANO,[0,1.032,.203],[.064,.064,.064]);
  bancadaMob(nuca).galho(PANTANO,[[0,1.032,.203,.057],[0,1.17,.106,.06],[0,1.273,.207,.049]],9);
  const cabeca=junta(nuca,"cabeca",[0,1.273,.207]),h=bancadaMob(cabeca);
  h.ovo(PANTANO,[0,1.273,.207],[.051,.062,.055]);
  h.ovo(JUNCO,[0,1.275,.265],[.077,.081,.115]);
  h.galho(BRONZE,[[0,1.268,.343,.045],[0,1.234,.49,.026],[0,1.195,.625,.002]],7);
  const bico=junta(cabeca,"mandibula",[0,1.252,.34]);
  bancadaMob(bico).galho(VELHA,[[0,1.251,.342,.032],[0,1.225,.49,.019],[0,1.195,.625,.002]],7);
  for(const s of LADOS){
    h.olho(s*.046,1.299,.338,.024);
    const z=s*.07;
    const perna=junta(corpo,"perna:"+s,[s*.081,.619,-.10]);
    bancadaMob(perna).galho(VELHA,[[s*.081,.619,-.10,.028],[s*.104,.39,z-.071,.019]],6);
    const canela=junta(perna,"canela:"+s,[s*.104,.39,z-.071]);
    bancadaMob(canela).galho(VELHA,[[s*.104,.39,z-.071,.019],[s*.13,.035,z+.015,.014]],6);
    const pe=bancadaMob(junta(canela,"pe:"+s,[s*.13,.035,z+.015]));
    for(let i=0;i<3;i++)pe.galho(MADEIRA,[[s*.13,.039,z+.016,.012],[s*(.105+i*.029),.02,z+.119,.009],[s*(.083+i*.055),.019,z+.199,.002]],5);
    const asa=bancadaMob(junta(corpo,"asa:"+s,[s*.094,.83,-.005]));
    for(let i=0;i<4;i++)asa.folha(i%2?PANTANO:BREU,[s*.094,.83,-.005-i*.046],[s*.19,.749,-.19-i*.044],[s*.137,.643,-.358-i*.051],.082,JUNCO);
  }
}
export function jacare(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="jacare-tronco:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.32,-.185]),m=bancadaMob(corpo);
  m.ovo(PANTANO,[0,.32,-.185],[.322,.268,.625],.07);
  m.galho(BREU,[[0,.303,-.635,.243],[-.105,.218,-.936,.177],[-.30,.17,-1.26,.107],[-.51,.14,-1.56,.054],[-.655,.19,-1.72,.004]],12).name="jacare-tronco:cauda";
  const cranio=junta(corpo,"cranio",[0,.328,.365]),h=bancadaMob(cranio);
  h.ovo(LODO,[0,.328,.365],[.267,.206,.344],.21);
  h.ovo(PANTANO,[0,.269,.704],[.206,.099,.33]);
  const boca=junta(cranio,"mandibula",[0,.207,.438]),b=bancadaMob(boca);
  b.ovo(BREU,[0,.203,.661],[.178,.057,.319]);
  for(const s of LADOS){
    h.olho(s*.117,.411,.588,.045,LUZ);
    for(const z of [-.48,.32]){
      const perna=junta(corpo,"perna:"+s+":"+z,[s*.224,.274,z]);
      bancadaMob(perna).galho(BREU,[[s*.224,.274,z,.109],[s*.389,.138,z-.08,.083],[s*.44,.062,z+.057,.057]],8);
      const pe=bancadaMob(junta(perna,"pe:"+s+":"+z,[s*.44,.062,z+.057]));
      for(let i=0;i<3;i++)pe.galho(JUNCO,[[s*.432,.064,z+.057,.033],[s*(.40+i*.066),.046,z+.148,.018],[s*(.39+i*.076),.042,z+.224,.004]],6);
    }
    for(let i=0;i<6;i++){
      m.rocha(i%2?MADEIRA:LODO,[s*(.10+i*.017),.496-.028*i,.24-i*.205],[.126,.101,.146],s*.37+i*.28);
      if(i<4)h.galho(OSS,[[s*.138,.229,.56+i*.089,.018],[s*.161,.187,.572+i*.089,.004]],6);
    }
  }
}
export function cagado(raiz:T.Group){
  function junta(pai:T.Group,n:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="cagado-balsa:"+n;j.position.set(...p);g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.35,-.05]),m=bancadaMob(corpo);
  m.ovo(LODO,[0,.35,-.05],[.433,.244,.553]).name="cagado-balsa:ventre";
  m.ovo(BREU,[0,.55,-.049],[.456,.312,.492]);
  const larg=[.29,.46,.51,.47,.40,.30];
  for(let i=0;i<larg.length;i++){
    const z=.38-i*.161;
    const o=m.malha(new T.BoxGeometry(larg[i]*1.87,.097,.142),i%2?MADEIRA:VELHA,[.02*Math.sin(i),.70+.059*Math.sin(i*.68),z]);
    o.rotation.y=Math.sin(i*1.3)*.075;
    m.galho(BREU,[[-larg[i]*.70,.755+.059*Math.sin(i*.68),z,.011],[0,.758+.059*Math.sin(i*.68),z+.018,.008],[larg[i]*.62,.75+.059*Math.sin(i*.68),z-.01,.005]],5);
  }
  const h=bancadaMob(junta(corpo,"cabeca",[0,.358,.43]));
  h.ovo(LODO,[0,.35,.41],[.116,.104,.25],.12);
  h.ovo(JUNCO,[0,.358,.54],[.173,.125,.209],.12);
  for(const s of LADOS){
    h.olho(s*.098,.394,.671,.037);
    m.galho(OSS,[[s*.202,.50,-.51,.027],[s*.241,.762,-.45,.023],[s*.241,.81,-.11,.026],[s*.233,.766,.39,.023],[s*.21,.478,.42,.022]]);
    for(const z of [-.30,.23]){
      const perna=junta(corpo,"perna:"+s+":"+z,[s*.30,.23,z]);
      bancadaMob(perna).ovo(PANTANO,[s*.37,.196,z],[.157,.153,.14],.18);
      bancadaMob(junta(perna,"pe:"+s+":"+z,[s*.418,.14,z+.045])).ovo(BREU,[s*.418,.101,z+.087],[.145,.10,.161]);
    }
  }
}
