import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {Coins,Recycle,Star,RefreshCw,ShieldCheck} from "lucide-react";
import type {criarTransporteEconomiaV2Wilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import {criarFilaDescarteWilddraw,repositorioDescarteOficialWilddraw,type IntencaoDescarteOficialWilddraw,type ResultadoDescarteWilddraw} from "@/react-app/services/wilddrawDescarteOficialFila";
import type {AcaoDescarteWilddraw,CotacaoDescarteWilddraw} from "@/react-app/services/wilddrawDescarteOficialContrato";
import {fichaEquipamento} from "./dadosInventarioWilddraw";
import {nomeMaterialForjaWilddraw,type MaterialForjaRegionalWilddraw} from "./catalogoForjaRegionalWilddraw";
import {Arte} from "./InventarioWilddraw";
type Api=ReturnType<typeof criarTransporteEconomiaV2Wilddraw>;
const materialNome=(id:string)=>id==="madeira-freixo"?"Madeira de freixo":id==="fio-linho"?"Fio de linho":nomeMaterialForjaWilddraw(id as MaterialForjaRegionalWilddraw);
const mensagem=(r:ResultadoDescarteWilddraw)=>{
 if(r.situacao==="executada")return r.recibo.acao==="VENDER"?`Venda confirmada: +${r.recibo.credito} moedas.`:`Desmontagem confirmada: +1 ${materialNome(r.recibo.material!)}.`;
 if(r.situacao==="abandonada")return "Pedido encerrado sem alterar o inventário.";
 if(r.situacao==="vazia")return "Nenhum pedido pendente.";
 if(r.situacao==="sessao")return "Sessão alterada; pedido preservado.";
 if(r.situacao==="falha_local")return "Não foi possível proteger o pedido neste aparelho.";
 if(r.situacao==="conflito")return "Cotação ou recibo divergente. Atualize e confirme antes de repetir.";
 return "Operação sem confirmação. Consulte ou encerre o mesmo pedido.";
};
export default function DescarteOficialWilddraw({conta,api,sessaoAtiva,bloqueado,atualizarPerfil}:{conta:number;api:Api;sessaoAtiva:()=>boolean;bloqueado:boolean;atualizarPerfil:()=>Promise<void>}){
 const fila=useMemo(()=>criarFilaDescarteWilddraw({conta,api,repo:repositorioDescarteOficialWilddraw,sessaoAtiva}),[conta,api,sessaoAtiva]);
 const [cot,setCot]=useState<CotacaoDescarteWilddraw|null>(null),[pendente,setPendente]=useState<IntencaoDescarteOficialWilddraw|null>(null),[msg,setMsg]=useState(""),[ocupado,setOcupado]=useState(false),[aberta,setAberta]=useState(false);
 const [item,setItem]=useState(""),[filtro,setFiltro]=useState<"todos"|"livres"|"favoritos">("livres"),[confirmar,setConfirmar]=useState<AcaoDescarteWilddraw|null>(null);
 const vivo=useRef(true),emCurso=useRef(false);
 const atualizar=useCallback(async()=>{
  try{const [c,i]=await Promise.all([api.cotacaoDescarte(AbortSignal.timeout(8000)),fila.ler()]);if(vivo.current){setCot(c);setPendente(i);setConfirmar(null);}}
  catch{if(vivo.current){setCot(null);try{setPendente(await fila.ler());}catch{/* preserve fila corrompida */}setMsg("Balcão oficial indisponível. Nenhum saldo local será utilizado.");}}
 },[api,fila]);
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[fila]);
 useEffect(()=>{if(aberta)void atualizar();},[aberta,atualizar]);
 async function agir(tipo:"pedir"|"retomar"|"abandonar"|"favorito",acao?:AcaoDescarteWilddraw){
  if(emCurso.current||!sessaoAtiva()||(tipo==="pedir"&&(bloqueado||!cot||!acao))||(tipo==="favorito"&&(bloqueado||!cot?.liberada||pendente||!selecionado)))return;
  emCurso.current=true;setOcupado(true);setMsg("");setConfirmar(null);
  try{
   if(tipo==="favorito"&&selecionado){await api.favoritarDescarte(selecionado.item,!selecionado.favorito,AbortSignal.timeout(8000));if(vivo.current)setMsg(selecionado.favorito?"Favorito removido.":"Equipamento protegido como favorito.");}
   else{const r=tipo==="pedir"?await fila.pedir(cot,acao!):tipo==="retomar"?await fila.retomar():await fila.abandonar();if(!vivo.current)return;setMsg(mensagem(r));if(r.situacao==="executada")await atualizarPerfil();}
   await atualizar();
  }catch{if(vivo.current){setMsg("Não foi possível confirmar. Atualize o inventário antes de repetir.");await atualizar();}}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 const itens=cot?.itens.filter(i=>filtro==="todos"||filtro==="livres"&&!i.protegida||filtro==="favoritos"&&i.favorito)??[];
 const selecionado=itens.find(i=>i.item===item)??itens[0],f=selecionado?fichaEquipamento(selecionado.ficha):undefined;
 const trava=ocupado||bloqueado||!!pendente||!cot?.liberada;
 return <details className="rounded-xl border border-amber-600/40 bg-[#1e1712] p-3" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><Recycle size={17}/> Venda e reciclagem oficial</summary>
  {aberta&&<div className="mt-3 space-y-3">
   <p className="text-xs text-amber-100/80">Transforme peças excedentes em moedas ou materiais. Kit inicial, peças equipadas, favoritas e recompensas protegidas não podem ser descartados.</p>
   {msg&&<p role="status" className="text-sm bg-[#38291e] rounded-lg p-2">{msg}</p>}
   {pendente&&<div className="border border-amber-500 p-3 rounded-lg text-sm"><p>Pedido pendente: {fichaEquipamento(pendente.ficha)?.nome} · {pendente.pedido.acao==="VENDER"?"Venda":"Desmontagem"}</p><div className="flex flex-wrap gap-2 mt-2"><button disabled={ocupado} className="rounded-lg border border-amber-400 px-3 py-2 text-xs" onClick={()=>void agir("retomar")}>Consultar e retomar descarte</button>{pendente.acao!=="abandonar"&&<button disabled={ocupado} className="rounded-lg border border-amber-700 px-3 py-2 text-xs" onClick={()=>void agir("abandonar")}>Cancelar pedido de descarte</button>}</div></div>}
   {cot&&<>
    <div className="flex flex-wrap justify-between gap-2 text-sm"><span className="flex items-center gap-1 text-amber-200"><Coins size={16}/>{cot.moedas} moedas</span><span className="text-xs">{cot.itens.filter(i=>!i.protegida).length} peças livres</span></div>
    <div className="flex flex-wrap gap-2">{(["livres","favoritos","todos"] as const).map(fil=><button key={fil} aria-pressed={fil===filtro} className={"rounded-full border border-amber-700 px-3 py-2 text-xs "+(fil===filtro?"bg-amber-800 text-white":"text-amber-200")} onClick={()=>{setFiltro(fil);setConfirmar(null);}}>{fil==="livres"?"Excedentes":fil==="favoritos"?"Favoritos":"Todos"}</button>)}</div>
    {selecionado&&f?<article className="rounded-xl border border-amber-800 bg-[#2a1e16] p-3 space-y-3 text-sm">
     <label className="block text-xs">Peça do inventário<select aria-label="Peça oficial" className="block w-full mt-1 rounded bg-[#38291e] p-2 text-sm" value={selecionado.item} onChange={e=>{setItem(e.target.value);setConfirmar(null);}}>{itens.map((i,n)=><option key={i.item} value={i.item}>{fichaEquipamento(i.ficha)?.nome} · {i.local==="BOLSA"?"Bolsa":i.local==="DEPOSITO"?"Depósito":"Pendente"} #{n+1}</option>)}</select></label>
     <div className="flex items-center gap-3"><div className="h-16 w-16 shrink-0"><Arte tipo={f.tipo} id={f.id}/></div><div className="min-w-0 flex-1"><h3 className="font-semibold text-amber-100">{f.nome}</h3><p className="text-xs text-amber-200">{selecionado.protegida?<span className="flex items-center gap-1"><ShieldCheck size={14}/> Protegida</span>:"Disponível para venda ou desmontagem"}</p></div><button aria-label={selecionado.favorito?"Remover favorito":"Marcar favorito"} aria-pressed={selecionado.favorito} disabled={trava||selecionado.local==="PENDENTE"} onClick={()=>void agir("favorito")} className="rounded-lg border border-amber-700 p-2 text-amber-200 disabled:opacity-40"><Star size={20} fill={selecionado.favorito?"currentColor":"none"}/></button></div>
     {!selecionado.protegida&&<div className="grid grid-cols-2 gap-2"><button disabled={trava} onClick={()=>setConfirmar({acao:"VENDER",item:selecionado.item})} className="rounded-lg bg-amber-700 p-2 text-white disabled:opacity-40"><Coins size={16} className="mx-auto"/> Vender · +{selecionado.credito}</button><button disabled={trava||selecionado.quantidade>=99} onClick={()=>setConfirmar({acao:"DESMONTAR",item:selecionado.item})} className="rounded-lg bg-emerald-800 p-2 text-white disabled:opacity-40"><Recycle size={16} className="mx-auto"/> Desmontar · +1 material</button></div>}
     {confirmar?.item===selecionado.item&&!selecionado.protegida&&<div role="alertdialog" aria-label="Confirmar descarte oficial" className="rounded-lg border border-amber-400 bg-[#41291b] p-3"><strong>Remover esta unidade permanentemente?</strong><p className="text-xs my-2">{f.nome} será trocado por {confirmar.acao==="VENDER"?`${selecionado.credito} moedas`:`1 ${materialNome(selecionado.material!)}`}. Não poderá ser recuperado.</p><div className="flex flex-wrap gap-2"><button onClick={()=>setConfirmar(null)} className="rounded-lg border border-amber-500 px-3 py-2">Cancelar</button><button disabled={trava} onClick={()=>void agir("pedir",confirmar)} className="rounded-lg bg-amber-700 px-3 py-2">Confirmar {confirmar.acao==="VENDER"?"venda":"desmontagem"}</button></div></div>}
    </article>:<p className="text-xs text-amber-100/70">Nenhuma peça nesta seleção.</p>}
    <div className="grid grid-cols-2 gap-2 text-xs">{Object.entries(cot.materiais).filter(([m])=>m==="sucata-comum"||m.startsWith("fragmento:")).map(([m,n])=><div key={m} className="rounded-lg border border-amber-900 p-2">{materialNome(m)} <b>{n}/99</b></div>)}</div>
   </>}
   <button disabled={ocupado} className="flex items-center gap-2 text-xs underline text-amber-200" onClick={()=>void atualizar()}><RefreshCw size={14}/> Atualizar inventário</button>
  </div>}
 </details>;
}
