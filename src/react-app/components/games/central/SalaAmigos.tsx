import {useEffect,useRef,useState,type ReactNode} from "react";
import {Copy,Play,Users,X} from "lucide-react";
import {compartilharConvite,montarConvite,salaAceitaParaConvite} from "@/react-app/utils/games/convite";
import type {Jogo} from "@/react-app/utils/games/catalogo";
import type {JogadorSala} from "@/react-app/utils/games/sala";
import type {EstadoConexao} from "../rede/ClienteSala";
import SalaPainel from "./SalaPainel";

type Sala = {codigo:string;jogo:string;estado:EstadoConexao;aceita:boolean;jogadores:JogadorSala[]};
interface Props {
  jogo:Jogo;sala:Sala|null;erro:string|null;humanos:number;euJogo:boolean;
  onEuJogo:(v:boolean)=>void;onFechar:()=>void;onTentar:()=>void;onComecar:()=>void;opcoes:ReactNode;
}

/** Fluxo curto: aceita a vaga do anfitrião antes de habilitar convite e início. */
export default function SalaAmigos({jogo,sala,erro,humanos,euJogo,onEuJogo,onFechar,onTentar,onComecar,opcoes}:Props){
  const ref=useRef<HTMLDialogElement>(null),[retorno,setRetorno]=useState("");
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close();},[]);
  const pronta=salaAceitaParaConvite(jogo.id,sala,erro);
  const convite=pronta?montarConvite(window.location.origin,sala.codigo,jogo.nome):null;
  const mensagem=async()=>{
    if(!convite)return;
    const r=await compartilharConvite(convite);
    setRetorno(r==="copiado"?"Convite copiado.":r==="compartilhado"?"Convite compartilhado.":r==="sem-suporte"?"Selecione o link para copiar.":"");
  };
  return <dialog ref={ref} aria-labelledby="sala-amigos-titulo" onCancel={e=>{e.preventDefault();onFechar();}}
    className="fixed m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl border border-cyan-300/30 bg-slate-950 p-4 text-white shadow-2xl backdrop:bg-slate-950/85 sm:p-6">
    <header className="flex items-center justify-between gap-3">
      <h2 id="sala-amigos-titulo" className="flex min-w-0 items-center gap-2 text-xl font-black"><Users className="h-6 w-6 shrink-0 text-cyan-300" aria-hidden/>Jogar com amigos · {jogo.nome}</h2>
      <button type="button" autoFocus onClick={onFechar} aria-label="Cancelar sala de amigos" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10"><X aria-hidden/></button>
    </header>
    {pronta&&convite?<div className="mt-4 space-y-3">
      <SalaPainel codigo={sala.codigo} estado={sala.estado} jogadores={sala.jogadores} euJogo={euJogo} onEuJogo={onEuJogo}/>
      <label className="block text-xs font-bold text-cyan-100">Link para convidar
        <input readOnly value={convite.url} onFocus={e=>e.currentTarget.select()} className="mt-1 w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white"/>
      </label>
      <button type="button" onClick={()=>void mensagem()} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/10 font-bold"><Copy className="h-4 w-4" aria-hidden/>Compartilhar convite</button>
      <p role="status" className="text-sm text-cyan-200">{retorno}</p>
      <details className="rounded-xl border border-white/15 p-3"><summary className="cursor-pointer font-bold">Opções avançadas (opcional)</summary><div className="mt-3">{opcoes}</div></details>
      <button type="button" disabled={!humanos} onClick={onComecar} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 font-black text-slate-950 disabled:opacity-50"><Play aria-hidden/>Começar partida</button>
    </div>:<div className="mt-4 space-y-3">
      <p role={erro?"alert":"status"} className={erro?"text-amber-200":"text-white/80"}>{erro??"Abrindo sala de amigos…"}</p>
      {erro&&<button type="button" onClick={onTentar} className="min-h-11 rounded-xl bg-cyan-300 px-4 font-black text-slate-950">Tentar novamente</button>}
    </div>}
  </dialog>;
}