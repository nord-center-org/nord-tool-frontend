import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {Coins,Store,PackageCheck,RefreshCw} from "lucide-react";
import type {criarTransporteEconomiaV2Wilddraw} from "@/react-app/services/wilddrawEconomiaV2Transporte";
import {criarFilaLojaOficialWilddraw,repositorioLojaOficialWilddraw,type IntencaoLojaOficialWilddraw,type ResultadoLojaOficialWilddraw} from "@/react-app/services/wilddrawLojaOficialFila";
import {produtoMercadorOficial,type CotacaoMercadorOficialWilddraw,type CotacaoLojaOficialWilddraw,type ProdutoLojaOficialWilddraw} from "@/react-app/services/wilddrawLojaOficialContrato";
import {fichaEquipamento} from "./dadosInventarioWilddraw";
import {Arte} from "./InventarioWilddraw";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw";

type Api=ReturnType<typeof criarTransporteEconomiaV2Wilddraw>;
const mensagem=(r:ResultadoLojaOficialWilddraw)=>{
 switch(r.situacao){
  case "comprada":return `Compra confirmada: ${fichaEquipamento(r.recibo.produto)?.nome??r.recibo.produto}, ${r.recibo.preco} moedas. Item enviado para ${r.recibo.local==="BOLSA"?"a bolsa":"o depósito"}.`;
  case "abandonada":return "Pedido encerrado sem débito.";
  case "vazia":return "Nenhum pedido pendente.";
  case "sessao":return "Sessão alterada. O pedido continua protegido.";
  case "falha_local":return "Não foi possível gravar o pedido neste aparelho.";
  case "conflito":return "A oferta ou o pedido mudou. Atualize o balcão.";
  default:return "Pedido não confirmado. Consulte ou cancele o mesmo pedido antes de comprar novamente.";
 }
};
/** UI somente da campanha oficial QA. Nunca lê/soma a carteira do jogo legado. */
export default function LojaOficialWilddraw({conta,api,sessaoAtiva,bloqueado,atualizarPerfil,mercadores}:{conta:number;mercadores:boolean;api:Api;sessaoAtiva:()=>boolean;bloqueado:boolean;atualizarPerfil:()=>Promise<void>}){
 const fila=useMemo(()=>criarFilaLojaOficialWilddraw({conta,api,repo:repositorioLojaOficialWilddraw,sessaoAtiva}),[conta,api,sessaoAtiva]);
 const [cotacao,setCotacao]=useState<CotacaoLojaOficialWilddraw|null>(null),[pendente,setPendente]=useState<IntencaoLojaOficialWilddraw|null>(null),[msg,setMsg]=useState(""),[ocupado,setOcupado]=useState(false),[aberta,setAberta]=useState(false);
 const [regionais,setRegionais]=useState<CotacaoMercadorOficialWilddraw|null>(null),[mostrarRegionais,setMostrarRegionais]=useState(false),[somenteLiberados,setSomenteLiberados]=useState(true);
 const vivo=useRef(true),emCurso=useRef(false);
 const atualizar=useCallback(async()=>{
  try{const [c,i,r]=await Promise.all([api.cotacaoLoja(AbortSignal.timeout(8000)),fila.ler(),mercadores?api.cotacaoMercadores(AbortSignal.timeout(8000)).catch(()=>null):Promise.resolve(null)]);if(vivo.current){setCotacao(c);setPendente(i);setRegionais(r);}}
  catch{if(vivo.current){setCotacao(null);setRegionais(null);try{setPendente(await fila.ler());}catch{/* nao sobrescrever pedido corrompido */}setMsg("Loja oficial indisponível. Nenhum saldo local será utilizado.");}}
 },[api,fila,mercadores]);
 useEffect(()=>{vivo.current=true;return ()=>{vivo.current=false;};},[fila]);
 useEffect(()=>{if(aberta)void atualizar();},[aberta,atualizar]);
 async function executar(tipo:"comprar"|"retomar"|"abandonar",produto?:ProdutoLojaOficialWilddraw){
  if(emCurso.current||!sessaoAtiva()||tipo==="comprar"&&(bloqueado||!cotacao||!produto))return;
  emCurso.current=true;setOcupado(true);setMsg("");
  try{
   const r=tipo==="comprar"?await fila.comprar(produtoMercadorOficial(produto)?regionais:cotacao,produto!):tipo==="retomar"?await fila.retomar():await fila.abandonar();
   if(!vivo.current)return;setMsg(mensagem(r));
   if(r.situacao==="comprada")await atualizarPerfil();
   await atualizar();
  }catch{if(vivo.current)setMsg("Não foi possível confirmar. O pedido será preservado.");}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 return <details className="rounded-xl border border-amber-600/40 bg-[#1e1712] p-3" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold text-amber-200 flex items-center gap-2"><Store size={17}/> Mercador oficial</summary>
  {aberta&&<div className="mt-3 space-y-3">
   <p className="text-xs text-amber-100/80">Equipamentos básicos. Moedas do jogo, estoque diário de Brasília. Ofertas e compras confirmadas pelo servidor.</p>
   {msg&&<p role="status" className="text-sm bg-[#38291e] rounded-lg p-2">{msg}</p>}
   {pendente&&<div className="border border-amber-500 p-3 rounded-lg text-sm"><p className="font-semibold">Pedido pendente: {fichaEquipamento(pendente.pedido.produto)?.nome}</p>{pendente.v===2&&<p className="text-xs text-amber-200">Preço confirmado: {pendente.precoEsperado} moedas.</p>}<p className="text-xs my-2">Uma compra sem resposta pode ter sido concluída. Consulte a mesma operação ou encerre o pedido sem duplicar o débito.</p>
    <div className="flex flex-wrap gap-2"><button className="rounded-lg border border-amber-400 px-3 py-2 text-xs" disabled={ocupado} onClick={()=>void executar("retomar")}>{pendente.acao==="abandonar"?"Confirmar cancelamento":"Consultar e retomar pedido"}</button>{pendente.acao!=="abandonar"&&<button className="rounded-lg border border-amber-700 px-3 py-2 text-xs" disabled={ocupado} onClick={()=>void executar("abandonar")}>Cancelar pedido pendente</button>}</div></div>}
   {cotacao&&<><div className="flex flex-wrap justify-between gap-2 items-center text-sm"><span className="flex items-center gap-1 text-amber-200"><Coins size={16}/> {cotacao.moedas} moedas</span><span className="text-xs">Estoque de {cotacao.dia}</span></div>
    {!cotacao.liberada&&<p className="text-xs text-amber-200">Conclua ou encerre a tentativa para comprar.</p>}{!cotacao.espaco&&<p className="text-xs text-amber-200">Bolsa e depósito sem espaço disponível.</p>}
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="group" aria-label="Ofertas oficiais">{cotacao.ofertas.map(o=>{const f=fichaEquipamento(o.produto),disabled=ocupado||bloqueado||!!pendente||!cotacao.liberada||!cotacao.espaco||!o.restante||cotacao.moedas<o.preco;return f&&<article key={o.produto} className="min-w-0 flex flex-col gap-2 rounded-xl border border-amber-800 bg-[#2a1e16] p-2 text-xs"><div className="h-12 w-12 mx-auto"><Arte tipo={f.tipo} id={f.id}/></div><h3 className="font-semibold text-amber-100 text-center break-words">{f.nome}</h3><p className="text-center text-amber-300">{o.preco} moedas · {o.restante}/3</p><button aria-label={`Comprar ${f.nome}`} className="rounded-lg bg-amber-700 text-white p-2 mt-auto flex justify-center items-center gap-1 disabled:opacity-40" disabled={disabled} onClick={()=>void executar("comprar",o.produto)}><PackageCheck size={14}/> Comprar</button></article>;})}</div>
   </>}
   {regionais&&<details className="rounded-lg border border-amber-700/50 p-2" onToggle={e=>setMostrarRegionais(e.currentTarget.open)}>
    <summary className="cursor-pointer text-sm font-semibold text-amber-200">Mercadores dos 20 biomas · {regionais.ofertas.filter(r=>r.liberada).length}/20 liberados</summary>
    {mostrarRegionais&&<div className="mt-3 space-y-2"><p className="text-xs text-amber-100/70">Conclua capítulos oficiais em cada bioma para conquistar confiança. Descontos de 5% a 15%; peças de chefes continuam exclusivas do saque.</p>
      <label className="text-xs flex items-center gap-2"><input type="checkbox" checked={somenteLiberados} onChange={e=>setSomenteLiberados(e.target.checked)}/> Só mercadores liberados</label>
      {somenteLiberados&&!regionais.ofertas.some(o=>o.liberada)&&<p className="text-xs text-amber-300">Nenhum mercador regional ainda. Conclua o primeiro capítulo oficial.</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="group" aria-label="Ofertas dos mercadores regionais">{regionais.ofertas.filter(o=>!somenteLiberados||o.liberada).map(o=>{
        const f=fichaEquipamento(o.produto),disabled=ocupado||bloqueado||!!pendente||!regionais.liberada||!regionais.espaco||!o.liberada||!o.ativa||!o.restante||regionais.moedas<o.preco;
        return f&&<article key={o.produto} className="min-w-0 flex flex-col gap-1 rounded-xl border border-amber-800 bg-[#2a1e16] p-2 text-xs"><div className="h-12 w-12 mx-auto"><Arte tipo={f.tipo} id={f.id}/></div><small className="text-amber-300 text-center">{BIOMAS_WILDDRAW.find(b=>b.id===o.bioma)?.nome??o.bioma}</small><h3 className="font-semibold text-amber-100 text-center break-words">{f.nome}</h3><p className="text-center">{o.liberada?o.ativa?o.restante?"Disponível hoje":"Esgotado":"Fora da rotação":"Confiança pendente"}</p><p className="text-amber-300 text-center">{o.preco} moedas{o.tier>0&&<small className="block line-through">185</small>}</p><button aria-label={"Comprar "+f.nome} disabled={disabled} className="rounded-lg bg-amber-700 text-white p-2 mt-auto disabled:opacity-40" onClick={()=>void executar("comprar",o.produto)}>Comprar</button></article>;
      })}</div>
    </div>}
   </details>}
   <button disabled={ocupado} className="flex items-center gap-2 text-xs underline text-amber-200" onClick={()=>void atualizar()}><RefreshCw size={14}/> Atualizar ofertas</button>
  </div>}
 </details>;
}
