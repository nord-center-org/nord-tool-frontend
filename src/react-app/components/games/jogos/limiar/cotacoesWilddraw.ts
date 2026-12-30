import {ofertaLojaWilddraw,periodoLojaValido,periodoLojaWilddraw,ofertaEventoLojaWilddraw,edicaoBazarCristalinoWilddraw} from "./catalogoLojaWilddraw.ts";
import {produtoCristalinoWilddraw} from "./catalogoCristalinoWilddraw.ts";
import {ofertaFamiliarPermanenteWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {MATERIAIS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import {mercadoresWilddraw,type AcessoMercadorWilddraw} from "./mercadoresWilddraw.ts";
export type MoedaCotacaoWilddraw="moedas"|"diamantes";
export type TierReputacaoWilddraw=0|1|2|3;
export type CotacaoWilddraw={v:2;conta:number;produto:string;dia:string;moeda:MoedaCotacaoWilddraw;base:number;tier:TierReputacaoWilddraw;percentual:number;especial?:string;evento?:string;final:number};
type Categoria="loja"|"bazar"|"oficina"|"familiares";
type Base={valor:number;categoria:Categoria;bioma?:string};
type S=Pick<Storage,"getItem"|"setItem">;
/** Valores v2 congelados: equipamento comum = 75 + ajuste fixo de slot;
 * incomum regional = 185; raro cristalino = 8 + ajuste de anel. Não usar
 * atributos, preço dinâmico de loot ou valores submetidos pelo comprador. */
const AJUSTES_COMUM:Readonly<Record<string,number>>={"arco-freixo":15,"capuz-linho":-20,"gibao-couro":25,"luvas-costura":-10,"calcas-viagem":-15,"botas-vereda":-10,"manto-viajante":-5};
export function baseCotacaoWilddraw(produto:string,moeda:MoedaCotacaoWilddraw):Base|undefined{
 const cristal=produtoCristalinoWilddraw(produto);
 if(cristal){const valor=cristal.tipo==="equipamento"?8+(produto==="anel-estrela-cinzenta"?1:0):({"cosmetico-manto-aurora":3,"cosmetico-aureola-lunar":4,"cosmetico-selo-festival":5} as Record<string,number>)[produto];return moeda==="diamantes"&&valor?{valor,categoria:"bazar"}:undefined;}
 if((MATERIAIS_FORJA_REGIONAIS_WILDDRAW as readonly string[]).includes(produto)){
  const sucata=produto==="sucata-comum";
  return {valor:moeda==="diamantes"?(sucata?1:2):(sucata?24:40),categoria:"oficina",...(!sucata?{bioma:produto.slice(10)}:{})};
 }
 if(moeda!=="moedas")return undefined;
 const familiar=ofertaFamiliarPermanenteWilddraw(produto);
 if(familiar)return {valor:produto===familiar.familiar.id?180:120,categoria:"familiares",bioma:familiar.familiar.bioma};
 const o=ofertaLojaWilddraw(produto);if(!o)return undefined;
 if(o.tipo==="material")return {valor:30,categoria:"loja"};
 if("bioma" in o)return {valor:185,categoria:"loja",bioma:o.bioma};
 if("arsenal" in o)return {valor:o.preco,categoria:"loja"};
 if(Object.prototype.hasOwnProperty.call(AJUSTES_COMUM,produto))return {valor:75+AJUSTES_COMUM[produto],categoria:"loja"};
 return undefined;
}
export function tierReputacaoWilddraw(a:AcessoMercadorWilddraw|undefined):TierReputacaoWilddraw{
 if(!a?.liberado||!a.descoberto)return 0;
 return a.capitulos>=3||a.marcas>=9?3:a.capitulos>=2||a.marcas>=6?2:1;
}
/** Lista v2 imutável: expansão futura de catálogos não desloca promoções históricas. */
const ROTACOES:Readonly<Record<Categoria,readonly string[]>>={
 loja:["arco-freixo","capuz-linho","gibao-couro","luvas-costura","calcas-viagem","botas-vereda","manto-viajante","madeira-freixo","fio-linho"],
 bazar:["cosmetico-manto-aurora","cosmetico-aureola-lunar","amuleto-orvalho-cristalino","anel-estrela-cinzenta"],
 oficina:["sucata-comum","fragmento:jardim","fragmento:geada","fragmento:eclipse","fragmento:brejo-sinos","fragmento:costa-afundada","fragmento:mina-ambar","fragmento:desfiladeiro-sal","fragmento:forja-submersa","fragmento:picos-vidro","fragmento:deserto-cinza","fragmento:falesias-cobre","fragmento:biblioteca-viva","fragmento:campo-esporos","fragmento:bosque-invertido","fragmento:bastilha-trovao","fragmento:recife-madreperola","fragmento:salao-espelhos","fragmento:pomar-celeste","fragmento:vale-ossadas","fragmento:cratera-rubra"],
 familiares:["familiar-raposa-musgo","equip-raposa-musgo","familiar-coruja-geada","equip-coruja-geada","familiar-gato-penumbra","equip-gato-penumbra","familiar-sapo-sinos","equip-sapo-sinos","familiar-raia-mare","equip-raia-mare","familiar-besouro-ambar","equip-besouro-ambar"],
};
function rotacao(categoria:Categoria,dia:string){
 const ids=ROTACOES[categoria],d=Math.floor(Date.parse(dia+"T00:00:00Z")/86400000);
 return ids[((d%ids.length)+ids.length)%ids.length];
}
function especialHistorico(produto:string,categoria:Categoria,dia:string,tier:TierReputacaoWilddraw,evento?:string){
 if(evento!==undefined){
  if(typeof evento!=="string"||!evento)return null;
  if(categoria==="loja"&&ofertaEventoLojaWilddraw(dia,evento,produto))return evento;
  if(categoria==="bazar"&&produtoCristalinoWilddraw(produto)?.calendario&&evento===edicaoBazarCristalinoWilddraw(dia))return evento;
  return null;
 }
 if(categoria==="bazar"&&produtoCristalinoWilddraw(produto)?.calendario)return null;
 // Diário disponível para viajantes conhecidos; o evento oficial é aberto.
 return tier>0&&rotacao(categoria,dia)===produto?"diaria:"+dia:undefined;
}
function montar(conta:number,produto:string,moeda:MoedaCotacaoWilddraw,dia:string,tier:TierReputacaoWilddraw,evento?:string):CotacaoWilddraw|undefined{
 if(!Number.isSafeInteger(conta)||conta<=0||!periodoLojaValido(dia)||!Number.isInteger(tier)||tier<0||tier>3)return;
 const b=baseCotacaoWilddraw(produto,moeda);if(!b)return;
 const especial=especialHistorico(produto,b.categoria,dia,tier,evento);if(especial===null)return;
 const percentual=Math.min(25,tier*5+(especial?10:0)),final=Math.max(1,Math.ceil(b.valor*(100-percentual)/100));
 return {v:2,conta,produto,dia,moeda,base:b.valor,tier,percentual,...(especial?{especial}:{}),...(evento?{evento}:{}),final};
}
/** Um leitor de reputação por tela, não por cada oferta. O lock cria outra
 * cotação imediatamente antes de gravar, independente deste cache de render. */
export function criarCotadorWilddraw(conta:number|undefined,agora:Date,s:S|undefined){
 const dia=periodoLojaWilddraw(agora),acessos=typeof conta==="number"&&s?mercadoresWilddraw(conta,s):[],tiers=new Map(acessos.map(a=>[a.bioma,tierReputacaoWilddraw(a)])),global=Math.max(0,...tiers.values()) as TierReputacaoWilddraw;
 return (produto:string,moeda:MoedaCotacaoWilddraw,evento?:string)=>{
  if(typeof conta!=="number"||!s)return undefined;
  const b=baseCotacaoWilddraw(produto,moeda);if(!b)return;
  return montar(conta,produto,moeda,dia,b.bioma?tiers.get(b.bioma)??0:global,evento);
 };
}
export function cotarWilddraw(conta:number|undefined,produto:string,moeda:MoedaCotacaoWilddraw,agora:Date,s:S|undefined,evento?:string){
 return criarCotadorWilddraw(conta,agora,s)(produto,moeda,evento);
}
export function mesmaCotacaoWilddraw(a:unknown,b:CotacaoWilddraw|undefined):boolean{
 if(!a||typeof a!=="object"||!b)return false;const x=a as CotacaoWilddraw;
 return Object.keys(x).length===Object.keys(b).length&&x.v===b.v&&x.conta===b.conta&&x.produto===b.produto&&x.dia===b.dia&&x.moeda===b.moeda&&x.base===b.base&&x.tier===b.tier&&x.percentual===b.percentual&&x.especial===b.especial&&x.evento===b.evento&&x.final===b.final;
}
/** Valida o contrato histórico, nunca consulta a reputação de hoje. */
export function cotacaoHistoricaValidaWilddraw(x:unknown,conta:number|undefined,produto:string,moeda:MoedaCotacaoWilddraw,dia:string,evento?:string):x is CotacaoWilddraw{
 if(!x||typeof x!=="object"||Array.isArray(x))return false;
 const c=x as CotacaoWilddraw;
 if((conta!==undefined&&c.conta!==conta)||c.produto!==produto||c.moeda!==moeda||c.dia!==dia||c.evento!==evento)return false;
 return mesmaCotacaoWilddraw(c,montar(c.conta,produto,moeda,dia,c.tier,evento));
}
