import { lazy, useState, useEffect, Suspense } from "react";
import { type HubProps, HubArqueirosBase } from "./HubArqueirosBase";
import { type CapacidadesWilddraw, consultarCapacidadesWilddraw } from "@/react-app/services/wilddrawCapacidades";
import { artePreparadaWilddraw, prepararArteOfflineWilddraw } from "./prepararOfflineWilddraw";
import { API_BASE } from "@/react-app/config/api";
import { lerSessao } from "@/react-app/utils/sessao";
import { useMetadadosWilddraw } from "./useMetadadosWilddraw";
const CampanhaOficialWilddraw=lazy(()=>import("./CampanhaOficialWilddraw"));
const CompeticaoOficialWilddraw=lazy(()=>import("./CompeticaoOficialWilddraw"));
const DesafioPersonalizadoWilddraw=lazy(()=>import("./PainelDesafioPersonalizadoWilddraw"));
export default function HubArqueiros(p:HubProps){
  const [contaOficial,setContaOficial]=useState<{conta:number;capacidades:CapacidadesWilddraw}|null>(null);
  const [disputa,setDisputa]=useState<{conta:number;edicao:string}|null>(null);
  const [personalizado,setPersonalizado]=useState(false);
  const [retornoEventos,setRetornoEventos]=useState(false);
  const [consulta,setConsulta]=useState<{conta:number;capacidades:CapacidadesWilddraw|null}|null>(null);
  const [arteProntaOffline,setArteProntaOffline]=useState(artePreparadaWilddraw);
  useEffect(()=>{
    let ativo=true;
    const preparar=()=>{void prepararArteOfflineWilddraw().then(ok=>{if(ativo)setArteProntaOffline(ok);});};
    const timer=window.setTimeout(preparar,900);
    window.addEventListener("online",preparar);
    return ()=>{ativo=false;window.clearTimeout(timer);window.removeEventListener("online",preparar);};
  },[]);
  const conta=p.idUsuario;
  useEffect(()=>{
    if(typeof conta!=="number"||!Number.isSafeInteger(conta)||conta<1)return;
    let ativo=true,controle:AbortController|undefined,timer:number|undefined;
    const buscar=()=>{
      controle?.abort();window.clearTimeout(timer);if(!navigator.onLine){if(ativo)setConsulta({conta,capacidades:null});return;}controle=new AbortController();
      const tentativa=controle;
      timer=window.setTimeout(()=>{tentativa.abort();if(ativo)setConsulta({conta,capacidades:null});},8000);
      void consultarCapacidadesWilddraw({base:API_BASE,conta,signal:tentativa.signal,credencial:()=>{
        try{const s=lerSessao(window.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}
      }}).then(capacidades=>{if(ativo&&!tentativa.signal.aborted){window.clearTimeout(timer);setConsulta({conta,capacidades});}});
    };
    const perdeuRede=()=>{controle?.abort();window.clearTimeout(timer);if(ativo)setConsulta({conta,capacidades:null});};
    buscar();window.addEventListener("online",buscar);window.addEventListener("offline",perdeuRede);
    return ()=>{ativo=false;controle?.abort();window.clearTimeout(timer);window.removeEventListener("online",buscar);window.removeEventListener("offline",perdeuRede);};
  },[conta]);
  const capacidades=consulta?.conta===conta?consulta?.capacidades:null;
  const competicao=capacidades?.competicao===true;
  const habilitada=capacidades?.campanha===true;
  const [revisaoMeta,setRevisaoMeta]=useState(0);
  const meta=useMetadadosWilddraw(conta,capacidades?.metadados===true,!p.conectando&&!p.entrada&&contaOficial?.conta!==conta&&disputa?.conta!==conta&&!personalizado,()=>{setRevisaoMeta(n=>n+1);p.aoRestaurarMetadados?.();});
  if(contaOficial&&contaOficial.conta===p.idUsuario)return <Suspense fallback={<p role="status">Abrindo campanha oficial…</p>}><CampanhaOficialWilddraw key={contaOficial.conta} conta={contaOficial.conta} capacidades={contaOficial.capacidades} nome={p.nomeJogador??"Viajante"} avatar={p.avatarJogador} fechar={()=>setContaOficial(null)}/></Suspense>;
  if(disputa&&disputa.conta===p.idUsuario)return <Suspense fallback={<p role="status">Abrindo competição oficial.</p>}><CompeticaoOficialWilddraw key={disputa.edicao} conta={disputa.conta} edicao={disputa.edicao} nome={p.nomeJogador??"Viajante"} avatar={p.avatarJogador} fechar={()=>setDisputa(null)}/></Suspense>;
  if(personalizado)return <Suspense fallback={<p role="status">Abrindo desafio personalizado.</p>}><DesafioPersonalizadoWilddraw key={p.idUsuario??"visitante"} conta={p.idUsuario} nome={p.nomeJogador??"Viajante"} avatar={p.avatarJogador} biomaInicial={p.campanha.bioma} fechar={()=>setPersonalizado(false)}/></Suspense>;
  return <HubArqueirosBase {...p} meta={meta} revisaoMeta={revisaoMeta} arteProntaOffline={arteProntaOffline} comercioOficial={capacidades?.comercio===true} abrirEventos={p.abrirEventos||retornoEventos} abrirPersonalizado={()=>{setRetornoEventos(true);setPersonalizado(true);}} abrirOficial={habilitada?()=>setContaOficial({conta:p.idUsuario!,capacidades:capacidades!}):undefined} abrirCompeticao={competicao?edicao=>setDisputa({conta:p.idUsuario!,edicao}):undefined}/>;
}
