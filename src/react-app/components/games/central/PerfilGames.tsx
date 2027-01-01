import {useEffect,useMemo,useRef,useState} from "react";
import {Gamepad2,Medal,Pencil,Trophy,X} from "lucide-react";
import {Link} from "react-router";
import {FUNDOS} from "@/react-app/utils/avatar";
import {JOGOS_DA_VITRINE} from "@/react-app/utils/games/catalogo";
import {gamesService} from "@/react-app/services/GamesService";
import {totaisPerfilGames,type AvatarContaGames,type TotaisPerfilGames} from "@/react-app/utils/games/perfilGames";
import AvatarCorpo from "./AvatarCorpo";
import ProgressoPerfil from "./ProgressoPerfil";
import {avatarDaVaga} from "./sprites";

const JOGOS_PERFIL=JOGOS_DA_VITRINE.filter(j=>j.disponivel);
type Consulta={jogo:string;estado:"ok";totais:TotaisPerfilGames}|{jogo:string;estado:"erro"};
function PerfilDialogo({nome,avatar,fechar}:{nome:string;avatar:AvatarContaGames;fechar:()=>void}){
  const ref=useRef<HTMLDialogElement>(null),[jogo,setJogo]=useState(JOGOS_PERFIL[0]?.id??""),[consulta,setConsulta]=useState<Consulta|null>(null),[tentativa,setTentativa]=useState(0);
  const config=useMemo(()=>avatarDaVaga(0,avatar),[avatar]);
  const estado=consulta?.jogo===jogo?consulta:null;
  useEffect(()=>{const dialogo=ref.current;dialogo?.showModal();return()=>dialogo?.close();},[]);
  useEffect(()=>{
    if(!jogo)return;
    const ctrl=new AbortController();
    gamesService.resumo(jogo,ctrl.signal).then(r=>{if(ctrl.signal.aborted)return;const t=totaisPerfilGames(r);setConsulta(t?{jogo,estado:"ok",totais:t}:{jogo,estado:"erro"});})
      .catch(()=>{if(!ctrl.signal.aborted)setConsulta({jogo,estado:"erro"});});
    return()=>ctrl.abort();
  },[jogo,tentativa]);
  const mudar=(novo:string)=>{setConsulta(null);setJogo(novo);};
  return <dialog ref={ref} data-sem-atalho aria-labelledby="perfil-games-titulo" onCancel={e=>{e.preventDefault();fechar();}} className="fixed m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-cyan-300/30 bg-slate-950 p-4 text-white shadow-2xl backdrop:bg-black/80 sm:p-6">
    <header className="flex items-start justify-between gap-2"><div><p className="text-xs font-black tracking-widest text-cyan-200">NORD GAMES</p><h2 id="perfil-games-titulo" className="text-2xl font-black">Meu perfil</h2></div><button type="button" autoFocus onClick={fechar} aria-label="Fechar perfil" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10"><X aria-hidden/></button></header>
    <section className="mt-4 grid grid-cols-[116px_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="grid min-h-36 place-items-end justify-center rounded-xl" style={{background:`radial-gradient(ellipse at bottom,${FUNDOS[config.fundo]} 0%,#1e293b 80%)`}}><AvatarCorpo config={config} altura={132} rotulo="Avatar da minha conta"/></div>
      <div className="min-w-0"><p className="break-words text-xl font-black leading-tight">{nome}</p><p className="mt-2 flex items-center gap-2 text-sm text-white/70"><span aria-hidden className="h-5 w-5 shrink-0 rounded-full border border-white/30" style={{background:FUNDOS[config.fundo]}}/>Cor: {config.fundo}</p><Link onClick={fechar} to="/conta/avatar" className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white/10 px-3 text-sm font-bold text-cyan-100"><Pencil className="h-4 w-4" aria-hidden/>Editar avatar</Link><p className="mt-2 text-xs text-white/55">Identidade da sua conta NordTool.</p></div>
    </section>
    <ProgressoPerfil/>
    <section aria-labelledby="stats-perfil" className="mt-5 space-y-3">
      <h3 id="stats-perfil" className="flex items-center gap-2 text-lg font-black"><Trophy className="h-5 w-5 text-amber-300" aria-hidden/>Vitórias por jogo</h3>
      <label className="block text-xs font-bold text-white/70">Escolher jogo<select value={jogo} onChange={e=>mudar(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-white/15 bg-slate-900 px-3 text-sm font-bold text-white">{JOGOS_PERFIL.map(j=><option key={j.id} value={j.id}>{j.nome}</option>)}</select></label>
      {!estado?<p role="status" className="rounded-xl bg-white/5 p-4 text-sm text-white/70">Carregando estatísticas...</p>:estado.estado==="erro"?<div role="alert" className="rounded-xl bg-white/5 p-4 text-sm text-amber-100">Estatísticas indisponíveis. <button type="button" onClick={()=>{setConsulta(null);setTentativa(t=>t+1);}} className="font-bold underline">Tentar novamente</button></div>:<dl className="grid grid-cols-3 gap-2 text-center">
        {[{titulo:"Vitórias",valor:estado.totais.vitorias,icone:Trophy},{titulo:"Partidas",valor:estado.totais.partidas,icone:Gamepad2},{titulo:"Recorde",valor:estado.totais.recorde,icone:Medal}].map(({titulo,valor,icone:Icone})=><div key={titulo} className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-2 sm:p-3"><Icone className="mx-auto h-5 w-5 text-cyan-200" aria-hidden/><dt className="mt-1 text-xs font-bold text-white/70">{titulo}</dt><dd className="break-all text-xl font-black tabular-nums">{valor.toLocaleString("pt-BR")}</dd></div>)}
      </dl>}
    </section>
  </dialog>;
}
/** O key do titular é fornecido pela central; mudança de conta desmonta toda consulta/dialogo. */
export default function PerfilGames({nome,avatar}:{nome:string;avatar:AvatarContaGames}){
  const [aberto,setAberto]=useState(false),config=useMemo(()=>avatarDaVaga(0,avatar),[avatar]);
  return <><button type="button" onClick={()=>setAberto(true)} aria-label="Meu perfil Nord Games" className="flex min-w-0 items-end gap-2 rounded-2xl bg-white/5 px-3 pt-1 text-left ring-1 ring-white/10 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-cyan-300"><AvatarCorpo config={config} altura={48}/><span className="max-w-36 pb-2 text-sm font-black"><span className="block truncate">{nome}</span><span className="block text-[10px] font-bold text-cyan-200">Meu perfil</span></span></button>{aberto&&<PerfilDialogo nome={nome} avatar={avatar} fechar={()=>setAberto(false)}/>}</>;
}