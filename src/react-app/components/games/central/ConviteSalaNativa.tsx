import {useCallback,useEffect,useRef,useState,useSyncExternalStore} from "react";
import {Copy,LockKeyhole,Globe,RefreshCw} from "lucide-react";
import {salasService} from "@/react-app/services/GamesService";
import {avisosWilddrawService} from "@/react-app/services/avisosWilddrawService";
import {lerPrivacidadeSalaNativa,linkSalaConfirmada,salaAnfitriaoWilddraw,type PrivacidadeSalaNativa} from "@/react-app/utils/games/salaPrivacidade";
import QrCode from "./QrCode";
const botao="rounded-lg border border-cyan-300/30 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-300/10 disabled:opacity-40";
export default function ConviteSalaNativa({codigo,tamanho=140}:{codigo:string;tamanho?:number}){
 const [estado,setEstado]=useState<PrivacidadeSalaNativa|null>(null),[erro,setErro]=useState(""),[aviso,setAviso]=useState(""),[agora,setAgora]=useState(Date.now),[ocupado,setOcupado]=useState(false),[selecionar,setSelecionar]=useState(false);
 const emCurso=useRef(false),ref=useRef<HTMLInputElement>(null);
 const atualizar=useCallback(async(signal?:AbortSignal)=>{
  try{const resposta=lerPrivacidadeSalaNativa(await salasService.privacidade(codigo,signal));if(!resposta)throw Error("Resposta inválida");
   if(!signal?.aborted){setEstado(resposta);setErro("");setAgora(Date.now());}}
  catch{if(!signal?.aborted){setEstado(null);setErro("Não foi possível confirmar a privacidade da sala.");}}
 },[codigo]);
 useEffect(()=>{const abort=new AbortController();void atualizar(abort.signal);return()=>abort.abort();},[atualizar]);
 useEffect(()=>{const t=window.setInterval(()=>setAgora(Date.now()),1000);return()=>window.clearInterval(t);},[]);
 const link=ocupado?null:linkSalaConfirmada(window.location.origin,codigo,estado,agora);
 async function alterar(renovar=false){
  if(!estado||!estado.suportada||emCurso.current)return;
  emCurso.current=true;setOcupado(true);setSelecionar(false);setAviso("");setErro("");
  try{const resp=lerPrivacidadeSalaNativa(await (renovar?salasService.renovarConvite(codigo):salasService.alterarPrivacidade(codigo,!estado.privada)));
   if(!resp)throw Error("Resposta inválida");
   setEstado(resp);setAgora(Date.now());setAviso(renovar?"Novo convite criado. O anterior não permite novas entradas.":resp.privada?"Sala privada: somente quem já está na sala ou tem o convite válido entra.":"Sala pública: visível na lista de salas.");
  }catch{setEstado(null);await atualizar();setAviso("Operação sem confirmação. Confira o estado atual antes de compartilhar.");}
  finally{emCurso.current=false;setOcupado(false);}
 }
 async function copiar(){
  if(!link)return;
  try{await navigator.clipboard.writeText(link);setAviso("Link copiado.");}
  catch{setSelecionar(true);setAviso("Selecione o link e use Copiar no aparelho.");window.setTimeout(()=>{ref.current?.focus();ref.current?.select();},0);}
 }
 const privado=estado?.privada===true,restante=privado&&estado?.expiraEm?Math.max(0,Math.ceil((Date.parse(estado.expiraEm)-agora)/1000)):0;
 return <div className="w-full min-w-0 space-y-3">
  {estado?.suportada&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/60 p-2.5">
   <span className="flex items-center gap-2 text-sm font-bold">{privado?<LockKeyhole size={17}/>:<Globe size={17}/>} {privado?"Sala privada":"Sala pública"}</span>
   <button type="button" disabled={ocupado} onClick={()=>void alterar()} className={botao}>{privado?"Tornar pública":"Tornar privada"}</button>
  </div>}
  {link?<div className={tamanho>=200?"flex flex-col items-center gap-3":"flex flex-wrap items-center gap-3"}>
   <div className="max-w-full rounded-xl bg-white p-1 shadow-[0_0_24px_rgba(34,211,238,.25)]"><QrCode texto={link} tamanho={tamanho} rotulo={privado?"QR Code do convite privado":`QR Code da sala ${codigo}`}/></div>
   <div className="min-w-0 space-y-2 text-center">
    <p className="text-xs font-bold uppercase tracking-widest text-cyan-300/80">{privado?"Código da sala · use o convite":"Código da sala"}</p>
    <p className={`font-mono font-black tracking-widest ${tamanho>=200?"text-5xl":"text-3xl"}`} aria-label="Código da sala">{codigo}</p>
    <button type="button" onClick={()=>void copiar()} className={botao}><Copy size={15} className="inline mr-1"/> {privado?"Copiar convite":"Copiar link"}</button>
   </div>
  </div>:<p className="rounded-lg bg-white/5 p-3 text-sm text-white/70" role="status">{erro|| (ocupado?"Atualizando sala.":privado?"Convite vencido. Gere outro para novas entradas.":"Conferindo privacidade da sala…")}</p>}
  {erro&&<button type="button" onClick={()=>void atualizar()} className={botao}>Tentar novamente</button>}
  {privado&&<div className="space-y-2 text-xs text-white/70"><p>O link permite a entrada de pessoas logadas por 10 minutos. Só compartilhe com quem deseja convidar. O código sozinho não libera o acesso.</p><div className="flex flex-wrap items-center gap-2"><button type="button" disabled={ocupado} onClick={()=>void alterar(true)} className={botao}><RefreshCw size={14} className="inline mr-1"/> Renovar convite</button>{restante>0&&<span>Válido por {Math.floor(restante/60)}:{String(restante%60).padStart(2,"0")}</span>}</div></div>}
  {estado?.suportada&&link&&<EnviarAvisoConviteWilddraw codigo={codigo}/>}
  {selecionar&&link&&<input ref={ref} aria-label="Link para copiar" readOnly className="w-full rounded border border-white/20 bg-black/30 p-2 text-xs" value={link}/>}
  {aviso&&<p role="status" className="text-xs text-cyan-100">{aviso}</p>}
 </div>;
}

/** Opcional: entrega o aviso somente a quem compartilhou o código de recebimento. */
function EnviarAvisoConviteWilddraw({codigo}:{codigo:string}){
 const [destino,setDestino]=useState(""),[enviando,setEnviando]=useState(false),[status,setStatus]=useState("");
 const emEnvio=useRef(false);
 async function enviar(){
  const d=destino.trim();if(emEnvio.current||!/^[A-Za-z0-9_-]{22}$/.test(d))return;
  emEnvio.current=true;setEnviando(true);setStatus("");
  try{const r=await avisosWilddrawService.enviar(codigo,d);if(!r?.enviado)throw Error();setDestino("");setStatus("Convite registrado na caixa de avisos, sem duplicar.");}
  catch{setStatus("Não foi possível entregar. Confira o código ou tente depois.");}
  finally{emEnvio.current=false;setEnviando(false);}
 }
 return <details className="rounded-xl border border-white/10 p-2.5"><summary className="text-xs font-bold cursor-pointer">Convidar pelo aviso interno</summary><p className="text-xs text-white/70 mt-2">Seu amigo pode habilitar os convites e copiar o código no sino do Wilddraw.</p>
 <div className="flex flex-wrap items-center gap-2 mt-2"><input aria-label="Código de recebimento do amigo" value={destino} onChange={e=>setDestino(e.currentTarget.value)} maxLength={22} autoComplete="off" spellCheck={false} className="min-w-0 flex-1 rounded border border-white/20 bg-black/30 p-2 text-xs" onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();void enviar();}}}/><button type="button" disabled={enviando||!/^[A-Za-z0-9_-]{22}$/.test(destino.trim())} onClick={()=>void enviar()} className={botao}>Enviar convite</button></div>{status&&<p role="status" className="mt-2 text-xs text-cyan-100">{status}</p>}</details>;
}

/** O botão de convite aparece no painel da partida já aberta automaticamente. */
export function ConviteAnfitriaoWilddraw(){
 const codigo=useSyncExternalStore(salaAnfitriaoWilddraw.assinar,salaAnfitriaoWilddraw.ler,salaAnfitriaoWilddraw.ler);
 return codigo?<ConviteSalaNativa key={codigo} codigo={codigo}/>:null;
}