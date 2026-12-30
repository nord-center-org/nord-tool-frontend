import {useAudioHubWilddraw} from "./useAudioHubWilddraw";
import {useMetadadosWilddraw} from "./useMetadadosWilddraw";
import {arteOfflineWilddraw} from "./recursosOfflineWilddraw";
import {artePreparadaWilddraw,prepararArteOfflineWilddraw} from "./prepararOfflineWilddraw";
import {consultarCapacidadesWilddraw,type CapacidadesWilddraw} from "@/react-app/services/wilddrawCapacidades";
import {API_BASE} from "@/react-app/config/api";
import {lerSessao} from "@/react-app/utils/sessao";
import {recuperarPremiosModosWilddraw} from "./recompensasModosWilddraw";
import {diaArenaWilddraw,perfilArenaWilddraw} from "@/react-app/utils/games/arenaPveWilddraw";
import {acessoModoWilddraw} from "./acessoModoWilddraw";
import {resumoRecordesCercoWilddraw} from "./recordesCercoWilddraw";
import {DIRECAO_ARTE_WILDDRAW,marcasPedraDirecaoArteWilddraw} from "./direcaoArteWilddraw";
import {perfilClasseWilddraw} from "./classesHibridasWilddraw";
import {lerEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw";
import {ResumoFichaEventoWilddraw} from "./PainelFichasEventoWilddraw";
import {gerarPedidoTreinoEventoWilddraw} from "./eventosWilddraw";
import DiarioMissoesWilddraw from "./DiarioMissoesWilddraw";
import AvisosHubWilddraw from "./AvisosHubWilddraw";
import {atualizarDiarioMissoesWilddraw,nomeTituloWilddraw} from "./missoesWilddraw";
import {atualizarAvisosDiarioWilddraw,totalAvisosDiarioWilddraw} from "./avisosDiarioWilddraw";
import { useTransicoesHubWilddraw } from "./useTransicoesHubWilddraw";
import InventarioWilddraw from "./InventarioWilddraw";
import LojaWilddraw from "./LojaWilddraw";
import ArvoreEvolucaoWilddraw from "./ArvoreEvolucaoWilddraw";
import LivroNarrativaWilddraw from "./LivroNarrativaWilddraw";
import TutorialWilddraw from "./TutorialWilddraw";
import {oferecerTutorialWilddraw} from "./estadoTutorialWilddraw";
import {arcoDoCapituloWilddraw,deveApresentarArcoWilddraw,lembrarCapituloWilddraw,objetivoNarrativoWilddraw,lerDiarioWilddraw,salvarDiarioWilddraw,type DiarioWilddraw} from "./narrativaWilddraw";
import { BONUS_RELIQUIAS_WILDDRAW, ehTierReliquia, reliquiaEquipadaWilddraw } from "./reliquiasWilddraw";
import { wilddrawEventosService, type PremioWilddraw } from "@/react-app/services/wilddrawEventosService";
import BestiarioWilddraw from "./BestiarioWilddraw";
import { FICHAS_BESTIARIO,type BiomaBestiario } from "./catalogosBestiario";
import type { FiltroBestiario } from "./navegacaoBestiario";
import AmostraCampoWilddraw from "./AmostraCampoWilddraw";
import {ecossistemaSubBiomaWilddraw} from "./ecossistemasSubBiomasWilddraw";
import { criarCampoPartidaWilddraw } from "./campoPartidaWilddraw";
import type { BiomaLimiar } from "@/react-app/utils/games/limiar";
import RankingEventoWilddraw from "./RankingEventoWilddraw";
import type { CapituloWilddraw } from "./campanhaWilddraw";
import { carrosselCapitulosWilddraw } from "./carrosselCapitulosWilddraw";
import { sementeDoAndarWilddraw } from "./mapaPartidaWilddraw";
import { festaWilddraw, desafioMensalWilddraw, CERCO_WILDDRAW, SENTINELA_WILDDRAW, pedidoDesafioCapituloWilddraw, type PedidoWilddraw } from "./eventosWilddraw";
import { ajustarNomeNaLinhaWilddraw } from "./nomeNaLinhaWilddraw";
import { formatarCapituloWilddraw, nomeCapituloWilddraw } from "./capitulosWilddraw";
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles, Map, BookMarked, Skull, Coins, Shuffle, Compass, Flame, Gem, Hammer, Shield, Swords, Play, Settings2, Trophy, LockKeyhole } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState,useMemo, type CSSProperties } from "react";
import { NOMES_ARQUEIROS, NOME_WILDDRAW } from "@/react-app/utils/games/nomesArqueiros";
import MiniaturaPoderWilddraw from "./MiniaturaPoderWilddraw";
import { CARTAS_LIMIAR, RARIDADE_LIMIAR, type RaridadeLimiar } from "@/react-app/utils/games/cartasLimiar";
import type { ModoLimiar } from "@/react-app/utils/games/limiar";
import { carregarCorpoHumano } from "@/react-app/components/avatar/baseAvatarBlender";
import JardimWilddraw from "./JardimWilddraw";
import AtmosferaHubWilddraw from "./CamadaAtmosferaHubWilddraw";
import CarregamentoWilddraw from "./CarregamentoWilddraw";
import type { EntradaWilddrawProps } from "./EntradaWilddraw";
import { BIOMAS_WILDDRAW as BIOMAS } from "./catalogoBiomasWilddraw";
import {consultarRecorrentesWilddraw,registrarVisitaRecorrentesWilddraw,recuperarRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw";
import { formatarSaldoWilddraw } from "./saldoWilddraw";
import {EVENTO_REFORCOS_WILDDRAW,saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw";
import type { AvatarConfig } from "@/react-app/utils/avatar";
import {lerSinergiasWilddraw} from "./sinergiasDescobertasWilddraw";
import {SINERGIAS_WILDDRAW} from "@/react-app/utils/games/sinergiasWilddraw";
import { lerDescobertasWilddraw } from "./descobertasWilddraw";
import ConfiguracoesWilddraw,{type PreferenciaBiotipoWilddraw} from "./ConfiguracoesWilddraw";
import "./HubArqueiros.css";
import "./ColecaoWilddraw.css";
import "./EquipamentoHubWilddraw.css";
import "./LayoutWilddraw.css";
import "./DirecaoArteWilddraw.css";
import "./AtmosferaHubWilddraw.css";

const MODOS = [
  { id: "surto", tipo: "Sobrevivência", detalhe: "Hordas infinitas, guardiões, missões opcionais e novos biomas após cada chefe.", Icone: Flame },
  { id: "selo", tipo: "Uma arena", detalhe: "Complete dez selos: ecos, caçadas à elite, vigílias e guardião final. Um único cenário.", Icone: Shield },
  { id: "objetivos", tipo: "Rota de missões", detalhe: "Quatro objetivos. A cada missão concluída, um novo cenário e um novo bioma.", Icone: Compass },
  { id: "arena", tipo: "Arena PvE", detalhe: "Solo ou em equipe: vença três rodadas. Pontos por dano real.", Icone: Swords },
] satisfies { id: ModoLimiar; tipo: string; detalhe: string; Icone: typeof Compass }[];
const PESTANAS = [
  {id:"loja",nome:"Loja",Icone:Gem},{id:"equipamento",nome:"Equipamento",Icone:Shield},
  {id:"campanha",nome:"Campanha",Icone:Swords},
  {id:"eventos",nome:"Eventos",Icone:Flame},{id:"mostruario",nome:"Coleção",Icone:BookMarked},
] as const;
type Aba=(typeof PESTANAS)[number]["id"];
const PreviaPoderWilddraw=lazy(()=>import("./PreviaPoderWilddraw"));
const VisorAvatarWilddraw=lazy(()=>import("./VisorAvatarWilddraw"));
const CampanhaOficialWilddraw=lazy(()=>import("./CampanhaOficialWilddraw"));
const CompeticaoOficialWilddraw=lazy(()=>import("./CompeticaoOficialWilddraw"));
const DesafioPersonalizadoWilddraw=lazy(()=>import("./PainelDesafioPersonalizadoWilddraw"));
const SECOES_MOSTRUARIO=[
  {id:"cenarios",nome:"Cenários",quantidade:BIOMAS.length,rotulo:"biomas",Icone:Map},
  {id:"bestiario",nome:"Bestiário",quantidade:Object.values(FICHAS_BESTIARIO).reduce((s,f)=>s+f.length,0),rotulo:"criaturas",Icone:Skull},
  {id:"poderes",nome:"Poderes",quantidade:CARTAS_LIMIAR.length,rotulo:"talentos",Icone:Sparkles},
  {id:"fusoes",nome:"Fusões",quantidade:SINERGIAS_WILDDRAW.length,rotulo:"fusões",Icone:Flame},
  {id:"diario",nome:"Diário",quantidade:0,rotulo:"",Icone:BookMarked},
] as const;
type SecaoMostruario=(typeof SECOES_MOSTRUARIO)[number]["id"];

type HubProps = {
  avatarJogador?:AvatarConfig;
  preferenciaBiotipo?:PreferenciaBiotipoWilddraw;
  campanha:CapituloWilddraw; capitulos?:readonly CapituloWilddraw[]; nomeJogador?:string; conectando: boolean; podePareo: boolean; idUsuario?: number;
  jogar: (pedido:PedidoWilddraw) => void; voltar: () => void; abrirEventos?:boolean; avisoEvento?:string;
  aoRestaurarMetadados?:()=>void;
  entrada?: EntradaWilddrawProps & { chave: number }; bots:number; maxBots:number; mudarBots:(num:number)=>void;
};

function storageNarrativa(){try{return typeof window==="undefined"?null:window.localStorage;}catch{return null;}}

function Emblema(){
  return <svg aria-hidden="true" viewBox="0 0 48 50" className="aq-emblem"><path d="M4 7 24 2 44 7v21C42 38 33 45 24 49 14 44 6 38 4 28Z" fill="#6a4c26" stroke="#241b13" strokeWidth="3"/><path d="M8 10 24 6l16 4v16c-1 8-8 14-16 18C15 39 9 34 8 26Z" fill="#aa8246" stroke="#f1d398" strokeWidth="1.5"/><path d="M14 34c12-1 18-8 20-20M14 34l7-17 13-3M14 34 32 16m-9 0 9 0v9" fill="none" stroke="#ffe89e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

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
function HubArqueirosBase(p: HubProps&{meta:ReturnType<typeof useMetadadosWilddraw>;revisaoMeta:number;arteProntaOffline:boolean;abrirPersonalizado:()=>void;abrirOficial?:()=>void;comercioOficial:boolean;abrirCompeticao?:(edicao:string)=>void}) {
  useAudioHubWilddraw(p.idUsuario);
  const recordesCerco=resumoRecordesCercoWilddraw(p.idUsuario);
  useEffect(()=>{
    const timer=window.setTimeout(()=>{void carregarCorpoHumano().catch(()=>undefined);},250);
    return ()=>window.clearTimeout(timer);
  },[]);
  const [aba,setAba]=useState<Aba>(p.abrirEventos?"eventos":"campanha");
  const [abrindoWilddraw,setAbrindoWilddraw]=useState(!p.abrirEventos);
  const [maquetePronta,setMaquetePronta]=useState(false);
  const [montagemPronta,setMontagemPronta]=useState(!!p.abrirEventos);
  const concluirMontagem=useCallback(()=>setMontagemPronta(true),[]);
  const concluirAbertura=useCallback(()=>setMaquetePronta(true),[]);
  const finalizarAbertura=useCallback(()=>setAbrindoWilddraw(false),[]);
  // Uma maquete lenta ou indisponivel nunca pode prender o jogador atras do portal.
  // O fallback original continua visivel; o modelo 3D pode chegar depois sem reiniciar a abertura.
  useEffect(()=>{
    if(!abrindoWilddraw||!montagemPronta||maquetePronta)return;
    const limite=window.setTimeout(()=>setMaquetePronta(true),10000);
    return()=>window.clearTimeout(limite);
  },[abrindoWilddraw,montagemPronta,maquetePronta]);
  const [capituloEscolhido,setCapituloEscolhido]=useState<number|null>(null);
  const { exibido:capituloExibido,anterior:capituloAnterior,proximo:capituloProximo }=carrosselCapitulosWilddraw(p.campanha,p.capitulos,capituloEscolhido);
  const abrirCapitulo=(c?:CapituloWilddraw)=>{
    if(!c||p.conectando||p.entrada)return;
    setCapituloEscolhido(c.capitulo===p.campanha.capitulo?null:c.capitulo);
  };
  const [painel,setPainel]=useState<"mapa"|"companhia">("mapa");
  const [ajustesWilddraw,setAjustesWilddraw]=useState(false);
  const [raridade,setRaridade]=useState<"todas"|RaridadeLimiar>("todas");
  const [carta,setCarta]=useState<string|null>(null);
  const [secaoMostruario,setSecaoMostruario]=useState<SecaoMostruario>("cenarios");
  const [biomaBestiario,setBiomaBestiario]=useState<BiomaBestiario>("jardim");
  const [filtroBestiario,setFiltroBestiario]=useState<FiltroBestiario>("todos");
  const [selecaoBestiario,setSelecaoBestiario]=useState<{bioma:BiomaBestiario;id:string}|null>(null);
  const visorPoder=useRef<HTMLElement>(null);
  const [campoAmostra,setCampoAmostra]=useState<{bioma:BiomaLimiar;raiz:number;posicao:number}|null>(null);
  const biomaCampo=campoAmostra?.bioma??p.campanha.bioma;
  const raizCampo=campoAmostra?.raiz??p.campanha.raiz;
  const sementeCampo=sementeDoAndarWilddraw(raizCampo,campoAmostra?1:p.campanha.capitulo);
  const gerarCampo=(bioma=biomaCampo)=>{
    let raiz=(raizCampo+0x9e3779b9+Math.floor(Math.random()*0xffff))>>>0;
    const anterior=criarCampoPartidaWilddraw(sementeCampo,false,biomaCampo,2).tipo;
    for(let i=0;i<8&&criarCampoPartidaWilddraw(raiz,false,bioma,2).tipo===anterior;i++)raiz=(raiz+0x9e3779b9)>>>0;
    setCampoAmostra({bioma,raiz,posicao:(campoAmostra?.posicao??0)+1});
  };
  function irBiomaCampo(delta:number){
    const i=BIOMAS.findIndex(b=>b.id===biomaCampo);
    gerarCampo(BIOMAS[(i+delta+BIOMAS.length)%BIOMAS.length].id);
  }
  const raiz=useRef<HTMLElement>(null);
  const bioma=BIOMAS.find(b=>b.id===capituloExibido.bioma)??BIOMAS[0];
  const sementeCapitulo=sementeDoAndarWilddraw(capituloExibido.raiz,capituloExibido.capitulo);

  const nomeJogador=p.nomeJogador?.trim()||"Arqueiro";
  const [perfilDiario,setPerfilDiario]=useState<{dono?:number;titulo:string|null;avisos:number}>(()=>({dono:p.idUsuario,titulo:nomeTituloWilddraw(p.idUsuario)??null,avisos:0}));
  const tituloAtivo=perfilDiario.dono===p.idUsuario?perfilDiario.titulo:null;
  const avisosDiario=perfilDiario.dono===p.idUsuario?perfilDiario.avisos:0;
  useEffect(()=>{const atualizado=atualizarDiarioMissoesWilddraw(p.idUsuario);const avisos=atualizarAvisosDiarioWilddraw(p.idUsuario,atualizado);setPerfilDiario({dono:p.idUsuario,titulo:nomeTituloWilddraw(p.idUsuario)??null,avisos:totalAvisosDiarioWilddraw(avisos)});},[p.idUsuario,p.campanha.raiz,p.campanha.capitulo]);
  const identidadeDiario=`${p.idUsuario??"visitante"}:${p.campanha.raiz}`;
  const [diarioLocal,setDiarioLocal]=useState<{chave:string;valor:DiarioWilddraw}>(()=>({chave:identidadeDiario,valor:lerDiarioWilddraw(storageNarrativa(),p.idUsuario,p.campanha.raiz)}));
  const diario=diarioLocal.chave===identidadeDiario?diarioLocal.valor:lerDiarioWilddraw(storageNarrativa(),p.idUsuario,p.campanha.raiz);
  useEffect(()=>{if(p.revisaoMeta>0)setDiarioLocal({chave:identidadeDiario,valor:lerDiarioWilddraw(storageNarrativa(),p.idUsuario,p.campanha.raiz)});},[p.revisaoMeta,identidadeDiario,p.idUsuario,p.campanha.raiz]);
  const [capituloCronica,setCapituloCronica]=useState<number|null>(null);
  const [livro,setLivro]=useState<{chave:string;capitulo:CapituloWilddraw;intro:boolean}|null>(null);
  const livroAtivo=livro?.chave===identidadeDiario?livro:null;
  const [tutorial,setTutorial]=useState<{chave:string;capitulo:CapituloWilddraw;intro:boolean}|null>(null);
  const tutorialAtivo=tutorial?.chave===identidadeDiario?tutorial:null;
  const [treinoDispensadoNaSessao,setTreinoDispensadoNaSessao]=useState<string|null>(null);
  function atualizarDiario(valor:DiarioWilddraw){setDiarioLocal({chave:identidadeDiario,valor:salvarDiarioWilddraw(storageNarrativa(),p.idUsuario,p.campanha.raiz,valor)});}

  const iniciais=nomeJogador.split(/\s+/).slice(0,2).map(n=>n[0]).join("");
  const nomeNoCartao=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const nome=nomeNoCartao.current;
    if(!nome)return;
    const ajustar=()=>ajustarNomeNaLinhaWilddraw(nome);
    ajustar();
    void document.fonts.ready.then(()=>{if(nome.isConnected)ajustar();});
    const observador=new ResizeObserver(ajustar);
    if(nome.parentElement)observador.observe(nome.parentElement);
    return ()=>observador.disconnect();
  },[nomeJogador]);
  const emMostruario=aba==="mostruario";
  const tons=emMostruario&&(secaoMostruario==="bestiario"||secaoMostruario==="cenarios")?BIOMAS.find(b=>b.id===(secaoMostruario==="bestiario"?biomaBestiario:biomaCampo))??bioma:bioma;
  const tituloTopo=emMostruario?"Coleção":"Capítulo";
  const descobertas=lerDescobertasWilddraw(p.idUsuario);
  const biomasVistos=new Set(descobertas.biomas);
  const mobsVistos=new Set(descobertas.mobs);
  const poderesVistos=new Set(descobertas.poderes);
  const fusoesVistas=new Set(lerSinergiasWilddraw(p.idUsuario));
  const contagemVistos={fusoes:fusoesVistas.size,cenarios:BIOMAS.filter(b=>biomasVistos.has(b.id)).length,bestiario:Object.entries(FICHAS_BESTIARIO).reduce((s,[b,f])=>s+f.filter(m=>mobsVistos.has(b+":"+m.id)).length,0),poderes:CARTAS_LIMIAR.filter(c=>poderesVistos.has(c.id)).length};
  const numeroTopo=capituloExibido.capitulo;
  const campoAtual=useMemo(()=>emMostruario&&secaoMostruario==="cenarios"?criarCampoPartidaWilddraw(sementeCampo,false,biomaCampo,2):null,[emMostruario,secaoMostruario,sementeCampo,biomaCampo]);
  const ecoAmostra=useMemo(()=>campoAtual?ecossistemaSubBiomaWilddraw(campoAtual,biomaCampo):undefined,[campoAtual,biomaCampo]);
  const paredeOffline=arteOfflineWilddraw.urlImagem("parede-castelo-pedra-pequena.webp");
  const tema={...(paredeOffline?{"--aq-parede-offline":`url("${paredeOffline}")`}:{}),"--aq-nevoa":tons.nevoa,"--aq-fundo":tons.fundo,"--aq-detalhe":tons.detalhe,...(!["jardim","geada","eclipse"].includes(tons.id)?{"--aq-marcas-pedra":marcasPedraDirecaoArteWilddraw(tons.id,tons.detalhe,tons.nevoa)}:{})} as CSSProperties;
  const agora=new Date(),{ativa:festival,edicao:edicaoFestival}=festaWilddraw(agora),mensal=desafioMensalWilddraw(agora);
  const [inventario,setInventario]=useState<{dono:number;itens:PremioWilddraw[]}|null>(null);
  const [equipada,setEquipada]=useState<{dono:number;id:string}|null>(null);
  const edicaoMensal=mensal.evento.edicao;
  useEffect(()=>{
    if(!p.idUsuario||!edicaoMensal)return;
    const dono=p.idUsuario,ctrl=new AbortController();
    void wilddrawEventosService.ranking(edicaoMensal,ctrl.signal).then(r=>{
      if(!ctrl.signal.aborted&&r)setInventario({dono,itens:r.meusPremios??[]});
    }).catch(()=>{});
    return ()=>ctrl.abort();
  },[p.idUsuario,edicaoMensal]);
  const relicarios=inventario?.dono===p.idUsuario?inventario?.itens??[]:[];
  const idDaReliquia=(()=>{
    if(equipada?.dono===p.idUsuario&&equipada)return equipada.id;
    try{return p.idUsuario?localStorage.getItem("wilddraw-reliquia:"+p.idUsuario):null;}catch{return null;}
  })();
  const reliquiaAtiva=reliquiaEquipadaWilddraw(relicarios,idDaReliquia);
  function jogarCapitulo(c:CapituloWilddraw){
    p.jogar({modo:"expedicao",bioma:c.bioma,capitulo:c,capituloReplay:c.capitulo<p.campanha.capitulo?true:undefined,
      reliquia:reliquiaAtiva?.raridade});
  }
  const pedidoEspecial=pedidoDesafioCapituloWilddraw(capituloExibido,p.campanha,reliquiaAtiva?.raridade);
  function abrirHistoriaOuJogar(c:CapituloWilddraw){
    if(p.conectando||p.entrada)return;
    if(deveApresentarArcoWilddraw(c,p.campanha.capitulo,diario)){
      setLivro({chave:identidadeDiario,capitulo:c,intro:true});return;
    }
    jogarCapitulo(c);
  }
  function pedirCampanha(){
    if(p.conectando||p.entrada)return;
    if(capituloExibido.capitulo===1&&treinoDispensadoNaSessao!==identidadeDiario&&oferecerTutorialWilddraw(p.idUsuario,p.campanha.capitulo,descobertas)){
      setTutorial({chave:identidadeDiario,capitulo:capituloExibido,intro:true});return;
    }
    abrirHistoriaOuJogar(capituloExibido);
  }
  function continuarTutorial(){
    if(!tutorialAtivo)return;
    const c=tutorialAtivo.capitulo,intro=tutorialAtivo.intro;
    setTreinoDispensadoNaSessao(identidadeDiario);setTutorial(null);
    if(intro)abrirHistoriaOuJogar(c);
  }
  function fecharLivro(acao?:"ler"|"pular"){
    if(!livroAtivo)return;
    const c=livroAtivo.capitulo;
    if(acao)atualizarDiario(lembrarCapituloWilddraw(diario,c,acao));
    setLivro(null);
    if(acao&&livroAtivo.intro&&!p.conectando&&!p.entrada)jogarCapitulo(c);
  }

  const [ranking,setRanking]=useState<{edicao:string;nome:string}|null>(null);
  const [secaoEquipamento,setSecaoEquipamento]=useState<"itens"|"evolucao">("itens");
  const cartas=CARTAS_LIMIAR.filter(c=>raridade==="todas"||raridade===c.raro);
  const destaque=cartas.find(c=>c.id===carta)??cartas[0];
  const indicePoder=cartas.findIndex(c=>c.id===destaque?.id);
  function abrirPoder(id:string){
    setCarta(id);
    if(window.matchMedia("(max-width:899px)").matches)visorPoder.current?.scrollIntoView({block:"start",behavior:"smooth"});
  }
  const noMapa=aba==="campanha"&&painel==="mapa";
  const arcoExibido=arcoDoCapituloWilddraw(capituloExibido.raiz,capituloExibido.capitulo);
  const missaoExibida=useMemo(()=>objetivoNarrativoWilddraw(capituloExibido),[capituloExibido]);
  const capitulosCronica=p.capitulos?.length?p.capitulos:[p.campanha];
  const cronicaSelecionada=capitulosCronica.find(c=>c.capitulo===capituloCronica)??p.campanha;
  const carregandoMaqueteInicial=abrindoWilddraw&&noMapa&&!p.entrada;
  useTransicoesHubWilddraw(raiz,{aba,painel,secao:secaoMostruario,capitulo:capituloExibido.capitulo,bioma:tons.id,abrindo:abrindoWilddraw});
  useEffect(()=>{if(!p.idUsuario)return;let ativo=true;const visitar=()=>{if(ativo&&document.visibilityState==="visible"&&!consultarRecorrentesWilddraw(p.idUsuario).visita)void registrarVisitaRecorrentesWilddraw(p.idUsuario);};void recuperarRecorrentesWilddraw(p.idUsuario).finally(visitar);void recuperarPremiosModosWilddraw(p.idUsuario);const timer=window.setInterval(visitar,60000);document.addEventListener("visibilitychange",visitar);return ()=>{ativo=false;clearInterval(timer);document.removeEventListener("visibilitychange",visitar);};},[p.idUsuario]);
  const [revisaoSaldo,setRevisaoSaldo]=useState(0);useEffect(()=>{const refresh=()=>setRevisaoSaldo(v=>v+1);window.addEventListener(EVENTO_REFORCOS_WILDDRAW,refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener(EVENTO_REFORCOS_WILDDRAW,refresh);window.removeEventListener("storage",refresh);};},[]);const consultaSaldo=saldoDisponivelAposReforcosWilddraw(p.idUsuario);const saldo=consultaSaldo.ok?consultaSaldo.saldo:{moedas:0,diamantes:0};void revisaoSaldo;
  function voltarAoTopo(){raiz.current?.querySelectorAll<HTMLElement>(".aq-content,.wd-best-corpo,.wd-cat-grade,.aq-poderes-visor,.aq-cards,.aq-equipamento-visor,.aq-equipamento-detalhes").forEach(e=>e.scrollTo({top:0,behavior:"instant"}));}
  function navegar(b:Aba){setAba(b);setPainel("mapa");voltarAoTopo();}
  function navegarMostruario(s:SecaoMostruario){setSecaoMostruario(s);voltarAoTopo();}
  function irCompanhia(){setAba("campanha");setPainel("companhia");voltarAoTopo();}
  function voltar(){if(noMapa) p.voltar(); else navegar("campanha");}
  return <main className={"aq-hub aq-unificado aq-galeria"+(noMapa?" aq-no-mapa":"")+(emMostruario?" aq-em-mostruario":"")+(aba==="equipamento"?" aq-em-equipamento":"")} style={tema} data-offline-arte={p.arteProntaOffline?"pronta":"parcial"} data-direcao-arte={DIRECAO_ARTE_WILDDRAW} data-bioma={tons.id} data-aba={aba} data-secao={emMostruario?secaoMostruario:undefined} ref={raiz} aria-label={NOME_WILDDRAW}>
    <div className="aq-shell" inert={carregandoMaqueteInicial}>
      <header className="aq-top aq-chapter-head">
        <div className="aq-top-esquerda"><button className="aq-iconbutton" type="button" onClick={voltar} aria-label={noMapa?"Voltar à Biblioteca":"Voltar à campanha"} title={noMapa?"Voltar à Biblioteca":"Voltar à campanha"}><ArrowLeft aria-hidden/></button>
          <aside className="aq-card-jogador" data-nome-longo={nomeJogador.length>22||undefined} aria-label="Cartão do jogador" title={nomeJogador+" · Nível inicial da partida"}>
            <span className="aq-crista-jogador" aria-hidden="true">{iniciais}</span>
            <div><strong ref={nomeNoCartao}>{nomeJogador}</strong><small title={tituloAtivo??undefined}>{"Nível 1"+(tituloAtivo?" · "+tituloAtivo:"")}</small></div>
          </aside>
        </div>
        <h1 className="aq-chapter-index" aria-live="polite" aria-label={emMostruario?tituloTopo:tituloTopo+" "+numeroTopo}>
          {emMostruario?<strong>{tituloTopo}</strong>:<><span aria-hidden="true">{tituloTopo}</span><strong aria-hidden="true">{formatarCapituloWilddraw(numeroTopo)}</strong></>}
        </h1>
        <div className="aq-top-direita">
          <div className="aq-saldos" aria-label="Saldo neste aparelho" title="Saldo da campanha local, separado do saldo sincronizado" role="group">
            <span className="aq-saldo aq-saldo-moedas" title="Moedas" aria-label={formatarSaldoWilddraw(saldo.moedas)+" moedas"}>
              <Coins aria-hidden/><strong aria-hidden>{formatarSaldoWilddraw(saldo.moedas)}</strong>
            </span>
            <span className="aq-saldo aq-saldo-diamantes" title="Diamantes" aria-label={formatarSaldoWilddraw(saldo.diamantes)+" diamantes"}>
              <Gem aria-hidden/><strong aria-hidden>{formatarSaldoWilddraw(saldo.diamantes)}</strong>
            </span>
          </div>
          {p.idUsuario&&<AvisosHubWilddraw key={p.idUsuario} conta={p.idUsuario} progresso={avisosDiario} onDiario={()=>{navegar("mostruario");navegarMostruario("diario");}} onEventos={()=>navegar("eventos")} desabilitado={p.conectando||!!p.entrada}/>}
          <button className="aq-top-settings aq-iconbutton" type="button" disabled={p.conectando||!!p.entrada} onClick={()=>setAjustesWilddraw(true)} aria-label="Configurações do Wilddraw" title="Configurações do Wilddraw"><Settings2 aria-hidden/></button>
        </div>
      </header>
      {p.meta.status&&<div className="wd-meta-status" role="status" aria-live="polite">{p.meta.status.situacao==="sincronizado"?"Save da conta sincronizado":p.meta.status.situacao==="conflito"?"Há mudanças diferentes em dois aparelhos; preservamos as duas.":"Preferências e diário aguardando sincronização."}{p.meta.status.situacao==="conflito"&&p.meta.status.atual?.snapshot&&<span className="wd-meta-acoes"><button type="button" onClick={()=>p.meta.resolver(p.meta.status!.atual!.revisao,"local")}>Usar deste aparelho</button><button type="button" onClick={()=>p.meta.resolver(p.meta.status!.atual!.revisao,"remoto")}>Usar da conta</button></span>}</div>}

      <div className="aq-content">
        {noMapa&&<section className={"aq-world aq-capitulo aq-"+bioma.id+(bioma.id==="jardim"?" aq-jardim-maquete":"")} aria-labelledby="aq-destino">
          <div className="aq-clouds" aria-hidden />
          <AtmosferaHubWilddraw bioma={bioma.id} semente={sementeCapitulo} ativo={!abrindoWilddraw&&!p.entrada}/>
          <div className="aq-world-main aq-carrossel-capitulos" role="group" aria-label="Capítulos desbloqueados; use as setas para navegar" tabIndex={capituloAnterior||capituloProximo?0:-1}
            onKeyDown={e=>{
              if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
              e.preventDefault();
              abrirCapitulo(e.key==="ArrowLeft"?capituloAnterior:capituloProximo);
            }}>
            <JardimWilddraw asset={bioma.asset} id={bioma.id} bioma={bioma.jogavel} nome={bioma.nome} semente={sementeCapitulo} aoPronto={concluirAbertura} preparar={montagemPronta||!abrindoWilddraw}/>
            <nav className="wd-hub-atalhos" aria-label="Atalhos da campanha"><button type="button" className="aq-livro-atalho" disabled={p.conectando||!!p.entrada}
              onClick={()=>setLivro({chave:identidadeDiario,capitulo:capituloExibido,intro:false})}
              aria-label="Abrir Livro das Fendas, história do capítulo"><BookMarked aria-hidden/> Livro das Fendas</button>
            <button type="button" className="wd-tutorial-atalho" disabled={p.conectando||!!p.entrada} onClick={()=>setTutorial({chave:identidadeDiario,capitulo:capituloExibido,intro:false})} aria-label="Guia e treino de controles"><Compass aria-hidden/> Guia/treino</button></nav>
            <button type="button" className="aq-seta-capitulo aq-seta-capitulo-anterior" aria-label="Capítulo anterior"
              disabled={!capituloAnterior||p.conectando||!!p.entrada} onClick={()=>abrirCapitulo(capituloAnterior)}><ChevronLeft aria-hidden strokeWidth={2.5}/></button>
            <button type="button" className="aq-seta-capitulo aq-seta-capitulo-proximo" aria-label="Próximo capítulo desbloqueado"
              disabled={!capituloProximo||p.conectando||!!p.entrada} onClick={()=>abrirCapitulo(capituloProximo)}><ChevronRight aria-hidden strokeWidth={2.5}/></button>
          </div>
          <div className="aq-world-label">
            <h2 id="aq-destino">{nomeCapituloWilddraw(bioma.id,sementeCapitulo)}</h2>
            <p>{bioma.nome} · {bioma.ambiente}</p>
            <p className="wd-campanha-arco" title={arcoExibido.nome+" · "+missaoExibida.titulo+(missaoExibida.formato?" · "+missaoExibida.formato:"")}>História · {arcoExibido.nome} · Parte {arcoExibido.etapa}/{arcoExibido.duracao} · {missaoExibida.titulo}</p>
          </div>
          {bioma.jogavel?<div className="aq-actions">
            <button type="button" className="aq-gold aq-jogar-medieval" disabled={p.conectando}
              onClick={p.abrirOficial&&p.bots===0&&!p.entrada?p.abrirOficial:pedirCampanha}>
              <Play aria-hidden/> {p.conectando?"Entrando…":p.abrirOficial&&p.bots===0&&!p.entrada?"Jogar · sincronizado":"Jogar"}
            </button>
            {(!p.abrirOficial||p.bots!==0)&&<small className="wd-campanha-arco">Campanha neste aparelho · progresso local{p.arteProntaOffline?" · offline pronto":""}</small>}{p.abrirOficial&&p.bots===0&&<button type="button" className="wd-desafio-replay" disabled={p.conectando||!!p.entrada} onClick={pedirCampanha}>
              <Shield aria-hidden/><span>Jogar neste aparelho<small>Campanha local separada; sem saldo oficial</small></span></button>}
            {pedidoEspecial&&<button type="button" className="wd-desafio-replay" disabled={p.conectando||!!p.entrada}
              aria-label="Jogar desafio especial, recalcular dificuldade" title="Recalcula a dificuldade com seu equipamento atual. Não altera o capítulo salvo nem concede recompensas permanentes."
              onClick={()=>p.jogar(pedidoEspecial)}><Shield aria-hidden/><span>Desafio especial<small>Dificuldade recalculada · sem prêmio permanente</small></span></button>}
          </div>:<p className="aq-bioma-previa"><span aria-hidden="true"/> Maquete para avaliação</p>}
        </section>}
        {aba==="campanha"&&painel!=="mapa"&&<section className="aq-panel">
          <header className="aq-section-title"><button type="button" className="aq-iconbutton" aria-label="Voltar ao mapa" onClick={()=>navegar("campanha")}><ArrowLeft aria-hidden/></button><h2>Companheiros</h2></header>
          <div className="aq-companhia">
            <div><strong>Companheiros</strong><p>Convide aliados controlados pelo jogo.</p></div>
            <div role="group" aria-label="Quantidade de companheiros">
              <button type="button" aria-label="Remover companheiro" disabled={p.conectando||p.bots===0} onClick={()=>p.mudarBots(p.bots-1)}>−</button>
              <output aria-live="polite">{p.bots}</output>
              <button type="button" aria-label="Adicionar companheiro" disabled={p.conectando||p.bots>=p.maxBots} onClick={()=>p.mudarBots(p.bots+1)}>+</button>
            </div>
          </div>
        </section>}
        {emMostruario&&<nav className="aq-mostruario-sessoes" aria-label="Sessões da Coleção">
          {SECOES_MOSTRUARIO.map(({id,nome,quantidade,rotulo,Icone})=><button key={id} type="button" data-secao={id} data-novidades={id==="diario"&&avisosDiario>0||undefined}
            aria-pressed={secaoMostruario===id} onClick={()=>navegarMostruario(id)}>
            <span className="aq-mostruario-emblema"><Icone aria-hidden strokeWidth={1.8}/></span>
            <span className="aq-mostruario-nome"><strong>{nome}</strong><small>{id==="diario"?(avisosDiario?avisosDiario+" novidades":"Missões e títulos"):<>{contagemVistos[id]}/{quantidade} {rotulo} vistos</>}</small></span>
          </button>)}
        </nav>}
        {emMostruario&&secaoMostruario==="diario"&&<><div className="wd-diario-cronicas"><label>Crônicas <select aria-label="Capítulo da crônica" value={cronicaSelecionada.capitulo} onChange={e=>setCapituloCronica(Number(e.target.value))}>{capitulosCronica.map(c=><option key={c.capitulo} value={c.capitulo}>Cap. {c.capitulo} {c.capitulo<p.campanha.capitulo?"· concluído":""}</option>)}</select></label><button type="button" onClick={()=>setLivro({chave:identidadeDiario,capitulo:cronicaSelecionada,intro:false})}>Reler história</button></div><DiarioMissoesWilddraw key={p.idUsuario??"visitante"} idUsuario={p.idUsuario} aoMudarTitulo={titulo=>setPerfilDiario(v=>({...v,dono:p.idUsuario,titulo}))} aoMudarAvisos={avisos=>setPerfilDiario(v=>({...v,dono:p.idUsuario,avisos}))}/></>}
        {emMostruario&&secaoMostruario==="bestiario"&&<BestiarioWilddraw bioma={biomaBestiario} mudarBioma={setBiomaBestiario}
          tipo={filtroBestiario} mudarTipo={setFiltroBestiario} selecao={selecaoBestiario} definirSelecao={setSelecaoBestiario} mobsVistos={mobsVistos}/>}
        {emMostruario&&secaoMostruario==="cenarios"&&<section className="aq-amostra-campo" aria-labelledby="aq-titulo-campo">
          <header><div><small>Campo em escala de jogo</small><h2 id="aq-titulo-campo">Gerador de cenários</h2>
            <p>Experimente o terreno das partidas nos 20 biomas do Wilddraw.</p></div>
            <button type="button" className="aq-testar-bioma" onClick={()=>gerarCampo()}><Shuffle aria-hidden/> Gerar cenário</button>
          </header>
          <div className="aq-amostra-bioma"><label htmlFor="aq-amostra-bioma-select">Bioma do cenário</label><span className="aq-amostra-bioma-controle"><button type="button" className="aq-testar-bioma" aria-label="Bioma anterior" onClick={()=>irBiomaCampo(-1)}><ChevronLeft aria-hidden/></button><select id="aq-amostra-bioma-select" value={biomaCampo} onChange={e=>gerarCampo(e.target.value as BiomaLimiar)}>
            {BIOMAS.map(b=><option key={b.id} value={b.id}>{b.nome}{biomasVistos.has(b.id)?"":" · Não descoberto"}</option>)}
          </select><button type="button" className="aq-testar-bioma" aria-label="Próximo bioma" onClick={()=>irBiomaCampo(1)}><ChevronRight aria-hidden/></button></span></div>
          <div className="wd-colecao-mapa" data-descoberto={biomasVistos.has(biomaCampo)}>
            {!biomasVistos.has(biomaCampo)&&<span className="wd-descoberta-selo">Não descoberto</span>}
            <AmostraCampoWilddraw bioma={biomaCampo} semente={sementeCampo}/>
          </div>
          <p className="aq-amostra-legenda" role="status">Amostra {campoAmostra?.posicao??1} · Traçado: {campoAtual?.tipo} · {campoAtual?.perfil.piso} · Semente {sementeCampo}{ecoAmostra&&<> · {ecoAmostra.visual.titulo}{ecoAmostra.visual.hibrido?" (híbrido raro)":""} · {ecoAmostra.clima.nome} · {ecoAmostra.flora}</>}</p>
        </section>}
        {aba==="eventos"&&<section className="aq-panel aq-panel-eventos">
          <header className="aq-section-title"><Flame aria-hidden/><h2>Eventos</h2></header>
          {p.avisoEvento&&<p className="aq-evento-aviso" role="status">{p.avisoEvento}</p>}
          {ranking&&<RankingEventoWilddraw key={ranking.edicao} {...ranking} fechar={()=>setRanking(null)}/>}
          {festival&&edicaoFestival&&<section className="aq-festival" aria-labelledby="aq-festival-titulo">
            <Sparkles aria-hidden/>
            <div><small>Evento sazonal</small><h3 id="aq-festival-titulo">{festival.nome}</h3><p>{festival.descricao}</p><p>Uma tentativa por dia · 5 premiados</p></div>
            <button className="aq-testar-bioma" type="button" disabled={p.conectando}
              onClick={()=>{const {ativa:atual,edicao}=festaWilddraw(new Date());if(edicao&&atual?.id===festival.id){if(p.abrirCompeticao){p.abrirCompeticao(edicao);return;}p.jogar({
                modo:atual.modo,bioma:atual.bioma,evento:{id:atual.id,nome:atual.nome,edicao},
              });}}}><Play aria-hidden/> Jogar evento</button>
            <button type="button" className="aq-rank-btn" onClick={()=>p.abrirCompeticao?p.abrirCompeticao(edicaoFestival):setRanking({edicao:edicaoFestival,nome:festival.nome})}><Trophy aria-hidden/> Ver ranking<span className="sr-only"> do evento sazonal</span></button>
            <ResumoFichaEventoWilddraw conta={p.idUsuario} edicao={edicaoFestival} conectando={p.conectando} treinar={()=>{const pedido=gerarPedidoTreinoEventoWilddraw(edicaoFestival);if(pedido)p.jogar(pedido);}}/>
          </section>}
          <section className="aq-festival aq-festival-mensal" aria-labelledby="aq-mensal-titulo">
            <Shield aria-hidden/>
            <div><small>Desafio do mês</small><h3 id="aq-mensal-titulo">{mensal.nome}</h3>
              <p>{mensal.fases} fases · {mensal.modo==="selo"?"Complete os selos":"Sobreviva às ondas"} em {BIOMAS.find(b=>b.id===mensal.bioma)?.nome}.</p>
              <p>Uma tentativa por dia · 3 premiados</p>
            </div>
            <button className="aq-testar-bioma" type="button" disabled={p.conectando}
              onClick={()=>p.abrirCompeticao&&mensal.evento.edicao?p.abrirCompeticao(mensal.evento.edicao):p.jogar({modo:mensal.modo,bioma:mensal.bioma,evento:mensal.evento})}><Play aria-hidden/> Jogar desafio do mês</button>
            <button type="button" className="aq-rank-btn" onClick={()=>{if(mensal.evento.edicao){if(p.abrirCompeticao)p.abrirCompeticao(mensal.evento.edicao);else setRanking({edicao:mensal.evento.edicao,nome:mensal.nome});}}}><Trophy aria-hidden/> Ver ranking<span className="sr-only"> do desafio do mês</span></button>
            {mensal.evento.edicao&&<ResumoFichaEventoWilddraw conta={p.idUsuario} edicao={mensal.evento.edicao} conectando={p.conectando} treinar={()=>{const pedido=gerarPedidoTreinoEventoWilddraw(mensal.evento.edicao!);if(pedido)p.jogar(pedido);}}/>}
          </section>
          <section className="aq-festival aq-festival-mensal" aria-labelledby="aq-personalizado-titulo">
            <Settings2 aria-hidden/><div><small>Oficina de desafios</small><h3 id="aq-personalizado-titulo">Desafio personalizado</h3><p>Escolha bioma, modalidade, dificuldade, duração e semente. Repita as mesmas regras com um código.</p><p>Treino solo · sem ranking oficial ou recompensas.</p></div>
            <button type="button" className="aq-testar-bioma" onClick={p.abrirPersonalizado}><Play aria-hidden/> Configurar desafio personalizado</button>
          </section>
          <p className="aq-subtitle">Desafios fora da campanha</p>
          <section className="wd-recordes-cerco" aria-label="Recordes locais do Cerco">
            <h3><Trophy aria-hidden/> Recordes do Cerco <small>neste aparelho</small></h3>
            {recordesCerco.length?<details open={recordesCerco.length<=2}><summary>{recordesCerco.length} {recordesCerco.length===1?"configuração":"configurações"} · melhores marcas</summary>{recordesCerco.map(r=><p key={r.chave}><strong>{r.rotulo}</strong> · Ondas vencidas: {r.ondas} · Guardiões: {r.guardioes} · Selos: {r.selos} · Pontos: {r.pontos.toLocaleString("pt-BR")}</p>)}</details>:<p>Vença ondas e complete missões para registrar seus recordes pessoais.</p>}
          </section>
          <div className="aq-posters">{MODOS.map(({id,tipo,detalhe,Icone},i)=>{
            const acesso=acessoModoWilddraw(id,p.campanha.capitulo);
            return <button key={id} type="button"
              disabled={p.conectando||!acesso.liberado} data-bloqueio-progresso={acesso.progresso||undefined} className={"aq-poster aq-tone-"+(i+1)}
              onClick={()=>{if(acesso.liberado)p.jogar({modo:id,evento:id==="surto"?CERCO_WILDDRAW:undefined});}}>
              {acesso.progresso?<LockKeyhole aria-hidden/>:<Icone aria-hidden/>}<span><small>{tipo}{acesso.progresso?" · Bloqueado":""}</small><strong>{NOMES_ARQUEIROS[id]}</strong>
                <span>{acesso.liberado?detalhe:acesso.motivo}</span>
                {acesso.liberado&&id==="arena"&&<span className="wd-arena-diaria">Desafio do dia: {perfilArenaWilddraw(diaArenaWilddraw()).nome} · sem ranking oficial</span>}
                {acesso.progresso&&<span className="wd-progresso-modo"><progress max={acesso.requer} value={acesso.concluidos} aria-label="Capítulos concluídos"/><span>{acesso.concluidos}/{acesso.requer}</span></span>}
              </span>
            </button>;
          })}
          <button type="button" className="aq-poster aq-tone-2" disabled={p.conectando}
            onClick={()=>p.jogar({modo:"surto",evento:SENTINELA_WILDDRAW})}>
            <Shield aria-hidden/><span><small>Defesa da torre</small><strong>Sentinela</strong><span>Fique no centro e derrube ondas de monstros com tiros automáticos. Sem cronômetro.</span></span>
          </button></div>
        </section>}
        {emMostruario&&secaoMostruario==="fusoes"&&<section className="aq-panel aq-panel-colecao wd-fusoes" aria-labelledby="wd-fusoes-titulo">
          <header className="aq-poderes-cabeca"><div><small>Grimório de Wilddraw</small><h2 id="wd-fusoes-titulo">Fusões</h2></div><span role="status">{fusoesVistas.size}/{SINERGIAS_WILDDRAW.length} descobertas</span></header>
          <p>Combine poderes na campanha e revele seus efeitos ao acertar um inimigo.</p>
          <div className="wd-fusoes-grade">{SINERGIAS_WILDDRAW.map((f,i)=>{
            const vista=fusoesVistas.has(f.id);
            return <article key={f.id} className="wd-fusao" data-descoberto={vista}>
              {vista?<><div className="wd-fusao-icones">{f.cartas.map(id=>{const c=CARTAS_LIMIAR.find(c=>c.id===id);return c?<MiniaturaPoderWilddraw key={id} carta={c}/>:null;})}</div><h3>{f.nome}</h3><small>{f.cartas.map(id=>CARTAS_LIMIAR.find(c=>c.id===id)?.nome).join(" + ")}</small><p>{f.descricao}</p></>:<><Flame aria-hidden/><h3>Fusão desconhecida {i+1}</h3><p>Revele esta combinação em combate.</p></>}
            </article>;
          })}</div>
        </section>}
        {emMostruario&&secaoMostruario==="poderes"&&<section className="aq-panel aq-panel-colecao aq-mostruario-poderes" aria-labelledby="aq-poderes-titulo">
          <header className="aq-poderes-cabeca">
            <div><small>Grimório de Wilddraw</small><h2 id="aq-poderes-titulo">Poderes</h2></div>
            <div className="aq-raridades"><label>Raridade <select value={raridade} onChange={e=>{setRaridade(e.currentTarget.value==="todas"?"todas":Number(e.currentTarget.value) as RaridadeLimiar);setCarta(null);}}><option value="todas">Todas</option>{RARIDADE_LIMIAR.map((r,i)=><option key={r} value={i}>{r}</option>)}</select></label><span role="status">{cartas.length} talentos</span></div>
          </header>
          <div className="aq-poderes-corpo">
            {destaque&&<article ref={visorPoder} className={"aq-poderes-visor aq-r-"+destaque.raro} aria-label="Prévia do poder" data-descoberto={poderesVistos.has(destaque.id)}>
              <header className="aq-poderes-ficha" aria-live="polite">
                <MiniaturaPoderWilddraw carta={destaque}/>
                <div><small>{RARIDADE_LIMIAR[destaque.raro]}</small><h3>{destaque.nome}</h3><p>{destaque.texto}</p></div>
                <span className="aq-poderes-indice">{indicePoder+1}/{cartas.length}</span>
              </header>
              <Suspense fallback={<p role="status" className="aq-poderes-carregando">Preparando a demonstração…</p>}>
                <div className="wd-colecao-previa-poder">{!poderesVistos.has(destaque.id)&&<span className="wd-descoberta-selo">Não descoberto</span>}<PreviaPoderWilddraw cartaId={destaque.id}/></div>
              </Suspense>
              <div className="aq-poderes-setas" role="group" aria-label="Navegar entre poderes">
                <button type="button" aria-label="Poder anterior" disabled={indicePoder<=0} onClick={()=>setCarta(cartas[indicePoder-1].id)}><ChevronLeft aria-hidden/></button>
                <span>Explore os poderes selecionados no catálogo</span>
                <button type="button" aria-label="Próximo poder" disabled={indicePoder>=cartas.length-1} onClick={()=>setCarta(cartas[indicePoder+1].id)}><ChevronRight aria-hidden/></button>
              </div>
            </article>}
            <div className="aq-poderes-catalogo">
              <h3>Catálogo de talentos</h3>
              {cartas.length===0&&<p>Nenhum poder encontrado para esta raridade.</p>}
              <div className="aq-cards">{cartas.map(c=><button className={"aq-card aq-r-"+c.raro} aria-pressed={c.id===destaque?.id} data-descoberto={poderesVistos.has(c.id)} aria-label={c.nome+(poderesVistos.has(c.id)?" · Descoberto":" · Não descoberto")} key={c.id} type="button" onClick={()=>abrirPoder(c.id)}>
                <span aria-hidden className="aq-poderes-estrelas">{"★".repeat(c.raro+1)}</span><MiniaturaPoderWilddraw carta={c}/><strong>{c.nome}</strong><small>{poderesVistos.has(c.id)?RARIDADE_LIMIAR[c.raro]:"Não descoberto"}</small></button>)}</div>
            </div>
          </div>
        </section>}
        {aba==="equipamento"&&<section className="aq-panel aq-painel-equipamentos">
          <header className="aq-section-title"><Shield aria-hidden/><h2>Equipamento</h2><div className="wd-equipamento-subabas" aria-label="Seções de equipamento"><button type="button" aria-pressed={secaoEquipamento==="itens"} onClick={()=>setSecaoEquipamento("itens")}>Itens</button><button type="button" aria-pressed={secaoEquipamento==="evolucao"} onClick={()=>setSecaoEquipamento("evolucao")}>Evolução</button></div></header>
          {secaoEquipamento==="evolucao"?<div className="wd-arvore-scroll"><ArvoreEvolucaoWilddraw key={p.idUsuario??"visitante"} conta={p.idUsuario}/></div>:<div className="aq-equipamento-corpo">
            <InventarioWilddraw key={p.idUsuario??"visitante"} idUsuario={p.idUsuario} reliquiaEquipada={reliquiaAtiva}
              avatar={(equipamentos,aprimoramentos,cosmetico)=><article className="aq-equipamento-visor">
                <header className="aq-equipamento-visor-cabeca"><Shield aria-hidden/><div><small data-classe-equipamento>{perfilClasseWilddraw(lerEvolucaoWilddraw(p.idUsuario)).nome}</small><h3>{nomeJogador}</h3></div></header>
                <Suspense fallback={<p className="aq-equipamento-carregando" role="status">Preparando seu arqueiro.</p>}><VisorAvatarWilddraw avatar={p.avatarJogador} equipamentos={equipamentos} aprimoramentos={aprimoramentos} cosmetico={cosmetico??null}/></Suspense>
              </article>}
              reliquias={<><div className="aq-equipa wd-relicario-intro"><Emblema/><div><h3 id="aq-relicario-titulo">Relíquias conquistadas</h3><p>Prêmios reais de eventos dão bônus na campanha. O kit de viagem é independente.</p></div></div>          {!!relicarios.length&&<section className="aq-relicario" aria-labelledby="aq-relicario-titulo">{relicarios.map(r=><div className="aq-equipa wd-relicario-item" key={r.id} data-raridade={r.raridade} data-equipada={reliquiaAtiva?.id===r.id||undefined}><Gem aria-hidden/><div><small className="wd-relicario-raridade">{ehTierReliquia(r.raridade)?({comum:"Comum",incomum:"Incomum",rara:"Rara",epica:"Épica",lendaria:"Lendária"} as const)[r.raridade]:"Indisponível"}{reliquiaAtiva?.id===r.id?" · Equipada":""}</small><h4>{r.nome}</h4>
              {ehTierReliquia(r.raridade)&&<p>{BONUS_RELIQUIAS_WILDDRAW[r.raridade].descricao}</p>}
              <button type="button" className="aq-rank-btn" aria-pressed={reliquiaAtiva?.id===r.id}
                disabled={!ehTierReliquia(r.raridade)} onClick={()=>{
                  if(!p.idUsuario)return;
                  const id=reliquiaAtiva?.id===r.id?"":r.id;
                  setEquipada({dono:p.idUsuario,id});
                  try{localStorage.setItem("wilddraw-reliquia:"+p.idUsuario,id);}catch{/* preferencia apenas nesta sessao */}
                }}>{reliquiaAtiva?.id===r.id?"Desequipar":"Equipar"}</button></div></div>)}
          </section>}                {!relicarios.length&&<p>Nenhuma relíquia conquistada ainda.</p>}
                <button type="button" className="aq-blue aq-tela" onClick={()=>navegar("eventos")}><Hammer aria-hidden/> Ver eventos</button></>}/>
          </div>}        </section>}
        {aba==="loja"&&<section className="aq-panel">
          <>{p.comercioOficial&&p.abrirOficial&&<button type="button" className="aq-gold" style={{marginBottom:12,fontSize:14}} onClick={p.abrirOficial}>Mercado entre jogadores — conta sincronizada</button>}</><LojaWilddraw key={p.idUsuario??"visitante"} conta={p.idUsuario} avatar={p.avatarJogador}/>
        </section>}
      </div>
      <nav className="aq-dock" aria-label={"Navegação do "+NOME_WILDDRAW}>
        {PESTANAS.map(({id,nome,Icone})=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>navegar(id)}><span><Icone aria-hidden/></span><strong>{nome}</strong></button>)}
      </nav>
    </div>
    {tutorialAtivo&&!carregandoMaqueteInicial&&<TutorialWilddraw key={identidadeDiario} idUsuario={p.idUsuario} nome={nomeJogador} primeiraPartida={tutorialAtivo.intro} fechar={()=>setTutorial(null)} continuar={continuarTutorial} abrirColecao={secao=>{setTutorial(null);navegar("mostruario");navegarMostruario(secao);}}/>}
    {livroAtivo&&!carregandoMaqueteInicial&&!tutorialAtivo&&<LivroNarrativaWilddraw idUsuario={p.idUsuario} capitulo={livroAtivo.capitulo} ultimo={p.campanha.capitulo} capitulos={p.capitulos}
      nome={nomeJogador} diario={diario} onDiario={atualizarDiario} onFechar={()=>fecharLivro()} onJogar={livroAtivo.intro?()=>fecharLivro("ler"):undefined} onPular={livroAtivo.intro?()=>fecharLivro("pular"):undefined}/>}
    {ajustesWilddraw&&!carregandoMaqueteInicial&&<ConfiguracoesWilddraw idUsuario={p.idUsuario} avatar={p.avatarJogador} preferenciaBiotipo={p.preferenciaBiotipo} onFechar={()=>setAjustesWilddraw(false)} onCompanheiros={()=>{setAjustesWilddraw(false);irCompanhia();}}/>}
    {carregandoMaqueteInicial&&<CarregamentoWilddraw tipo="abertura" voltar={p.voltar} pronto={maquetePronta} aoMontar={concluirMontagem} aoFinalizar={finalizarAbertura}/>}
  </main>;
}
