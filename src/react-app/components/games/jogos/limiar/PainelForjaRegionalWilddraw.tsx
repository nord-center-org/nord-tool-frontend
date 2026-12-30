import {ofertaMaterialRegionalWilddraw} from "./ledgerForjaRegionalWilddraw";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import OficinaRecursosWilddraw from "./OficinaRecursosWilddraw";
import {EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw";
import {useEffect,useRef,useState} from "react";
import {Hammer,ScrollText,Package,Wrench,Lock,ShieldCheck,AlertTriangle,History,CheckCircle2,ShoppingBag} from "lucide-react";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw";
import {ATRIBUTOS_EQUIPAMENTO,EVENTO_INVENTARIO_WILDDRAW,fichaEquipamento} from "./dadosInventarioWilddraw";
import {MAX_MATERIAL_FORJA_REGIONAL,MATERIAIS_FORJA_REGIONAIS_WILDDRAW,nomeMaterialForjaWilddraw,receitaForjaRegionalWilddraw,materialDeDesmontagemWilddraw,type MaterialForjaRegionalWilddraw} from "./catalogoForjaRegionalWilddraw";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw,novaOperacaoForjaRegionalWilddraw,EVENTO_FORJA_REGIONAL_WILDDRAW} from "./forjaRegionalWilddraw.ts";
import ArteForjaRegionalWilddraw,{temArteForjaRegionalWilddraw} from "./ArteForjaRegionalWilddraw";
import {Arte} from "./InventarioWilddraw";
import "./PainelForjaRegionalWilddraw.css";

type Aba="receitas"|"desmontar"|"materiais"|"oficina"|"historico";
type Pedido=Parameters<typeof executarForjaRegionalWilddraw>[1];
type Acao={tipo:"fabricar";receitaId:string}|{tipo:"desmontar";itemId:string};
function nomeBioma(b:string){return BIOMAS_WILDDRAW.find(v=>v.id===b)?.nome??b;}
function ArteMaterial({id}:{id:MaterialForjaRegionalWilddraw}){return temArteForjaRegionalWilddraw(id)?<ArteForjaRegionalWilddraw id={id}/>:<Package aria-hidden/>;}
function ArtePeca({id,tipo}:{id:string;tipo:Parameters<typeof Arte>[0]["tipo"]}){return temArteForjaRegionalWilddraw(id)?<ArteForjaRegionalWilddraw id={id}/>:<Arte id={id} tipo={tipo}/>;}

/** Apenas apresenta receitas e aciona transações do ledger. Nunca altera saldo, inventário ou materiais diretamente. */
export default function ForjaRegionalWilddraw({conta}:{conta?:number}){
 const [aba,setAba]=useState<Aba>("receitas"),[receitaId,setReceitaId]=useState<string|null>(null),[itemId,setItemId]=useState<string|null>(null),[confirmar,setConfirmar]=useState<string|null>(null),[materialOficina,setMaterialOficina]=useState<MaterialForjaRegionalWilddraw>("sucata-comum");
 const [mensagem,setMensagem]=useState<{texto:string;erro?:boolean}|null>(null),[ocupado,setOcupado]=useState(false),[,refresh]=useState(0);
 const emCurso=useRef(false),contaAtual=useRef(conta);contaAtual.current=conta;
 useEffect(()=>{const atualizar=()=>refresh(x=>x+1);const timer=window.setInterval(atualizar,30000);window.addEventListener("focus",atualizar);window.addEventListener("storage",atualizar);window.addEventListener(EVENTO_FORJA_REGIONAL_WILDDRAW,atualizar);window.addEventListener(EVENTO_INVENTARIO_WILDDRAW,atualizar);window.addEventListener(EVENTO_REFORCOS_WILDDRAW,atualizar);return()=>{window.clearInterval(timer);window.removeEventListener("focus",atualizar);window.removeEventListener("storage",atualizar);window.removeEventListener(EVENTO_FORJA_REGIONAL_WILDDRAW,atualizar);window.removeEventListener(EVENTO_INVENTARIO_WILDDRAW,atualizar);window.removeEventListener(EVENTO_REFORCOS_WILDDRAW,atualizar);};},[]);
 useEffect(()=>{setMensagem(null);setConfirmar(null);setItemId(null);},[conta]);
 const e=consultarForjaRegionalWilddraw(conta),lock=typeof globalThis.navigator?.locks?.request==="function";
 const bloqueio=!conta?"Entre na conta para forjar.":!e.ok?(e.motivo??"Registros indisponíveis."):!lock?"Transação protegida indisponível neste navegador.":undefined;
 const atual=e.receitas.find(v=>v.receita.id===receitaId)??e.receitas[0];
 const escolhido=e.desmontaveis.find(v=>v.item.id===itemId)??e.desmontaveis.find(v=>v.podeDesmontar)??e.desmontaveis[0];
 const r=atual?.receita,produto=r?.produto;
 const mudarAba=(a:Aba)=>{setAba(a);setMensagem(null);setConfirmar(null);};
 async function executar(a:Acao){
  if(!conta||bloqueio||emCurso.current)return;
  const dono=conta,chave=`wd:forja:pendente:${dono}:${a.tipo}:${a.tipo==="fabricar"?a.receitaId:a.itemId}`;
  let pedido:Pedido;
  try{const salvo=sessionStorage.getItem(chave);pedido=salvo?JSON.parse(salvo):{...a,operacaoId:novaOperacaoForjaRegionalWilddraw()};sessionStorage.setItem(chave,JSON.stringify(pedido));}
  catch{setMensagem({texto:"Não foi possível proteger o pedido. Nenhum material será consumido.",erro:true});return;}
  emCurso.current=true;setOcupado(true);setMensagem(null);setConfirmar(null);
  try{
   const resultado=await executarForjaRegionalWilddraw(dono,pedido);refresh(x=>x+1);
   if(resultado.ok||resultado.status!=="indeterminado")try{sessionStorage.removeItem(chave);}catch{/* próximo retry conserva o recibo */}
   if(contaAtual.current!==dono)return;
   if(!resultado.ok){setMensagem({texto:resultado.motivo,erro:true});return;}
   const texto=resultado.pendente?"Recibo confirmado. A peça aguarda espaço para ser recebida no inventário.":resultado.status==="duplicado"?"Recibo recuperado; operação registrada uma única vez.":a.tipo==="desmontar"?"Peça desmontada. Material guardado nas reservas da forja.":"Peça fabricada e recebida no inventário.";
   setMensagem({texto});
  }catch{if(contaAtual.current===dono)setMensagem({texto:"Não foi possível confirmar. Repita o mesmo pedido para recuperar o recibo sem duplicar.",erro:true});}
  finally{emCurso.current=false;setOcupado(false);}
 }
 return <section className="wd-forja-regional" aria-label="Forjas regionais">
  <header className="wd-fr-cab"><div><small>OFÍCIOS DOS REINOS</small><h3>Forjas dos biomas</h3><p>{e.receitas.filter(v=>v.liberada).length}/{e.receitas.length} forjas desbloqueadas · Receitas próprias e materiais reciclados.</p></div><Hammer aria-hidden/></header>
  <nav className="wd-fr-tabs" aria-label="Ofícios da forja">{([["receitas","Receitas",ScrollText],["desmontar","Desmontar",Wrench],["materiais","Materiais",Package],["oficina","Oficina",ShoppingBag],["historico","Histórico",History]] as const).map(([id,nome,Icon])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>mudarAba(id)}><Icon aria-hidden/>{nome}</button>)}</nav>
  {bloqueio&&<p className="wd-fr-erro">{bloqueio}</p>}{e.pendentes>0&&<p className="wd-fr-erro">{e.pendentes} peça(s) com recibo aguardam espaço no inventário.</p>}
  {aba==="receitas"&&atual&&r&&produto&&<div className="wd-fr-corpo">
    <article className="wd-fr-card"><label>Forja regional<select value={r.id} aria-label="Forja de qual bioma" onChange={ev=>{setReceitaId(ev.target.value);setMensagem(null);}}>{e.receitas.map(v=><option key={v.receita.id} value={v.receita.id}>{nomeBioma(v.receita.bioma)}{v.liberada?"":" · bloqueada"}</option>)}</select></label><div className="wd-fr-preview"><ArtePeca id={produto.id} tipo={produto.tipo}/><div><h4>{produto.nome}</h4><small>Peça regional · {produto.tipo}</small><p>{produto.descricao}</p></div></div><div className="wd-fr-poderes">{ATRIBUTOS_EQUIPAMENTO.filter(([k])=>produto.atributos[k]).map(([k,rotulo])=><span key={k}>+{produto.atributos[k]} {rotulo.toLowerCase()}</span>)}</div><div className={atual.liberada?"wd-fr-status":"wd-fr-bloqueio"}>{atual.liberada?<CheckCircle2 aria-hidden/>:<Lock aria-hidden/>}{atual.liberada?"Forja confiada ao viajante.":atual.motivo}</div></article>
    <article className="wd-fr-card"><h4>Ingredientes da forja</h4><p>Recicle equipamentos excedentes ou adquira materiais na oficina. Fabricar consome materiais e não cobra moedas.</p><div className="wd-fr-requisitos">{(Object.entries(r.materiais) as [MaterialForjaRegionalWilddraw,number][]).map(([m,q])=><div key={m} data-suficiente={(e.materiais[m]??0)>=q} className="wd-fr-requisito"><ArteMaterial id={m}/><span>{nomeMaterialForjaWilddraw(m)}</span><b>{e.materiais[m]??0}/{q}</b></div>)}</div><button type="button" className="wd-fr-acao" disabled={!!bloqueio||ocupado||!atual.podeFabricar} onClick={()=>void executar({tipo:"fabricar",receitaId:r.id})}><Hammer aria-hidden/>{ocupado?"Confirmando…":"Fabricar peça"}</button>{!atual.podeFabricar&&<small>{atual.motivo}</small>}<button type="button" className="wd-npc-secundario" onClick={()=>{setMaterialOficina((Object.keys(r.materiais) as MaterialForjaRegionalWilddraw[]).find(m=>e.materiais[m]<(r.materiais[m]??0))??"sucata-comum");mudarAba("oficina");}}><ShoppingBag aria-hidden/>Adquirir ingredientes na oficina</button></article>
  </div>}
  {aba==="desmontar"&&<div className="wd-fr-corpo"><article className="wd-fr-card"><h4>Reciclagem de equipamento</h4><p>Peças equipadas, favoritas, kit protegido e recompensas de chefes não podem ser destruídas.</p>{e.desmontaveis.length>0&&escolhido?<><label>Escolher unidade do inventário<select aria-label="Peça a desmontar" value={escolhido.item.id} onChange={ev=>{setItemId(ev.target.value);setConfirmar(null);setMensagem(null);}}>{e.desmontaveis.map((v,i)=><option key={v.item.id} value={v.item.id}>{v.ficha.nome} · {v.item.local==="bolsa"?"Mochila":"Depósito"} #{i+1}{v.podeDesmontar?"":" · protegida"}</option>)}</select></label><div className="wd-fr-preview"><ArtePeca id={escolhido.ficha.id} tipo={escolhido.ficha.tipo}/><div><h4>{escolhido.ficha.nome}</h4><p>{escolhido.item.local==="bolsa"?"Mochila":"Depósito"}{escolhido.item.favorito?" · Favorito":""}</p></div></div></>:<p>Nenhum equipamento excedente encontrado.</p>}</article>
    <article className="wd-fr-card"><h4>Material recuperável</h4>{escolhido?<>{escolhido.podeDesmontar&&escolhido.material&&<div className="wd-fr-requisito" data-suficiente="true"><ArteMaterial id={escolhido.material}/><span>{nomeMaterialForjaWilddraw(escolhido.material)}</span><b>+{escolhido.quantidade}</b></div>}<small>{escolhido.motivo}</small><button type="button" className="wd-fr-acao" disabled={!!bloqueio||ocupado||!escolhido.podeDesmontar||confirmar===escolhido.item.id} onClick={()=>setConfirmar(escolhido.item.id)}><Wrench aria-hidden/>Desmontar peça</button>{confirmar===escolhido.item.id&&escolhido.podeDesmontar&&escolhido.material&&<div className="wd-fr-confirmar" role="alertdialog" aria-label="Confirmar desmontagem"><strong>Destruir esta unidade?</strong><p>“{escolhido.ficha.nome}” será removida do inventário de forma permanente. Você recebe {escolhido.quantidade} × {nomeMaterialForjaWilddraw(escolhido.material)}. Não pode desfazer.</p><div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button type="button" disabled={ocupado||!!bloqueio} onClick={()=>void executar({tipo:"desmontar",itemId:escolhido.item.id})}>Confirmar desmontagem</button></div></div>}</>:<p>Obtenha um equipamento excedente em partidas ou no mercador.</p>}</article></div>}
  {aba==="materiais"&&<div className="wd-fr-materiais">{MATERIAIS_FORJA_REGIONAIS_WILDDRAW.map(m=><div key={m} className="wd-fr-material" data-vazio={!e.materiais[m]}><ArteMaterial id={m}/><div><strong>{nomeMaterialForjaWilddraw(m)}</strong><span>{e.materiais[m]??0}/{MAX_MATERIAL_FORJA_REGIONAL} guardados</span></div></div>)}</div>}
  {aba==="oficina"&&<OficinaRecursosWilddraw key={conta??"visitante"} conta={conta} consulta={e} aoAlterar={()=>refresh(v=>v+1)} materialInicial={materialOficina} aoReceitas={()=>mudarAba("receitas")}/>}
  {aba==="historico"&&<article className="wd-fr-card"><h4>Recibos da forja</h4><p>Recibos de fabricação, desmontagem e compras de recursos da oficina.</p><div className="wd-fr-historico">{e.historico.length?e.historico.slice(-40).reverse().map(v=>{if(v.tipo==="troca")return <div key={v.id}><Package aria-hidden/><span>{nomeMaterialForjaWilddraw(v.produtoId as MaterialForjaRegionalWilddraw)}<small>Troca de fichas · {v.edicao} · {v.dia}</small></span><b>−{v.custo} {v.custo===1?"ficha":"fichas"}</b></div>;if(v.tipo==="comprar-material")return <div key={v.id}><ShoppingBag aria-hidden/><span>{nomeMaterialForjaWilddraw(v.material)}<small>Compra da oficina · {v.dia}{v.cotacao?" · base "+v.cotacao.base+" → "+v.cotacao.final:" · recibo legado"}</small></span><b>−{formatarSaldoWilddraw(v.cotacao?.final??v.diamantes??ofertaMaterialRegionalWilddraw(v.material)?.preco??0)} {v.diamantes?"diamantes":"moedas"}</b></div>;const f=v.tipo==="desmontar"?fichaEquipamento(v.item.ficha):undefined,rec=v.tipo==="fabricar"?receitaForjaRegionalWilddraw(v.receitaId):undefined,mat=f?materialDeDesmontagemWilddraw(f):undefined;return <div key={v.id}>{v.tipo==="fabricar"?<Hammer aria-hidden/>:<Wrench aria-hidden/>}<span>{rec?.produto.nome??f?.nome??"Equipamento"}<small>{v.tipo==="fabricar"?"Fabricado com materiais":"Desmontagem confirmada"}</small></span><b>{v.tipo==="fabricar"?"Recibo confirmado":mat?"+"+mat.quantidade+" material":"Registrado"}</b></div>;}):<p>Nenhuma operação de forja registrada.</p>}</div></article>}
  {mensagem&&<p className={mensagem.erro?"wd-fr-erro":"wd-fr-status"} role="status">{mensagem.erro?<AlertTriangle size={15} aria-hidden/>:<CheckCircle2 size={15} aria-hidden/>}{mensagem.texto}</p>}
  <footer className="wd-fr-status"><ShieldCheck aria-hidden/> Consumíveis e peças de campanha. Nada alterado em rankings ou dinheiro real.</footer>
 </section>;
}