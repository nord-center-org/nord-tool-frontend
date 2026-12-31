import {useEffect,useRef,useState} from "react";
import {Coins,Gem,BookOpen,RotateCcw,History,CheckCircle2,AlertTriangle} from "lucide-react";
import {consultarRedistribuicaoWilddraw,executarRedistribuicaoWilddraw,novaOperacaoRedistribuicaoWilddraw} from "./redistribuicaoWilddraw";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import RetratoNpcWilddraw from "./RetratoNpcWilddraw";
import "./ServicosNpcWilddraw.css";

export default function ServicoMentorWilddraw({conta,consulta,aoAlterar}:{conta?:number;consulta:ReturnType<typeof consultarRedistribuicaoWilddraw>;aoAlterar:()=>void}){
 const [moeda,setMoeda]=useState<"moedas"|"diamantes">("moedas"),[confirmar,setConfirmar]=useState<number|null>(null),[ocupado,setOcupado]=useState(false),[historico,setHistorico]=useState(false),[aviso,setAviso]=useState<{texto:string;erro?:boolean}|null>(null);
 const trava=useRef(false),donoRef=useRef(conta);donoRef.current=conta;
 useEffect(()=>{setConfirmar(null);setAviso(null);setHistorico(false);},[conta]);
 const {estado,saldo,epoch}=consulta,investidos=estado.pontos-estado.restantes,custo=moeda==="diamantes"?consulta.custoDiamantes:consulta.custo;
 const lock=typeof globalThis.navigator?.locks?.request==="function",motivo=!conta?"Entre na conta.":!consulta.ok?consulta.motivo??"Histórico indisponível.":!lock?"Proteção de transações indisponível.":moeda==="diamantes"?(!consulta.podeRedistribuirDiamantes?consulta.motivoDiamantes??"Diamantes insuficientes.":undefined):(!consulta.podeRedistribuir?consulta.motivo??"Nenhum ponto investido para devolver.":undefined);
 async function executar(){
  if(conta===undefined||confirmar===null||trava.current||motivo)return;
  const dono=conta,key="wd:mentor:pendente:"+dono+":"+moeda;
  let pedido:Parameters<typeof executarRedistribuicaoWilddraw>[1];
  try{const raw=sessionStorage.getItem(key);pedido=raw?JSON.parse(raw):{operacaoId:novaOperacaoRedistribuicaoWilddraw(),epochEsperado:confirmar,...(moeda==="diamantes"?{moeda:"diamantes" as const}:{})};sessionStorage.setItem(key,JSON.stringify(pedido));}
  catch{setAviso({texto:"Não foi possível proteger o pedido. Nenhuma cobrança feita.",erro:true});return;}
  trava.current=true;setOcupado(true);setAviso(null);setConfirmar(null);
  try{const r=await executarRedistribuicaoWilddraw(dono,pedido);aoAlterar();if(r.ok||r.status!=="indeterminado")try{sessionStorage.removeItem(key);}catch{/* retry seguro */}
   if(donoRef.current!==dono)return;
   setAviso(r.ok?{texto:r.status==="duplicado"?"Recibo recuperado. Sem nova cobrança.":r.recibo.pontos+" ponto(s) devolvido(s). Escolha os caminhos novamente."}:{texto:r.motivo,erro:true});
  }catch{if(donoRef.current===dono)setAviso({texto:"Confirmação indisponível. O pedido está protegido para nova tentativa.",erro:true});}
  finally{trava.current=false;setOcupado(false);}
 }
 return <section className="wd-npc wd-npc-mentor" aria-label="Serviço de redistribuição de atributos">
  <div className="wd-npc-cab"><RetratoNpcWilddraw id="mentor" size={76}/><div><small>ARQUIVISTA DO VÉU · MENTORIA</small><h3>Maelor, Guardião das Runas</h3><p>Redesenhe seus caminhos sem perder nenhum ponto conquistado. Equipamentos e capítulos ficam intactos.</p></div></div>
  <div className="wd-npc-resumo"><div><small>Investidos</small><strong>{investidos}</strong></div><div><small>Livres</small><strong>{estado.restantes} → {estado.pontos}</strong></div><div><small>{moeda==="diamantes"?"Diamantes":"Moedas"} disponíveis</small><strong>{formatarSaldoWilddraw(saldo[moeda])}</strong></div></div>
  <div className="wd-npc-moeda" aria-label="Moeda da mentoria"><button type="button" aria-pressed={moeda==="moedas"} disabled={ocupado} onClick={()=>{setMoeda("moedas");setConfirmar(null);}}><Coins aria-hidden/>Moedas {formatarSaldoWilddraw(saldo.moedas)}</button><button type="button" aria-pressed={moeda==="diamantes"} disabled={ocupado} onClick={()=>{setMoeda("diamantes");setConfirmar(null);}}><Gem aria-hidden/>Diamantes {formatarSaldoWilddraw(saldo.diamantes)}</button></div>
  {confirmar===null?<button type="button" className="wd-npc-acao" disabled={!!motivo||ocupado} onClick={()=>{setConfirmar(epoch);setAviso(null);}}><RotateCcw aria-hidden/>Redistribuir pontos · {moeda==="diamantes"?<Gem aria-hidden/>:<Coins aria-hidden/>}{formatarSaldoWilddraw(custo)}</button>:<div className="wd-npc-confirmar" role="alertdialog" aria-label="Confirmar redistribuição"><strong>Devolver todos os {investidos} pontos investidos?</strong><p>Serão debitadas {formatarSaldoWilddraw(custo)} {moeda} de jogo. Você ficará com {estado.pontos} pontos livres para investir de novo. Não altera partidas já iniciadas nem equipamentos.</p><div><button type="button" onClick={()=>setConfirmar(null)}>Cancelar</button><button type="button" className="wd-npc-acao" disabled={ocupado||!!motivo||confirmar!==epoch} onClick={()=>void executar()}>Confirmar redistribuição</button></div>{confirmar!==epoch&&<small>Seu estado mudou. Cancele e confira antes de confirmar novamente.</small>}</div>}
  {motivo&&<small className="wd-npc-motivo">{motivo}</small>}
  {aviso&&<p className={aviso.erro?"wd-npc-erro":"wd-npc-status"} role="status">{aviso.erro?<AlertTriangle aria-hidden/>:<CheckCircle2 aria-hidden/>}{aviso.texto}</p>}
  <button type="button" className="wd-npc-secundario" aria-expanded={historico} onClick={()=>setHistorico(v=>!v)}><History aria-hidden/>Recibos da mentoria ({consulta.historico.length})</button>
  {historico&&<div className="wd-npc-historico">{consulta.historico.length?[...consulta.historico].reverse().map(r=><div key={r.id}><BookOpen aria-hidden/><span>{r.pontos} ponto(s) devolvido(s)<small>Redistribuição confirmada</small></span><b>−{formatarSaldoWilddraw(r.diamantes??r.custo)} {r.diamantes?"diamantes":"moedas"}</b></div>):<p>Nenhum serviço contratado.</p>}</div>}
 </section>;
}