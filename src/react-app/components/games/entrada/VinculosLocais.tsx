import {useEffect,useRef,useState} from "react";
import {Gamepad2} from "lucide-react";
import type {VagaJogo} from "../comum/MolduraPartida";
import {atualizarHubLocal,hubLocal} from "./distribuicaoLocal";
import {lerGamepad} from "./entrada";
/** Um controle ambíguo nunca assume sozinho o personagem de quem caiu. A escolha só vale após A nele. */
export default function VinculosLocais({vagas,lobby=false}:{vagas:VagaJogo[];lobby?:boolean}){
  const [pads,setPads]=useState(atualizarHubLocal);
  const [alvo,setAlvo]=useState<string|null>(null);
  const anterior=useRef(new Set<string>());
  const observados=useRef(new Set<string>());
  const confirmando=useRef<{destino:string;controle:string}|null>(null);
  const vagasRef=useRef(vagas);vagasRef.current=vagas;
  const alvoRef=useRef(alvo);alvoRef.current=alvo;
  const ausentes=vagas.flatMap((v,i)=>{
    const tokens=[v.gamepadToken??v.gamepadPrincipal,v.gamepadCompartilhado].filter((t):t is string=>!!t);
    return !v.bot&&v.controle===undefined?tokens.filter(t=>!pads.some(p=>p.token===t)).map(token=>({token,nome:v.nome,indice:i})):[];
  });
  const novos=pads.filter(p=>!p.pendente&&!vagas.some(v=>v.gamepadToken===p.token||v.gamepadPrincipal===p.token||v.gamepadCompartilhado===p.token||(!v.gamepadToken&&v.gamepad===p.index)));
  const pendentes=pads.filter(p=>p.pendente);
  useEffect(()=>{
    const atualizar=()=>{
      const ps=atualizarHubLocal();
      const apertados=new Set(ps.filter(p=>p.pendente&&lerGamepad(p.index)?.a).map(p=>p.token));
      const faltam=vagasRef.current.flatMap(v=>{
        const tokens=[v.gamepadToken??v.gamepadPrincipal,v.gamepadCompartilhado].filter((t):t is string=>!!t);
        return !v.bot&&v.controle===undefined?tokens.filter(t=>!ps.some(p=>p.token===t)):[];
      });
      const destino=alvoRef.current&&faltam.includes(alvoRef.current)?alvoRef.current:faltam.length===1?faltam[0]:null;
      const novosA=[...apertados].filter(t=>observados.current.has(t)&&!anterior.current.has(t));
      // A already held when a device first appears is not a fresh confirmation.
      if(confirmando.current && novosA.some(t=>t!==confirmando.current?.controle))confirmando.current=null;
      else if(!confirmando.current&&destino&&novosA.length===1&&apertados.size===1)confirmando.current={destino,controle:novosA[0]};
      const confirmacao=confirmando.current;
      if(confirmacao&&(!faltam.includes(confirmacao.destino)||!ps.some(p=>p.token===confirmacao.controle&&p.pendente)))confirmando.current=null;
      else if(confirmacao&&!apertados.has(confirmacao.controle)){
        if(hubLocal.reivindicar(confirmacao.destino,confirmacao.controle))setAlvo(null);
        confirmando.current=null;
      }
      anterior.current=apertados;
      observados.current=new Set(ps.filter(p=>p.pendente).map(p=>p.token));
      const agora=atualizarHubLocal();
      setPads(antes=>antes.map(p=>p.token+":"+p.index+":"+p.pendente).join()===agora.map(p=>p.token+":"+p.index+":"+p.pendente).join()?antes:agora);
    };
    const t=setInterval(atualizar,100);window.addEventListener("gamepadconnected",atualizar);window.addEventListener("gamepaddisconnected",atualizar);
    return()=>{clearInterval(t);window.removeEventListener("gamepadconnected",atualizar);window.removeEventListener("gamepaddisconnected",atualizar);};
  },[]);
  const principal=vagas.find(v=>!v.bot&&v.controle===undefined&&v.gamepad===undefined);
  const principalIndex=principal?.gamepadPrincipal
    ?(pads.find(p=>!p.pendente&&p.token===principal.gamepadPrincipal)??pads.find(p=>!p.pendente&&p.token===principal.gamepadCompartilhado))?.index:undefined;
  // Marcador invisível para navegação do menu/pausa, nunca aponta para uma vaga de outro jogador.
  return <div data-nord-p1={principal?.gamepadPrincipal?(principalIndex??"none"):undefined} className={lobby?"ng-central-vinculos text-xs":"pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20 max-w-[min(20rem,75vw)] text-xs"}>
    {(ausentes.length>0||!lobby&&novos.length>0)&&<div role="status" className="rounded-lg bg-slate-950/85 p-2 text-white shadow">
      {ausentes.map(v=><div key={v.token} className="flex flex-wrap items-center gap-1"><Gamepad2 size={14} aria-hidden/><span>{v.nome}: controle desconectado.</span>
        {pendentes.length>0&&ausentes.length>1&&<button type="button" className="pointer-events-auto rounded bg-cyan-300 px-2 py-1 font-bold text-slate-950" onClick={()=>setAlvo(v.token)} aria-pressed={alvo===v.token}>Recuperar vaga {v.indice+1} · {v.token}</button>}</div>)}
      {pendentes.length>0&&ausentes.length>0&&<p>{ausentes.length===1||alvo?"Pressione e solte A no controle que pertence à vaga indicada.":"Escolha a vaga desconectada antes de apertar A no controle."}</p>}
      {!lobby&&novos.length>0&&<p>{novos.length} controle(s) novo(s) aguardando a próxima partida.</p>}
    </div>}
  </div>;
}
