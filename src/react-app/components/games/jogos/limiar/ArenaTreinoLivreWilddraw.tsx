import {useEffect,useRef,useState,useMemo} from "react";
import {avatarPadrao} from "../../../../utils/avatar";
import {quadroLimiar,type BiomaLimiar} from "../../../../utils/games/limiar";
import {cartaEvolucaoPoderWilddraw} from "../../../../utils/games/evolucaoPoderWilddraw";
import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar";
import {ESPECIAIS_EQUIPAMENTO_WILDDRAW,type EspecialEquipamentoIdWilddraw} from "../../../../utils/games/especialEquipamentoWilddraw";
import {ARMAS_FANTASIA_WILDDRAW,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw";
import {criarTreinoLivreWilddraw,MODOS_TREINO_WILDDRAW,TREINO_WILDDRAW_PADRAO,type ModoTreinoWilddraw,type OpcoesTreinoWilddraw} from "./treinoLivreWilddraw";
import {criarMotorLimiar} from "./motorLimiar";
import {Controles} from "../../entrada/entrada";
import ControleVirtual from "../../entrada/ControleVirtual";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw";

const ROTAS={ecos:"Recolher ecos",limpar:"Limpar a área",resistir:"Resistir à horda"};
type Treino=ReturnType<typeof criarTreinoLivreWilddraw>;
export default function TreinoLivreWilddraw(){
 const arena=useRef<HTMLDivElement>(null),treino=useRef<Treino|null>(null),controle=useMemo(()=>new Controles(),[]),especialPendente=useRef(false);
 const [opcoes,setOpcoes]=useState(TREINO_WILDDRAW_PADRAO),[versao,setVersao]=useState(0),[resumo,setResumo]=useState<ReturnType<Treino["resumo"]>|null>(null),[erro,setErro]=useState(false),[meta,setMeta]=useState("");
 const [pausa,setPausa]=useState(false),pausado=useRef(false),eventos=useRef<Treino["estado"]["eventos"]>([]);
 const mudar=<K extends keyof OpcoesTreinoWilddraw>(k:K,v:OpcoesTreinoWilddraw[K])=>{setOpcoes(o=>({...o,[k]:v}));setPausa(false);pausado.current=false;};
 useEffect(()=>{
  const box=arena.current;if(!box)return;box.dataset.carregando="true";setErro(false);setResumo(null);setMeta("");especialPendente.current=false;eventos.current=[];
  let motor:ReturnType<typeof criarMotorLimiar>;const e=criarTreinoLivreWilddraw(opcoes);treino.current=e;
  try{motor=criarMotorLimiar(box,[{nome:"Treino",bot:null,avatar:avatarPadrao(0),privada:true}],e.estado.modo,opcoes.bioma,{morte(){},vibrarLocal(){},privado(){}},undefined,1,undefined,undefined,undefined,undefined,undefined,undefined,true);}catch{box.dataset.carregando="false";setErro(true);treino.current=null;return;}
  controle.ligar();let raf=0,anterior=0,acum=0,rede=0,ultima=0,carregando=true;
  const ro=new ResizeObserver(()=>motor.redimensionar?.());ro.observe(box);
  const publicar=()=>{motor.aplicar?.(quadroLimiar(e.estado,0),eventos.current);eventos.current=[];};
  publicar();setResumo(e.resumo());
  function loop(t:number){const dt=anterior?Math.min(.085,(t-anterior)/1000):0;anterior=t;
   if(!document.hidden){if(carregando){motor.desenhar(1,0,"jogando",null);const cv=box!.querySelector<HTMLCanvasElement>("canvas[data-visual]"),gl=box!.querySelector<HTMLCanvasElement>("canvas[data-mobs-pendentes]");carregando=!(cv?.dataset.visual==="2d"||cv?.dataset.visual==="3d"&&gl?.dataset.mobsPendentes==="0");box!.dataset.carregando=String(carregando);}
    else if(!pausado.current){acum+=dt;rede+=dt;while(acum>=1/60){eventos.current.push(...e.avancar(controle.ler(),especialPendente.current));especialPendente.current=false;acum-=1/60;}if(rede>=1/30){publicar();rede%=1/30;}motor.desenhar(Math.min(1,acum*60),dt,"jogando",null);if(t-ultima>=120){ultima=t;setResumo(e.resumo());setMeta(box!.querySelector(".wilddraw-meta")?.textContent??"");}}
    else{controle.ler();acum=rede=0;}
   }raf=requestAnimationFrame(loop);
  }raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);ro.disconnect();controle.desligar();treino.current=null;motor.destruir();};
 },[opcoes,versao,controle]);
 const modo=MODOS_TREINO_WILDDRAW[opcoes.modo],campanha=opcoes.modo==="campanha",especial=resumo?.especial,resta=especial?Math.max(0,Math.ceil((especial.prontoEm-(resumo?.passo??0))/60)):0;
 const tocarEspecial=()=>{if(especial&&!resta&&!pausado.current)especialPendente.current=true;};
 return <section className="wd-treino-livre" aria-label="Treino livre no motor real"><p className="wd-treino-aviso">Arena de prática · tudo é descartado ao sair. Sem moedas, itens, descobertas, save, sala ou ranking na conta.</p>
  <div className="wd-treino-filtros"><label>Modalidade<select value={opcoes.modo} onChange={e=>mudar("modo",e.currentTarget.value as ModoTreinoWilddraw)}>{Object.entries(MODOS_TREINO_WILDDRAW).map(([id,v])=><option key={id} value={id}>{v.nome}</option>)}</select></label>
  <label>Bioma<select value={opcoes.bioma} onChange={e=>mudar("bioma",e.currentTarget.value as BiomaLimiar)}>{BIOMAS_WILDDRAW.map(b=><option key={b.id} value={b.id}>{b.nome}</option>)}</select></label>
  {campanha&&<><label>Arma principal<select value={opcoes.arma} onChange={e=>mudar("arma",e.currentTarget.value as ArmaFantasiaWilddraw)}>{Object.entries(ARMAS_FANTASIA_WILDDRAW).map(([id,a])=><option key={id} value={id}>{a.nome}</option>)}</select></label><label>Arma reserva<select value={opcoes.reserva} onChange={e=>mudar("reserva",e.currentTarget.value as ArmaFantasiaWilddraw)}>{Object.entries(ARMAS_FANTASIA_WILDDRAW).map(([id,a])=><option key={id} value={id}>{a.nome}</option>)}</select></label><label>Amuleto de treino<select value={opcoes.especial} onChange={e=>mudar("especial",e.currentTarget.value as EspecialEquipamentoIdWilddraw)}>{Object.entries(ESPECIAIS_EQUIPAMENTO_WILDDRAW).map(([id,a])=><option key={id} value={id}>{a.nome}</option>)}</select></label></>}
  </div><p className="wd-treino-dica">{modo.dica}</p><div ref={arena} className="wd-treino-arena" data-carregando="true" aria-label="Campo de prática">{erro&&<p role="alert">Não foi possível iniciar a arena. Tente reiniciar.</p>}</div>
  <div className="wd-treino-hud" aria-label="Estado da prática"><span>Vida <b>{resumo?.vida??0}/{resumo?.teto??0}</b></span><span>Onda <b>{resumo?.onda??0}</b></span><span>Abates <b>{resumo?.abates??0}</b></span><span>Arma <b>{ARMAS_FANTASIA_WILDDRAW[resumo?.arma??"arco"].nome}{resumo?.troca?" · trocando…":""}</b></span></div>
  {meta&&<p className="wd-treino-dica" aria-label="Objetivo atual">{meta}</p>}
  {resumo?.ofertas.length? <div className="wd-treino-escolhas" aria-label="Talentos da prática">{resumo.ofertas.map((id,i)=><button key={id} type="button" data-ativo={i===resumo.indice} disabled={pausa} onClick={()=>{treino.current?.escolher(id);if(treino.current)setResumo(treino.current.resumo());}}>{(treino.current?.estado.evolucaoPoderV1?cartaEvolucaoPoderWilddraw(treino.current.estado.jogadores[0],id):undefined)?.nome??CARTA_LIMIAR[id]?.nome??id}</button>)}</div>:null}
  {resumo?.rotas.length?<div className="wd-treino-escolhas" aria-label="Escolha de rota">{resumo.rotas.map((id,i)=><button key={id} type="button" data-ativo={i===resumo.indiceRota} disabled={pausa} onClick={()=>{treino.current?.rota(id);if(treino.current)setResumo(treino.current.resumo());}}>{ROTAS[id]}</button>)}</div>:null}
  <div className="wd-tutorial-virtual"><ControleVirtual controles={controle} rotuloA="Trocar / OK" rotuloB={opcoes.modo==="sentinela"?"Guarda":"Esquiva"}/></div>
  <div className="wd-treino-acoes">{especial&&<button type="button" disabled={!!resta||pausa} onClick={tocarEspecial}>{ESPECIAIS_EQUIPAMENTO_WILDDRAW[especial.id].nome}{resta?` · ${resta}s`:" · usar"}</button>}<button type="button" aria-pressed={pausa} onClick={()=>{pausado.current=!pausa;setPausa(!pausa);}}>{pausa?"Continuar treino":"Pausar treino"}</button><button type="button" onClick={()=>{pausado.current=false;setPausa(false);setVersao(v=>v+1);}}>Reiniciar arena</button></div>
  {resumo?.fase==="fim"&&<p role="status">Prática encerrada. Reinicie para tentar novamente.</p>}
 </section>;
}
