import type {Elemento} from "./cartasLimiar.ts";
export type OrigemFusaoWilddraw="projetil"|"lamina"|"outro";
type Receita={id:SinergiaIdWilddraw;nome:string;cartas:readonly string[];elementos:readonly Elemento[];origem?:OrigemFusaoWilddraw;dano?:number;dotExtra?:number;geloExtra?:number;marca?:number;descricao:string};
/** Receitas próprias, com os IDs estáveis dos poderes. A combinação só
 * desperta no contato real do ataque, não na prévia nem na oferta de cartas. */
export const SINERGIAS_WILDDRAW=[
 {id:"choque-termico",nome:"Choque Térmico",cartas:["brasa","gelo"],elementos:["brasa","gelo"],dano:1.12,descricao:"O contraste de brasa e gelo aumenta em 12% o dano do golpe fusionado."},
 {id:"ignicao-celeste",nome:"Ignição Celeste",cartas:["brasa","raio"],elementos:["brasa","faísca"],dano:1.10,descricao:"A faísca intensifica a brasa: +10% no impacto e na força da corrente existente."},
 {id:"nevoa-ardente",nome:"Névoa Ardente",cartas:["brasa","veneno"],elementos:["brasa","névoa"],dotExtra:60,descricao:"O veneno em brasas prolonga a corrosão em um segundo."},
 {id:"cristal-ionico",nome:"Cristal Iônico",cartas:["gelo","raio"],elementos:["gelo","faísca"],geloExtra:18,descricao:"O gelo eletrizado prolonga a lentidão em 0,3 segundo, respeitando a resistência do alvo."},
 {id:"bruma-cristalina",nome:"Bruma Cristalina",cartas:["gelo","veneno"],elementos:["gelo","névoa"],dotExtra:45,descricao:"A névoa cristalizada prolonga a corrosão em 0,75 segundo."},
 {id:"tempestade-toxica",nome:"Tempestade Tóxica",cartas:["raio","veneno"],elementos:["faísca","névoa"],marca:90,descricao:"A corrente na névoa marca o alvo por 1,5 segundo para o próximo golpe."},
 {id:"lamina-selada",nome:"Lâmina Selada",cartas:["dança","escrita"],elementos:[],origem:"lamina",dano:1.12,descricao:"Uma lâmina que carrega uma infusão ganha 12% de dano no contato."},
 {id:"flecha-espelhada",nome:"Flecha Espelhada",cartas:["rompe","reflete"],elementos:[],origem:"projetil",dano:1.10,descricao:"Perfuração e ricochete combinam 10% de dano no contato do projétil."},
] as const satisfies readonly Receita[];
export type SinergiaIdWilddraw="choque-termico"|"ignicao-celeste"|"nevoa-ardente"|"cristal-ionico"|"bruma-cristalina"|"tempestade-toxica"|"lamina-selada"|"flecha-espelhada";
const fichas=new Map<string,Receita>(SINERGIAS_WILDDRAW.map(f=>[f.id,f]));
export function sinergiaWilddraw(id:unknown):Receita|undefined{return typeof id==="string"?fichas.get(id):undefined;}
export const COOLDOWN_FUSAO_WILDDRAW=90;
/** No máximo uma fusão por contato. Prioriza a combinação ainda não
 * demonstrada, sem RNG novo; a ordem de receitas é parte do contrato. */
export function escolherSinergiaWilddraw(cartas:readonly string[],elementos:readonly Elemento[],origem:OrigemFusaoWilddraw,conhecidas:readonly string[],geloDisponivel=true):Receita|undefined{
 const elegiveis=SINERGIAS_WILDDRAW.filter((f:Receita)=>f.cartas.every(c=>cartas.includes(c))&&f.elementos.every(el=>elementos.includes(el))&&(!f.geloExtra||geloDisponivel)&&(!f.origem||f.origem===origem)&&!(f.id==="lamina-selada"&&!elementos.length));
 return elegiveis.find(f=>!conhecidas.includes(f.id))??elegiveis[0];
}
export function descobertasSinergiasValidasWilddraw(valor:unknown):valor is SinergiaIdWilddraw[]{
 return Array.isArray(valor)&&valor.length<=SINERGIAS_WILDDRAW.length&&new Set(valor).size===valor.length&&valor.every(v=>!!sinergiaWilddraw(v));
}
