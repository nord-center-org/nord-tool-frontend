import {useCallback,useEffect,useRef,useState} from "react";
import {Bell,Copy,Mail,CalendarDays,BookOpen,X} from "lucide-react";
import {useNavigate} from "react-router";
import {avisosWilddrawService,type CaixaAvisosWilddraw} from "@/react-app/services/avisosWilddrawService";
import {wilddrawEventosService} from "@/react-app/services/wilddrawEventosService";
import {conviteSalaValido,normalizarCodigo,linkDoControle} from "@/react-app/utils/games/sala";
import {desafioMensalWilddraw,festaWilddraw} from "./eventosWilddraw";
import {atualizarAvisosEventosWilddraw,configurarAvisosEventosWilddraw,dispensarAvisosEventosWilddraw,lerAvisosEventosWilddraw,type EdicaoAvisoWilddraw} from "./avisosEventosWilddraw";
import "./AvisosHubWilddraw.css";

async function edicoesConfirmadas(signal?:AbortSignal):Promise<EdicaoAvisoWilddraw[]>{
 const agora=new Date(),mensal=desafioMensalWilddraw(agora),festival=festaWilddraw(agora);
 const ids=[mensal.evento.edicao,festival.edicao].filter((e):e is string=>!!e);
 const resultados=await Promise.all(ids.map(async edicao=>{
  const r=await wilddrawEventosService.ranking(edicao,signal);
  if(!r||r.edicao!==edicao||typeof r.disponivel!=="boolean")throw Error("Edição não confirmada");
  return r.disponivel?{edicao,nome:r.nome}:null;
 }));
 return resultados.filter((r):r is EdicaoAvisoWilddraw=>r!==null);
}
const codigoValido=(v:unknown):v is string=>typeof v==="string"&&/^[A-Za-z0-9_-]{22}$/.test(v);

export default function AvisosHubWilddraw({conta,progresso,onDiario,onEventos,desabilitado}:{conta:number;progresso:number;onDiario:()=>void;onEventos:()=>void;desabilitado?:boolean}){
 const [aberto,setAberto]=useState(false),[caixa,setCaixa]=useState<CaixaAvisosWilddraw|null>(null),[eventos,setEventos]=useState(()=>lerAvisosEventosWilddraw(conta)),[ocupado,setOcupado]=useState(false),[mensagem,setMensagem]=useState("");
 const modal=useRef<HTMLDialogElement>(null),campo=useRef<HTMLInputElement>(null),emCurso=useRef(false),vivo=useRef(true),versao=useRef(0),navegar=useNavigate();
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[]);
 const carregar=useCallback(async(signal?:AbortSignal)=>{
  if(emCurso.current)return;
  const v=++versao.current;
  try{const r=await avisosWilddrawService.consultar(signal);if(vivo.current&&v===versao.current&&!signal?.aborted&&r&&Array.isArray(r.avisos))setCaixa(r);}
  catch{/* indisponibilidade não cria aviso */}
 },[]);
 useEffect(()=>{const c=new AbortController();void carregar(c.signal);return()=>c.abort();},[carregar]);
 useEffect(()=>{
  if(!caixa?.habilitado)return;
  const c=new AbortController(),ver=()=>{if(document.visibilityState==="visible")void carregar(c.signal);};
  const t=window.setInterval(ver,30000);document.addEventListener("visibilitychange",ver);
  return()=>{c.abort();clearInterval(t);document.removeEventListener("visibilitychange",ver);};
 },[caixa?.habilitado,carregar]);
 useEffect(()=>{
  if(!eventos.habilitado)return;
  const c=new AbortController();let carregando=false;
  async function verificar(){if(carregando||document.visibilityState!=="visible")return;carregando=true;try{const e=await edicoesConfirmadas(c.signal);if(!c.signal.aborted)setEventos(atualizarAvisosEventosWilddraw(conta,e));}catch{/* falha não vira evento */}finally{carregando=false;}}
  void verificar();const t=window.setInterval(verificar,60000);document.addEventListener("visibilitychange",verificar);
  return()=>{c.abort();clearInterval(t);document.removeEventListener("visibilitychange",verificar);};
 },[conta,eventos.habilitado]);
 useEffect(()=>{if(aberto&&!modal.current?.open){modal.current?.showModal();void carregar();}else if(!aberto&&modal.current?.open)modal.current.close();},[aberto,carregar]);
 async function operacao(f:()=>Promise<void>){
  if(emCurso.current)return;emCurso.current=true;versao.current++;setOcupado(true);setMensagem("");
  try{await f();}catch{if(vivo.current)setMensagem("Não foi possível confirmar. Tente novamente.");}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 const alternarConvites=(habilitado:boolean)=>operacao(async()=>{const r=await avisosWilddrawService.preferencia(habilitado);if(!r||!Array.isArray(r.avisos)||r.habilitado!==habilitado)throw Error();if(vivo.current){setCaixa(r);setMensagem(habilitado?"Recebimento habilitado por 24 horas. Compartilhe o código só com amigos.":"Convites desativados.");}});
 const alternarEventos=(habilitado:boolean)=>operacao(async()=>{
  const ativos=habilitado?await edicoesConfirmadas():[];
  if(!configurarAvisosEventosWilddraw(conta,habilitado,ativos))throw Error();
  if(vivo.current)setEventos(lerAvisosEventosWilddraw(conta));
 });
 const aceitar=(id:string)=>operacao(async()=>{
  const r=await avisosWilddrawService.aceitar(id);
  if(!r||typeof r.codigo!=="string"||r.codigo.length!==4||normalizarCodigo(r.codigo)!==r.codigo||r.convite!==null&&!conviteSalaValido(r.convite))throw Error();
  if(!vivo.current)return;const u=new URL(linkDoControle(window.location.origin,r.codigo,r.convite??undefined));setAberto(false);navegar(u.pathname+u.search+u.hash);
 });
 const dispensar=(id:string)=>operacao(async()=>{const r=await avisosWilddrawService.dispensar(id);if(!r||!Array.isArray(r.avisos))throw Error();if(vivo.current)setCaixa(r);});
 const copiar=async()=>{if(!codigoValido(caixa?.codigoReceber))return;try{await navigator.clipboard.writeText(caixa.codigoReceber);setMensagem("Código copiado.");}catch{campo.current?.focus();campo.current?.select();setMensagem("Selecione e copie o código.");}};
 const convites=caixa?.habilitado?caixa.avisos.filter(a=>a&&codigoValido(a.id)&&typeof a.anfitriao==="string"&&typeof a.expiraEm==="string"&&Date.parse(a.expiraEm)>Date.now()):[],total=convites.length+eventos.pendentes.length+progresso;
 return <><button type="button" className="aq-iconbutton wd-avisos-botao" disabled={desabilitado} aria-label={total?`Avisos do Wilddraw: ${total} novos`:"Avisos do Wilddraw"} title="Avisos do Wilddraw" onClick={()=>setAberto(true)}><Bell aria-hidden/>{total>0&&<span aria-hidden>{total>99?"99+":total}</span>}</button>
 <dialog ref={modal} className="wd-avisos-modal" aria-labelledby="wd-avisos-titulo" onClose={()=>setAberto(false)}>
  <header><h2 id="wd-avisos-titulo"><Bell size={20} aria-hidden/> Avisos da jornada</h2><button type="button" className="aq-iconbutton" aria-label="Fechar avisos" onClick={()=>setAberto(false)}><X aria-hidden/></button></header>
  <div className="wd-avisos-corpo">
   <p>Somente avisos internos e opcionais. Sem notificações fora do jogo.</p>
   <section><h3><Mail size={17} aria-hidden/> Convites</h3><label className="wd-avisos-opcao"><input type="checkbox" checked={caixa?.habilitado===true} disabled={ocupado} onChange={e=>void alternarConvites(e.currentTarget.checked)}/> Receber convites de amigos</label>
    {caixa?.habilitado&&codigoValido(caixa.codigoReceber)&&<><p>Compartilhe seu código de recebimento com quem pode convidar você. Ele vale 24 horas.</p><div className="wd-avisos-codigo"><input readOnly ref={campo} value={caixa.codigoReceber} aria-label="Meu código para receber convites"/><button type="button" onClick={()=>void copiar()}><Copy size={15} aria-hidden/> Copiar</button></div><button type="button" disabled={ocupado} onClick={()=>void alternarConvites(true)}>Renovar validade do recebimento</button></>}
    {caixa?.habilitado&&!convites.length&&<p>Nenhum convite ativo.</p>}
    {convites.map(a=><article key={a.id}><strong>{a.anfitriao}</strong><p>Convidou você para Wilddraw</p><div><button type="button" disabled={ocupado} onClick={()=>void aceitar(a.id)}>Entrar na sala</button><button type="button" disabled={ocupado} onClick={()=>void dispensar(a.id)}>Dispensar</button></div></article>)}
   </section>
   <section><h3><CalendarDays size={17} aria-hidden/> Eventos</h3><label className="wd-avisos-opcao"><input type="checkbox" checked={eventos.habilitado} disabled={ocupado} onChange={e=>void alternarEventos(e.currentTarget.checked)}/> Avisar quando começar uma nova edição oficial</label>
    {eventos.pendentes.map(e=><article key={e.edicao}><strong>{e.nome}</strong><button type="button" onClick={()=>{setAberto(false);onEventos();}}>Ver eventos</button></article>)}
    {eventos.pendentes.length>0&&<button type="button" onClick={()=>{if(dispensarAvisosEventosWilddraw(conta))setEventos(lerAvisosEventosWilddraw(conta));}}>Marcar eventos como vistos</button>}
   </section>
   <section><h3><BookOpen size={17} aria-hidden/> Progresso</h3><p>{progresso?progresso+" novidades registradas no diário.":"Nenhuma novidade registrada no diário."}</p><button type="button" onClick={()=>{setAberto(false);onDiario();}}>Diário e preferências de progresso</button></section>
   {mensagem&&<p role="status">{mensagem}</p>}
  </div>
 </dialog></>;
}
