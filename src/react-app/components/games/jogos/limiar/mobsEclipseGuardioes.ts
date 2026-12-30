import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ROXO,PEDRA,SOMBRA,VIOLETA,LAT,OSSO,CARVAO,SIM,placa,selo,lua,mascara } from "./mobsEclipseForma.ts";
export function sarcofago(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="sarcofago:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.94,0]),m=bancadaMob(corpo);
  const t=m.malha(new T.BoxGeometry(.69,1.04,.37),PEDRA,[0,1.02,-.05]);t.rotation.x=.04;
  m.rocha(CARVAO,[0,1.026,.135],[.292,.429,.045],.021);
  m.gema(VIOLETA,[.031,1.02,.185],[.105,.22,.027]).name="sarcofago:nucleo";
  const tampa=junta(corpo,"tampa",[-.266,1.085,.18]),k=bancadaMob(tampa);
  placa(k,[.105,1.03,.18],[.405,.935,.095],OSSO,.13);
  placa(k,[.17,1.31,.175],[.382,.25,.135],ROXO,.10);
  mascara(k,.145,1.35,.278,.158);
  selo(k,.112,.991,.273,.112);
  for(const s of SIM){
    m.galho(LAT,[[s*.307,.605,.14,.034],[s*.353,.997,.146,.029],[s*.307,1.54,.148,.016]],7);
    const perna=junta(corpo,"perna:"+s,[s*.196,.646,0]),p=bancadaMob(perna);
    p.galho(SOMBRA,[[s*.196,.646,0,.133],[s*.217,.48,.058,.112],[s*.23,.31,.13,.096]],9);
    const joelho=junta(perna,"joelho:"+s,[s*.23,.31,.13]);
    bancadaMob(joelho).galho(SOMBRA,[[s*.23,.31,.13,.10],[s*.247,.186,.161,.088],[s*.262,.11,.179,.087]],8);
    bancadaMob(junta(joelho,"pe:"+s,[s*.262,.141,.179])).rocha(PEDRA,[s*.268,.129,.239],[.153,.143,.186],.28*s);
    const ombro=junta(corpo,"ombro:"+s,[s*.32,1.25,0]),o=bancadaMob(ombro);
    o.rocha(ROXO,[s*.48,1.24,-.035],[.248,.257,.231],.26*s);
    o.galho(PEDRA,[[s*.43,1.24,0,.157],[s*.535,1.146,.094,.153],[s*.633,1.04,.205,.149]],9);
    const cotovelo=junta(ombro,"cotovelo:"+s,[s*.633,1.04,.205]);
    bancadaMob(cotovelo).galho(PEDRA,[[s*.633,1.04,.205,.153],[s*.646,.89,.313,.146],[s*.638,.738,.426,.137]],9);
    const encaixe=junta(cotovelo,"mao:"+s,[s*.638,.738,.426]),mao=bancadaMob(encaixe);
    for(let i=0;i<3;i++){const x=s*.636+(i-1)*.066;
      mao.galho(OSSO,[[x,.739,.433,.046],[x,.583,.465,.036],[x+s*.013,.534,.531,.004]],6);
    }
    const apoio=new T.Group();apoio.name="sarcofago:garra:"+s;
    apoio.position.set(s*.636,.534,.531);encaixe.add(apoio);
  }
  k.galho(VIOLETA,[[-.25,1.488,.151,.014],[-.14,1.39,.168,.019],[-.164,1.20,.18,.014],[-.093,1.14,.211,.009]],5,true)
    .name="sarcofago:fissura";
}

export function urna(raiz:T.Group){
  const corpo=new T.Group(),g=new T.Group();corpo.name="urna:corpo";
  corpo.position.set(0,.42,0);g.position.y=-.42;corpo.add(g);raiz.add(corpo);
  const casco=new T.Group();casco.name="urna:casco";g.add(casco);const m=bancadaMob(casco);
  const perfil=[[.17,0],[.24,.10],[.35,.37],[.34,.59],[.26,.74],[.19,.82],[.20,.9],[.25,.933],[.25,1],[.19,1],[.162,.9],[.152,.82],[.215,.73],[.276,.56],[.285,.38],[.18,.10],[.17,0]];
  m.malha(new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r,y)),24),ROXO,[0,.37,0]);
  const a=m.malha(new T.TorusGeometry(.249,.027,8,24),LAT,[0,1.303,0]);a.rotateX(Math.PI/2);
  m.malha(new T.TorusGeometry(.141,.0134,7,26),LAT,[0,1.004,.342]);
  m.gema(VIOLETA,[0,1.004,.356],[.048,.062,.020]);
  // A luz fica dentro da boca; de perfil só vaza pela borda.
  m.gema(VIOLETA,[0,1.167,0],[.111,.14,.111]).name="urna:luz";
  for(const s of SIM){
    m.galho(LAT,[[s*.219,1.111,0,.044],[s*.432,1.064,-.025,.043],[s*.439,.89,-.016,.039],[s*.34,.76,.023,.037]]);
    m.galho(OSSO,[[s*.181,1.248,.15,.016],[s*.212,1.172,.17,.012],[s*.169,1.098,.247,.011],[s*.237,.967,.247,.003]],5);
  }
  const t=bancadaMob(raiz);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),r=.72+(i%3)*.03;
    t.galho(i%2?PEDRA:SOMBRA,[[c*.13,.46,s*.13,.10],[c*.33,.31,s*.33,.087],[c*.56,.101,s*.56,.058],[c*r,.056,s*r,.034],[c*(r+.11)-s*.14,.16,s*(r+.11)+c*.14,.004]],10)
      .name="urna:braco:"+i;
    for(let j=0;j<4;j++)t.ovo(ROXO,[c*(.36+j*.085),.265-j*.045,s*(.36+j*.085)],[.04,.026,.043]).name="urna:placa:"+i+":"+j;
  }
}
export function corvo(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="corvo:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,1.02,-.03]),m=bancadaMob(corpo);
  m.ovo(SOMBRA,[0,1.02,-.03],[.196,.239,.214],.47);
  const cabeca=junta(corpo,"cabeca",[0,1.16,.147]),h=bancadaMob(cabeca);
  h.ovo(PEDRA,[0,1.20,.17],[.158,.158,.18],-.16);
  h.galho(LAT,[[0,1.224,.29,.069],[0,1.20,.42,.051],[0,1.14,.53,.003]],7);
  const mira=junta(corpo,"mira",[0,1.002,.183]),p=bancadaMob(mira);
  selo(p,0,1.002,.183,.128,VIOLETA);
  const aro=junta(mira,"aro",[0,1.002,.21]),v=bancadaMob(aro);
  v.malha(new T.TorusGeometry(.104,.009,6,20),LAT,[0,1.002,.21]);
  v.gema(VIOLETA,[0,1.002,.229],[.038,.051,.015]).name="corvo:lente";
  for(const s of SIM){
    v.gema("#e5b4ff",[s*.104,1.002,.21],[.015,.018,.01]);
    h.olho(s*.083,1.22,.31,.039,VIOLETA);
    const asa=junta(corpo,"asa:"+s,[s*.139,1.078,-.05]),w=bancadaMob(asa);
    w.galho(ROXO,[[s*.139,1.078,-.05,.086],[s*.30,1.222,-.09,.083],[s*.463,1.34,-.14,.08]],8);
    const punho=junta(asa,"punho:"+s,[s*.463,1.34,-.14]);
    bancadaMob(punho).galho(ROXO,[[s*.463,1.34,-.14,.081],[s*.742,1.449,-.16,.047],[s*.96,1.542,-.20,.006]],8);
    for(let i=0;i<6;i++){
      const x=s*(.23+i*.119),y=1.19+i*.046,base:[number,number,number]=[x,y,-.159];
      bancadaMob(junta(i<2?asa:punho,"pena:"+s+":"+i,base))
        .folha(i%2?PEDRA:SOMBRA,base,[x+s*.159,y-.07,-.339],[x+s*.25,y-.19,-.46-i*.037],.083,LAT);
    }
    bancadaMob(junta(corpo,"cauda:"+s,[s*.045,.874,-.18]))
      .folha(ROXO,[s*.045,.874,-.18],[s*.112,.783,-.371],[s*.203,.78,-.568],.085,LAT);
    bancadaMob(junta(corpo,"garra:"+s,[s*.085,.871,.014]))
      .galho(CARVAO,[[s*.085,.871,.014,.023],[s*.12,.749,.157,.023],[s*.13,.763,.224,.004]]);
  }
}
export function juiz(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="juiz:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.71,0]),m=bancadaMob(corpo);
  m.galho(SOMBRA,[[0,.48,-.02,.151],[0,.713,0,.179],[0,1.17,.055,.232],[0,1.52,.075,.15]],10);
  const capuz=junta(corpo,"capuz",[0,1.46,.08]),c=bancadaMob(capuz);
  placa(c,[0,1.535,.067],[.175,.34,.168],PEDRA,.07);
  mascara(c,.009,1.593,.198,.179);
  c.rocha(PEDRA,[-.118,1.594,.248],[.085,.197,.077],-.15);
  lua(c,.065,1.856,.079,.176);
  for(const s of SIM){
    const ombro=junta(corpo,"ombro:"+s,[s*.213,1.27,.018]),o=bancadaMob(ombro);
    placa(o,[s*.224,1.295,.032],[.19,.19,.146],s<0?ROXO:PEDRA,s*.22);
    o.galho(SOMBRA,[[s*.223,1.251,.008,.084],[s*.287,1.109,.035,.077],[s*.35,.975,.075,.075]],8);
    const cotovelo=junta(ombro,"cotovelo:"+s,[s*.35,.975,.075]);
    bancadaMob(cotovelo).galho(SOMBRA,[[s*.35,.975,.075,.077],[s*.376,.91,.172,.069],[s*.39,.858,.274,.056]],8);
    const pulso=junta(cotovelo,"pulso:"+s,[s*.39,.858,.274]);
    bancadaMob(pulso).ovo(LAT,[s*.378,.873,.248],[.065,.061,.052]);
    if(s>0){
      const cetro=bancadaMob(pulso);
      cetro.galho(LAT,[[.39,.872,.255,.025],[.576,1.103,.306,.03],[.735,1.322,.368,.023]]);
      const crescente=lua(cetro,.871,1.481,.368,.273);crescente.rotateZ(-.59);
      crescente.name="juiz:lamina";crescente.material=crescente.material.clone();
      crescente.material.emissive.set("#d295e2");crescente.material.emissiveIntensity=.11;
    }
    const perna=junta(corpo,"perna:"+s,[s*.103,.681,-.007]);
    bancadaMob(perna).galho(SOMBRA,[[s*.103,.681,-.007,.093],[s*.119,.444,.031,.079],[s*.132,.335,.052,.073]],9);
    const joelho=junta(perna,"joelho:"+s,[s*.132,.335,.052]);
    bancadaMob(joelho).galho(PEDRA,[[s*.132,.335,.052,.072],[s*.144,.215,.087,.062],[s*.149,.117,.087,.058]],9);
    bancadaMob(junta(joelho,"bota:"+s,[s*.149,.128,.093])).ovo(ROXO,[s*.149,.102,.121],[.067,.085,.16]);
    for(let i=0;i<3;i++){
      const x=s*(.073+i*.067),base:[number,number,number]=[x,1.287,-.087];
      bancadaMob(junta(corpo,"manto:"+s+":"+i,base))
        .folha(i===1?ROXO:SOMBRA,base,[s*(.22+i*.094),.786,-.28],[s*(.22+i*.089),.147+.13*i,-.237],.124,LAT);
    }
  }
}
export function astronomo(raiz:T.Group){
  const corpo=new T.Group();corpo.name="astronomo:corpo";corpo.position.y=1.08;raiz.add(corpo);
  const m=bancadaMob(corpo);
  m.ovo(CARVAO,[0,0,0],[.259,.259,.259]);
  const raios=[.406,.476,.513];
  raios.forEach((r,i)=>{
    const a=m.malha(new T.TorusGeometry(r,.019+i*.003,7,36),i===1?ROXO:LAT,[0,0,0]);
    a.rotation.set(.30+i*.673,-.269+i*.421,.21);
    a.name="astronomo:anel:"+i;
  });
  const pontos=[[-.356,.216,.192],[.423,.098,.218],[.032,-.414,-.36]] as const;
  pontos.forEach(([x,y,z],i)=>{
    const lua=m.gema(i===1?"#ffd295":VIOLETA,[x,y,z],[.088,.093,.085]);
    lua.name="astronomo:lua:"+i;lua.material=lua.material.clone();
  });
  const o=m.malha(new T.TorusGeometry(.233,.022,8,30),VIOLETA,[0,0,.133],true);
  o.rotateY(.18);o.name="astronomo:halo";o.material=o.material.clone();
  for(const l of SIM){
    const a=new T.Group();a.name="astronomo:suporte:"+l;a.position.set(l*.12,-.13,-.045);corpo.add(a);
    bancadaMob(a).galho(ROXO,[[0,0,0,.06],[l*.11,-.173,-.145,.048],[l*.18,-.347,-.215,.007]],7);
  }
}
