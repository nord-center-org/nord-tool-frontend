import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {Coins,Hammer,RefreshCw} from "lucide-react";
import type {criarTransporteEconomiaV2Wilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import {criarFilaOficinaWilddraw,repositorioOficinaOficialWilddraw,type IntencaoOficinaOficialWilddraw,type ResultadoOficinaWilddraw} from "@/react-app/services/wilddrawOficinaOficialFila";
import type {AcaoOficinaWilddraw,CotacaoOficinaWilddraw,MaterialOficinaWilddraw} from "@/react-app/services/wilddrawOficinaOficialContrato";
import {Arte} from "./InventarioWilddraw";

type Api=ReturnType<typeof criarTransporteEconomiaV2Wilddraw>;
const nomes={"madeira-freixo":"Madeira de freixo","fio-linho":"Fio de linho","arco-freixo":"Arco de freixo"} as const;
function Material({id}:{id:MaterialOficinaWilddraw}){
 return <svg viewBox="0 0 72 72" aria-hidden="true" className="h-12 w-12 drop-shadow-md">
  {id==="madeira-freixo"?<><path d="M8 49 47 12l15 4 2 11-38 38-14-4Z" fill="#a2744d" stroke="#e5bc80" strokeWidth="2"/><path d="M12 49 27 55 63 18M27 55v10M16 44 50 12M23 49l32-33M30 51l32-24" fill="none" stroke="#684329" strokeWidth="2"/><path d="m9 49 17 6-1 10-13-4Z" fill="#d4ad77" stroke="#704d2b"/><ellipse cx="17" cy="57" rx="5" ry="3" transform="rotate(30 17 57)" fill="none" stroke="#936938"/></>:<><ellipse cx="36" cy="56" rx="23" ry="8" fill="#342318"/><path d="M21 15h30l-4 7v27l5 7H20l5-7V22Z" fill="#a88052" stroke="#d8b47a" strokeWidth="2"/><path d="M24 24h25v24H24Z" fill="#d6c4a4"/>{Array.from({length:8},(_,i)=><path key={i} d={`M24 ${25+i*3}q13 3 25 -1`} fill="none" stroke="#96815d" strokeWidth="1"/>)}<path d="M48 43q18 11 9 19" fill="none" stroke="#eadbb9" strokeWidth="2"/></>}
 </svg>;
}
const mensagem=(r:ResultadoOficinaWilddraw)=>{
 switch(r.situacao){
  case "executada":return r.recibo.acao==="FORJAR"?"Arco de freixo fabricado. Materiais consumidos e item guardado no inventário oficial.":`${nomes[r.recibo.produto]} comprado por 30 moedas.`;
  case "abandonada":return "Pedido encerrado sem alteração.";
  case "vazia":return "Nenhum pedido pendente.";
  case "sessao":return "Sessão alterada; pedido preservado.";
  case "falha_local":return "Não foi possível proteger o pedido neste aparelho.";
  case "conflito":return "Cotação ou pedido alterado. Atualize a oficina.";
  default:return "Operação sem confirmação; consulte ou cancele o mesmo pedido.";
 }
};
export default function OficinaOficialWilddraw({conta,api,sessaoAtiva,bloqueado,atualizarPerfil}:{conta:number;api:Api;sessaoAtiva:()=>boolean;bloqueado:boolean;atualizarPerfil:()=>Promise<void>}){
 const fila=useMemo(()=>criarFilaOficinaWilddraw({conta,api,repo:repositorioOficinaOficialWilddraw,sessaoAtiva}),[conta,api,sessaoAtiva]);
 const [cot,setCot]=useState<CotacaoOficinaWilddraw|null>(null),[pendente,setPendente]=useState<IntencaoOficinaOficialWilddraw|null>(null),[msg,setMsg]=useState(""),[ocupado,setOcupado]=useState(false),[aberta,setAberta]=useState(false);
 const vivo=useRef(true),emCurso=useRef(false);
 const atualizar=useCallback(async()=>{
  try{const [c,i]=await Promise.all([api.cotacaoOficina(AbortSignal.timeout(8000)),fila.ler()]);if(vivo.current){setCot(c);setPendente(i);}}
  catch{if(vivo.current){setCot(null);try{setPendente(await fila.ler());}catch{/* preserve fila corrompida */}setMsg("Oficina oficial indisponível. Nenhum material local será utilizado.");}}
 },[api,fila]);
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[fila]);
 useEffect(()=>{if(aberta)void atualizar();},[aberta,atualizar]);
 async function agir(tipo:"pedir"|"retomar"|"abandonar",acao?:AcaoOficinaWilddraw){
  if(emCurso.current||!sessaoAtiva()||(tipo==="pedir"&&(bloqueado||!cot||!acao)))return;
  emCurso.current=true;setOcupado(true);setMsg("");
  try{const r=tipo==="pedir"?await fila.pedir(cot,acao!):tipo==="retomar"?await fila.retomar():await fila.abandonar();
   if(!vivo.current)return;setMsg(mensagem(r));if(r.situacao==="executada")await atualizarPerfil();await atualizar();
  }catch{if(vivo.current)setMsg("Não foi possível confirmar. O pedido será preservado.");}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 const madeira=cot?.materiais.find(m=>m.produto==="madeira-freixo")?.quantidade??0,linho=cot?.materiais.find(m=>m.produto==="fio-linho")?.quantidade??0;
 const trava=ocupado||bloqueado||!!pendente||!cot?.liberada;
 return <details className="rounded-xl border border-amber-600/40 bg-[#1e1712] p-3" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><Hammer size={17}/> Oficina oficial</summary>
  {aberta&&<div className="mt-3 space-y-3">
   <p className="text-xs text-amber-100/80">Compre matéria-prima e fabrique o arco. Operações confirmadas pelo servidor, sem dinheiro real.</p>
   {msg&&<p role="status" className="text-sm bg-[#38291e] rounded-lg p-2">{msg}</p>}
   {pendente&&<div className="border border-amber-500 p-3 rounded-lg text-sm"><p>Pedido pendente: {nomes[pendente.pedido.produto]}</p><div className="flex flex-wrap gap-2 mt-2"><button disabled={ocupado} className="rounded-lg border border-amber-400 px-3 py-2 text-xs" onClick={()=>void agir("retomar")}>Consultar e retomar oficina</button>{pendente.acao!=="abandonar"&&<button disabled={ocupado} className="rounded-lg border border-amber-700 px-3 py-2 text-xs" onClick={()=>void agir("abandonar")}>Cancelar pedido da oficina</button>}</div></div>}
   {cot&&<><div className="flex flex-wrap justify-between gap-2 text-sm"><span className="flex items-center gap-1 text-amber-200"><Coins size={16}/>{cot.moedas} moedas</span><span className="text-xs">Estoque de {cot.dia}</span></div>
    <div className="grid grid-cols-2 gap-2">{cot.materiais.map(m=><article key={m.produto} className="min-w-0 rounded-xl border border-amber-800 bg-[#2a1e16] p-2 flex flex-col items-center gap-1 text-xs"><Material id={m.produto}/><h3 className="font-semibold text-center text-amber-100">{nomes[m.produto]}</h3><p>{m.quantidade}/99 na bolsa · {m.restante}/8 à venda</p><button aria-label={`Comprar ${nomes[m.produto]}`} disabled={trava||!m.restante||m.quantidade>=99||cot.moedas<30} className="rounded-lg bg-amber-700 text-white p-2 mt-auto disabled:opacity-40" onClick={()=>void agir("pedir",{acao:"COMPRAR",produto:m.produto})}>30 moedas</button></article>)}</div>
    <article className="rounded-xl border border-amber-700 bg-[#2c2118] p-3 flex flex-wrap items-center gap-3"><div className="h-16 w-16 shrink-0"><Arte tipo="arco" id="arco-freixo"/></div><div className="min-w-0 flex-1 text-sm"><h3 className="font-semibold text-amber-100">Arco de freixo</h3><p className="text-xs">Madeira {madeira}/2 · Fio {linho}/1</p>{!cot.espaco&&<p className="text-xs text-amber-300">Sem espaço para fabricar.</p>}</div><button disabled={trava||!cot.podeForjar} className="rounded-lg bg-amber-700 p-2 text-white disabled:opacity-40" onClick={()=>void agir("pedir",{acao:"FORJAR",produto:"arco-freixo"})}>Fabricar arco</button></article>
   </>}
   <button disabled={ocupado} className="flex items-center gap-2 text-xs underline text-amber-200" onClick={()=>void atualizar()}><RefreshCw size={14}/> Atualizar oficina</button>
  </div>}
 </details>;
}
