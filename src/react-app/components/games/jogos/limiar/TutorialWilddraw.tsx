import {lazy,Suspense,useEffect,useMemo,useRef,useState} from "react";
import {BookOpen,Compass,Shield,Sparkles,X,Play,Check,RotateCcw} from "lucide-react";
import {Controles} from "../../entrada/entrada";
import ControleVirtual from "../../entrada/ControleVirtual";
import {avancarEnsaioWilddraw,concluiuEnsaioWilddraw,guardarTutorialWilddraw,iniciarEnsaioWilddraw} from "./estadoTutorialWilddraw";
import "./TutorialWilddraw.css";

const TreinoLivreWilddraw=lazy(()=>import("./ArenaTreinoLivreWilddraw"));
type SecaoTreino="cenarios"|"bestiario"|"poderes";
interface Props{idUsuario?:number;primeiraPartida?:boolean;nome:string;fechar:()=>void;continuar:()=>void;abrirColecao:(secao:SecaoTreino)=>void}
const ETAPAS=[
  {chave:"moveu",titulo:"Atravesse a fenda",texto:"Caminhe com o direcional, teclado ou controle. Os seus disparos na campanha são automáticos quando houver um alvo ao alcance.",Icone:Compass},
  {chave:"esquivou",titulo:"Desvie do perigo",texto:"Enquanto se move, use Esquiva (B) para um salto rápido. As cargas se regeneram durante a partida.",Icone:Shield},
  {chave:"confirmou",titulo:"Escolha um poder",texto:"A confirma o talento em destaque. Na campanha, você escolhe entre três opções sem cronômetro.",Icone:Sparkles},
] as const;
/** Um ensaio de entradas do controle, fora da simulação de partidas.
 * Não constrói motor, sala, drop, descoberta, placar ou recompensa. */
export default function TutorialWilddraw({idUsuario,primeiraPartida,nome,fechar,continuar,abrirColecao}:Props){
  const dialogo=useRef<HTMLDialogElement>(null),controles=useMemo(()=>new Controles(),[]);
  const atual=useRef(iniciarEnsaioWilddraw()),[ensaio,setEnsaio]=useState(atual.current),[aviso,setAviso]=useState("");
  const concluido=concluiuEnsaioWilddraw(ensaio),[livre,setLivre]=useState(false);
  const fecharRef=useRef(fechar);fecharRef.current=fechar;
  useEffect(()=>{const d=dialogo.current;d?.showModal();const esc=(ev:KeyboardEvent)=>{if(ev.key==="Escape"&&d?.open){ev.preventDefault();ev.stopImmediatePropagation();fecharRef.current();}};window.addEventListener("keydown",esc,true);return()=>{window.removeEventListener("keydown",esc,true);d?.close();};},[]);
  useEffect(()=>{
    if(livre)return;
    controles.ligar();let frame=0,ultimo=0,ultimaTela=0;
    const passo=(tempo:number)=>{
      if(ultimo){atual.current=avancarEnsaioWilddraw(atual.current,controles.ler(),(tempo-ultimo)/1000);
        if(tempo-ultimaTela>30){setEnsaio(atual.current);ultimaTela=tempo;}}
      ultimo=tempo;frame=requestAnimationFrame(passo);
    };
    frame=requestAnimationFrame(passo);
    return ()=>{cancelAnimationFrame(frame);controles.desligar();};
  },[controles,livre]);
  const pular=()=>{const r=guardarTutorialWilddraw(idUsuario,"dispensar",atual.current);if(!r.ok)setAviso(r.motivo);continuar();};
  const concluir=()=>{
    const r=guardarTutorialWilddraw(idUsuario,"concluir",atual.current);
    if(!r.ok){setAviso(r.motivo);return;}
    continuar();
  };
  const reiniciar=()=>{atual.current=iniciarEnsaioWilddraw();setEnsaio(atual.current);setAviso("");};
  return <dialog ref={dialogo} className="wd-tutorial" aria-labelledby="wd-tutorial-titulo" onCancel={e=>{e.preventDefault();fechar();}}>
    <header className="wd-tutorial-cabeca"><BookOpen aria-hidden/><div><small>Livro das Fendas · treino livre</small><h2 id="wd-tutorial-titulo">O chamado do guardião</h2></div><button type="button" className="wd-tutorial-fechar" data-voltar-fechar onClick={fechar} aria-label="Fechar tutorial"><X aria-hidden/></button></header>
    <p className="wd-tutorial-conta">Antes de atravessar o portal, {nome}, conheça os seus controles. Este campo é só de treino: não concede recompensas, descobertas nem pontos.</p>
    <div className="wd-tutorial-seletor" role="group" aria-label="Tipo de prática"><button type="button" aria-pressed={!livre} onClick={()=>setLivre(false)}>Guia rápido</button><button type="button" aria-pressed={livre} onClick={()=>setLivre(true)}>Treino livre</button></div>
    {livre?<Suspense fallback={<p role="status">Preparando o campo de treino…</p>}><TreinoLivreWilddraw/></Suspense>:<><div className="wd-tutorial-corpo">
      <div className="wd-tutorial-pratica"><div className="wd-tutorial-mapa" aria-label="Campo de ensaio dos controles">
        <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden className="wd-tutorial-runas"><path d="M8 83 Q50 26 95 72T204 22T236 10" fill="none" stroke="#b7a474" strokeDasharray="4 5"/><circle cx="120" cy="50" r="38" fill="none" stroke="#9a9c68" strokeDasharray="2 8"/><path d="M120 18l20 24-20 24-20-24z" fill="#6d855080" stroke="#d9ba74"/><path d="M120 20v44m-18-22h36" stroke="#e6c783" opacity=".6"/></svg>
        <span className="wd-tutorial-marca" aria-hidden data-esquiva={ensaio.esquivaAte>ensaio.tempo||undefined} style={{left:100*ensaio.x+"%",top:100*ensaio.y+"%"}}><Compass/></span>
        <span className="wd-tutorial-mapa-legenda">Ensaio · sem inimigos</span>
      </div><div className="wd-tutorial-virtual"><ControleVirtual controles={controles} rotuloA="Confirmar" rotuloB="Esquiva"/></div></div>
      <ol className="wd-tutorial-etapas">{ETAPAS.map(({chave,titulo,texto,Icone},i)=><li key={chave} data-pronto={ensaio[chave]}><span className="wd-tutorial-emblema">{ensaio[chave]?<Check aria-hidden/>:<Icone aria-hidden/>}</span><div><strong>{i+1}. {titulo}</strong><p>{texto}</p><small>{ensaio[chave]?"Praticado":"Aguardando"}</small></div></li>)}</ol>
    </div>
    </>}<nav className="wd-tutorial-consultas" aria-label="Consultar coleção"><button type="button" onClick={()=>abrirColecao("cenarios")}>Explorar cenários</button><button type="button" onClick={()=>abrirColecao("bestiario")}>Ver criaturas</button><button type="button" onClick={()=>abrirColecao("poderes")}>Prévia dos poderes</button></nav>
    <div className="wd-tutorial-rodape">{!livre&&<button type="button" onClick={reiniciar} aria-label="Reiniciar treino"><RotateCcw aria-hidden/> Repetir treino</button>}{primeiraPartida?<button type="button" onClick={pular}>Pular e jogar</button>:<button type="button" onClick={fechar}>Voltar</button>}<button className="wd-tutorial-principal" type="button" disabled={!concluido||livre} onClick={concluir}><Play aria-hidden/> {primeiraPartida?"Concluir e jogar":"Concluir treino"}</button></div>
    {!livre&&<small role="status" className="wd-tutorial-status">{aviso||(`${[ensaio.moveu,ensaio.esquivou,ensaio.confirmou].filter(Boolean).length}/3 práticas realizadas`)}</small>}
  </dialog>;
}
