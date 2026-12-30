import {FESTAS_WILDDRAW} from "./eventosWilddraw";
import {ofertasFichasEdicaoWilddraw} from "./ledgerFichasEventoWilddraw";
import {equiparCosmeticoCristalinoWilddraw,EVENTO_BAZAR_CRISTALINO_WILDDRAW} from "./bazarCristalinoWilddraw.ts";
import ArteForjaRegionalWilddraw from "./ArteForjaRegionalWilddraw";
import {useEffect,useRef,useState} from "react";
import {Swords,Ticket,History,ShieldCheck,CheckCircle2,AlertTriangle,Package,Lock} from "lucide-react";
import {consultarFichasEventoWilddraw,executarTrocaFichaEventoWilddraw,novaOperacaoFichaEventoWilddraw,recuperarFichasPendentesWilddraw,EVENTO_FICHAS_EVENTO_WILDDRAW} from "./fichasEventoWilddraw";
import ArteFichasEventoWilddraw from "./ArteFichasEventoWilddraw";
import "./PainelFichasEventoWilddraw.css";
type Consulta=ReturnType<typeof consultarFichasEventoWilddraw>;
type Oferta=Consulta["ofertas"][number];
type Pedido=Parameters<typeof executarTrocaFichaEventoWilddraw>[1];
function fimEdicao(edicao:string){
 const m=/^mensal-(\d{4})-(\d{2})$/.exec(edicao);if(m){const d=new Date(Date.UTC(Number(m[1]),Number(m[2]),0));return new Intl.DateTimeFormat("pt-BR",{timeZone:"UTC"}).format(d);}
 const f=/^festival-([a-z]+)-(\d{4})$/.exec(edicao),p=FESTAS_WILDDRAW.find(v=>v.id===f?.[1]);if(!f||!p)return undefined;
 const ano=Number(f[2])+Number(p.fim<p.inicio),mes=Math.floor(p.fim/100),dia=p.fim%100;return new Intl.DateTimeFormat("pt-BR",{timeZone:"UTC"}).format(new Date(Date.UTC(ano,mes-1,dia)));
}

function useFichas(conta?:number){
 const [,refresh]=useState(0);
 useEffect(()=>{const atualizar=()=>refresh(v=>v+1);const eventos=["storage","focus",EVENTO_FICHAS_EVENTO_WILDDRAW,EVENTO_BAZAR_CRISTALINO_WILDDRAW];for(const ev of eventos)window.addEventListener(ev,atualizar);const t=window.setInterval(atualizar,30000);return()=>{window.clearInterval(t);for(const ev of eventos)window.removeEventListener(ev,atualizar);};},[]);
 useEffect(()=>{if(conta)void recuperarFichasPendentesWilddraw(conta);},[conta]);
 return {consulta:consultarFichasEventoWilddraw(conta),atualizar:()=>refresh(v=>v+1)};
}
export function ResumoFichaEventoWilddraw({conta,edicao,treinar,conectando}:{conta?:number;edicao:string;treinar:()=>void;conectando?:boolean}){
 const {consulta:q}=useFichas(conta),v=q.edicoes.find(x=>x.edicao===edicao);
 if(!v)return null;
 return <div className="aq-evento-fichas" aria-label={"Treino local de "+v.nome}>
   <ArteFichasEventoWilddraw id={v.fichaId} edicao={v.edicao} size={42}/>
   <div><strong>{v.saldo} {v.saldo===1?"ficha":"fichas"} desta edição</strong><small>{v.recebeuHoje?"Ficha de hoje recebida. Treine livremente, sem novo prêmio.":"Receba 1 ficha diária ao vencer ou alcançar 2 fases, 12 abates e 20 s antes da derrota."}</small><small>Treino sem ranking, não consome tentativa oficial.{fimEdicao(v.edicao)?" Edição até "+fimEdicao(v.edicao)+".":""}</small></div>
   <button type="button" disabled={conectando||!conta||!q.ok} onClick={treinar}><Swords aria-hidden/>Treino local</button>
 </div>;
}

export default function PainelFichasEventoWilddraw({conta}:{conta?:number}){
 const {consulta:q,atualizar}=useFichas(conta),[aba,setAba]=useState<"trocas"|"historico">("trocas"),[edicao,setEdicao]=useState<string|null>(null),[confirmar,setConfirmar]=useState<Oferta|null>(null),[ocupado,setOcupado]=useState(false),[mensagem,setMensagem]=useState<{texto:string;erro?:boolean}|null>(null);
 const trava=useRef(false),donoRef=useRef(conta);donoRef.current=conta;
 useEffect(()=>{setConfirmar(null);setMensagem(null);setEdicao(null);},[conta]);
 const lock=typeof globalThis.navigator?.locks?.request==="function";
 const bloqueio=!conta?"Entre na conta para trocar fichas.":!q.ok?q.motivo??"Histórico indisponível.":!lock?"Proteção de trocas indisponível.":undefined;
 const selecionada=q.edicoes.find(v=>v.edicao===edicao)??q.edicoes.find(v=>v.ativa)??q.edicoes[0],ofertas=q.ofertas.filter(v=>v.edicao===selecionada?.edicao);
 async function trocar(of:Oferta){
  if(!conta||bloqueio||trava.current||!of.podeTrocar)return;const dono=conta,key="wd:ficha-evento:pendente:"+dono+":"+of.edicao+":"+of.produtoId+":"+q.dia;
  let pedido:Pedido;try{const raw=sessionStorage.getItem(key);pedido=raw?JSON.parse(raw):{operacaoId:novaOperacaoFichaEventoWilddraw(),edicao:of.edicao,produtoId:of.produtoId,dia:q.dia};sessionStorage.setItem(key,JSON.stringify(pedido));}
  catch{setMensagem({texto:"Não foi possível proteger o pedido. Nenhuma ficha consumida.",erro:true});return;}
  trava.current=true;setOcupado(true);setMensagem(null);setConfirmar(null);
  try{const r=await executarTrocaFichaEventoWilddraw(dono,pedido);atualizar();if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(key);}catch{/* mesmo ID preservado */}
   if(donoRef.current===dono)setMensagem(r.ok?{texto:r.status==="duplicado"?"Recibo recuperado sem consumir fichas de novo.":of.tipo==="cosmetico"?"Cosmético de participação recebido.":"Recurso real entregue nas reservas da forja."}:{texto:r.motivo,erro:true});
  }catch{if(donoRef.current===dono)setMensagem({texto:"Pedido protegido. Repita para confirmar o recibo.",erro:true});}
  finally{trava.current=false;setOcupado(false);}
 }
 async function aplicar(id:string|null){
  if(!conta||bloqueio||trava.current)return;const dono=conta;trava.current=true;setOcupado(true);setMensagem(null);try{const r=await equiparCosmeticoCristalinoWilddraw(dono,id);atualizar();if(donoRef.current===dono)setMensagem(r.ok?{texto:id?"Cosmético aplicado ao personagem. Veja no Equipamento.":"Cosmético removido e guardado na coleção."}:{texto:r.motivo??"Não foi possível aplicar a aparência.",erro:true});}catch{if(donoRef.current===dono)setMensagem({texto:"Aparência indisponível. Confira a seleção antes de tentar novamente.",erro:true});}finally{trava.current=false;setOcupado(false);}
 }
 return <section className="wd-fe" aria-label="Troca de fichas de eventos">
  <header className="wd-fe-cab"><Ticket aria-hidden/><div><small>CASA DOS FESTIVAIS · PARTICIPAÇÃO</small><h3>Fichas dos reinos</h3><p>Uma ficha diária por edição ao vencer ou terminar uma derrota real com pelo menos 2 fases, 12 abates e 20 segundos. Treino local não consome tentativa oficial e abandono não concede fichas.</p></div></header>
  <div className="wd-fe-carteiras">{q.edicoes.map(v=><div key={v.edicao} className="wd-fe-carteira" data-ativa={v.ativa}><ArteFichasEventoWilddraw id={v.fichaId} edicao={v.edicao}/><div><strong>{v.nome}</strong><small>{v.edicao}{fimEdicao(v.edicao)?" · "+(v.ativa?"até ":"encerrada em ")+fimEdicao(v.edicao):""}</small><small>{v.ativa?(v.recebeuHoje?"Ficha diária recebida":"Ficha diária disponível no treino"):"Edição encerrada · saldo arquivado"}</small></div><b>{v.saldo}</b></div>)}</div>
  <nav className="wd-fe-tabs" aria-label="Fichas de participação"><button type="button" aria-pressed={aba==="trocas"} onClick={()=>{setAba("trocas");setConfirmar(null);}}><Ticket aria-hidden/>Trocar fichas</button><button type="button" aria-pressed={aba==="historico"} onClick={()=>{setAba("historico");setConfirmar(null);}}><History aria-hidden/>Recibos</button></nav>
  {bloqueio&&<p className="wd-fe-erro">{bloqueio}</p>}
  {aba==="trocas"&&<><label>Edição do evento<select aria-label="Edição de fichas" value={selecionada?.edicao??""} onChange={e=>{setEdicao(e.target.value);setConfirmar(null);setMensagem(null);}}>{q.edicoes.map(v=><option key={v.edicao} value={v.edicao}>{v.nome} · {v.saldo} {v.saldo===1?"ficha":"fichas"}{v.ativa?"":" · encerrada"}</option>)}</select></label>
  {selecionada&&!selecionada.ativa&&<p className="wd-fe-bloqueio">Edição encerrada. Suas fichas continuam registradas, mas não podem ser trocadas em outras edições.</p>}
  <div className="wd-fe-corpo">{ofertas.map(of=><article key={of.produtoId} className="wd-fe-card"><div className="wd-fe-item">{of.tipo==="material"?<ArteForjaRegionalWilddraw id={of.produtoId}/>:<ArteFichasEventoWilddraw id={of.produtoId} edicao={of.edicao}/>}<div><h4>{of.nome}</h4><small>{of.descricao}</small><small>{of.tipo==="cosmetico"?"Cosmético de participação, sem atributos":"Material legítimo de fabricação"}</small><small>{of.tipo==="cosmetico"&&of.possui?"Na coleção":"Estoque: "+of.restante}</small></div></div>{of.tipo==="cosmetico"&&of.possui?<button type="button" className="wd-fe-acao" disabled={!!bloqueio||ocupado} onClick={()=>void aplicar(q.cosmetico===of.produtoId?null:of.produtoId)}><CheckCircle2 aria-hidden/>{q.cosmetico===of.produtoId?"Remover cosmético":"Aplicar cosmético"}</button>:<button type="button" className="wd-fe-acao" disabled={!!bloqueio||!selecionada?.ativa||!of.podeTrocar||ocupado||!!confirmar} onClick={()=>setConfirmar(of)}><Ticket aria-hidden/>Trocar · {of.custo} {of.custo===1?"ficha":"fichas"}</button>}{!of.podeTrocar&&!(of.tipo==="cosmetico"&&of.possui)&&<p className="wd-fe-bloqueio"><Lock size={13} aria-hidden/> {of.motivo}</p>}
  {confirmar?.produtoId===of.produtoId&&confirmar.edicao===of.edicao&&<div className="wd-fe-confirmar" role="alertdialog" aria-label="Confirmar troca de fichas"><strong>Receber {of.nome}?</strong><p>Consome {of.custo} {of.custo===1?"ficha":"fichas"} de {selecionada?.nome}. Nenhum débito em moedas ou diamantes e sem vantagem de ranking.</p><div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button type="button" disabled={ocupado||!!bloqueio||!selecionada?.ativa||!of.podeTrocar||confirmar.custo!==of.custo} onClick={()=>void trocar(of)}>Confirmar troca</button></div></div>}</article>)}</div>{!ofertas.length&&<p>Nenhuma oferta ativa nesta edição.</p>}</>}
  {aba==="historico"&&<div className="wd-fe-historico">{q.historico.length?[...q.historico].reverse().slice(0,50).map(r=><div key={r.id}>{r.tipo==="troca"?<Package aria-hidden/>:<Ticket aria-hidden/>}<span>{r.tipo==="troca"?(ofertasFichasEdicaoWilddraw(r.edicao,r.dia).find(v=>v.produtoId===r.produtoId)?.nome??r.produtoId):r.quantidade>0?"Ficha de participação recebida":"Treino registrado, sem ficha"}<small>{r.edicao} · {r.dia}</small>{r.tipo==="participacao"&&<small>{r.fases} fases · {r.abates} abates · {r.vitoria?"Vitória":"Fim do treino"}</small>}</span><b>{r.tipo==="troca"?"−"+r.custo:"+"+r.quantidade}</b></div>):<p>Nenhuma ficha ou troca registrada.</p>}</div>}
  {q.cosmetico&&q.ofertas.some(v=>v.tipo==="cosmetico"&&v.possui&&v.produtoId===q.cosmetico)&&!(aba==="trocas"&&ofertas.some(v=>v.possui&&v.produtoId===q.cosmetico))&&<button type="button" className="wd-fe-acao" disabled={!!bloqueio||ocupado} onClick={()=>void aplicar(null)}>Remover aparência de participação</button>}
  {mensagem&&<p className={mensagem.erro?"wd-fe-erro":"wd-fe-status"} role="status">{mensagem.erro?<AlertTriangle aria-hidden/>:<CheckCircle2 aria-hidden/>}{mensagem.texto}</p>}
  <footer className="wd-fe-rodape"><ShieldCheck aria-hidden/> Fichas locais, separadas por edição. Renovação à meia-noite de Brasília. Prêmios competitivos continuam exclusivos do ranking oficial.</footer>
 </section>;
}