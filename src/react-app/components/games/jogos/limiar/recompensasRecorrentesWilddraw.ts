import type {EstadoLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import {contaValida,idValido,registroValido,prefixoPendente,storagePadrao,registrar,diaRecorrentesWilddraw,type Partida,type Ambiente} from "./ledgerRecorrentesWilddraw.ts";
export {chaveRecorrentesWilddraw,EVENTO_RECORRENTES_WILDDRAW,diaRecorrentesWilddraw,semanaRecorrentesWilddraw,lerLedgerRecorrentesWilddraw,saldoRecorrentesWilddraw,consultarRecorrentesWilddraw,registrarVisitaRecorrentesWilddraw,recuperarRecorrentesWilddraw} from "./ledgerRecorrentesWilddraw.ts";
type Sessao={conta:number;id:string;bioma:string;agora:()=>Date;vitoria?:true;prova?:Partida};
const sessoes=new WeakMap<EstadoLimiar,Sessao>();
export function configurarRecorrentesWilddraw(e:EstadoLimiar,c:{conta?:number;local:number;previa:boolean;ranqueado:boolean;privada:boolean;evento:boolean;sentinela:boolean},agora=()=>new Date()){
 if(!contaValida(c.conta)||c.local!==0||c.previa||c.ranqueado||c.privada||c.evento&&!c.sentinela||!e.combateV3||!idValido(e.idPartidaSaldo)||e.jogadores.length!==1||e.jogadores[0].bot||e.fase==="fim"||!(e.modo==="expedicao"||e.modo==="surto"&&c.sentinela))return false;
 sessoes.set(e,{conta:c.conta,id:e.idPartidaSaldo,bioma:e.bioma,agora});return true;
}
/** Marcos de tempo real da simulacao; nao depende de uma derrota no modo infinito.
 * O mesmo ID aumenta os totais, nunca cria uma segunda partida. */
export function atualizarRecorrentesWilddraw(e:EstadoLimiar){const s=sessoes.get(e);if(!s||e.idPartidaSaldo!==s.id||e.jogadores.length!==1||e.jogadores[0].bot)return;
 const fim=e.fase==="fim",ant=s.prova,vitoria=!!(s.vitoria||ant?.vitoria||fim&&e.resultado===0||e.modo==="surto"&&e.chefes>0);if(!fim&&e.passo<(ant?.passo??0)+1200&&vitoria===!!ant?.vitoria)return;
 const r:Partida={tipo:"partida",conta:s.conta,dia:ant?.dia??diaRecorrentesWilddraw(s.agora()),id:s.id,bioma:s.bioma,modo:e.modo as Partida["modo"],abates:Math.max(ant?.abates??0,e.jogadores[0].abates??0),passo:e.passo,vitoria};
 if(registroValido(r,s.conta)&&(!ant||r.passo>=ant.passo))s.prova=r;
}
export function marcarVitoriaRecorrenteWilddraw(e:EstadoLimiar){const s=sessoes.get(e);if(s)s.vitoria=true;}
export const concluirRecorrentesWilddraw=atualizarRecorrentesWilddraw;
export function marcoRecorrentesWilddraw(e:EstadoLimiar){const p=sessoes.get(e)?.prova;return p?p.passo*2+Number(p.vitoria):0;}
export function cancelarRecorrentesWilddraw(e:EstadoLimiar){sessoes.delete(e);}
export async function registrarPartidaRecorrentesWilddraw(conta:number|undefined,e:EstadoLimiar,amb:Ambiente={}):Promise<"recebida"|"sem-prova"|"falha">{
 const r=sessoes.get(e)?.prova;if(!r||r.conta!==conta)return "sem-prova";
 const s=amb.storage??storagePadrao();if(!s)return "falha";const k=prefixoPendente(r.conta)+r.id;
 try{s.setItem(k,JSON.stringify(r));}catch{/* ainda tenta o livro atomico */}
 if(!await registrar(r,{...amb,storage:s}))return "falha";
 try{s.removeItem?.(k);}catch{/* recibo idempotente */}return "recebida";
}
