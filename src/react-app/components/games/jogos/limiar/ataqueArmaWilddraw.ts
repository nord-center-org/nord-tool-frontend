import {armaFantasiaValida,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
export type AtaqueArmaWilddraw={arma:ArmaFantasiaWilddraw;inicio:number;impacto:number;fim:number;resolvido:boolean};
type PerfilFase={preparo:number;min:number;gesto:"estocada"|"corte"|"esmagar"|"disparo"|"magia"|"giro"|"arremesso"};
export const FASES_ARMAS_WILDDRAW:Readonly<Record<ArmaFantasiaWilddraw,PerfilFase>>={
 arco:{preparo:.36,min:3,gesto:"disparo"},
 besta:{preparo:.39,min:5,gesto:"disparo"},
 cajado:{preparo:.45,min:6,gesto:"magia"},
 "espada-curta":{preparo:.32,min:4,gesto:"corte"},
 varinha:{preparo:.26,min:3,gesto:"magia"},
 funda:{preparo:.52,min:6,gesto:"giro"},
 arremesso:{preparo:.30,min:3,gesto:"arremesso"},
 adaga:{preparo:.20,min:2,gesto:"estocada"},
 "espada-pesada":{preparo:.54,min:8,gesto:"corte"},
 machado:{preparo:.43,min:6,gesto:"corte"},
 "machado-pesado":{preparo:.56,min:9,gesto:"corte"},
 martelo:{preparo:.47,min:7,gesto:"esmagar"},
 "martelo-pesado":{preparo:.61,min:10,gesto:"esmagar"},
 lanca:{preparo:.35,min:5,gesto:"estocada"},
};
const inteiro=(n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0&&n<=0x7fffffff;
export function ataqueArmaValidoWilddraw(v:unknown):boolean{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;const a=v as AtaqueArmaWilddraw;
 return armaFantasiaValida(a.arma)&&a.arma!=="arco"&&inteiro(a.inicio)&&inteiro(a.impacto)&&inteiro(a.fim)&&a.impacto>a.inicio&&a.fim>a.impacto&&a.fim-a.inicio<=180&&typeof a.resolvido==="boolean";
}
export function iniciarAtaqueArmaWilddraw(arma:ArmaFantasiaWilddraw,passo:number,intervalo:number):AtaqueArmaWilddraw{
 const f=FASES_ARMAS_WILDDRAW[arma],dur=Math.min(180,Math.max(f.min+3,Math.round(intervalo))),preparo=Math.max(f.min,Math.min(dur-2,Math.round(dur*f.preparo)));
 return {arma,inicio:passo,impacto:passo+preparo,fim:passo+dur,resolvido:false};
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function amostrarAtaqueArmaWilddraw(arma:ArmaFantasiaWilddraw,ataque:AtaqueArmaWilddraw|undefined,passo:number){
 if(!ataque||ataque.arma!==arma)return {fase:1,impacto:FASES_ARMAS_WILDDRAW[arma].preparo,ativo:false};
 const dur=Math.max(1,ataque.fim-ataque.inicio);
 return {fase:clamp((passo-ataque.inicio)/dur),impacto:(ataque.impacto-ataque.inicio)/dur,ativo:passo>=ataque.inicio&&passo<ataque.fim};
}

/** Escala visual limitada pelo dano efetivo, sem mudar hitbox, RNG ou cadencia.
 * Quadros legados sem valor mantem exatamente o efeito anterior. */
export function escalaImpactoArmaWilddraw(dano?:number){
 return typeof dano==="number"&&Number.isFinite(dano)&&dano>=0?Math.max(.62,Math.min(1.65,Math.sqrt(dano/18))):1;
}
/** Trilhas curtas de contato em coordenadas do campo, sem alterar hitbox. */
export function trilhasContatoArmaWilddraw(arma:ArmaFantasiaWilddraw,origem:{x:number;y:number},alvo:{x:number;y:number},tempo:number,dano?:number){
 const fase=clamp(tempo/.24),op=(1-fase)**2;if(op<.015)return [];
 const dx=alvo.x-origem.x,dy=alvo.y-origem.y,ang=Math.atan2(dy,dx),gesto=FASES_ARMAS_WILDDRAW[arma].gesto,pesada=arma.includes("pesad");
 const ponto=(a:number,r:number,z:number)=>({x:alvo.x+Math.cos(a)*r,y:alvo.y+Math.sin(a)*r,z});
 const cor=gesto==="esmagar"?"#fac284":gesto==="estocada"?"#fff3bf":"#ccedf2";
 const segmentos:{de:{x:number;y:number;z:number};ate:{x:number;y:number;z:number};raio:number;cor:string}[]=[];
 if(gesto==="esmagar"){
  for(let i=0;i<10;i++){const a=i*Math.PI/5,r=(pesada?.62:.38)*(.25+fase*.85);segmentos.push({de:ponto(a,r*.25,.045),ate:ponto(a,r,.055+op*.07),raio:.030*op,cor});}
 }else if(gesto==="estocada"){
  for(let i=-1;i<=1;i++){const a=ang+i*.14;segmentos.push({de:ponto(a,-(arma==="lanca"?.65:.30),.32),ate:ponto(a,.20+fase*.12,.32),raio:(i===0?.04:.016)*op,cor});}
 }else{
  const r=(pesada?.68:.44)*(.90+fase*.16),abertura=arma.includes("machado")?1.0:1.35;
  for(let i=0;i<12;i++){const a=ang-abertura+2*abertura*i/12,b=ang-abertura+2*abertura*(i+1)/12;segmentos.push({de:ponto(a,r,.30+.1*Math.sin(a-ang)),ate:ponto(b,r,.30+.1*Math.sin(b-ang)),raio:.043*op*Math.sin(Math.PI*(i+.5)/12),cor});}
 }
 const escala=escalaImpactoArmaWilddraw(dano);
 if(escala===1)return segmentos;
 const escalar=(p:{x:number;y:number;z:number})=>({...p,x:alvo.x+(p.x-alvo.x)*escala,y:alvo.y+(p.y-alvo.y)*escala});
 return segmentos.map(s=>({...s,de:escalar(s.de),ate:escalar(s.ate),raio:s.raio*Math.sqrt(escala)}));
}
