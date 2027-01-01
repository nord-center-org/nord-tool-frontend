import {useEffect,useRef,type ReactNode} from "react";
import {Play,Users,X} from "lucide-react";
import {salaAceitaParaConvite} from "@/react-app/utils/games/convite";
import type {Jogo} from "@/react-app/utils/games/catalogo";
import type {JogadorSala} from "@/react-app/utils/games/sala";
import type {EstadoConexao} from "../rede/ClienteSala";
import type {Leitura} from "../rede/latencia";
import SalaPainel from "./SalaPainel";

type Sala = {codigo:string;jogo:string;estado:EstadoConexao;aceita:boolean;jogadores:JogadorSala[]};
interface Props {
  jogo:Jogo;sala:Sala|null;erro:string|null;humanos:number;euJogo:boolean;latencias:readonly Leitura[];
  onEuJogo:(v:boolean)=>void;onFechar:()=>void;onTentar:()=>void;onComecar:()=>void;opcoes:ReactNode;
}
/** Sala curta: só divulga QR ou link após confirmar a vaga no servidor. */
export default function SalaAmigos({jogo,sala,erro,humanos,euJogo,latencias,onEuJogo,onFechar,onTentar,onComecar,opcoes}:Props){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close();},[]);
  const pronta=salaAceitaParaConvite(jogo.id,sala,erro);
  return <dialog ref={ref} aria-labelledby="sala-amigos-titulo" onCancel={e=>{e.preventDefault();onFechar();}}
    className="fixed m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-3xl open:flex open:flex-col border border-cyan-300/30 bg-slate-950 p-4 text-white shadow-2xl backdrop:bg-slate-950/85 sm:p-6">
    <header className="flex shrink-0 items-center justify-between gap-3">
      <h2 id="sala-amigos-titulo" className="flex min-w-0 items-center gap-2 text-xl font-black"><Users className="h-6 w-6 shrink-0 text-cyan-300" aria-hidden/>Jogar com amigos · {jogo.nome}</h2>
      <button type="button" autoFocus onClick={onFechar} aria-label="Cancelar sala de amigos" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10"><X aria-hidden/></button>
    </header>
    {pronta?<div className="mt-4 flex min-h-0 flex-col"><div className="min-h-0 space-y-3 overflow-y-auto pb-2">
      <SalaPainel nomeJogo={jogo.nome} codigo={sala.codigo} estado={sala.estado} aceita={sala.aceita} jogadores={sala.jogadores} latencias={latencias} euJogo={euJogo} onEuJogo={onEuJogo}/>
      <details className="rounded-xl border border-white/15 p-3"><summary className="cursor-pointer font-bold">Opções avançadas (opcional)</summary><div className="mt-3">{opcoes}</div></details></div>
      <footer className="shrink-0 border-t border-white/10 bg-slate-950 pt-2"><button type="button" disabled={!humanos} onClick={onComecar} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 font-black text-slate-950 disabled:opacity-50"><Play aria-hidden/>Começar partida</button></footer>
    </div>:<div className="mt-4 space-y-3">
      <p role={erro?"alert":"status"} className={erro?"text-amber-200":"text-white/80"}>{erro??"Abrindo sala de amigos…"}</p>
      {erro&&<button type="button" onClick={onTentar} className="min-h-11 rounded-xl bg-cyan-300 px-4 font-black text-slate-950">Tentar novamente</button>}
    </div>}
  </dialog>;
}
