import PrecoCotadoWilddraw,{mesmaCotacaoWilddraw,nomeTierCotacaoWilddraw} from "./PrecoCotadoWilddraw";
import type {CotacaoWilddraw} from "./cotacoesWilddraw";
import {useEffect,useRef,useState} from "react";
import {PawPrint,Shield,ShieldCheck,Lock,Sparkles,Coins,Gem,History,CheckCircle2,AlertTriangle,ArrowUp} from "lucide-react";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw";
import {ATRIBUTOS_EQUIPAMENTO,EVENTO_INVENTARIO_WILDDRAW,executarAcaoInventarioProtegidaWilddraw,fichaEquipamento} from "./dadosInventarioWilddraw";
import {atributosPecaAprimoradaWilddraw,custoReforcoWilddraw,custoReforcoDiamantesWilddraw,executarReforcoWilddraw,novaOperacaoReforcoWilddraw,EVENTO_REFORCOS_WILDDRAW,NIVEL_MAXIMO_REFORCO_WILDDRAW} from "./reforcosWilddraw";
import {consultarFamiliaresPermanentesWilddraw,executarCompraFamiliarPermanenteWilddraw,novaOperacaoFamiliarPermanenteWilddraw,EVENTO_FAMILIARES_PERMANENTES_WILDDRAW} from "./familiaresPermanentesWilddraw.ts";
import {lerAprimoramentosDaContaWilddraw,EVENTO_APRIMORAMENTOS_WILDDRAW} from "./aprimoramentosWilddraw.ts";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import IconeFamiliarPermanenteWilddraw from "./IconeFamiliarPermanenteWilddraw";
import VisorFamiliarPermanenteWilddraw from "./VisorFamiliarPermanenteWilddraw";
import "./PainelFamiliaresWilddraw.css";
import "./ServicosNpcWilddraw.css";

type Secao="companheiros"|"equipamento"|"historico";
type PedidoCompra=Parameters<typeof executarCompraFamiliarPermanenteWilddraw>[1];
type PedidoReforco=Parameters<typeof executarReforcoWilddraw>[1];
type Confirmacao={tipo:"comprar";produtoId:string;nome:string;custo:number;cotacao:CotacaoWilddraw}|{tipo:"reforcar";itemId:string;nivel:number;nome:string;custo:number;moeda?:"diamantes"};
const nomeHabilidade={dardo:"Dardo de raiz",geada:"Pulso de gelo",marca:"Marca da penumbra",cura:"Cura do badalo",corrente:"Corrente da maré",escudo:"Escudo de âmbar"} as const;
const nomeBioma=(id:string)=>BIOMAS_WILDDRAW.find(b=>b.id===id)?.nome??id;

/** Somente o painel de mochila é substituído. As peças, os slots e os bônus vêm de registros reais. */
export default function PainelFamiliaresWilddraw({conta,secaoInicial="companheiros",aoSecao}:{conta?:number;secaoInicial?:"companheiros"|"equipamento";aoSecao?:(a:"companheiros"|"equipamento")=>void}){
 const [moeda,setMoeda]=useState<"moedas"|"diamantes">("moedas"),[secao,setSecao]=useState<Secao>(secaoInicial),[escolhido,setEscolhido]=useState<string|null>(null),[confirmar,setConfirmar]=useState<Confirmacao|null>(null),[mensagem,setMensagem]=useState<{texto:string;erro?:boolean}|null>(null),[ocupado,setOcupado]=useState(false),[,refresh]=useState(0);
 const ocupadoRef=useRef(false),contaRef=useRef(conta);contaRef.current=conta;
 useEffect(()=>{const atualizar=()=>refresh(v=>v+1);const eventos=["storage",EVENTO_INVENTARIO_WILDDRAW,EVENTO_FAMILIARES_PERMANENTES_WILDDRAW,EVENTO_REFORCOS_WILDDRAW,EVENTO_APRIMORAMENTOS_WILDDRAW];const timer=window.setInterval(atualizar,30000);window.addEventListener("focus",atualizar);for(const ev of eventos)window.addEventListener(ev,atualizar);return()=>{window.clearInterval(timer);window.removeEventListener("focus",atualizar);for(const ev of eventos)window.removeEventListener(ev,atualizar);};},[]);
 useEffect(()=>{setConfirmar(null);setMensagem(null);setEscolhido(null);},[conta]);
 useEffect(()=>{setSecao(secaoInicial);setConfirmar(null);},[secaoInicial]);
 const e=consultarFamiliaresPermanentesWilddraw(conta),lock=typeof globalThis.navigator?.locks?.request==="function";
 const bloqueio=!conta?"Entre na conta para administrar familiares.":!e.ok?e.motivo??"Histórico indisponível.":!lock?"Proteção de operação indisponível neste navegador.":undefined;
 const atual=e.familiares.find(v=>v.familiar.id===escolhido)??e.familiares.find(v=>v.equipado)??e.familiares[0],f=atual?.familiar;
 const gear=secao==="equipamento",item=gear?atual?.itemEquipamento:atual?.item,ficha=gear?f?.equipamento:f?.produto,nivel=gear?atual?.nivelEquipamento??0:atual?.nivel??0;
 const possui=gear?atual?.possuiEquipamento:atual?.possui,equipado=gear?atual?.equipamentoEquipado:atual?.equipado,base=gear?f?.custoEquipamento:f?.custo,cotacao=gear?atual?.cotacaoEquipamento:atual?.cotacao,preco=cotacao?.final??base;
 const outro=e.familiares.find(v=>v.equipado&&v.familiar.id!==f?.id);
 const podeComprar=gear?atual?.podeComprarEquipamento:atual?.podeComprar;
 const motivoCompra=bloqueio??(!cotacao?"Cotação indisponível.":!atual?.liberado?atual?.motivo??"Conclua um capítulo no bioma.":gear&&!atual.possui?"Resgate este companheiro primeiro.":!podeComprar?(gear?atual?.motivoEquipamento:atual?.motivo)??(e.saldo.moedas<(preco??0)?"Moedas insuficientes.":"Aquisição indisponível."):undefined);
 const custo=item&&ficha?(moeda==="diamantes"?custoReforcoDiamantesWilddraw(ficha,nivel):custoReforcoWilddraw(ficha,nivel)):undefined;
 const motivoReforco=bloqueio??(!item?"Resgate a peça primeiro.":item.local!=="bolsa"?"Retire a peça do depósito.":custo===undefined?"Nível máximo atingido.":e.saldo[moeda]<custo?(moeda==="diamantes"?"Diamantes insuficientes.":"Moedas insuficientes."):undefined);
 const motivoEquipar=bloqueio??(!item?"Resgate a peça primeiro.":item.local!=="bolsa"?"Retire a peça do depósito.":gear&&!atual?.equipado?"Equipe o companheiro compatível primeiro.":undefined);
 const leituraAprimoramentos=lerAprimoramentosDaContaWilddraw(conta),bonus=item&&leituraAprimoramentos.ok?leituraAprimoramentos.bonus.get(item.id):undefined;
 const atributos=ficha?atributosPecaAprimoradaWilddraw(ficha,nivel,bonus):{},proximo=ficha?atributosPecaAprimoradaWilddraw(ficha,Math.min(NIVEL_MAXIMO_REFORCO_WILDDRAW,nivel+1),bonus):{};
 const trocar=(v:Secao)=>{setSecao(v);if(v!=="historico")aoSecao?.(v);setConfirmar(null);setMensagem(null);};
 async function transacionar(a:Confirmacao){
  if(!conta||bloqueio||ocupadoRef.current||a.tipo==="comprar"&&!mesmaCotacaoWilddraw(a.cotacao,cotacao))return;
  const dono=conta,key=`wd:familiar:pendente:${dono}:${a.tipo}:${a.tipo==="comprar"?a.produtoId:a.itemId+":"+a.nivel+":"+(a.moeda??"moedas")}`;
  let anterior:string|null;try{anterior=sessionStorage.getItem(key);}catch{setMensagem({texto:"Não foi possível proteger o pedido.",erro:true});return;}
  ocupadoRef.current=true;setOcupado(true);setConfirmar(null);setMensagem(null);
  try{
   if(a.tipo==="comprar"){
    let p:PedidoCompra=anterior?JSON.parse(anterior):{operacaoId:novaOperacaoFamiliarPermanenteWilddraw(),produtoId:a.produtoId,cotacao:a.cotacao};if(!p.cotacao)p={...p,cotacao:a.cotacao};sessionStorage.setItem(key,JSON.stringify(p));
    const r=await executarCompraFamiliarPermanenteWilddraw(dono,p);refresh(n=>n+1);if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(key);}catch{/* retry idempotente */}
    if(contaRef.current===dono)setMensagem(r.ok?{texto:r.pendente?"Recibo confirmado; libere espaço no inventário para receber.":r.status==="duplicado"?"Recibo recuperado sem nova cobrança.":"Companheiro ou peça recebida no inventário."}:{texto:r.motivo,erro:true});
   }else{
    const p:PedidoReforco=anterior?JSON.parse(anterior):{operacaoId:novaOperacaoReforcoWilddraw(),itemId:a.itemId,nivelEsperado:a.nivel,...(a.moeda?{moeda:a.moeda}:{})};sessionStorage.setItem(key,JSON.stringify(p));
    const r=await executarReforcoWilddraw(dono,p);refresh(n=>n+1);if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(key);}catch{/* retry idempotente */}
    if(contaRef.current===dono)setMensagem(r.ok?{texto:r.status==="duplicado"?"Recibo de melhoria recuperado.":"Melhoria confirmada: +"+r.recibo.para+"."}:{texto:r.motivo,erro:true});
   }
  }catch{if(contaRef.current===dono)setMensagem({texto:"Não foi possível confirmar. Repita o mesmo pedido para recuperar o recibo.",erro:true});}
  finally{ocupadoRef.current=false;setOcupado(false);}
 }
 async function equipar(){
  if(!conta||!item||motivoEquipar||ocupadoRef.current)return;const dono=conta,slot=gear?"familiarEquip":"familiar";
  ocupadoRef.current=true;setOcupado(true);setMensagem(null);
  try{const r=await executarAcaoInventarioProtegidaWilddraw(dono,equipado?{tipo:"desequipar",slot}:{tipo:"equipar",slot,id:item.id});refresh(n=>n+1);if(contaRef.current===dono)setMensagem(r.ok?{texto:equipado?"Retirado do espaço equipado.":gear?"Equipamento compatível equipado.":"Companheiro equipado para a próxima partida de campanha."}:{texto:r.motivo,erro:true});}catch{if(contaRef.current===dono)setMensagem({texto:"Não foi possível confirmar a troca.",erro:true});}finally{ocupadoRef.current=false;setOcupado(false);}
 }
 return <section className="wd-fam-perm" aria-label="Familiares permanentes">
  <header><div><small>LAÇOS DO VIAJANTE</small><h4>Seus companheiros</h4><small>{e.familiares.filter(v=>v.possui).length}/{e.familiares.length} companheiros obtidos</small></div><PawPrint aria-hidden/></header>
  <div className="wd-fam-linha"><span><Coins size={13} aria-hidden/> Moedas disponíveis</span><b>{e.ok?formatarSaldoWilddraw(e.saldo.moedas):"—"}</b></div>
  <div className="wd-fam-linha"><span><Gem size={13} aria-hidden/> Diamantes disponíveis</span><b>{e.ok?formatarSaldoWilddraw(e.saldo.diamantes):"-"}</b></div>
  <nav className="wd-fam-nav" aria-label="Seções de familiares">{([["companheiros","Companheiros",PawPrint],["equipamento","Equipamento",Shield],["historico","Recibos",History]] as const).map(([id,nome,Icon])=><button type="button" key={id} aria-pressed={secao===id} onClick={()=>trocar(id)}><Icon aria-hidden/>{nome}</button>)}</nav>
  {bloqueio&&<p className="wd-fam-erro">{bloqueio}</p>}
  {secao!=="historico"&&<><div className="wd-fam-catalogo" aria-label="Catálogo de companheiros">{e.familiares.map(v=><button type="button" key={v.familiar.id} className="wd-fam-card" aria-pressed={f?.id===v.familiar.id} data-bloqueado={!v.liberado&&!v.possui} onClick={()=>{setEscolhido(v.familiar.id);setConfirmar(null);setMensagem(null);}}><IconeFamiliarPermanenteWilddraw id={v.familiar.id}/><strong>{v.familiar.nome}</strong><small>{v.equipado?"Equipado":v.possui?"Companheiro +"+v.nivel:v.liberado?"Disponível":"Bloqueado"}</small>{v.equipado?<CheckCircle2 className="wd-fam-marcador" aria-hidden/>:!v.liberado?<Lock className="wd-fam-marcador" aria-hidden/>:null}</button>)}</div>
   {atual&&f&&ficha&&<article className="wd-fam-ficha"><div className="wd-fam-preview"><div className="wd-fam-preview-palco"><VisorFamiliarPermanenteWilddraw id={f.id} nivel={atual.nivel+1} equipamento={gear||atual.equipamentoEquipado?f.equipamento.id:undefined} ativo/></div><div className="wd-fam-preview-info"><h4>{gear?f.equipamento.nome:f.nome}</h4><small>{nomeBioma(f.bioma)} · {gear?"Peça exclusiva compatível":"Companheiro permanente"}</small><p>{gear?f.equipamento.descricao:f.descricao}</p><strong>{possui?"Nível +"+nivel:gear?"Prévia do equipamento":"Prévia do familiar"}</strong></div></div>
    <div className="wd-fam-habilidade"><Sparkles aria-hidden/><div><strong>{nomeHabilidade[f.habilidade]}</strong><p>{f.descricaoHabilidade}</p></div></div>
    {!!Object.keys(atributos).length&&<div className="wd-fam-chips">{ATRIBUTOS_EQUIPAMENTO.filter(([id])=>atributos[id]).map(([id,nome])=><span key={id}>+{atributos[id]} {nome.toLowerCase()}</span>)}</div>}
    {!atual.liberado&&!possui&&<p className="wd-fam-bloqueio"><Lock aria-hidden/>{atual.motivo}</p>}
    {gear&&<div className="wd-fam-bloco"><div className="wd-fam-habilidade"><IconeFamiliarPermanenteWilddraw id={f.equipamento.id}/><div><strong>{f.equipamento.nome}</strong><small>Compatível exclusivamente com {f.nome}.</small><small>{atual.equipamentoEquipado?"Equipado":atual.possuiEquipamento?"Guardado no inventário":"Ainda não adquirido"}</small></div></div></div>}
    {possui&&!item&&<p className="wd-fam-erro">Aquisição confirmada; libere espaço no inventário para receber a peça.</p>}{!possui?<><PrecoCotadoWilddraw cotacao={cotacao} base={base}/><button type="button" className="wd-fam-acao" disabled={!!motivoCompra||ocupado||!!confirmar} onClick={()=>cotacao&&setConfirmar({tipo:"comprar",produtoId:ficha.id,nome:ficha.nome,custo:cotacao.final,cotacao})}><Coins aria-hidden/>{ocupado?"Confirmando…":"Resgatar · "+formatarSaldoWilddraw(preco??0)+" moedas"}</button>{motivoCompra&&<p className="wd-fam-bloqueio"><Lock aria-hidden/>{motivoCompra}</p>}</>:<><button type="button" className="wd-fam-acao" disabled={!!motivoEquipar||ocupado} onClick={()=>void equipar()}><ShieldCheck aria-hidden/>{equipado?"Desequipar":gear?"Equipar acessório":outro?"Trocar companheiro":"Equipar companheiro"}</button>{!gear&&outro?.equipamentoEquipado&&<small>A troca retira automaticamente o acessório de {outro.familiar.nome}; ele permanece guardado.</small>}{motivoEquipar&&<p className="wd-fam-bloqueio"><Lock aria-hidden/>{motivoEquipar}</p>}
     <div className="wd-fam-bloco"><h5>Aprimoramento · nível +{nivel}/{NIVEL_MAXIMO_REFORCO_WILDDRAW}</h5>{custo!==undefined&&<div className="wd-fam-chips" aria-label="Comparação de atributos">{ATRIBUTOS_EQUIPAMENTO.filter(([id])=>(atributos[id]??0)!==(proximo[id]??0)).map(([id,nome])=><span key={id}>{nome} {atributos[id]??0} → {proximo[id]??0}</span>)}</div>}<div className="wd-npc-moeda" aria-label="Moeda da melhoria do familiar"><button type="button" aria-pressed={moeda==="moedas"} disabled={ocupado} onClick={()=>{setMoeda("moedas");setConfirmar(null);}}><Coins aria-hidden/>Moedas</button><button type="button" aria-pressed={moeda==="diamantes"} disabled={ocupado} onClick={()=>{setMoeda("diamantes");setConfirmar(null);}}><Gem aria-hidden/>Diamantes</button></div><button type="button" className="wd-fam-acao secundaria" disabled={!!motivoReforco||ocupado||!!confirmar||!item||custo===undefined} onClick={()=>item&&custo!==undefined&&setConfirmar({tipo:"reforcar",itemId:item.id,nivel,nome:ficha.nome,custo,...(moeda==="diamantes"?{moeda:"diamantes" as const}:{})})}><ArrowUp aria-hidden/>{custo===undefined?"Melhoria máxima":"Melhorar · "+formatarSaldoWilddraw(custo)+" "+moeda}</button>{motivoReforco&&<small>{motivoReforco}</small>}</div></>}
   </article>}</>}
  {secao==="historico"&&<div className="wd-fam-bloco"><h5>Recibos de aquisição</h5><div className="wd-fam-historico">{e.historico.length?e.historico.slice(-30).reverse().map(v=><div key={v.id}><History aria-hidden/><span>{fichaEquipamento(v.produtoId)?.nome??v.produtoId}<br/><small>Capítulo {v.prova.capitulo} · {nomeBioma(v.prova.bioma)}{v.cotacao?" · "+nomeTierCotacaoWilddraw(v.cotacao.tier)+" · base "+v.cotacao.base+" → "+v.cotacao.final:" · recibo legado"}</small></span><b>−{formatarSaldoWilddraw(v.moedas)} moedas</b></div>):<p>Nenhum companheiro ou equipamento adquirido.</p>}</div></div>}
  {confirmar&&<div className="wd-fam-confirmar" role="alertdialog" aria-label="Confirmar operação de familiar"><strong>{confirmar.tipo==="comprar"?"Resgatar":"Melhorar"} {confirmar.nome}?</strong><p>Custo: {formatarSaldoWilddraw(confirmar.custo)} {confirmar.tipo==="reforcar"&&confirmar.moeda?"diamantes":"moedas"} das partidas. {confirmar.tipo==="reforcar"?"A melhoria é permanente nesta peça.":"Recebimento no inventário da conta."}</p>{confirmar.tipo==="comprar"&&<><PrecoCotadoWilddraw cotacao={confirmar.cotacao}/>{!mesmaCotacaoWilddraw(confirmar.cotacao,cotacao)&&<p className="wd-preco-aviso">A cotação mudou. Cancele e confirme novamente.</p>}</>}<div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button type="button" disabled={ocupado||!!bloqueio||confirmar.tipo==="comprar"&&!mesmaCotacaoWilddraw(confirmar.cotacao,cotacao)} onClick={()=>void transacionar(confirmar)}>Confirmar</button></div></div>}
  {mensagem&&<p className="wd-fam-status" data-erro={!!mensagem.erro} role="status">{mensagem.erro?<AlertTriangle aria-hidden/>:<CheckCircle2 aria-hidden/>}{mensagem.texto}</p>}
  <footer className="wd-fam-rodape"><ShieldCheck aria-hidden/> Força dedicada ao companheiro permanente; não aumenta familiares temporários. Só na campanha não ranqueada.</footer>
 </section>;
}