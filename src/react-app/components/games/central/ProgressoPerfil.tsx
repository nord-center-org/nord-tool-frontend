import {useEffect,useState} from "react";
import {Award,Lock,Sparkles} from "lucide-react";
import {gamesService} from "@/react-app/services/GamesService";
import {lerProgressoGames,type ProgressoVisivelGames} from "@/react-app/utils/games/progressoGames";

type Estado={tipo:"carregando"}|{tipo:"erro"}|{tipo:"ok";valor:ProgressoVisivelGames};
/** Monta dentro do perfil vinculado ao titular, que desmonta na troca de conta. */
export default function ProgressoPerfil(){
  const [estado,setEstado]=useState<Estado>({tipo:"carregando"}),[tentativa,setTentativa]=useState(0);
  useEffect(()=>{
    const c=new AbortController();
    gamesService.progresso(c.signal).then(r=>{if(c.signal.aborted)return;const p=lerProgressoGames(r);setEstado(p?{tipo:"ok",valor:p}:{tipo:"erro"});}).catch(()=>{if(!c.signal.aborted)setEstado({tipo:"erro"});});
    return()=>c.abort();
  },[tentativa]);
  return <section aria-labelledby="progresso-games-titulo" className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-400/5 p-3">
    <h3 id="progresso-games-titulo" className="flex items-center gap-2 text-lg font-black"><Sparkles className="h-5 w-5 text-amber-300" aria-hidden/>Progresso geral</h3>
    {estado.tipo==="carregando"?<p role="status" className="mt-2 text-sm text-white/70">Carregando XP e conquistas...</p>:estado.tipo==="erro"?<p role="alert" className="mt-2 text-sm text-amber-100">Progresso global indisponível. <button type="button" className="font-bold underline" onClick={()=>{setEstado({tipo:"carregando"});setTentativa(t=>t+1);}}>Tentar novamente</button></p>:<Conteudo p={estado.valor}/>}
  </section>;
}
function Conteudo({p}:{p:ProgressoVisivelGames}){
  const ganhas=p.conquistas.filter(c=>c.dhCriacao!==null).length;
  return <div className="mt-3 space-y-3">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <p className="text-2xl font-black text-amber-300">Nível {p.nivel.toLocaleString("pt-BR")}</p>
      <p className="text-sm font-bold tabular-nums text-white/80">{p.xp.toLocaleString("pt-BR")} XP total</p>
    </div>
    <div><progress aria-label="XP no nível" max={p.xpProximoNivel} value={p.xpNoNivel} className="block h-3 w-full appearance-none overflow-hidden rounded-full bg-slate-800 [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-amber-300 [&::-moz-progress-bar]:bg-amber-300"/><p className="mt-1 text-xs text-white/70">{p.xpNoNivel} / {p.xpProximoNivel} XP para evolução</p></div>
    <div className="grid grid-cols-2 gap-2 text-sm"><p className="rounded-xl bg-white/5 p-2"><b>{p.totais.partidas.toLocaleString("pt-BR")}</b> partidas</p><p className="rounded-xl bg-white/5 p-2"><b>{p.totais.vitorias.toLocaleString("pt-BR")}</b> vitórias</p></div>
    <details className="rounded-xl border border-white/10 p-3"><summary className="cursor-pointer font-bold">Conquistas · {ganhas}/{p.conquistas.length}</summary><ul className="mt-2 divide-y divide-white/10">{p.conquistas.map(c=><li key={c.cdConquista} className={`flex items-center gap-2 py-2 text-sm ${c.dhCriacao?"text-amber-100":"text-white/50"}`}>{c.dhCriacao?<Award className="h-5 w-5 shrink-0" aria-hidden/>:<Lock className="h-5 w-5 shrink-0" aria-hidden/>}<div className="min-w-0"><p className="break-words font-bold">{c.nmConquista}</p><p className="break-words text-xs">{c.txDescricao}</p><span className="sr-only">{c.dhCriacao?"Conquistada":"Não conquistada"}</span></div></li>)}</ul></details>
    <p className="text-xs text-white/55">XP de exibição. Não altera ranking, equipamentos ou prêmios.</p>
  </div>;
}