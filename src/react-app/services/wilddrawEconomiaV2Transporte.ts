import {regrasCampanhaEconomiaV4Validas,type RegrasCampanhaEconomiaV4} from "../components/games/jogos/limiar/replayCampanhaEconomiaV4Wilddraw.ts";
import {validarPedidoAprimoramentoOficial,validarCotacaoAprimoramentoOficial,validarReciboAprimoramentoOficial,type PedidoAprimoramentoOficial} from "./wilddrawAprimoramentoOficialContrato.ts";
import {validarPedidoForjaRegionalOficial,validarCotacaoForjaRegionalOficial,validarReciboForjaRegionalOficial,biomaForjaRegionalOficial,type PedidoForjaRegionalOficial} from "./wilddrawForjaRegionalOficialContrato.ts";
import {validarPedidoReforcoOficial,validarCotacaoReforcoOficial,validarReciboReforcoOficial,type PedidoReforcoOficial} from "./wilddrawReforcoOficialContrato.ts";
import {regrasCampanhaEconomiaV3Validas,type RegrasCampanhaEconomiaV3} from "../components/games/jogos/limiar/replayCampanhaEconomiaV3Wilddraw.ts";
import {validarCargaOficialV3Wilddraw} from "../components/games/jogos/limiar/cargaEconomiaV3Wilddraw.ts";
import {creditoDescarte,validarPedidoDescarteWilddraw,validarCotacaoDescarteWilddraw,validarReciboDescarteWilddraw,validarFavoritoDescarteWilddraw,type PedidoDescarteWilddraw} from "./wilddrawDescarteOficialContrato.ts";
import {validarPedidoOficinaWilddraw,validarCotacaoOficinaWilddraw,validarReciboOficinaWilddraw,type PedidoOficinaWilddraw} from "./wilddrawOficinaOficialContrato.ts";
import {BIOMAS_JOGAVEIS,type BiomaLimiar} from "../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {EQUIPAMENTOS_INICIAIS,EQUIPAMENTOS_LOOT,SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento,itemDeLootWilddraw,idLootWilddraw,type OrigemLootWilddraw,type EquipamentoVisualWilddraw} from "../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {EQUIPAMENTOS_RECOMPENSA,fichaRecompensaWilddraw,idRecompensaWilddraw,premioConclusaoWilddraw} from "../components/games/jogos/limiar/recompensasCapituloWilddraw.ts";
import {proximoBiomaWilddraw} from "../components/games/jogos/limiar/campanhaWilddraw.ts";
import {regrasCampanhaEconomiaV2Validas,type RegrasCampanhaEconomiaV2,type ReceitaCampanhaEconomiaV2,type LootVerificadoV2,type ConclusaoVerificadaV2} from "../components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts";
import {ticksPrefixoCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaWilddraw.ts";
import type {QuadroCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/replayCampanhaEconomiaWilddraw.ts";
import {validarPrefixoRemotoEconomiaWilddraw,type OperacaoPrefixoEconomiaWilddraw,type VinculoEconomiaWilddraw,type LiquidacaoEconomiaWilddraw} from "./wilddrawEconomiaTransporte.ts";
import {produtoLojaOficial,uuidLojaOficial,validarPedidoLojaOficial,validarCotacaoLojaOficial,validarCotacaoMercadorOficial,validarReciboLojaOficial,validarAbandonoLojaOficial,type PedidoLojaOficialWilddraw} from "./wilddrawLojaOficialContrato.ts";
import {ErroTransporteSaveWilddraw,type CredencialSaveWilddraw} from "./wilddrawSaveTransporte.ts";

export type TicketEconomiaV2Wilddraw=Omit<RegrasCampanhaEconomiaV2,"idPartida">&{idPartida:string;estado:"ABERTA"|"LIQUIDADA"|"CANCELADA";epoch:number};
export type TicketEconomiaV3Wilddraw=Omit<RegrasCampanhaEconomiaV3,"idPartida">&{idPartida:string;estado:"ABERTA"|"LIQUIDADA"|"CANCELADA";epoch:number};
export type TicketEconomiaV4Wilddraw=Omit<RegrasCampanhaEconomiaV4,"idPartida">&{idPartida:string;estado:"ABERTA"|"LIQUIDADA"|"CANCELADA";epoch:number};
export type TicketEconomiaCampanhaWilddraw=TicketEconomiaV2Wilddraw|TicketEconomiaV3Wilddraw|TicketEconomiaV4Wilddraw;
export type ProgressaoReciboV2Wilddraw={xpJornada:number;capituloLiberado:number;resultado:ReceitaCampanhaEconomiaV2};
export type LiquidacaoEconomiaV2Wilddraw=LiquidacaoEconomiaWilddraw&{progressaoV2:ProgressaoReciboV2Wilddraw};
export type ItemOficialV2Wilddraw={id:string;ficha:string;origem:"INICIO"|"LOOT"|"CAPITULO"|"COMPRA"|"FORJA"|"COMERCIO";local:"BOLSA"|"DEPOSITO"|"PENDENTE"};
export type CapituloOficialV2Wilddraw={numero:number;bioma:BiomaLimiar;concluido:boolean};
export type PerfilEconomiaV2Wilddraw={iniciada:boolean;raiz:number|null;capituloLiberado:number;xpJornada:number;revisaoCarteira:number;moedas:number;diamantes:number;capitulos:CapituloOficialV2Wilddraw[];itens:ItemOficialV2Wilddraw[];equipados:Record<string,string>};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const idItem=(v:unknown):v is string=>typeof v==="string"&&/^[a-z0-9:-]{1,160}$/.test(v);
const bioma=(v:unknown):v is BiomaLimiar=>typeof v==="string"&&BIOMAS_JOGAVEIS.includes(v as BiomaLimiar);
const slots=new Set<string>(SLOTS_EQUIPAMENTO.map(s=>s[0]).filter(s=>s!=="familiar"&&s!=="familiarEquip"));
const iniciais=new Set(EQUIPAMENTOS_INICIAIS.map(f=>f.id)),lootFichas=new Set(EQUIPAMENTOS_LOOT.map(f=>f.id)),premios=new Set(EQUIPAMENTOS_RECOMPENSA.map(f=>f.id));
const idCompacto=(s:string)=>s.replaceAll("-","").toLowerCase();
export function validarTicketEconomiaV2Wilddraw(v:unknown):TicketEconomiaV2Wilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==11||!uuid(v.idPartida)||!int(v.epoch,1)||!(v.estado==="ABERTA"||v.estado==="LIQUIDADA"||v.estado==="CANCELADA"))return;
 const r={versao:v.versao,idPartida:idCompacto(v.idPartida),raiz:v.raiz,sementeCombate:v.sementeCombate,bioma:v.bioma,capitulo:v.capitulo,repeticao:v.repeticao,carga:v.carga,vagasLoot:v.vagasLoot};
 if(!regrasCampanhaEconomiaV2Validas(r))return;
 return {...r,idPartida:v.idPartida,estado:v.estado,epoch:v.epoch};
}
export function regrasDoTicketEconomiaV2Wilddraw(t:TicketEconomiaV2Wilddraw):RegrasCampanhaEconomiaV2{
 if(!validarTicketEconomiaV2Wilddraw(t)||t.estado!=="ABERTA")throw Error("Ticket V2 não está aberto.");
 return {versao:t.versao,idPartida:idCompacto(t.idPartida),raiz:t.raiz,sementeCombate:t.sementeCombate,bioma:t.bioma,capitulo:t.capitulo,repeticao:t.repeticao,carga:{...t.carga},vagasLoot:t.vagasLoot};
}
export function validarTicketEconomiaV3Wilddraw(v:unknown):TicketEconomiaV3Wilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==11||!uuid(v.idPartida)||!int(v.epoch,1)||!(v.estado==="ABERTA"||v.estado==="LIQUIDADA"||v.estado==="CANCELADA"))return;
 const r={versao:v.versao,idPartida:idCompacto(v.idPartida),raiz:v.raiz,sementeCombate:v.sementeCombate,bioma:v.bioma,capitulo:v.capitulo,repeticao:v.repeticao,carga:validarCargaOficialV3Wilddraw(v.carga),vagasLoot:v.vagasLoot};
 if(!regrasCampanhaEconomiaV3Validas(r))return;
 return {...r,idPartida:v.idPartida,estado:v.estado,epoch:v.epoch};
}
export function validarTicketEconomiaV4Wilddraw(v:unknown):TicketEconomiaV4Wilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==12||!uuid(v.idPartida)||!int(v.epoch,1)||!(v.estado==="ABERTA"||v.estado==="LIQUIDADA"||v.estado==="CANCELADA"))return;
 const r={versao:v.versao,idPartida:idCompacto(v.idPartida),raiz:v.raiz,sementeCombate:v.sementeCombate,bioma:v.bioma,capitulo:v.capitulo,repeticao:v.repeticao,carga:validarCargaOficialV3Wilddraw(v.carga),vagasLoot:v.vagasLoot,reliquia:v.reliquia};
 if(!regrasCampanhaEconomiaV4Validas(r)||r.reliquia===null)return;
 return {...r,idPartida:v.idPartida,estado:v.estado,epoch:v.epoch};
}
export function regrasDoTicketEconomiaV4Wilddraw(t:TicketEconomiaV4Wilddraw):RegrasCampanhaEconomiaV4{
 if(!validarTicketEconomiaV4Wilddraw(t)||t.estado!=="ABERTA")throw Error("Ticket V4 nao esta aberto.");
 return {versao:t.versao,idPartida:idCompacto(t.idPartida),raiz:t.raiz,sementeCombate:t.sementeCombate,bioma:t.bioma,capitulo:t.capitulo,repeticao:t.repeticao,carga:structuredClone(t.carga),vagasLoot:t.vagasLoot,reliquia:structuredClone(t.reliquia)};
}
export function validarTicketEconomiaCampanhaWilddraw(v:unknown):TicketEconomiaCampanhaWilddraw|undefined{
 return obj(v)&&v.versao==="campanha-reliquia-v4"?validarTicketEconomiaV4Wilddraw(v):obj(v)&&v.versao==="campanha-aprimorada-v3"?validarTicketEconomiaV3Wilddraw(v):validarTicketEconomiaV2Wilddraw(v);
}
export function regrasDoTicketEconomiaV3Wilddraw(t:TicketEconomiaV3Wilddraw):RegrasCampanhaEconomiaV3{
 if(!validarTicketEconomiaV3Wilddraw(t)||t.estado!=="ABERTA")throw Error("Ticket V3 nao esta aberto.");
 return {versao:t.versao,idPartida:idCompacto(t.idPartida),raiz:t.raiz,sementeCombate:t.sementeCombate,bioma:t.bioma,capitulo:t.capitulo,repeticao:t.repeticao,carga:structuredClone(t.carga),vagasLoot:t.vagasLoot};
}
export function mesmaCargaOficialWilddraw(a:TicketEconomiaCampanhaWilddraw,b:TicketEconomiaCampanhaWilddraw){
 return a.versao===b.versao&&igualEstrutural(a.carga,b.carga)&&(a.versao!=="campanha-reliquia-v4"||b.versao==="campanha-reliquia-v4"&&igualEstrutural(a.reliquia,b.reliquia));
}
function itemOficial(v:unknown,v3=false):ItemOficialV2Wilddraw|undefined{
 if(!obj(v)||!idItem(v.id)||typeof v.ficha!=="string"||!fichaEquipamento(v.ficha)||!(v.local==="BOLSA"||v.local==="DEPOSITO"||v.local==="PENDENTE"))return;
 if(v.origem==="INICIO"){if(!iniciais.has(v.ficha)||v.id!=="inicio:"+v.ficha)return;}
 else if(v.origem==="LOOT"){if(!lootFichas.has(v.ficha)||!/^loot:[0-9a-f]{32}:0:[1-9][0-9]*:[0-9]+$/.test(v.id))return;}
 else if(v.origem==="CAPITULO"){const m=/^recompensa:capitulo:([1-9][0-9]*)$/.exec(v.id);if(!m||!int(Number(m[1]),1,1_000_000)||!premios.has(v.ficha)||fichaRecompensaWilddraw({capitulo:Number(m[1])}).id!==v.ficha)return;}
 else if(v.origem==="COMPRA"){if(!produtoLojaOficial(v.ficha)||!v.id.startsWith("compra:")||!uuidLojaOficial(v.id.slice(7))||v.local==="PENDENTE")return;}
 else if(v.origem==="FORJA"){const base=v.ficha==="arco-freixo"&&v.id.startsWith("forja:")&&uuidLojaOficial(v.id.slice(6));const regional=v3&&v.ficha.startsWith("forjado-")&&biomaForjaRegionalOficial(v.ficha.slice(8))&&v.id.startsWith("forja-regional:")&&uuidLojaOficial(v.id.slice(15));if(!base&&!regional||v.local==="PENDENTE")return;}
 else if(v.origem==="COMERCIO"){if(creditoDescarte(v.ficha)<=0||!/^troca:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}:[ab]$/.test(v.id)||v.local==="PENDENTE")return;}
 else return;
 return {id:v.id,ficha:v.ficha,origem:v.origem,local:v.local};
}
function cargaVisao(v:unknown):EquipamentoVisualWilddraw|undefined{
 if(!obj(v)||Object.keys(v).some(k=>!slots.has(k)))return;
 for(const [slot,id] of Object.entries(v)){const f=typeof id==="string"?fichaEquipamento(id):undefined;if(!f||!encaixaEquipamento(f.tipo,slot as keyof EquipamentoVisualWilddraw))return;}
 return {...v} as EquipamentoVisualWilddraw;
}
export function validarPerfilEconomiaV2Wilddraw(v:unknown):PerfilEconomiaV2Wilddraw|undefined{return validarPerfil(v,false);}
export function validarPerfilEconomiaV3Wilddraw(v:unknown):PerfilEconomiaV2Wilddraw|undefined{return validarPerfil(v,true);}
function validarPerfil(v:unknown,v3:boolean):PerfilEconomiaV2Wilddraw|undefined{
 if(!obj(v)||typeof v.iniciada!=="boolean"||!int(v.capituloLiberado,1,1_000_000)||!int(v.xpJornada)||!int(v.revisaoCarteira)||!int(v.moedas)||!int(v.diamantes)||!Array.isArray(v.capitulos)||!Array.isArray(v.itens)||!obj(v.equipados))return;
 if(v.iniciada?(!int(v.raiz,0,0xffffffff)||v.capitulos.length!==v.capituloLiberado):(v.raiz!==null||v.capituloLiberado!==1||v.xpJornada!==0||v.capitulos.length!==0||v.itens.length!==0||Object.keys(v.equipados).length!==0))return;
 const capitulos:CapituloOficialV2Wilddraw[]=[];
 for(const [i,c] of v.capitulos.entries()){
  if(!obj(c)||c.numero!==i+1||!bioma(c.bioma)||typeof c.concluido!=="boolean"||i+1<v.capituloLiberado&&!c.concluido||
   c.bioma!==(i===0?"jardim":proximoBiomaWilddraw(v.raiz as number,i+1,capitulos[i-1].bioma)))return;
  capitulos.push({numero:c.numero,bioma:c.bioma,concluido:c.concluido});
 }
 const itens:ItemOficialV2Wilddraw[]=[],ids=new Map<string,ItemOficialV2Wilddraw>();let bolsa=0,deposito=0;
 for(const raw of v.itens){const i=itemOficial(raw,v3);if(!i||ids.has(i.id))return;ids.set(i.id,i);itens.push(i);if(i.local==="BOLSA")bolsa++;if(i.local==="DEPOSITO")deposito++;}
 if(bolsa>120||deposito>360)return;
 const equipados:Record<string,string>={},usados=new Set<string>();
 for(const [slot,id] of Object.entries(v.equipados)){
  if(!slots.has(slot)||!idItem(id)||usados.has(id))return;
  const i=ids.get(id),f=i&&fichaEquipamento(i.ficha);if(!i||i.local!=="BOLSA"||!f||!encaixaEquipamento(f.tipo,slot as keyof EquipamentoVisualWilddraw))return;
  usados.add(id);equipados[slot]=id;
 }
 if(v.iniciada&&!equipados.arco)return;
 return {iniciada:v.iniciada,raiz:v.raiz as number|null,capituloLiberado:v.capituloLiberado,xpJornada:v.xpJornada,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,capitulos,itens,equipados};
}
function receitaV2(raw:unknown,id:string):ReceitaCampanhaEconomiaV2|undefined{
 if(!obj(raw)||!int(raw.ticks,1,60000)||!int(raw.moedas,0,1_000_000)||!int(raw.diamantes,0,1_000_000)||!int(raw.abates,0,1_000_000)||typeof raw.capituloConcluido!=="boolean"||!Array.isArray(raw.loot)||raw.loot.length>480||!Object.hasOwn(raw,"conclusao"))return;
 const loot:LootVerificadoV2[]=[],ids=new Set<string>();
 for(const l of raw.loot){
  if(!obj(l)||!idItem(l.id)||typeof l.ficha!=="string"||!int(l.capitulo,1,1_000_000)||!int(l.evento)||!bioma(l.bioma)||!(l.fonte==="elite"||l.fonte==="chefe")||ids.has(l.id))return;
  const origem:OrigemLootWilddraw={partida:idCompacto(id),vaga:0,capitulo:l.capitulo,evento:l.evento,bioma:l.bioma,fonte:l.fonte};
  if(l.id!==idLootWilddraw(origem)||itemDeLootWilddraw(origem)?.id!==l.ficha)return;
  ids.add(l.id);loot.push({id:l.id,ficha:l.ficha,origem});
 }
 let conclusao:ConclusaoVerificadaV2|null=null;
 if(raw.conclusao!==null){
  const c=raw.conclusao;if(!raw.capituloConcluido||!obj(c)||!int(c.capitulo,1,1_000_000)||!bioma(c.bioma)||!int(c.passo,1,raw.ticks)||!int(c.tempo,1,c.passo))return;
  const premio=premioConclusaoWilddraw(c.capitulo),ficha=fichaRecompensaWilddraw({capitulo:c.capitulo}).id,idItem=idRecompensaWilddraw({capitulo:c.capitulo});
  if(c.xp!==premio.xp||c.moedas!==premio.moedas||c.idItem!==idItem||c.ficha!==ficha)return;
  conclusao={capitulo:c.capitulo,bioma:c.bioma,passo:c.passo,tempo:c.tempo,premio,item:{id:idItem,ficha}};
 }
 return {terminou:true,capituloConcluido:raw.capituloConcluido,ticks:raw.ticks,moedas:raw.moedas,diamantes:raw.diamantes,abates:raw.abates,loot,conclusao};
}
export function validarLiquidacaoEconomiaV2Wilddraw(v:unknown,id:string):LiquidacaoEconomiaV2Wilddraw|undefined{
 if(!obj(v)||!uuid(v.partida)||v.partida.toLowerCase()!==id.toLowerCase()||!int(v.revisaoRecibo,1)||!int(v.revisaoCarteira,v.revisaoRecibo)||!int(v.moedas)||!int(v.diamantes)||!int(v.xpJornada)||!int(v.capituloLiberado,1,1_000_000)||typeof v.idempotente!=="boolean")return;
 const r=receitaV2(v.resultado,id);if(!r)return;
 const moedas=r.moedas+(r.conclusao?.premio.moedas??0);
 if((!v.idempotente||v.revisaoCarteira===v.revisaoRecibo)&&(v.moedas<moedas||v.diamantes<r.diamantes)||v.xpJornada<(r.conclusao?.premio.xp??0)||r.conclusao&&v.capituloLiberado<Math.min(1_000_000,r.conclusao.capitulo+1))return;
 return {recibo:{partida:v.partida,revisao:v.revisaoRecibo,ticks:r.ticks,moedas,diamantes:r.diamantes,abates:r.abates,capituloConcluido:r.capituloConcluido},carteira:{revisao:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes},idempotente:v.idempotente,progressaoV2:{xpJornada:v.xpJornada,capituloLiberado:v.capituloLiberado,resultado:r}};
}
/** Revalida um recibo normalizado vindo do IDB ou da fila, sem confiar no
 * objeto armazenado. Reconstrói o DTO oficial e exige igualdade estrutural. */
function igualEstrutural(a:unknown,b:unknown):boolean{
 if(a===b)return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>igualEstrutural(x,b[i]));
 if(!obj(a)||!obj(b))return false;
 const ks=Object.keys(a);return ks.length===Object.keys(b).length&&ks.every(k=>Object.hasOwn(b,k)&&igualEstrutural(a[k],b[k]));
}
export function validarLiquidacaoNormalizadaV2Wilddraw(v:unknown,t:Pick<TicketEconomiaCampanhaWilddraw,"idPartida"|"capitulo"|"bioma"|"repeticao"|"vagasLoot">,ticks:number):v is LiquidacaoEconomiaV2Wilddraw{
 if(!obj(v)||!obj(v.recibo)||!obj(v.carteira)||!obj(v.progressaoV2)||!obj(v.progressaoV2.resultado))return false;
 const r=v.progressaoV2.resultado,pr=v.progressaoV2,rec=v.recibo,c=v.carteira;
 if(!Array.isArray(r.loot)||r.loot.length>t.vagasLoot||r.ticks!==ticks||!Object.hasOwn(r,"conclusao"))return false;
 const loot:unknown[]=[];
 for(const l of r.loot){
  if(!obj(l)||!obj(l.origem)||l.origem.capitulo!==t.capitulo||l.origem.bioma!==t.bioma)return false;
  loot.push({id:l.id,ficha:l.ficha,capitulo:l.origem.capitulo,bioma:l.origem.bioma,evento:l.origem.evento,fonte:l.origem.fonte});
 }
 let conclusao:unknown=null;
 if(r.conclusao!==null){
  const x=r.conclusao;
  if(t.repeticao||!obj(x)||x.capitulo!==t.capitulo||x.bioma!==t.bioma||!obj(x.premio)||!obj(x.item))return false;
  conclusao={capitulo:x.capitulo,bioma:x.bioma,passo:x.passo,tempo:x.tempo,xp:x.premio.xp,moedas:x.premio.moedas,idItem:x.item.id,ficha:x.item.ficha};
 }else if(!t.repeticao&&r.capituloConcluido===true)return false;
 const normal=validarLiquidacaoEconomiaV2Wilddraw({partida:rec.partida,revisaoRecibo:rec.revisao,revisaoCarteira:c.revisao,moedas:c.moedas,diamantes:c.diamantes,xpJornada:pr.xpJornada,capituloLiberado:pr.capituloLiberado,idempotente:v.idempotente,resultado:{ticks:r.ticks,moedas:r.moedas,diamantes:r.diamantes,abates:r.abates,capituloConcluido:r.capituloConcluido,loot,conclusao}},t.idPartida);
 return !!normal&&igualEstrutural(normal,v);
}
/** V2 usa rota distinta. Nunca manda raiz/carga/XP/saldo/itens declarados, nem
 * substitui ausência de API por saldo vazio. Resposta atrasada de outra conta é recusada. */
type OpcoesTransporteCampanha={base:string;conta:number;credencial:()=>CredencialSaveWilddraw|null;fetcher?:typeof fetch;aoExpirar?:()=>void};
function criarTransporteCampanha<T extends TicketEconomiaCampanhaWilddraw>(op:OpcoesTransporteCampanha,validarTicket:(v:unknown)=>T|undefined,v3:boolean){
 const fetcher=op.fetcher??globalThis.fetch.bind(globalThis),base=op.base.replace(/\/+$/,"")+"/games/wilddraw-progressao";
 function credencial(){const c=op.credencial();if(!int(op.conta,1)||!c||c.conta!==op.conta||!c.token)throw new ErroTransporteSaveWilddraw("sessao");return c;}
 function caminho(id:string){if(!uuid(id))throw new ErroTransporteSaveWilddraw("resposta");return "/partidas/"+encodeURIComponent(id);}
 function vinculo(v:VinculoEconomiaWilddraw){if(!uuid(v.idLease)||!int(v.epoch,1))throw new ErroTransporteSaveWilddraw("resposta");return {idLease:v.idLease,epoch:v.epoch};}
 async function req<T>(path:string,method:string,parse:(v:unknown)=>T|undefined,dados?:unknown,signal?:AbortSignal):Promise<T>{
  const c=credencial(),headers=new Headers({Authorization:"Bearer "+c.token,Accept:"application/json"});
  if(dados!==undefined)headers.set("Content-Type","application/json");
  const r=await fetcher(base+(v3&&!/^\/(loja|oficina|descarte)\//.test(path)?"-v3":"")+path,{method,headers,cache:"no-store",redirect:"error",signal,...(dados===undefined?{}:{body:JSON.stringify(dados)})});
  credencial();if(r.status===401){op.aoExpirar?.();throw new ErroTransporteSaveWilddraw("sessao",401);}
  if(r.status===404||r.status===503)throw new ErroTransporteSaveWilddraw("indisponivel",r.status);
  if(!r.ok)throw new ErroTransporteSaveWilddraw("http",r.status);
  const j:unknown=await r.json().catch(()=>null);credencial();
  if(!obj(j)||j.nrStatus!==r.status||!Object.hasOwn(j,"body"))throw new ErroTransporteSaveWilddraw("resposta",r.status);
  const parsed=parse(j.body);if(parsed===undefined)throw new ErroTransporteSaveWilddraw("resposta",r.status);return parsed;
 }
 const ticketId=(id:string)=>(v:unknown)=>{const t=validarTicket(v);return t?.idPartida.toLowerCase()===id.toLowerCase()?t:undefined;};
 const comando=(id:string,v:VinculoEconomiaWilddraw,confirmar:true,acao:string,signal?:AbortSignal)=>{
  if(confirmar!==true)throw new ErroTransporteSaveWilddraw("resposta");return req(caminho(id)+"/"+acao,"POST",ticketId(id),{...vinculo(v),confirmar:true},signal);
 };
 return {
  cotacaoAprimoramento:(signal?:AbortSignal)=>{if(!v3)throw new ErroTransporteSaveWilddraw("indisponivel");return req("/aprimoramentos/cotacao","GET",validarCotacaoAprimoramentoOficial,undefined,signal);},
  reciboAprimoramento:(id:string,signal?:AbortSignal)=>{if(!v3||!uuidLojaOficial(id))throw new ErroTransporteSaveWilddraw("resposta");return req("/aprimoramentos/operacoes/"+id,"GET",v=>v===null?null:validarReciboAprimoramentoOficial(v,id),undefined,signal);},
  executarAprimoramento:(p:PedidoAprimoramentoOficial,signal?:AbortSignal)=>{if(!v3||!validarPedidoAprimoramentoOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/aprimoramentos/operacoes","POST",v=>validarReciboAprimoramentoOficial(v,p.idOperacao,p),p,signal);},
  abandonarAprimoramento:(p:PedidoAprimoramentoOficial,signal?:AbortSignal)=>{if(!v3||!validarPedidoAprimoramentoOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/aprimoramentos/abandonos","POST",v=>validarReciboAprimoramentoOficial(v,p.idOperacao,p),p,signal);},
  cotacaoForjaRegional:(signal?:AbortSignal)=>{if(!v3)throw new ErroTransporteSaveWilddraw("indisponivel");return req("/forja-regional/cotacao","GET",validarCotacaoForjaRegionalOficial,undefined,signal);},
  reciboForjaRegional:(id:string,signal?:AbortSignal)=>{if(!v3||!uuidLojaOficial(id))throw new ErroTransporteSaveWilddraw("resposta");return req("/forja-regional/operacoes/"+id,"GET",v=>v===null?null:validarReciboForjaRegionalOficial(v,id),undefined,signal);},
  executarForjaRegional:(p:PedidoForjaRegionalOficial,signal?:AbortSignal)=>{if(!v3||!validarPedidoForjaRegionalOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/forja-regional/operacoes","POST",v=>validarReciboForjaRegionalOficial(v,p.idOperacao,p),p,signal);},
  abandonarForjaRegional:(p:PedidoForjaRegionalOficial,signal?:AbortSignal)=>{if(!v3||!validarPedidoForjaRegionalOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/forja-regional/abandonos","POST",v=>validarReciboForjaRegionalOficial(v,p.idOperacao,p),p,signal);},
  cotacaoReforco:(signal?:AbortSignal)=>{if(!v3)throw new ErroTransporteSaveWilddraw("indisponivel");return req("/reforco/cotacao","GET",validarCotacaoReforcoOficial,undefined,signal);},
  reciboReforco:(id:string,signal?:AbortSignal)=>{if(!v3||!uuidLojaOficial(id))throw new ErroTransporteSaveWilddraw("resposta");return req("/reforco/operacoes/"+id,"GET",v=>v===null?null:validarReciboReforcoOficial(v,id),undefined,signal);},
  executarReforco:(p:PedidoReforcoOficial,signal?:AbortSignal)=>{if(!v3||!validarPedidoReforcoOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/reforco/operacoes","POST",v=>validarReciboReforcoOficial(v,p.idOperacao,p),p,signal);},
  abandonarReforco:(p:PedidoReforcoOficial,signal?:AbortSignal)=>{if(!v3||!validarPedidoReforcoOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/reforco/abandonos","POST",v=>validarReciboReforcoOficial(v,p.idOperacao,p),p,signal);},
  cotacaoDescarte:(signal?:AbortSignal)=>req("/descarte/cotacao","GET",validarCotacaoDescarteWilddraw,undefined,signal),
  reciboDescarte:(id:string,signal?:AbortSignal)=>{if(!uuidLojaOficial(id))throw new ErroTransporteSaveWilddraw("resposta");return req("/descarte/operacoes/"+id,"GET",v=>v===null?null:validarReciboDescarteWilddraw(v,id),undefined,signal);},
  executarDescarte:(p:PedidoDescarteWilddraw,signal?:AbortSignal)=>{if(!validarPedidoDescarteWilddraw(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/descarte/operacoes","POST",v=>validarReciboDescarteWilddraw(v,p.idOperacao,p),p,signal);},
  abandonarDescarte:(p:PedidoDescarteWilddraw,signal?:AbortSignal)=>{if(!validarPedidoDescarteWilddraw(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/descarte/abandonos","POST",v=>validarReciboDescarteWilddraw(v,p.idOperacao,p),p,signal);},
  favoritarDescarte:(item:string,favorito:boolean,signal?:AbortSignal)=>{if(!idItem(item)||typeof favorito!=="boolean")throw new ErroTransporteSaveWilddraw("resposta");return req("/descarte/favorito","PUT",v=>validarFavoritoDescarteWilddraw(v,item,favorito),{item,favorito},signal);},
  cotacaoOficina:(signal?:AbortSignal)=>req("/oficina/cotacao","GET",validarCotacaoOficinaWilddraw,undefined,signal),
  reciboOficina:(id:string,signal?:AbortSignal)=>{if(!uuidLojaOficial(id))throw new ErroTransporteSaveWilddraw("resposta");return req("/oficina/operacoes/"+id,"GET",v=>v===null?null:validarReciboOficinaWilddraw(v,id),undefined,signal);},
  executarOficina:(p:PedidoOficinaWilddraw,signal?:AbortSignal)=>{if(!validarPedidoOficinaWilddraw(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/oficina/operacoes","POST",v=>validarReciboOficinaWilddraw(v,p.idOperacao,p),p,signal);},
  abandonarOficina:(p:PedidoOficinaWilddraw,signal?:AbortSignal)=>{if(!validarPedidoOficinaWilddraw(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/oficina/abandonos","POST",v=>validarReciboOficinaWilddraw(v,p.idOperacao,p),p,signal);},
  cotacaoLoja:(signal?:AbortSignal)=>req("/loja/cotacao","GET",validarCotacaoLojaOficial,undefined,signal),
  cotacaoMercadores:(signal?:AbortSignal)=>req("/loja/regionais/cotacao","GET",validarCotacaoMercadorOficial,undefined,signal),
  reciboLoja:(id:string,signal?:AbortSignal)=>{if(!uuidLojaOficial(id))throw new ErroTransporteSaveWilddraw("resposta");return req("/loja/operacoes/"+id,"GET",v=>v===null?null:validarReciboLojaOficial(v,id),undefined,signal);},
  comprarLoja:(p:PedidoLojaOficialWilddraw,signal?:AbortSignal)=>{if(!validarPedidoLojaOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/loja/compras","POST",v=>validarReciboLojaOficial(v,p.idOperacao,p),p,signal);},
  abandonarLoja:(p:PedidoLojaOficialWilddraw,signal?:AbortSignal)=>{if(!validarPedidoLojaOficial(p))throw new ErroTransporteSaveWilddraw("resposta");return req("/loja/abandonos","POST",v=>validarAbandonoLojaOficial(v,p),p,signal);},
  perfil:(signal?:AbortSignal)=>req("/perfil","GET",v3?validarPerfilEconomiaV3Wilddraw:validarPerfilEconomiaV2Wilddraw,undefined,signal),
  aberta:(signal?:AbortSignal)=>req("/partidas/aberta","GET",v=>v===null?null:validarTicket(v),undefined,signal),
  operacao:(id:string,signal?:AbortSignal)=>{if(!uuid(id))throw new ErroTransporteSaveWilddraw("resposta");return req("/operacoes/"+encodeURIComponent(id),"GET",v=>v===null?null:validarTicket(v),undefined,signal);},
  consultar:(id:string,signal?:AbortSignal)=>req(caminho(id),"GET",ticketId(id),undefined,signal),
  recibo:(id:string,signal?:AbortSignal)=>req(caminho(id)+"/recibo","GET",v=>validarLiquidacaoEconomiaV2Wilddraw(v,id),undefined,signal),
  prefixo:(id:string,signal?:AbortSignal)=>req(caminho(id)+"/prefixo","GET",v=>validarPrefixoRemotoEconomiaWilddraw(v,id),undefined,signal),
  guardarPrefixo:(id:string,p:OperacaoPrefixoEconomiaWilddraw,signal?:AbortSignal)=>{
   if(!uuid(p.idOperacao)||!int(p.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||!int(p.prefixo.ticks,1,60_000)||ticksPrefixoCampanhaEconomiaWilddraw(p.prefixo.quadros)!==p.prefixo.ticks||typeof p.prefixo.terminou!=="boolean")throw new ErroTransporteSaveWilddraw("resposta");
   return req(caminho(id)+"/prefixo","PUT",v=>validarPrefixoRemotoEconomiaWilddraw(v,id),{idOperacao:p.idOperacao,revisaoBase:p.revisaoBase,...vinculo(p.vinculo),terminalDeclarado:p.prefixo.terminou,quadros:p.prefixo.quadros},signal);
  },
  emitir:(idOperacao:string,v:VinculoEconomiaWilddraw,capitulo:number,signal?:AbortSignal)=>{
   if(!uuid(idOperacao)||!int(capitulo,1,1_000_000))throw new ErroTransporteSaveWilddraw("resposta");
   return req("/partidas","POST",t=>{const r=validarTicket(t);return r?.capitulo===capitulo?r:undefined;},{idOperacao,...vinculo(v),capitulo},signal);
  },
  transferir:(id:string,v:VinculoEconomiaWilddraw,c:true,signal?:AbortSignal)=>comando(id,v,c,"transferir",signal),
  cancelar:(id:string,v:VinculoEconomiaWilddraw,c:true,signal?:AbortSignal)=>comando(id,v,c,"cancelar",signal),
  liquidar:(id:string,v:VinculoEconomiaWilddraw,q:readonly QuadroCampanhaEconomiaWilddraw[],signal?:AbortSignal)=>req(caminho(id)+"/liquidar","POST",r=>validarLiquidacaoEconomiaV2Wilddraw(r,id),{...vinculo(v),quadros:q},signal),
  equipar:(slot:string,item:string,signal?:AbortSignal)=>{if(!slots.has(slot)||!idItem(item))throw new ErroTransporteSaveWilddraw("resposta");return req("/equipamentos","PUT",cargaVisao,{slot,item},signal);},
  desequipar:(slot:string,signal?:AbortSignal)=>{if(!slots.has(slot))throw new ErroTransporteSaveWilddraw("resposta");return req("/equipamentos/"+encodeURIComponent(slot),"DELETE",cargaVisao,undefined,signal);},
  mover:(item:string,destino:"BOLSA"|"DEPOSITO",signal?:AbortSignal)=>{if(!idItem(item)||!(destino==="BOLSA"||destino==="DEPOSITO"))throw new ErroTransporteSaveWilddraw("resposta");return req("/inventario/mover","PUT",v=>{const i=itemOficial(v,v3);return i?.id===item&&i.local===destino?i:undefined;},{item,destino},signal);},
 };
}

export function criarTransporteEconomiaV2Wilddraw(op:OpcoesTransporteCampanha){
 return criarTransporteCampanha(op,validarTicketEconomiaV2Wilddraw,false);
}
/** Rota V3 serve V2 historico e V3 sem trocar UUID/versao/carga. Nao cai em V2 se indisponivel. */
export function criarTransporteEconomiaVersoesWilddraw(op:OpcoesTransporteCampanha){
 return criarTransporteCampanha(op,validarTicketEconomiaCampanhaWilddraw,true);
}
