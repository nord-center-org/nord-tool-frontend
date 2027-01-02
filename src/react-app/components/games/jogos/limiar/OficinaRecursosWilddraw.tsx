import PrecoCotadoWilddraw,{mesmaCotacaoWilddraw} from "./PrecoCotadoWilddraw";
import type {CotacaoWilddraw} from "./cotacoesWilddraw";
import {useRef,useState,useEffect} from "react";
import {Coins,Gem,Package,CheckCircle2,AlertTriangle,Lock,ShoppingBag} from "lucide-react";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw,novaOperacaoForjaRegionalWilddraw} from "./forjaRegionalWilddraw";
import ArteForjaRegionalWilddraw from "./ArteForjaRegionalWilddraw";
import RetratoNpcWilddraw from "./RetratoNpcWilddraw";
import {nomeMaterialForjaWilddraw,type MaterialForjaRegionalWilddraw} from "./catalogoForjaRegionalWilddraw";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import "./ServicosNpcWilddraw.css";
type Consulta=ReturnType<typeof consultarForjaRegionalWilddraw>;
type Pedido=Parameters<typeof executarForjaRegionalWilddraw>[1];
export default function OficinaRecursosWilddraw({conta,consulta,aoAlterar,materialInicial="sucata-comum",aoReceitas,moedaInicial="moedas"}:{conta?:number;consulta:Consulta;aoAlterar:()=>void;materialInicial?:MaterialForjaRegionalWilddraw;aoReceitas:()=>void;moedaInicial?:"moedas"|"diamantes"}){
 const [moeda,setMoeda]=useState<"moedas"|"diamantes">(moedaInicial),[material,setMaterial]=useState<MaterialForjaRegionalWilddraw>(materialInicial),[confirmar,setConfirmar]=useState<CotacaoWilddraw|null>(null),[ocupado,setOcupado]=useState(false),[aviso,setAviso]=useState<{texto:string;erro?:boolean}|null>(null);
 const emCurso=useRef(false),donoRef=useRef(conta);donoRef.current=conta;
 useEffect(()=>{setConfirmar(null);setAviso(null);},[conta]);
 const atual=consulta.recursos.find(r=>r.material===material)??consulta.recursos[0],lock=typeof globalThis.navigator?.locks?.request==="function";
 const cotacao=moeda==="diamantes"?atual?.cotacaoDiamantes:atual?.cotacao;
 const podeComprar=moeda==="diamantes"?atual?.podeComprarDiamantes:atual?.podeComprar,preco=moeda==="diamantes"?atual?.precoDiamantes??0:atual?.preco??0,motivo=moeda==="diamantes"?atual?.motivoDiamantes:atual?.motivo;
 const bloqueio=!conta?"Entre na conta.":!consulta.ok?consulta.motivo??"Registros indisponíveis.":!lock?"Proteção de transações indisponível.":undefined;
 async function comprar(m:MaterialForjaRegionalWilddraw){
  if(!conta||bloqueio||emCurso.current||!podeComprar||!atual||atual.material!==m||!mesmaCotacaoWilddraw(confirmar??undefined,cotacao)||!confirmar)return;
  const dono=conta,key="wd:oficina:pendente:"+dono+":"+m+":"+moeda;
  let pedido:Pedido;
  try{const raw=sessionStorage.getItem(key);pedido=raw?JSON.parse(raw):{operacaoId:novaOperacaoForjaRegionalWilddraw(),tipo:"comprar-material",material:m,...(moeda==="diamantes"?{moeda:"diamantes" as const}:{}),cotacao:confirmar};if(pedido.tipo==="comprar-material"&&!pedido.cotacao)pedido={...pedido,cotacao:confirmar};sessionStorage.setItem(key,JSON.stringify(pedido));}
  catch{setAviso({texto:"Não foi possível proteger o pedido. Nenhuma cobrança feita.",erro:true});return;}
  emCurso.current=true;setOcupado(true);setConfirmar(null);setAviso(null);
  try{const r=await executarForjaRegionalWilddraw(dono,pedido);aoAlterar();if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(key);}catch{/* retry mantém ID */}
   if(donoRef.current!==dono)return;setAviso(r.ok?{texto:r.status==="duplicado"?"Recibo recuperado. Sem nova cobrança.":"Compra confirmada: material guardado nas reservas regionais."}:{texto:r.motivo,erro:true});
  }catch{if(donoRef.current===dono)setAviso({texto:"Pedido protegido. Repita para conferir o recibo sem duplicar a cobrança.",erro:true});}
  finally{emCurso.current=false;setOcupado(false);}
 }
 return <section className="wd-npc wd-npc-oficina" aria-label="Oficina de recursos regionais">
  <div className="wd-npc-cab"><RetratoNpcWilddraw id="mercador" size={76}/><div><small>OFÍCIOS DOS REINOS · FORNECEDORA</small><h3>Brunna, Mestre da Oficina</h3><p>Compre recursos reais da forja com moedas ou diamantes de jogo. Estoque diário e confiança regional; não vende tesouros de chefes.</p></div></div>
  <label>Recurso da oficina<select aria-label="Recurso da oficina" value={atual?.material??""} onChange={e=>{setMaterial(e.target.value as MaterialForjaRegionalWilddraw);setConfirmar(null);setAviso(null);}}>{consulta.recursos.map(r=><option key={r.material} value={r.material}>{nomeMaterialForjaWilddraw(r.material)}{(moeda==="diamantes"?r.podeComprarDiamantes:r.podeComprar)?"":" · "+(r.disponiveis?"ver condições":"esgotado")}</option>)}</select></label>
  <div className="wd-npc-moeda" aria-label="Moeda da oficina"><button type="button" aria-pressed={moeda==="moedas"} disabled={ocupado} onClick={()=>{setMoeda("moedas");setConfirmar(null);}}><Coins aria-hidden/>Moedas {formatarSaldoWilddraw(consulta.saldo.moedas)}</button><button type="button" aria-pressed={moeda==="diamantes"} disabled={ocupado} onClick={()=>{setMoeda("diamantes");setConfirmar(null);}}><Gem aria-hidden/>Diamantes {formatarSaldoWilddraw(consulta.saldo.diamantes)}</button></div>
  {atual&&<><div className="wd-npc-material"><ArteForjaRegionalWilddraw id={atual.material}/><div><h4>{nomeMaterialForjaWilddraw(atual.material)}</h4><p>Ingrediente da forja regional. Cada compra entrega uma unidade, que fica pronta para fabricar as peças correspondentes.</p></div></div>
   <div className="wd-npc-resumo"><div><small>Nas reservas</small><strong>{atual.quantidade}</strong></div><div><small>Estoque diário</small><strong>{atual.disponiveis}/{atual.estoque}</strong></div><div><small>{moeda==="diamantes"?"Diamantes":"Moedas"} disponíveis</small><strong>{formatarSaldoWilddraw(consulta.saldo[moeda])}</strong></div></div>
   <PrecoCotadoWilddraw cotacao={cotacao} base={preco} moeda={moeda}/>
   {confirmar?<div className="wd-npc-confirmar" role="alertdialog" aria-label="Confirmar compra de material"><strong>Comprar 1 × {nomeMaterialForjaWilddraw(atual.material)}?</strong><p>Débito de {formatarSaldoWilddraw(confirmar.final)} {confirmar.moeda}. O material entra nas reservas, no mesmo estoque utilizado pelas receitas regionais.</p><PrecoCotadoWilddraw cotacao={confirmar}/>{!mesmaCotacaoWilddraw(confirmar,cotacao)&&<p className="wd-preco-aviso">A cotação mudou. Cancele e confirme novamente.</p>}<div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button className="wd-npc-acao" type="button" disabled={!!bloqueio||!podeComprar||ocupado||!mesmaCotacaoWilddraw(confirmar,cotacao)} onClick={()=>void comprar(atual.material)}>Confirmar compra de material</button></div></div>:<button type="button" className="wd-npc-acao" disabled={!!bloqueio||!podeComprar||!cotacao||ocupado} onClick={()=>cotacao&&setConfirmar(cotacao)}><ShoppingBag aria-hidden/>Comprar 1 unidade · {moeda==="diamantes"?<Gem aria-hidden/>:<Coins aria-hidden/>}{formatarSaldoWilddraw(preco)}</button>}
   {!podeComprar&&<p className="wd-npc-motivo"><Lock aria-hidden/>{motivo}</p>}
  </>}
  {bloqueio&&<p className="wd-npc-erro">{bloqueio}</p>}
  {aviso&&<p className={aviso.erro?"wd-npc-erro":"wd-npc-status"} role="status">{aviso.erro?<AlertTriangle aria-hidden/>:<CheckCircle2 aria-hidden/>}{aviso.texto}</p>}
  <button type="button" className="wd-npc-secundario" onClick={aoReceitas}>Voltar às receitas</button>
  <small><Package size={14} aria-hidden/> Compras confirmadas aparecem em Histórico. Estoque renova à meia-noite de Brasília.</small>
 </section>;
}