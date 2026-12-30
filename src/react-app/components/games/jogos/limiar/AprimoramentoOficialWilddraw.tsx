import {useState,useMemo,useEffect,useRef,useCallback} from "react";
import {Gem,Sparkles,RefreshCw} from "lucide-react";
import {criarFilaAprimoramentoWilddraw,repositorioAprimoramentoOficialWilddraw,type IntencaoAprimoramentoOficialWilddraw,type ResultadoAprimoramentoWilddraw} from "@/react-app/services/wilddrawAprimoramentoOficialFila";
import type {AcaoAprimoramentoOficial,CotacaoAprimoramentoOficial} from "@/react-app/services/wilddrawAprimoramentoOficialContrato";
import type {criarTransporteEconomiaVersoesWilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import {GEMAS_WILDDRAW,ENCANTOS_WILDDRAW,encantoWilddraw,gemaWilddraw} from "./catalogoAprimoramentosWilddraw";
import {fichaEquipamento} from "./dadosInventarioWilddraw";
import {Arte} from "./InventarioWilddraw";
type Api=ReturnType<typeof criarTransporteEconomiaVersoesWilddraw>;
function mensagem(r:ResultadoAprimoramentoWilddraw){
 if(r.situacao==="executada"&&!r.recibo.abandonada)return "Aprimoramento confirmado.";
 if(r.situacao==="abandonada")return "Pedido encerrado sem consumir recursos.";
 if(r.situacao==="vazia")return "Nenhum aprimoramento pendente.";
 if(r.situacao==="sessao")return "Sessão alterada. Pedido preservado.";
 if(r.situacao==="falha_local")return "Não foi possível proteger o pedido neste aparelho.";
 if(r.situacao==="conflito")return "Cotação ou recibo divergente. Atualize antes de repetir.";
 return "Sem confirmação do servidor. Consulte ou encerre o mesmo pedido.";
}
export default function AprimoramentoOficialWilddraw({conta,api,sessaoAtiva,bloqueado,atualizarPerfil}:{conta:number;api:Api;sessaoAtiva:()=>boolean;bloqueado:boolean;atualizarPerfil:()=>Promise<void>}){
 const fila=useMemo(()=>criarFilaAprimoramentoWilddraw({conta,api,repo:repositorioAprimoramentoOficialWilddraw,sessaoAtiva}),[conta,api,sessaoAtiva]);
 const [cot,setCot]=useState<CotacaoAprimoramentoOficial|null>(null),[pendente,setPendente]=useState<IntencaoAprimoramentoOficialWilddraw|null>(null);
 const [aberta,setAberta]=useState(false),[ocupado,setOcupado]=useState(false),[msg,setMsg]=useState(""),[item,setItem]=useState(""),[slot,setSlot]=useState(0),[confirmar,setConfirmar]=useState<AcaoAprimoramentoOficial|null>(null);
 const vivo=useRef(true),emCurso=useRef(false);
 const atualizar=useCallback(async()=>{
  try{const [c,i]=await Promise.all([api.cotacaoAprimoramento(AbortSignal.timeout(8000)),fila.ler()]);if(vivo.current){setCot(c);setPendente(i);setConfirmar(null);}}
  catch{if(vivo.current){setCot(null);try{setPendente(await fila.ler());}catch{/* preserve */}setMsg("Aprimoramentos oficiais indisponíveis. Nenhum recurso local será utilizado.");}}
 },[api,fila]);
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[fila]);
 useEffect(()=>{if(aberta)void atualizar();},[aberta,atualizar]);
 async function agir(tipo:"pedir"|"retomar"|"abandonar",acao?:AcaoAprimoramentoOficial){
  if(emCurso.current||!sessaoAtiva()||tipo==="pedir"&&(bloqueado||!cot||!acao))return;
  emCurso.current=true;setOcupado(true);setMsg("");setConfirmar(null);
  try{const r=tipo==="pedir"?await fila.pedir(cot,acao!):tipo==="retomar"?await fila.retomar():await fila.abandonar();
   if(!vivo.current)return;if(r.situacao==="executada"||r.situacao==="abandonada")setPendente(null);setMsg(mensagem(r));if(r.situacao==="executada")await atualizarPerfil();await atualizar();
  }catch{if(vivo.current){setMsg("Não foi possível confirmar. Atualize antes de repetir.");await atualizar();}}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 const pecas=cot?.itens??[],o=pecas.find(x=>x.item===item)??pecas[0],f=o&&fichaEquipamento(o.ficha);
 const trava=ocupado||bloqueado||!!pendente||!cot?.liberada||!o?.disponivel;
 const encaixe=Math.min(slot,Math.max(0,(o?.gemas.length??1)-1));
 const nomeEfeito=(id:unknown)=>encantoWilddraw(id)?.nome??gemaWilddraw(id)?.nome??"";
 return <details className="rounded-xl border border-amber-600/50 bg-[#211813] p-3" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><Sparkles size={17}/> Encantos e gemas oficiais</summary>
  {aberta&&<div className="mt-3 space-y-3">
   <p className="text-xs text-amber-100/80">Gemas vêm dos saques confirmados pelo servidor. Reforce peças para liberar encantos e encaixes.</p>
   {msg&&<p role="status" className="text-sm bg-[#38291e] rounded-lg p-2">{msg}</p>}
   {pendente&&<div className="border border-amber-500 rounded-lg p-3 text-sm"><p>Pedido pendente: {nomeEfeito(pendente.pedido.efeito)}</p><div className="flex flex-wrap gap-2 mt-2"><button disabled={ocupado} onClick={()=>void agir("retomar")} className="rounded-lg border border-amber-400 px-3 py-2 text-xs">Consultar e retomar aprimoramento</button>{pendente.acao!=="abandonar"&&<button disabled={ocupado} onClick={()=>void agir("abandonar")} className="rounded-lg border border-amber-700 px-3 py-2 text-xs">Cancelar pedido de aprimoramento</button>}</div></div>}
   {cot&&<><p className="text-xs">Carteira: {cot.moedas} moedas · {cot.diamantes} diamantes</p><div className="grid grid-cols-3 sm:grid-cols-6 gap-1">{GEMAS_WILDDRAW.map(g=><div key={g.id} className="border border-amber-900 rounded p-2 text-center text-xs"><Gem className="mx-auto" size={20} color={g.cor}/>{g.nome}<b className="block">{cot.estoque[g.id]}</b></div>)}</div>
    {o&&f?<article className="rounded-xl border border-amber-800 bg-[#2a1e16] p-3 space-y-3">
     <label className="block text-xs">Peça reforçada<select aria-label="Peça para aprimorar" className="block w-full mt-1 rounded bg-[#38291e] p-2 text-sm" value={o.item} onChange={e=>{setItem(e.target.value);setSlot(0);setConfirmar(null);}}>{pecas.map(x=><option key={x.item} value={x.item}>{fichaEquipamento(x.ficha)?.nome} +{x.nivel}</option>)}</select></label>
     <div className="flex gap-3 items-center"><div className="h-16 w-16 shrink-0"><Arte tipo={f.tipo} id={f.id}/></div><div><h3 className="font-semibold text-amber-100">{f.nome} +{o.nivel}</h3><p className="text-xs">Encanto atual: {nomeEfeito(o.encanto)||"nenhum"}</p></div></div>
     <h4 className="text-sm font-bold text-amber-200">Encantos compatíveis</h4>
     {ENCANTOS_WILDDRAW.filter(e=>o.encantos.includes(e.id)).map(e=><div key={e.id} className="rounded border border-amber-900 p-2 text-xs"><b>{e.nome}</b><p className="my-1">{e.descricao}</p><div className="grid grid-cols-2 gap-1"><button disabled={trava||o.encanto===e.id||cot.moedas<o.moedas} onClick={()=>setConfirmar({item:o.item,encaixe:-1,efeito:e.id,moeda:"MOEDAS"})} className="rounded bg-amber-800 p-2 disabled:opacity-40">{o.moedas} moedas</button><button disabled={trava||o.encanto===e.id||cot.diamantes<o.diamantes} onClick={()=>setConfirmar({item:o.item,encaixe:-1,efeito:e.id,moeda:"DIAMANTES"})} className="rounded bg-cyan-900 p-2 disabled:opacity-40">{o.diamantes} diamantes</button></div></div>)}
     <h4 className="text-sm font-bold text-amber-200">Encaixes</h4>
     {o.gemas.length?<><div className="flex gap-2">{o.gemas.map((g,i)=><button key={i} aria-pressed={encaixe===i} onClick={()=>{setSlot(i);setConfirmar(null);}} className={"rounded border p-2 flex-1 text-xs "+(encaixe===i?"border-amber-300":"border-amber-900")}><Gem className="mx-auto" size={18} color={gemaWilddraw(g)?.cor??"#a68a58"}/> {nomeEfeito(g)||"Vazio"}</button>)}</div>
      <div className="grid grid-cols-2 gap-1">{GEMAS_WILDDRAW.map(g=><button key={g.id} disabled={trava||cot.estoque[g.id]<1||o.gemas[encaixe]===g.id} onClick={()=>setConfirmar({item:o.item,encaixe,efeito:g.id,moeda:"GEMA"})} className="rounded border border-amber-900 p-2 text-xs disabled:opacity-40"><Gem size={16} color={g.cor} className="inline mr-1"/>{g.nome} ({cot.estoque[g.id]})</button>)}</div></>:<p className="text-xs">O primeiro encaixe abre no reforço +2.</p>}
     {confirmar&&<div role="alertdialog" aria-label="Confirmar aprimoramento oficial" className="rounded-lg border border-amber-400 bg-[#41291b] p-3 text-sm"><b>Aplicar {nomeEfeito(confirmar.efeito)}?</b><p className="my-2 text-xs">{confirmar.moeda==="GEMA"?"Consome 1 gema.":confirmar.moeda==="MOEDAS"?o.moedas+" moedas.":o.diamantes+" diamantes."} O efeito anterior não será devolvido.</p><div className="flex flex-wrap gap-2"><button onClick={()=>setConfirmar(null)} className="rounded border border-amber-500 px-3 py-2">Cancelar</button><button disabled={trava} onClick={()=>void agir("pedir",confirmar)} className="rounded bg-amber-700 px-3 py-2">Confirmar aprimoramento</button></div></div>}
    </article>:<p className="text-xs">Reforce uma peça para começar.</p>}
   </>}
   <button disabled={ocupado} className="flex items-center gap-2 text-xs underline text-amber-200" onClick={()=>void atualizar()}><RefreshCw size={14}/> Atualizar aprimoramentos</button>
  </div>}
 </details>;
}
