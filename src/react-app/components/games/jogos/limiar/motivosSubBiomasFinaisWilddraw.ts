import * as T from "three";
import type { SubBiomaVisualWilddraw, LocalSubBiomaWilddraw } from "./subBiomasVisuaisWilddraw";
import { type Partes, lote, esfera, cil, pedra, haste, roseta, cristal, pedraV, pedraCu, pedraR, pedraO, pedraCr, paletasNovas, tor, arcoPedra, sinoDetalhado, tabua, engrenagem, lasca, livroModelo, raizCurva, cogumelo, folhaCurva, gorgonia, conchaLeque, espelhoOval, florCeleste, ramoPomar, ossoLongo, vertebra, fissuraBrasa } from "./primitivasSubBiomasWilddraw";

export function motivoFinal(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,pomar=s.familia==="pomar-celeste",ossos=s.familia==="vale-ossadas",metal=pomar?"#ba9b63":ossos?"#9a8a75":"#b47d53",madeira=pomar?"#6c7956":ossos?"#74665b":"#584845";
  const rnd=(n:number)=>a(n+(loc.secundario?102420:102320));
  for(let i=0;i<10;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.23+rnd(i)*.25),.04,Math.sin(t)*(.15+rnd(i+19)*.22),.20+rnd(i+29)*.16,.09,.21,pal[i%4],t);}
  if(modo==="espargidor-celeste"){
    // Tiered garden irrigation basin with curved bronze spouts and flowering trellises.
    for(let i=0;i<3;i++)pedra(p,0,.09+i*.10,0,.42-i*.06,.12,.37-i*.05,pal[i]);
    lote(p,new T.LatheGeometry([new T.Vector2(.12,0),new T.Vector2(.24,.045),new T.Vector2(.33,.14),new T.Vector2(.36,.19),new T.Vector2(.34,.23),new T.Vector2(.11,.23)],24),0,.38,0,pal[3]);
    tor(p,0,.61,0,.34,.028,metal,Math.PI/2);
    lote(p,cil(.28,.28,20),0,.59,0,"#7cb4b0",1,.035,1,0,0,0,true);
    for(const l of [-1,1]){
      ramoPomar(p,[new T.Vector3(l*.42,.04,-.19),new T.Vector3(l*.36,.36,-.19),new T.Vector3(l*.20,.71,-.18)],.063,l+4);
      raizCurva(p,[new T.Vector3(l*.20,.72,-.18),new T.Vector3(l*.12,.68,-.06),new T.Vector3(l*.10,.55,.01)],.024,metal);
      lote(p,esfera(),l*.10,.57,.02,"#a4d4cb",.027,.048,.027,0,0,0,true);
    }
    for(let i=0;i<5;i++){const t=i*2.399;florCeleste(p,.44*Math.cos(t),.065,.30*Math.sin(t),.09,t);}
  }else if(modo==="prensa-do-pomar"){
    // Orchard apple press with barrel hoops, lever and collection tray.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.39,.03,-.19),new T.Vector3(l*.39,.88,-.19),.13,madeira);
      haste(p,new T.Vector3(l*.39,.03,.23),new T.Vector3(l*.39,.84,-.19),.074,madeira);
    }
    haste(p,new T.Vector3(-.45,.84,-.19),new T.Vector3(.45,.84,-.19),.16,madeira);
    lote(p,new T.CylinderGeometry(.28,.26,.47,12,1,true),0,.40,.02,"#987451");
    for(let i=0;i<12;i++){const t=i*Math.PI/6;tabua(p,Math.cos(t)*.26,.42,Math.sin(t)*.26+.02,.11,.46,i%2?"#a78455":"#896a46",Math.PI/2,t);}
    for(const y of [.25,.55])tor(p,0,y,.02,.28,.024,metal,Math.PI/2);
    for(let i=0;i<6;i++){const t=i*2.399;lote(p,esfera(),Math.cos(t)*.20,.61,.02+Math.sin(t)*.19,i%2?"#d1ac64":"#b47856",.064,.064,.064);}
    haste(p,new T.Vector3(0,.86,-.19),new T.Vector3(0,.61,.02),.08,metal);
    haste(p,new T.Vector3(-.36,.89,-.19),new T.Vector3(.34,.89,-.19),.072,madeira);
    tor(p,0,.11,.35,.16,.033,pal[0],Math.PI/2);
    lote(p,cil(.14,.14,12),0,.10,.35,"#ceac69",1,.025,1);
    for(const l of [-1,1])florCeleste(p,l*.46,.07,.30,.08,l);
  }else if(modo==="campanario-das-flores"){
    // A flowering bell lattice, rounded branches wind naturally from solid roots.
    for(const l of [-1,1]){
      ramoPomar(p,[new T.Vector3(l*.45,.04,.05),new T.Vector3(l*.33,.43,-.16),new T.Vector3(l*.18,.83,-.15),new T.Vector3(0,1.04,-.12)],.081,l+8);
    }
    tor(p,0,1.03,-.12,.063,.022,metal);
    sinoDetalhado(p,0,.62,-.12,1.1,"#c6ab72");
    for(let i=0;i<6;i++){const t=i*2.399;florCeleste(p,.44*Math.cos(t),.064,.32*Math.sin(t),.10,t);}
  }else if(modo==="pomar-das-ossadas"){
    // Living orchard entwines the rib of an ancient guardian; no enemy representation, only fossil.
    for(const l of [-1,1]){
      raizCurva(p,[new T.Vector3(l*.42,.035,.08),new T.Vector3(l*.37,.40,-.08),new T.Vector3(l*.20,.81,-.16),new T.Vector3(0,.95,-.16)],.095,pedraO[3]);
      ramoPomar(p,[new T.Vector3(l*.39,.035,.18),new T.Vector3(l*.23,.38,.14),new T.Vector3(l*.30,.66,-.10),new T.Vector3(l*.14,.90,-.14)],.061,l+4);
      for(let i=0;i<3;i++)florCeleste(p,l*.40,.055,.16+i*.075,.085,i+l);
    }
    lote(p,esfera(),0,.24,.22,"#e3b581",.12,.12,.11);
  }else if(modo==="torre-de-vertebras"){
    // Fossil cairn, each vertebra with actual apertures and lateral processes.
    for(let i=0;i<6;i++)vertebra(p,0,.10+i*.15,0,.27-i*.022,i*.29,pal[i%4]);
    for(const l of [-1,1])ossoLongo(p,new T.Vector3(l*.39,.045,-.13),new T.Vector3(l*.24,.28,.10),.074,pal[3]);
    tor(p,0,.96,0,.11,.018,metal,Math.PI/2);
  }else if(modo==="costela-do-colosso"){
    // Three sweeping ribs of enormous fossil animal protruding from soil, not a structure pasted above it.
    for(let i=0;i<3;i++){
      const z=-.25+i*.24,r=.17+i*.015;
      for(const l of [-1,1]){
        raizCurva(p,[new T.Vector3(l*.44,.035,z),new T.Vector3(l*.40,.35,z+.02),new T.Vector3(l*.24,.68+i*.08,z+.01),new T.Vector3(l*.06,.85+i*.08,z)],r*.44,pal[3-i%2]);
      }
      vertebra(p,0,.85+i*.08,z,.10,i*.22,pal[3]);
    }
    for(let i=0;i<4;i++){const t=i*2.39;ossoLongo(p,new T.Vector3(Math.cos(t)*.32,.04,Math.sin(t)*.20),new T.Vector3(Math.cos(t)*.49,.06,Math.sin(t)*.31),.052,pal[0]);}
  }else if(modo==="altar-das-escapulas"){
    // Broad scapula relief with skull eye sockets and fossil teeth resting on worn reading stones.
    for(let i=0;i<3;i++)pedra(p,0,.10+i*.09,0,.65-i*.08,.10,.46-i*.06,pal[i]);
    for(const l of [-1,1]){
      const sh=new T.Shape();sh.moveTo(-.05,0);sh.lineTo(-.18,.28);sh.quadraticCurveTo(-.30,.61,0,.75);sh.quadraticCurveTo(.30,.61,.18,.28);sh.closePath();
      lote(p,new T.ExtrudeGeometry(sh,{depth:.12,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:.035,bevelSize:.025}),l*.25,.24,-.14,pal[3],.88,.91,.9,0,l*.22,l*.25);
    }
    lote(p,esfera(),0,.51,.02,pal[3],.16,.17,.12);
    for(const l of [-1,1])lote(p,esfera(),l*.071,.53,.116,pal[2],.048,.056,.018);
    for(let i=0;i<4;i++)lote(p,new T.ConeGeometry(.026,.11,6),-.08+i*.052,.39,.095,pal[3],1,1,1,0,0,Math.PI);
    for(const l of [-1,1])ossoLongo(p,new T.Vector3(l*.44,.04,.22),new T.Vector3(l*.30,.06,.33),.056,pal[0]);
  }else if(modo==="ossario-rubro"){
    // Charred fossil vertebrae around a mineral ember, visible cracks and obsidian root.
    for(let i=0;i<4;i++)vertebra(p,0,.10+i*.17,0,.23-i*.018,i*.37,i%2?pedraO[0]:pedraCr[2]);
    lote(p,new T.OctahedronGeometry(.16),0,.83,0,"#e9a054",.8,1.15,.8,0,rnd(8),0,true);
    for(const l of [-1,1]){
      lasca(p,l*.34,.035,-.08,.16,.52,pedraCr[2],l*.35);
      ossoLongo(p,new T.Vector3(l*.47,.04,.23),new T.Vector3(l*.34,.15,.02),.065,pedraO[3]);
      fissuraBrasa(p,l*.25,.061,.22,l*.6,.28);
    }
  }else if(modo==="braseiro-da-cratera"){
    // Wide blackstone cauldron with solid molten embers, copper edges and a rooted tripod.
    for(let i=0;i<3;i++){const t=i*2*Math.PI/3;haste(p,new T.Vector3(Math.cos(t)*.42,.035,Math.sin(t)*.33),new T.Vector3(Math.cos(t)*.21,.54,Math.sin(t)*.18),.14,pal[2]);}
    lote(p,new T.LatheGeometry([new T.Vector2(.10,0),new T.Vector2(.21,.03),new T.Vector2(.31,.18),new T.Vector2(.35,.24),new T.Vector2(.34,.30)],24),0,.42,0,pal[2]);
    tor(p,0,.72,0,.34,.045,metal,Math.PI/2);
    lote(p,cil(.29,.29,20),0,.68,0,"#e89144",1,.025,1,0,0,0,true);
    for(let i=0;i<5;i++){const t=i*2.399;lote(p,new T.OctahedronGeometry(.09),Math.cos(t)*.18,.75,Math.sin(t)*.18,"#edaf62",.72,1.1,.72,0,t,0,true);}
    for(let i=0;i<4;i++)fissuraBrasa(p,0,.055,0,i*Math.PI/2,.48);
  }else if(modo==="olho-da-fumarola"){
    // Asymmetric vent ring of cracked basalt, sulfur needle clusters and hot central throat.
    for(let i=0;i<8;i++){const t=i*Math.PI/4,r=.24+rnd(i)*.12;lasca(p,Math.cos(t)*r,.04,Math.sin(t)*r,.25,.31+rnd(i+4)*.42,pal[i%4],t);}
    tor(p,0,.23,0,.24,.038,"#c48453",Math.PI/2);
    lote(p,cil(.19,.19,18),0,.21,0,"#df6e3b",1,.035,1,0,0,0,true);
    for(let i=0;i<4;i++){const t=i*2.399;cristal(p,Math.cos(t)*.44,.035,Math.sin(t)*.32,.068,.17+rnd(i)*.27,t,"#dca34e");}
    for(let i=0;i<5;i++){const t=i*1.26;fissuraBrasa(p,.2*Math.cos(t),.058,.17*Math.sin(t),t,.26);}
  }else{
    // Volcanic basalt portal cut from upright obsidian facets with ember seams.
    for(const l of [-1,1]){
      lasca(p,l*.39,.04,-.12,.30,.96, pal[2],l*.15);
      lasca(p,l*.46,.035,.12,.19,.57,pal[0],l*.35);
      cristal(p,l*.46,.035,.24,.074,.39+rnd(l+4)*.14,l,"#d49349");
    }
    for(let i=0;i<7;i++){const t=i*Math.PI/6;pedra(p,Math.cos(t)*.35,.75+Math.sin(t)*.25,-.12,.22,.15,.20,pal[i%4],t);}
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.33,.20,-.018),new T.Vector3(l*.30,.51,-.018),.024,"#ed9250",.4);
      haste(p,new T.Vector3(l*.30,.51,-.018),new T.Vector3(l*.40,.72,-.018),.022,"#d97b44",.4);
      fissuraBrasa(p,l*.18,.06,.16,l*.9,.31);
    }
  }
}
export function motivoTormentaRecifeEspelho(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,trovao=s.familia==="bastilha-trovao",recife=s.familia==="recife-madreperola",metal=trovao?"#9f9eab":recife?"#bba192":"#bda16b",madeira=trovao?"#53657a":recife?"#769b90":"#705765";
  const rnd=(n:number)=>a(n+(loc.secundario?101420:101320));
  for(let i=0;i<9;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.22+rnd(i)*.25),.04,Math.sin(t)*(.17+rnd(i+14)*.22),.20+rnd(i+27)*.16,.085,.21,pal[i%4],t);}
  if(modo==="catavento-da-tormenta"){
    // Three-blade wind vane with iron cage, tiered basalt base and white storm-blue insulators.
    for(let i=0;i<4;i++)pedra(p,0,.10+i*.135,0,.48-i*.055,.14,.43-i*.057,pal[i],i*.17);
    haste(p,new T.Vector3(0,.63,0),new T.Vector3(0,1.12,0),.09,metal);
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3+.2,sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.32,.025);sh.quadraticCurveTo(.43,.16,.30,.27);sh.lineTo(.13,.16);sh.closePath();
      lote(p,new T.ExtrudeGeometry(sh,{depth:.045,steps:1,bevelEnabled:false}),0,1.00,.045,"#7f91a7",1,1,1,0,.1,t);
    }
    tor(p,0,1.00,.07,.10,.024,metal);lote(p,esfera(),0,1.00,.084,"#d0dfed",.06,.06,.04);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.39,.035,.20),new T.Vector3(l*.26,.46,.04),.074,madeira);
      for(let i=0;i<3;i++)tor(p,l*(.39-i*.042),.10+i*.10,.18-i*.045,.061,.016,pal[3],Math.PI/2);
    }
  }else if(modo==="pluviometro-da-muralha"){
    // Tapered rain collector on a braced iron stand; clear water window and calibrated markings.
    for(const l of [-1,1])for(const z of [-.23,.23])haste(p,new T.Vector3(l*.35,.035,z),new T.Vector3(l*.24,.82,z*.6),.091,madeira);
    lote(p,new T.LatheGeometry([new T.Vector2(.11,0),new T.Vector2(.18,0),new T.Vector2(.20,.29),new T.Vector2(.18,.45),new T.Vector2(.30,.61),new T.Vector2(.32,.67)],24),0,.30,0,pal[1]);
    tor(p,0,.97,0,.318,.028,metal,Math.PI/2);
    lote(p,cil(.27,.27,20),0,.935,0,"#9db7d3",1,.03,1,0,0,0,true);
    for(let i=0;i<6;i++)lote(p,new T.BoxGeometry(.058,.014,.018),.125,.43+i*.065,.178,"#d0dae9");
    for(const l of [-1,1])haste(p,new T.Vector3(l*.35,.035,.23),new T.Vector3(-l*.24,.74,.13),.038,metal);
  }else if(modo==="arco-dos-raios"){
    // Upright fortress arch supporting insulated coils and forked lightning rod.
    arcoPedra(p,0,-.14,.36,.95,pal);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.27,.26,.10),new T.Vector3(l*.27,.84,.10),.082,metal);
      for(let i=0;i<5;i++)tor(p,l*.27,.35+i*.095,.1,.088,.024,pal[3],Math.PI/2);
      haste(p,new T.Vector3(l*.27,.83,.10),new T.Vector3(l*.11,1.05,.10),.052,metal);
    }
    lote(p,esfera(),0,1.05,.10,"#d5e6fb",.10,.10,.10,0,0,0,true);
    for(const l of [-1,1])lote(p,new T.OctahedronGeometry(.092),l*.47,.15,.26,pal[3],.6,1,.6,0,l,0);
  }else if(modo==="farol-da-tormenta"){
    // Storm beacon anchored in calcified coral, borrowing reef motifs without replacing the fortress.
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){const t=j*Math.PI/3;pedra(p,Math.cos(t)*(.26-i*.019),.09+i*.14,Math.sin(t)*(.23-i*.016),.21,.15,.19,pal[(i+j)%4],t);}
    tor(p,0,.81,0,.21,.038,metal,Math.PI/2);
    for(let i=0;i<5;i++){const t=i*2*Math.PI/5;haste(p,new T.Vector3(Math.cos(t)*.16,.81,Math.sin(t)*.16),new T.Vector3(Math.cos(t)*.13,1.12,Math.sin(t)*.13),.044,metal);}
    lote(p,esfera(),0,.97,0,"#a2d6e4",.12,.17,.12,0,0,0,true);
    lote(p,new T.ConeGeometry(.22,.18,8),0,1.18,0,"#68828e");
    for(const l of [-1,1])gorgonia(p,l*.45,.035,.12,.27,pedraR[l<0?1:3],3+l);
  }else if(modo==="oraculo-de-nacar"){
    // Shell oracle with a nacre scallop fan, supported pearl and branched coral framing it.
    conchaLeque(p,0,.11,-.12,.97,.78,pal[3],.1);
    conchaLeque(p,0,.10,.05,.61,.35,"#d3b1b6",Math.PI);
    for(let i=0;i<4;i++){const t=i*Math.PI/2;pedra(p,Math.cos(t)*.23,.12,Math.sin(t)*.19,.24,.12,.20,pal[i],t);}
    lote(p,esfera(),0,.35,.07,"#f0d9cd",.15,.15,.13,0,0,0,true);
    for(const l of [-1,1])gorgonia(p,l*.45,.035,.16,.27,l<0?"#c68b92":"#dcaba7",l+5);
  }else if(modo==="arco-das-gorgonias"){
    // Natural coral arch with pale perforations, layered branches and shell bases.
    for(const l of [-1,1]){
      raizCurva(p,[new T.Vector3(l*.44,.04,-.04),new T.Vector3(l*.40,.35,-.07),new T.Vector3(l*.26,.67,-.10),new T.Vector3(0,.88,-.10)],.12,pal[l<0?0:3]);
      for(let i=0;i<3;i++){const y=.18+i*.21;gorgonia(p,l*(.41-i*.08),y,-.04,.18,pal[(i+1)%4],i+l);}
      conchaLeque(p,l*.40,.05,.24,.20,.22,pal[3],l*.28);
    }
    for(let i=0;i<5;i++){const t=i*.6;lote(p,esfera(),Math.cos(t)*.25,.62+Math.sin(t)*.2,.04,"#e7c7bd",.04,.05,.03);}
  }else if(modo==="anfora-da-mare"){
    // Perforated amphora in coral bed, neck decorated with waves and small attached molluscs.
    lote(p,new T.LatheGeometry([new T.Vector2(.12,0),new T.Vector2(.22,.035),new T.Vector2(.31,.20),new T.Vector2(.28,.44),new T.Vector2(.17,.58),new T.Vector2(.12,.70),new T.Vector2(.19,.77)],24),0,.08,0,pal[3]);
    tor(p,0,.87,0,.19,.027,pal[1],Math.PI/2);tor(p,0,.25,0,.28,.016,"#9e8798",Math.PI/2);tor(p,0,.53,0,.265,.018,"#83a1a3",Math.PI/2);
    for(const l of [-1,1])tor(p,l*.25,.59,0,.15,.034,pal[0]);
    for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),Math.cos(t)*.28,.40,Math.sin(t)*.28,"#c69ca7",.04,.04,.035);}
    for(const l of [-1,1]){gorgonia(p,l*.44,.035,.17,.30,pal[1],l+4);conchaLeque(p,l*.37,.05,-.17,.20,.23,pal[3],l);}
  }else if(modo==="espelho-de-nacar"){
    // Baroque nacre mirror encrusted by scallops and coral, combines sea and gallery.
    espelhoOval(p,0,.66,-.08,.28,"#cfb59c",.12);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.35,.035,.02),new T.Vector3(l*.25,.55,-.08),.10,pedraR[2]);
      conchaLeque(p,l*.34,.34,-.04,.32,.27,pedraR[3],l*.2);
      gorgonia(p,l*.43,.035,.22,.28,pedraR[1],l+4);
    }
    conchaLeque(p,0,.95,-.08,.24,.22,pedraR[0]);
    lote(p,esfera(),0,.19,.15,"#ecd6cf",.095,.095,.09,0,0,0,true);
  }else if(modo==="biombo-dos-azougues"){
    // Three articulated gilded panels, each with separate inner silvered field.
    for(const i of [-1,0,1]){
      const x=i*.32,z=Math.abs(i)*.10,rot=i*.37,h=.89-Math.abs(i)*.12;
      for(const l of [-1,1])haste(p,new T.Vector3(x+l*.14,.05,z),new T.Vector3(x+l*.14,h,z),.052,metal);
      lote(p,new T.BoxGeometry(.29,h-.12,.065),x,h*.5,z,madeira,1,1,1,0,rot);
      espelhoOval(p,x,h*.52,z+.055,.11,metal,rot);
      lote(p,new T.BoxGeometry(.30,.075,.09),x,.09,z,metal,1,1,1,0,rot);
      tor(p,x,h-.04,z+.05,.064,.018,metal,0,rot);
    }
  }else if(modo==="lustre-dos-prismas"){
    // A mobile chandelier hangs from a solid carved support, not from thin air.
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.44,.03,-.20),new T.Vector3(l*.35,.55,-.2),new T.Vector3(l*.21,.98,-.2),new T.Vector3(0,1.16,-.20)],.085,madeira);
    haste(p,new T.Vector3(0,1.16,-.20),new T.Vector3(0,.67,-.05),.032,metal);
    tor(p,0,.65,-.05,.28,.026,metal,Math.PI/2);
    for(let i=0;i<6;i++){const t=i*Math.PI/3,x=Math.cos(t)*.28,z=-.05+Math.sin(t)*.28;haste(p,new T.Vector3(0,.78,-.05),new T.Vector3(x,.65,z),.028,metal);haste(p,new T.Vector3(x,.65,z),new T.Vector3(x,.42,z),.018,metal);lote(p,new T.OctahedronGeometry(.075),x,.38,z,"#c2ccd8",.62,1.3,.62,0,t,0,true);}
    lote(p,new T.OctahedronGeometry(.12),0,.51,-.05,"#e4d9e9",.7,1.3,.7,0,.4,0,true);
  }else{
    // Dressing-table with carved legs, oval mirror, little stage bottles and red upholstered seat.
    for(const x of [-.35,.35])for(const z of [-.23,.22])haste(p,new T.Vector3(x,.035,z),new T.Vector3(x*.85,.48,z),.104,madeira,.35);
    pedra(p,0,.48,0,.84,.14,.51,pal[2]);
    pedra(p,0,.56,0,.89,.072,.54,metal);
    espelhoOval(p,0,.88,-.16,.25,metal);
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.28,.48,-.19),new T.Vector3(l*.22,.89,-.19),.062,madeira);lote(p,new T.LatheGeometry([new T.Vector2(.045,0),new T.Vector2(.075,.05),new T.Vector2(.045,.12),new T.Vector2(.02,.18)],12),l*.31,.60,.1,l<0?"#9e83ad":"#b6bfc4");}
    for(const l of [-1,1])haste(p,new T.Vector3(l*.14,.035,.38),new T.Vector3(l*.13,.22,.38),.07,madeira);
    lote(p,esfera(),0,.24,.38,"#a26375",.22,.082,.16);
  }
}
export function motivoVivo(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,bib=s.familia==="biblioteca-viva",sp=s.familia==="campo-esporos",madeira=bib?"#614936":sp?"#856578":"#51634b",metal=bib?"#bc9761":sp?"#a37b87":"#8f9971";
  const rnd=(n:number)=>a(n+(loc.secundario?100420:100320));
  for(let i=0;i<10;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.22+rnd(i)*.25),.04,Math.sin(t)*(.17+rnd(i+18)*.22),.20+rnd(i+32)*.13,.085,.19,pal[i%4],t);}
  if(modo==="mesa-cartografa"){
    // Inclined map table, vellum rolled edges, compass and codex stack.
    for(const x of [-.37,.37])for(const z of [-.22,.22])haste(p,new T.Vector3(x,.035,z),new T.Vector3(x*.9,.48,z*.9),.12,madeira);
    pedra(p,0,.51,0,.94,.14,.57,pal[2],0);
    lote(p,new T.BoxGeometry(.81,.017,.47),0,.593,0,"#d8c091");
    for(const l of [-1,1])haste(p,new T.Vector3(-.37,.63,l*.23),new T.Vector3(.37,.63,l*.23),.062,"#af905e");
    tor(p,-.16,.62,.02,.08,.012,"#9a734a",Math.PI/2);
    for(let i=0;i<4;i++)haste(p,new T.Vector3(-.04+i*.055,.618,-.12),new T.Vector3(.28-i*.02,.618,-.055+i*.065),.014,"#806d5e");
    livroModelo(p,.41,.17,-.24,.17,.27,.22,pal[1],.5);livroModelo(p,.46,.17,.0,.13,.26,.20,"#855356",.3);
    for(let i=0;i<4;i++)roseta(p,-.44+i*.08,.035,.27,.09,false,i,false);
  }else if(modo==="portal-dos-livros"){
    // Book-spine portal, masonry silhouette interrupted by asymmetric folios.
    for(const l of [-1,1])for(let i=0;i<4;i++)livroModelo(p,l*(.40-i*.022),.12+i*.17,-.1,.29,.18,.31,[pal[0],"#6d7054","#80514f","#a17f59"][i%4],l*.1);
    for(let i=0;i<7;i++){const t=i*Math.PI/6;livroModelo(p,Math.cos(t)*.31,.73+Math.sin(t)*.26,-.1,.22,.14,.30,pal[i%4],t*.12);}
    tor(p,0,.83,.075,.11,.026,metal);
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.50,.045,.14),new T.Vector3(l*.35,.28,.10),new T.Vector3(l*.46,.49,.04),new T.Vector3(l*.30,.76,.01)],.042,"#75855a");
    for(let i=0;i<3;i++)roseta(p,(i-1)*.33,.045,.32,.11,false,i,false);
  }else if(modo==="prensa-das-folhas"){
    // Hand screw press with open folio, elegant carved roots wrapping timber uprights.
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.39,.04,-.16),new T.Vector3(l*.39,.97,-.16),.16,madeira,.49);raizCurva(p,[new T.Vector3(l*.43,.05,.16),new T.Vector3(l*.31,.30,.09),new T.Vector3(l*.45,.62,-.02),new T.Vector3(l*.34,.89,-.12)],.055,"#799157");}
    pedra(p,0,.92,-.16,.98,.15,.29,pal[3]);
    haste(p,new T.Vector3(0,.93,-.16),new T.Vector3(0,.42,-.16),.095,metal);
    for(let i=0;i<5;i++)tor(p,0,.49+i*.073,-.16,.09,.021,metal,Math.PI/2);
    haste(p,new T.Vector3(-.27,1.06,-.16),new T.Vector3(.27,1.06,-.16),.075,madeira);
    pedra(p,0,.45,-.12,.51,.095,.47,pal[2]);pedra(p,0,.18,-.04,.92,.14,.52,pal[0]);
    lote(p,new T.BoxGeometry(.62,.07,.42),0,.28,.02,"#e1c69a",1,1,1,0,0,.04);
    haste(p,new T.Vector3(0,.33,-.17),new T.Vector3(0,.33,.20),.022,"#92704d");
    for(let i=0;i<5;i++)haste(p,new T.Vector3(-.26,.33,-.13+i*.067),new T.Vector3(-.05,.33,-.11+i*.067),.017,"#a08463");
  }else if(modo==="livro-micelial"){
    // Open giant codex with living pink-purple mushrooms emerging from its spine.
    lote(p,new T.BoxGeometry(.85,.14,.54),0,.20,0,"#65544d");
    lote(p,new T.BoxGeometry(.43,.085,.49),-.20,.29,0,"#d5b79a",1,1,1,0,0,-.18);
    lote(p,new T.BoxGeometry(.43,.085,.49),.20,.29,0,"#e1c8a3",1,1,1,0,0,.18);
    for(let i=0;i<5;i++)for(const l of [-1,1])haste(p,new T.Vector3(l*.07,.35,-.20+i*.085),new T.Vector3(l*.33,.38,-.18+i*.085),.013,"#97816b");
    for(let i=0;i<4;i++)cogumelo(p,(i-1.5)*.14,.32,-.12+i%2*.14,.15+rnd(i)*.09,.24+rnd(i+3)*.24,i%2?"#ae78ab":"#8c6b9d","#e0b8ca",i*2.39);
    for(let i=0;i<3;i++)cogumelo(p,-.4+i*.37,.035,.32,.12,.15+rnd(i)*.13,"#aa8aad","#e9c6d0",i);
  }else if(modo==="fonte-de-lamelas"){
    // Cascading giant caps of different radii and stalks growing from a natural root bed.
    const pos=[[-.33,-.16,.28,.49],[.04,-.16,.37,.85],[.35,.18,.25,.37],[.03,.31,.17,.22]];
    for(let i=0;i<pos.length;i++){const [x,z,r,h]=pos[i];cogumelo(p,x,.03,z,r,h+rnd(i)*.1,i%2?"#ba80a5":"#886ca8","#e8bfd0",i*1.8);}
    for(let i=0;i<4;i++){const t=i*2.4;raizCurva(p,[new T.Vector3(0,.05,0),new T.Vector3(Math.cos(t)*.22,.09,Math.sin(t)*.16),new T.Vector3(Math.cos(t)*.44,.035,Math.sin(t)*.32)],.025,"#e0b2c6");}
  }else if(modo==="leque-micelial"){
    // A shell of fan mushrooms layered on a stump with carved ribbed surfaces.
    raizCurva(p,[new T.Vector3(0,.04,0),new T.Vector3(-.1,.37,-.1),new T.Vector3(.08,.75,-.1)],.15,madeira);
    for(let i=0;i<7;i++){
      const x=Math.sin(i*2.4)*.25,y=.20+i*.095,z=.03+Math.cos(i*2.4)*.15,r=.18+rnd(i)*.11;
      const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(-.55,.25,-.48,.64);s.quadraticCurveTo(0,.86,.48,.64);s.quadraticCurveTo(.55,.25,0,0);
      const g=new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1,steps:1});g.rotateX(-Math.PI/2.5);
      lote(p,g,x,y,z,i%2?"#cf93af":"#926c9a",r*2,r*2,r,0,i*.9,0);
      for(let j=0;j<5;j++){const t=(j-2)*.35+i*.9;haste(p,new T.Vector3(x,y+.035,z),new T.Vector3(x+Math.sin(t)*r*.68,y+.055,z+Math.cos(t)*r*.68),.018,"#edb9c7");}
    }
    for(const l of [-1,1])cogumelo(p,l*.44,.03,.20,.14,.21,"#a98ac8","#eabacb",l);
  }else if(modo==="lampiao-de-esporos"){
    // A hanging translucent-looking spore capsule supported by rooted tendrils.
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.44,.035,.14),new T.Vector3(l*.40,.46,0),new T.Vector3(l*.22,.84,-.06),new T.Vector3(0,1.05,-.04)],.10,madeira);
    lote(p,esfera(),0,.68,-.04,"#9986aa",.22,.27,.22);
    for(let i=0;i<8;i++){const t=i*Math.PI/4;raizCurva(p,[new T.Vector3(0,.43,-.04),new T.Vector3(Math.cos(t)*.22,.68,-.04+Math.sin(t)*.22),new T.Vector3(0,.96,-.04)],.022,"#d4bad3");}
    for(let i=0;i<4;i++){const t=i*2.399;lote(p,esfera(),Math.cos(t)*.153,.63+i%2*.11,-.04+Math.sin(t)*.17,"#efc4e4",.035,.035,.035,0,0,0,true);}
    for(let i=0;i<4;i++){const t=i*1.57;cogumelo(p,.47*Math.cos(t),.035,.31*Math.sin(t),.12,.17+rnd(i)*.12,"#a17ca7","#e3c2d8",i);}
  }else if(modo==="arcada-das-raizes"){
    // Interlaced roots support an inverted canopy; grounded roots at both ends.
    for(const l of [-1,1]){
      raizCurva(p,[new T.Vector3(l*.45,.03,.16),new T.Vector3(l*.41,.35,-.06),new T.Vector3(l*.31,.69,-.14),new T.Vector3(0,.96,-.08)],.15,madeira);
      for(let i=0;i<3;i++)raizCurva(p,[new T.Vector3(l*.44,.06,.13),new T.Vector3(l*.35,.12,i*.13-.2),new T.Vector3(l*.51,.035,i*.14-.16)],.05,pal[2]);
    }
    for(let i=0;i<6;i++){const t=i*2.399,x=Math.cos(t)*.28,z=-.08+Math.sin(t)*.21;
      lote(p,esfera(),x,.92+rnd(i)*.10,z,pal[i%2],.23,.13,.19);
      folhaCurva(p,x,.86,z,.30,t,pal[(i+1)%4]);
    }
    for(let i=0;i<4;i++){const t=i*Math.PI/2;raizCurva(p,[new T.Vector3(Math.cos(t)*.19,.85,-.08+Math.sin(t)*.18),new T.Vector3(Math.cos(t)*.24,.66,-.08+Math.sin(t)*.20),new T.Vector3(Math.cos(t)*.17,.52,-.08+Math.sin(t)*.19)],.027,"#9ca879");}
  }else if(modo==="ninho-do-pendulo"){
    // The nest is securely suspended from a curved living branch, with curled wicker ribs.
    raizCurva(p,[new T.Vector3(-.43,.035,.0),new T.Vector3(-.34,.55,-.13),new T.Vector3(-.12,1.02,-.13),new T.Vector3(.34,1.01,-.06)],.13,madeira);
    raizCurva(p,[new T.Vector3(.34,1.01,-.06),new T.Vector3(.29,.87,-.06),new T.Vector3(.22,.74,0)],.035,metal);
    const nx=.22,ny=.53,nz=0;
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.22,0),new T.Vector2(.28,.10),new T.Vector2(.29,.24),new T.Vector2(.20,.30)],18),nx,ny-.14,nz,"#798564");
    for(let i=0;i<8;i++){const t=i*Math.PI/4;raizCurva(p,[new T.Vector3(nx,ny-.14,nz),new T.Vector3(nx+.28*Math.cos(t),ny,nz+.28*Math.sin(t)),new T.Vector3(nx+.21*Math.cos(t),ny+.17,nz+.21*Math.sin(t))],.024,metal);}
    for(let i=0;i<3;i++){const t=i*2.4;lote(p,esfera(),nx+Math.cos(t)*.10,ny+.09,nz+Math.sin(t)*.10,"#a4c6a4",.06,.08,.06);}
    for(let i=0;i<4;i++)folhaCurva(p,-.28,.73+i*.08,-.13,.28,i*2.4,pal[i%4]);
  }else if(modo==="bosque-micelial"){
    // Inverted fungal canopy rooted in braided vine columns. Distinct from either parent's standard flora.
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.44,.035,.13),new T.Vector3(l*.32,.38,-.11),new T.Vector3(l*.15,.71,-.07),new T.Vector3(0,.91,-.07)],.11,madeira);
    const cap=new T.LatheGeometry([new T.Vector2(0,-.21),new T.Vector2(.24,-.16),new T.Vector2(.39,-.02),new T.Vector2(.45,.10),new T.Vector2(.40,.16),new T.Vector2(.16,.18),new T.Vector2(0,.18)],24);
    lote(p,cap,0,.79,-.07,"#b090bc",1,1,1);
    for(let i=0;i<7;i++){const t=i*Math.PI*2/7;raizCurva(p,[new T.Vector3(Math.cos(t)*.35,.82,-.07+Math.sin(t)*.35),new T.Vector3(Math.cos(t)*.32,.61,-.07+Math.sin(t)*.32),new T.Vector3(Math.cos(t)*.21,.45,-.07+Math.sin(t)*.21)],.025,"#d5bacb");lote(p,esfera(),Math.cos(t)*.21,.43,-.07+Math.sin(t)*.21,"#e9bdc9",.035,.048,.035,0,0,0,true);}
    for(let i=0;i<4;i++){const t=i*Math.PI/2;cogumelo(p,.45*Math.cos(t),.03,.30*Math.sin(t),.16,.18,"#b594bc","#d3bacf",t);}
  }else{
    // An upside-down crown that is visually attached to upright roots; no floating island.
    raizCurva(p,[new T.Vector3(-.39,.035,-.19),new T.Vector3(-.28,.40,-.13),new T.Vector3(-.12,.82,-.06),new T.Vector3(.12,1.09,-.13)],.14,madeira);
    raizCurva(p,[new T.Vector3(.33,.035,.19),new T.Vector3(.27,.42,.09),new T.Vector3(.15,.68,-.04)],.11,madeira);
    raizCurva(p,[new T.Vector3(.12,1.09,-.13),new T.Vector3(.17,.71,-.08),new T.Vector3(.13,.38,0)],.13,pal[2]);
    for(let i=0;i<7;i++){const t=i*2.399,x=.13+Math.cos(t)*.19,z=Math.sin(t)*.19,y=.48+rnd(i)*.09;
      haste(p,new T.Vector3(.13,.55,0),new T.Vector3(x,y,z),.065,madeira);lote(p,esfera(),x,y,z,pal[i%4],.19,.13,.18);
      folhaCurva(p,x,y,z,.23,t,pal[(i+1)%4]);
    }
    for(let i=0;i<5;i++){const t=i*2.4;raizCurva(p,[new T.Vector3(.12,1.09,-.13),new T.Vector3(.12+Math.cos(t)*.20,1.14,-.13+Math.sin(t)*.20),new T.Vector3(.12+Math.cos(t)*.35,1.02,-.13+Math.sin(t)*.30)],.03,pal[2]);}
  }
}
export function motivoPicosCinzaCobre(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,vidro=s.familia==="picos-vidro",cinza=s.familia==="deserto-cinza",metal=vidro?"#ac9f8d":cinza?"#9f7e59":"#bb8159",madeira=cinza?"#695141":"#53695f";
  const rnd=(n:number)=>a(n+(loc.secundario?99220:99120));
  for(let i=0;i<9;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.23+rnd(i)*.25),.043,Math.sin(t)*(.16+rnd(i+13)*.23),.18+rnd(i+18)*.16,.09,.21,pal[i%4],t);}
  if(modo==="prisma-rachado"){
    // Irregular split crystal with a glass vein, five smaller polished shards.
    lasca(p,-.19,.045,-.10,.39,1.04,pal[1],.18);
    lasca(p,.19,.045,-.10,.37,.87,"#8ac8d8",-.31);
    for(let i=0;i<5;i++){const t=i*2.399;lasca(p,Math.cos(t)*.48,.035,Math.sin(t)*.32,.13+rnd(i)*.12,.24+rnd(40+i)*.38,i%2?pal[0]:"#a0d9dc",t);}
    for(let i=0;i<3;i++){const t=i*.23;haste(p,new T.Vector3(-.09+t,.11,.07),new T.Vector3(-.03+t,.35,.07),.016,"#c0e9e8");}
  }else if(modo==="observatorio-do-reflexo"){
    for(let i=0;i<4;i++)pedra(p,0,.10+i*.13,0,.45-i*.055,.14,.43-i*.055,pal[i%4],i*.16);
    const cx=0,cy=.85,cz=.02;
    tor(p,cx,cy,cz,.31,.032,metal,.16,.24);
    tor(p,cx,cy,cz,.25,.025,pal[0],.16,.24);
    lote(p,esfera(),cx,cy,cz,"#7eb7ca",.23,.23,.09,.16,.24,0);
    for(let i=0;i<6;i++){const t=i*Math.PI/3;haste(p,new T.Vector3(Math.cos(t)*.19,cy+Math.sin(t)*.19,cz+.07),new T.Vector3(Math.cos(t)*.26,cy+Math.sin(t)*.26,cz+.04),.024,"#d9eff0");}
    for(const l of [-1,1])lasca(p,l*.43,.035,.22,.12,.35+rnd(l+9)*.22,pal[l<0?1:3],l);
  }else if(modo==="vidraria-dos-espigoes"){
    // Fanned windbreak panels fixed to an angular scaffold, varying translucent-look facets.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.40,.04,-.26),new T.Vector3(l*.40,.77,-.26),.085,pal[2]);
      haste(p,new T.Vector3(l*.40,.04,.20),new T.Vector3(l*.40,.77,-.26),.07,pal[2]);
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*.16,h=.56+rnd(i+12)*.35;
      lasca(p,x,.09,-.22,.20,h,i%2?pal[1]:"#81aabf",i*.18);
      haste(p,new T.Vector3(x,.07,.19),new T.Vector3(x,h*.8,-.22),.039,metal);
    }
    for(let i=0;i<3;i++)lasca(p,(i-1)*.25,.04,.33,.11,.24+rnd(i)*.17,pal[3],i*.6);
  }else if(modo==="prisma-de-cobre"){
    // Mineral prism held in a copper sextant with oxidised supports and a reflective core.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.43,.04,-.23),new T.Vector3(l*.28,.67,0),.12,pedraCu[2]);
      haste(p,new T.Vector3(l*.43,.04,.25),new T.Vector3(l*.28,.67,0),.10,metal);
    }
    tor(p,0,.67,0,.31,.045,"#b58a60",0,.2);
    tor(p,0,.67,0,.25,.027,"#77a398",.2,.9);
    lasca(p,0,.32,-.02,.28,.71,"#91d1cf",.5);
    for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),Math.cos(t)*.31,.67+Math.sin(t)*.31,.04,"#e3c299",.025,.025,.025);}
    lasca(p,-.45,.03,.16,.14,.38,pedraV[1],.4);lasca(p,.43,.03,.19,.13,.29,pedraV[3],-.6);
  }else if(modo==="moinho-das-cinzas"){
    // Small weather-worn windmill ruin with torn sail panels and open gaps.
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){const t=j*Math.PI*2/7;pedra(p,Math.cos(t)*(.25-i*.013),.10+i*.13,Math.sin(t)*(.22-i*.01),.18,.14,.17,pal[(i+j)%4],t);}
    lote(p,new T.ConeGeometry(.23,.27,8),0,.97,0,"#665449");
    const cy=.80,cz=.29;
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2+.38+rnd(12)*.15,dx=Math.cos(t),dy=Math.sin(t);
      haste(p,new T.Vector3(0,cy,cz),new T.Vector3(.54*dx,cy+.54*dy,cz),.07,madeira);
      const sh=new T.Shape();sh.moveTo(.10,0);sh.lineTo(.52,0);sh.lineTo(.50,.13);sh.lineTo(.34,.10);sh.lineTo(.21,.18);sh.lineTo(.13,.12);sh.closePath();
      if(i!==2)lote(p,new T.ShapeGeometry(sh),0,cy,cz+.012,"#b7a085",1,1,1,0,0,t);
    }
    lote(p,esfera(),0,cy,cz+.03,metal,.078,.078,.055);
  }else if(modo==="cisterna-da-duna"){
    // Part-buried dry well and stepped entrance, worn worn sand-stone relief.
    for(let i=0;i<11;i++){const t=i*Math.PI*2/11;pedra(p,Math.cos(t)*.31,.18,Math.sin(t)*.25,.21,.30,.18,pal[i%4],t);}
    lote(p,cil(.5,.5,18),0,.065,0,pal[2],.48,.04,.40);
    arcoPedra(p,0,-.24,.35,.77,pal,.08);
    for(let i=0;i<4;i++)pedra(p,0,.052+i*.025,.42-i*.065,.39,.08,.16,pal[i],0);
    for(const l of [-1,1]){tor(p,l*.41,.05,.11,.08,.022,metal,Math.PI/2);pedra(p,l*.49,.07,.31,.20,.12,.25,pal[0],l);}
  }else if(modo==="incensario-esquecido"){
    // Three-legged carved censer, copper chain and dark ash in its perforated bowl.
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3,x=Math.cos(t)*.39,z=Math.sin(t)*.28;
      haste(p,new T.Vector3(x,.04,z),new T.Vector3(Math.cos(t)*.19,.63,Math.sin(t)*.15),.14,metal);
    }
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.13,0),new T.Vector2(.27,.14),new T.Vector2(.29,.25),new T.Vector2(.24,.29),new T.Vector2(.11,.44),new T.Vector2(.07,.46)],24),0,.27,0,pal[2]);
    tor(p,0,.57,0,.26,.036,metal,Math.PI/2);
    for(let i=0;i<7;i++){const t=i*2*Math.PI/7;const x=Math.cos(t)*.24,z=Math.sin(t)*.24;lote(p,esfera(),x,.52,z,"#dcad74",.027,.052,.027,0,t,0,true);}
    for(let i=0;i<3;i++){const t=i*2.399;haste(p,new T.Vector3(Math.cos(t)*.12,.70,Math.sin(t)*.12),new T.Vector3(0,1.03,0),.025,metal);}
    tor(p,0,1.05,0,.055,.016,metal);
  }else if(modo==="fornalha-de-cinzas"){
    // Broken charcoal furnace with a glowing vertical slit and curling vent, shared forja motif.
    for(const sign of [-1,1])for(let i=0;i<5;i++){pedra(p,sign*.32,.10+i*.14,-.05,.28,.16,.44,pal[i%4],sign*.1);}
    for(let i=0;i<9;i++){const t=i*Math.PI/8;pedra(p,Math.cos(t)*.35,.74+Math.sin(t)*.23,-.05,.19,.17,.40,pal[i%4],t);}
    lote(p,new T.BoxGeometry(.45,.26,.22),0,.19,.12,"#b9713c");
    lote(p,new T.BoxGeometry(.25,.045,.23),0,.31,.13,"#f3b061",1,1,1,0,0,0,true);
    for(let i=0;i<4;i++)pedra(p,(i-1.5)*.10,.34,.14,.10,.09,.16,"#6a5345",i*.3);
    lote(p,new T.CylinderGeometry(.14,.17,.36,10,1,true),0,1.02,-.05,"#6f7770");
    tor(p,0,1.20,-.05,.15,.027,metal,Math.PI/2);
  }else if(modo==="torre-do-guincho"){
    // Cable headframe with vertical ladder and copper cog, silhouette distinct from cliff galleries.
    for(const l of [-1,1])for(const z of [-.23,.23]){
      haste(p,new T.Vector3(l*.39,.05,z),new T.Vector3(l*.27,1.12,z*.7),.10,pal[2],.5);
      haste(p,new T.Vector3(l*.39,.05,z),new T.Vector3(l*.30,.71,-z*.7),.05,pal[0],.5);
    }
    for(const i of [0,1,2]){const y=.36+i*.35;for(const z of [-.23,.23])haste(p,new T.Vector3(-.36,y,z),new T.Vector3(.36,y,z),.08,metal);}
    engrenagem(p,0,1.05,.20,.20,metal,.35);
    haste(p,new T.Vector3(.19,1.04,.21),new T.Vector3(.19,.35,.21),.022,"#b5b29b");
    lote(p,new T.BoxGeometry(.24,.30,.25),.19,.18,.21,pal[2]);
    for(let i=0;i<5;i++)haste(p,new T.Vector3(-.43,.12+i*.16,.19),new T.Vector3(-.24,.12+i*.16,.19),.042,metal);
  }else if(modo==="ponte-das-roldanas"){
    // A short suspended platform with two large pulleys, trussed deck and hanging cables.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.45,.04,-.29),new T.Vector3(l*.40,.86,-.29),.14,pal[2]);
      haste(p,new T.Vector3(l*.45,.04,.28),new T.Vector3(l*.40,.86,-.29),.09,pal[2]);
      engrenagem(p,l*.40,.80,-.23,.13,metal,l*.4);
      haste(p,new T.Vector3(l*.40,.68,-.22),new T.Vector3(l*.34,.29,.22),.028,"#c8b298");
      haste(p,new T.Vector3(l*.40,.68,-.22),new T.Vector3(l*.34,.29,-.22),.028,"#c8b298");
    }
    for(let i=0;i<8;i++)tabua(p,(i-3.5)*.10,.28,0,.093,.48,i%2?metal:madeira);
    haste(p,new T.Vector3(-.45,.92,-.29),new T.Vector3(.45,.92,-.29),.09,metal);
    for(const z of [-.25,.25])haste(p,new T.Vector3(-.41,.24,z),new T.Vector3(.41,.24,z),.07,pal[2]);
  }else{
    // Terraced mine opening with copper seams in carved shale and a cage lantern.
    for(const l of [-1,1])for(let i=0;i<4;i++){
      pedra(p,l*(.43-i*.027),.12+i*.14,-.07,.34-i*.03,.17,.43,pal[i%4],l*.13);
      pedra(p,l*(.43-i*.027),.17+i*.14,.15,.22-i*.02,.05,.05,metal,l*.1);
    }
    for(let i=0;i<7;i++){const t=i*Math.PI/6;pedra(p,Math.cos(t)*.31,.64+Math.sin(t)*.25,-.07,.23,.16,.43,pal[i%4],t);}
    lote(p,new T.BoxGeometry(.35,.39,.03),0,.30,-.31,"#324b44");
    for(let i=0;i<4;i++)tabua(p,(i-1.5)*.15,.055,.24,.13,.42,madeira);
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.20,.05,.43),new T.Vector3(l*.20,.05,-.3),.042,metal);}
    tor(p,0,.63,.19,.07,.016,metal);
    lote(p,cil(.09,.09,8),0,.51,.19,"#f3c68e",1,.14,1,0,0,0,true);
  }
}
