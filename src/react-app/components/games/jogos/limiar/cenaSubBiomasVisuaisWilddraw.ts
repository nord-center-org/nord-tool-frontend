import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";
import type { SubBiomaVisualWilddraw, LocalSubBiomaWilddraw } from "./subBiomasVisuaisWilddraw";
import { baseSolidaJardim } from "./barrancoJardimWilddraw";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import { pedrasJ, pedrasG, type Partes, folhaJ, folhaG, pendao, lote, esfera, cil, pedra, haste, roseta, cristal, paletasNovas } from "./primitivasSubBiomasWilddraw";
import { motivoNovo } from "./motivosSubBiomasMineraisWilddraw";

function montarMotivo(p:Partes,sub:SubBiomaVisualWilddraw,local:LocalSubBiomaWilddraw,a:(i:number)=>number){
  if(paletasNovas[sub.familia]){motivoNovo(p,sub,local,a);return;}
  const gelado=sub.familia==="geada"||sub.hibrido,pal=gelado?pedrasG:pedrasJ,verde=gelado?folhaG:folhaJ;
  const madeira=gelado?"#647e88":"#70513b",metal=gelado?"#809596":"#9e845c";
  const modo=sub.motivo,sec=local.secundario;
  const chanc=(n:number)=>a(n+(sec?96700:96100));
  const base=.12;
  // Plinto orgânico em duas camadas. A fundação acompanha a cota mais alta, e os pés
  // visuais alcançam a cota mais baixa calculada pelo chamador.
  lote(p,cil(.47,.53,12),0,.065,0,pal[2],1.32,.15,1.02,0,.18);
  for(let i=0;i<11;i++){const ang=i*Math.PI*2/11;pedra(p,Math.cos(ang)*.52,.12,Math.sin(ang)*.39,.21,.10,.21,pal[i%4],ang);}
  function pilar(x:number,z:number,h:number){pedra(p,x,.185,z,.22,.10,.24,pal[0]);
    for(let i=0;i<Math.ceil(h/.16);i++)pedra(p,x,.24+i*.153,z,.16,.16,.17,pal[(i+1)%4],chanc(i)*.09);
    pedra(p,x,.25+Math.ceil(h/.16)*.153,z,.26,.11,.25,pal[0]);}
  if(modo==="fonte-das-heras"||modo==="jardim-de-geada"){
    // Círculo de cisterna, borda recortada e água no fundo; a hera circunda sem repetir.
    for(let i=0;i<13;i++){const t=i*Math.PI*2/13;pedra(p,Math.cos(t)*.34,.29,Math.sin(t)*.32,.22,.27,.17,pal[i%4],-t);}
    lote(p,cil(.5,.5,24),0,.31,0,gelado?"#89bdcd":"#356f68",.59,.045,.56,0,0,0,gelado);
    lote(p,new T.TorusGeometry(.24,.045,8,26),0,.34,0,pal[0],1,1,1,Math.PI/2);
    if(sub.hibrido){
      for(let i=0;i<4;i++){const t=i*1.57;cristal(p,Math.cos(t)*.37,.22,Math.sin(t)*.34,.07,.32+chanc(i)*.26,t,"#8bd1d9");}
      for(let i=0;i<3;i++)roseta(p,-.43+i*.36,.12,.42,.16,true,i,true);
    }else{
      pilar(-.42,-.18,.62);pilar(.42,-.18,.62);
      haste(p,new T.Vector3(-.49,.92,-.18),new T.Vector3(.49,.92,-.18),.12,madeira);
      lote(p,new T.TorusGeometry(.18,.025,8,24),0,.72,-.15,metal,1,1,1,0,0,0);
      for(let i=0;i<7;i++){const t=i*.86;roseta(p,Math.cos(t)*.45,.18,Math.sin(t)*.37,.13,i%2===0,i,false);}
    }
  }else if(modo==="pomar-dos-selos"){
    // Altar de baixo relevo entre duas macieiras/pereiras de copa esculpida.
    pedra(p,0,.19,0,.47,.10,.43,pal[0]);pedra(p,0,.27,0,.31,.15,.29,pal[2]);pedra(p,0,.42,0,.39,.10,.34,pal[0]);
    lote(p,new T.TorusGeometry(.105,.019,6,15),0,.48,.0,metal,1,1,1,Math.PI/2);
    for(const [i,s] of [-1,1].entries()){
      const x=s*.42,z=-.11+chanc(i+2)*.22,h=.61+chanc(i+6)*.27;
      haste(p,new T.Vector3(x,.13,z),new T.Vector3(x+s*.04,h,z),.13,madeira,.34);
      for(let j=0;j<4;j++){const ang=j*2.399+i;
        const end=new T.Vector3(x+Math.cos(ang)*.17,h+.12+j*.02,z+Math.sin(ang)*.15);
        haste(p,new T.Vector3(x,h-.15,z),end,.068,madeira);lote(p,esfera(),end.x,end.y,end.z,verde[j%3],.235,.19,.22);
        lote(p,esfera(),end.x+.065,end.y-.09,end.z+.14,j%2?"#e1b16b":"#bd7852",.041,.047,.04);
      }
    }
  }else if(modo==="oratorio-das-frondas"){
    // Arco gótico de fiadas curvadas: pequeno vaso suspenso e frondas laterais.
    pilar(-.36,-.12,.44);pilar(.36,-.12,.44);
    for(let i=0;i<=10;i++){const t=i*Math.PI/10;pedra(p,Math.cos(t)*.36,.77+Math.sin(t)*.37,-.12,.17,.135,.20,pal[i%4],-t);}
    lote(p,new T.TorusGeometry(.15,.019,8,24),0,.73,-.1,metal);
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.085,0),new T.Vector2(.11,.055),new T.Vector2(.062,.145),new T.Vector2(.07,.16)],16),0,.54,-.1,metal);
    for(let i=0;i<5;i++){const x=(i-2)*.19;roseta(p,x,.17,.34,.16,i%2===0,i,false);}
  }else if(modo==="estufa-de-orvalho"){
    // Estufa circular em ferro patinado; cobertura em pétalas de gelo sem transparência problemática.
    const colunas=6;
    for(let i=0;i<colunas;i++){const ang=i*2*Math.PI/colunas,x=.39*Math.cos(ang),z=.32*Math.sin(ang);
      haste(p,new T.Vector3(x,.14,z),new T.Vector3(x,.73,z),.065,madeira);
      haste(p,new T.Vector3(x,.73,z),new T.Vector3(0,1.02,0),.05,metal);
      if(i%2===0){lote(p,esfera(),x,.59,z,"#b7dbe3",.09,.10,.09,0,0,0,true);}
    }
    lote(p,new T.TorusGeometry(.37,.024,7,24),0,.73,0,metal,1,1,.84,Math.PI/2);
    lote(p,new T.ConeGeometry(.37,.29,6,1,true),0,.87,0,"#86adbf",1,1,.82,0,.2,0);
    for(let i=0;i<5;i++){const t=i*2.399;roseta(p,Math.cos(t)*.23,.18,Math.sin(t)*.20,.16,true,i,true);}
  }else if(modo==="agulhas-de-cristal"){
    // A escarpa é um bosque mineral com cristais em alturas, facetas e grupos distintos.
    for(let i=0;i<6;i++){const t=i*2.399,dist=i===0?0:.23+chanc(i+4)*.12;
      cristal(p,Math.cos(t)*dist,.16,Math.sin(t)*dist,.09+chanc(i+10)*.07,(i===0?1.02:.37+chanc(i)*.52)*(sec?.8:1),t,"#8ac4cd");}
    for(let i=0;i<5;i++){const t=i*1.26;roseta(p,Math.cos(t)*.45,.13,Math.sin(t)*.34,.13,false,i,true);}
  }else{
    // Mirante glaciar: torre baixa de pedras, esfera leitosa calibrada num anel de latão frio.
    for(let i=0;i<4;i++){pedra(p,0,.23+i*.155,0,.46-i*.055,.16,.43-i*.053,pal[i%4],i*.125);}
    lote(p,cil(.5,.43,10),0,.78,0,metal,.38,.10,.38);
    lote(p,new T.TorusGeometry(.24,.027,8,30),0,1.07,0,metal,1,1,1,0,.4);
    lote(p,esfera(),0,1.07,0,"#bdebf2",.145,.145,.145,0,0,0,true);
    for(const s of [-1,1])cristal(p,s*.39,.14,.17,.08,.35+chanc(s+4)*.21,s,"#9ed3df");
  }
  // Vegetação baixa própria do sub-bioma, muda por semente; reposicionada se a margem for estreita.
  for(let i=0;i<3;i++){const t=chanc(70+i)*Math.PI*2;roseta(p,.52*Math.cos(t),base,.38*Math.sin(t),.10+chanc(77+i)*.10,false,i+Math.floor(chanc(85+i)*17),gelado);}
}
export function montarSubBiomaVisualWilddraw(campo:CampoPartidaWilddraw,sub:SubBiomaVisualWilddraw){
  const grupo=new T.Group();grupo.name="sub-bioma-visual-"+sub.motivo;grupo.userData={...sub};
  for(const loc of sub.locais){
    const grupoLocal=new T.Group(),partes:Partes={solidas:[],luz:[]};
    const cotas=[-loc.rx,0,loc.rx].flatMap(dx=>[-loc.ry,0,loc.ry].map(dy=>baseSolidaJardim(campo,loc.x+dx,loc.y+dy)));
    const baixo=Math.min(...cotas),alto=Math.max(...cotas);
    // Base apoiada em todos os pontos de amostragem e acompanha o desnível real;
    // não colocamos nenhum objeto em cima da área de jogo.
    grupoLocal.position.set((loc.x-X.x)/X.escala,alto+.015,(loc.y-X.y)/X.escala);
    grupoLocal.rotation.y=loc.giro;grupoLocal.scale.set(loc.escala,loc.escala,loc.escala*.67);
    const pal=paletasNovas[sub.familia]??(sub.familia==="geada"||sub.hibrido?pedrasG:pedrasJ);
    const z=(alto-baixo+.05)/loc.escala;
    if(paletasNovas[sub.familia]){
      for(let i=0;i<7;i++){const t=i*2.39;pedra(partes,Math.cos(t)*.28,-z*.5,Math.sin(t)*.21,.30,z+.11,.31,pal[i%4],t);}
    }else lote(partes,cil(.49,.54,12),0,-z*.5,0,pal[2],1.3,z+.09,1.03,0,.18);
    montarMotivo(partes,sub,loc,campo.acaso);
    for(const [geos,luz] of [[partes.solidas,false],[partes.luz,true]] as const){
      if(!geos.length)continue;
      const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());if(!geo)continue;
      const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:luz?.44:.78,metalness:luz?.05:.08,emissive:luz?pendao:"#000000",emissiveIntensity:luz?.19:0,side:T.DoubleSide});
      const m=new T.Mesh(geo,mat);m.name=luz?"reflexos-sub-bioma":"estrutura-sub-bioma";grupoLocal.add(m);
    }
    grupo.add(grupoLocal);
  }
  return grupo;
}
