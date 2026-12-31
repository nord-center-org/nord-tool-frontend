import { useId, type KeyboardEvent, type ReactNode } from "react";
import { ChevronLeft, Gamepad2, HardDrive, Monitor, SlidersHorizontal, Smartphone, Volume2, Wifi } from "lucide-react";

const guia = {
  sistema: ["Sistema", SlidersHorizontal],
  video: ["Vídeo", Monitor],
  audio: ["Áudio", Volume2],
  controles: ["Controles", Gamepad2],
  toque: ["Toque", Smartphone],
  slots: ["Saves", HardDrive],
  rede: ["Rede", Wifi],
} as const;
export type AbaEmulador = keyof typeof guia;

export function AbasEmulador({ abas, ativa, mudar, children }: {
  abas: readonly AbaEmulador[]; ativa: AbaEmulador; mudar(a: AbaEmulador): void; children: ReactNode;
}) {
  const id=useId();
  const mover=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{
    const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;
    const n=e.key==="Home"?0:e.key==="End"?abas.length-1:d?(i+d+abas.length)%abas.length:-1;
    if(n<0)return;
    e.preventDefault();mudar(abas[n]);document.getElementById(id+"-"+abas[n])?.focus();
  };
  return <>
    <div role="tablist" aria-label="Categorias do emulador" className="grid shrink-0 grid-cols-4 gap-1 rounded-xl sm:[grid-template-columns:repeat(auto-fit,minmax(65px,1fr))] border border-white/10 bg-black/25 p-1">
      {abas.map((a,i)=>{ const [titulo,Icone]=guia[a]; return <button type="button" role="tab" key={a}
        id={id+"-"+a} aria-controls={id+"-painel"} aria-selected={ativa===a} tabIndex={ativa===a?0:-1}
        onKeyDown={e=>mover(e,i)} onClick={()=>mudar(a)} className={"flex min-h-10 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] sm:flex-row sm:gap-1 sm:text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 "+(ativa===a?"bg-cyan-300 text-slate-950":"text-slate-300 hover:bg-white/10")}>
        <Icone size={15} aria-hidden />{titulo}
      </button>; })}
    </div>
    <div id={id+"-painel"} role="tabpanel" tabIndex={0} aria-labelledby={id+"-"+ativa} className="space-y-3 outline-none">{children}</div>
  </>;
}

export function VoltarAoJogo({ onClick, children }: {onClick():void;children:ReactNode}) {
  return <button type="button" onClick={onClick} className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-sm font-bold text-slate-200 hover:bg-white/10"><ChevronLeft size={16} aria-hidden />{children}</button>;
}
