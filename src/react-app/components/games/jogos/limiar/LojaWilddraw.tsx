import {armaDaPecaWilddraw,perfilArmaWilddraw} from "./catalogoArmasFantasiaWilddraw";
import PainelFichasEventoWilddraw from "./PainelFichasEventoWilddraw";
import PrecoCotadoWilddraw,{mesmaCotacaoWilddraw,nomeTierCotacaoWilddraw} from "./PrecoCotadoWilddraw";
import type {CotacaoWilddraw} from "./cotacoesWilddraw";
import {produtoCristalinoWilddraw,type ProdutoCristalinoWilddraw} from "./catalogoCristalinoWilddraw";
import BazarCristalinoWilddraw from "./PainelBazarCristalinoWilddraw";
import {EVENTO_BAZAR_CRISTALINO_WILDDRAW} from "./bazarCristalinoWilddraw.ts";
import type {AvatarConfig} from "../../../../utils/avatar";
import ForjaRegionalWilddraw from "./PainelForjaRegionalWilddraw";
import {festaWilddraw,desafioMensalWilddraw} from "./eventosWilddraw";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw";
import {useEffect,useRef,useState} from "react";
import {Coins,Gem,Hammer,Heart,History,Lock,Package,Search,Shield,ShoppingBag,MapPin,Trophy,Swords} from "lucide-react";
import {Arte} from "./InventarioWilddraw";
import ArteDiamantesWilddraw from "./ArteDiamantesWilddraw";
import {fichaEquipamento,ATRIBUTOS_EQUIPAMENTO,EVENTO_INVENTARIO_WILDDRAW} from "./dadosInventarioWilddraw";
import {ofertaLojaWilddraw,MATERIAIS_ARCO_WILDDRAW,type OfertaLojaWilddraw,type MaterialLojaWilddraw} from "./catalogoLojaWilddraw";
import {consultarLojaWilddraw,executarLojaWilddraw,novaOperacaoLojaWilddraw,type PedidoLojaWilddraw} from "./transacoesLojaWilddraw";
import {lerLedgerLojaWilddraw,EVENTO_LOJA_WILDDRAW} from "./ledgerLojaWilddraw";
import {EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import "./LojaWilddraw.css";

const nome=(o:OfertaLojaWilddraw|ProdutoCristalinoWilddraw)=>o.tipo==="equipamento"?fichaEquipamento(o.id)?.nome??o.id:o.nome;
const descricao=(o:OfertaLojaWilddraw|ProdutoCristalinoWilddraw)=>o.tipo==="equipamento"?fichaEquipamento(o.id)?.descricao??"":o.descricao;
const normalizar=(s:string)=>s.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu,"");
const chaveFavoritos=(conta:number)=>"nord:wilddraw:loja:favoritos:v1:"+conta;
function favoritosSalvos(conta?:number){try{const raw:unknown=JSON.parse(conta?localStorage.getItem(chaveFavoritos(conta))??"[]":"[]");return Array.isArray(raw)?raw.filter((id):id is string=>typeof id==="string"&&!!ofertaLojaWilddraw(id)):[];}catch{return [];}}
function ArteLoja({o}:{o:OfertaLojaWilddraw|ProdutoCristalinoWilddraw}){
  if("moeda" in o&&o.moeda==="diamantes")return <ArteDiamantesWilddraw id={o.id}/>;
  if(o.tipo==="equipamento"){const ficha=fichaEquipamento(o.id);return ficha?<Arte tipo={ficha.tipo} id={ficha.id}/>:null;}
  return <svg viewBox="0 0 72 72" className="wd-inv-arte" aria-hidden="true" fill="none" strokeLinejoin="round">
    {o.id==="madeira-freixo"?<><path d="M9 52 47 10l13 4 3 13-39 40-13-4Z" fill="#a16a35" stroke="#e6ba76" strokeWidth="1.8"/><path d="m13 52 11 6 38-39m-38 39v9M16 49 51 14m-27 40 31-34" stroke="#5e3d23" strokeWidth="2"/><ellipse cx="17" cy="59" rx="6" ry="3" transform="rotate(36 17 59)" stroke="#e5b877" strokeWidth="2"/></>:<><path d="M18 13h37l-5 7v29l5 8H18l5-8V20Z" fill="#a9713a" stroke="#e6b577" strokeWidth="2"/><path d="M24 20h25v29H24Z" fill="#eadaad"/>{Array.from({length:8},(_,i)=><path key={i} d={"M24 "+(21+i*3.6)+"q15 3 25 -1"} stroke="#9c8756" strokeWidth="1"/>) }<path d="M45 48q28 0 12 16H43" stroke="#eadaad" strokeWidth="3"/></>}
  </svg>;
}
export default function LojaWilddraw({conta,avatar}:{conta?:number;avatar?:AvatarConfig}){
  const [aba,setAba]=useState<"mercador"|"arsenal"|"regiao"|"forja"|"recibos"|"eventos"|"bazar">("mercador"),[regiao,setRegiao]=useState("jardim"),[filtro,setFiltro]=useState("todos"),[busca,setBusca]=useState(""),[favoritos,setFavoritos]=useState(()=>favoritosSalvos(conta)),[soFavoritos,setSoFavoritos]=useState(false),[selecao,setSelecao]=useState<string|null>(null),[mensagem,setMensagem]=useState(""),[ocupado,setOcupado]=useState(false),[confirmar,setConfirmar]=useState<CotacaoWilddraw|null>(null),[,atualizar]=useState(0);
  const emCurso=useRef(false),contaAtual=useRef(conta);contaAtual.current=conta;
  useEffect(()=>{const refresh=()=>atualizar(v=>v+1);const timer=window.setInterval(refresh,30000);window.addEventListener("focus",refresh);window.addEventListener("storage",refresh);window.addEventListener(EVENTO_LOJA_WILDDRAW,refresh);window.addEventListener(EVENTO_BAZAR_CRISTALINO_WILDDRAW,refresh);window.addEventListener(EVENTO_REFORCOS_WILDDRAW,refresh);window.addEventListener(EVENTO_INVENTARIO_WILDDRAW,refresh);return()=>{window.clearInterval(timer);window.removeEventListener("focus",refresh);window.removeEventListener("storage",refresh);window.removeEventListener(EVENTO_LOJA_WILDDRAW,refresh);window.removeEventListener(EVENTO_BAZAR_CRISTALINO_WILDDRAW,refresh);window.removeEventListener(EVENTO_REFORCOS_WILDDRAW,refresh);window.removeEventListener(EVENTO_INVENTARIO_WILDDRAW,refresh);};},[]);
  const e=consultarLojaWilddraw(conta),saldo=e.carteira.ok?e.carteira.saldo.moedas:0,lock=typeof globalThis.navigator?.locks?.request==="function";
  const mercador=e.mercadores.find(m=>m.bioma===regiao)??e.mercadores[0];
  const lista=aba==="regiao"?[...e.todos.filter(v=>"bioma" in v.oferta&&v.oferta.bioma===mercador.bioma),...e.todos.filter(v=>v.oferta.tipo==="material") ]:aba==="arsenal"?e.todos.filter(v=>"arsenal" in v.oferta):e.ofertas.filter(v=>!("arsenal" in v.oferta));
  const visiveis=lista.filter(({oferta:o})=>(filtro==="todos"||o.tipo===filtro)&&(normalizar(nome(o)).includes(normalizar(busca.trim())))&&(!soFavoritos||favoritos.includes(o.id)));
  const escolha=visiveis.find(v=>v.oferta.id===selecao)??visiveis[0],o=escolha?.oferta;
  const ficha=o&&o.tipo==="equipamento"?fichaEquipamento(o.id):undefined;
  const motivo=!conta?"Entre na sua conta.":!e.ok?"Histórico inválido ou armazenamento indisponível.":!lock?"Compra protegida indisponível neste navegador.":!escolha?"Selecione um item.":!escolha.ativa?"Fora da rotação de hoje.":!escolha.liberada?(escolha.motivo??"Descubra este bioma em uma partida."):!escolha.restante?"Estoque esgotado.":!escolha.cotacao?"Cotação indisponível.":o&&saldo<escolha.cotacao.final?"Moedas insuficientes.":undefined;
  const alternarFavorito=(id:string)=>{const novos=favoritos.includes(id)?favoritos.filter(f=>f!==id):[...favoritos,id];setFavoritos(novos);try{if(conta)localStorage.setItem(chaveFavoritos(conta),JSON.stringify(novos));}catch{/* preferência não econômica */}};
  async function transacionar(tipo:"compra"|"forja",produto:string,evento?:string,cotacao?:CotacaoWilddraw){
    if(emCurso.current||!conta||!e.ok||!lock||tipo==="compra"&&!cotacao)return;
    const dono=conta,dia=cotacao?.dia??e.dia,key="wd:loja:pendente:"+dono+":"+tipo+":"+produto+":"+dia+":"+(evento??"central");
    let pedido:PedidoLojaWilddraw;
    // Salva o pedido antes da tentativa; atualização da página não perde o identificador de retry.
    try{
      const salvo=sessionStorage.getItem(key);
      pedido=salvo?JSON.parse(salvo):{operacaoId:novaOperacaoLojaWilddraw(),tipo,produto,dia,...(evento?{evento}:{}),...(cotacao?{cotacao}:{})};if(cotacao&&!pedido.cotacao)pedido={...pedido,cotacao};
      sessionStorage.setItem(key,JSON.stringify(pedido));
    }catch{setMensagem("Não foi possível proteger o pedido neste navegador. Nenhuma cobrança feita.");return;}
    emCurso.current=true;setOcupado(true);setMensagem("");setConfirmar(null);
    try{
      const r=await executarLojaWilddraw(dono,pedido);atualizar(v=>v+1);
      if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(key);}catch{/* retry será idempotente */}
      if(contaAtual.current===dono)setMensagem(r.ok?(r.pendente?"Recibo confirmado; item aguardando espaço no inventário.":tipo==="forja"?"Arco fabricado e disponível no inventário.":ofertaLojaWilddraw(produto)?.tipo==="material"?"Compra confirmada. Material disponível na Forja.":"Compra confirmada no inventário."):(r.motivo));
    }catch{if(contaAtual.current===dono)setMensagem("Pedido protegido. Repita para recuperar o mesmo recibo.");}finally{emCurso.current=false;setOcupado(false);}
  }
  let historico:readonly {id:string;tipo:string;produto:string;dia:string;moedas:number;diamantes?:number;evento?:string;cotacao?:CotacaoWilddraw}[]=[];
  if(conta)try{const l=lerLedgerLojaWilddraw(conta,localStorage);if(l.ok)historico=l.ledger.operacoes.slice(-30).reverse();}catch{/* sem acesso */}
  const confirmarCompra=(q?:CotacaoWilddraw)=>{if(!q)return;setConfirmar(q);setMensagem("");};
  const modalCotacao=(atual:CotacaoWilddraw|undefined,bloqueado:boolean)=>atual&&confirmar?.produto===atual.produto&&confirmar.evento===atual.evento?<div className="wd-preco-modal" role="alertdialog" aria-label="Confirmar preço"><strong>Confirmar {formatarSaldoWilddraw(confirmar.final)} {confirmar.moeda}?</strong><PrecoCotadoWilddraw cotacao={confirmar}/>{!mesmaCotacaoWilddraw(confirmar,atual)&&<p className="wd-preco-aviso">A cotação mudou. Cancele e confirme o preço atualizado.</p>}<div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button type="button" className="wd-loja-comprar" disabled={ocupado||bloqueado||!mesmaCotacaoWilddraw(confirmar,atual)} onClick={()=>void transacionar("compra",confirmar.produto,confirmar.evento,confirmar)}>Confirmar compra</button></div></div>:null;
  const podeForjar=conta&&e.ok&&lock&&Object.entries(MATERIAIS_ARCO_WILDDRAW).every(([m,q])=>e.materiais[m as MaterialLojaWilddraw]>=q);
  return <section className="wd-loja" aria-label="Mercado do Wilddraw">
    <header className="wd-loja-cab"><div><small>Mercado do Véu</small><h2>Mercador & Forja</h2><p>Moedas obtidas em partidas. Equipamentos locais de campanha, sem vantagem no ranking.</p></div><div className="wd-loja-bolsa"><span><Coins aria-hidden/><strong>{formatarSaldoWilddraw(saldo)}</strong><small>Moedas</small></span><span><Gem aria-hidden/><strong>{e.carteira.ok?formatarSaldoWilddraw(e.carteira.saldo.diamantes):"–"}</strong><small>Diamantes</small></span></div></header>
    <nav className="wd-loja-abas" aria-label="Seções da loja">{([["mercador","Central",ShoppingBag],["arsenal","Arsenal",Swords],["regiao","Biomas",MapPin],["bazar","Bazar",Gem],["forja","Forja",Hammer],["eventos","Eventos",Trophy],["recibos","Recibos",History]] as const).map(([id,label,Icon])=><button key={id} type="button" aria-pressed={aba===id} onClick={()=>{setAba(id);setSelecao(null);setFiltro("todos");setBusca("");setMensagem("");setConfirmar(null);}}><Icon aria-hidden/>{label}</button>)}</nav>
    {confirmar&&((aba==="eventos"&&!e.eventos.some(v=>v.produto===confirmar.produto&&v.edicao===confirmar.evento))||((aba==="mercador"||aba==="regiao"||aba==="arsenal")&&escolha?.oferta.id!==confirmar.produto))&&<div className="wd-preco-modal"><p>A oferta mudou. Nenhuma cobrança realizada.</p><button type="button" onClick={()=>setConfirmar(null)}>Voltar ao balcão</button></div>}
    {!e.ok&&<p className="wd-loja-alerta">Histórico ou inventário indisponível. Nenhuma transação autorizada.</p>}
    {!!e.pendentes&&<p className="wd-loja-alerta">{e.pendentes} item(ns) com recibo confirmado aguardam espaço no inventário.</p>}
    {aba==="regiao"&&<section className="wd-loja-regiao"><label>Mercador regional <select value={regiao} onChange={v=>{setRegiao(v.target.value);setSelecao(null);setConfirmar(null);}}>{e.mercadores.map(m=><option value={m.bioma} key={m.bioma}>{m.nome}</option>)}</select></label><div><strong>{mercador.nome}</strong><span>{mercador.descoberto?"Bioma descoberto":"Ainda não descoberto"} · Capítulos concluídos aqui: {mercador.capitulos} · Reputação de campo: {mercador.marcas} espécies registradas</span><small>{mercador.motivo}</small></div></section>}
    {(aba==="mercador"||aba==="regiao"||aba==="arsenal")&&<div className="wd-loja-corpo">
      <div className="wd-loja-lista"><div className="wd-loja-filtros"><label><Search aria-hidden/><input aria-label="Buscar no mercador" placeholder="Buscar item" value={busca} onChange={v=>{setBusca(v.target.value);setConfirmar(null);}}/></label><select value={filtro} onChange={v=>{setFiltro(v.target.value);setConfirmar(null);}} aria-label="Tipo de produto"><option value="todos">Todos</option><option value="equipamento">Equipamento</option><option value="material">Materiais</option></select><button type="button" aria-pressed={soFavoritos} onClick={()=>{setSoFavoritos(!soFavoritos);setConfirmar(null);}} title="Só favoritos"><Heart fill={soFavoritos?"currentColor":"none"} aria-hidden/></button></div>
      <div className="wd-loja-grade">{visiveis.map(v=>{const x=v.oferta,raridade=x.tipo==="equipamento"?fichaEquipamento(x.id)?.raridade??"comum":"comum";return <article key={x.id} className={"wd-loja-card wd-loja-"+raridade+(o?.id===x.id?" selecionado":"")}>
        <button type="button" className="wd-loja-fav" aria-label={(favoritos.includes(x.id)?"Remover dos":"Adicionar aos")+" favoritos: "+nome(x)} onClick={()=>alternarFavorito(x.id)}><Heart fill={favoritos.includes(x.id)?"currentColor":"none"}/></button>
        <button type="button" className="wd-loja-item" aria-pressed={o?.id===x.id} onClick={()=>{setSelecao(x.id);setConfirmar(null);}}><ArteLoja o={x}/><strong>{nome(x)}</strong><small>{!v.ativa?"Fora da rotação":v.liberada?v.restante+" em estoque":<><Lock size={12}/> Confiança pendente</>}</small><PrecoCotadoWilddraw cotacao={v.cotacao} base={x.preco} compacto/></button>
      </article>;})}{!visiveis.length&&<p>Nenhum item corresponde ao filtro.</p>}</div></div>
      <aside className="wd-loja-detalhe">{o&&escolha?<><ArteLoja o={o}/><h3>{nome(o)}</h3><p>{descricao(o)}</p>{ficha&&<><span className="wd-loja-tipo">{ficha.raridade??"Comum"} · {ficha.tipo==="arco"?perfilArmaWilddraw(armaDaPecaWilddraw(ficha.id)).classe:ficha.tipo}</span><dl>{ATRIBUTOS_EQUIPAMENTO.filter(([k])=>ficha.atributos[k]).map(([k,l])=><div key={k}><dt>{l}</dt><dd>+{ficha.atributos[k]}{k!=="vida"?"%":""}</dd></div>)}</dl></>}
        {ficha&&armaDaPecaWilddraw(ficha.id)!=="arco"&&<dl className="wd-loja-perfil-arma"><div><dt>Alcance</dt><dd>{(perfilArmaWilddraw(armaDaPecaWilddraw(ficha.id)).alcance*9.5).toFixed(1)} m</dd></div><div><dt>Potência da arma</dt><dd>{Math.round(perfilArmaWilddraw(armaDaPecaWilddraw(ficha.id)).dano*100)}%</dd></div><div><dt>Intervalo</dt><dd>{Math.round(perfilArmaWilddraw(armaDaPecaWilddraw(ficha.id)).intervalo*100)}%</dd></div></dl>}
        {"bioma" in o&&<p>Oferta rotativa do bioma {BIOMAS_WILDDRAW.find(b=>b.id===o.bioma)?.nome??o.bioma}; libere-o concluindo um capítulo no bioma ou registrando três espécies. As peças de chefes continuam exclusivas de saque.</p>}<p>Estoque diário: {escolha.restante}/{o.estoque}</p><PrecoCotadoWilddraw cotacao={escolha.cotacao} base={o.preco}/><button type="button" className="wd-loja-comprar" disabled={!!motivo||ocupado||!!confirmar} onClick={()=>confirmarCompra(escolha.cotacao)}><Coins aria-hidden/>{ocupado?"Confirmando…":"Comprar · "+formatarSaldoWilddraw(escolha.cotacao?.final??o.preco)}</button>{modalCotacao(escolha.cotacao,!!motivo)}{motivo&&<small>{motivo}</small>}</>:<p>Escolha uma peça no balcão.</p>}</aside>
    </div>}
    {aba==="bazar"&&<BazarCristalinoWilddraw key={conta??"visitante"} conta={conta} avatar={avatar} aoForja={()=>setAba("forja")}/>}
    {aba==="forja"&&<><article className="wd-loja-forja"><div className="wd-loja-receita"><Arte tipo="arco" id="arco-freixo"/><div><h3>Arco de freixo</h3><p>Forja inicial: transforma madeira e linho em um equipamento real. Sem cobrança extra; materiais são consumidos uma vez.</p></div></div><div className="wd-loja-receita-insumos">{Object.entries(MATERIAIS_ARCO_WILDDRAW).map(([m,q])=>{const of=ofertaLojaWilddraw(m)!;return <div key={m}><ArteLoja o={of}/><strong>{nome(of)}</strong><span>{e.materiais[m as MaterialLojaWilddraw]}/{q}</span></div>;})}</div><button className="wd-loja-comprar" type="button" disabled={!podeForjar||ocupado} onClick={()=>void transacionar("forja","arco-freixo")}><Hammer aria-hidden/>{ocupado?"Confirmando…":"Fabricar arco"}</button><p>Materiais podem ser comprados no mercador.</p></article><ForjaRegionalWilddraw key={conta??"visitante"} conta={conta}/></>}
    {aba==="eventos"&&<><PainelFichasEventoWilddraw key={conta??"visitante"} conta={conta}/><article className="wd-loja-forja"><h3>Mercador festivo</h3><p>Ofertas de recurso comum nas edições reais em atividade. Relíquias de ranking continuam prêmios de jogo, nunca mercadoria.</p>
      {e.eventos.map(v=><div key={v.edicao} className="wd-loja-oferta-evento"><ArteLoja o={v.oferta}/><div><strong>{v.nome}</strong><small>{nome(v.oferta)} · {v.restante}/{v.estoque} por dia</small><small>Material da forja, sem vantagem no ranking.</small><PrecoCotadoWilddraw cotacao={v.cotacao} base={v.oferta.preco}/></div><button type="button" className="wd-loja-comprar" disabled={ocupado||!conta||!e.ok||!lock||!v.restante||(!v.cotacao||saldo<v.cotacao.final)||!!confirmar} onClick={()=>confirmarCompra(v.cotacao)}><Coins aria-hidden/>{ocupado?"Confirmando…":"Comprar · "+formatarSaldoWilddraw(v.cotacao?.final??v.oferta.preco)}</button>{modalCotacao(v.cotacao,!conta||!lock||!e.ok||!v.restante||(!v.cotacao||saldo<v.cotacao.final))}</div>)}
      {!festaWilddraw(new Date()).ativa&&<p>{festaWilddraw(new Date()).proxima.nome}: venda sazonal indisponível até o período oficial.</p>}
      <p>Desafio mensal atual: {desafioMensalWilddraw(new Date()).nome}.</p>
    </article></>}
    {aba==="recibos"&&<div className="wd-loja-recibos"><h3>Últimas transações confirmadas</h3>{historico.length?historico.map(r=><div key={r.id}><Package aria-hidden/><span>{r.tipo==="forja"?"Forja":r.evento?"Compra de evento":"Compra"} · {produtoCristalinoWilddraw(r.produto)?.nome??(ofertaLojaWilddraw(r.produto)?nome(ofertaLojaWilddraw(r.produto)!):r.produto)}</span><small>{r.dia}{r.cotacao?" · "+nomeTierCotacaoWilddraw(r.cotacao.tier)+" · base "+r.cotacao.base+" → "+r.cotacao.final:" · Recibo legado"}</small><strong>{r.diamantes?("−"+formatarSaldoWilddraw(r.diamantes)+" diamantes"):r.moedas?("−"+formatarSaldoWilddraw(r.moedas)+" moedas"):"Materiais"}</strong></div>):<p>Nenhuma transação registrada.</p>}</div>}
    <footer className="wd-loja-rodape"><Shield aria-hidden/> Compras locais protegidas por recibo. Sem dinheiro real. Renovação diária à meia-noite de Brasília.</footer>
    <p className="wd-loja-status" role="status" aria-live="polite">{mensagem}</p>
  </section>;
}
