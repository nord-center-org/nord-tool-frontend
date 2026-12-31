import {estendePrefixoCampanhaEconomiaWilddraw,type PrefixoCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaWilddraw.ts";
import type {SessaoMotorEconomiaWilddraw} from "../components/games/jogos/limiar/motorLimiar.ts";
import {registroProvaEconomiaValido,regrasDoTicketVerificadoWilddraw,mesmoTicketVerificadoWilddraw,type LiquidacaoVerificadaWilddraw,type criarFilaProvaEconomiaWilddraw,type RegistroProvaEconomiaWilddraw} from "./wilddrawEconomiaFila.ts";
import {ErroTransporteSaveWilddraw,type LeaseSaveWilddraw,type LiberacaoSaveWilddraw} from "./wilddrawSaveTransporte.ts";

type Fila=ReturnType<typeof criarFilaProvaEconomiaWilddraw>;
type LeaseAtivo=Extract<LeaseSaveWilddraw,{situacao:"ativa"}>;
export type EstadoCoordenadorWilddraw={situacao:"preparando"|"ativo"|"offline"|"expirado"|"conflito"|"falha_local"|"terminal_pendente"|"liquidado"|"encerrado";ticksLocais:number;ticksRemotos:number;liquidacao?:LiquidacaoVerificadaWilddraw};
type Soltar=()=>void;
export type OpcoesCoordenadorWilddraw={
 conta:number;registro:RegistroProvaEconomiaWilddraw;lease:LeaseAtivo;
 /** Instâncias separadas sobre o MESMO IDB CAS: rede lenta não prende o checkpoint local. */
 filaLocal:Fila;filaRede:Fila;
 renovar:(id:string,epoch:number)=>Promise<LeaseSaveWilddraw>;
 liberar:(id:string,epoch:number)=>Promise<LiberacaoSaveWilddraw>;
 sessaoAtiva:()=>boolean;publicar?:(e:EstadoCoordenadorWilddraw)=>void;
 agora?:()=>number;adquirirLock?:(conta:number)=>Promise<Soltar|null>;
 intervaloMs?:number;semTimer?:true;
 /** Somente campanha solo: prova provisória no aparelho após expiração; o servidor ainda cerca o epoch e valida o replay. */
 permitirOfflineAposLease?:true;
};
const igual=(a:PrefixoCampanhaEconomiaWilddraw,b:PrefixoCampanhaEconomiaWilddraw)=>a.ticks===b.ticks&&a.terminou===b.terminou&&JSON.stringify(a.quadros)===JSON.stringify(b.quadros);
const estende=(a:PrefixoCampanhaEconomiaWilddraw,b:PrefixoCampanhaEconomiaWilddraw)=>a.terminou?igual(a,b):estendePrefixoCampanhaEconomiaWilddraw(a.quadros,b.quadros);
const perdaDefinitiva=(e:unknown)=>e instanceof ErroTransporteSaveWilddraw&&(e.motivo==="sessao"||e.status===409);

/** Exclusão local complementar ao fencing do servidor; sem fallback que permita duas abas. */
export async function adquirirLockEconomiaWilddraw(conta:number):Promise<Soltar|null>{
 if(!Number.isSafeInteger(conta)||conta<=0||!globalThis.navigator?.locks)return null;
 return new Promise(resolve=>{
  void navigator.locks.request("nord-wilddraw-economia-conta-"+conta,{ifAvailable:true,mode:"exclusive"},async lock=>{
   if(!lock){resolve(null);return;}
   await new Promise<void>(soltar=>resolve(soltar));
  }).catch(()=>resolve(null));
 });
}
/** Orquestrador opt-in do recorte inicial. Nunca publica/cacheia saldo declarado pelo motor.
 * Quem abre a partida deve obter lease e ticket por ação explícita antes de construir a sessão. */
export function criarCoordenadorEconomiaWilddraw(op:OpcoesCoordenadorWilddraw){
 const inicial=op.registro, ticket=inicial.ticket,v=inicial.vinculo;
 if(!registroProvaEconomiaValido(inicial,op.conta)||inicial.arquivada||ticket?.estado!=="ABERTA"||op.lease.idLease!==v.idLease||op.lease.epoch!==v.epoch||op.filaLocal===op.filaRede)throw Error("Sessão econômica incompatível.");
 const agora=op.agora??Date.now,intervalo=Math.max(1000,Math.min(30_000,op.intervaloMs??30_000)),lock=op.adquirirLock??adquirirLockEconomiaWilddraw;
 let expira=Date.parse(op.lease.expiraEm),estado:EstadoCoordenadorWilddraw={situacao:"preparando",ticksLocais:inicial.prefixo.ticks,ticksRemotos:0};
 if(!Number.isFinite(expira))throw Error("Lease sem expiração válida.");
 let soltar:Soltar|null=null,timer:ReturnType<typeof setInterval>|undefined,rede:Promise<void>|undefined,abertura:Promise<boolean>|undefined,fechando=false,fechado=false;
 let terminal=inicial.prefixo.terminou,ultimoEnvio=-Infinity,gravacaoLocal:Promise<boolean>|undefined;
 const bloquear=()=>estado.situacao==="conflito"||estado.situacao==="falha_local"||estado.situacao==="encerrado";
 function publicar(s:EstadoCoordenadorWilddraw["situacao"],extra:Partial<EstadoCoordenadorWilddraw>={}){
  estado={...estado,...extra,situacao:s};try{op.publicar?.({...estado});}catch{/* UI não altera persistência */}
 }
 function contaAtiva(){try{return op.sessaoAtiva();}catch{return false;}}
 function mesmo(r:RegistroProvaEconomiaWilddraw|null|undefined){return !!r&&!r.arquivada&&r.conta===op.conta&&!!r.ticket&&mesmoTicketVerificadoWilddraw(r.ticket,ticket!)&&r.ticket.epoch===v.epoch&&r.vinculo.idLease===v.idLease&&r.vinculo.epoch===v.epoch;}
 function podeAvancar(){
  if(fechando||fechado||!soltar||bloquear()||terminal||estado.situacao==="preparando"||estado.situacao==="liquidado")return false;
  if(!contaAtiva()){publicar("conflito");return false;}
  if(agora()>=expira){if(estado.situacao!=="expirado")publicar("expirado");return op.permitirOfflineAposLease===true;}
  return true;
 }
 /** A gravação local pode finalizar o quadro já jogado mesmo se o lease caiu.
  * Se outra aba mudou o conteúdo, não sobrescreve nem tenta ramificar a prova. */
 async function guardarImpl(p:PrefixoCampanhaEconomiaWilddraw):Promise<boolean>{
  if(fechado||!soltar||!contaAtiva()){publicar("conflito");return false;}
  for(let tentativa=0;tentativa<3;tentativa++){
   const r=await op.filaLocal.ler().catch(()=>undefined);
   if(r===undefined){publicar("falha_local");return false;}
   if(!mesmo(r)||r!.ticket?.estado!=="ABERTA"||!estende(r!.prefixo,p)){publicar("conflito");return false;}
   if(igual(r!.prefixo,p)){terminal=p.terminou;if(estado.situacao==="falha_local")publicar(terminal?"terminal_pendente":agora()>=expira?"expirado":"offline");return true;}
   const salvo=await op.filaLocal.guardar(p,r!.seq);
   if(mesmo(salvo.registro)&&salvo.registro&&igual(salvo.registro.prefixo,p)){
    terminal=p.terminou;estado={...estado,ticksLocais:p.ticks};
    if(estado.situacao==="falha_local")publicar(terminal?"terminal_pendente":agora()>=expira?"expirado":"offline");
    else if(terminal&&!bloquear())publicar("terminal_pendente");
    else publicar(estado.situacao);
    // Terminal dispara imediatamente; demais prefixos são coalescidos, sem aguardar rede.
    if(!fechando&&(terminal||agora()-ultimoEnvio>=intervalo))void pulso();
    return true;
   }
  }
  publicar("falha_local");return false;
 }
 function guardar(p:PrefixoCampanhaEconomiaWilddraw):Promise<boolean>{
  if(gravacaoLocal)return Promise.resolve(false);
  gravacaoLocal=guardarImpl(p).finally(()=>{gravacaoLocal=undefined;});
  return gravacaoLocal;
 }
 async function ciclo(){
  if(!soltar||fechado||bloquear()||!contaAtiva()){if(!contaAtiva())publicar("conflito");return;}
  ultimoEnvio=agora();
  const local=await op.filaLocal.ler().catch(()=>null);
  if(!mesmo(local)){publicar("conflito");return;}
  if(local!.ticket?.estado==="LIQUIDADA"&&local!.liquidacao){
   terminal=true;publicar("liquidado",{liquidacao:local!.liquidacao,ticksLocais:local!.prefixo.ticks});return;
  }
  if(local!.ticket?.estado!=="ABERTA"){publicar("conflito");return;}
  terminal=local!.prefixo.terminou;
  let vencidoSemDono=false;
  if(!terminal){
   try{
    const l=await op.renovar(v.idLease,v.epoch);
    if(l.situacao==="lease_perdido"&&op.permitirOfflineAposLease===true&&!l.atual.ocupada){
     // Não readquire um lease nem transfere outro aparelho. O PUT/recibo só será
     // aceito se o servidor mantiver o mesmo epoch, mesmo após a expiração.
     vencidoSemDono=true;expira=Math.min(expira,agora());
    }else if(l.situacao!=="ativa"||l.idLease!==v.idLease||l.epoch!==v.epoch||!Number.isFinite(Date.parse(l.expiraEm))){publicar("conflito");return;}
    else expira=Date.parse(l.expiraEm);
   }catch(e){
    if(perdaDefinitiva(e)){publicar("conflito");return;}
    publicar(agora()>=expira?"expirado":"offline");return;
   }
   if(!contaAtiva()||fechado){publicar("conflito");return;}
  }
  const sync=await op.filaRede.sincronizarPrefixo();
  if(sync.remoto)estado={...estado,ticksRemotos:sync.remoto.ticks};
  if(!contaAtiva()||fechado){publicar("conflito");return;}
  if(terminal){
   // Mesmo se GET devolveu LIQUIDADA após perda de resposta, repetir POST idempotente
   // recupera o recibo original. O servidor cerca epoch e deriva receita pelo replay.
   const pago=await op.filaRede.liquidar();
   if(mesmo(pago.registro)&&pago.situacao==="liquidada"&&pago.registro?.liquidacao){
    publicar("liquidado",{liquidacao:pago.registro.liquidacao,ticksLocais:pago.registro.prefixo.ticks,ticksRemotos:pago.registro.prefixo.ticks});return;
   }
   publicar(sync.situacao==="conflito"||pago.situacao==="conflito"?"conflito":"terminal_pendente");return;
  }
  if(sync.situacao==="conflito"){publicar("conflito");return;}
  // Falha CAS de metadados pode ser checkpoint local concorrente; próxima cadência repete UUID.
  publicar(vencidoSemDono?"expirado":sync.situacao==="sincronizado"?"ativo":"offline");
 }
 function pulso():Promise<void>{
  if(rede)return rede;
  if(fechado||bloquear()||!soltar||estado.situacao==="liquidado")return Promise.resolve();
  rede=ciclo().catch(e=>{publicar(perdaDefinitiva(e)?"conflito":terminal?"terminal_pendente":agora()>=expira?"expirado":"offline");}).finally(()=>{rede=undefined;});
  return rede;
 }
 function abrir():Promise<boolean>{
  if(abertura)return abertura;
  abertura=(async()=>{
   if(fechado||fechando||!contaAtiva())return false;
   soltar=await lock(op.conta);
   if(!soltar){publicar("conflito");return false;}
   if(fechado||fechando||!contaAtiva()){soltar();soltar=null;publicar("conflito");return false;}
   await pulso();
   if(!op.semTimer&&!bloquear()&&!fechado)timer=setInterval(()=>void pulso(),intervalo);
   return !bloquear()&&(terminal||podeAvancar());
  })().catch(()=>{publicar("falha_local");return false;});
  return abertura;
 }
 /** Pausa e encerra ownership local; liberar servidor só depois de prefixo sincronizado
  * ou recibo. Offline mantém lease até expirar e a prova local para reconciliação. */
 async function fechar(){
  if(fechado||fechando)return;fechando=true;if(timer)clearInterval(timer);
  try{
   if(abertura)await abertura;
   if(gravacaoLocal)await gravacaoLocal;
   if(rede)await rede;
   const atual=await op.filaLocal.ler().catch(()=>null);
   if(soltar&&contaAtiva()&&mesmo(atual)&&!bloquear()){
    if(atual?.ticket?.estado==="LIQUIDADA")await op.liberar(v.idLease,v.epoch).catch(()=>undefined);
    else if(atual?.ticket?.estado==="ABERTA"){
     const sync=await op.filaRede.sincronizarPrefixo().catch(()=>null);
     if(sync?.situacao==="sincronizado")await op.liberar(v.idLease,v.epoch).catch(()=>undefined);
    }
   }
  }finally{fechado=true;soltar?.();soltar=null;publicar("encerrado");}
 }
 const sessaoMotor:SessaoMotorEconomiaWilddraw={regras:regrasDoTicketVerificadoWilddraw(ticket),prefixo:structuredClone(inicial.prefixo),guardar,podeAvancar};
 return {abrir,fechar,pulso,estado:()=>({...estado}),sessaoMotor};
}
