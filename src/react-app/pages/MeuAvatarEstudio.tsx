import {useState,type ReactNode} from "react";
import {Link} from "react-router";
import {ArrowLeft,LayoutGrid,RotateCcw,Shuffle,Smile} from "lucide-react";
import AvatarPalco,{type LuzAvatar3D,type VistaAvatar3D} from "@/react-app/components/avatar/AvatarPalco";
import {valorMedidaCorpo,type MedidasCorpo} from "@/react-app/components/avatar/corpoHumano";
import PreviaFlutuanteAvatar from "@/react-app/components/avatar/PreviaFlutuanteAvatar";
import {ANIMACOES_AVATAR,type AnimacaoAvatar} from "@/react-app/components/avatar/animacaoAvatar";
import OpcoesGeradasAvatar from "@/react-app/components/avatar/OpcoesGeradasAvatar";
import {
  CONFIG_BASE_AVATAR,CORES_CABELO,CORES_PELE_BASE,CORES_ROUPA_BASE,CORTES_BASE,FUNDOS_BASE,
  gerarBaseAvatar,gerarOpcoesAvatar,lerConfigBaseAvatar,type ConfigBaseAvatar,
} from "@/react-app/components/avatar/configBaseAvatar";
import {CORES_CABELO_FANTASIA,CORPOS_PRONTOS,GRUPOS_BAIXO,GRUPOS_CIMA,GRUPOS_CORTE,PARTES_EDITOR,SLIDERS_SECAO,nomeOpcao,type ParteEditor} from "@/react-app/components/avatar/opcoesEditorAvatar";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import {useAuth} from "@/react-app/hooks/useAuth";
import {BATONS_ESTUDIO,CAMPOS_CORPO,CONJUNTOS_ESTILO,CORES_CALCADO,PROPORCOES_ESTUDIO,ROUPAS_ESTUDIO,ROTULOS_BAIXO,ROTULOS_CALCA,
  ROTULOS_CALCADO,ROTULOS_CIMA,ROTULOS_ESTAMPA,ROTULOS_ROUPA,ROTULOS_TECIDO,TECIDOS,pecasAvatar,type CampoProporcao} from "@/react-app/utils/avatarEstudio";
import { ACESSORIOS, BARBAS, BOCAS, CORES_CAPACETE, DETALHES, ENFEITES, FORMATOS_OLHOS, FUNCOES, OLHOS, SOBRANCELHAS, TRACOS } from "@/react-app/utils/avatar";
import { CALCADOS, CORES_CALCA, CORES_OLHOS, ESTAMPAS } from "@/react-app/utils/avatarEstudio";

const travasRotulos={rosto:"Rosto",cabelo:"Cabelo",roupa:"Corpo e roupa"} as const;
const nomes=new Proxy({} as Record<string,string>,{get:(_,k)=>typeof k==="string"?nomeOpcao(k):undefined});
const ACESSORIOS_ROSTO=["oculos","oculosSol","oculosSeguranca","mascara","brinco","lapis","protetorAuricular"] as const;
const um=<K,>(lista:readonly K[])=>lista[Math.floor(Math.random()*lista.length)];
type Angulo="frente"|"tres"|"perfil"|"costas";
const botao="min-h-10 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 aria-pressed:border-teal-800 aria-pressed:bg-teal-50 aria-pressed:text-teal-900";
const serializar=(c:ConfigBaseAvatar)=>JSON.stringify(lerConfigBaseAvatar(JSON.stringify(c)));

export default function MeuAvatarEstudio(){
  const {usuario}=useAuth();
  if(!usuario)return <p className="m-8 text-sm text-slate-600">Carregando o Estúdio 3D…</p>;
  return <Estudio key={usuario.id} conta={usuario.id} nome={usuario.nome}/>;
}
function Estudio({conta,nome}:{conta:number;nome:string}){
  const chave="nord-avatar-estudio-blender-v2:"+conta;
  const [salvo,setSalvo]=useState(()=>{
    try{return lerConfigBaseAvatar(localStorage.getItem(chave));}catch{return CONFIG_BASE_AVATAR;}
  });
  const [config,setConfig]=useState(salvo);
  const [historico,setHistorico]=useState<ConfigBaseAvatar[]>([]);
  const [aba,setAba]=useState<ParteEditor>("corpo");
  const [secoes,setSecoes]=useState<Record<string,string>>({});
  const [vista,setVista]=useState<VistaAvatar3D>("corpo");
  const [bracosLevantados,setBracosLevantados]=useState(false);
  const [animacao,setAnimacao]=useState<AnimacaoAvatar|undefined>();
  const [angulo,setAngulo]=useState<Angulo|null>("tres");
  const [luz,setLuz]=useState<LuzAvatar3D>("neutra");
  const [reenquadrar,setReenquadrar]=useState(0);
  const [travas,setTravas]=useState({rosto:false,cabelo:false,roupa:false});
  const [opcoes,setOpcoes]=useState<ConfigBaseAvatar[]|null>(null);
  const [status,setStatus]=useState<{erro:boolean;texto:string}|null>(null);
  const alterado=serializar(config)!==serializar(salvo);
  const mudar=(p:Partial<ConfigBaseAvatar>)=>{
    const novo={...config,...p};
    if(serializar(novo)===serializar(config))return;
    setHistorico(h=>[...h.slice(-29),config]);setConfig(novo);setStatus(null);
  };
  const desfazer=()=>{
    const anterior=historico.at(-1);
    if(!anterior)return;
    setConfig(anterior);setHistorico(h=>h.slice(0,-1));setStatus(null);
  };
  const salvar=()=>{
    try{
      localStorage.setItem(chave,serializar(config));setSalvo(config);
      setStatus({erro:false,texto:"Avatar salvo neste navegador."});
    }catch{setStatus({erro:true,texto:"Não consegui salvar neste navegador."});}
  };
  const escolhas=<K extends string,>(lista:readonly K[], atual:K|undefined, alterar:(k:K|undefined)=>void, rotulos:Record<string,string>=nomes, nenhum?:string)=>
    <div className="flex flex-wrap gap-2">
      {nenhum&&<button type="button" onClick={()=>alterar(undefined)} aria-pressed={atual===undefined} className={botao}>{nenhum}</button>}
      {lista.map(k=><button key={k} type="button" onClick={()=>alterar(k)} aria-pressed={k===atual} className={botao}>{rotulos[k]??k}</button>)}
    </div>;
  const aparencia=<K extends keyof ConfigBaseAvatar["aparencia"],>(k:K,v:ConfigBaseAvatar["aparencia"][K])=>{
    mudar({aparencia:{...config.aparencia,[k]:v}});
  };
  const vestido=pecasAvatar(config.aparencia);
  const sliders=(campos:readonly CampoProporcao[])=><div className="grid gap-4 sm:grid-cols-2">{campos.map(k=>{
    const doCorpo=(CAMPOS_CORPO as readonly string[]).includes(k);
    const valor=doCorpo?valorMedidaCorpo(config.medidas,k as keyof MedidasCorpo,config.aparencia.tracos):config.medidas[k]??50;
    // O busto só existe na parte feminina da mistura.
    if(k==="busto"&&valorMedidaCorpo(config.medidas,"genero",config.aparencia.tracos)>=90)return null;
    return <label key={k} className="block min-w-0 text-sm font-semibold text-slate-700">
      <span className="flex justify-between gap-2">{PROPORCOES_ESTUDIO[k]} <output className="tabular-nums text-slate-500">{valor}</output></span>
      <input type="range" min={0} max={100} value={valor} aria-label={PROPORCOES_ESTUDIO[k]} className="mt-1 h-8 w-full accent-teal-700"
        onChange={e=>mudar({medidas:{...config.medidas,[k]:Number(e.target.value)}})}/>
    </label>;
  })}</div>;
  const cabecalhos=(rotulo:string,filhos:ReactNode)=><div><h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">{rotulo}</h4>{filhos}</div>;
  const grupos=<K extends string,>(lista:{rotulo:string;itens:readonly K[]}[],todos:readonly K[],atual:K|undefined,alterar:(k:K|undefined)=>void,rotulos:Record<string,string>=nomes,nenhum?:string)=>{
    const vistos=new Set(lista.flatMap(g=>g.itens));
    const outros=todos.filter(k=>!vistos.has(k));
    return <div className="space-y-3">
      {nenhum&&escolhas([] as K[],atual,alterar,rotulos,nenhum)}
      {[...lista.map(g=>({rotulo:g.rotulo,itens:g.itens.filter(k=>todos.includes(k))})),...(outros.length?[{rotulo:"Outros",itens:outros}]:[])]
        .filter(g=>g.itens.length).map(g=><div key={g.rotulo}>{cabecalhos(g.rotulo,escolhas(g.itens,atual,alterar,rotulos))}</div>)}
    </div>;
  };
  const amostras=<K extends string,>(cores:Record<K,string>,atual:K|undefined,onChange:(k:K)=>void,titulo:string,chaves=Object.keys(cores) as K[],rotulos:Record<string,string>=nomes)=>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-2">
      {chaves.filter(k=>cores[k]).map(k=><button key={k} type="button" aria-label={titulo+": "+(rotulos[k]??k)} aria-pressed={k===atual} onClick={()=>onChange(k)}
        className="flex flex-col items-center gap-1 rounded-xl p-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 aria-pressed:bg-teal-50 aria-pressed:text-teal-900">
        <span className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-slate-200" style={{background:cores[k]}}/>
        <span className="line-clamp-2 text-center leading-tight">{rotulos[k]??k}</span></button>)}
    </div>;
  const sortearSecao=(chave:string)=>{
    const ap={...config.aparencia};
    const sliders=SLIDERS_SECAO[chave];
    if(sliders){
      const medidas={...config.medidas};
      for(const k of sliders)if(k!=="genero")medidas[k]=Math.round(20+Math.random()*60);
      mudar({medidas});return;
    }
    switch(chave){
      case "corpo:prontos":mudar({medidas:{...config.medidas,...um(CORPOS_PRONTOS).medidas}});return;
      case "rosto:pele":mudar({pele:um(Object.keys(CORES_PELE_BASE) as ConfigBaseAvatar["pele"][])});return;
      case "rosto:sobrancelhas":ap.sobrancelha=um(SOBRANCELHAS);break;
      case "rosto:expressoes":ap.olhos=um(OLHOS);ap.boca=um(BOCAS);break;
      case "cabelo:corte":mudar({cabelo:um(CORTES_BASE.filter(k=>k!=="careca"))});return;
      case "cabelo:cor":mudar({corCabelo:um(Object.keys(CORES_CABELO) as ConfigBaseAvatar["corCabelo"][])});return;
      case "cabelo:barba":ap.barba=um(BARBAS);break;
      case "roupa:looks":{const v=um(ROUPAS_ESTUDIO);const c=CONJUNTOS_ESTILO[v];Object.assign(ap,{estiloRoupa:v,pecaCima:c.cima,pecaBaixo:c.baixo});break;}
      case "roupa:cima":ap.pecaCima=um(GRUPOS_CIMA.flatMap(g=>g.itens));ap.estampa=Math.random()<.5?"lisa":um(ESTAMPAS);ap.tecidoCima="padrao";
        mudar({aparencia:ap,roupa:um(Object.keys(CORES_ROUPA_BASE) as ConfigBaseAvatar["roupa"][])});return;
      case "roupa:baixo":ap.pecaBaixo=um(GRUPOS_BAIXO.flatMap(g=>g.itens));ap.corCalca=um(Object.keys(CORES_CALCA) as (keyof typeof CORES_CALCA)[]);break;
      case "roupa:calcados":ap.calcado=um(CALCADOS.filter(k=>k!=="padrao"));ap.corCalcado=um(Object.keys(CORES_CALCADO) as (keyof typeof CORES_CALCADO)[]);break;
      case "acessorios:rosto":ap.acessorio=Math.random()<.3?undefined:um(ACESSORIOS_ROSTO);break;
      case "acessorios:enfeites":ap.enfeite=um(ENFEITES);break;
      case "acessorios:obra":ap.funcao=um(Object.keys(FUNCOES) as (keyof typeof FUNCOES)[]);break;
      case "cena:fundo":mudar({fundo:um(Object.keys(FUNDOS_BASE) as ConfigBaseAvatar["fundo"][])});return;
      default:{const formatos=chave==="rosto:olhos";if(formatos){ap.formatoOlhos=um(FORMATOS_OLHOS);ap.corOlhos=um(Object.keys(CORES_OLHOS) as (keyof typeof CORES_OLHOS)[]);}}
    }
    mudar({aparencia:ap});
  };
  const conteudo=(chave:string):ReactNode=>{
    const sl=SLIDERS_SECAO[chave];
    switch(chave){
      case "corpo:prontos":return <>
        <p className="text-xs text-slate-500">Um ponto de partida. Depois ajuste cada medida em Forma e Físico.</p>
        <div className="flex flex-wrap gap-2">{CORPOS_PRONTOS.map(c=><button key={c.chave} type="button" className={botao} onClick={()=>mudar({medidas:{...config.medidas,...c.medidas}})}>{c.rotulo}</button>)}</div>
      </>;
      case "corpo:forma":case "corpo:fisico":return sliders(sl);
      case "rosto:formato":return <>
        {cabecalhos("Traços",escolhas(TRACOS,config.aparencia.tracos,v=>aparencia("tracos",v),nomes,"Da base"))}
        {sliders(sl)}
      </>;
      case "rosto:pele":return <>
        {cabecalhos("Tom de pele",amostras(CORES_PELE_BASE,config.pele,pele=>mudar({pele}),"Pele"))}
        {cabecalhos("Detalhes da pele",escolhas(DETALHES.filter(k=>k!=="nenhum"),config.aparencia.detalhe,v=>aparencia("detalhe",v),nomes,"Sem detalhes"))}
      </>;
      case "rosto:olhos":return <>
        {cabecalhos("Formato",escolhas(FORMATOS_OLHOS,config.aparencia.formatoOlhos,v=>aparencia("formatoOlhos",v),nomes,"Da base"))}
        {cabecalhos("Cor",<><button type="button" className={botao+" mb-2"} aria-pressed={!config.aparencia.corOlhos} onClick={()=>aparencia("corOlhos",undefined)}>Da base</button>
          {amostras(CORES_OLHOS,config.aparencia.corOlhos,cor=>aparencia("corOlhos",cor),"Olhos")}</>)}
        {sliders(sl)}
      </>;
      case "rosto:sobrancelhas":return escolhas(SOBRANCELHAS,config.aparencia.sobrancelha,v=>aparencia("sobrancelha",v),nomes,"Da base");
      case "rosto:boca":return <>
        {sliders(sl)}
        {cabecalhos("Boca",escolhas(BOCAS,config.aparencia.boca,v=>aparencia("boca",v),nomes,"Da base"))}
        {cabecalhos("Batom",<>{escolhas([] as string[],config.aparencia.batom==="nenhum"?undefined:config.aparencia.batom,()=>aparencia("batom",undefined),nomes,"Sem batom")}
          <div className="mt-2">{amostras(BATONS_ESTUDIO,config.aparencia.batom,v=>aparencia("batom",v),"Batom")}</div></>)}
      </>;
      case "rosto:expressoes":return <>
        {cabecalhos("Expressões automáticas",<div className="space-y-2">
          <p className="text-xs text-slate-500">Com elas ligadas, o rosto troca de expressão sozinho de tempos em tempos (sorriso, surpresa, pensativo) e pisca, como uma pessoa de verdade.</p>
          {escolhas(["sim","nao"] as const,config.aparencia.expressoesVivas==="nao"?"nao":"sim",v=>aparencia("expressoesVivas",v==="nao"?"nao":undefined),{sim:"Ligadas",nao:"Desligadas"})}
        </div>)}
        {cabecalhos("Olhar de base",escolhas(OLHOS,config.aparencia.olhos,v=>aparencia("olhos",v),nomes,"Da base"))}
      </>;
      case "cabelo:corte":return grupos(GRUPOS_CORTE,CORTES_BASE,config.cabelo,v=>mudar({cabelo:v??"careca"}));
      case "cabelo:cor":{
        const todas=Object.keys(CORES_CABELO) as ConfigBaseAvatar["corCabelo"][];
        const fantasia=new Set<string>(CORES_CABELO_FANTASIA);
        return config.cabelo==="careca"&&!config.aparencia.barba?<p className="text-sm text-slate-500">Escolha um corte ou uma barba para ver a cor.</p>:<>
          {cabecalhos("Naturais",amostras(CORES_CABELO,config.corCabelo,corCabelo=>mudar({corCabelo}),"Cabelo",todas.filter(k=>!fantasia.has(k))))}
          {cabecalhos("Fantasia",amostras(CORES_CABELO,config.corCabelo,corCabelo=>mudar({corCabelo}),"Cabelo",todas.filter(k=>fantasia.has(k))))}
        </>;
      }
      case "cabelo:barba":return escolhas(BARBAS.filter(k=>k!=="nenhuma"),config.aparencia.barba,v=>aparencia("barba",v),nomes,"Sem barba");
      case "roupa:looks":return <>
        <p className="text-xs text-slate-500">Um atalho que veste as duas partes de uma vez. Depois troque peça por peça.</p>
        {escolhas(ROUPAS_ESTUDIO,config.aparencia.estiloRoupa,v=>{
          const conjunto=v?CONJUNTOS_ESTILO[v]:undefined;
          mudar({aparencia:{...config.aparencia,estiloRoupa:v,pecaCima:conjunto?.cima,pecaBaixo:conjunto?.baixo,colete:v==="obra"?true:undefined}});
        },ROTULOS_ROUPA,"Sem roupa")}
      </>;
      case "roupa:cima":return <>
        {grupos(GRUPOS_CIMA,GRUPOS_CIMA.flatMap(g=>g.itens),vestido.cima,v=>mudar({aparencia:{...config.aparencia,pecaCima:v,estiloRoupa:config.aparencia.estiloRoupa??(v?"casual":undefined)}}),ROTULOS_CIMA)}
        {vestido.cima&&<>
          {cabecalhos("Cor",amostras(CORES_ROUPA_BASE,config.roupa,roupa=>mudar({roupa}),"Parte de cima"))}
          {cabecalhos("Tecido",escolhas(TECIDOS,config.aparencia.tecidoCima??"padrao",v=>aparencia("tecidoCima",v==="padrao"?undefined:v),ROTULOS_TECIDO))}
          {cabecalhos("Estampa",escolhas(ESTAMPAS,config.aparencia.estampa??"lisa",v=>aparencia("estampa",v),ROTULOS_ESTAMPA))}
        </>}
      </>;
      case "roupa:baixo":return !vestido.cima||vestido.inteira?<p className="text-sm text-slate-500">{vestido.inteira?"Vestidos e macacão já cobrem a parte de baixo.":"Escolha antes uma parte de cima ou um look pronto."}</p>:<>
        {grupos(GRUPOS_BAIXO,GRUPOS_BAIXO.flatMap(g=>g.itens),vestido.baixo,v=>aparencia("pecaBaixo",v),ROTULOS_BAIXO)}
        {cabecalhos("Cor",<>{escolhas(["padrao"] as const,config.aparencia.corCalca??"padrao",v=>aparencia("corCalca",v),ROTULOS_CALCA)}
          <div className="mt-2">{amostras(CORES_CALCA,config.aparencia.corCalca,v=>aparencia("corCalca",v),"Parte de baixo",undefined,ROTULOS_CALCA)}</div></>)}
        {cabecalhos("Tecido",escolhas(TECIDOS,config.aparencia.tecidoBaixo??"padrao",v=>aparencia("tecidoBaixo",v==="padrao"?undefined:v),ROTULOS_TECIDO))}
        {cabecalhos("Estampa",escolhas(ESTAMPAS,config.aparencia.estampaBaixo??"lisa",v=>aparencia("estampaBaixo",v==="lisa"?undefined:v),ROTULOS_ESTAMPA))}
      </>;
      case "roupa:calcados":return <>
        {escolhas(CALCADOS,config.aparencia.calcado,v=>aparencia("calcado",v),ROTULOS_CALCADO,"Descalço")}
        {config.aparencia.calcado&&cabecalhos("Cor do calçado",<>{escolhas(["padrao"] as const,config.aparencia.corCalcado??"padrao",v=>aparencia("corCalcado",v),nomes)}
          <div className="mt-2">{amostras(CORES_CALCADO,config.aparencia.corCalcado,v=>aparencia("corCalcado",v),"Calçado")}</div></>)}
      </>;
      case "acessorios:rosto":return escolhas(ACESSORIOS_ROSTO.filter(k=>(ACESSORIOS as readonly string[]).includes(k)),config.aparencia.acessorio as (typeof ACESSORIOS_ROSTO)[number]|undefined,v=>{
        aparencia("acessorio",v);if(v)setVista("rosto");
      },nomes,"Sem acessórios");
      case "acessorios:enfeites":return escolhas(ENFEITES.filter(k=>k!=="nenhum"),config.aparencia.enfeite,v=>aparencia("enfeite",v),nomes,"Sem enfeites");
      case "acessorios:obra":return <>
        {cabecalhos("Função",escolhas(Object.keys(FUNCOES) as (keyof typeof FUNCOES)[],config.aparencia.funcao,v=>aparencia("funcao",v),
          Object.fromEntries(Object.entries(FUNCOES).map(([k,v])=>[k,v.rotulo])),"Sem função"))}
        {cabecalhos("Equipamento",<div className="flex flex-wrap gap-x-5">
          <label className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={Boolean(config.aparencia.capacete)} onChange={e=>aparencia("capacete",e.target.checked||undefined)}/>Capacete
          </label>
          {vestido.cima&&!vestido.inteira&&<label className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={config.aparencia.colete===true} onChange={e=>aparencia("colete",e.target.checked||undefined)}/>Colete refletivo
          </label>}
          <label className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={config.aparencia.acessorio==="radio"} onChange={e=>aparencia("acessorio",e.target.checked?"radio":undefined)}/>Rádio na cintura
          </label>
        </div>)}
        {config.aparencia.capacete&&cabecalhos("Cor do capacete",amostras(CORES_CAPACETE,config.aparencia.corCapacete,v=>aparencia("corCapacete",v),"Capacete"))}
      </>;
      case "cena:fundo":return amostras(FUNDOS_BASE,config.fundo,fundo=>mudar({fundo}),"Fundo");
    }
    return null;
  };
  return <div className="mx-auto space-y-4 pb-10">
    <CabecalhoPagina icone={Smile} titulo="Estúdio 3D" subtitulo="Comece pelo corpo e monte seu personagem peça por peça."
      acoes={<Link to="/conta/avatar/classico" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100"><ArrowLeft className="h-4 w-4"/>Avatar clássico</Link>}/>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(19rem,42%)_minmax(0,1fr)]">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-4" aria-label="Prévia">
        <div className="flex items-center justify-between px-4 py-3">
          <div><p className="text-[10px] font-bold uppercase tracking-widest text-teal-700">Estúdio de personagem</p>
          <p className="mt-1 text-sm font-bold text-slate-800">Prévia de {nome}</p></div>
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">3D interativo</span>
        </div>
        <PreviaFlutuanteAvatar>
          <AvatarPalco config={config} bracosLevantados={bracosLevantados} animacao={animacao} vista={vista} angulo={angulo} luz={luz} reenquadrar={reenquadrar} aoGirar={()=>setAngulo(null)}
            fallback={<p className="text-sm font-bold text-slate-700">Prévia 3D indisponível neste navegador.</p>}/>
        </PreviaFlutuanteAvatar>
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Câmera">
            {([{v:"corpo",t:"Corpo inteiro"},{v:"rosto",t:"Aproximar rosto"},{v:"maos",t:"Mãos e tecido"},{v:"calcados",t:"Pés"}] as const).map(x=><button key={x.v} type="button" onClick={()=>setVista(x.v)} aria-pressed={vista===x.v} className={botao}>{x.t}</button>)}
            {([{v:"frente",t:"Frente"},{v:"tres",t:"3/4"},{v:"perfil",t:"Perfil"},{v:"costas",t:"Costas"}] as const).map(x=><button key={x.v} type="button" onClick={()=>setAngulo(x.v)} aria-pressed={angulo===x.v} className={botao}>{x.t}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Posição dos braços">
            <span className="text-xs text-slate-500">Pose</span>
            {([{v:true,t:"Braços levantados"},{v:false,t:"Braços abaixados"}] as const).map(x=><button key={x.t} type="button"
              className={botao} aria-pressed={bracosLevantados===x.v} onClick={()=>{setBracosLevantados(x.v);if(x.v)setAnimacao(undefined);setVista("corpo");setReenquadrar(v=>v+1);}}>{x.t}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Animação de exemplo">
            <span className="text-xs text-slate-500">Animação</span>
            {ANIMACOES_AVATAR.map(x=><button key={x.chave} type="button" className={botao} aria-pressed={animacao===x.chave}
              onClick={()=>{const nova=animacao===x.chave?undefined:x.chave;setAnimacao(nova);if(nova){setBracosLevantados(false);setVista("corpo");}}}>{x.rotulo}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Iluminação da prévia">
            <span className="text-xs text-slate-500">Luz</span>
            {([{v:"neutra",t:"Neutra"},{v:"janela",t:"Janela"},{v:"contraste",t:"Contraste"}] as const).map(x=><button key={x.v} type="button" onClick={()=>setLuz(x.v)} aria-pressed={luz===x.v} className={botao}>{x.t}</button>)}
            <button type="button" onClick={()=>setReenquadrar(v=>v+1)} className={botao}>Reenquadrar</button>
          </div>
          <p className="text-xs text-slate-500">Arraste para mover. Use o botão direito para girar, e a roda ou a pinça para aproximar.</p>
          <div className="flex gap-2">
            <button type="button" disabled={Object.values(travas).every(Boolean)} onClick={()=>mudar(gerarBaseAvatar(config,travas))}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-45"><Shuffle className="h-4 w-4"/>Gerar automaticamente</button>
            <button type="button" disabled={Object.values(travas).every(Boolean)} onClick={()=>setOpcoes(gerarOpcoesAvatar(config,travas))}
              className={botao+" inline-flex items-center gap-1 disabled:opacity-40"}><LayoutGrid className="h-4 w-4"/>Ver 6 opções</button>
          </div>
          {opcoes&&<OpcoesGeradasAvatar opcoes={opcoes} aoEscolher={mudar} aoGerarOutras={()=>setOpcoes(gerarOpcoesAvatar(config,travas))} aoFechar={()=>setOpcoes(null)}/>}
          <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Preservar ao gerar">
            <span className="text-xs text-slate-500">Preservar ao gerar:</span>
            {(Object.keys(travasRotulos) as (keyof typeof travasRotulos)[]).map(k=><label key={k} className="inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={travas[k]} onChange={e=>setTravas({...travas,[k]:e.target.checked})} className="accent-teal-700"/>{travasRotulos[k]}</label>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={desfazer} disabled={!historico.length} className={botao+" inline-flex items-center gap-1 disabled:opacity-40"}><RotateCcw className="h-4 w-4"/>Desfazer</button>
            <button type="button" onClick={salvar} disabled={!alterado} className="min-h-11 flex-1 rounded-xl bg-blue-700 px-3 text-sm font-bold text-white disabled:opacity-45">Salvar personagem 3D</button>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-teal-800">
            <button type="button" onClick={()=>mudar(CONFIG_BASE_AVATAR)} className="min-h-8 underline">Restaurar forma original</button>
            {alterado&&<button type="button" onClick={()=>mudar(salvo)} className="min-h-8 underline">Voltar ao avatar salvo</button>}
          </div>
          {status&&<p role={status.erro?"alert":"status"} className="rounded-lg bg-slate-50 px-3 py-2 text-center text-sm">{status.texto}</p>}
        </div>
      </section>
      <div className="min-w-0 space-y-4">
        <nav className="grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Partes do avatar">
          {PARTES_EDITOR.map(p=><button key={p.id} type="button" aria-pressed={aba===p.id} onClick={()=>{setAba(p.id);if(p.id!=="cena")setVista(p.id==="corpo"||p.id==="roupa"?"corpo":"rosto");}}
            className={botao+" min-h-16 p-2 text-left"}>{p.rotulo}<span className="mt-1 block text-[11px] font-normal">{p.dica}</span></button>)}
        </nav>
        {(()=>{
          const parte=PARTES_EDITOR.find(p=>p.id===aba)!;
          const secao=secoes[aba]??parte.secoes[0].id;
          const chave=aba+":"+secao;
          return <section aria-label={parte.rotulo} className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3" role="tablist" aria-label={"Seções de "+parte.rotulo}>
              {parte.secoes.map(x=><button key={x.id} type="button" role="tab" aria-selected={secao===x.id} onClick={()=>setSecoes({...secoes,[aba]:x.id})}
                className="min-h-9 rounded-full px-3 text-xs font-bold text-slate-600 hover:bg-slate-100 aria-selected:bg-teal-700 aria-selected:text-white">{x.rotulo}</button>)}
              <button type="button" onClick={()=>sortearSecao(chave)} className="ml-auto inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs font-bold text-teal-800 hover:bg-teal-50"
                title="Sortear só esta seção"><Shuffle className="h-3.5 w-3.5"/>Sortear</button>
            </div>
            <div className="space-y-5 p-4">{conteudo(chave)}</div>
          </section>;
        })()}
      </div>
    </div>
  </div>;
}
