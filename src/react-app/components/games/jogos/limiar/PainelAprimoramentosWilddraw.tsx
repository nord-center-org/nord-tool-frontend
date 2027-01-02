import {useEffect,useRef,useState} from "react";
import {Sparkles,Gem,History,ChevronDown,Coins,Lock,CheckCircle2,AlertTriangle,ShieldCheck} from "lucide-react";
import {ATRIBUTOS_EQUIPAMENTO,EVENTO_INVENTARIO_WILDDRAW,type AtributosEquipamento} from "./dadosInventarioWilddraw";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import {EVENTO_REFORCOS_WILDDRAW,atributosPecaAprimoradaWilddraw} from "./reforcosWilddraw";
import {EVENTO_LOJA_WILDDRAW} from "./ledgerLojaWilddraw";
import {consultarAprimoramentosWilddraw,executarAprimoramentoWilddraw,novaOperacaoAprimoramentoWilddraw,EVENTO_APRIMORAMENTOS_WILDDRAW} from "./aprimoramentosWilddraw.ts";
import {GEMAS_WILDDRAW,gemaWilddraw,encantoWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import IconeAprimoramentoWilddraw from "./IconeAprimoramentoWilddraw";
import "./PainelAprimoramentosWilddraw.css";
import "./ServicosNpcWilddraw.css";

type Pedido=Parameters<typeof executarAprimoramentoWilddraw>[1];
type EncantoId=Extract<Pedido,{tipo:"encantar"}>["encantoId"];
type GemaId=Extract<Pedido,{tipo:"encaixar"}>["gemaId"];
type Acao={tipo:"encantar";encantoId:EncantoId;moeda?:"diamantes"}|{tipo:"encaixar";indice:number;gemaId:GemaId};
type Aba="encanto"|"gema"|"historico";
const nomeGema:Record<GemaId,string>={rubi:"Rubi",safira:"Safira",esmeralda:"Esmeralda",ambar:"Âmbar",ametista:"Ametista",onix:"Ônix"};
const nomeEncanto:Record<EncantoId,string>={predador:"Predador",bastiao:"Bastião",vitalidade:"Vitalidade",passo:"Passo veloz"};

/** Componente exclusivo da peça real selecionada. As ações usam somente a API protegida do ledger. */
export default function PainelAprimoramentosWilddraw({conta,itemId,equipado}:{conta?:number;itemId:string;equipado:boolean}){
 const [moeda,setMoeda]=useState<"moedas"|"diamantes">("moedas"),[aba,setAba]=useState<Aba>("encanto"),[encantoId,setEncantoId]=useState<EncantoId>("predador"),[gemaId,setGemaId]=useState<GemaId>("rubi"),[indice,setIndice]=useState<number|null>(null);
 const [confirmar,setConfirmar]=useState<Acao|null>(null),[ocupado,setOcupado]=useState(false),[mensagem,setMensagem]=useState<{texto:string;erro?:boolean}|null>(null),[,refresh]=useState(0);
 const emCurso=useRef(false),contexto=useRef({conta,itemId});contexto.current={conta,itemId};
 useEffect(()=>{const atualizar=()=>refresh(n=>n+1);const eventos=["storage",EVENTO_APRIMORAMENTOS_WILDDRAW,EVENTO_INVENTARIO_WILDDRAW,EVENTO_REFORCOS_WILDDRAW,EVENTO_LOJA_WILDDRAW];for(const evento of eventos)window.addEventListener(evento,atualizar);return()=>{for(const evento of eventos)window.removeEventListener(evento,atualizar);};},[]);
 useEffect(()=>{setConfirmar(null);setMensagem(null);setIndice(null);},[conta,itemId]);
 const e=consultarAprimoramentosWilddraw(conta,itemId),lock=typeof globalThis.navigator?.locks?.request==="function";
 const bloqueio=!conta?"Entre na conta.":!e.ok?e.motivo??"Registros indisponíveis.":!lock?"Proteção de operação indisponível neste navegador.":!e.item?"Peça não encontrada.":undefined;
 const encanto=e.encantos.find(v=>v.encanto.id===encantoId)??e.encantos[0];
 const encaixe=e.encaixes.find(v=>v.indice===indice)??e.encaixes.find(v=>v.desbloqueado&&!v.gema)??e.encaixes.find(v=>v.desbloqueado)??e.encaixes[0];
  const gema=gemaWilddraw(gemaId)!;
 const motivoGema=bloqueio??(e.item?.local==="deposito"?"Retire a peça do depósito antes de aprimorar.":!encaixe?.desbloqueado?"Encaixe bloqueado; aumente o reforço desta peça.":encaixe.gema===gemaId?"Esta gema já ocupa o encaixe.":!(e.gemas[gemaId]>0)?"Você ainda não possui esta gema. Obtenha em partidas.":!encaixe.podeEncaixar?encaixe.motivo:undefined);
 const podeEncantar=moeda==="diamantes"?encanto?.podeEncantarDiamantes:encanto?.podeEncantar,custoEncanto=moeda==="diamantes"?encanto?.custoDiamantes??0:encanto?.custo??0;
 const motivoEncanto=bloqueio??(!podeEncantar?(moeda==="diamantes"?encanto?.motivoDiamantes:encanto?.motivo)??"Encanto indisponível.":undefined);
 const historico=e.historico.filter(v=>v.tipo==="saque"?v.quantidade>0:v.item.id===itemId);
 const comparar=(retirar:AtributosEquipamento|undefined,adicionar:AtributosEquipamento|undefined)=>{
  if(!e.ficha)return [];
  const bonus={...e.atributos};for(const [id] of ATRIBUTOS_EQUIPAMENTO)bonus[id]=Math.max(0,(bonus[id]??0)-(retirar?.[id]??0)+(adicionar?.[id]??0));
  const antes=atributosPecaAprimoradaWilddraw(e.ficha,e.nivel,e.atributos),depois=atributosPecaAprimoradaWilddraw(e.ficha,e.nivel,bonus);
  return ATRIBUTOS_EQUIPAMENTO.map(([id,nome])=>({id,nome,antes:antes[id]??0,depois:depois[id]??0})).filter(l=>l.antes!==l.depois);
 };
 const previa=aba==="encanto"?comparar(e.encanto?encantoWilddraw(e.encanto)?.atributos:undefined,encanto?.encanto.atributos):comparar(encaixe?.gema?gemaWilddraw(encaixe.gema)?.atributos:undefined,gema.atributos);
 const trocarAba=(a:Aba)=>{setAba(a);setConfirmar(null);setMensagem(null);};
 async function executar(a:Acao){
  if(!conta||bloqueio||emCurso.current)return;
  const dono=conta,id=itemId,chave=`wd:aprimoramento:pendente:${dono}:${id}:${a.tipo}:${a.tipo==="encantar"?a.encantoId+":"+(a.moeda??"moedas"):a.indice+":"+a.gemaId}`;
  let pedido:Pedido;
  try{const salvo=sessionStorage.getItem(chave);pedido=salvo?JSON.parse(salvo):{...a,itemId:id,operacaoId:novaOperacaoAprimoramentoWilddraw()};sessionStorage.setItem(chave,JSON.stringify(pedido));}
  catch{setMensagem({texto:"Não foi possível proteger o pedido. Nenhuma cobrança foi feita.",erro:true});return;}
  emCurso.current=true;setOcupado(true);setConfirmar(null);setMensagem(null);
  try{const r=await executarAprimoramentoWilddraw(dono,pedido);refresh(n=>n+1);
   if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(chave);}catch{/* o mesmo identificador recupera o recibo */}
   if(contexto.current.conta!==dono||contexto.current.itemId!==id)return;
   setMensagem(r.ok?{texto:r.status==="duplicado"?"Recibo recuperado, sem cobrança duplicada.":a.tipo==="encantar"?"Encantamento registrado nesta peça.":"Gema encaixada nesta peça."}:{texto:r.motivo,erro:true});
  }catch{if(contexto.current.conta===dono&&contexto.current.itemId===id)setMensagem({texto:"Não foi possível confirmar. Repita o mesmo pedido para recuperar o recibo.",erro:true});}
  finally{emCurso.current=false;setOcupado(false);}
 }
 return <details className="wd-apri" onToggle={ev=>{const painel=ev.currentTarget;if(!painel.open)return;const ficha=painel.closest<HTMLElement>(".wd-inv-detalhe");if(ficha)ficha.scrollTop+=painel.getBoundingClientRect().top-ficha.getBoundingClientRect().top;}}>
  <summary><Sparkles aria-hidden/><div><strong>Encantos & gemas</strong><small>{e.encanto?nomeEncanto[e.encanto]:"Sem encanto"} · {e.encaixes.filter(v=>v.gema).length}/{e.encaixes.filter(v=>v.desbloqueado).length} encaixes ocupados · Reforço +{e.nivel}</small></div><ChevronDown aria-hidden/></summary>
  <div className="wd-apri-corpo" aria-label="Aprimoramento da peça">
   <div className="wd-apri-carteira"><span><Coins aria-hidden/><b>{e.ok?formatarSaldoWilddraw(e.saldo.moedas):"—"}</b> moedas</span><span><Gem aria-hidden/><b>{e.ok?formatarSaldoWilddraw(e.saldo.diamantes):"–"}</b> diamantes</span><small>Somente campanha</small></div>
   <nav className="wd-apri-tabs" aria-label="Tipos de aprimoramentos">{([["encanto","Encantar",Sparkles],["gema","Gemas",Gem],["historico","Recibos",History]] as const).map(([a,nome,Icon])=><button key={a} type="button" aria-pressed={aba===a} onClick={()=>trocarAba(a)}><Icon aria-hidden/>{nome}</button>)}</nav>
   {bloqueio&&<p className="wd-apri-status" data-erro="true"><Lock aria-hidden/>{bloqueio}</p>}
   {aba==="encanto"&&encanto&&<div className="wd-apri-cartao">
    <label>Encanto desta peça<select aria-label="Escolher encantamento" value={encanto.encanto.id} onChange={ev=>{setEncantoId(ev.target.value as EncantoId);setConfirmar(null);setMensagem(null);}}>{e.encantos.map(v=><option key={v.encanto.id} value={v.encanto.id}>{v.encanto.nome}{e.encanto===v.encanto.id?" · ativo":""}</option>)}</select></label>
    <div className="wd-apri-titulo"><IconeAprimoramentoWilddraw id={encanto.encanto.id}/><div><strong>{encanto.encanto.nome}</strong><small>{encanto.encanto.descricao}</small><small>{e.encanto===encanto.encanto.id?"Encantamento ativo":"Disponível a partir do reforço +1"}</small></div></div>
    {!!previa.length&&<div className="wd-apri-chips" aria-label="Comparação de atributos">{previa.map(l=><span key={l.id}>{l.nome} <b>{l.antes} → {l.depois}</b></span>)}</div>}
    <div className="wd-npc-moeda" aria-label="Moeda do encantamento"><button type="button" disabled={ocupado} aria-pressed={moeda==="moedas"} onClick={()=>{setMoeda("moedas");setConfirmar(null);}}><Coins aria-hidden/>Moedas</button><button type="button" disabled={ocupado} aria-pressed={moeda==="diamantes"} onClick={()=>{setMoeda("diamantes");setConfirmar(null);}}><Gem aria-hidden/>Diamantes</button></div>
    <button type="button" className="wd-apri-acao" disabled={!!motivoEncanto||ocupado||!!confirmar} onClick={()=>setConfirmar({tipo:"encantar",encantoId:encanto.encanto.id,...(moeda==="diamantes"?{moeda:"diamantes" as const}:{})})}><Sparkles aria-hidden/>{ocupado?"Confirmando…":"Encantar · "+formatarSaldoWilddraw(custoEncanto)+" "+moeda}</button>
    {motivoEncanto&&<span className="wd-apri-motivo"><Lock aria-hidden/>{motivoEncanto}</span>}
   </div>}
   {aba==="gema"&&<div className="wd-apri-cartao"><label>Encaixe da peça<select aria-label="Escolher encaixe" value={encaixe?.indice??""} onChange={ev=>{setIndice(Number(ev.target.value));setConfirmar(null);setMensagem(null);}}>{e.encaixes.map((v,i)=><option key={v.indice} value={v.indice}>Encaixe {i+1} · {v.gema?nomeGema[v.gema]:v.desbloqueado?"vazio":"bloqueado (+"+([2,4,5][v.indice]??5)+")"}</option>)}</select></label>
    <small>Os encaixes surgem conforme o reforço e a raridade. Gemas são encontradas em partidas, não compradas.</small><div className="wd-apri-gemas" aria-label="Gemas guardadas">{GEMAS_WILDDRAW.map(g=><button type="button" key={g.id} className="wd-apri-gema" aria-label={g.nome+": "+(e.gemas[g.id]??0)+" disponíveis"} aria-pressed={gemaId===g.id} data-vazio={!e.gemas[g.id]} onClick={()=>{setGemaId(g.id);setConfirmar(null);setMensagem(null);}}><IconeAprimoramentoWilddraw id={g.id}/>{g.nome}<small>{e.gemas[g.id]??0} disponíveis</small></button>)}</div>
    <div className="wd-apri-titulo"><IconeAprimoramentoWilddraw id={gema.id}/><div><strong>{gema.nome}</strong><small>{gema.descricao}</small><small>Consome 1 gema. Sem custo em moedas.</small></div></div>
    {!!previa.length&&<div className="wd-apri-chips" aria-label="Comparação de atributos">{previa.map(l=><span key={l.id}>{l.nome} <b>{l.antes} → {l.depois}</b></span>)}</div>}
    <button type="button" className="wd-apri-acao" disabled={!!motivoGema||ocupado||!!confirmar||!encaixe} onClick={()=>encaixe&&setConfirmar({tipo:"encaixar",indice:encaixe.indice,gemaId})}><Gem aria-hidden/>{ocupado?"Confirmando…":"Encaixar 1 gema"}</button>{motivoGema&&<span className="wd-apri-motivo"><Lock aria-hidden/>{motivoGema}</span>}
   </div>}
   {aba==="historico"&&<div className="wd-apri-cartao"><strong>Registros de aprimoramento</strong><div className="wd-apri-historico">{historico.length?historico.slice(-30).reverse().map(v=><div key={v.id}>{v.tipo==="encantar"?<Sparkles aria-hidden/>:<Gem aria-hidden/>}<span>{v.tipo==="encantar"?nomeEncanto[v.encantoId]:v.tipo==="encaixar"?nomeGema[v.gemaId]:nomeGema[v.gemaId]+" · descoberta"}</span><b>{v.tipo==="encantar"?"−"+formatarSaldoWilddraw(v.diamantes??v.moedas)+(v.diamantes?" diamantes":" moedas"):v.tipo==="encaixar"?"1 gema":v.quantidade?"+1 gema":"Sem gema"}</b></div>):<small>Nenhum aprimoramento registrado ainda.</small>}</div></div>}
   {confirmar&&<div className="wd-apri-confirmar" role="alertdialog" aria-label="Confirmar aprimoramento"><strong>Confirmar nesta peça?</strong><p>{confirmar.tipo==="encantar"?`Aplicar ${nomeEncanto[confirmar.encantoId]} por ${formatarSaldoWilddraw(custoEncanto)} ${moeda}.${e.encanto?" O encanto anterior será substituído.":""}`:`Encaixar 1 ${nomeGema[confirmar.gemaId]}.${encaixe?.gema?" A gema anterior será perdida.":""}`}</p><div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button type="button" disabled={ocupado||!!bloqueio||!!(confirmar.tipo==="encantar"?motivoEncanto:motivoGema)} onClick={()=>void executar(confirmar)}>Confirmar</button></div></div>}
   {mensagem&&<p className="wd-apri-status" data-erro={!!mensagem.erro} role="status">{mensagem.erro?<AlertTriangle aria-hidden/>:<CheckCircle2 aria-hidden/>}{mensagem.texto}</p>}
   <p className="wd-apri-nota">{equipado?"Efeito visual aparece no avatar equipado.":"Equipe esta peça para ver o efeito no avatar."} <ShieldCheck size={12} aria-hidden/> Não vale em eventos ou rankings.</p>
  </div>
 </details>;
}