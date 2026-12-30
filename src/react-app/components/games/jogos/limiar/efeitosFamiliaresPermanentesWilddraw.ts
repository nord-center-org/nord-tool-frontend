import type {FamiliarIdWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
type P={x:number;y:number;z:number};
type Forma="folha"|"cristal"|"aro"|"gota"|"marca";
export type PecaEfeitoFamiliarPermanente= P&{forma:Forma;sx:number;sy:number;sz:number;giro:number;cor:string;op:number};
const TAU=Math.PI*2,clamp=(v:number)=>Math.max(0,Math.min(1,v));
export const DURACAO_EFEITO_FAMILIAR_PERMANENTE=.82;
export const COR_FAMILIAR_PERMANENTE:Record<FamiliarIdWilddraw,string>={"familiar-raposa-musgo":"#92d46b","familiar-coruja-geada":"#a9e7fb","familiar-gato-penumbra":"#ba9be5","familiar-sapo-sinos":"#e5d777","familiar-raia-mare":"#9ce2df","familiar-besouro-ambar":"#edbd65"};
/** Projétil de posição autoritativa. As folhas/refringências decoram apenas o trecho já percorrido. */
export function poseProjetilFamiliarPermanenteWilddraw(id:FamiliarIdWilddraw,p:{x:number;y:number;vx:number;vy:number},dist:number,tempo:number){
 const folha=id==="familiar-raposa-musgo",dx=p.vx/(Math.hypot(p.vx,p.vy)||1),dy=p.vy/(Math.hypot(p.vx,p.vy)||1),ang=Math.atan2(dy,dx),z=folha?.39:.46+.91*(1-clamp(dist/2.5));
 const a:PecaEfeitoFamiliarPermanente[]=[{forma:folha?"folha":"cristal",x:p.x,y:p.y,z,sx:folha?.20:.23,sy:.075,sz:.075,giro:ang,cor:COR_FAMILIAR_PERMANENTE[id],op:1}];
 for(let i=1;i<=4;i++){const d=Math.min(Math.max(0,dist),i*.11),lado=Math.sin(tempo*20+i*1.7)*.038*(1-i/5);a.push({forma:folha?"folha":"cristal",x:p.x-dx*d-dy*lado,y:p.y-dy*d+dx*lado,z:z+.027*Math.cos(i),sx:.10*(1-i/6),sy:.04,sz:.04,giro:ang+i*.2,cor:folha?"#c1e68c":"#d7f6ff",op:1-i/5});}return a;
}
/** Efeitos dos seis eventos do motor: sem dano ou alterações de estado aqui. */
export function poseEfeitoFamiliarPermanenteWilddraw(id:FamiliarIdWilddraw,o:P,a:P,idade:number,raio=.45):PecaEfeitoFamiliarPermanente[]{
 if(idade<0||idade>DURACAO_EFEITO_FAMILIAR_PERMANENTE)return [];
 const f=clamp(idade/DURACAO_EFEITO_FAMILIAR_PERMANENTE),op=(1-f)**.65,cor=COR_FAMILIAR_PERMANENTE[id],out:PecaEfeitoFamiliarPermanente[]=[];
 const add=(forma:Forma,x:number,y:number,z:number,sx:number,sy:number,sz:number,giro=0,c=cor)=>out.push({forma,x,y,z,sx,sy,sz,giro,cor:c,op});
 if(id==="familiar-raposa-musgo"||id==="familiar-coruja-geada"){
  const gelo=id==="familiar-coruja-geada";add("aro",a.x,a.y,.045,.16+f*.48,.16+f*.48,.025,0);
  for(let i=0;i<7;i++){const ag=TAU*i/7+f*.3,r=.12+f*.46;add(gelo?"cristal":"folha",a.x+Math.cos(ag)*r,a.y+Math.sin(ag)*r,.12+Math.sin(Math.PI*f)*.28,.08*op+.02,.052,.12*op+.02,ag,gelo?"#d7f8ff":"#d3eb8d");}
 }else if(id==="familiar-gato-penumbra"){
  // Traço de sombra parte do felino e fecha um losango de marca no alvo.
  for(let i=0;i<5;i++){const u=clamp(f*2-i*.13);add("gota",o.x+(a.x-o.x)*u,o.y+(a.y-o.y)*u,.26+.22*Math.sin(Math.PI*u),.075*op,.075*op,.055,0,"#896cb5");}
  for(let i=0;i<4;i++){const ag=Math.PI/4+i*Math.PI/2;add("marca",a.x+Math.cos(ag)*(.34+.12*f),a.y+Math.sin(ag)*(.34+.12*f),.065,.16,.055,.03,ag+Math.PI/2);}
 }else if(id==="familiar-sapo-sinos"){
  for(let i=0;i<6;i++){const u=clamp(f*1.7-i*.09);add("gota",o.x+(a.x-o.x)*u,o.y+(a.y-o.y)*u,.25+.26*Math.sin(u*Math.PI),.072,.072,.072,0,i%2?"#9ee2a0":cor);}
  add("aro",a.x,a.y,.055,.28+.43*f,.28+.43*f,.02);add("marca",a.x,a.y,.54+f*.36,.045,.15,.045,0,"#b5f2b0");add("marca",a.x,a.y,.54+f*.36,.15,.045,.045,0,"#b5f2b0");
 }else if(id==="familiar-raia-mare"){
  for(let k=0;k<3;k++){const u=clamp(f*1.6-k*.18),r=.22+Math.max(.8,raio)*u;add("aro",a.x,a.y,.06+k*.028,r,r*.82,.025,.48*k,k%2?"#d5f9e4":cor);}
  for(let i=0;i<8;i++){const ag=TAU*i/8+.2*f,r=.18+Math.max(.65,raio)*f;add("gota",a.x+Math.cos(ag)*r,a.y+Math.sin(ag)*r,.14+Math.sin(Math.PI*f)*.25,.07,.07,.10,ag,"#d5f9e4");}
 }else{
  add("aro",a.x,a.y,.035,.38+f*.28,.38+f*.28,.025);
  for(let i=0;i<6;i++){const ag=TAU*i/6+f*.18,r=.52+.08*Math.sin(f*Math.PI);add("cristal",a.x+Math.cos(ag)*r,a.y+Math.sin(ag)*r,.46+.16*Math.sin(f*Math.PI),.10,.058,.22,ag, i%2?"#ffe1a8":cor);}
 }
 return out;
}
