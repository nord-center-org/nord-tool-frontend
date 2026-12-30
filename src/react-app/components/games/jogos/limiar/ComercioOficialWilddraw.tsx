import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {ArrowLeftRight,Coins,Copy,RefreshCw,ShieldCheck} from "lucide-react";
import {API_BASE} from "@/react-app/config/api";
import {lerSessao} from "@/react-app/utils/sessao";
import {criarTransporteComercioWilddraw,uuidComercio,type OfertaComercioWilddraw,type CotacaoComercioWilddraw,type ReciboComercioWilddraw,type PublicarComercioWilddraw} from "@/react-app/services/wilddrawComercioOficialTransporte";
import {criarFilaComercioWilddraw,repositorioComercioWilddraw,type PedidoComercioPendente,type ResultadoComercio} from "@/react-app/services/wilddrawComercioOficialFila";
import {creditoDescarte} from "@/react-app/services/wilddrawDescarteOficialContrato";
import {EQUIPAMENTOS_INICIAIS,EQUIPAMENTOS_LOOT,fichaEquipamento} from "./dadosInventarioWilddraw";
import {Arte} from "./InventarioWilddraw";
const nome=(f:string|null)=>f?(fichaEquipamento(f)?.nome??f):"Nenhum";
const estado=(o:OfertaComercioWilddraw)=>({ABERTA:"Aberta",CANCELADA:"Cancelada",CONCLUIDA:"Concluída",EXPIRADA:"Expirada"}[o.estado]);
const botao="min-h-10 rounded-lg border border-amber-700 px-3 py-2 text-sm text-amber-100 disabled:opacity-40";
const campo="block w-full rounded-lg bg-[#38291e] border border-amber-700/60 p-2 text-sm mt-1";
export default function ComercioOficialWilddraw({conta,bloqueado,sessaoAtiva,atualizarPerfil}:{conta:number;bloqueado:boolean;sessaoAtiva:()=>boolean;atualizarPerfil:()=>Promise<void>}){
 const api=useMemo(()=>criarTransporteComercioWilddraw({base:API_BASE,conta,credencial:()=>{try{const s=lerSessao(globalThis.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}}}),[conta]);
 const fila=useMemo(()=>criarFilaComercioWilddraw({conta,api,repo:repositorioComercioWilddraw,sessaoAtiva}),[conta,api,sessaoAtiva]);
 const [aberta,setAberta]=useState(false),[cot,setCot]=useState<CotacaoComercioWilddraw|null>(null),[hist,setHist]=useState<ReciboComercioWilddraw[]>([]),[pend,setPend]=useState<PedidoComercioPendente|null>(null),[ocupado,setOcupado]=useState(false),[msg,setMsg]=useState("");
 const [secao,setSecao]=useState<"mercado"|"anunciar"|"minhas"|"historico">("mercado"),[idItem,setIdItem]=useState(""),[tipo,setTipo]=useState<"MERCADO"|"DIRETO"|"PERMUTA">("MERCADO"),[preco,setPreco]=useState(""),[desejada,setDesejada]=useState(""),[codigo,setCodigo]=useState(""),[alvo,setAlvo]=useState<OfertaComercioWilddraw|null>(null),[permuta,setPermuta]=useState("");
 const [confirmacao,setConfirmacao]=useState<"publicar"|"aceitar"|null>(null),vivo=useRef(true),emCurso=useRef(false);
 const atualizar=useCallback(async()=>{
  try{const [a,b,p]=await Promise.all([api.cotar(),api.historico(),fila.ler()]);if(vivo.current){setCot(a);setHist(b);setPend(p);setConfirmacao(null);}}
  catch{if(vivo.current){setCot(null);try{setPend(await fila.ler());}catch{/* preserve pending data */}setMsg("Mercado oficial indisponível. Nenhum saldo local será utilizado.");}}
 },[api,fila]);
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[fila]);
 useEffect(()=>{if(aberta)void atualizar();},[aberta,atualizar]);
 const livre=!!cot?.liberada&&!bloqueado&&!ocupado&&!pend&&sessaoAtiva()&&(typeof navigator==="undefined"||navigator.onLine);
 const selecionado=cot?.itens.find(i=>i.item===idItem)??cot?.itens[0],p=preco===""?selecionado?.minimo??0:Number(preco);
 const candidatos=[...EQUIPAMENTOS_INICIAIS,...EQUIPAMENTOS_LOOT].filter(f=>creditoDescarte(f.id)>0&&f.id!==selecionado?.ficha&&!!selecionado&&creditoDescarte(f.id)<=2*creditoDescarte(selecionado.ficha)&&creditoDescarte(selecionado.ficha)<=2*creditoDescarte(f.id));
 const permutas=cot?.itens.filter(i=>i.ficha===alvo?.desejada)??[],escolha=permutas.find(i=>i.item===permuta)??permutas[0];
 const publicar=selecionado&&{item:selecionado.item,modalidade:tipo==="MERCADO"?"MERCADO" as const:"DIRETO" as const,preco:tipo==="PERMUTA"?0:p,desejada:tipo==="PERMUTA"?desejada:null};
 const publicaValida=!!publicar&&(tipo==="PERMUTA"?candidatos.some(x=>x.id===desejada):!!selecionado&&Number.isSafeInteger(p)&&p>=selecionado.minimo&&p<=selecionado.maximo);
 const podeAceitar=!!alvo&&alvo.estado==="ABERTA"&&!alvo.minha&&!!cot&&cot.moedas>=alvo.preco+alvo.taxaComprador&&(alvo.preco>0||!!escolha);
 async function agir(tipoAcao:"publicar"|"aceitar"|"retomar"|"cancelar"|"consultar",id?:string){
  if(emCurso.current||!sessaoAtiva()||tipoAcao!=="retomar"&&tipoAcao!=="consultar"&&!livre)return;
  emCurso.current=true;setOcupado(true);setConfirmacao(null);setMsg("");
  try{
   if(tipoAcao==="consultar"){if(!uuidComercio(codigo.trim().toLowerCase())){setMsg("Informe o código privado da oferta.");return;}const o=await api.consultar(codigo.trim().toLowerCase());if(vivo.current)setAlvo(o);return;}
   if(tipoAcao==="cancelar"&&id){await api.cancelar(id);if(vivo.current)setMsg("Oferta cancelada. O equipamento permanece com você.");await atualizar();return;}
   let r:ResultadoComercio;
   if(tipoAcao==="publicar"&&cot&&publicar&&publicaValida)r=await fila.publicar(cot,publicar as Omit<PublicarComercioWilddraw,"idOperacao">);
   else if(tipoAcao==="aceitar"&&cot&&alvo&&podeAceitar)r=await fila.aceitar(cot,alvo,alvo.preco>0?null:escolha?.item??null);
   else if(tipoAcao==="retomar")r=await fila.retomar();else return;
   if(!vivo.current)return;
   if(r.situacao==="oferta"){setSecao("minhas");setMsg("Oferta publicada. Nada foi debitado.");}
   else if(r.situacao==="recibo"){setMsg("Troca confirmada pelo servidor. O inventário foi atualizado.");setAlvo(null);await atualizarPerfil();}
   else setMsg(r.situacao==="rejeitado"?"Pedido rejeitado. Atualize a cotação antes de confirmar outra operação.":r.situacao==="sessao"?"A sessão mudou; pedido preservado.":r.situacao==="falha_local"?"Não foi possível proteger o pedido neste aparelho.":r.situacao==="vazia"?"Nenhum pedido pendente.":"Resposta não confirmada. Consulte e reenvie o mesmo pedido.");
   await atualizar();
  }catch{if(vivo.current)setMsg("Não foi possível confirmar. Nenhum saldo local foi utilizado.");}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 const arte=(id:string)=>{const f=fichaEquipamento(id);return f?<div className="h-14 w-14 shrink-0"><Arte tipo={f.tipo} id={f.id}/></div>:null;};
 return <details className="rounded-xl border border-amber-600/40 bg-[#1e1712] p-3" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><ArrowLeftRight size={18}/> Mercado e trocas oficiais</summary>
  {aberta&&<div className="mt-3 space-y-3 text-amber-100">
   <p className="text-xs">Negocie somente equipamentos excedentes da conta sincronizada. Peças equipadas, protegidas e aprimoradas não entram; as taxas removem moedas do jogo.</p>
   {msg&&<p role="status" className="rounded-lg bg-[#38291e] p-2 text-sm">{msg}</p>}
   {pend&&<div className="rounded-lg border border-amber-500 p-3 text-sm"><p>Há uma operação sem confirmação neste aparelho.</p><button className={botao} disabled={ocupado} onClick={()=>void agir("retomar")}>Consultar e retomar a mesma operação</button></div>}
   {cot&&<><div className="flex justify-between gap-2 text-sm"><span className="flex gap-1 items-center"><Coins size={16}/>{cot.moedas} moedas oficiais</span><span>{cot.itens.length} excedentes</span></div>
    {!cot.liberada&&<p role="status" className="text-xs text-amber-300"><ShieldCheck size={15} className="inline"/> Encerre a partida oficial antes de negociar.</p>}
    <div className="flex flex-wrap gap-2">{(["mercado","anunciar","minhas","historico"] as const).map(s=><button key={s} aria-pressed={secao===s} onClick={()=>{setSecao(s);setConfirmacao(null);setAlvo(null);}} className={botao+(secao===s?" bg-amber-800":"")}>{s==="mercado"?"Mercado":s==="anunciar"?"Anunciar":s==="minhas"?"Minhas ofertas":"Histórico"}</button>)}</div>
    {secao==="mercado"&&<div className="space-y-2">
      <label className="block text-xs">Código privado de troca<input className={campo} value={codigo} maxLength={36} onChange={e=>setCodigo(e.target.value)} placeholder="Código recebido do outro jogador"/></label><button className={botao} disabled={ocupado} onClick={()=>void agir("consultar")}>Consultar oferta direta</button>
      {cot.mercado.map(o=><button key={o.id} className="flex w-full items-center gap-2 rounded-lg border border-amber-800 bg-[#2a1e16] p-2 text-left" onClick={()=>{setAlvo(o);setConfirmacao(null);}}>{arte(o.ficha)}<span className="flex-1 min-w-0">{nome(o.ficha)}<small className="block text-amber-200">Preço: {o.preco} moedas</small></span></button>)}
      {!cot.mercado.length&&<p className="text-xs">Não há ofertas públicas agora.</p>}
      {alvo&&<article className="space-y-2 rounded-lg border border-amber-500 bg-[#2a1e16] p-3"><div className="flex items-center gap-2">{arte(alvo.ficha)}<strong>{nome(alvo.ficha)}</strong></div><p>{alvo.preco?alvo.preco+" moedas": "Troca por "+nome(alvo.desejada)+" · taxa "+alvo.taxaComprador}</p><p className="text-xs">{estado(alvo)}</p>
      {!alvo.preco&&permutas.length>0&&<label className="text-xs block">Peça para entregar<select className={campo} value={escolha?.item} onChange={e=>{setPermuta(e.target.value);setConfirmacao(null);}}>{permutas.map((i,n)=><option key={i.item} value={i.item}>{nome(i.ficha)} #{n+1}</option>)}</select></label>}
      <button className={botao} disabled={!livre||!podeAceitar} onClick={()=>setConfirmacao("aceitar")}>Revisar {alvo.preco?"compra":"troca"}</button>
      {confirmacao==="aceitar"&&<div role="alertdialog" aria-label="Confirmar comércio oficial" className="rounded-lg border border-amber-400 p-3"><p>Receber {nome(alvo.ficha)} por {alvo.preco?alvo.preco+" moedas":nome(alvo.desejada)+" e "+alvo.taxaComprador+" moedas"}?</p><div className="flex gap-2"><button className={botao} onClick={()=>setConfirmacao(null)}>Cancelar</button><button className={botao+" bg-emerald-800"} disabled={!livre||!podeAceitar} onClick={()=>void agir("aceitar")}>Confirmar troca</button></div></div>}
      </article>}
    </div>}
    {secao==="anunciar"&&<div className="space-y-2">
      <label className="text-xs block">Equipamento excedente<select className={campo} value={selecionado?.item??""} onChange={e=>{setIdItem(e.target.value);setPreco("");setDesejada("");setConfirmacao(null);}}>{cot.itens.map((i,n)=><option key={i.item} value={i.item}>{nome(i.ficha)} #{n+1}</option>)}</select></label>
      <div className="flex items-center gap-2">{selecionado&&arte(selecionado.ficha)}{selecionado?<strong>{nome(selecionado.ficha)}</strong>:<p>Nenhum equipamento excedente.</p>}</div>
      <label className="text-xs block">Tipo<select className={campo} value={tipo} onChange={e=>{setTipo(e.target.value as typeof tipo);setConfirmacao(null);}}><option value="MERCADO">Mercado público por moedas</option><option value="DIRETO">Venda direta por código</option><option value="PERMUTA">Troca direta por item</option></select></label>
      {tipo==="PERMUTA"?<label className="text-xs block">Item procurado<select className={campo} value={desejada} onChange={e=>{setDesejada(e.target.value);setConfirmacao(null);}}><option value="">Escolha um equivalente</option>{candidatos.map(f=><option key={f.id} value={f.id}>{f.nome}</option>)}</select></label>:<label className="text-xs block">Preço permitido: {selecionado?.minimo??0}–{selecionado?.maximo??0} moedas<input className={campo} type="number" min={selecionado?.minimo} max={selecionado?.maximo} value={preco||p} onChange={e=>{setPreco(e.target.value);setConfirmacao(null);}}/></label>}
      <p className="text-xs">Taxa do vendedor: {tipo==="PERMUTA"?selecionado?.taxaPermuta??0:Math.max(1,Math.ceil(p*.03))} moedas se a troca for concluída.</p>
      <button className={botao} disabled={!livre||!publicaValida} onClick={()=>setConfirmacao("publicar")}>Revisar anúncio</button>
      {confirmacao==="publicar"&&publicar&&<div role="alertdialog" aria-label="Confirmar anúncio oficial" className="rounded-lg border border-amber-400 p-3"><p>A oferta poderá ser aceita por outro jogador; você manterá o item até a negociação.</p><div className="flex gap-2"><button className={botao} onClick={()=>setConfirmacao(null)}>Cancelar</button><button className={botao+" bg-emerald-800"} disabled={!livre||!publicaValida} onClick={()=>void agir("publicar")}>Publicar oferta</button></div></div>}
    </div>}
    {secao==="minhas"&&<div className="space-y-2">{cot.minhas.map(o=><article key={o.id} className="rounded-lg border border-amber-800 p-3"><div className="flex gap-2 items-center">{arte(o.ficha)}<div className="min-w-0"><strong>{nome(o.ficha)}</strong><p className="text-xs">{estado(o)} · {o.preco?o.preco+" moedas":nome(o.desejada)}</p></div></div>{o.modalidade==="DIRETO"&&o.estado==="ABERTA"&&<><code className="block text-xs break-all my-2">{o.id}</code><button className={botao} onClick={()=>void navigator.clipboard?.writeText(o.id).then(()=>setMsg("Código copiado."),()=>setMsg("Selecione o código para copiar."))}><Copy size={14} className="inline"/> Copiar código</button></>}{o.estado==="ABERTA"&&<button className={botao} disabled={!livre} onClick={()=>void agir("cancelar",o.id)}>Cancelar oferta</button>}</article>)}</div>}
    {secao==="historico"&&<div className="space-y-2">{hist.map(r=><article key={r.oferta} className="rounded-lg border border-amber-800 p-3 text-sm"><p>{r.papel==="VENDEDOR"?"Venda/troca":"Compra/troca"} · {new Date(r.ocorreuEm).toLocaleDateString("pt-BR")}</p><p>{r.fichaEntregue?nome(r.fichaEntregue):"Moedas"} → {r.fichaRecebida?nome(r.fichaRecebida):r.preco+" moedas"}</p><small>Taxa {r.taxa} · revisão da carteira {r.revisaoCarteira}</small></article>)}{!hist.length&&<p className="text-xs">Nenhuma negociação concluída.</p>}</div>}
   </>}
   <button className={botao} disabled={ocupado} onClick={()=>void atualizar()}><RefreshCw size={15} className="inline"/> Atualizar mercado</button>
  </div>}
 </details>;
}
