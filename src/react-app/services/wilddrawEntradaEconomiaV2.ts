import {mesmoTicketVerificadoWilddraw,provaAtivaEconomiaWilddraw,type criarFilaProvaEconomiaWilddraw,type RegistroProvaEconomiaWilddraw} from "./wilddrawEconomiaFila.ts";
import type {criarTransporteEconomiaVersoesWilddraw,PerfilEconomiaV2Wilddraw,TicketEconomiaCampanhaWilddraw} from "./wilddrawEconomiaV2Transporte.ts";
import {ErroTransporteSaveWilddraw,type criarTransporteSaveWilddraw,type LeaseSaveWilddraw} from "./wilddrawSaveTransporte.ts";

import type {RepoReservaEntradaV2Wilddraw,ReservaEntradaV2Wilddraw} from "./wilddrawReservaEntradaV2.ts";

type Fila=ReturnType<typeof criarFilaProvaEconomiaWilddraw>;
type Api=Pick<ReturnType<typeof criarTransporteEconomiaVersoesWilddraw>,"perfil"|"aberta"|"operacao"|"consultar">;
type Save=Pick<ReturnType<typeof criarTransporteSaveWilddraw>,"ler"|"assumir"|"renovar">;
type LeaseAtivo=Extract<LeaseSaveWilddraw,{situacao:"ativa"}>;
type Falha="sessao"|"indisponivel"|"conflito"|"ocupada"|"pendente"|"falha_local";
export type EntradaEconomiaV2Wilddraw={situacao:"pronta";registro:RegistroProvaEconomiaWilddraw;lease:LeaseAtivo}|{situacao:Falha};
export type VisaoEntradaV2Wilddraw={perfil:PerfilEconomiaV2Wilddraw;aberta:TicketEconomiaCampanhaWilddraw|null;local:RegistroProvaEconomiaWilddraw|null;encerradaRemota:TicketEconomiaCampanhaWilddraw|null};
export type DependenciasEntradaV2Wilddraw={conta:number;api:Api;save:Save;fila:Fila;reserva:RepoReservaEntradaV2Wilddraw;sessaoAtiva:()=>boolean;novoId?:()=>string;aceitarV3?:true};
const vinculo=(l:LeaseAtivo)=>({idLease:l.idLease,epoch:l.epoch});
const mesmaLease=(l:LeaseSaveWilddraw,r:RegistroProvaEconomiaWilddraw):l is LeaseAtivo=>l.situacao==="ativa"&&l.idLease===r.vinculo.idLease&&l.epoch===r.vinculo.epoch;

/** Recorte oficial, separado do save legado. Nenhum lease é transferido em leitura,
 * nem dado local substitui perfil/recibo remoto. Se o replay divergir, preserva ambos. */
export function criarEntradaEconomiaV2Wilddraw(op:DependenciasEntradaV2Wilddraw){
 if(!Number.isSafeInteger(op.conta)||op.conta<1)throw Error("Conta inválida.");
 const id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(8000);
 let emCurso=false;
 const verificar=()=>{if(!op.sessaoAtiva())throw new ErroTransporteSaveWilddraw("sessao");};
 async function ler():Promise<VisaoEntradaV2Wilddraw>{
  verificar();
  const [perfil,aberta,local]=await Promise.all([op.api.perfil(prazo()),op.api.aberta(prazo()),op.fila.ler()]);
  verificar();
  let encerradaRemota:TicketEconomiaCampanhaWilddraw|null=null;
  if(local&&provaAtivaEconomiaWilddraw(local)&&local.capituloSolicitado!==undefined&&(!aberta||!local.ticket||!mesmoTicketVerificadoWilddraw(local.ticket,aberta))){
   const t=await (local.ticket?op.api.consultar(local.ticket.idPartida,prazo()):op.api.operacao(local.idOperacao,prazo()));verificar();
   if(t&&t.estado!=="ABERTA"&&t.capitulo===local.capituloSolicitado&&t.epoch>=local.vinculo.epoch&&(!local.ticket||mesmoTicketVerificadoWilddraw(local.ticket,t)))encerradaRemota=t;
  }
  return {perfil,aberta,local,encerradaRemota};
 }
 const aceita=(t:RegistroProvaEconomiaWilddraw["ticket"]|undefined):t is TicketEconomiaCampanhaWilddraw=>t?.versao==="campanha-loot-v2"||op.aceitarV3===true&&(t?.versao==="campanha-aprimorada-v3"||t?.versao==="campanha-reliquia-v4");
 const falha=(situacao:Falha):EntradaEconomiaV2Wilddraw=>({situacao});
 function pronta(registro:RegistroProvaEconomiaWilddraw|undefined,lease:LeaseAtivo):EntradaEconomiaV2Wilddraw{
  if(!registro||registro.arquivada||registro.conta!==op.conta||!aceita(registro.ticket)||registro.ticket.estado!=="ABERTA"||!mesmaLease(lease,registro))return falha("conflito");
  return {situacao:"pronta",registro,lease};
 }
 async function reservar(capitulo:number,transferir:boolean,partida:string|null){
  const save=await op.save.ler(prazo());verificar();
  const r=await op.reserva.reservar({conta:op.conta,idOperacao:id(),revisaoBase:save.revisao,capitulo,transferir,partida});
  if(!r)return null;
  verificar();
  const l=await op.save.assumir(r.idOperacao,r.revisaoBase,r.transferir,prazo()).catch(e=>{throw e instanceof ErroTransporteSaveWilddraw?e:new ErroTransporteSaveWilddraw("http");});
  verificar();
  if(l.situacao!=="ativa")await op.reserva.limpar(op.conta,r.idOperacao);
  return {r,l};
 }
 async function confirmou(r:ReservaEntradaV2Wilddraw,local:RegistroProvaEconomiaWilddraw|undefined,l:LeaseAtivo){
  // Só descartar UUID do lease após intenção/ticket duráveis com o lease concedido.
  if(local&&local.conta===op.conta&&local.capituloSolicitado===r.capitulo&&mesmaLease(l,local))await op.reserva.limpar(op.conta,r.idOperacao);
 }
 async function entrar(capitulo:number,transferir=false):Promise<EntradaEconomiaV2Wilddraw>{
  if(emCurso||!Number.isSafeInteger(capitulo)||capitulo<1)return falha("conflito");
  emCurso=true;
  try{
   const {perfil,aberta,local,encerradaRemota}=await ler();verificar();
   if(encerradaRemota)return falha("conflito");
   if(capitulo>perfil.capituloLiberado||aberta&&aberta.capitulo!==capitulo)return falha("conflito");
   if(local?.arquivada?.idReserva)await op.reserva.limpar(op.conta,local.arquivada.idReserva);
   if(local&&provaAtivaEconomiaWilddraw(local)){
    // Intenção antiga/ativa V1 não é reinterpretada nem enviada para V2.
    if(local.arquivada||local.capituloSolicitado!==capitulo||local.ticket&&!aceita(local.ticket))return falha("conflito");
    if(local.ticket&&(!aberta||!mesmoTicketVerificadoWilddraw(local.ticket,aberta))){
     // Se o terminal chegou, só conciliar o recibo; nova tentativa requer novo clique.
     if(!aberta&&local.prefixo.terminou){const p=await op.fila.liquidar();return falha(p.situacao==="liquidada"?"pendente":"conflito");}
     return falha("conflito");
    }
    const atual=await op.save.renovar(local.vinculo.idLease,local.vinculo.epoch,prazo());
    verificar();
    if(mesmaLease(atual,local)){
     const r=local.ticket?local:(await op.fila.iniciar(local.vinculo,local.seq,capitulo)).registro;
     verificar();
     const pendente=await op.reserva.ler(op.conta);
     if(pendente&&pendente.capitulo===capitulo&&(pendente.partida===null||pendente.partida===r?.ticket?.idPartida))await confirmou(pendente,r,atual);
     return r?.ticket?pronta(r,atual):falha("pendente");
    }
    if(!local.ticket){
     // O lease antigo expirou antes da confirmação de emissão. Não inferir
     // identidade pelo capítulo: localizar a operação exata da própria conta.
     const remota=await op.api.operacao(local.idOperacao,prazo());verificar();
     if(remota&&(remota.estado!=="ABERTA"||remota.capitulo!==capitulo||!aberta||!mesmoTicketVerificadoWilddraw(remota,aberta))||!remota&&aberta)return falha("conflito");
     const anterior=await op.reserva.ler(op.conta);
     const propria=!!anterior&&anterior.capitulo===capitulo&&!anterior.transferir&&(anterior.partida===null||anterior.partida===remota?.idPartida);
     if(atual.atual.ocupada&&!propria&&(!transferir||!remota))return falha("ocupada");
     // Repetir uma reserva sem transferência é sempre seguro. Um ticket
     // diferente (mesmo capítulo) nunca vira a tentativa perdida.
     const rr=await reservar(capitulo,!!remota&&transferir&&!propria,propria?anterior.partida:remota?.idPartida??null);
     if(!rr)return falha("pendente");
     if(rr.l.situacao!=="ativa")return falha("ocupada");
     const r=await op.fila.recuperarIntencao(vinculo(rr.l),true,local.seq);verificar();await confirmou(rr.r,r.registro,rr.l);
     if(r.registro?.ticket&&mesmaLease(rr.l,r.registro))return pronta(r.registro,rr.l);
     return falha(r.situacao==="falha_local"?"falha_local":r.situacao==="conflito"?"conflito":"pendente");
    }
    // Retomar uma prova própria após saída durável não derruba outro aparelho:
    // pede lease sem transferência quando livre, ou reenvia a mesma intenção já gravada.
    // Se outro aparelho tomou a vaga, só o clique explícito autoriza transferência.
    const pendente=await op.reserva.ler(op.conta);
    const propria=pendente?.partida===local.ticket?.idPartida&&pendente?.capitulo===capitulo&&pendente.transferir===false;
    if(!transferir&&atual.atual.ocupada&&!propria)return falha("ocupada");
    // Um PUT perdido de epoch antigo nunca é apagado para liberar outra máquina.
    if(local.prefixoPendente)return falha("pendente");
    const reserva=await reservar(capitulo,transferir&&!propria,local.ticket.idPartida);
    if(!reserva)return falha("pendente");
    const novo=reserva.l;if(novo.situacao!=="ativa")return falha("ocupada");
    const r=await op.fila.transferir(vinculo(novo),true);verificar();await confirmou(reserva.r,r.registro,novo);
    return r.situacao==="local"||r.registro?.prefixo.terminou&&mesmaLease(novo,r.registro)?pronta(r.registro,novo):falha(r.situacao==="pendente"?"pendente":"conflito");
   }
   if(aberta&&!transferir)return falha("ocupada");
   // Sem ticket ativo, nunca derruba um lease de outro tipo de partida.
   if(!aberta&&transferir)return falha("conflito");
   const reserva=await reservar(capitulo,!!aberta&&transferir,aberta?.idPartida??null);
   if(!reserva)return falha("pendente");
   const l=reserva.l;if(l.situacao!=="ativa")return falha("ocupada");
   if(aberta){
    const r=await op.fila.adotarRemoto(aberta.idPartida,vinculo(l),true,local?.seq??0);verificar();await confirmou(reserva.r,r.registro,l);
    return r.situacao==="sincronizado"?pronta(r.registro,l):falha(r.situacao==="falha_local"?"falha_local":r.situacao==="pendente"?"pendente":"conflito");
   }
   const r=await op.fila.iniciar(vinculo(l),local?.seq??0,capitulo);verificar();await confirmou(reserva.r,r.registro,l);
   return r.situacao==="local"?pronta(r.registro,l):falha(r.situacao==="falha_local"?"falha_local":r.situacao==="pendente"?"pendente":"conflito");
  }catch(e){return falha(e instanceof ErroTransporteSaveWilddraw?(e.motivo==="sessao"?"sessao":e.motivo==="indisponivel"?"indisponivel":e.status===409?"conflito":"pendente"):"falha_local");}
  finally{emCurso=false;}
 }
 async function arquivarEncerrada(confirmar:true,esperada:number):Promise<"arquivada"|Falha>{
  if(confirmar!==true||emCurso)return "conflito";
  emCurso=true;
  try{
   const {local,encerradaRemota}=await ler();verificar();
   if(!local||local.seq!==esperada||!encerradaRemota)return "conflito";
   const anterior=await op.reserva.ler(op.conta);verificar();
   const idReserva=anterior&&anterior.capitulo===local.capituloSolicitado&&(anterior.partida===null||anterior.partida===encerradaRemota.idPartida)?anterior.idOperacao:undefined;
   const r=await op.fila.arquivarEncerrada(true,esperada,idReserva);verificar();
   if(r.registro?.arquivada){if(idReserva)await op.reserva.limpar(op.conta,idReserva);return "arquivada";}
   return r.situacao==="falha_local"?"falha_local":r.situacao==="pendente"?"pendente":"conflito";
  }catch(e){return e instanceof ErroTransporteSaveWilddraw&&e.motivo==="sessao"?"sessao":"pendente";}
  finally{emCurso=false;}
 }
 return {ler,entrar,arquivarEncerrada};
}
