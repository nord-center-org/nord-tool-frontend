import {useAudioHubWilddraw} from "./useAudioHubWilddraw";
import type {CapacidadesWilddraw} from "@/react-app/services/wilddrawCapacidades";
import ReliquiaOficialWilddraw from "./ReliquiaOficialWilddraw";
import {useCallback,useEffect,useMemo,useRef,useState,type ComponentProps} from "react";
import type {AvatarConfig} from "@/react-app/utils/avatar";
import {avatarPadrao} from "@/react-app/utils/avatar";
import {wilddrawEconomiaV2Service,wilddrawEconomiaVersoesService,sessaoAtivaEconomiaWilddraw} from "@/react-app/services/wilddrawEconomiaService";
import {wilddrawSaveService} from "@/react-app/services/wilddrawSaveService";
import {provaAtivaEconomiaWilddraw,apiFilaEconomiaV2Wilddraw,apiFilaEconomiaVersoesWilddraw,criarFilaProvaEconomiaWilddraw,repositorioProvaEconomiaWilddraw} from "@/react-app/services/wilddrawEconomiaFila";
import {criarEntradaEconomiaV2Wilddraw,type VisaoEntradaV2Wilddraw} from "@/react-app/services/wilddrawEntradaEconomiaV2";
import {repositorioReservaEntradaV2Wilddraw} from "@/react-app/services/wilddrawReservaEntradaV2";
import {criarCoordenadorEconomiaWilddraw,type EstadoCoordenadorWilddraw} from "@/react-app/services/wilddrawCoordenadorEconomia";
import type {TicketEconomiaCampanhaWilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import MolduraPartida from "../../comum/MolduraPartida";
import {criarMotorLimiar} from "./motorLimiar";
import {PALETA_LIMIAR} from "./CenaLimiar";
import LojaOficialWilddraw from "./LojaOficialWilddraw";
import OficinaOficialWilddraw from "./OficinaOficialWilddraw";
import DescarteOficialWilddraw from "./DescarteOficialWilddraw";
import AprimoramentoOficialWilddraw from "./AprimoramentoOficialWilddraw";
import ForjaRegionalOficialWilddraw from "./ForjaRegionalOficialWilddraw";
import ComercioOficialWilddraw from "./ComercioOficialWilddraw";
import ReforcoOficialWilddraw from "./ReforcoOficialWilddraw";
import InventarioOficialWilddraw,{type AcaoInventarioOficialWilddraw} from "./InventarioOficialWilddraw";

type Coordenador=ReturnType<typeof criarCoordenadorEconomiaWilddraw>;
type Partida={ticket:TicketEconomiaCampanhaWilddraw;coordenador:Coordenador};
const MENSAGENS={sessao:"A sessão mudou. A prova permanece protegida.",indisponivel:"A campanha oficial não está habilitada neste ambiente.",conflito:"Existe outra tentativa ou prova incompatível. Nada foi sobrescrito.",ocupada:"Há um lease ativo. Retome somente se quiser transferir a partida.",pendente:"Solicitação pendente. Tente novamente neste aparelho; o último pedido foi preservado.",falha_local:"Não foi possível confirmar a gravação local. A prova anterior foi preservada."} as const;
const ESTADOS:Record<EstadoCoordenadorWilddraw["situacao"],string>={preparando:"Preparando prova",ativo:"Progresso confirmado",offline:"Offline temporário · prova local",expirado:"Prova offline · sem crédito até confirmar",conflito:"Sessão em outro aparelho · prova preservada",falha_local:"Checkpoint não gravado",terminal_pendente:"Resultado aguardando confirmação",liquidado:"Resultado confirmado pelo servidor",encerrado:"Prova encerrada neste aparelho"};

function PartidaOficial({conta,partida,estado,nome,avatar,aoFechar}:{conta:number;partida:Partida;estado:EstadoCoordenadorWilddraw;nome:string;avatar:AvatarConfig;aoFechar:()=>void}){
 const motor=useRef<ReturnType<typeof criarMotorLimiar>|null>(null),saindo=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const [aviso,setAviso]=useState(""),[ocupado,setOcupado]=useState(false);
 const {ticket,coordenador}=partida;
 useEffect(()=>{const voltarRede=()=>void coordenador.pulso();window.addEventListener("online",voltarRede);return()=>window.removeEventListener("online",voltarRede);},[coordenador]);
 const vagas=useMemo(()=>[{nome,avatar,bot:null}], [nome,avatar]);
 const criar=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((caixa,g)=>{
  // Motor oficial não recebe conta para carteira, descoberta local, callback de
  // capítulo, itens declarados, evento, coop ou save de snapshot.
  const m=criarMotorLimiar(caixa,vagas,"expedicao",ticket.bioma,{...g,idUsuarioPreferencias:conta,idUsuarioDescobertas:undefined},undefined,ticket.capitulo,undefined,undefined,undefined,undefined,undefined,undefined,false,undefined,coordenador.sessaoMotor);
  motor.current=m;return m;
 },[vagas,ticket,coordenador,conta]);
 async function sair(forcar=false){
  if(saindo.current)return;saindo.current=true;setOcupado(true);
  try{
   const ok=await motor.current?.flushCheckpointEconomia?.().catch(()=>false);
   if(ok===false&&!forcar){setAviso("Não foi possível confirmar o último checkpoint. Você pode tentar novamente ou sair preservando a última prova durável.");return;}
   await coordenador.fechar();aoFechar();
  }finally{saindo.current=false;setOcupado(false);}
 }
 useEffect(()=>{
  if(timer.current)clearTimeout(timer.current);
  return ()=>{timer.current=setTimeout(()=>{void (async()=>{try{await motor.current?.flushCheckpointEconomia?.();}finally{await coordenador.fechar();}})();},0);};
 },[coordenador]);
 return <div className="wilddraw-moldura">
  <MolduraPartida titulo="Wilddraw" modoRotulo="Campanha sincronizada" detalhe={PALETA_LIMIAR[ticket.bioma].nome} vagas={vagas} vitoriasParaVencer={1}
   botoes={{a:"Trocar / OK",b:"Esquiva"}} ajudaTeclado="WASD, setas, analógico ou toque. Ataque automático. Z/Espaço confirma; X esquiva." bpm={0} chaveAudioJogo="limiar"
   criarMotor={criar} onSair={()=>void sair()} umaRodada telaLimpa controleSobreposto placarSobreposto={false}
   slotsBloqueados slotsMotivo="A campanha oficial guarda a prova automaticamente por conta; não há slots."
   acaoFim={{rotulo:"Confirmar resultado e voltar",aoClicar:()=>void sair()}}
   avisoFim={<p role="status" className="text-sm font-semibold">{ESTADOS[estado.situacao]}{estado.liquidacao?(" · "+estado.liquidacao.recibo.moedas+" moedas · "+estado.liquidacao.recibo.diamantes+" diamantes"):""}</p>}
   textosSolo={{venceu:"Capítulo concluído",perdeu:"Você caiu. O resultado será confirmado pelo servidor."}}/>
  <div role="status" aria-live="polite" title={estado.ticksLocais+" passos neste aparelho; "+estado.ticksRemotos+" confirmados pelo servidor"} className="fixed z-[95] left-2 top-[calc(env(safe-area-inset-top)+8.5rem)] sm:top-auto sm:bottom-2 sm:left-1/2 sm:-translate-x-1/2 pointer-events-none rounded-lg bg-slate-950/75 text-white text-[11px] sm:text-xs px-2 py-1 max-w-[48vw] sm:max-w-[22rem]">{ESTADOS[estado.situacao]}</div>
  {(aviso||ocupado)&&<div role="alertdialog" className="fixed inset-0 z-[99] grid place-items-center bg-black/70 p-4"><div className="rounded-2xl bg-slate-900 border border-amber-400 p-5 max-w-md text-white">
   <p>{ocupado?"Guardando prova…":aviso}</p>{!ocupado&&<div className="flex flex-wrap gap-2 mt-4"><button className="aq-gold" onClick={()=>void sair()}>Tentar salvar</button><button className="aq-gold" onClick={()=>void sair(true)}>Sair com último checkpoint</button><button onClick={()=>setAviso("")}>Continuar</button></div>}</div></div>}
 </div>;
}

/** Perfil oficial anunciado pelo servidor; nunca importa saldo da campanha local. */
export default function CampanhaOficialWilddraw({conta,nome,avatar,fechar,capacidades}:{conta:number;nome:string;avatar?:AvatarConfig;fechar:()=>void;capacidades:CapacidadesWilddraw}){
 const deps=useMemo(()=>{
  const aceitaV3=capacidades.versoes;
  const v2=wilddrawEconomiaV2Service(conta),api=aceitaV3?wilddrawEconomiaVersoesService(conta):v2,save=wilddrawSaveService(conta);
  const adaptado=aceitaV3?apiFilaEconomiaVersoesWilddraw(api):apiFilaEconomiaV2Wilddraw(v2);
  const fila=criarFilaProvaEconomiaWilddraw(conta,repositorioProvaEconomiaWilddraw,adaptado),filaRede=criarFilaProvaEconomiaWilddraw(conta,repositorioProvaEconomiaWilddraw,adaptado);
  const sessaoAtiva=()=>sessaoAtivaEconomiaWilddraw(conta);
  return {api,v2,save,fila,filaRede,sessaoAtiva,entrada:criarEntradaEconomiaV2Wilddraw({conta,api,save,fila,reserva:repositorioReservaEntradaV2Wilddraw,sessaoAtiva,...(aceitaV3?{aceitarV3:true as const}:{})})};
 },[conta,capacidades.versoes]);
 const [visao,setVisao]=useState<VisaoEntradaV2Wilddraw|null>(null),[capitulo,setCapitulo]=useState(1),[msg,setMsg]=useState("Consultando perfil oficial…"),[ocupado,setOcupado]=useState(false);
 const [partida,setPartida]=useState<Partida|null>(null),[estado,setEstado]=useState<EstadoCoordenadorWilddraw>({situacao:"preparando",ticksLocais:0,ticksRemotos:0});
 useAudioHubWilddraw(conta,!partida);
 const emCurso=useRef(false),vivo=useRef(true);
 const avatarPartida=useMemo(()=>avatar??avatarPadrao(0),[avatar]);
 const atualizar=useCallback(async(aviso="")=>{
  setMsg("Consultando perfil oficial…");
  try{const v=await deps.entrada.ler();if(!vivo.current)return;setVisao(v);setCapitulo(v.aberta?.capitulo??(v.local&&!v.local.arquivada&&!v.local.ticket?v.local.capituloSolicitado:undefined)??v.perfil.capituloLiberado);setMsg(aviso);}
  catch{if(vivo.current){setVisao(null);setMsg(aviso||MENSAGENS.indisponivel);}}
 },[deps]);
 useEffect(()=>{vivo.current=true;void atualizar();return ()=>{vivo.current=false;};},[atualizar]);
 async function entrar(transferir=false){
  if(emCurso.current||!visao||(!capacidades.emitir&&!visao.aberta&&!provaAtivaEconomiaWilddraw(visao.local)))return;emCurso.current=true;setOcupado(true);setMsg("");
  try{
   const r=await deps.entrada.entrar(capitulo,transferir);
   if(!vivo.current)return;
   if(r.situacao!=="pronta"||!r.registro.ticket||r.registro.ticket.versao==="campanha-inicial-v1"){const aviso=r.situacao==="pronta"?MENSAGENS.conflito:MENSAGENS[r.situacao];if(deps.sessaoAtiva())await atualizar(aviso);else setMsg(MENSAGENS.sessao);return;}
   const c=criarCoordenadorEconomiaWilddraw({conta,registro:r.registro,lease:r.lease,permitirOfflineAposLease:true,filaLocal:deps.fila,filaRede:deps.filaRede,renovar:(id,e)=>deps.save.renovar(id,e,AbortSignal.timeout(8000)),liberar:(id,e)=>deps.save.liberar(id,e,AbortSignal.timeout(8000)),sessaoAtiva:deps.sessaoAtiva,publicar:s=>{if(vivo.current)setEstado(s);}});
   if(!await c.abrir()||!vivo.current){await c.fechar();if(vivo.current)setMsg(MENSAGENS.conflito);return;}
   setPartida({ticket:r.registro.ticket,coordenador:c});
  }catch{if(vivo.current)setMsg(MENSAGENS.falha_local);}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 async function arquivarEncerrada(){
  if(emCurso.current||!visao?.local||!visao.encerradaRemota)return;
  emCurso.current=true;setOcupado(true);setMsg("");
  try{const resultado=await deps.entrada.arquivarEncerrada(true,visao.local.seq);
   if(vivo.current)await atualizar(resultado==="arquivada"?"Prova local arquivada. O saldo e a partida atual seguem o servidor.":MENSAGENS[resultado]);
  }finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 async function agirInventario(a:AcaoInventarioOficialWilddraw){
  if(emCurso.current||!visao?.perfil||visao.aberta||provaAtivaEconomiaWilddraw(visao.local)||!deps.sessaoAtiva())return;
  emCurso.current=true;setOcupado(true);setMsg("");
  let falhou=false;
  try{
   const signal=AbortSignal.timeout(8000);
   if(a.tipo==="equipar")await deps.api.equipar(a.slot,a.item,signal);
   else if(a.tipo==="desequipar")await deps.api.desequipar(a.slot,signal);
   else await deps.api.mover(a.item,a.destino,signal);
  }catch{falhou=true;}
  try{
   const atual=await deps.entrada.ler();if(vivo.current){setVisao(atual);setMsg(falhou?"Operação não confirmada; confira o inventário do servidor antes de repetir.":"Equipamento oficial atualizado.");}
  }catch{if(vivo.current){setVisao(null);setMsg("Não foi possível confirmar o inventário do servidor. Atualize antes de repetir.");}}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 if(partida)return <PartidaOficial conta={conta} partida={partida} estado={estado} nome={nome} avatar={avatarPartida} aoFechar={()=>{setPartida(null);void atualizar();}}/>;
 const p=visao?.perfil,congelado=!!visao?.aberta||provaAtivaEconomiaWilddraw(visao?.local);
 return <section className="fixed inset-0 z-[90] bg-slate-950/95 text-white overflow-y-auto p-4 sm:p-8"><div className="max-w-2xl mx-auto rounded-2xl border border-amber-500/60 bg-slate-900 p-4 sm:p-6 flex flex-col gap-4">
  <header className="flex items-center justify-between gap-2"><h2 className="font-bold text-xl">Campanha sincronizada</h2><button disabled={ocupado} className="aq-gold" style={{width:"auto",flexShrink:0,fontSize:14,padding:"10px 18px"}} onClick={fechar}>Voltar</button></header>
  <p className="text-sm text-amber-100">Modo solo sincronizado. Saldo, equipamentos e capítulos são confirmados pelo servidor; a progressão local não é importada. Se a rede cair, a prova fica no aparelho até a confirmação; outro aparelho pode assumir a partida, invalidando uma prova divergente.</p>
  {msg&&<p role="status" className="rounded-lg bg-slate-800 p-3">{msg}</p>}
  {p&&<><div className="grid grid-cols-3 gap-2 text-sm"><p>Moedas: <strong>{p.moedas}</strong></p><p>Diamantes: <strong>{p.diamantes}</strong></p><p>XP: <strong>{p.xpJornada}</strong></p></div>
   <label>Capítulo oficial <select disabled={ocupado||congelado} value={capitulo} onChange={e=>setCapitulo(Number(e.target.value))} className="bg-slate-800 ml-2 p-2 rounded">{(p.capitulos.length?p.capitulos:[{numero:1,bioma:"jardim"}]).map(x=><option key={x.numero} value={x.numero}>{x.numero} · {PALETA_LIMIAR[x.bioma as keyof typeof PALETA_LIMIAR].nome}</option>)}</select></label>
   {capacidades.reliquia&&<ReliquiaOficialWilddraw key={conta} conta={conta} bloqueado={ocupado||congelado}/>}
   {p.iniciada&&<>{capacidades.comercio&&<ComercioOficialWilddraw key={conta} conta={conta} bloqueado={ocupado||congelado} sessaoAtiva={deps.sessaoAtiva} atualizarPerfil={()=>atualizar()}/>}<InventarioOficialWilddraw perfil={p} bloqueado={ocupado||congelado} agir={a=>void agirInventario(a)}/>{capacidades.loja&&<LojaOficialWilddraw mercadores={capacidades.mercadores} conta={conta} api={deps.v2} sessaoAtiva={deps.sessaoAtiva} bloqueado={ocupado||congelado} atualizarPerfil={()=>atualizar()}/>} {capacidades.oficina&&<OficinaOficialWilddraw conta={conta} api={deps.v2} sessaoAtiva={deps.sessaoAtiva} bloqueado={ocupado||congelado} atualizarPerfil={()=>atualizar()}/>} {capacidades.reforco&&<ReforcoOficialWilddraw conta={conta} api={deps.api} sessaoAtiva={deps.sessaoAtiva} bloqueado={ocupado||congelado} atualizarPerfil={()=>atualizar()}/> }{capacidades.forjaRegional&&<ForjaRegionalOficialWilddraw conta={conta} api={deps.api} sessaoAtiva={deps.sessaoAtiva} bloqueado={ocupado||congelado} atualizarPerfil={()=>atualizar()}/>} {capacidades.aprimoramento&&<AprimoramentoOficialWilddraw conta={conta} api={deps.api} sessaoAtiva={deps.sessaoAtiva} bloqueado={ocupado||congelado} atualizarPerfil={()=>atualizar()}/>} {capacidades.descarte&&<DescarteOficialWilddraw conta={conta} api={deps.v2} sessaoAtiva={deps.sessaoAtiva} bloqueado={ocupado||congelado} atualizarPerfil={()=>atualizar()}/>}</>}
   {visao?.encerradaRemota&&<div className="rounded-lg border border-amber-500 p-3 text-sm"><p>Esta tentativa foi encerrada em outro aparelho ({visao.encerradaRemota.estado==="LIQUIDADA"?"resultado confirmado":"cancelada"}). A prova deste aparelho pode ser diferente. Arquivá-la preserva o registro antigo sem somar recompensas.</p><button className="aq-gold mt-2" style={{fontSize:14,padding:"12px 10px",lineHeight:1.3}} disabled={ocupado} onClick={()=>void arquivarEncerrada()}>Arquivar prova local e atualizar</button></div>}
   <div className="flex flex-wrap gap-2"><button disabled={ocupado||!!visao?.encerradaRemota||(!capacidades.emitir&&!congelado)} style={visao?.encerradaRemota?{opacity:0.38,cursor:"not-allowed"}:undefined} className="aq-gold" onClick={()=>void entrar()}>{congelado?"Retomar / conciliar":"Iniciar campanha"}</button>
   {visao?.aberta&&<button className="aq-gold" disabled={ocupado||!!visao.encerradaRemota} onClick={()=>void entrar(true)}>Transferir partida para este aparelho</button>}
   <button disabled={ocupado} onClick={()=>void atualizar()}>Atualizar perfil</button></div>
   {!capacidades.emitir&&!congelado&&<p role="status" className="text-xs text-amber-200">Novas partidas oficiais estão temporariamente suspensas. Resultados anteriores permanecem preservados.</p>}{visao?.aberta&&<p className="text-xs text-amber-200">Transferir interrompe o controle do aparelho anterior, sem apagar a prova existente.</p>}
  </>}
  {!p&&<button className="aq-gold" onClick={()=>void atualizar()}>Tentar novamente</button>}
 </div></section>;
}
