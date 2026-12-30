import * as T from "three";
import type { SubBiomaVisualWilddraw, LocalSubBiomaWilddraw } from "./subBiomasVisuaisWilddraw";
import { type Partes, lote, esfera, cil, pedra, haste, roseta, cristal, paletasNovas, tor, arcoPedra, sinoDetalhado, junco, tabua, plataformaFerro, rebites } from "./primitivasSubBiomasWilddraw";
import { motivoFinal, motivoTormentaRecifeEspelho, motivoVivo, motivoPicosCinzaCobre } from "./motivosSubBiomasFinaisWilddraw";

function motivoMineral(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,m=s.familia==="mina-ambar",sal=s.familia==="desfiladeiro-sal",metal=m?"#a88045":sal?"#97958a":"#bd8052",madeira=m?"#785237":"#5c625c";
  const rnd=(n:number)=>a(n+(loc.secundario?98420:98320));
  for(let i=0;i<10;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.23+rnd(i)*.25),.045,Math.sin(t)*(.16+rnd(i+12)*.23),.18+rnd(i+24)*.16,.09,.21,pal[i%4],t);}
  if(modo==="carro-do-prospector"){
    // Narrow mine tracks, sleepers, worn ore hopper and a cluster of glowing amber.
    for(let i=0;i<7;i++)tabua(p,0,.07,(i-3)*.11,.89,.075,"#72523b");
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.29,.11,-.43),new T.Vector3(l*.29,.11,.43),.052,"#8a8f84");
      for(const z of [-.19,.19]){
        lote(p,cil(.5,.5,14),l*.28,.20,z,"#5b5349",.23,.10,.23,0,0,Math.PI/2);
        lote(p,cil(.5,.5,14),l*.34,.20,z,metal,.10,.039,.10,0,0,Math.PI/2);
      }
    }
    pedra(p,0,.32,0,.64,.11,.48,pal[2]);
    for(const l of [-1,1]){
      lote(p,new T.BoxGeometry(.09,.26,.55),l*.29,.45,0,"#996b41",1,1,1,0,0,-l*.26);
      lote(p,new T.BoxGeometry(.64,.10,.075),0,.56,l*.265,metal);
      lote(p,new T.BoxGeometry(.64,.25,.06),0,.45,l*.24,"#785d45",1,1,1,l*.19);
      for(let i=0;i<4;i++)lote(p,esfera(),l*.32,.52,(i-1.5)*.13,metal,.027,.027,.027);
    }
    for(let i=0;i<7;i++){const t=i*2.399;cristal(p,Math.cos(t)*.18,.44,Math.sin(t)*.16,.07,.12+rnd(i+4)*.19,t,"#e7a64c");}
    for(let i=0;i<3;i++)cristal(p,-.46+i*.095,.04,.28,.052,.23+rnd(i+6)*.1,i,"#d8a64e");
  }else if(modo==="extrator-de-resina"){
    // A vessel on a timber trestle: copper spout, deep amber resin and glass flask.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.35,.03,-.24),new T.Vector3(l*.26,.69,-.14),.14,madeira);
      haste(p,new T.Vector3(l*.35,.03,.20),new T.Vector3(l*.26,.69,-.14),.11,madeira);
    }
    haste(p,new T.Vector3(-.34,.69,-.14),new T.Vector3(.34,.69,-.14),.14,madeira);
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.22,0),new T.Vector2(.29,.17),new T.Vector2(.25,.38),new T.Vector2(.18,.46),new T.Vector2(.11,.52)],20),0,.29,-.13,"#b17b45");
    for(let i=0;i<3;i++)tor(p,0,.37+i*.15,-.13,.23+i%2*.035,.023,"#e2ae65",Math.PI/2);
    haste(p,new T.Vector3(0,.49,.09),new T.Vector3(0,.48,.34),.12,metal);
    haste(p,new T.Vector3(0,.48,.34),new T.Vector3(0,.26,.34),.097,metal);
    tor(p,0,.18,.34,.15,.028,pal[2],Math.PI/2);
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.11,0),new T.Vector2(.13,.07),new T.Vector2(.07,.16),new T.Vector2(.04,.18)],16),0,.04,.34,"#d2a345");
    lote(p,esfera(),0,.32,.34,"#ffc561",.034,.06,.034,0,0,0,true);
  }else if(modo==="grua-dos-estratos"){
    // Hand-cranked timber headframe. Triangular silhouette, pulley, hanging crystal basket.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.43,.045,-.28),new T.Vector3(l*.31,.91,-.23),.14,madeira);
      haste(p,new T.Vector3(l*.40,.045,.24),new T.Vector3(l*.31,.91,-.23),.14,madeira);
    }
    haste(p,new T.Vector3(-.38,.91,-.23),new T.Vector3(.38,.91,-.23),.15,madeira);
    haste(p,new T.Vector3(0,.91,-.23),new T.Vector3(0,1.12,.26),.13,madeira);
    tor(p,0,1.05,.24,.12,.035,metal,0,Math.PI/2);
    haste(p,new T.Vector3(0,.98,.24),new T.Vector3(0,.49,.24),.023,"#a48d64");
    lote(p,new T.CylinderGeometry(.18,.13,.24,10,1,true),0,.36,.24,"#9c7554");
    for(let i=0;i<8;i++){const t=i*Math.PI/4;haste(p,new T.Vector3(Math.cos(t)*.13,.225,.24+Math.sin(t)*.13),new T.Vector3(Math.cos(t)*.18,.48,.24+Math.sin(t)*.18),.035,metal);}
    for(let i=0;i<4;i++)cristal(p,(i-1.5)*.07,.26,.23,.035,.13+rnd(i)*.15,i,"#e6a157");
    tor(p,-.37,.53,-.14,.12,.025,metal,0,Math.PI/2);
  }else if(modo==="ponte-de-sal"){
    // Natural eroded arc of layered halite; lower stone gives a distinct terrain silhouette.
    for(const l of [-1,1]){
      for(let i=0;i<4;i++)pedra(p,l*(.46-i*.019),.11+i*.14,-.03,.35-i*.033,.16,.35,pal[i%4],l*.12*i);
      for(let i=0;i<4;i++){const t=i*2.39;cristal(p,l*.44+Math.cos(t)*.12,.05,Math.sin(t)*.21,.065,.14+rnd(i+4)*.24,t,"#e6d9d8");}
    }
    for(let i=0;i<9;i++){const t=i*Math.PI/8;pedra(p,Math.cos(t)*.39,.56+Math.sin(t)*.39,-.03,.23,.18,.37-i%2*.04,pal[i%4],t);}
    for(let i=0;i<6;i++)pedra(p,(i-2.5)*.15,.083,.32,.15,.07,.20,pal[3],rnd(i)*.35);
  }else if(modo==="termometro-das-dunas"){
    // Old salt survey instrument: tall ivory obelisk, copper dial and weathered fan.
    for(let i=0;i<3;i++)pedra(p,0,.07+i*.11,0,.31-i*.04,.12,.29-i*.04,pal[i]);
    lote(p,new T.CylinderGeometry(.11,.21,.67,5),0,.65,0,pal[3],1,1,1,0,.22);
    lote(p,new T.ConeGeometry(.125,.18,5),0,1.06,0,pal[0]);
    tor(p,0,.66,.16,.135,.027,metal,0,0,0);
    lote(p,new T.CircleGeometry(.11,24),0,.66,.17,"#596b78");
    for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),Math.sin(t)*.10,.66+Math.cos(t)*.10,.185,pal[3],.013,.013,.015);}
    haste(p,new T.Vector3(0,.66,.19),new T.Vector3(.082,.715,.19),.024,"#f0c982");
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.36,.04,.20),new T.Vector3(l*.36,.44,.20),.034,metal);lote(p,esfera(),l*.36,.44,.20,pal[0],.07,.04,.07);}
  }else if(modo==="mina-de-sal-ambar"){
    // Amber vein enclosed in a split ring of salt rock. One exposed vein, irregular cracks and a mine lantern.
    for(const l of [-1,1]){
      for(let i=0;i<4;i++){const x=l*(.34+i*.025),z=(i-1.5)*.12;
        pedra(p,x,.08+i*.08,z,.34,.17+i*.07,.24,pal[i%4],l*.3);
        cristal(p,x*.75,.08+i*.10,z,.086,.31+rnd(i+4)*.22,i,"#e5cfc3");
      }
    }
    for(let i=0;i<5;i++){const t=i*2.399;cristal(p,.15*Math.cos(t),.08,.14*Math.sin(t),.095,.44+rnd(i)*.24,t,"#de983a");}
    haste(p,new T.Vector3(-.33,.045,.27),new T.Vector3(-.33,.45,.27),.052,metal);
    lote(p,new T.CylinderGeometry(.064,.075,.11,8),-.33,.41,.27,"#ffc57c",1,1,1,0,0,0,true);
    lote(p,new T.ConeGeometry(.095,.09,8),-.33,.51,.27,metal);
  }else if(modo==="coroa-salina"){
    // Tilting crown of halite needles surrounding a trapped amber core, no square pedestal.
    const n=7;
    for(let i=0;i<n;i++){const t=i*2*Math.PI/n,r=.34+rnd(i)*.09,h=.35+rnd(i+20)*.45;
      const geo=new T.CylinderGeometry(.067,.14,h*.72,5),x=Math.cos(t)*r,z=Math.sin(t)*r;
      lote(p,geo,x,.06+h*.35,z,pal[i%4],1,1,1,.19*Math.sin(t),t,-.19*Math.cos(t));
      lote(p,new T.ConeGeometry(.067,h*.35,5),x+Math.cos(t)*h*.11,.06+h*.84,z+Math.sin(t)*h*.11,pal[3],1,1,1,.19*Math.sin(t),t,-.19*Math.cos(t));
    }
    {for(let i=0;i<4;i++){const t=i*2.4;pedra(p,Math.cos(t)*.13,.07,Math.sin(t)*.12,.16,.13,.15,pal[3],t);}}
  }else if(modo==="valvula-do-abismo"){
    plataformaFerro(p,0,.11,0,1.12,.71,pal[2]);
    // Massive pipe curves around the wheel, riveted elbow and gauge.
    for(const l of [-1,1])lote(p,cil(.16,.19,12),l*.32,.33,-.13,pal[2],1,.38,1);
    lote(p,new T.TorusGeometry(.32,.105,10,28,Math.PI),0,.45,-.13,pal[1]);
    tor(p,0,.58,.08,.26,.033,metal);
    for(let i=0;i<6;i++){const t=i*Math.PI/3;haste(p,new T.Vector3(0,.58,.08),new T.Vector3(Math.cos(t)*.23,.58+Math.sin(t)*.23,.08),.032,metal);}
    lote(p,esfera(),0,.58,.09,"#cbc5a2",.072,.072,.04);
    for(const l of [-1,1])tor(p,l*.32,.41,-.13,.17,.025,metal,Math.PI/2);
    lote(p,new T.CylinderGeometry(.09,.09,.04,16),.38,.80,-.13,pal[0],1,1,1,Math.PI/2);
    tor(p,.38,.80,-.10,.09,.015,metal);
  }else if(modo==="prensa-de-cobre"){
    plataformaFerro(p,0,.13,0,1.06,.70,pal[2]);
    for(const l of [-1,1]){
      lote(p,cil(.10,.13,8),l*.37,.56,-.10,pal[2],1,1,1);
      tor(p,l*.37,.49,-.10,.13,.023,metal,Math.PI/2);
      lote(p,new T.BoxGeometry(.24,.13,.28),l*.37,1.02,-.10,metal);
    }
    lote(p,new T.BoxGeometry(.98,.19,.34),0,1.02,-.10,pal[2]);
    lote(p,cil(.18,.18,14),0,.84,-.10,metal,1,.24,1);
    lote(p,cil(.10,.10,10),0,.65,-.10,pal[1],1,.26,1);
    lote(p,new T.BoxGeometry(.51,.14,.43),0,.46,-.10,metal);
    pedra(p,0,.26,-.10,.53,.14,.41,"#886746");
    for(let i=0;i<4;i++)lote(p,esfera(),(i-1.5)*.15,.27,.16,"#bde6d3",.023,.023,.018,0,0,0,true);
    rebites(p,0,1.02,.09,.082,metal);
  }else if(modo==="fundicao-de-ambar"){
    // Crucible of liquid amber between copper branching conduits, with exposed mineral stockpile.
    plataformaFerro(p,0,.11,0,1.08,.70,pal[2]);
    lote(p,new T.LatheGeometry([new T.Vector2(.14,0),new T.Vector2(.29,0),new T.Vector2(.36,.16),new T.Vector2(.32,.29),new T.Vector2(.30,.32)],22),0,.16,0,"#8d785b");
    tor(p,0,.49,0,.32,.052,metal,Math.PI/2);
    lote(p,new T.CylinderGeometry(.29,.29,.04,24),0,.457,0,"#e99240",1,1,1,0,0,0,true);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.39,.12,-.20),new T.Vector3(l*.39,.92,-.20),.15,pal[1]);
      lote(p,new T.TorusGeometry(.16,.06,9,18,Math.PI),l*.23,.92,-.20,metal);
      haste(p,new T.Vector3(l*.07,.92,-.20),new T.Vector3(l*.07,.61,-.20),.085,metal);
      tor(p,l*.39,.68,-.20,.09,.018,metal,Math.PI/2);
      cristal(p,l*.43,.12,.25,.083,.31+rnd(l+6)*.18,l,"#e3a452");
    }
    for(let i=0;i<4;i++)lote(p,esfera(),-.11+i*.075,.49,.09,"#ffc373",.041,.018,.036,0,0,0,true);
  }else{
    // Chimney with three branch stacks and visible glowing vents.
    plataformaFerro(p,0,.11,0,1.08,.68,pal[2]);
    lote(p,new T.LatheGeometry([new T.Vector2(.14,0),new T.Vector2(.29,0),new T.Vector2(.33,.15),new T.Vector2(.29,.36),new T.Vector2(.18,.45)],20),0,.14,0,pal[2]);
    tor(p,0,.33,0,.31,.028,metal,Math.PI/2);
    tor(p,0,.48,0,.24,.025,metal,Math.PI/2);
    for(let i=0;i<3;i++){
      const t=i*2.399,x=Math.cos(t)*.25,z=Math.sin(t)*.18,h=.42+i*.17;
      lote(p,new T.CylinderGeometry(.09,.12,h,10,1,true),x,.52+h*.5,z,pal[1]);
      tor(p,x,.52+h,z,.096,.023,metal,Math.PI/2);
      lote(p,cil(.07,.07,10),x,.50+h,z,"#a6c9be",1,.025,1,0,0,0,true);
      for(let j=0;j<2;j++)tor(p,x,.55+h*(j+.3)/3,z,.108,.014,metal,Math.PI/2);
    }
    tor(p,0,.32,.31,.14,.028,metal);
    lote(p,new T.CircleGeometry(.111,20),0,.32,.329,"#d9a163",1,1,1,0,0,0,true);
    rebites(p,0,.32,.36,.17,metal);
    {for(let i=0;i<3;i++)tor(p,-.45,.16+i*.095,.15,.10,.018,"#688c88",0,Math.PI/2);}
  }
}
export function motivoNovo(p:Partes,sub:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  if(sub.familia==="pomar-celeste"||sub.familia==="vale-ossadas"||sub.familia==="cratera-rubra"){motivoFinal(p,sub,loc,a);return;}
  if(sub.familia==="bastilha-trovao"||sub.familia==="recife-madreperola"||sub.familia==="salao-espelhos"){motivoTormentaRecifeEspelho(p,sub,loc,a);return;}
  if(sub.familia==="biblioteca-viva"||sub.familia==="campo-esporos"||sub.familia==="bosque-invertido"){motivoVivo(p,sub,loc,a);return;}
  if(sub.familia==="picos-vidro"||sub.familia==="deserto-cinza"||sub.familia==="falesias-cobre"){motivoPicosCinzaCobre(p,sub,loc,a);return;}
  if(sub.familia==="mina-ambar"||sub.familia==="desfiladeiro-sal"||sub.familia==="forja-submersa"){motivoMineral(p,sub,loc,a);return;}
  const modo=sub.motivo,e=sub.familia==="eclipse",c=sub.familia==="costa-afundada",pal=paletasNovas[sub.familia]!;
  const madeira=c?"#715441":"#664b39",metal=e?"#a28d83":"#93855d",luz=e?"#c5a4ee":c?"#a4e2d8":"#d9d28c";
  const rnd=(n:number)=>a(n+(loc.secundario?97200:97100));
  // Regular low masonry foundation blended into the terrain: no elevated display podium.
  for(let i=0;i<9;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.22+rnd(i)*.25),.04,Math.sin(t)*(.17+rnd(i+12)*.22),.23+rnd(i+23)*.16,.09,.16+rnd(i+41)*.08,pal[i%4],t);}
  if(modo==="astrolabio-de-basaltos"){
    for(let i=0;i<4;i++)pedra(p,0,.115+i*.12,0,.46-i*.05,.13,.4-i*.05,pal[i],i*.24);
    tor(p,0,.78,0,.33,.038,pal[1]);tor(p,0,.78,0,.24,.031,metal,.38,.78);tor(p,0,.78,0,.29,.024,"#9b7bc5",.48,-.6);
    lote(p,esfera(),0,.78,0,"#4a365f",.19,.19,.19);
    for(let i=0;i<12;i++){const t=i*Math.PI/6;lote(p,new T.OctahedronGeometry(.04),Math.cos(t)*.34,.78+Math.sin(t)*.34,.015,luz,1,1,.65,0,0,t,true);}
    for(const l of [-1,1])cristal(p,l*.44,.035,.24,.07,.31+rnd(l+7)*.17,l,"#a887c6");
  }else if(modo==="portal-das-luas"){
    arcoPedra(p,0,-.09,.37,.95,pal);
    const altura=.71;
    tor(p,0,altura,-.09,.22,.025,metal,0,.2);
    lote(p,esfera(),0,altura,-.09,"#584269",.1,.12,.06);
    for(let i=0;i<6;i++){const t=i*2.399;lote(p,new T.OctahedronGeometry(.044),Math.cos(t)*.22,altura+Math.sin(t)*.22,-.06,luz,1,1,1,0,t,0,true);}
    for(const l of [-1,1]){pedra(p,l*.28,.064,.27,.37,.12,.44,pal[2],l*.2);tor(p,l*.28,.13,.27,.076,.014,luz,Math.PI/2,0,0,true);}
  }else if(modo==="altar-da-penumbra"){
    for(let i=0;i<3;i++)pedra(p,0,.12+i*.12,0,.73-i*.15,.13,.51-i*.08,pal[i]);
    lote(p,new T.CylinderGeometry(.255,.255,.045,24),0,.39,0,pal[2],1,1,1,Math.PI*.12);
    tor(p,0,.421,0,.22,.026,luz,Math.PI/2,0,0,true);
    for(const l of [-1,1]){
      const x=l*.43;
      lote(p,new T.CylinderGeometry(.08,.14,.57,6),x,.33,-.16,pal[2],1,1,1,0,rnd(l+9),l*.15);
      lote(p,new T.OctahedronGeometry(.12),x,.66,-.16,luz,.6,1,.6,0,0,l*.15,true);
      for(let i=0;i<3;i++)tor(p,x,.16+i*.11,-.16,.10,.01,metal,Math.PI/2);
    }
    for(let i=0;i<4;i++){const t=rnd(i+61)*Math.PI*2;roseta(p,.46*Math.cos(t),.035,.35*Math.sin(t),.10,false,i,true);}
  }else if(modo==="sino-entre-raizes"||modo==="sino-do-eclipse"){
    const h=.88,wood=modo==="sino-do-eclipse"?"#534961":madeira;
    for(const l of [-1,1]){
      const x=l*.37;
      const no=new T.Vector3(l*.32,h,-.07);
      haste(p,new T.Vector3(x,.035,-.16),no,.19,wood,.37);
      for(let i=0;i<3;i++){const t=i*2.4+l;haste(p,new T.Vector3(x,.16,-.16),new T.Vector3(x*.78+Math.cos(t)*.20,.018,-.16+Math.sin(t)*.21),.08,wood,.08);}
    }
    haste(p,new T.Vector3(-.37,h,-.07),new T.Vector3(.37,h,-.07),.14,wood);
    sinoDetalhado(p,0,.43,-.07,1.09,metal);
    tor(p,0,.79,-.07,.06,.019,metal);
    for(let i=0;i<5;i++){const t=i*2.39;junco(p,Math.cos(t)*.45,Math.sin(t)*.30,t);}
    if(modo==="sino-do-eclipse"){tor(p,0,.44,-.065,.29,.014,luz,0,0,0,true);for(const l of [-1,1])cristal(p,l*.46,.08,.20,.065,.24,l,"#a78bc0");}
  }else if(modo==="palafita-dos-juncos"){
    for(const x of [-.37,.37])for(const z of [-.28,.28])haste(p,new T.Vector3(x,.025,z),new T.Vector3(x,.43,z),.115,madeira,.43);
    for(let i=0;i<8;i++)tabua(p,(i-3.5)*.10,.44,0,.091,.64,i%2?"#9b7b52":"#7c5e43");
    for(let i=0;i<5;i++)tabua(p,-.43+i*.12,.34-i*.069,.36+i*.044,.12,.15,madeira,0,0,-.26);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.34,.46,-.28),new T.Vector3(l*.34,.79,-.28),.063,madeira);
      haste(p,new T.Vector3(l*.34,.79,-.28),new T.Vector3(0,1.02,-.28),.052,madeira);
    }
    for(let i=0;i<8;i++)tabua(p,-.25+i*.072,.86+Math.sin(i/7*Math.PI)*.12,-.15,.10,.45,i%2?"#706644":"#867653",0,0,(i-3.5)*-.12);
    for(const l of [-1,1])junco(p,l*.48,.23,3+l);
  }else if(modo==="farol-do-pantano"){
    const y=.94;
    for(const l of [-1,1])haste(p,new T.Vector3(l*.34,.03,.18),new T.Vector3(0,y,0),.16,madeira,.16);
    haste(p,new T.Vector3(0,.05,-.31),new T.Vector3(0,y,0),.16,madeira);
    tor(p,0,.62,0,.20,.026,metal,Math.PI/2);
    lote(p,new T.CylinderGeometry(.16,.13,.21,8),0,.83,0,"#d6d481",1,1,1,0,0,0,true);
    tor(p,0,.75,0,.19,.03,metal,Math.PI/2);
    lote(p,new T.ConeGeometry(.22,.19,7),0,1.02,0,"#67795b");
    for(let i=0;i<5;i++){const t=i*2.39;junco(p,Math.cos(t)*.45,Math.sin(t)*.30,t);}
  }else if(modo==="farol-dos-naufragos"){
    for(let i=0;i<6;i++){
      const r=.29-i*.02;for(let j=0;j<7;j++){const t=j*Math.PI*2/7;pedra(p,Math.cos(t)*r*.76,.12+i*.139,Math.sin(t)*r*.76,.20,.15,.18,pal[(i+j)%4],t);}
    }
    tor(p,0,.91,0,.23,.029,"#806e52",Math.PI/2);
    for(let i=0;i<5;i++){const t=i*2*Math.PI/5;haste(p,new T.Vector3(Math.cos(t)*.17,.91,Math.sin(t)*.17),new T.Vector3(Math.cos(t)*.17,1.17,Math.sin(t)*.17),.045,metal);}
    lote(p,new T.CylinderGeometry(.14,.14,.24,10),0,1.04,0,luz,1,1,1,0,0,0,true);
    lote(p,new T.ConeGeometry(.25,.23,9),0,1.29,0,"#587d77");
    for(const l of [-1,1]){tor(p,l*.43,.075,.18,.09,.026,"#8e7951",Math.PI/2);junco(p,l*.42,-.19,l+2,"#5d877d");}
  }else if(modo==="marinha-dos-sinos"){
    // Swamp bell suspended in the snapped ribs of a beached ship, not a generic recolour.
    for(const l of [-1,1]){
      const x=l*.41;
      for(let i=0;i<3;i++){
        const z=(i-1)*.18;
        haste(p,new T.Vector3(l*.17,.035,z),new T.Vector3(x,.30+i*.13,z),.14,madeira,.28);
        tabua(p,l*.30,.12+i*.07,z,.23,.16,i%2?"#a28b63":"#755b43",0,0,-l*.44);
      }
      haste(p,new T.Vector3(x,.03,-.21),new T.Vector3(l*.31,1.02,-.21),.13,madeira,.34);
      junco(p,l*.48,.20,l+5,"#597e63");
      tor(p,l*.38,.14,.26,.07,.02,"#997a54",Math.PI/2);
    }
    haste(p,new T.Vector3(-.33,1.02,-.21),new T.Vector3(.33,1.02,-.21),.13,madeira);
    sinoDetalhado(p,0,.56,-.18,1.25,"#b8a062");
    tor(p,0,.97,-.18,.061,.015,"#846e5f");
    for(let i=0;i<5;i++)tabua(p,(i-2)*.13,.10,.12,.12,.49,i%2?"#9a8660":"#766751");
    lote(p,esfera(),.36,.18,.15,"#d6c89c",.13,.13,.13);
  }else if(modo==="proa-esquecida"){
    // Hull cross-section with curved ribs, contrasting planks and broken keel.
    for(let i=0;i<5;i++){
      const z=-.31+i*.135,w=.38-i*.035;
      for(const l of [-1,1]){
        haste(p,new T.Vector3(l*.14,.04,z),new T.Vector3(l*w,.36+i*.07,z),.11,madeira,.36);
        for(let j=0;j<3;j++)tabua(p,l*(w-.07+j*.025),.17+j*.10+i*.065,z,.12,.16,j%2?"#977b53":"#74533b",0,0,-l*.38);
      }
      tabua(p,0,.086,z,2*w-.11,.12,"#b08b60");
    }
    haste(p,new T.Vector3(0,.10,.37),new T.Vector3(0,.76,.33),.145,madeira,.36);
    {
      haste(p,new T.Vector3(0,.23,-.16),new T.Vector3(0,1.06,-.17),.10,madeira,.35);
      const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.36,-.11);sh.lineTo(.26,-.48);sh.lineTo(.07,-.39);sh.lineTo(.00,-.48);sh.closePath();
      lote(p,new T.ShapeGeometry(sh),.025,1.02,-.16,"#d7c6a2",1,1,1,0,.48);
      haste(p,new T.Vector3(-.27,.98,-.17),new T.Vector3(.38,.98,-.17),.055,madeira);
    }
  }else{
    // Scallop-shell fan carved into a low tide stone altar.
    pedra(p,0,.10,0,.66,.12,.53,pal[2]);
    for(let i=0;i<7;i++){const t=(i-3)*.20;const o=new T.Vector3(Math.sin(t)*.45,.29+Math.cos(t)*.47,-.03);haste(p,new T.Vector3(0,.19,-.03),o,.20,pal[i%4],.4);}
    tor(p,0,.49,.11,.18,.018,metal);
    lote(p,esfera(),0,.50,.12,"#f5d5b5",.10,.10,.10,0,0,0,true);
    for(const l of [-1,1]){cristal(p,l*.44,.035,.20,.075,.25+rnd(4+l)*.21,l,"#80b7b2");junco(p,l*.47,-.16,5+l,"#6a9b84");}
  }
}
