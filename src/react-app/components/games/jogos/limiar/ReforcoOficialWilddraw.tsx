import {useState,useMemo,useEffect,useRef,useCallback} from "react";
import {Hammer,Coins,Gem,RefreshCw} from "lucide-react";
import {criarFilaReforcoWilddraw,repositorioReforcoOficialWilddraw,type IntencaoReforcoOficialWilddraw,type ResultadoReforcoWilddraw} from "@/react-app/services/wilddrawReforcoOficialFila";
import type {AcaoReforcoOficial,CotacaoReforcoOficial} from "@/react-app/services/wilddrawReforcoOficialContrato";
import type {criarTransporteEconomiaVersoesWilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import {ATRIBUTOS_EQUIPAMENTO,fichaEquipamento,type AtributosEquipamento} from "./dadosInventarioWilddraw";
import {atributosReforcadosWilddraw} from "./reforcosWilddraw";
import {Arte} from "./InventarioWilddraw";
type Api=ReturnType<typeof criarTransporteEconomiaVersoesWilddraw>;
const mensagem=(r:ResultadoReforcoWilddraw)=>{
 if(r.situacao==="executada"&&!r.recibo.abandonada)return "Reforço confirmado: +"+r.recibo.nivel+".";
 if(r.situacao==="abandonada")return "Pedido encerrado sem débito.";
 if(r.situacao==="vazia")return "Nenhum reforço pendente.";
 if(r.situacao==="sessao")return "Sessão alterada. Pedido preservado.";
 if(r.situacao==="falha_local")return "Não foi possível proteger o pedido neste aparelho.";
 if(r.situacao==="conflito")return "Cotação ou recibo divergente. Atualize antes de repetir.";
 return "Sem confirmação do servidor. Consulte ou encerre o mesmo pedido.";
};
export default function ReforcoOficialWilddraw({conta,api,sessaoAtiva,bloqueado,atualizarPerfil}:{conta:number;api:Api;sessaoAtiva:()=>boolean;bloqueado:boolean;atualizarPerfil:()=>Promise<void>}){
 const fila=useMemo(()=>criarFilaReforcoWilddraw({conta,api,repo:repositorioReforcoOficialWilddraw,sessaoAtiva}),[conta,api,sessaoAtiva]);
 const [cot,setCot]=useState<CotacaoReforcoOficial|null>(null),[pendente,setPendente]=useState<IntencaoReforcoOficialWilddraw|null>(null);
 const [msg,setMsg]=useState(""),[aberta,setAberta]=useState(false),[ocupado,setOcupado]=useState(false),[item,setItem]=useState(""),[confirmar,setConfirmar]=useState<AcaoReforcoOficial|null>(null);
 const vivo=useRef(true),emCurso=useRef(false);
 const atualizar=useCallback(async()=>{
  try{const [c,i]=await Promise.all([api.cotacaoReforco(AbortSignal.timeout(8000)),fila.ler()]);if(vivo.current){setCot(c);setPendente(i);setConfirmar(null);}}
  catch{if(vivo.current){setCot(null);try{setPendente(await fila.ler());}catch{/* preserve fila corrompida */}setMsg("Forja oficial indisponível. Nenhum saldo local será utilizado.");}}
 },[api,fila]);
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[fila]);
 useEffect(()=>{if(aberta)void atualizar();},[aberta,atualizar]);
 async function agir(tipo:"pedir"|"retomar"|"abandonar",acao?:AcaoReforcoOficial){
  if(emCurso.current||!sessaoAtiva()||tipo==="pedir"&&(bloqueado||!cot||!acao))return;
  emCurso.current=true;setOcupado(true);setMsg("");setConfirmar(null);
  try{const r=tipo==="pedir"?await fila.pedir(cot,acao!):tipo==="retomar"?await fila.retomar():await fila.abandonar();
   if(!vivo.current)return;setMsg(mensagem(r));if(r.situacao==="executada")await atualizarPerfil();await atualizar();
  }catch{if(vivo.current){setMsg("Não foi possível confirmar. Atualize antes de repetir.");await atualizar();}}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 const pecas=cot?.itens??[],o=pecas.find(x=>x.item===item)??pecas[0],f=o&&fichaEquipamento(o.ficha);
 const antes:AtributosEquipamento=f&&o?atributosReforcadosWilddraw(f,o.nivel):{},depois:AtributosEquipamento=f&&o?atributosReforcadosWilddraw(f,Math.min(5,o.nivel+1)):{};
 const trava=ocupado||bloqueado||!!pendente||!cot?.liberada||!o?.disponivel;
 const custo=confirmar&&o?.item===confirmar.item?(confirmar.moeda==="MOEDAS"?o.moedas:o.diamantes):null;
 return <details className="rounded-xl border border-amber-600/50 bg-[#211813] p-3" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><Hammer size={17}/> Forja · reforço oficial</summary>
  {aberta&&<div className="mt-3 space-y-3">
   <p className="text-xs text-amber-100/80">Aprimore uma peça da bolsa até +5. O nível ficará congelado durante a próxima tentativa oficial.</p>
   {msg&&<p role="status" className="text-sm bg-[#38291e] rounded-lg p-2">{msg}</p>}
   {pendente&&<div className="border border-amber-500 rounded-lg p-3 text-sm"><p>Pedido pendente: {fichaEquipamento(pendente.ficha)?.nome} +{pendente.pedido.nivelBase+1}</p><div className="flex flex-wrap gap-2 mt-2"><button disabled={ocupado} onClick={()=>void agir("retomar")} className="rounded-lg border border-amber-400 px-3 py-2 text-xs">Consultar e retomar reforço</button>{pendente.acao!=="abandonar"&&<button disabled={ocupado} onClick={()=>void agir("abandonar")} className="rounded-lg border border-amber-700 px-3 py-2 text-xs">Cancelar pedido de reforço</button>}</div></div>}
   {cot&&<><div className="flex flex-wrap gap-3 text-sm"><span className="flex items-center gap-1 text-amber-200"><Coins size={16}/>{cot.moedas} moedas</span><span className="flex items-center gap-1 text-cyan-200"><Gem size={16}/>{cot.diamantes} diamantes</span></div>
    {o&&f&&<article className="rounded-xl border border-amber-800 bg-[#2a1e16] p-3 space-y-3">
     <label className="block text-xs">Peça oficial<select aria-label="Peça para reforçar" className="block w-full mt-1 rounded bg-[#38291e] p-2 text-sm" value={o.item} onChange={e=>{setItem(e.target.value);setConfirmar(null);}}>{pecas.map(x=><option key={x.item} value={x.item}>{fichaEquipamento(x.ficha)?.nome} +{x.nivel}</option>)}</select></label>
     <div className="flex gap-3 items-center"><div className="h-16 w-16 shrink-0"><Arte tipo={f.tipo} id={f.id}/></div><div className="min-w-0 flex-1"><h3 className="font-semibold text-amber-100">{f.nome} +{o.nivel}</h3><div className="flex gap-1 mt-2" aria-label={"Nível "+o.nivel+" de 5"}>{Array.from({length:5},(_,i)=><span key={i} className={"h-2 w-5 rounded-sm "+(i<o.nivel?"bg-amber-400":"bg-slate-700")}/>)}</div></div></div>
     <div className="grid grid-cols-2 gap-2">{ATRIBUTOS_EQUIPAMENTO.filter(([k])=>(antes[k]??0)>0).map(([k,nome])=><div key={k} className="rounded border border-amber-900 p-2 text-xs">{nome}: {antes[k]}{(depois[k]??0)>(antes[k]??0)&&<b className="text-green-300"> → {depois[k]}</b>}</div>)}</div>
     {o.nivel===5?<p className="text-sm text-amber-200">Reforço máximo alcançado.</p>:<div className="grid grid-cols-2 gap-2"><button disabled={trava||o.moedas===null||cot.moedas<o.moedas} onClick={()=>setConfirmar({item:o.item,moeda:"MOEDAS"})} className="rounded-lg bg-amber-800 p-2 text-xs disabled:opacity-40"><Coins size={18} className="mx-auto"/> {o.moedas} moedas</button><button disabled={trava||o.diamantes===null||cot.diamantes<o.diamantes} onClick={()=>setConfirmar({item:o.item,moeda:"DIAMANTES"})} className="rounded-lg bg-cyan-900 p-2 text-xs disabled:opacity-40"><Gem size={18} className="mx-auto"/> {o.diamantes} diamantes</button></div>}
     {confirmar&&custo!==null&&<div role="alertdialog" aria-label="Confirmar reforço oficial" className="rounded-lg border border-amber-400 bg-[#41291b] p-3 text-sm"><b>{f.nome}: +{o.nivel} → +{o.nivel+1}</b><p className="my-2 text-xs">Custo: {custo} {confirmar.moeda==="MOEDAS"?"moedas":"diamantes"}.</p><div className="flex flex-wrap gap-2"><button onClick={()=>setConfirmar(null)} className="rounded-lg border border-amber-500 px-3 py-2">Cancelar</button><button disabled={trava} onClick={()=>void agir("pedir",confirmar)} className="rounded-lg bg-amber-700 px-3 py-2">Confirmar reforço</button></div></div>}
    </article>}
    {!cot.liberada&&<p className="text-xs text-amber-200">Novos reforços bloqueados enquanto houver uma tentativa aberta ou a emissão estiver suspensa.</p>}
   </>}
   <button disabled={ocupado} className="flex items-center gap-2 text-xs underline text-amber-200" onClick={()=>void atualizar()}><RefreshCw size={14}/> Atualizar forja</button>
  </div>}
 </details>;
}
