import {useAudioHubWilddraw} from "./useAudioHubWilddraw";
import {useCallback,useEffect,useMemo,useRef,useState,type ComponentProps} from "react";
import {Trophy,Play,Shield,RefreshCw} from "lucide-react";
import type {AvatarConfig} from "@/react-app/utils/avatar";
import {avatarPadrao} from "@/react-app/utils/avatar";
import {wilddrawCompeticaoV2Service} from "@/react-app/services/wilddrawCompeticaoV2Service";
import {sessaoAtivaEconomiaWilddraw} from "@/react-app/services/wilddrawEconomiaService";
import {criarCoordenadorCompeticaoV2,repositorioCompeticaoV2} from "@/react-app/services/wilddrawCompeticaoV2Fila";
import type {VisaoCompeticaoV2,ParticaoCompeticaoV2} from "@/react-app/services/wilddrawCompeticaoV2Transporte";
import {planejarEntradaCompetitivaWilddraw} from "./competicaoWilddraw";
import {regraCompeticaoV2Suportada} from "./replayCompeticaoV2Wilddraw";
import {regraCompeticaoV22Suportada,temaCompeticaoV22Wilddraw} from "./replayCompeticaoV22Wilddraw";
import {regraCompeticaoV23Suportada,temaFestivalWilddraw} from "./replayCompeticaoV23Wilddraw";
function regraSuportada(v:unknown){return regraCompeticaoV23Suportada(v)??regraCompeticaoV22Suportada(v)??regraCompeticaoV2Suportada(v);}
import ArteFichasEventoWilddraw from "./ArteFichasEventoWilddraw";
import {PALETA_LIMIAR} from "./CenaLimiar";
import MolduraPartida from "../../comum/MolduraPartida";
import {criarMotorLimiar,type SessaoMotorCompeticaoV2Wilddraw} from "./motorLimiar";
type Coord=ReturnType<typeof criarCoordenadorCompeticaoV2>;
type Partida={sessao:SessaoMotorCompeticaoV2Wilddraw;coord?:Coord;tituloTreino?:string};
const rotulo={facil:"Fácil",medio:"Médio",dificil:"Difícil"};
export function JogoCompetitivo({conta,partida,nome,avatar,fechar}:{conta?:number;partida:Partida;nome:string;avatar:AvatarConfig;fechar:()=>void}){
 const m=useRef<ReturnType<typeof criarMotorLimiar>|null>(null),emCurso=useRef(false);
 const [msg,setMsg]=useState(""),[ocupado,setOcupado]=useState(false);
 const vagas=useMemo(()=>[{nome,avatar,bot:null}], [nome,avatar]);
 const r=partida.sessao.regras,modo=r.modo==="selo"?"selo":"surto";
 const criar=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((caixa,g)=>{
  const a=criarMotorLimiar(caixa,vagas,modo,r.bioma,{...g,idUsuarioPreferencias:conta,idUsuarioDescobertas:undefined},undefined,1,undefined,undefined,undefined,undefined,undefined,undefined,false,undefined,undefined,partida.sessao);m.current=a;return a;
 },[partida,modo,r.bioma,vagas,conta]);
 async function sair(finalizar=false,forcar=false){
  if(emCurso.current)return;emCurso.current=true;setOcupado(true);setMsg("");
  try{
   if(!forcar&&!await m.current?.flushCheckpointEconomia?.()){setMsg("Checkpoint ainda não confirmado. Tente novamente; a prova local foi preservada.");return;}
   if(finalizar&&partida.coord){const v=await partida.coord.finalizar();setMsg("Pontuação oficial confirmada: "+v.pontos+" pontos.");return;}
   fechar();
  }catch{setMsg("Sem confirmação do servidor. Você poderá consultar a mesma tentativa.");}
  finally{emCurso.current=false;setOcupado(false);}
 }
 return <div className="wilddraw-moldura">
  <MolduraPartida titulo="Wilddraw" modoRotulo={partida.coord?"Desafio oficial":partida.tituloTreino??"Treino sem ranking"} detalhe={PALETA_LIMIAR[r.bioma].nome+" · "+rotulo[r.dificuldade]} vagas={vagas} vitoriasParaVencer={1}
   botoes={{a:"Confirmar",b:"Esquiva"}} ajudaTeclado="WASD, setas, analógico ou toque. Ataque automático." bpm={0} chaveAudioJogo="limiar"
   criarMotor={criar} onSair={()=>void sair()} umaRodada telaLimpa controleSobreposto placarSobreposto={false} slotsBloqueados slotsMotivo={partida.coord?"Desafio oficial: checkpoint único da tentativa.":"Treino solo com kit neutro."}
   acaoFim={{rotulo:partida.coord?"Confirmar pontuação":"Voltar do treino",aoClicar:()=>void sair(true)}}
   avisoFim={<div role="status" className="text-sm">{partida.coord?"Somente o replay conferido pelo servidor entra no ranking.":"Treino não concede pontuação oficial nem prêmio."}</div>}
   textosSolo={{venceu:"Desafio encerrado",perdeu:"Desafio encerrado"}}/>
  {(msg||ocupado)&&<div role="alertdialog" className="fixed inset-0 z-[99] grid place-items-center bg-black/70 p-4"><div className="rounded-2xl bg-slate-900 border border-amber-400 p-5 max-w-md text-white">
   <p>{ocupado?"Confirmando replay.":msg}</p>{!ocupado&&<div className="flex flex-wrap gap-2 mt-4">
    {msg.startsWith("Pontuação oficial")?<button className="aq-gold" onClick={fechar}>Voltar ao ranking</button>:<><button className="aq-gold" onClick={()=>void sair(msg.startsWith("Sem confirmação"))}>Tentar novamente</button><button onClick={()=>void sair(false,true)}>Sair preservando prova</button><button onClick={()=>setMsg("")}>Continuar</button></>}
   </div>}
  </div></div>}
 </div>;
}
export default function CompeticaoOficialWilddraw({conta,edicao,nome,avatar,fechar}:{conta:number;edicao:string;nome:string;avatar?:AvatarConfig;fechar:()=>void}){
 const api=useMemo(()=>wilddrawCompeticaoV2Service(conta),[conta]);
 const [v,setV]=useState<VisaoCompeticaoV2|null>(null),[particao,setParticao]=useState(""),[partida,setPartida]=useState<Partida|null>(null);
 useAudioHubWilddraw(conta,!partida);
 const [msg,setMsg]=useState("Consultando competição oficial."),[ocupado,setOcupado]=useState(false);
 const emCurso=useRef(false),vivo=useRef(true),a=useMemo(()=>avatar??avatarPadrao(0),[avatar]);
 const atualizar=useCallback(async()=>{
  try{const x=await api.visao(edicao,AbortSignal.timeout(8000));if(vivo.current){setV(x);setParticao(p=>x.particoes.some(g=>g.particao===p)?p:x.reserva?.particao??x.particoes.find(g=>g.regra.dificuldade==="medio")?.particao??x.particoes[0]?.particao??"");setMsg("");}}
  catch{if(vivo.current){setV(null);setMsg("Competição oficial indisponível. Nenhuma tentativa será criada.");}}
 },[api,edicao]);
 useEffect(()=>{vivo.current=true;void atualizar();return()=>{vivo.current=false;};},[atualizar]);
 const selecionada=v?.particoes.find(p=>p.particao===particao);
 const intencao=selecionada&&v?planejarEntradaCompetitivaWilddraw({tipo:"oficial",regra:selecionada.regra,idUsuario:conta,situacaoServidor:v}):undefined;
 function treinar(p:ParticaoCompeticaoV2){if(!regraSuportada(p.regra))return;setPartida({sessao:{regras:p.regra,guardar:async()=>true}});}
 async function jogar(){
  if(!selecionada||!intencao||emCurso.current||intencao.acao==="bloqueada"||intencao.acao==="treinar"||!regraSuportada(selecionada.regra))return;
  emCurso.current=true;setOcupado(true);setMsg("");
  try{
   const r=intencao.acao==="solicitar-retomada"?await api.retomar(intencao.idTentativa,intencao.particao,AbortSignal.timeout(15000)):await api.iniciar(edicao,selecionada.particao,AbortSignal.timeout(15000));
   const coord=criarCoordenadorCompeticaoV2({conta,reserva:r,api,repo:repositorioCompeticaoV2,sessaoAtiva:()=>sessaoAtivaEconomiaWilddraw(conta)});
   const prefixo=await coord.abrir();if(!vivo.current)return;setPartida({sessao:{regras:r.regra,prefixo,guardar:coord.guardar,podeAvancar:coord.podeAvancar},coord});
  }catch{if(vivo.current){await atualizar();setMsg("Não foi possível abrir ou retomar. A tentativa existente e a prova local permanecem preservadas.");}}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 if(partida)return <JogoCompetitivo conta={conta} partida={partida} nome={nome} avatar={a} fechar={()=>{setPartida(null);void atualizar();}}/>;
 const bloqueio=intencao?.acao==="bloqueada"?intencao.motivo:null;
 const tema=selecionada&&regraCompeticaoV22Suportada(selecionada.regra);
 const regraFestival=selecionada&&regraCompeticaoV23Suportada(selecionada.regra),festival=regraFestival?temaFestivalWilddraw(regraFestival):null;
 return <section className="fixed inset-0 z-[90] bg-slate-950/95 text-white overflow-y-auto p-4 sm:p-8"><div className="max-w-2xl mx-auto rounded-2xl border border-amber-500/60 bg-[#211813] p-4 sm:p-6 space-y-4">
  <header className="flex items-center justify-between gap-2"><h2 className="font-bold text-xl flex gap-2"><Trophy className="text-amber-300"/> Competição oficial</h2><button disabled={ocupado} className="rounded border border-amber-600 px-3 py-2" onClick={fechar}>Voltar</button></header>
  {msg&&<p role="status" className="rounded bg-[#38291e] p-3 text-sm">{msg}</p>}
  {v&&<>{v.pontosConfirmados!==null&&<p role="status" className="rounded border border-emerald-600 p-3 text-sm text-emerald-200">Pontuação oficial confirmada hoje: {v.pontosConfirmados} pontos.</p>}<h3 className="text-lg text-amber-200">{v.nome}</h3><p className="text-xs flex gap-2"><Shield size={16}/> Kit neutro: equipamentos e talentos da conta não afetam o ranking. Uma tentativa diária, horário de Brasília.</p>
   <div className="flex flex-wrap gap-2">{v.particoes.map(p=><button key={p.particao} aria-pressed={particao===p.particao} onClick={()=>setParticao(p.particao)} disabled={ocupado} className={"rounded border px-4 py-2 "+(particao===p.particao?"border-amber-300 bg-amber-900":"border-amber-800")}>{rotulo[p.regra.dificuldade]}</button>)}</div>
   {selecionada&&<><p className="text-sm text-amber-100">{selecionada.regra.modo==="selo"?"Relicário":"Cerco"} · {PALETA_LIMIAR[selecionada.regra.bioma].nome} · {selecionada.regra.limite} etapas</p>
    {festival&&<article className="rounded-xl border bg-[#302119] p-4 space-y-2" style={{borderColor:festival.cor}}><div className="flex items-center gap-3"><span className="shrink-0"><ArteFichasEventoWilddraw id="ficha-sazonal" edicao={edicao} size={48}/></span><h4 className="font-semibold" style={{color:festival.cor}}>{festival.nome}</h4></div><p className="text-sm italic">{festival.historia}</p><p className="text-sm">{edicao.startsWith("festival-aboboras-")?"Ao libertar um eco derrotando um guardião, marque inimigos próximos por 3 s.":festival.instrucao}</p><p className="text-xs text-amber-200">Regras iguais para todos · Top 5 sazonal · prêmio sem vantagem competitiva.</p></article>}
    {tema&&<div className="rounded-xl border border-amber-800 bg-[#302119] p-3 space-y-2"><h4 className="font-semibold text-amber-200">Regras exclusivas deste mês</h4>{[1,2].map(etapa=>{const t=temaCompeticaoV22Wilddraw(tema,etapa);return <div key={etapa} className="text-sm"><b>{etapa===1?"Etapas ímpares":"Etapas pares"} · {t.nome}</b><p className="text-amber-100/80">Dano {Math.round(t.dano*100)}% · movimento {Math.round(t.movimento*100)}% · vida inimiga {Math.round(t.vidaInimigos*100)}%</p></div>;})}</div>}
    <div className="grid grid-cols-2 gap-2"><button disabled={ocupado||!!bloqueio||!regraSuportada(selecionada.regra)} onClick={()=>void jogar()} className="rounded bg-amber-800 p-3 text-sm font-bold disabled:opacity-40"><Play size={18} className="inline mr-1"/>{intencao?.acao==="solicitar-retomada"?"Retomar desafio":"Jogar oficial"}</button><button disabled={ocupado||!regraSuportada(selecionada.regra)} onClick={()=>treinar(selecionada)} className="rounded border border-amber-600 p-3 text-sm">Treinar sem pontuação</button></div>
    {bloqueio&&<p className="text-xs text-amber-200">{bloqueio==="outra-particao"?"Sua tentativa está em outra dificuldade; selecione a original.":bloqueio==="tentativa-usada"?"Tentativa de hoje já utilizada.":bloqueio==="edicao-encerrada"?"Edição encerrada.":"Não é possível iniciar agora."}</p>}
    <div className="rounded-xl border border-amber-900 p-3"><h4 className="font-semibold text-amber-200">Ranking – {rotulo[selecionada.regra.dificuldade]}</h4><p className="text-xs mb-2">Top {selecionada.topRanking} · participação a partir de {selecionada.minimoParticipacao} pontos</p>
     {selecionada.ranking.length?<ol className="max-h-64 overflow-y-auto">{selecionada.ranking.map(x=><li key={x.posicao} className="flex gap-2 border-t border-amber-900 p-2 text-sm"><b className="w-8">{x.posicao}º</b><span className="flex-1">{x.nome}</span><b>{x.pontos}</b></li>)}</ol>:<p className="text-sm">Nenhuma pontuação verificada nesta categoria.</p>}
    </div></>}
   {!!v.meusPremios.length&&<div className="rounded-xl border border-amber-900 p-3"><h4 className="text-amber-200">Prêmios confirmados</h4>{v.meusPremios.map(p=><p key={p.id} className="text-sm">{p.nome} · {p.raridade} · {p.edicao}</p>)}</div>}
  </>}
  <button disabled={ocupado} onClick={()=>void atualizar()} className="flex items-center gap-1 text-sm underline text-amber-200"><RefreshCw size={16}/> Atualizar ranking</button>
 </div></section>;
}
