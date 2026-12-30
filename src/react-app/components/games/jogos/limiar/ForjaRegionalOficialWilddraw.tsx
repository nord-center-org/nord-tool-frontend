import {useState,useMemo,useEffect,useRef,useCallback} from "react";
import {Hammer,Lock,RefreshCw} from "lucide-react";
import {criarFilaForjaRegionalWilddraw,repositorioForjaRegionalOficialWilddraw,type IntencaoForjaRegionalOficialWilddraw,type ResultadoForjaRegionalWilddraw} from "@/react-app/services/wilddrawForjaRegionalOficialFila";
import type {CotacaoForjaRegionalOficial} from "@/react-app/services/wilddrawForjaRegionalOficialContrato";
import type {criarTransporteEconomiaVersoesWilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import {receitaForjaRegionalWilddraw,materialDoBiomaWilddraw,nomeMaterialForjaWilddraw} from "./catalogoForjaRegionalWilddraw";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw";
import {ATRIBUTOS_EQUIPAMENTO} from "./dadosInventarioWilddraw";
import {Arte} from "./InventarioWilddraw";
type Api=ReturnType<typeof criarTransporteEconomiaVersoesWilddraw>;
function nomeBioma(id:string){return BIOMAS_WILDDRAW.find(b=>b.id===id)?.nome??id;}
function mensagem(r:ResultadoForjaRegionalWilddraw){
 if(r.situacao==="executada"&&!r.recibo.abandonada)return "Peça forjada e guardada "+(r.recibo.local==="BOLSA"?"na bolsa.":"no depósito.");
 if(r.situacao==="abandonada")return "Pedido encerrado sem consumir materiais.";
 if(r.situacao==="vazia")return "Nenhuma receita pendente.";
 if(r.situacao==="sessao")return "Sessão alterada. Pedido preservado.";
 if(r.situacao==="falha_local")return "Não foi possível proteger o pedido neste aparelho.";
 if(r.situacao==="conflito")return "Cotação ou recibo divergente. Atualize antes de repetir.";
 return "Sem confirmação do servidor. Consulte ou encerre o mesmo pedido.";
}
export default function ForjaRegionalOficialWilddraw({conta,api,sessaoAtiva,bloqueado,atualizarPerfil}:{conta:number;api:Api;sessaoAtiva:()=>boolean;bloqueado:boolean;atualizarPerfil:()=>Promise<void>}){
 const fila=useMemo(()=>criarFilaForjaRegionalWilddraw({conta,api,repo:repositorioForjaRegionalOficialWilddraw,sessaoAtiva}),[conta,api,sessaoAtiva]);
 const [cot,setCot]=useState<CotacaoForjaRegionalOficial|null>(null),[pendente,setPendente]=useState<IntencaoForjaRegionalOficialWilddraw|null>(null);
 const [aberta,setAberta]=useState(false),[ocupado,setOcupado]=useState(false),[msg,setMsg]=useState(""),[bioma,setBioma]=useState("jardim"),[confirmar,setConfirmar]=useState(false);
 const vivo=useRef(true),emCurso=useRef(false);
 const atualizar=useCallback(async()=>{
  try{const [c,i]=await Promise.all([api.cotacaoForjaRegional(AbortSignal.timeout(8000)),fila.ler()]);if(vivo.current){setCot(c);setPendente(i);setConfirmar(false);}}
  catch{if(vivo.current){setCot(null);try{setPendente(await fila.ler());}catch{/* preserve pedido */}setMsg("Forja regional indisponível. Nenhum material local será utilizado.");}}
 },[api,fila]);
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[fila]);
 useEffect(()=>{if(aberta)void atualizar();},[aberta,atualizar]);
 async function agir(tipo:"pedir"|"retomar"|"abandonar"){
  if(emCurso.current||!sessaoAtiva()||tipo==="pedir"&&(bloqueado||!cot||!confirmar))return;
  emCurso.current=true;setOcupado(true);setMsg("");setConfirmar(false);
  try{const r=tipo==="pedir"?await fila.pedir(cot,bioma):tipo==="retomar"?await fila.retomar():await fila.abandonar();
   if(!vivo.current)return;setMsg(mensagem(r));if(r.situacao==="executada")await atualizarPerfil();await atualizar();
  }catch{if(vivo.current){setMsg("Não foi possível confirmar. Atualize antes de repetir.");await atualizar();}}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 const o=cot?.receitas.find(r=>r.bioma===bioma),receita=o&&receitaForjaRegionalWilddraw("regional-v1:"+o.bioma),f=receita?.produto;
 const trava=ocupado||bloqueado||!!pendente||!cot?.liberada||!o?.disponivel;
 return <details className="rounded-xl border border-amber-600/50 bg-[#211813] p-3" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><Hammer size={17}/> Forja regional oficial</summary>
  {aberta&&<div className="mt-3 space-y-3">
   <p className="text-xs text-amber-100/80">Colete fragmentos desmontando peças. Complete um capítulo do bioma para descobrir a receita oficial. Sem custo em moedas.</p>
   {msg&&<p role="status" className="text-sm bg-[#38291e] rounded-lg p-2">{msg}</p>}
   {pendente&&<div className="border border-amber-500 rounded-lg p-3 text-sm"><p>Pedido pendente: {nomeBioma(pendente.pedido.bioma)}</p><div className="flex flex-wrap gap-2 mt-2"><button disabled={ocupado} onClick={()=>void agir("retomar")} className="rounded-lg border border-amber-400 px-3 py-2 text-xs">Consultar e retomar forja regional</button>{pendente.acao!=="abandonar"&&<button disabled={ocupado} onClick={()=>void agir("abandonar")} className="rounded-lg border border-amber-700 px-3 py-2 text-xs">Cancelar pedido regional</button>}</div></div>}
   {cot&&<><label className="block text-xs">Bioma da receita<select aria-label="Bioma da receita" className="block w-full mt-1 rounded bg-[#38291e] p-2 text-sm" value={bioma} onChange={e=>{setBioma(e.target.value);setConfirmar(false);}}>{cot.receitas.map(x=><option key={x.bioma} value={x.bioma}>{nomeBioma(x.bioma)}{x.descoberta?"":" · não descoberto"}</option>)}</select></label>
    {o&&f&&receita&&<article className="rounded-xl border border-amber-800 bg-[#2a1e16] p-3 space-y-3">
     <div className="flex gap-3 items-center"><div className={"h-20 w-20 shrink-0 "+(!o.descoberta?"grayscale opacity-40":"")}><Arte tipo={f.tipo} id={f.id}/></div><div className="min-w-0"><h3 className="font-semibold text-amber-100">{f.nome}</h3><p className="text-xs text-amber-200">Incomum · {nomeBioma(o.bioma)}</p><p className="text-xs mt-1">{f.descricao}</p></div></div>
     <div className="flex flex-wrap gap-2">{ATRIBUTOS_EQUIPAMENTO.filter(([k])=>(f.atributos[k]??0)>0).map(([k,n])=><span key={k} className="border border-amber-900 rounded px-2 py-1 text-xs">+{f.atributos[k]} {n}</span>)}</div>
     <div className="grid grid-cols-2 gap-2 text-xs"><div className="rounded bg-[#38291e] p-2">{nomeMaterialForjaWilddraw(materialDoBiomaWilddraw(receita.bioma))}<b className={"block text-lg "+(o.fragmentos>=2?"text-green-300":"text-amber-200")}>{o.fragmentos}/2</b></div><div className="rounded bg-[#38291e] p-2">Ferragens comuns<b className={"block text-lg "+(o.sucata>=1?"text-green-300":"text-amber-200")}>{o.sucata}/1</b></div></div>
     {!o.descoberta&&<p className="flex gap-2 text-xs text-amber-200"><Lock size={15}/> Conclua um capítulo deste bioma para liberar.</p>}
     {!confirmar?<button disabled={trava} onClick={()=>setConfirmar(true)} className="w-full rounded-lg bg-amber-800 p-3 text-sm font-bold disabled:opacity-40">Forjar peça regional</button>:<div role="alertdialog" aria-label="Confirmar forja regional" className="rounded-lg border border-amber-400 bg-[#41291b] p-3 text-sm"><b>Forjar {f.nome}?</b><p className="my-2 text-xs">Consumir 2 fragmentos e 1 ferragem comum. A peça será guardada na bolsa ou no depósito.</p><div className="flex flex-wrap gap-2"><button onClick={()=>setConfirmar(false)} className="rounded border border-amber-500 px-3 py-2">Cancelar</button><button disabled={trava} onClick={()=>void agir("pedir")} className="rounded bg-amber-700 px-3 py-2">Confirmar forja regional</button></div></div>}
    </article>}
    {!cot.liberada&&<p className="text-xs text-amber-200">Forja bloqueada: encerre a tentativa ou libere espaço no inventário.</p>}
   </>}
   <button disabled={ocupado} onClick={()=>void atualizar()} className="flex gap-2 items-center text-xs underline text-amber-200"><RefreshCw size={14}/> Atualizar receitas</button>
  </div>}
 </details>;
}
