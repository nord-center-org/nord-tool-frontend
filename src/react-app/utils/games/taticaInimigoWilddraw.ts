export { type ReforcoInimigoWilddraw, type EstadoTaticoWilddraw } from "./contratosTaticaInimigoWilddraw.ts";
import { type ReforcoInimigoWilddraw, type EstadoTaticoWilddraw } from "./contratosTaticaInimigoWilddraw.ts";
import type {EstadoLimiar,MonstroLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import {fichaDaPartida} from "../../components/games/jogos/limiar/identidadeMobWilddraw.ts";

type Avanco="direto"|"flanco"|"bote";
type Guarda="escudo"|"intercepta"|"muralha";

type Familia={simples:readonly [Avanco,Avanco,Avanco];fortes:readonly [Guarda,Guarda,Guarda];reforco:ReforcoInimigoWilddraw;alcance:number;ritmo:number;lado:number};
const fam=(simples:Familia["simples"],fortes:Familia["fortes"],reforco:ReforcoInimigoWilddraw,alcance:number,ritmo:number,lado:number):Familia=>({simples,fortes,reforco,alcance,ritmo,lado});
export const TATICAS_FAMILIAS_WILDDRAW:Record<string,Familia>={
 jardim:fam(["direto","flanco","bote"],["muralha","intercepta","escudo"],"resistencia",3.3,180,1),
 geada:fam(["bote","direto","flanco"],["escudo","muralha","intercepta"],"velocidade",3.7,192,-1),
 eclipse:fam(["flanco","bote","direto"],["intercepta","escudo","muralha"],"forca",3.4,168,1),
 "brejo-sinos":fam(["bote","flanco","direto"],["escudo","intercepta","muralha"],"velocidade",3.1,188,-1),
 "costa-afundada":fam(["flanco","direto","bote"],["muralha","escudo","intercepta"],"resistencia",3.8,196,1),
 "mina-ambar":fam(["direto","bote","flanco"],["intercepta","muralha","escudo"],"forca",3.2,186,-1),
 "desfiladeiro-sal":fam(["bote","direto","flanco"],["muralha","intercepta","escudo"],"resistencia",3.5,204,1),
 "forja-submersa":fam(["direto","flanco","bote"],["intercepta","escudo","muralha"],"forca",3.1,176,-1),
 "picos-vidro":fam(["flanco","bote","direto"],["escudo","muralha","intercepta"],"velocidade",3.6,174,1),
 "deserto-cinza":fam(["bote","flanco","direto"],["muralha","escudo","intercepta"],"resistencia",3.2,190,-1),
 "falesias-cobre":fam(["flanco","direto","bote"],["intercepta","muralha","escudo"],"forca",3.6,182,1),
 "biblioteca-viva":fam(["direto","bote","flanco"],["escudo","intercepta","muralha"],"resistencia",3.8,198,-1),
 "campo-esporos":fam(["bote","direto","flanco"],["escudo","muralha","intercepta"],"velocidade",3.3,184,1),
 "bosque-invertido":fam(["flanco","bote","direto"],["muralha","intercepta","escudo"],"forca",3.4,172,-1),
 "bastilha-trovao":fam(["direto","flanco","bote"],["intercepta","escudo","muralha"],"velocidade",3.7,170,1),
 "recife-madreperola":fam(["bote","flanco","direto"],["escudo","intercepta","muralha"],"resistencia",3.9,202,-1),
 "salao-espelhos":fam(["flanco","direto","bote"],["muralha","escudo","intercepta"],"forca",3.5,178,1),
 "pomar-celeste":fam(["direto","bote","flanco"],["intercepta","muralha","escudo"],"velocidade",3.5,194,-1),
 "vale-ossadas":fam(["bote","direto","flanco"],["muralha","intercepta","escudo"],"resistencia",3.6,200,1),
 "cratera-rubra":fam(["flanco","bote","direto"],["escudo","muralha","intercepta"],"forca",3.3,166,-1)
};
export const taticasAtivasWilddraw=(e:EstadoLimiar)=>!!e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)&&e.jogadores.some(j=>!j.bot);
export function perfilTaticoInimigoWilddraw(bioma:string,m:Pick<MonstroLimiar,"id"|"tipo"|"classe"|"variante">){
 const familia=TATICAS_FAMILIAS_WILDDRAW[bioma]??TATICAS_FAMILIAS_WILDDRAW.jardim,classe=m.classe??(m.tipo==="muda"?"simples":m.tipo==="vigia"?"distancia":m.tipo==="colosso"?"chefe":"forte");
 const ficha=fichaDaPartida(bioma as Parameters<typeof fichaDaPartida>[0],m.tipo,m.id,classe,m.variante);
 const variante=(m.variante??0)%3,porte=ficha.porte??1;
 return {id:ficha.id,classe,estilo:classe==="simples"?familia.simples[variante]:classe==="forte"?familia.fortes[variante]:classe==="distancia"?"distancia":classe==="suporte"?"suporte":classe==="elite"?"elite":"guardiao",familia,porte,flutua:!!ficha.flutua};
}
const d=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const unidade=(a:Ponto,b:Ponto)=>{const r=d(a,b)||1;return {x:(b.x-a.x)/r,y:(b.y-a.y)/r};};
const vivo=(m:MonstroLimiar)=>m.vida>0;
const fragil=(m:MonstroLimiar)=>m.classe==="simples"||m.classe==="distancia"||m.classe==="suporte";
export function reforcoAtivoWilddraw(m:MonstroLimiar,passo:number){return m.taticaV1?.ate!==undefined&&m.taticaV1.ate>passo?m.taticaV1.reforco:undefined;}
export function fatoresReforcoInimigoWilddraw(m:MonstroLimiar,passo:number){
 const p=reforcoAtivoWilddraw(m,passo);return {movimento:p==="velocidade"?1.16:1,dano:p==="forca"?1.15:1,recebido:p==="resistencia"?.84:1};
}
export function validarTaticaQuadroWilddraw(t:unknown):boolean{
 if(t===undefined)return true;if(!t||typeof t!=="object")return false;const v=t as EstadoTaticoWilddraw;
 const natural=(n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0&&n<=0x7fffffff;
 return (v.guarda===undefined||natural(v.guarda))&&(v.pulso===undefined||natural(v.pulso))&&(v.reforco===undefined?v.ate===undefined:([ "velocidade","resistencia","forca"].includes(v.reforco)&&natural(v.ate)));
}
type Plano={destino?:Ponto;velocidade:number;parada?:number;retirar?:boolean;guarda?:number;distancia?:number};
export type EsquadraoWilddraw=Map<number,Plano>;
/** Índice espacial construído uma vez por passo; sem varrer a horda inteira
 * para cada criatura e sem RNG extra (replay casual determinístico). */
export function planejarEsquadraoWilddraw(e:EstadoLimiar):EsquadraoWilddraw{
 const planos:EsquadraoWilddraw=new Map();if(!taticasAtivasWilddraw(e))return planos;
 const vivos=e.monstros.filter(vivo),celula=4,grade=new Map<string,MonstroLimiar[]>();
 const key=(x:number,y:number)=>x+":"+y;
 for(const m of vivos){const k=key(Math.floor(m.x/celula),Math.floor(m.y/celula)),lista=grade.get(k)??[];lista.push(m);grade.set(k,lista);}
 const perto=(m:MonstroLimiar,r:number)=>{const ix=Math.floor(m.x/celula),iy=Math.floor(m.y/celula),n=Math.ceil(r/celula),lista:MonstroLimiar[]=[];for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++)for(const a of grade.get(key(ix+x,iy+y))??[])if(a!==m&&d(a,m)<=r)lista.push(a);return lista.sort((a,b)=>d(a,m)-d(b,m)||a.id-b.id);};
 const jogadores=e.jogadores.filter(j=>j.hp>0);
 for(const m of vivos){
  const p=perfilTaticoInimigoWilddraw(e.bioma,m),f=p.familia,alvo=jogadores.reduce<typeof jogadores[number]|undefined>((a,b)=>!a||d(m,b)<d(m,a)?b:a,undefined);if(!alvo)continue;
  const dist=d(m,alvo),vet=unidade(m,alvo),lado=(m.id%2?1:-1)*f.lado;
  if(m.taticaV1?.ate!==undefined&&m.taticaV1.ate<=e.passo){delete m.taticaV1.reforco;delete m.taticaV1.ate;}
  if(m.taticaV1?.guarda!==undefined)delete m.taticaV1.guarda;
  const plano:Plano={velocidade:1};planos.set(m.id,plano);
  if(p.classe==="simples"||p.classe==="elite"){
   if(p.estilo==="flanco"||p.estilo==="elite"){if(dist>2.5){plano.destino={x:alvo.x-vet.y*lado*(p.classe==="elite"?1.55:1.15),y:alvo.y+vet.x*lado*(p.classe==="elite"?1.55:1.15)};plano.velocidade=.98;}}
   else if(p.estilo==="bote"&&dist>1.8){const f=(e.passo+m.id*17)%96;plano.velocidade=f<15?.65:f<39?1.19:1;}
  }else if(p.classe==="forte"){
   const aliados=perto(m,4.8).filter(a=>fragil(a)&&d(a,alvo)>1.2);
   const protegido=aliados.sort((a,b)=>{const pri=(v:MonstroLimiar)=>v.classe==="suporte"?0:v.classe==="distancia"?1:2;return pri(a)-pri(b)||d(m,a)-d(m,b)||a.id-b.id;})[0];
   if(protegido&&dist>1.4){const u=unidade(protegido,alvo),r=p.estilo==="intercepta"?1.4:p.estilo==="muralha"?1.12:.92,l=p.estilo==="muralha"?lado*.48:0;plano.destino={x:protegido.x+u.x*r-u.y*l,y:protegido.y+u.y*r+u.x*l};plano.parada=.21;plano.velocidade=p.estilo==="intercepta"?1.08:.91;plano.guarda=protegido.id;(m.taticaV1??={}).guarda=protegido.id;}
  }else if(p.classe==="distancia"||p.classe==="suporte"){
   const faixa=p.classe==="suporte"?4.7:4.4+(f.alcance-3.4)*.6;plano.distancia=faixa;
   if(dist<faixa-1.05){plano.destino={x:m.x-vet.x*1.1-vet.y*lado*.45,y:m.y-vet.y*1.1+vet.x*lado*.45};plano.retirar=true;}
   else if(p.classe==="suporte"){const forte=perto(m,f.alcance+1.3).find(a=>a.classe==="forte"||a.classe==="elite");
     if(forte&&d(forte,alvo)<dist&&d(m,forte)>1.65){const u=unidade(alvo,forte);plano.destino={x:forte.x+u.x*1.55,y:forte.y+u.y*1.55};plano.parada=.5;}}
   if(p.classe==="suporte"&&m.frio<=e.passo&&(e.passo+m.id*31)%f.ritmo===0){
     const aliados=perto(m,f.alcance).filter(a=>a.classe!=="suporte"&&a.classe!=="chefe"&&a.classe!=="subchefe").slice(0,5);
     if(aliados.length){(m.taticaV1??={}).pulso=e.passo;for(const a of aliados){if(reforcoAtivoWilddraw(a,e.passo))continue;const t=a.taticaV1??={};t.reforco=f.reforco;t.ate=e.passo+90;}}
   }
  }
 }
 return planos;
}

/** A proteção exige o guardião realmente entre a ameaça e seu protegido;
 * um aliado do outro lado do campo não fornece redução invisível. */
export function protecaoEsquadraoWilddraw(e:EstadoLimiar,m:MonstroLimiar,ameaça:Ponto){
 if(!taticasAtivasWilddraw(e)||!fragil(m))return 1;
 const u=unidade(m,ameaça);
 return e.monstros.some(g=>g.vida>0&&g.classe==="forte"&&g.taticaV1?.guarda===m.id&&d(g,m)<1.65&&(g.x-m.x)*u.x+(g.y-m.y)*u.y>.36&&Math.abs((g.x-m.x)*u.y-(g.y-m.y)*u.x)<.74)?.82:1;
}
