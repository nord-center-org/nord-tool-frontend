import type { TierReliquiaWilddraw } from "./catalogoReliquiasWilddraw.ts";
import type { CapituloWilddraw } from "./tiposCampanhaWilddraw.ts";
import type {BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
import type {ModoLimiar} from "./tiposCampanhaWilddraw.ts";

export type RegraEventoWilddraw={id:string;nome:string;edicao?:string;semente?:number;limite?:number;cercoInfinito?:true;sentinela?:true;treinoEvento?:true;desafioEspecial?:true};
export const CERCO_WILDDRAW:RegraEventoWilddraw={id:"cerco-infinito",nome:"Cerco",cercoInfinito:true};
export const SENTINELA_WILDDRAW:RegraEventoWilddraw={id:"sentinela",nome:"Sentinela",cercoInfinito:true,sentinela:true};
export type PedidoWilddraw={modo:ModoLimiar;bioma?:BiomaLimiar;capitulo?:CapituloWilddraw;capituloReplay?:true;reliquia?:TierReliquiaWilddraw;evento?:RegraEventoWilddraw;treinoEvento?:true};
export const DESAFIO_CAPITULO_WILDDRAW:RegraEventoWilddraw={id:"desafio-capitulo",nome:"Desafio especial",desafioEspecial:true};
export function ehDesafioCapituloWilddraw(modo:ModoLimiar,replay:boolean|undefined,e?:RegraEventoWilddraw){
  return modo==="expedicao"&&replay===true&&e?.id===DESAFIO_CAPITULO_WILDDRAW.id&&e.desafioEspecial===true&&!e.edicao&&!e.treinoEvento&&!e.sentinela&&!e.cercoInfinito&&e.semente===undefined&&e.limite===undefined;
}
export function pedidoDesafioCapituloWilddraw(c:CapituloWilddraw,atual:CapituloWilddraw,reliquia?:TierReliquiaWilddraw):PedidoWilddraw|undefined{
  if(c.raiz!==atual.raiz||!Number.isSafeInteger(c.capitulo)||c.capitulo<1||c.capitulo>=atual.capitulo)return;
  return {modo:"expedicao",bioma:c.bioma,capitulo:c,capituloReplay:true,reliquia,evento:{...DESAFIO_CAPITULO_WILDDRAW}};
}
type Festa={
  id:string;nome:string;periodo:string;descricao:string;inicio:number;fim:number;
  modo:"surto"|"selo";bioma:BiomaLimiar;
};

export const FESTAS_WILDDRAW:readonly Festa[]=[
  {id:"junino",nome:"Arraial das Fogueiras",periodo:"15 a 30 de junho",descricao:"Sobreviva às ondas no Jardim das Ruínas.",inicio:615,fim:630,modo:"surto",bioma:"jardim"},
  {id:"aboboras",nome:"Noite das Abóboras",periodo:"24 de outubro a 2 de novembro",descricao:"Reúna os ecos e complete o selo nas Ruínas do Eclipse.",inicio:1024,fim:1102,modo:"selo",bioma:"eclipse"},
  {id:"lanternas",nome:"Vigília das Lanternas",periodo:"15 de dezembro a 6 de janeiro",descricao:"Enfrente as ondas nas Estufas de Geada.",inicio:1215,fim:106,modo:"surto",bioma:"geada"},
];
const diaMes=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",month:"numeric",day:"numeric"});

export function festaWilddraw(agora:Date){
  const partes=diaMes.formatToParts(agora);
  const hoje=Number(partes.find(p=>p.type==="month")?.value)*100+Number(partes.find(p=>p.type==="day")?.value);
  const ativa=FESTAS_WILDDRAW.find(f=>f.inicio<=f.fim?hoje>=f.inicio&&hoje<=f.fim:hoje>=f.inicio||hoje<=f.fim);
  const proxima=FESTAS_WILDDRAW.find(f=>f.inicio>hoje)??FESTAS_WILDDRAW[0];
  const ano=Number(mesAno.formatToParts(agora).find(p=>p.type==="year")?.value);
  const edicao=ativa ? `festival-${ativa.id}-${ano-Number(ativa.inicio>ativa.fim&&hoje<=ativa.fim)}` : undefined;
  return {ativa,proxima,edicao};
}


type Mensal={nome:string;modo:"surto"|"selo";bioma:BiomaLimiar;fases:number};
const meses:readonly Mensal[]=[
  {nome:"Pacto da Aurora",modo:"selo",bioma:"geada",fases:4},
  {nome:"Vigília das Máscaras",modo:"surto",bioma:"eclipse",fases:4},
  {nome:"Despertar das Heras",modo:"selo",bioma:"jardim",fases:5},
  {nome:"O Último Degelo",modo:"surto",bioma:"geada",fases:5},
  {nome:"Juramento do Arco",modo:"selo",bioma:"eclipse",fases:4},
  {nome:"Ronda das Brasas",modo:"surto",bioma:"jardim",fases:4},
  {nome:"Sinetes do Inverno",modo:"selo",bioma:"geada",fases:6},
  {nome:"Guarda dos Monólitos",modo:"surto",bioma:"eclipse",fases:6},
  {nome:"Retorno das Raízes",modo:"selo",bioma:"jardim",fases:3},
  {nome:"Cerco da Primeira Geada",modo:"surto",bioma:"geada",fases:7},
  {nome:"Relíquia da Lua Velada",modo:"selo",bioma:"eclipse",fases:5},
  {nome:"A Última Colheita",modo:"selo",bioma:"jardim",fases:4},
];
const mesAno=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",year:"numeric",month:"numeric"});
export function desafioMensalWilddraw(agora:Date){
  const partes=mesAno.formatToParts(agora);
  const mes=Number(partes.find(p=>p.type==="month")?.value),ano=Number(partes.find(p=>p.type==="year")?.value);
  const d=meses[mes-1],safra=ano*12+mes;
  const evento:RegraEventoWilddraw={
    id:"mensal-"+ano+"-"+String(mes).padStart(2,"0"),edicao:"mensal-"+ano+"-"+String(mes).padStart(2,"0"),nome:d.nome,
    semente:Math.imul(safra,0x9e3779b9)>>>0,limite:d.fases,
  };
  return {...d,evento};
}

/** Espelha o calendário do servidor sem reservar tentativa. Semente sazonal:
 * Java String.hashCode() * 0x9e3779b9, módulo 2^32; todas festas têm 5 fases. */
export function gerarPedidoTreinoEventoWilddraw(edicao:string,agora=new Date()):PedidoWilddraw|undefined{
 if(typeof edicao!=="string"||! /^(mensal-20[0-9]{2}-(0[1-9]|1[012])|festival-(junino|aboboras|lanternas)-20[0-9]{2})$/.test(edicao)||!Number.isFinite(agora.getTime()))return;
 const mensal=desafioMensalWilddraw(agora);
 if(edicao===mensal.evento.edicao)return {modo:mensal.modo,bioma:mensal.bioma,treinoEvento:true,evento:{...mensal.evento,treinoEvento:true}};
 const festa=festaWilddraw(agora);if(!festa.ativa||festa.edicao!==edicao)return;
 let hash=0;for(let i=0;i<edicao.length;i++)hash=(Math.imul(hash,31)+edicao.charCodeAt(i))|0;
 return {modo:festa.ativa.modo,bioma:festa.ativa.bioma,treinoEvento:true,evento:{id:festa.ativa.id,nome:festa.ativa.nome,edicao,semente:Math.imul(hash,0x9e3779b9)>>>0,limite:5,treinoEvento:true}};
}
export const treinoEventoWilddraw=gerarPedidoTreinoEventoWilddraw;