import {ARSENAL_WILDDRAW,ARMAS_FANTASIA_WILDDRAW,idPecaArmaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {PRODUTOS_CRISTALINOS_WILDDRAW,type ProdutoCristalinoWilddraw} from "./catalogoCristalinoWilddraw.ts";
import {EQUIPAMENTOS_LOOT_BIOMAS} from "./catalogoLootBiomasWilddraw.ts";
import {ehBiomaWilddraw} from "./catalogoBiomasWilddraw.ts";
import {festaWilddraw,desafioMensalWilddraw} from "./eventosWilddraw.ts";
/** Catálogo v1 congelado para que recibos antigos continuem verificáveis.
 * Chefes e peças exclusivas de chefe permanecem saque, não são vendidos. */
export const OFERTAS_LOJA_WILDDRAW=[
  {id:"arco-freixo",preco:90,estoque:3,tipo:"equipamento"},
  {id:"capuz-linho",preco:55,estoque:3,tipo:"equipamento"},
  {id:"gibao-couro",preco:100,estoque:3,tipo:"equipamento"},
  {id:"luvas-costura",preco:65,estoque:3,tipo:"equipamento"},
  {id:"calcas-viagem",preco:60,estoque:3,tipo:"equipamento"},
  {id:"botas-vereda",preco:65,estoque:3,tipo:"equipamento"},
  {id:"manto-viajante",preco:70,estoque:3,tipo:"equipamento"},
  {id:"manto-espinheiro",preco:185,estoque:1,tipo:"equipamento",bioma:"jardim"},
  {id:"luvas-cristal",preco:185,estoque:1,tipo:"equipamento",bioma:"geada"},
  {id:"capuz-penumbra",preco:185,estoque:1,tipo:"equipamento",bioma:"eclipse"},
  {id:"manto-barqueiro",preco:185,estoque:1,tipo:"equipamento",bioma:"brejo-sinos"},
  {id:"gibao-lastro",preco:185,estoque:1,tipo:"equipamento",bioma:"costa-afundada"},
  {id:"luvas-escoria",preco:185,estoque:1,tipo:"equipamento",bioma:"mina-ambar"},
  {id:"madeira-freixo",preco:30,estoque:8,tipo:"material",nome:"Madeira de freixo",descricao:"Duas ripas dão corpo ao arco de freixo na Forja."},
  {id:"fio-linho",preco:30,estoque:8,tipo:"material",nome:"Fio de linho",descricao:"A corda necessária para fabricar o arco de freixo na Forja."},
] as const;
type OfertaLegadaWilddraw=typeof OFERTAS_LOJA_WILDDRAW[number];
type OfertaRegionalNovaWilddraw={id:string;bioma:string;preco:185;estoque:1;tipo:"equipamento";rotacao:"regional-v1"};
type OfertaArsenalWilddraw={id:string;preco:number;estoque:2;tipo:"equipamento";arsenal:true};
export type OfertaLojaWilddraw=OfertaLegadaWilddraw|OfertaRegionalNovaWilddraw|OfertaArsenalWilddraw;
const biomasLegados=new Set<string>(OFERTAS_LOJA_WILDDRAW.filter(x=>"bioma" in x).map(x=>x.bioma));
/** A expansão lê somente o catálogo real de elites dos biomas novos. IDs, biomas, fonte e
 * preço/estoque/fase de regional-v1 são contratos históricos; nunca reaproveitar ou retirar de recibos.
 * O catálogo v1 anterior continua imutável, sem recalcular a posição dos seus seis mercadores. */
export const OFERTAS_REGIONAIS_NOVAS_WILDDRAW:readonly OfertaRegionalNovaWilddraw[]=EQUIPAMENTOS_LOOT_BIOMAS.flatMap(f=>
 f.fonte==="elite"&&ehBiomaWilddraw(f.bioma)&&!biomasLegados.has(f.bioma)?[{id:f.id,bioma:f.bioma,preco:185,estoque:1,tipo:"equipamento",rotacao:"regional-v1"} as const]:[]);
export const OFERTAS_ARSENAL_WILDDRAW:readonly OfertaArsenalWilddraw[]=ARSENAL_WILDDRAW.map(a=>({id:idPecaArmaWilddraw(a),preco:ARMAS_FANTASIA_WILDDRAW[a].preco,estoque:2,tipo:"equipamento",arsenal:true}));
export const TODAS_OFERTAS_LOJA_WILDDRAW:readonly OfertaLojaWilddraw[]=[...OFERTAS_LOJA_WILDDRAW,...OFERTAS_REGIONAIS_NOVAS_WILDDRAW,...OFERTAS_ARSENAL_WILDDRAW];
export type MaterialLojaWilddraw="madeira-freixo"|"fio-linho";
export const MATERIAIS_ARCO_WILDDRAW:Readonly<Record<MaterialLojaWilddraw,number>>={"madeira-freixo":2,"fio-linho":1};
const porId=new Map<string,OfertaLojaWilddraw|ProdutoCristalinoWilddraw>([...TODAS_OFERTAS_LOJA_WILDDRAW,...PRODUTOS_CRISTALINOS_WILDDRAW].map(o=>[o.id,o]));
export const ofertaLojaWilddraw=(id:string)=>porId.get(id);
const diaBrasilia=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"});
export function periodoLojaWilddraw(d=new Date()){
  const p=Object.fromEntries(diaBrasilia.formatToParts(d).map(x=>[x.type,x.value]));return p.year+"-"+p.month+"-"+p.day;
}
export function periodoLojaValido(d:unknown):d is string{
  if(typeof d!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;
  const t=Date.parse(d+"T00:00:00Z");return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===d;
}
export function ofertaAtivaLojaWilddraw(o:OfertaLojaWilddraw|ProdutoCristalinoWilddraw,dia:string){
  if(!periodoLojaValido(dia))return false;
  if(!("bioma" in o))return true;
  const d=Math.floor(Date.parse(dia+"T00:00:00Z")/86400000);
  if("rotacao" in o){
    // Fase por chave independente. Adicionar um novo bioma/item jamais desloca ofertas já emitidas.
    let fase=0;for(const c of o.bioma+":"+o.id)fase=(fase*31+c.charCodeAt(0))%6;
    return ((d+fase)%6+6)%6<3;
  }
  const rotativas=OFERTAS_LOJA_WILDDRAW.filter(x=>"bioma" in x),indice=rotativas.findIndex(x=>x.id===o.id);
  if(indice<0)return false;
  const ausente=((d%rotativas.length)+rotativas.length)%rotativas.length;
  return (indice-ausente+rotativas.length)%rotativas.length<3;
}

/** Usa somente edições oficiais do calendário do jogo. Material comum, preço unitário normal,
 * estoque independente por edição e dia, sem vender prêmios ou conceder vantagem no ranking. */
export function ofertasEventoLojaWilddraw(dia:string){
  if(!periodoLojaValido(dia))return [];
  const agora=new Date(dia+"T15:00:00Z"),mensal=desafioMensalWilddraw(agora),festival=festaWilddraw(agora);
  const ofertas=[{edicao:mensal.evento.edicao!,nome:mensal.nome,produto:"madeira-freixo",estoque:2}];
  if(festival.ativa&&festival.edicao)ofertas.push({edicao:festival.edicao,nome:festival.ativa.nome,produto:"fio-linho",estoque:2});
  return ofertas;
}
export const ofertaEventoLojaWilddraw=(dia:string,edicao:string,produto:string)=>ofertasEventoLojaWilddraw(dia).find(o=>o.edicao===edicao&&o.produto===produto);
export const chaveEstoqueLojaWilddraw=(dia:string,produto:string,evento?:string)=>dia+":"+produto+(evento?":"+evento:"");

/** Apenas a edição oficial do calendário local, sem vender prêmios de competição. */
export function edicaoBazarCristalinoWilddraw(dia:string){
 if(!periodoLojaValido(dia))return undefined;
 const agora=new Date(dia+"T15:00:00Z"),festival=festaWilddraw(agora),mensal=desafioMensalWilddraw(agora);
 return festival.ativa&&festival.edicao?festival.edicao:mensal.evento.edicao;
}