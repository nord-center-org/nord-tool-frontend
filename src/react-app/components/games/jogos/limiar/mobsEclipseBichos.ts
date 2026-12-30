import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ROXO,PEDRA,SOMBRA,VIOLETA,LAT,OSSO,CARVAO,SIM,placa,selo,lua,mascara } from "./mobsEclipseForma.ts";
export function pavio(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="pavio:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.22,0]),m=bancadaMob(corpo);
  m.malha(new T.CylinderGeometry(.226,.276,.15,9),LAT,[0,.19,0]);
  m.malha(new T.TorusGeometry(.228,.017,6,20),LAT,[0,.254,0]).rotation.x=-Math.PI/2;
  const cera=junta(corpo,"cera",[0,.252,0]),c=bancadaMob(cera);
  c.galho("#b3a094",[[0,.252,0,.21],[0,.48,0,.206],[-.027,.68,.042,.178]],13);
  mascara(bancadaMob(junta(cera,"mascara",[0,.49,.169])),0,.49,.169,.163);
  for(const l of SIM){
    const perna=junta(corpo,"perna:"+l,[l*.12,.229,-.02]),p=bancadaMob(perna);
    p.galho(LAT,[[l*.12,.229,-.02,.055],[l*.24,.106,-.05,.039]],8);
    p.ovo(LAT,[l*.24,.106,-.05],[.047,.047,.044]);
    const pe=bancadaMob(junta(perna,"pe:"+l,[l*.24,.106,-.05]));
    pe.galho(LAT,[[l*.24,.106,-.05,.036],[l*.27,.056,.065,.036],[l*.29,.055,.14,.014]],8);
    c.galho(OSSO,[[l*.11,.652,.126,.038],[l*.132,.51,.14,.029],[l*.14,.423,.13,.006]]);
  }
  c.galho(CARVAO,[[-.03,.66,.047,.016],[-.035,.726,.044,.009]],6);
  const fogo=bancadaMob(junta(cera,"fogo",[-.03,.68,.049]));
  fogo.galho(VIOLETA,[[-.03,.68,.049,.01],[-.08,.80,.021,.094],[.023,.949,.03,.063],[.068,1.065,.07,.003]],8,true).name="pavio:chama";
  fogo.gema("#f6c4ff",[-.029,.789,.071],[.044,.088,.045]).name="pavio:cerne";
}
export function escorpiao(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="escorpiao:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.275,-.12]),m=bancadaMob(corpo);
  m.ovo(SOMBRA,[0,.28,-.1],[.27,.15,.42]);
  for(let i=0;i<5;i++)placa(m,[0,.371-i*.025,.28-i*.153],[.22-i*.019,.11,.122],i%2?ROXO:PEDRA);
  const cauda=junta(corpo,"cauda",[0,.30,-.46]),c=bancadaMob(cauda);
  c.galho(PEDRA,[[0,.30,-.46,.12],[.029,.51,-.59,.112],[.07,.77,-.56,.096]],10);
  c.ovo(SOMBRA,[.07,.77,-.56],[.097,.095,.099]);
  const arco=junta(cauda,"arco",[.07,.77,-.56]),a=bancadaMob(arco);
  a.galho(PEDRA,[[.07,.77,-.56,.096],[.097,.87,-.39,.076],[.094,.85,-.22,.045]],10);
  const agulha=junta(arco,"ponteiro",[.094,.85,-.22]);
  const ponta=bancadaMob(agulha);
  const pontaContato=new T.Group();pontaContato.name="escorpiao:contato";pontaContato.position.set(.051,.661,-.07);agulha.add(pontaContato);
  ponta.galho(LAT,[[.096,.86,-.241,.049],[.068,.771,-.105,.04],[.051,.661,-.07,.003]],7).name="escorpiao:ferrão";
  selo(ponta,.095,.863,-.225,.057);
  for(const l of SIM){
    for(let i=0;i<4;i++){
      const z=.15-i*.153,id=l+":"+i;
      const varrer=[.073,.009,-.069,-.125][i],ox=l*(.48+.034*Math.sin(i*.99));
      const perna=junta(corpo,"perna:"+id,[l*.16,.28,z]),b=bancadaMob(perna);
      b.galho(CARVAO,[[l*.16,.28,z,.047],[l*.35,.32,z+varrer,.038]],8);
      b.ovo(PEDRA,[l*.35,.32,z+varrer],[.041,.042,.041]);
      const joelho=junta(perna,"joelho:"+id,[l*.35,.32,z+varrer]);
      bancadaMob(joelho).galho(CARVAO,[[l*.35,.32,z+varrer,.038],[ox,.08,z+varrer+.082,.024]],8);
      bancadaMob(junta(joelho,"pe:"+id,[ox,.08,z+varrer+.082]))
        .galho(LAT,[[ox,.08,z+varrer+.082,.023],[ox+l*.064,.041,z+varrer+.14,.019],[ox+l*.082,.025,z+varrer+.168,.003]],7);
    }
    const braco=junta(corpo,"braco:"+l,[l*.16,.34,.25]),b=bancadaMob(braco);
    b.galho(PEDRA,[[l*.16,.34,.25,.075],[l*.31,.28,.38,.061],[l*.37,.35,.57,.076]],7);
    const mao=junta(braco,"mao:"+l,[l*.37,.35,.57]);
    bancadaMob(mao).ovo(PEDRA,[l*.37,.35,.568],[.078,.063,.08]);
    bancadaMob(junta(mao,"garra:"+l,[l*.39,.35,.591]))
      .folha(ROXO,[l*.36,.34,.55],[l*.54,.39,.69],[l*.40,.33,.82],.094,LAT);
    bancadaMob(junta(mao,"dente:"+l,[l*.34,.35,.587]))
      .folha(PEDRA,[l*.36,.34,.55],[l*.25,.333,.67],[l*.34,.35,.79],.065,LAT);
    m.olho(l*.084,.368,.42,.036,VIOLETA);
  }
}
export function chacal(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="chacal:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.61,-.14]),m=bancadaMob(corpo);
  m.ovo(SOMBRA,[0,.61,-.14],[.194,.192,.441],-.088);
  const pescoco=junta(corpo,"pescoco",[0,.58,.17]);
  bancadaMob(pescoco).galho(PEDRA,[[0,.58,.17,.175],[0,.76,.26,.144],[0,.94,.36,.113]],10);
  const cabeca=junta(pescoco,"cabeca",[0,.925,.36]),c=bancadaMob(cabeca);
  c.ovo(ROXO,[0,.925,.43],[.132,.128,.242],.2);
  c.ovo(CARVAO,[0,.878,.606],[.099,.072,.139],.18);
  bancadaMob(junta(cabeca,"maxilar",[0,.863,.475]))
    .galho(CARVAO,[[0,.863,.476,.076],[0,.827,.593,.058],[0,.855,.704,.03]],9);
  bancadaMob(junta(corpo,"cauda",[0,.65,-.49]))
    .galho(PEDRA,[[0,.65,-.49,.084],[-.11,.56,-.72,.067],[-.25,.52,-.84,.041],[-.35,.62,-.91,.004]]);
  for(const s of SIM){
    bancadaMob(junta(cabeca,"orelha:"+s,[s*.073,.96,.33]))
      .folha(SOMBRA,[s*.073,.96,.33],[s*.112,1.21,.29],[s*.121,1.34,.277],.096,LAT);
    const olho=bancadaMob(junta(cabeca,"olho:"+s,[s*.081,.94,.594]));
    olho.olho(s*.081,.94,.594,.033,VIOLETA);
    const crescente=bancadaMob(junta(cabeca,"lua:"+s,[s*.156,.84,.416]));
    const luaMetal=lua(crescente,s*.156,.84,.416,.079);
    luaMetal.rotation.y=s*.83;luaMetal.material=luaMetal.material.clone();
    luaMetal.material.emissive.set("#a673e8");luaMetal.material.emissiveIntensity=.14;
    luaMetal.name="chacal:metal:"+s;
    for(const frente of [false,true]){
      const z=frente?.236:-.37,id=s+":"+(frente?"f":"t");
      const perna=junta(corpo,"perna:"+id,[s*.134,.575,z]),p=bancadaMob(perna);
      p.galho(PEDRA,[[s*.134,.58,z,.075],[s*.159,.465,z-.012,.07],[s*.19,.35,z-.045,.053]],9);
      const joelho=junta(perna,"joelho:"+id,[s*.19,.35,z-.045]),j=bancadaMob(joelho);
      j.galho(PEDRA,[[s*.19,.35,z-.045,.055],[s*.183,.226,z+.025,.047],[s*.18,.08,z+.10,.035]],9);
      j.ovo(LAT,[s*.183,.226,z+.025],[.048,.035,.049]);
      bancadaMob(junta(joelho,"pe:"+id,[s*.18,.08,z+.10]))
        .galho(PEDRA,[[s*.18,.08,z+.10,.036],[s*.184,.057,z+.17,.031],[s*.19,.058,z+.22,.016]],9);
    }
  }
}

export function bufalo(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="bufalo:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const tronco=junta(raiz,"tronco",[0,.706,-.17]),m=bancadaMob(tronco);
  m.ovo(SOMBRA,[0,.706,-.17],[.437,.33,.66],-.19);
  const peitoral=junta(tronco,"peitoral",[0,.77,.238]),p=bancadaMob(peitoral);
  p.rocha(PEDRA,[0,.824,.31],[.42,.35,.37],.07);
  const cabeca=junta(peitoral,"cabeca",[0,.779,.487]),c=bancadaMob(cabeca);
  c.rocha(ROXO,[0,.71,.615],[.331,.252,.24],.3);
  c.ovo(CARVAO,[0,.615,.785],[.258,.117,.129]).name="bufalo:focinho";
  const crescente=lua(c,.057,.789,.814,.109);
  crescente.name="bufalo:crescente";crescente.material=crescente.material.clone();
  crescente.material.emissive.set("#d38b43");crescente.material.emissiveIntensity=.14;
  for(const s of SIM){
    c.olho(s*.155,.752,.805,.034,"#fddba3");
    c.galho(LAT,[[s*.209,.768,.58,.126],[s*.419,.783,.64,.112],[s*.59,.931,.59,.093],[s*.66,1.12,.487,.054],[s*.63,1.26,.41,.003]],10);
    for(const frente of [false,true]){
      const z=frente?.33:-.55,id=s+":"+(frente?"f":"t");
      const perna=junta(tronco,"perna:"+id,[s*.28,.644,z]);
      bancadaMob(perna).galho(SOMBRA,[[s*.28,.644,z,.13],[s*.326,.468,z-.021,.113],[s*.347,.321,z-.028,.099]],9);
      const joelho=junta(perna,"joelho:"+id,[s*.347,.321,z-.028]);
      bancadaMob(joelho).galho(SOMBRA,[[s*.347,.321,z-.028,.102],[s*.337,.197,z+.016,.096],[s*.31,.088,z+.084,.085]],9);
      placa(bancadaMob(junta(joelho,"casco:"+id,[s*.31,.101,z+.097])),
        [s*.31,.101,z+.117],[.116,.134,.133],PEDRA,s*.077);
    }
    for(let i=0;i<4;i++){
      const pos:[number,number,number]=[s*(.32-i*.032),.903-i*.048,.271-i*.202];
      placa(bancadaMob(junta(tronco,"placa:"+s+":"+i,pos)),pos,[.113,.218,.16],i%2?PEDRA:ROXO,s*.67);
    }
  }
}
