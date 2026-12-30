import {CARTA_LIMIAR,COR_EL,type Atributos,type Elemento,type RaridadeLimiar} from "../../../../utils/games/cartasLimiar.ts";

/** Camada secundaria: nunca altera dano, RNG, area de colisao ou sinal de perigo. */
export type DestaqueVfxWilddraw={grau:1|2|3|4;forca:number;elemento?:Elemento;guardiao?:true};
export type DestaqueAtivoWilddraw=DestaqueVfxWilddraw & {x:number;y:number;t:number};
const limitar=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
export function raridadeFonteVfxWilddraw(cartas:readonly string[],atributos:readonly (keyof Atributos)[]):RaridadeLimiar{
 return cartas.reduce<RaridadeLimiar>((r,id)=>{
  const c=CARTA_LIMIAR[id];return c&&atributos.some(a=>!!c.efeito.a?.[a])?Math.max(r,c.raro) as RaridadeLimiar:r;
 },0);
}
export function criarDestaqueVfxWilddraw(dano:number,raridade:RaridadeLimiar,elemento?:Elemento,classe?:string):DestaqueVfxWilddraw|undefined{
 const guardiao=classe==="chefe"||classe==="subchefe";
 if(!Number.isFinite(dano)||dano<=0||(!guardiao&&classe!=="elite"&&raridade===0&&dano<45))return;
 const grau=guardiao?4:Math.max(raridade,classe==="elite"?2:1) as 1|2|3;
 return {grau,forca:limitar(dano,1,250),...(elemento&&Object.hasOwn(COR_EL,elemento)?{elemento}:{}),...(guardiao?{guardiao:true as const}:{})};
}
export function lerDestaqueVfxWilddraw(v:unknown):DestaqueVfxWilddraw|undefined{
 if(!v||typeof v!=="object")return;const a=v as DestaqueVfxWilddraw;
 if(![1,2,3,4].includes(a.grau)||!Number.isFinite(a.forca)||a.forca<1||a.forca>250||a.elemento!==undefined&&!Object.hasOwn(COR_EL,a.elemento)||a.guardiao!==undefined&&a.guardiao!==true||!!a.guardiao!==(a.grau===4))return;
 return {grau:a.grau,forca:a.forca,elemento:a.elemento,guardiao:a.guardiao};
}
const duracao=(a:DestaqueVfxWilddraw)=>a.guardiao?.95:.48+a.grau*.1;
export function chaveMapaDestaqueVfxWilddraw(e:{bioma:string;andar:number;andarCenario?:number;sementeTerreno?:number}){return e.bioma+":"+String(e.andarCenario??e.andar)+":"+String(e.sementeTerreno??"");}
export function criarRegistroDestaquesVfxWilddraw(){
 const ativos:DestaqueAtivoWilddraw[]=[];let mapa="",passo=-1;
 function limpar(){ativos.length=0;mapa="";passo=-1;}
 return {ativos,limpar,sincronizar(e:{bioma:string;andar:number;andarCenario?:number;sementeTerreno?:number;passo:number}){
  const atual=chaveMapaDestaqueVfxWilddraw(e);if(mapa!==atual||e.passo<passo)limpar();mapa=atual;passo=e.passo;
 },capturar(ev:{tipo:string;x:number;y:number;destaqueVfx?:unknown;destaqueVfxMapa?:string}){
  const v=lerDestaqueVfxWilddraw(ev.destaqueVfx);
  if(!v||ev.destaqueVfxMapa!==undefined&&ev.destaqueVfxMapa!==mapa||!["impacto","abate"].includes(ev.tipo)||!Number.isFinite(ev.x)||!Number.isFinite(ev.y)||ev.x<0||ev.x>28||ev.y<0||ev.y>18)return;
  if(ativos.some(a=>a.grau===v.grau&&a.elemento===v.elemento&&a.t<.12&&Math.hypot(a.x-ev.x,a.y-ev.y)<.18))return;
  if(ativos.length>=24){const i=ativos.findIndex(a=>a.grau<v.grau);if(i<0)return;ativos.splice(i,1);}
  ativos.push({...v,x:ev.x,y:ev.y,t:0});
 },avancar(dt:number){for(let i=ativos.length-1;i>=0;i--)if((ativos[i].t+=Math.max(0,dt))>=duracao(ativos[i]))ativos.splice(i,1);}};
}
/** Prioridade deterministica para os raros/guardioes, sem cortar os efeitos principais. */
export function destaquesVisiveisWilddraw(ativos:readonly DestaqueAtivoWilddraw[],nivel:number){
 return [...ativos].filter(a=>a.t<duracao(a)).sort((a,b)=>b.grau-a.grau||b.forca-a.forca||b.t-a.t).slice(0,nivel>=2?2:nivel===1?4:6);
}
export function poseDestaqueVfxWilddraw(a:DestaqueAtivoWilddraw,nivel:number){
 const f=limitar(a.t/duracao(a),0,1),op=(1-f)**1.5,escala=limitar(Math.sqrt(a.forca/26),.65,1.6)*(a.guardiao?1.3:1);
 const cor=a.elemento?COR_EL[a.elemento]:a.guardiao?"#e8c384":"#cebcf0",raio=escala*(.25+.88*(1-(1-f)**3));
 const n=nivel>=2?4:nivel===1?6:8+a.grau;
 const pecas=Array.from({length:n},(_,i)=>{
  const ang=i*2*Math.PI/n+.3,dist=raio*(a.elemento==="faísca"&&i%2?.66:1),z=a.elemento==="névoa"?.09:a.elemento==="brasa"?.12+.52*f:a.elemento==="gelo"?.09+.18*Math.sin(f*Math.PI):.12+.2*Math.sin(f*Math.PI);
  return {x:Math.cos(ang)*dist,y:Math.sin(ang)*dist,z,ang,tam:op*escala*(a.elemento==="gelo"?.085:.06),altura:a.elemento==="gelo"?2.6:a.elemento==="brasa"?1.6:1};
 });
 return {cor,op,raio,pecas,anelSecundario:a.grau>=3&&nivel<2?raio*.72:0};
}
