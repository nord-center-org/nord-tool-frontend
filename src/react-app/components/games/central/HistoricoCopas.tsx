import {useEffect,useRef,useState} from "react";
import {History,Trophy,X} from "lucide-react";
import {gamesService,type GameCopa} from "@/react-app/services/GamesService";
import {lerRegistrosCopa,lerDetalheCopa,dataCopaLocal} from "@/react-app/utils/games/historicoCopa";
import {nomeJogo} from "@/react-app/utils/games/catalogo";

type Estado={tipo:"carregando"}|{tipo:"erro"}|{tipo:"ok";copas:GameCopa[]};
function Registro({copa}:{copa:GameCopa}){
  const d=lerDetalheCopa(copa);
  return <li className="rounded-xl border border-white/10 bg-white/5 p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0"><p className="font-black text-white">{d?(d.jogo==="mista"?"Copa mista":nomeJogo(d.jogo)):"Copa registrada"}</p><p className="text-xs text-white/60">{dataCopaLocal(copa.dhCriacao)} · {copa.nrRodadas} rodadas</p></div>
      <span className="rounded-xl bg-amber-300/10 px-3 py-2 text-sm font-black text-amber-200" aria-label={`Posição registrada: ${copa.nrColocacao}º lugar`}>{copa.nrColocacao}º lugar</span>
    </div>
    {d?<details className="mt-3 border-t border-white/10 pt-2"><summary className="cursor-pointer text-sm font-bold text-amber-100">Placar geral</summary>
      <ol className="mt-2 space-y-1">{d.classificacao.map(l=><li key={l.vaga} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-2 rounded-lg bg-slate-950/60 p-2 text-sm"><span className={l.posicao===1?"font-black text-amber-300":"font-bold text-white/65"}>{l.posicao}º</span><span className="break-words font-bold">{l.nome}</span><span className="font-black tabular-nums">{l.pontos} pts</span></li>)}</ol>
      {d.jogos.length>0&&<p className="mt-2 text-xs leading-relaxed text-white/70">Ordem: {d.jogos.map(nomeJogo).join(" · ")}</p>}
    </details>:<p className="mt-2 text-xs text-white/65">Detalhes indisponíveis para este registro.</p>}
  </li>;
}
function HistoricoDialogo({fechar}:{fechar:()=>void}){
  const ref=useRef<HTMLDialogElement>(null),[estado,setEstado]=useState<Estado>({tipo:"carregando"}),[tentativa,setTentativa]=useState(0);
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close();},[]);
  useEffect(()=>{const c=new AbortController();gamesService.copas(c.signal).then(r=>{if(c.signal.aborted)return;const copas=lerRegistrosCopa(r);setEstado(copas?{tipo:"ok",copas}:{tipo:"erro"});}).catch(()=>{if(!c.signal.aborted)setEstado({tipo:"erro"});});return()=>c.abort();},[tentativa]);
  return <dialog ref={ref} data-sem-atalho aria-labelledby="historico-copas-titulo" onCancel={e=>{e.preventDefault();fechar();}} className="fixed m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-3xl border border-amber-300/25 bg-slate-950 p-0 text-white shadow-2xl backdrop:bg-black/80">
    <div className="flex max-h-[calc(100dvh-2rem-2px)] min-h-0 flex-col">
    <header className="flex shrink-0 items-start justify-between gap-2 border-b border-white/10 bg-slate-950 p-4 sm:p-6"><div><p className="text-xs font-black tracking-widest text-amber-200">NORD GAMES</p><h2 id="historico-copas-titulo" className="flex items-center gap-2 text-xl font-black"><Trophy className="h-5 w-5 text-amber-300" aria-hidden/>Histórico de Copas</h2><p className="mt-1 text-sm text-white/60">Últimas 20 Copas salvas na sua conta. Resultados locais, sem efeito no ranking competitivo.</p></div><button type="button" autoFocus onClick={fechar} aria-label="Fechar histórico" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10"><X aria-hidden/></button></header>
    <div role="region" aria-label="Copas registradas" className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
    {estado.tipo==="carregando"?<p role="status" className="p-3 text-white/70">Carregando Copas...</p>:estado.tipo==="erro"?<p role="alert" className="rounded-xl bg-white/5 p-3 text-sm text-amber-200">Não foi possível carregar as Copas. <button type="button" className="font-bold underline" onClick={()=>{setEstado({tipo:"carregando"});setTentativa(t=>t+1);}}>Tentar novamente</button></p>:estado.copas.length?<ul className="space-y-3">{estado.copas.map(c=><Registro key={c.id} copa={c}/>)}</ul>:<p className="rounded-xl bg-white/5 p-4 text-sm text-white/70">Você ainda não tem Copas registradas.</p>}
    </div>
    </div>
  </dialog>;
}
export default function HistoricoCopasAcesso(){
  const [aberto,setAberto]=useState(false);
  return <><button type="button" onClick={()=>setAberto(true)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 font-bold text-amber-100 ring-1 ring-amber-300/15"><History className="h-4 w-4" aria-hidden/>Histórico de Copas</button>{aberto&&<HistoricoDialogo fechar={()=>setAberto(false)}/>}</>;
}