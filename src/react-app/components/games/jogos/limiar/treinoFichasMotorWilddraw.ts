import type {EstadoLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import {gerarPedidoTreinoEventoWilddraw,type RegraEventoWilddraw} from "./eventosWilddraw.ts";
import {periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {reciboParticipacaoFichaValido,type ReciboParticipacaoFichaEventoWilddraw} from "./ledgerFichasEventoWilddraw.ts";
type Inicio={conta:number;partida:string;edicao:string;dia:string;agora:()=>Date;recibo?:ReciboParticipacaoFichaEventoWilddraw;terminou?:true};
const sessoes=new WeakMap<EstadoLimiar,Inicio>();
/** Não serializar. Só a instância original de treino local pode emitir prova;
 * previews, espelhos, rank, bots, restauração e clones jamais recebem sessão. */
export function configurarTreinoFichasWilddraw(e:EstadoLimiar,evento:RegraEventoWilddraw|undefined,c:{conta?:number;partida:string;local:number;previa:boolean;ranqueado:boolean;privada:boolean},agora=()=>new Date()){
 if(!evento?.treinoEvento||!evento.edicao||!Number.isSafeInteger(c.conta)||c.conta!<=0||!/^[0-9a-f]{32}$/.test(c.partida)||c.local!==0||c.previa||c.ranqueado||c.privada||e.passo!==0||e.jogadores.length!==1||e.jogadores[0].bot||!e.combateV3)return false;
 const instante=agora(),p=gerarPedidoTreinoEventoWilddraw(evento.edicao,instante);
 if(!p?.evento||e.modo!==p.modo||e.bioma!==p.bioma||evento.id!==p.evento.id||evento.nome!==p.evento.nome||e.tituloEvento!==p.evento.nome||e.sementeTerreno!==undefined&&e.sementeTerreno!==p.evento.semente||e.limite!==p.evento.limite||evento.semente!==p.evento.semente||evento.limite!==p.evento.limite||sessoes.has(e))return false;
 sessoes.set(e,{conta:c.conta!,partida:c.partida,edicao:evento.edicao,dia:periodoLojaWilddraw(instante),agora});return true;
}
/** Chamado APENAS pela função terminar da simulação real. */
export function concluirTreinoFichasWilddraw(e:EstadoLimiar){
 const t=sessoes.get(e);if(!t||t.terminou||e.fase!=="fim")return;t.terminou=true;
 const agora=t.agora();if(periodoLojaWilddraw(agora)!==t.dia||!gerarPedidoTreinoEventoWilddraw(t.edicao,agora)||e.jogadores.length!==1||e.jogadores[0].bot||!e.combateV3||!(e.modo==="surto"||e.modo==="selo"))return;
 const vitoria=e.resultado===0,fases=vitoria?e.andar:Math.max(0,e.andar-1);
 const r:ReciboParticipacaoFichaEventoWilddraw={id:t.partida,conta:t.conta,tipo:"participacao",edicao:t.edicao,dia:t.dia,modo:e.modo,bioma:e.bioma,fases,abates:e.jogadores[0].abates??0,passo:e.passo,vitoria,quantidade:1};
 if(reciboParticipacaoFichaValido(r))t.recibo=Object.freeze(r);
}
export function provaTreinoFichasWilddraw(e:EstadoLimiar){return sessoes.get(e)?.recibo;}
export function cancelarTreinoFichasWilddraw(e:EstadoLimiar){sessoes.delete(e);}
