import PrecoCotadoWilddraw,{mesmaCotacaoWilddraw,nomeTierCotacaoWilddraw} from "./PrecoCotadoWilddraw";
import {cosmeticoCristalinoValido,produtoCristalinoWilddraw} from "./catalogoCristalinoWilddraw";
import {useEffect,useRef,useState} from "react";
import {Crown,Gem,Package,History,Sparkles,Trophy,Lock,ShieldCheck,AlertTriangle,CheckCircle2} from "lucide-react";
import {consultarBazarCristalinoWilddraw,executarCompraCristalinaWilddraw,equiparCosmeticoCristalinoWilddraw,EVENTO_BAZAR_CRISTALINO_WILDDRAW} from "./bazarCristalinoWilddraw.ts";
import {novaOperacaoCristalinaWilddraw} from "./bazarCristalinoWilddraw.ts";
import {EVENTO_LOJA_WILDDRAW} from "./ledgerLojaWilddraw";
import {EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw";
import {EVENTO_INVENTARIO_WILDDRAW,aparenciaEquipamentosWilddraw,lerInventarioWilddraw,fichaEquipamento,ATRIBUTOS_EQUIPAMENTO} from "./dadosInventarioWilddraw";
import {aparenciaAprimoramentosWilddraw} from "./aprimoramentosWilddraw";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import {consultarForjaRegionalWilddraw,EVENTO_FORJA_REGIONAL_WILDDRAW} from "./forjaRegionalWilddraw";
import OficinaRecursosWilddraw from "./OficinaRecursosWilddraw";
import ArteDiamantesWilddraw from "./ArteDiamantesWilddraw";
import VisorAvatarWilddraw from "./VisorAvatarWilddraw";
import type {AvatarConfig} from "../../../../utils/avatar";
import "./PainelBazarCristalinoWilddraw.css";

type Categoria="cosmeticos"|"raros"|"recursos"|"eventos"|"historico";
type Oferta=ReturnType<typeof consultarBazarCristalinoWilddraw>["ofertas"][number];
type Pedido=Parameters<typeof executarCompraCristalinaWilddraw>[1];
const nomeCatalogo=(id:string,q:ReturnType<typeof consultarBazarCristalinoWilddraw>)=>q.ofertas.find(v=>v.produto.id===id)?.produto.nome??fichaEquipamento(id)?.nome??produtoCristalinoWilddraw(id)?.nome??id;
export default function BazarCristalinoWilddraw({conta,avatar,aoForja}:{conta?:number;avatar?:AvatarConfig;aoForja:()=>void}){
 const [categoria,setCategoria]=useState<Categoria>("cosmeticos"),[selecao,setSelecao]=useState<string|null>(null),[confirmar,setConfirmar]=useState<Oferta|null>(null),[ocupado,setOcupado]=useState(false),[aviso,setAviso]=useState<{texto:string;erro?:boolean}|null>(null),[,refresh]=useState(0);
 const donoRef=useRef(conta),trava=useRef(false);donoRef.current=conta;
 useEffect(()=>{const atualizar=()=>refresh(v=>v+1);const eventos=["storage",EVENTO_LOJA_WILDDRAW,EVENTO_REFORCOS_WILDDRAW,EVENTO_FORJA_REGIONAL_WILDDRAW,EVENTO_BAZAR_CRISTALINO_WILDDRAW,EVENTO_INVENTARIO_WILDDRAW];const timer=window.setInterval(atualizar,30000);window.addEventListener("focus",atualizar);for(const ev of eventos)window.addEventListener(ev,atualizar);return()=>{window.clearInterval(timer);window.removeEventListener("focus",atualizar);for(const ev of eventos)window.removeEventListener(ev,atualizar);};},[]);
 useEffect(()=>{setSelecao(null);setConfirmar(null);setAviso(null);},[conta]);
 const e=consultarBazarCristalinoWilddraw(conta),forja=consultarForjaRegionalWilddraw(conta),lock=typeof globalThis.navigator?.locks?.request==="function";
 const visiveis=e.ofertas.filter(v=>categoria==="eventos"?!!v.evento:categoria==="cosmeticos"?v.produto.tipo==="cosmetico"&&(!v.produto.calendario||v.possui):categoria==="raros"?v.produto.tipo==="equipamento"&&!v.evento:false);
 const atual=visiveis.find(v=>v.produto.id===selecao)??visiveis[0],produto=atual?.produto;
 const bloqueio=!conta?"Entre na conta.":!e.ok?e.motivo??"Histórico indisponível.":!lock?"Proteção de transações indisponível.":undefined;
 const ficha=produto&&produto.tipo==="equipamento"?fichaEquipamento(produto.id):undefined;
 const equips=aparenciaEquipamentosWilddraw(lerInventarioWilddraw(conta));
 const previaEquip=ficha?{...equips,[ficha.tipo==="anel"?"anel1":ficha.tipo]:ficha.id}:equips;
 const idPrevia=produto?.id,previaCosmetico=cosmeticoCristalinoValido(idPrevia)?idPrevia:e.cosmetico??null;
 const mudar=(v:Categoria)=>{setCategoria(v);setSelecao(null);setConfirmar(null);setAviso(null);};
 async function comprar(v:Oferta){
  if(!conta||bloqueio||trava.current||!v.podeComprar||!v.cotacao)return;
  const dono=conta,key="wd:bazar:pendente:"+dono+":"+v.produto.id+":"+v.cotacao.dia+":"+(v.evento??"normal");
  let pedido:Pedido;
  try{const raw=sessionStorage.getItem(key);pedido=raw?JSON.parse(raw):{operacaoId:novaOperacaoCristalinaWilddraw(),produto:v.produto.id,dia:v.cotacao.dia,...(v.evento?{evento:v.evento}:{}),cotacao:v.cotacao};if(!pedido.cotacao)pedido={...pedido,cotacao:v.cotacao};sessionStorage.setItem(key,JSON.stringify(pedido));}
  catch{setAviso({texto:"Não foi possível proteger o pedido. Nenhum diamante cobrado.",erro:true});return;}
  trava.current=true;setOcupado(true);setConfirmar(null);setAviso(null);
  try{const r=await executarCompraCristalinaWilddraw(dono,pedido);refresh(n=>n+1);if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(key);}catch{/* retry idempotente */}
   if(donoRef.current===dono)setAviso(r.ok?{texto:r.status==="duplicado"?"Recibo recuperado sem cobrança adicional.":r.pendente?"Recibo confirmado. Libere espaço no inventário para receber.":v.produto.tipo==="cosmetico"?"Cosmético adquirido; escolha aplicar para usar.":"Peça recebida no inventário."}:{texto:r.motivo,erro:true});
  }catch{if(donoRef.current===dono)setAviso({texto:"Pedido protegido; repita para conferir o mesmo recibo.",erro:true});}
  finally{trava.current=false;setOcupado(false);}
 }
 async function equipar(id:string|null){
  if(!conta||bloqueio||trava.current)return;const dono=conta;
  trava.current=true;setOcupado(true);setAviso(null);
  try{const r=await equiparCosmeticoCristalinoWilddraw(dono,id);refresh(n=>n+1);if(donoRef.current===dono)setAviso(r.ok?{texto:id?"Cosmético aplicado ao personagem.":"Cosmético removido, mantido na coleção."}:{texto:r.motivo??"Não foi possível aplicar.",erro:true});}
  finally{trava.current=false;setOcupado(false);}
 }
 return <section className="wd-bazar" aria-label="Bazar cristalino">
  <header className="wd-bz-cab"><div><small>BAZAR CRISTALINO · GUIA DO VIAJANTE</small><h3>Relíquias do cristal</h3><p>Diamantes conquistados em jogo, nunca dinheiro real. Cosméticos não alteram atributos; peças raras e serviços só influenciam campanha.</p></div><Gem aria-hidden/></header>
  <div className="wd-bz-carteira"><Gem aria-hidden/><b>{formatarSaldoWilddraw(e.saldo.diamantes)}</b> diamantes de jogo <small>Não são gemas de encaixe.</small></div>
  <nav className="wd-bz-categorias" aria-label="Categorias do bazar">{([["cosmeticos","Cosméticos",Crown],["raros","Raros",Sparkles],["recursos","Recursos",Package],["eventos","Eventos",Trophy],["historico","Recibos",History]] as const).map(([id,rotulo,Icon])=><button type="button" key={id} aria-pressed={categoria===id} onClick={()=>mudar(id)}><Icon aria-hidden/>{rotulo}</button>)}</nav>
  {confirmar&&!visiveis.some(v=>v.produto.id===confirmar.produto.id)&&<div className="wd-preco-modal"><p>A oferta mudou. Nenhuma cobrança realizada.</p><button type="button" onClick={()=>setConfirmar(null)}>Voltar ao balcão</button></div>}
  {bloqueio&&<p className="wd-bz-erro">{bloqueio}</p>}
  {categoria==="recursos"&&<OficinaRecursosWilddraw key={conta??"visitante"} conta={conta} consulta={forja} aoAlterar={()=>refresh(n=>n+1)} aoReceitas={aoForja} moedaInicial="diamantes"/>}
  {categoria==="historico"&&<div className="wd-bz-historico"><h4>Compras em diamantes</h4>{e.historico.length?[...e.historico].reverse().slice(0,40).map(r=><div key={r.id}><Gem aria-hidden/><span>{nomeCatalogo(r.produto,e)}<small>{r.dia} {r.evento?" · Evento oficial":""}{r.cotacao?" · "+nomeTierCotacaoWilddraw(r.cotacao.tier)+" · base "+r.cotacao.base+" → "+r.cotacao.final:" · recibo legado"}</small></span><b>−{formatarSaldoWilddraw(r.diamantes??0)}</b></div>):<p>Nenhum recibo do bazar.</p>}<small>Os serviços e recursos comprados ficam também no histórico da respectiva oficina ou ficha.</small></div>}
  {(categoria==="cosmeticos"||categoria==="raros"||categoria==="eventos")&&<>{!visiveis.length?<p className="wd-bz-placa">{categoria==="eventos"?"Nenhuma oferta cristalina em edição oficial ativa. Volte durante o evento.":"Nenhuma oferta disponível."}</p>:<div className="wd-bz-corpo">
  <div className="wd-bz-lista">{visiveis.map(v=><button type="button" className="wd-bz-item" key={v.produto.id} aria-pressed={produto?.id===v.produto.id} onClick={()=>{setSelecao(v.produto.id);setConfirmar(null);setAviso(null);}}><ArteDiamantesWilddraw id={v.produto.id}/><div><strong>{v.produto.nome}</strong><small>{v.possui?"Adquirido":v.restante+" em estoque"}{v.evento?" · Evento":""}</small><PrecoCotadoWilddraw cotacao={v.cotacao} base={v.produto.preco} moeda="diamantes" compacto/></div></button>)}</div>
  {atual&&produto&&<article className="wd-bz-ficha"><div className="wd-bz-preview"><div className="wd-bz-visor"><VisorAvatarWilddraw avatar={avatar} equipamentos={previaEquip} aprimoramentos={aparenciaAprimoramentosWilddraw(conta)} cosmetico={previaCosmetico}/></div><div className="wd-bz-detalhes"><small>PRÉVIA NO SEU AVATAR</small><h4>{produto.nome}</h4><p>{produto.descricao}</p>{produto.tipo==="cosmetico"?<small>Somente aparência, nenhum atributo adicional.</small>:ficha&&<div className="wd-bz-chips">{ATRIBUTOS_EQUIPAMENTO.filter(([k])=>ficha.atributos[k]).map(([k,n])=><b key={k}>+{ficha.atributos[k]} {n.toLowerCase()}</b>)}</div>}<small>Estoque: {atual.restante}/{produto.estoque}</small><PrecoCotadoWilddraw cotacao={atual.cotacao} base={produto.preco} moeda="diamantes"/></div></div>
  {(!atual.possui||produto.tipo==="equipamento")?<button type="button" className="wd-bz-acao" disabled={!!bloqueio||!atual.podeComprar||!atual.cotacao||ocupado||!!confirmar} onClick={()=>setConfirmar(atual)}><Gem aria-hidden/>Adquirir · {formatarSaldoWilddraw(atual.cotacao?.final??produto.preco)} diamantes</button>:produto.tipo==="cosmetico"?<button type="button" className="wd-bz-acao" disabled={!!bloqueio||ocupado} onClick={()=>void equipar(e.cosmetico===produto.id?null:produto.id)}><Sparkles aria-hidden/>{e.cosmetico===produto.id?"Remover cosmético":"Aplicar cosmético"}</button>:<p className="wd-bz-placa">Adquirido. Consulte Equipamentos para usar sua peça.</p>}
  {!atual.podeComprar&&(!atual.possui||produto.tipo==="equipamento")&&<p className="wd-bz-placa"><Lock aria-hidden/>{atual.motivo}</p>}
  {confirmar?.cotacao&&<div className="wd-bz-confirmar" role="alertdialog" aria-label="Confirmar compra cristalina"><strong>{confirmar.produto.nome}</strong><p>Debitar {confirmar.cotacao.final} diamantes de jogo? {confirmar.produto.tipo==="cosmetico"?"Adiciona à coleção; a aparência só muda ao aplicar.":"Receba a peça no inventário, sem vantagem em rankings."}</p><PrecoCotadoWilddraw cotacao={confirmar.cotacao}/>{!mesmaCotacaoWilddraw(confirmar.cotacao,atual.cotacao)&&<p className="wd-preco-aviso">O preço mudou. Cancele e confirme novamente.</p>}<div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button type="button" className="wd-bz-acao" disabled={!!bloqueio||ocupado||!atual.podeComprar||confirmar.produto.id!==produto.id||!mesmaCotacaoWilddraw(confirmar.cotacao,atual.cotacao)} onClick={()=>void comprar(confirmar)}>Confirmar compra cristalina</button></div></div>}
  </article>}
  </div>}</>}
  {e.cosmetico&&categoria!=="recursos"&&categoria!=="historico"&&<button type="button" className="wd-bz-secundario" disabled={!!bloqueio||ocupado} onClick={()=>void equipar(null)}>Remover aparência ativa</button>}
  {aviso&&<p className={aviso.erro?"wd-bz-erro":"wd-bz-status"} role="status">{aviso.erro?<AlertTriangle aria-hidden/>:<CheckCircle2 aria-hidden/>}{aviso.texto}</p>}
  <footer><ShieldCheck aria-hidden/> Sem monetização; diamantes recebidos em jogo. Rankings e eventos competitivos não recebem bônus permanentes.</footer>
 </section>;
}