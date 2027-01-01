import {useEffect,useRef,useState} from "react";
import {BookOpen,ChevronLeft,ChevronRight,Pause,Play,RotateCcw,X} from "lucide-react";
import "./tutorialCurto.css";
import {lerPerfil} from "../entrada/perfilArena";
import {avancarTutorialCurto,DURACAO_ETAPA_MS,DURACAO_TUTORIAL_MS,etapasTutorialCurto,indiceTutorialCurto,type EtapaTutorial} from "@/react-app/utils/games/tutorialCurto";

function Ilustracao({tipo,animar}:{tipo:EtapaTutorial["ilustra"];animar:boolean}){
  const corrida=["curva","drift","item"].includes(tipo);
  return <div aria-hidden className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
    <svg viewBox="0 0 440 190" className={`block h-auto w-full ${animar?"tutorial-curto-animar":""}`} fill="none">
      <rect width="440" height="190" fill={corrida?"#112f32":"#103a32"}/>
      {corrida?<>
        <path d="M-25 171C85 172 130 123 198 83S325 26 470 38" stroke="#64748b" strokeWidth="106"/>
        <path d="M-25 171C85 172 130 123 198 83S325 26 470 38" stroke="#293c47" strokeWidth="94"/>
        <path d="M-25 171C85 172 130 123 198 83S325 26 470 38" stroke="#cbd5e1" strokeDasharray="16 18" strokeWidth="2"/>
        <g transform={tipo==="curva"?"translate(142 102) rotate(-29)":tipo==="drift"?"translate(208 66) rotate(-48)":"translate(280 42) rotate(-4)"}>
          <g className="tutorial-curto-kart">{tipo==="drift"&&<g className="tutorial-curto-faisca" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round"><path d="m-36 5-26 12M-36 -8-27 -12M-43 17-16 17"/><circle cx="-57" cy="7" r="2" fill="#f59e0b"/></g>}
          <rect x="-23" y="-15" width="46" height="30" rx="8" fill="#e11d48" stroke="#fb7185" strokeWidth="2"/>
          <rect x="-9" y="-10" width="19" height="20" rx="7" fill="#fda4af"/>
          <circle cx="1" cy="0" r="6" fill="#fef3c7"/>
          {[-17,17].flatMap(x=>[-18,12].map(y=><rect key={x+":"+y} x={x-5} y={y} width="10" height="8" rx="3" fill="#0f172a"/>))}
          <path d="M4 -1H17" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></g>
        </g>
        {tipo==="curva"&&<path d="M237 122q35-20 60-24m-15-7 17 6-6 15" stroke="#67e8f9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>}
        {tipo==="item"&&<g transform="translate(345 40)"><rect x="-18" y="-20" width="40" height="40" rx="8" fill="#0891b2" stroke="#a5f3fc" strokeWidth="2"/><text x="2" y="11" fill="white" fontSize="28" textAnchor="middle" fontWeight="bold">?</text></g>}
      </>:<>
        <rect x="37" y="21" width="366" height="148" rx="74" fill="#1a5141" stroke="#306452" strokeWidth="3"/>
        <g transform="translate(189 35) rotate(-5 32 52)"><rect width="64" height="104" rx="10" fill="#f8fafc"/><rect x="5" y="5" width="54" height="94" rx="8" fill="#dc2626"/><text x="32" y="65" fill="white" fontSize="38" fontWeight="bold" textAnchor="middle">5</text></g>
        {tipo==="carta"&&<g transform="translate(110 71) rotate(-12 30 45)"><g className="tutorial-curto-carta"><rect width="60" height="90" rx="9" fill="#fff" stroke="#fde68a" strokeWidth="3"/><rect x="5" y="5" width="50" height="80" rx="6" fill="#2563eb"/><text x="30" y="58" fontWeight="bold" fontSize="36" textAnchor="middle" fill="#fff">5</text></g></g>}
        {tipo==="compra"&&<g transform="translate(278 54)"><g className="tutorial-curto-carta"><rect width="57" height="90" rx="8" fill="#172554" stroke="#e2e8f0" strokeWidth="2"/><path d="m28 20 20 25-20 25-20-25Z" fill="#22d3ee"/><text x="28" y="54" textAnchor="middle" fill="#0f172a" fontWeight="bold" fontSize="24">+</text></g></g>}
        {tipo==="ultima"&&<g transform="translate(275 68)"><g className="tutorial-curto-ultima"><rect width="107" height="50" rx="12" fill="#fbbf24"/><text x="54" y="31" fontWeight="bold" fontSize="17" textAnchor="middle" fill="#422006">ÚLTIMA!</text></g></g>}
        <path d="M172 120q12-18 29-26m-1 14 3-16-16 1" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round"/>
      </>}
    </svg>
    <div className={`absolute bottom-3 left-3 rounded-lg border border-white/15 bg-slate-950/85 px-3 py-1.5 text-xs font-black text-cyan-200 ${animar?"motion-safe:animate-pulse":""}`}>{corrida?"EXEMPLO DE CORRIDA":"EXEMPLO DE MESA"}</div>
  </div>;
}

function TutorialCurto({jogo,fechar,reduzirLocal}:{jogo:string;fechar:()=>void;reduzirLocal:boolean}){
  const etapas=etapasTutorialCurto(jogo),ref=useRef<HTMLDialogElement>(null);
  const [reduzirSO,setReduzirSO]=useState(()=>window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false);
  const reduzir=reduzirSO||reduzirLocal;
  const [pausado,setPausado]=useState(reduzir),[tempo,setTempo]=useState(0),[visivel,setVisivel]=useState(!document.hidden);
  const i=indiceTutorialCurto(tempo),e=etapas[i],fim=tempo>=DURACAO_TUTORIAL_MS;
  useEffect(()=>{
    const d=ref.current;d?.showModal();
    const mq=window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const movimento=()=>{setReduzirSO(!!mq?.matches);if(mq?.matches)setPausado(true);};
    const aba=()=>setVisivel(!document.hidden);
    if(mq?.addEventListener)mq.addEventListener("change",movimento);else mq?.addListener?.(movimento);document.addEventListener("visibilitychange",aba);
    return()=>{d?.close();if(mq?.removeEventListener)mq.removeEventListener("change",movimento);else mq?.removeListener?.(movimento);document.removeEventListener("visibilitychange",aba);};
  },[]);
  useEffect(()=>{if(reduzirLocal)setPausado(true);},[reduzirLocal]);
  useEffect(()=>{
    if(pausado||fim||!visivel)return;
    let anterior=performance.now();
    const timer=window.setInterval(()=>{const agora=performance.now(),delta=agora-anterior;anterior=agora;setTempo(t=>avancarTutorialCurto(t,delta,!document.hidden));},100);
    return()=>window.clearInterval(timer);
  },[pausado,fim,visivel]);
  const ir=(n:number)=>{setTempo(Math.min(2,Math.max(0,n))*DURACAO_ETAPA_MS);};
  return <dialog ref={ref} data-sem-atalho data-tutorial-curto aria-labelledby="tutorial-curto-titulo" onCancel={ev=>{ev.preventDefault();fechar();}}
    className="tutorial-curto-dialog fixed m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-hidden open:flex open:flex-col rounded-3xl border border-cyan-400/25 bg-slate-950 p-4 text-white shadow-2xl backdrop:bg-black/80 sm:p-6">
    <header className="flex shrink-0 items-center justify-between gap-2"><div><p className="text-xs font-black tracking-widest text-cyan-200">COMANDOS EM 15 SEGUNDOS</p><h2 id="tutorial-curto-titulo" className="text-xl font-black">{jogo==="kart"?"Nord Kart":"Four Colors"}</h2></div>
      <button type="button" autoFocus onClick={fechar} aria-label="Fechar tutorial" className="grid h-11 w-11 place-items-center rounded-xl bg-white/10"><X aria-hidden/></button></header>
    <div className="mt-3 flex shrink-0 items-center gap-2" aria-label="Progresso do tutorial">{etapas.map((item,k)=><button key={item.titulo} type="button" onClick={()=>ir(k)} aria-current={k===i?"step":undefined} aria-label={"Ir para "+item.titulo} className="h-7 flex-1 rounded-lg bg-slate-800 p-1.5"><span className="block h-full rounded-md bg-cyan-300" style={{width:Math.max(0,Math.min(100,(tempo-k*DURACAO_ETAPA_MS)/DURACAO_ETAPA_MS*100))+"%"}}/></button>)}</div>
    <div className="tutorial-curto-conteudo mt-3 min-h-0 overflow-y-auto"><div className="tutorial-curto-arte"><Ilustracao tipo={e.ilustra} animar={!reduzir&&!pausado&&!fim&&visivel}/></div>
    <div className="tutorial-curto-dados"><div className="min-h-[85px]" aria-live="polite"><p className="text-xs font-bold text-white/60">ETAPA {i+1} / 3</p><h3 className="text-lg font-black">{e.titulo}</h3><p className="text-sm leading-snug text-white/80">{e.instrucao}</p></div>
    <div className="mt-2 grid grid-cols-2 gap-2 text-sm"><div className="rounded-xl bg-white/5 p-3"><p className="text-[11px] font-bold text-cyan-200">Teclas padrão</p><p className="font-black">{e.teclado}</p></div><div className="rounded-xl bg-white/5 p-3"><p className="text-[11px] font-bold text-cyan-200">Controle / toque</p><p className="font-black">{e.controle}</p></div></div></div></div>
    <div className="mt-4 flex shrink-0 flex-wrap items-center gap-2 text-sm">
      <button type="button" disabled={!i} onClick={()=>ir(i-1)} aria-label="Etapa anterior" className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 disabled:opacity-35"><ChevronLeft aria-hidden/></button>
      {fim?<button type="button" onClick={()=>{setTempo(0);setPausado(reduzir);}} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 font-bold"><RotateCcw className="h-4 w-4" aria-hidden/>Repetir</button>:<button type="button" onClick={()=>setPausado(!pausado)} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 font-bold">{pausado?<Play className="h-4 w-4" aria-hidden/>:<Pause className="h-4 w-4" aria-hidden/>}{pausado?"Reproduzir":"Pausar"}</button>}
      <button type="button" disabled={i===2} onClick={()=>ir(i+1)} aria-label="Próxima etapa" className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 disabled:opacity-35"><ChevronRight aria-hidden/></button>
      <button type="button" onClick={fechar} className="min-h-11 flex-1 rounded-xl bg-cyan-300 px-3 font-black text-slate-950">{fim?"Entendi":"Pular"}</button>
    </div>
  </dialog>;
}
export default function TutorialCurtoAcesso({jogo,compacto=false,conta,reduzirMovimento}:{jogo:string;compacto?:boolean;conta?:number|string;reduzirMovimento?:boolean}){
  const [aberto,setAberto]=useState(false),[reduzirLocal,setReduzirLocal]=useState(false);
  const abrir=()=>{let preferencia=reduzirMovimento??false;try{if(reduzirMovimento===undefined)preferencia=lerPerfil(localStorage,conta).reduzirMovimento;}catch{/* armazenamento indisponível */}setReduzirLocal(preferencia);setAberto(true);};
  if(!etapasTutorialCurto(jogo).length)return null;
  return <><button type="button" onClick={abrir} aria-label="Tutorial de 15 segundos" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-slate-950/90 px-3 text-sm font-bold text-cyan-100 ring-1 ring-white/20"><BookOpen className="h-5 w-5" aria-hidden/>{!compacto&&"Tutorial · 15 s"}</button>{aberto&&<TutorialCurto key={jogo} jogo={jogo} reduzirLocal={reduzirLocal||!!reduzirMovimento} fechar={()=>setAberto(false)}/>}</>;
}
