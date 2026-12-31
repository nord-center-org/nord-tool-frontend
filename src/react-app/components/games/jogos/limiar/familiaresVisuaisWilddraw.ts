import { CARTA_LIMIAR } from "../../../../utils/games/cartasLimiar.ts";
import {poseMariposaRubra} from "./poderMariposaRubraWilddraw.ts";
import {poseMariposaDourada} from "./poderMariposaDouradaWilddraw.ts";
import {poseMariposaVioleta} from "./poderMariposaVioletaWilddraw.ts";
import {poseMariposaPolar} from "./poderMariposaPolarWilddraw.ts";
import {poseCoruja} from "./poderCorujaWilddraw.ts";
import {poseFaroleiro} from "./poderFaroleiroWilddraw.ts";
import {poseRegente} from "./poderRegenteWilddraw.ts";

/** Códigos públicos por slot adquirido. Identidade decorativa e origem não dependem de cartas privadas no espelho. */
export const FAMILIAIS_WILDDRAW={rubra:1,dourada:2,violeta:3,polar:4,coruja:5,faroleiro:6,regente:7} as const;
export type TipoFamiliarVisual=1|2|3|4|5|6|7;
const CARTA_FAMILIAR:Readonly<Record<string,TipoFamiliarVisual>>={pbrasa:1,praio:2,pveneno:3,pgelo:4,peteco:5,faroleiro:6};
export function estilosFamiliaresWilddraw(cartas:readonly string[],limite:number):TipoFamiliarVisual[]{
  const out:TipoFamiliarVisual[]=[];
  for(const id of cartas){
    const e=CARTA_LIMIAR[id]?.efeito;
    if(!e)continue;
    if(e.familiar&&out.length<limite)out.push(CARTA_FAMILIAR[id]??(e.familiar==="eco"?5:e.familiar==="prisma"?6:e.familiar==="brasa"?1:e.familiar==="faísca"?2:e.familiar==="névoa"?3:4));
    if(e.a?.familiarRei&&out.length<limite)out.push(7);
  }
  return out;
}
type Forma="esfera"|"cubo"|"cristal"|"asa"|"cone";
export type ParteFamiliarWilddraw={forma:Forma;x:number;y:number;z:number;sx:number;sy:number;sz:number;giro:number;cor:string};
type PeleFamiliar={cor:string;sec:string;luz:string;nome:string;duracao:number;forma:Forma};
const PELES:Record<TipoFamiliarVisual,PeleFamiliar>={
  1:{cor:"#ad392d",sec:"#ef7b37",luz:"#ffe0a0",nome:"Draco de brasa",duracao:.34,forma:"cone"},
  2:{cor:"#b28938",sec:"#46372c",luz:"#ffe9a1",nome:"Vespa solar",duracao:.25,forma:"cristal"},
  3:{cor:"#634b8c",sec:"#a887ba",luz:"#e1b8f9",nome:"Morcego da névoa",duracao:.37,forma:"esfera"},
  4:{cor:"#4d9fbf",sec:"#c8eeff",luz:"#edffff",nome:"Libélula polar",duracao:.31,forma:"cristal"},
  5:{cor:"#896347",sec:"#e6c8a0",luz:"#ffdd88",nome:"Coruja de eco",duracao:.39,forma:"esfera"},
  6:{cor:"#688866",sec:"#ceb66c",luz:"#f8edb8",nome:"Vaga-lume do prisma",duracao:.35,forma:"cristal"},
  7:{cor:"#478da8",sec:"#d6ad55",luz:"#d5fcff",nome:"Grifo de cristal",duracao:.40,forma:"cristal"},
};
const TIPO=(tipo:number):TipoFamiliarVisual=>Number.isInteger(tipo)&&tipo>=1&&tipo<=7?tipo as TipoFamiliarVisual:5;
const varianteDo=(indice:number,dono:number)=>((indice+Math.max(0,dono))%3+3)%3;
export function poseFamiliarWilddraw(tipo:number,tempo:number,passo:number,sinal:number|undefined,indice:number,idJogador=0){
  const tt=TIPO(tipo),p=PELES[tt],variante=varianteDo(indice,idJogador);
  const t=tempo,k=[poseMariposaRubra,poseMariposaDourada,poseMariposaVioleta,poseMariposaPolar,poseCoruja,poseFaroleiro,poseRegente][tt-1](t,passo,sinal,indice);
  const giro=k.a+(tt===2||tt===4||tt===6?-Math.PI/2:Math.PI/2),c=Math.cos(giro),s=Math.sin(giro);
  const f=sinal!==undefined&&passo>=sinal?Math.max(0,1-(passo-sinal)/20):0;
  const batida=Math.sin(t*(tt===2?24:tt===4?28:tt===3?13:16)+indice*.6),tamanho=[1,.92,1.08][variante];
  const partes:ParteFamiliarWilddraw[]=[];
  // Coordenadas relativas ao centro do familiar; três variantes mudam proporções e o detalhe terminal.
  function parte(forma:Forma,x:number,y:number,z:number,sx:number,sy:number,sz:number,cor:string,rot=0){
    partes.push({forma,x:(x*c-y*s)*tamanho,y:(x*s+y*c)*tamanho,z:z*tamanho,sx:sx*tamanho,sy:sy*tamanho,sz:sz*tamanho,giro:giro+rot,cor});
  }
  const asa=(l:number,x:number,larg:number,compr:number,z=.03,rot=.32,forma:Forma="asa")=>
    parte(forma,x,l*larg,z+batida*.065,compr,larg*.82,.035+.035*Math.abs(batida),p.sec,l*(rot+batida*.14));
  if(tt===1){
    // Draco: cabeça adiante, focinho, chifres, grandes asas de ponta, cauda flamejante.
    parte("esfera",0,0,0,.19,.11,.12,p.cor);parte("cristal",.22,0,.035,.14,.1,.13,p.sec);parte("cone",.34,0,.03,.10,.05,.05,p.luz);
    for(const l of [-1,1]){asa(l,-.06,.22+variante*.018,.19,.01,.53,"cristal");parte("cone",.16,l*.065,.13,.045,.035,.11,p.luz,l*.25);}
    parte("cone",-.24,0,-.02,.19,.055,.06,p.cor,Math.PI);parte(variante===1?"esfera":"cristal",-.43,0,.02,.09,.065,.1,p.luz);
  }else if(tt===2){
    // Inseto dourado de quatro asas rápidas, abdômen segmentado e ferrão.
    parte("esfera",.04,0,.015,.11,.11,.11,p.sec);parte("esfera",.18,0,.025,.095,.095,.075,p.cor);
    parte("esfera",-.17,0,0,.21,.13,.12,p.cor);parte("cubo",-.12,0,.07,.065,.12,.05,p.sec);parte("cone",-.37,0,-.005,.13,.055,.06,p.sec,Math.PI);
    for(const l of [-1,1]){asa(l,.01,.22,.12,.025,.35,"cristal");asa(l,-.12,.18,.11,.01,.75,"asa");}
    parte(variante===2?"esfera":"cristal",.24,0,.075,.055,.055,.05,p.luz);
  }else if(tt===3){
    // Morcego: orelhas pontudas, duas membranas largas com pontas dobradas.
    parte("esfera",0,0,0,.15,.105,.13,p.cor);parte("esfera",.12,0,.06,.105,.105,.105,"#453855");
    for(const l of [-1,1]){parte("cone",.12,l*.06,.17,.05,.04,.11,p.sec);asa(l,-.01,.25,.19,.02,.46,"cristal");parte("cristal",-.11,l*.39,.01+batida*.07,.10,.16,.025,p.cor,l*.5);}
    parte(variante===0?"cone":"cristal",-.20,0,-.02,.10,.07,.035,p.sec,Math.PI);parte("esfera",.205,0,.065,.028,.052,.028,p.luz);
  }else if(tt===4){
    // Libélula: corpo longo, quatro aletas de gelo estreitas, cauda de prismas.
    parte("cristal",.08,0,0,.15,.07,.075,p.cor);parte("esfera",.21,0,.04,.09,.085,.07,p.sec);
    parte("cristal",-.15,0,-.02,.27,.045,.06,p.cor);parte("cristal",-.40,0,-.03,.08,.045,.055,p.luz);
    for(const l of [-1,1]){asa(l,.07,.23+variante*.014,.13,.04,.82,"cristal");asa(l,-.08,.21,.12,.02,1.1,"cristal");}
    parte(variante===1?"esfera":"cristal",.24,0,.085,.045,.058,.045,p.luz);
  }else if(tt===5){
    // Coruja: peito claro, disco facial, olhos simétricos, plumas e penachos.
    parte("esfera",0,0,0,.17,.15,.22,p.cor);parte("esfera",.11,0,.035,.10,.12,.16,p.sec);
    parte("esfera",.11,0,.20,.13,.14,.12,p.cor);parte("esfera",.205,0,.20,.07,.12,.09,p.sec);
    for(const l of [-1,1]){parte("esfera",.25,l*.06,.22,.030,.035,.04,p.luz);asa(l,-.05,.19,.19,.035,.38,"asa");parte("cone",.09,l*.085,.31,.04,.042,.09,p.cor);}
    parte("cone",.29,0,.16,.065,.035,.035,p.luz);parte(variante===2?"cristal":"asa",-.21,0,-.08,.12,.10,.04,p.cor,Math.PI);
  }else if(tt===6){
    // Vaga-lume: lanterna abdominal luminosa, casco orgânico e antenas.
    parte("esfera",.05,0,.025,.13,.115,.11,p.cor);parte("esfera",.18,0,.045,.085,.085,.085,p.sec);
    parte("esfera",-.16,0,-.02,.18,.13,.14,p.luz);parte("cristal",-.15,0,.095,.14,.10,.055,p.sec);
    for(const l of [-1,1]){asa(l,.02,.21,.15,.035,.32,"asa");parte("cone",.22,l*.07,.13,.085,.025,.025,p.sec,l*.60);}
    parte(variante===0?"esfera":"cristal",-.30,0,-.02,.065,.065,.065,p.luz);
  }else{
    // Grifo: silhueta de ave e felino, bico, crista e asas prismáticas em lâminas.
    parte("esfera",-.035,0,0,.20,.12,.14,p.cor);parte("esfera",.17,0,.08,.12,.105,.11,p.cor);
    parte("cone",.31,0,.05,.12,.055,.045,p.sec);parte("cristal",.15,0,.22,.075,.075,.12,p.luz);
    for(const l of [-1,1]){asa(l,-.06,.24,.20,.045,.6,"cristal");parte("cristal",-.14,l*.36,.06+batida*.08,.115,.11,.06,p.sec,l*.7);parte("cone",.08,l*.09,.19,.055,.035,.08,p.sec);}
    parte(variante===1?"esfera":"cristal",-.30,0,-.025,.15,.05,.06,p.luz,Math.PI);
  }
  // Ataque move ligeiramente a cabeça/modelo, sem mudar alcance ou posição simulados.
  return {tipo:tt,nome:p.nome,variante,x:Math.cos(k.a)*k.r,y:Math.sin(k.a)*k.r,z:k.z+f*.06,giro,cor:p.cor,luz:p.luz,partes};
}
type PontoZ={x:number;y:number;z:number};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
/** Projétil puramente visual: nasce no familiar, segue o alvo do impacto real e deixa rastro curto. */
export function poseDisparoFamiliarWilddraw(tipo:number,origem:PontoZ,alvo:{x:number;y:number},idade:number){
  const tt=TIPO(tipo),pele=PELES[tt],u=clamp(idade/pele.duracao),vivo=idade>=0&&idade<=pele.duracao+.095;
  const arco=tt===3?.55:tt===5?.46:tt===7?.63:.30;
  const centro=(v:number):PontoZ=>({x:origem.x+(alvo.x-origem.x)*v,y:origem.y+(alvo.y-origem.y)*v,z:origem.z+(.25-origem.z)*v+arco*Math.sin(v*Math.PI)});
  const p=centro(u),giro=Math.atan2(alvo.y-origem.y,alvo.x-origem.x),op=idade<=pele.duracao?1:1-clamp((idade-pele.duracao)/.095);
  const particulas=Array.from({length:tt===2?3:5},(_,i)=>{
    const v=clamp(u-(i+1)*.065),q=centro(v);
    return {...q,tam:(tt===3?.115:.08)*(1-i*.12),op:op*(1-i*.16),cor:i%2===0?pele.luz:pele.sec,forma:pele.forma};
  });
  const segmentos=particulas.map((q,i)=>({de:i===0?p:particulas[i-1],ate:q,op:q.op,cor:q.cor}));
  return {tipo:tt,...p,giro,cor:pele.cor,luz:pele.luz,forma:pele.forma,raio:tt===3?.135:tt===7?.11:.082,op,vivo,fracao:u,impacto:u===1,duracao:pele.duracao,particulas,segmentos};
}
