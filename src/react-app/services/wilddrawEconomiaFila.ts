import {criarGravadorCampanhaEconomiaV4} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaV4Wilddraw.ts";
import {criarGravadorCampanhaEconomiaV3} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaV3Wilddraw.ts";
import {criarGravadorCampanhaEconomiaWilddraw,estendePrefixoCampanhaEconomiaWilddraw,ticksPrefixoCampanhaEconomiaWilddraw,type PrefixoCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaWilddraw.ts";
import {validarTicketEconomiaWilddraw,validarPrefixoRemotoEconomiaWilddraw,regrasDoTicketEconomiaWilddraw,type TicketEconomiaWilddraw,type VinculoEconomiaWilddraw,type LiquidacaoEconomiaWilddraw,type PrefixoRemotoEconomiaWilddraw,type OperacaoPrefixoEconomiaWilddraw} from "./wilddrawEconomiaTransporte.ts";
import {criarGravadorCampanhaEconomiaV2} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaV2Wilddraw.ts";
import {validarTicketEconomiaCampanhaWilddraw,regrasDoTicketEconomiaV2Wilddraw,regrasDoTicketEconomiaV3Wilddraw,regrasDoTicketEconomiaV4Wilddraw,mesmaCargaOficialWilddraw,validarLiquidacaoNormalizadaV2Wilddraw,type criarTransporteEconomiaV2Wilddraw,type criarTransporteEconomiaVersoesWilddraw,type TicketEconomiaCampanhaWilddraw,type LiquidacaoEconomiaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
export type TicketVerificadoWilddraw=TicketEconomiaWilddraw|TicketEconomiaCampanhaWilddraw;
export type LiquidacaoVerificadaWilddraw=LiquidacaoEconomiaWilddraw|LiquidacaoEconomiaV2Wilddraw;
export type EncerramentoRemotoV2Wilddraw={ticket:TicketEconomiaCampanhaWilddraw;recibo:LiquidacaoEconomiaV2Wilddraw|null;idReserva?:string};
export type RegistroProvaEconomiaWilddraw={v:1;conta:number;seq:number;idOperacao:string;vinculo:VinculoEconomiaWilddraw;ticket:TicketVerificadoWilddraw|null;capituloSolicitado?:number;prefixo:PrefixoCampanhaEconomiaWilddraw;liquidacao:LiquidacaoVerificadaWilddraw|null;prefixoPendente?:OperacaoPrefixoEconomiaWilddraw;arquivada?:EncerramentoRemotoV2Wilddraw};
export type RepoProvaEconomiaWilddraw={ler:(conta:number)=>Promise<unknown>;trocar:(conta:number,esperada:number,registro:RegistroProvaEconomiaWilddraw)=>Promise<boolean>;arquivar?:(conta:number,esperada:number,registro:RegistroProvaEconomiaWilddraw)=>Promise<boolean>};
export type ApiProvaEconomiaWilddraw={
 versao?:"campanha-inicial-v1"|"campanha-loot-v2"|"campanha-aprimorada-v3";
 emitir?:(id:string,v:VinculoEconomiaWilddraw)=>Promise<TicketEconomiaWilddraw>;
 emitirV2?:(id:string,v:VinculoEconomiaWilddraw,capitulo:number)=>Promise<TicketEconomiaCampanhaWilddraw>;
 operacao?:(id:string)=>Promise<TicketEconomiaCampanhaWilddraw|null>;
 recibo?:(id:string)=>Promise<LiquidacaoEconomiaV2Wilddraw>;
 transferir:(id:string,v:VinculoEconomiaWilddraw,confirmar:true)=>Promise<TicketVerificadoWilddraw>;
 cancelar:(id:string,v:VinculoEconomiaWilddraw,confirmar:true)=>Promise<TicketVerificadoWilddraw>;
 liquidar:(id:string,v:VinculoEconomiaWilddraw,q:PrefixoCampanhaEconomiaWilddraw["quadros"])=>Promise<LiquidacaoVerificadaWilddraw>;
 prefixo?:(id:string)=>Promise<PrefixoRemotoEconomiaWilddraw>;
 guardarPrefixo?:(id:string,p:OperacaoPrefixoEconomiaWilddraw)=>Promise<PrefixoRemotoEconomiaWilddraw>;
 consultar?:(id:string)=>Promise<TicketVerificadoWilddraw>;
};
/** Adapter explícito: a fila V2 nunca usa os endpoints V1, inclusive em retry. */
export function apiFilaEconomiaV2Wilddraw(t:ReturnType<typeof criarTransporteEconomiaV2Wilddraw>):ApiProvaEconomiaWilddraw{
 return adaptarFilaCampanha(t,"campanha-loot-v2");
}
export function apiFilaEconomiaVersoesWilddraw(t:ReturnType<typeof criarTransporteEconomiaVersoesWilddraw>):ApiProvaEconomiaWilddraw{
 return adaptarFilaCampanha(t,"campanha-aprimorada-v3");
}
function adaptarFilaCampanha(t:ReturnType<typeof criarTransporteEconomiaVersoesWilddraw>,versao:"campanha-loot-v2"|"campanha-aprimorada-v3"):ApiProvaEconomiaWilddraw{
 const prazo=()=>AbortSignal.timeout(15000);
 return {versao,emitirV2:(i,v,c)=>t.emitir(i,v,c,prazo()),operacao:i=>t.operacao(i,prazo()),recibo:i=>t.recibo(i,prazo()),consultar:i=>t.consultar(i,prazo()),transferir:(i,v,c)=>t.transferir(i,v,c,prazo()),cancelar:(i,v,c)=>t.cancelar(i,v,c,prazo()),liquidar:(i,v,q)=>t.liquidar(i,v,q,AbortSignal.timeout(75000)),prefixo:i=>t.prefixo(i,prazo()),guardarPrefixo:(i,p)=>t.guardarPrefixo(i,p,AbortSignal.timeout(30000))};
}
export type EstadoSyncPrefixoEconomiaWilddraw={situacao:"sincronizado"|"pendente"|"conflito"|"falha_local";registro?:RegistroProvaEconomiaWilddraw;remoto?:PrefixoRemotoEconomiaWilddraw};
export type EstadoProvaEconomiaWilddraw={situacao:"local"|"pendente"|"liquidada"|"cancelada"|"conflito"|"falha_local";registro?:RegistroProvaEconomiaWilddraw};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const int=(x:unknown,min=0,max=Number.MAX_SAFE_INTEGER):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=min&&x<=max;
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const vinculo=(x:unknown):x is VinculoEconomiaWilddraw=>obj(x)&&uuid(x.idLease)&&int(x.epoch,1);
const mesmoVinculo=(a:VinculoEconomiaWilddraw,b:VinculoEconomiaWilddraw)=>a.idLease===b.idLease&&a.epoch===b.epoch;
const vazio=():PrefixoCampanhaEconomiaWilddraw=>({quadros:[],ticks:0,terminou:false});
const prefixoValido=(x:unknown):x is PrefixoCampanhaEconomiaWilddraw=>obj(x)&&int(x.ticks,0,60_000)&&ticksPrefixoCampanhaEconomiaWilddraw(x.quadros)===x.ticks&&typeof x.terminou==="boolean"&&(!x.terminou||x.ticks>0);
const igualPrefixo=(a:PrefixoCampanhaEconomiaWilddraw,b:PrefixoCampanhaEconomiaWilddraw)=>a.ticks===b.ticks&&a.terminou===b.terminou&&JSON.stringify(a.quadros)===JSON.stringify(b.quadros);
const doRemoto=(r:PrefixoRemotoEconomiaWilddraw):PrefixoCampanhaEconomiaWilddraw=>({ticks:r.ticks,terminou:r.terminalDeclarado,quadros:r.quadros});
const extende=(a:PrefixoCampanhaEconomiaWilddraw,b:PrefixoCampanhaEconomiaWilddraw)=>a.terminou?igualPrefixo(a,b):estendePrefixoCampanhaEconomiaWilddraw(a.quadros,b.quadros);
export function validarTicketVerificadoWilddraw(x:unknown):TicketVerificadoWilddraw|undefined{
 return obj(x)&&(x.versao==="campanha-loot-v2"||x.versao==="campanha-aprimorada-v3"||x.versao==="campanha-reliquia-v4")?validarTicketEconomiaCampanhaWilddraw(x):validarTicketEconomiaWilddraw(x);
}
export function regrasDoTicketVerificadoWilddraw(t:TicketVerificadoWilddraw){
 return t.versao==="campanha-reliquia-v4"?regrasDoTicketEconomiaV4Wilddraw(t):t.versao==="campanha-aprimorada-v3"?regrasDoTicketEconomiaV3Wilddraw(t):t.versao==="campanha-loot-v2"?regrasDoTicketEconomiaV2Wilddraw(t):regrasDoTicketEconomiaWilddraw(t);
}
export function mesmoTicketVerificadoWilddraw(a:TicketVerificadoWilddraw,b:TicketVerificadoWilddraw){
 if(a.idPartida!==b.idPartida||a.versao!==b.versao||a.raiz!==b.raiz||a.sementeCombate!==b.sementeCombate)return false;
 if(a.versao==="campanha-inicial-v1")return true;
 if(b.versao==="campanha-inicial-v1"||a.capitulo!==b.capitulo||a.bioma!==b.bioma||a.repeticao!==b.repeticao||a.vagasLoot!==b.vagasLoot)return false;
 return mesmaCargaOficialWilddraw(a,b);
}
function checkpointDoTicket(t:TicketVerificadoWilddraw,p:PrefixoCampanhaEconomiaWilddraw){
 return t.versao==="campanha-reliquia-v4"?criarGravadorCampanhaEconomiaV4(regrasDoTicketEconomiaV4Wilddraw(t),p.quadros).checkpoint():t.versao==="campanha-aprimorada-v3"?criarGravadorCampanhaEconomiaV3(regrasDoTicketEconomiaV3Wilddraw(t),p.quadros).checkpoint():t.versao==="campanha-loot-v2"?criarGravadorCampanhaEconomiaV2(regrasDoTicketEconomiaV2Wilddraw(t),p.quadros).checkpoint():criarGravadorCampanhaEconomiaWilddraw(regrasDoTicketEconomiaWilddraw(t),p.quadros).checkpoint();
}
function liquidacaoValida(v:unknown,id:string,ticks:number):v is LiquidacaoEconomiaWilddraw{
 if(!obj(v)||Object.hasOwn(v,"progressaoV2")||!obj(v.recibo)||!obj(v.carteira)||typeof v.idempotente!=="boolean")return false;
 const r=v.recibo,c=v.carteira;
 return r.partida===id&&r.ticks===ticks&&int(r.revisao,1)&&int(r.moedas,0,1_000_000)&&int(r.diamantes,0,1_000_000)&&int(r.abates,0,1_000_000)&&typeof r.capituloConcluido==="boolean"
  &&int(c.revisao,r.revisao)&&int(c.moedas)&&int(c.diamantes);
}
function liquidacaoDoTicket(v:unknown,t:TicketVerificadoWilddraw,ticks:number):v is LiquidacaoVerificadaWilddraw{
 return t.versao!=="campanha-inicial-v1"?validarLiquidacaoNormalizadaV2Wilddraw(v,t,ticks):liquidacaoValida(v,t.idPartida,ticks);
}
/** Encerramento confirmado pelo servidor, nao e um recibo do prefixo local. */
export function encerramentoRemotoValidoWilddraw(x:unknown,r:RegistroProvaEconomiaWilddraw):x is EncerramentoRemotoV2Wilddraw{
 if(!obj(x)||x.idReserva!==undefined&&!uuid(x.idReserva)||!int(r.capituloSolicitado,1,1_000_000))return false;
 const t=validarTicketEconomiaCampanhaWilddraw(x.ticket);
 if(!t||t.estado==="ABERTA"||t.capitulo!==r.capituloSolicitado||t.epoch<r.vinculo.epoch||r.ticket&&(r.ticket.versao==="campanha-inicial-v1"||!mesmoTicketVerificadoWilddraw(r.ticket,t)||r.ticket.estado!=="ABERTA"))return false;
 return t.estado==="CANCELADA"?x.recibo===null:obj(x.recibo)&&obj(x.recibo.recibo)&&int(x.recibo.recibo.ticks,1,60_000)&&validarLiquidacaoNormalizadaV2Wilddraw(x.recibo,t,x.recibo.recibo.ticks);
}
export function provaAtivaEconomiaWilddraw(r:RegistroProvaEconomiaWilddraw|null|undefined){return !!r&&!r.arquivada&&(!r.ticket||r.ticket.estado==="ABERTA");}
export function registroProvaEconomiaValido(x:unknown,conta:number):x is RegistroProvaEconomiaWilddraw{
 if(!obj(x)||x.v!==1||x.conta!==conta||!int(conta,1)||!int(x.seq,1)||!uuid(x.idOperacao)||!vinculo(x.vinculo)||!prefixoValido(x.prefixo))return false;
 if(x.capituloSolicitado!==undefined&&!int(x.capituloSolicitado,1,1_000_000))return false;
 if(x.prefixoPendente!==undefined){
  const p=x.prefixoPendente;if(!obj(p)||!uuid(p.idOperacao)||!int(p.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||!vinculo(p.vinculo)||!prefixoValido(p.prefixo)||p.prefixo.ticks===0||!extende(p.prefixo,x.prefixo))return false;
 }
 if(x.ticket===null)return x.prefixoPendente===undefined&&x.liquidacao===null&&x.prefixo.ticks===0&&!x.prefixo.terminou&&(x.arquivada===undefined||encerramentoRemotoValidoWilddraw(x.arquivada,x as RegistroProvaEconomiaWilddraw));
 const t=validarTicketVerificadoWilddraw(x.ticket);if(!t||t.epoch!==x.vinculo.epoch)return false;
 if(t.versao!=="campanha-inicial-v1"?t.capitulo!==x.capituloSolicitado:x.capituloSolicitado!==undefined)return false;
 if(t.estado!=="ABERTA"&&x.prefixoPendente!==undefined)return false;
 if(x.arquivada!==undefined&&!encerramentoRemotoValidoWilddraw(x.arquivada,x as RegistroProvaEconomiaWilddraw))return false;
 if(t.estado==="LIQUIDADA")return x.prefixo.terminou&&liquidacaoDoTicket(x.liquidacao,t,x.prefixo.ticks);
 return x.liquidacao===null;
}
/** Uma prova ativa por conta, não um slot. Lease é autorização específica da partida, nunca
 * token de login. O quadro terminal precisa estar durável antes do POST de liquidação. */
export function criarFilaProvaEconomiaWilddraw(conta:number,repo:RepoProvaEconomiaWilddraw,api:ApiProvaEconomiaWilddraw,novoId:()=>string=()=>crypto.randomUUID()){
 if(!int(conta,1))throw Error("Conta inválida.");
 const versao=api.versao??"campanha-inicial-v1",v2=versao!=="campanha-inicial-v1";
 if(v2?(!api.emitirV2||api.emitir!==undefined):(!api.emitir||api.emitirV2!==undefined))throw Error("API econômica incompatível.");
 const aceita=(t:TicketVerificadoWilddraw|null|undefined)=>t?.versao===versao||versao==="campanha-aprimorada-v3"&&(t?.versao==="campanha-loot-v2"||t?.versao==="campanha-reliquia-v4");
 let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler():Promise<RegistroProvaEconomiaWilddraw|null>{
  const r=await repo.ler(conta);if(r===null||r===undefined)return null;if(!registroProvaEconomiaValido(r,conta))throw Error("Prova corrompida; preservada.");return r;
 }
 async function gravar(antes:RegistroProvaEconomiaWilddraw|null,novo:Omit<RegistroProvaEconomiaWilddraw,"seq">){
  const n={...novo,seq:(antes?.seq??0)+1};
  if(!registroProvaEconomiaValido(n,conta)||!await repo.trocar(conta,antes?.seq??0,n))throw Error("Outra aba alterou a prova; preservada.");
  return n;
 }
 const local=(r:RegistroProvaEconomiaWilddraw):EstadoProvaEconomiaWilddraw=>({situacao:r.arquivada?"local":r.ticket?.estado==="LIQUIDADA"?"liquidada":r.ticket?.estado==="CANCELADA"?"cancelada":r.prefixo.terminou||!r.ticket?"pendente":"local",registro:r});
 async function iniciar(v:VinculoEconomiaWilddraw,esperada:number,capitulo?:number):Promise<EstadoProvaEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;
  try{
   r=await ler();if(!vinculo(v)||(r?.seq??0)!==esperada||(v2?!int(capitulo,1,1_000_000):capitulo!==undefined))return {situacao:"falha_local"};
   if(r&&!r.arquivada&&r.ticket?.estado==="ABERTA")return aceita(r.ticket)&&r.capituloSolicitado===capitulo&&mesmoVinculo(r.vinculo,v)?local(r):{situacao:"conflito",registro:r};
   if(r&&!r.arquivada&&!r.ticket&&(!mesmoVinculo(r.vinculo,v)||r.capituloSolicitado!==capitulo))return {situacao:"conflito",registro:r};
   if(!v2&&r?.capituloSolicitado!==undefined)return {situacao:"conflito",registro:r};
   if(!r||r.ticket||r.arquivada)r=await gravar(r,{v:1,conta,idOperacao:novoId(),vinculo:v,ticket:null,...(v2?{capituloSolicitado:capitulo}:{}),prefixo:vazio(),liquidacao:null});
  }catch{return {situacao:"falha_local"};}
  // Se a emissão chegou ao servidor mas a resposta caiu, reutiliza exatamente o mesmo UUID.
  try{
   const ticket=v2?await api.emitirV2!(r.idOperacao,r.vinculo,r.capituloSolicitado!):await api.emitir!(r.idOperacao,r.vinculo);
   if(!validarTicketVerificadoWilddraw(ticket)||!aceita(ticket)||(ticket.versao!=="campanha-inicial-v1"&&ticket.capitulo!==r.capituloSolicitado)||ticket.estado!=="ABERTA"||ticket.epoch!==r.vinculo.epoch)return {situacao:"conflito",registro:r};
   return local(await gravar(r,{...r,ticket}));
  }catch{return {situacao:"pendente",registro:r};}
 }
 async function guardar(p:PrefixoCampanhaEconomiaWilddraw,esperada:number):Promise<EstadoProvaEconomiaWilddraw>{
  try{
   const r=await ler();
   if(!r||r.arquivada||r.seq!==esperada||!aceita(r.ticket)||r.ticket?.estado!=="ABERTA"||!prefixoValido(p)||!estendePrefixoCampanhaEconomiaWilddraw(r.prefixo.quadros,p.quadros))return {situacao:"falha_local"};
   if(r.prefixo.terminou){
    // Terminal é imutável, mesmo quando o clique de salvar é repetido.
    if(!p.terminou||p.ticks!==r.prefixo.ticks||JSON.stringify(p.quadros)!==JSON.stringify(r.prefixo.quadros))return {situacao:"conflito",registro:r};
    return local(r);
   }
   if(p.ticks===r.prefixo.ticks&&p.terminou===r.prefixo.terminou)return local(r);
   return local(await gravar(r,{...r,prefixo:structuredClone(p)}));
  }catch{return {situacao:"falha_local"};}
 }
 async function liquidar():Promise<EstadoProvaEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;try{r=await ler();}catch{return {situacao:"falha_local"};}
  if(!r||r.arquivada)return {situacao:"local",registro:r??undefined};
  if(r.ticket&&!aceita(r.ticket))return {situacao:"conflito",registro:r};
  if(r.ticket?.estado!=="ABERTA"||!r.prefixo.terminou)return local(r);
  try{
   const l=await api.liquidar(r.ticket.idPartida,r.vinculo,r.prefixo.quadros);
   if(!liquidacaoDoTicket(l,r.ticket,r.prefixo.ticks))return {situacao:"conflito",registro:r};
   return local(await gravar(r,{...r,prefixoPendente:undefined,ticket:{...r.ticket,estado:"LIQUIDADA"},liquidacao:l}));
  }catch{return {situacao:"pendente",registro:r};}
 }
 async function transferir(v:VinculoEconomiaWilddraw,confirmar:true):Promise<EstadoProvaEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;try{r=await ler();}catch{return {situacao:"falha_local"};}
  if(!r||r.arquivada||!aceita(r.ticket)||r.ticket?.estado!=="ABERTA"||confirmar!==true||r.prefixoPendente!==undefined||!vinculo(v)||v.epoch<=r.vinculo.epoch)return {situacao:"conflito",registro:r??undefined};
  try{
   let prefixo=r.prefixo,remoto:PrefixoRemotoEconomiaWilddraw|undefined;
   // Uma volta ao aparelho anterior pode ter prefixo local mais antigo. Nunca
   // substitua uma ramificação divergente: só adote extensão reexecutável.
   if(v2&&api.prefixo&&api.consultar){
    const atual=await api.consultar(r.ticket.idPartida);
    remoto=await api.prefixo(r.ticket.idPartida);
    if(!validarTicketVerificadoWilddraw(atual)||!mesmoTicketVerificadoWilddraw(r.ticket,atual)||atual.estado!=="ABERTA"||atual.epoch>v.epoch||!validarPrefixoRemotoEconomiaWilddraw(remoto,r.ticket.idPartida)||remoto.epoch>v.epoch)return {situacao:"conflito",registro:r};
    const rp=doRemoto(remoto);
    if(!extende(rp,prefixo)){
     if(!extende(prefixo,rp)||!igualPrefixo(checkpointDoTicket(atual,rp),rp))return {situacao:"conflito",registro:r};
     prefixo=rp;
    }
   }
   const t=await api.transferir(r.ticket.idPartida,v,true);
   if(!validarTicketVerificadoWilddraw(t)||!mesmoTicketVerificadoWilddraw(r.ticket,t)||t.estado!=="ABERTA"||t.epoch!==v.epoch)return {situacao:"conflito",registro:r};
   if(remoto&&api.prefixo){
    const depois=await api.prefixo(t.idPartida);
    if(!validarPrefixoRemotoEconomiaWilddraw(depois,t.idPartida)||depois.revisao!==remoto.revisao||!igualPrefixo(doRemoto(depois),doRemoto(remoto)))return {situacao:"conflito",registro:r};
   }
   return local(await gravar(r,{...r,vinculo:v,ticket:t,prefixo}));
  }catch{return {situacao:"pendente",registro:r};}
 }
 async function cancelar(confirmar:true):Promise<EstadoProvaEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;try{r=await ler();}catch{return {situacao:"falha_local"};}
  if(!r||r.arquivada||!aceita(r.ticket)||r.ticket?.estado!=="ABERTA"||confirmar!==true)return {situacao:"conflito",registro:r??undefined};
  try{
   const t=await api.cancelar(r.ticket.idPartida,r.vinculo,true);
   if(!validarTicketVerificadoWilddraw(t)||!mesmoTicketVerificadoWilddraw(r.ticket,t)||t.estado!=="CANCELADA"||t.epoch!==r.vinculo.epoch)return {situacao:"conflito",registro:r};
   return local(await gravar(r,{...r,prefixoPendente:undefined,ticket:t}));
  }catch{return {situacao:"pendente",registro:r};}
 }
 /** Salva entradas privadas para retomada em outro aparelho. Nunca envia saldo/estado nativo.
  * Se a rede cai, o mesmo UUID/base/corpo continuam no IDB; se diverge, preserva ambos. */
 async function sincronizarPrefixo():Promise<EstadoSyncPrefixoEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;
  try{r=await ler();}catch{return {situacao:"falha_local"};}
  if(r?.ticket&&!aceita(r.ticket))return {situacao:"conflito",registro:r};
  if(!r||r.arquivada||r.ticket?.estado!=="ABERTA"||!api.prefixo||!api.guardarPrefixo||!api.consultar)return {situacao:"pendente",registro:r??undefined};
  const id=r.ticket.idPartida;
  let remoto:PrefixoRemotoEconomiaWilddraw|undefined;
  try{
   const ticketAtual=await api.consultar(id);
   if(!validarTicketVerificadoWilddraw(ticketAtual)||!mesmoTicketVerificadoWilddraw(r.ticket,ticketAtual)||ticketAtual.estado!=="ABERTA"||ticketAtual.epoch!==r.vinculo.epoch)return {situacao:"conflito",registro:r};
   if(!r.prefixoPendente){
    remoto=await api.prefixo(id);
    if(!validarPrefixoRemotoEconomiaWilddraw(remoto,id)||remoto.epoch>r.vinculo.epoch||!extende(doRemoto(remoto),r.prefixo))return {situacao:"conflito",registro:r,remoto};
    if(igualPrefixo(doRemoto(remoto),r.prefixo))return {situacao:"sincronizado",registro:r,remoto};
    const p:OperacaoPrefixoEconomiaWilddraw={idOperacao:novoId(),revisaoBase:remoto.revisao,vinculo:r.vinculo,prefixo:structuredClone(r.prefixo)};
    try{r=await gravar(r,{...r,prefixoPendente:p});}catch{return {situacao:"falha_local",registro:r,remoto};}
   }
   const p=r.prefixoPendente!;
   if(!mesmoVinculo(p.vinculo,r.vinculo))return {situacao:"conflito",registro:r,remoto};
   remoto=await api.guardarPrefixo(id,p);
   if(!validarPrefixoRemotoEconomiaWilddraw(remoto,id)||remoto.revisao!==p.revisaoBase+1||remoto.idOperacao!==p.idOperacao||remoto.epoch!==p.vinculo.epoch||!igualPrefixo(doRemoto(remoto),p.prefixo))return {situacao:"conflito",registro:r,remoto};
   try{r=await gravar(r,{...r,prefixoPendente:undefined});}catch{return {situacao:"falha_local",registro:r,remoto};}
   return {situacao:igualPrefixo(r.prefixo,doRemoto(remoto))?"sincronizado":"pendente",registro:r,remoto};
  }catch(err){
   const conflito=obj(err)&&err.status===409;
   if(conflito){try{remoto=await api.prefixo(id);}catch{/* preservar operação */}}
   return {situacao:conflito?"conflito":"pendente",registro:r,remoto};
  }
 }
 /** Adoção explícita em aparelho vazio/encerrado. Valida replay antes de assumir o ticket.
  * Não sobrescreve tentativa local ativa nem usa prefixo remoto como prova de recompensa. */
 async function adotarRemoto(id:string,v:VinculoEconomiaWilddraw,confirmar:true,esperada:number,intencao?:TicketEconomiaCampanhaWilddraw):Promise<EstadoSyncPrefixoEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;
  try{r=await ler();}catch{return {situacao:"falha_local"};}
  const recuperar=!!(v2&&intencao&&r&&!r.arquivada&&!r.ticket&&r.capituloSolicitado===intencao.capitulo&&r.prefixo.ticks===0&&!r.prefixo.terminou&&!r.prefixoPendente&&v.epoch>=r.vinculo.epoch);
  if(confirmar!==true||!uuid(id)||!vinculo(v)||(r?.seq??0)!==esperada||provaAtivaEconomiaWilddraw(r)&&!recuperar||!api.prefixo||!api.consultar)return {situacao:"conflito",registro:r??undefined};
  let remoto:PrefixoRemotoEconomiaWilddraw|undefined;
  try{
   const t=await api.consultar(id);remoto=await api.prefixo(id);
   if(!validarTicketVerificadoWilddraw(t)||!aceita(t)||intencao&&!mesmoTicketVerificadoWilddraw(intencao,t)||(!v2&&r?.capituloSolicitado!==undefined)||t.idPartida!==id||t.estado!=="ABERTA"||t.epoch>v.epoch||!validarPrefixoRemotoEconomiaWilddraw(remoto,id)||remoto.epoch>v.epoch)return {situacao:"conflito",registro:r??undefined,remoto};
   const prefixo=doRemoto(remoto),cp=checkpointDoTicket(t,prefixo);
   if(!igualPrefixo(cp,prefixo))return {situacao:"conflito",registro:r??undefined,remoto};
   // Mesmo epoch permite repetir transferência aplicada cuja resposta se perdeu.
   const novo=await api.transferir(id,v,true);
   if(!validarTicketVerificadoWilddraw(novo)||!mesmoTicketVerificadoWilddraw(t,novo)||novo.epoch!==v.epoch||novo.estado!=="ABERTA")return {situacao:"conflito",registro:r??undefined,remoto};
   const depois=await api.prefixo(id);
   if(!validarPrefixoRemotoEconomiaWilddraw(depois,id)||depois.revisao!==remoto.revisao||!igualPrefixo(doRemoto(depois),prefixo))return {situacao:"conflito",registro:r??undefined,remoto:depois};
   try{r=await gravar(r,{v:1,conta,idOperacao:recuperar?r!.idOperacao:novoId(),vinculo:v,ticket:novo,...(novo.versao!=="campanha-inicial-v1"?{capituloSolicitado:novo.capitulo}:{}),prefixo,liquidacao:null});}catch{return {situacao:"falha_local",registro:r??undefined,remoto};}
   return {situacao:"sincronizado",registro:r,remoto:depois};
  }catch{return {situacao:"pendente",registro:r??undefined,remoto};}
 }
 /** Emissão cuja resposta se perdeu: recuperar somente o UUID original da conta.
  * Sem ticket, o prefixo é vazio. Nunca troca o capítulo nem cria outro pedido. */
 async function recuperarIntencao(v:VinculoEconomiaWilddraw,confirmar:true,esperada:number):Promise<EstadoProvaEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;try{r=await ler();}catch{return {situacao:"falha_local"};}
  if(!v2||!api.operacao||confirmar!==true||!r||r.arquivada||r.seq!==esperada||r.ticket||!int(r.capituloSolicitado,1,1_000_000)||r.prefixo.ticks!==0||r.prefixo.terminou||r.prefixoPendente||!vinculo(v)||v.epoch<r.vinculo.epoch||v.epoch===r.vinculo.epoch&&!mesmoVinculo(v,r.vinculo))return {situacao:"conflito",registro:r??undefined};
  try{
   const remoto=await api.operacao(r.idOperacao);
   if(remoto!==null){
    if(!validarTicketVerificadoWilddraw(remoto)||!aceita(remoto)||remoto.capitulo!==r.capituloSolicitado||remoto.estado!=="ABERTA"||remoto.epoch>v.epoch)return {situacao:"conflito",registro:r};
    const a=await adotarRemoto(remoto.idPartida,v,true,r.seq,remoto);
    return a.situacao==="sincronizado"&&a.registro?local(a.registro):{situacao:a.situacao==="sincronizado"?"falha_local":a.situacao,registro:a.registro};
   }
   // A operação não chegou: o novo vínculo é persistido antes do retry do mesmo UUID.
   // O servidor valida lease e unicidade, inclusive se outra tentativa abriu na corrida.
   if(!mesmoVinculo(r.vinculo,v))r=await gravar(r,{...r,vinculo:v});
   return iniciar(v,r.seq,r.capituloSolicitado);
  }catch{return {situacao:"pendente",registro:r};}
 }
 /** Arquiva sem recreditar, sem perder prefixo nem baixar o contador CAS. */
 async function arquivarEncerrada(confirmar:true,esperada:number,idReserva?:string):Promise<EstadoProvaEconomiaWilddraw>{
  let r:RegistroProvaEconomiaWilddraw|null;try{r=await ler();}catch{return {situacao:"falha_local"};}
  if(!v2||!r||!provaAtivaEconomiaWilddraw(r)||r.seq!==esperada||confirmar!==true||!api.operacao||!api.consultar||!repo.arquivar||!int(r.capituloSolicitado,1,1_000_000))return {situacao:"conflito",registro:r??undefined};
  try{
   const t=r.ticket?await api.consultar(r.ticket.idPartida):await api.operacao(r.idOperacao);
   if(!t||!aceita(t)||t.estado==="ABERTA")return {situacao:"conflito",registro:r};
   const recibo=t.estado==="LIQUIDADA"?await api.recibo?.(t.idPartida):null;
   const arquivo={ticket:t,recibo,...(idReserva?{idReserva}:{})};if(!encerramentoRemotoValidoWilddraw(arquivo,r))return {situacao:"conflito",registro:r};
   const n={...r,seq:r.seq+1,arquivada:arquivo};
   if(!registroProvaEconomiaValido(n,conta)||!await repo.arquivar(conta,r.seq,n))return {situacao:"falha_local",registro:r};
   return local(n);
  }catch{return {situacao:"pendente",registro:r};}
 }
 return {ler:()=>serial(ler),arquivarEncerrada:(c:true,seq:number,reserva?:string)=>serial(()=>arquivarEncerrada(c,seq,reserva)),iniciar:(v:VinculoEconomiaWilddraw,seq:number,capitulo?:number)=>serial(()=>iniciar(v,seq,capitulo)),guardar:(p:PrefixoCampanhaEconomiaWilddraw,seq:number)=>serial(()=>guardar(p,seq)),liquidar:()=>serial(liquidar),sincronizarPrefixo:()=>serial(sincronizarPrefixo),adotarRemoto:(id:string,v:VinculoEconomiaWilddraw,c:true,seq:number)=>serial(()=>adotarRemoto(id,v,c,seq)),transferir:(v:VinculoEconomiaWilddraw,c:true)=>serial(()=>transferir(v,c)),recuperarIntencao:(v:VinculoEconomiaWilddraw,c:true,seq:number)=>serial(()=>recuperarIntencao(v,c,seq)),cancelar:(c:true)=>serial(()=>cancelar(c))};
}
const BANCO="nord-games-wilddraw-prova-economia-v1",TABELA="contas",ARQUIVO="arquivos";
async function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,2);let bloqueado=false;r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(TABELA))r.result.createObjectStore(TABELA,{keyPath:"conta"});if(!r.result.objectStoreNames.contains(ARQUIVO))r.result.createObjectStore(ARQUIVO,{keyPath:["conta","seq"]});};
 r.onblocked=()=>{bloqueado=true;reject(Error("Prova bloqueada."));};r.onerror=()=>reject(r.error??Error("Prova indisponível."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
export const repositorioProvaEconomiaWilddraw:RepoProvaEconomiaWilddraw={
 async ler(conta){const db=await abrir();try{return await new Promise((resolve,reject)=>{
  const t=db.transaction(TABELA,"readonly"),q=t.objectStore(TABELA).get(conta);
  t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error??Error("Leitura interrompida."));
 });}finally{db.close();}},
 async trocar(conta,esperada,registro){
  if(!registroProvaEconomiaValido(registro,conta)||registro.arquivada||registro.seq!==esperada+1)return false;
  const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
   const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(conta);let ok=false;
   t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Gravação interrompida."));
   q.onsuccess=()=>{const r=q.result;if(r!==undefined&&!registroProvaEconomiaValido(r,conta))return;if((r?.seq??0)!==esperada)return;ok=true;s.put(registro);};
  });}finally{db.close();}
 },
 async arquivar(conta,esperada,registro){
  if(!registroProvaEconomiaValido(registro,conta)||!registro.arquivada||registro.seq!==esperada+1)return false;
  const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
   const t=db.transaction([TABELA,ARQUIVO],"readwrite"),s=t.objectStore(TABELA),q=s.get(conta);let ok=false;
   t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Arquivo interrompido."));
   q.onsuccess=()=>{const r=q.result;if(!registroProvaEconomiaValido(r,conta)||r.seq!==esperada||!provaAtivaEconomiaWilddraw(r)||!encerramentoRemotoValidoWilddraw(registro.arquivada,r))return;
    // Use the exact current record, never a caller-supplied replacement prefix.
    const n={...r,seq:esperada+1,arquivada:registro.arquivada};
    t.objectStore(ARQUIVO).add(n);s.put(n);ok=true;};
  });}finally{db.close();}
 },
};
