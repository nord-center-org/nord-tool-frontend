import {lazy,Suspense,useEffect,useId,useLayoutEffect,useMemo,useRef,useState,type KeyboardEvent} from "react";
import {Camera, Gamepad2, Settings2, Shield, Smartphone, Users, Volume2, X} from "lucide-react";
import PainelControles from "../../entrada/PainelControles";
import ConfiguracaoCameraWilddraw from "./ConfiguracaoCameraWilddraw";
import ConfiguracaoHudWilddraw from "./ConfiguracaoHudWilddraw";
import ConfiguracaoDesempenhoWilddraw from "./ConfiguracaoDesempenhoWilddraw";
import ConfiguracaoFeedbackWilddraw from "./ConfiguracaoFeedbackWilddraw";
import ConfiguracaoSomWilddraw from "./ConfiguracaoSomWilddraw";
import SeletorBiotipoWilddraw,{type PropsSeletorBiotipoWilddraw} from "./SeletorBiotipoWilddraw";
import type {AvatarConfig} from "../../../../utils/avatar";
import {avatarComBiotipoWilddraw,lerBiotipoWilddraw,salvarBiotipoWilddraw,type BiotipoWilddraw} from "./perfilAvatarWilddraw";
import "./ConfiguracoesWilddraw.css";

const VisorAvatarWilddraw=lazy(()=>import("./VisorAvatarWilddraw"));
export type PreferenciaBiotipoWilddraw=PropsSeletorBiotipoWilddraw;
type Secao="visual"|"som"|"controles"|"toque";
type Props={idUsuario?:number;avatar?:AvatarConfig;preferenciaBiotipo?:PreferenciaBiotipoWilddraw;durantePartida?:boolean};

/** Conteúdo compartilhado pelo Hub e pela pausa. Não abre salas, não reinicia o motor. */
export function ConteudoConfiguracoesWilddraw({secao,idUsuario,avatar,preferenciaBiotipo,durantePartida=false}:{secao:Secao}&Props){
 const [local,setLocal]=useState({valor:lerBiotipoWilddraw(idUsuario),persistido:true});
 useEffect(()=>setLocal({valor:lerBiotipoWilddraw(idUsuario),persistido:true}),[idUsuario]);
 const mudar=(valor:BiotipoWilddraw)=>{
  if(preferenciaBiotipo)preferenciaBiotipo.onChange(valor);
  else setLocal({valor,persistido:salvarBiotipoWilddraw(idUsuario,valor)});
 };
 const biotipo=preferenciaBiotipo??{...local,onChange:mudar};
 const [prever,setPrever]=useState(false);
 const avatarPrevia=useMemo(()=>avatar?avatarComBiotipoWilddraw(avatar,biotipo.valor):undefined,[avatar,biotipo.valor]);
 if(secao==="visual")return <div className="wd-ajustes-conteudo">
   <SeletorBiotipoWilddraw {...biotipo}/>
   {!durantePartida&&avatarPrevia&&<section className="wd-ajustes-visual-avatar"><div className="wd-ajustes-visual-cabeca"><div><strong>Seu personagem Wilddraw</strong><small>Base NordTool · aparência e trajes da jornada</small></div><button type="button" aria-expanded={prever} onClick={()=>setPrever(v=>!v)}>{prever?"Fechar prévia 3D":"Ver prévia 3D"}</button></div>{prever&&<Suspense fallback={<p role="status">Preparando seu personagem...</p>}><VisorAvatarWilddraw avatar={avatarPrevia}/></Suspense>}</section>}
   {durantePartida&&<p className="wd-ajustes-nota" role="note">O novo biotipo será usado na próxima partida; a silhueta atual não será remontada durante o combate.</p>}
   <ConfiguracaoCameraWilddraw idUsuario={idUsuario}/>
   <ConfiguracaoHudWilddraw idUsuario={idUsuario}/>
   <ConfiguracaoFeedbackWilddraw idUsuario={idUsuario}/>
   <ConfiguracaoDesempenhoWilddraw idUsuario={idUsuario}/>
 </div>;
 if(secao==="som")return <ConfiguracaoSomWilddraw idUsuario={idUsuario}/>;
 return <PainelControles embutido abaEmbutida={secao} onFechar={()=>{}}/>;
}

const abas=[{id:"visual",rotulo:"Aparência",Icone:Shield},{id:"som",rotulo:"Som",Icone:Volume2},
 {id:"controles",rotulo:"Controles",Icone:Gamepad2},{id:"toque",rotulo:"Toque",Icone:Smartphone}] as const;

/** Um diálogo interno no próprio Hub, sem navegar para o sistema do Nord Games. */
export default function ConfiguracoesWilddraw({idUsuario,avatar,preferenciaBiotipo,onFechar,onCompanheiros}:Props&{onFechar:()=>void;onCompanheiros:()=>void}){
 const dialogo=useRef<HTMLDialogElement>(null),fechar=useRef<HTMLButtonElement>(null),id=useId();
 const [aba,setAba]=useState<Secao>("visual");
 useLayoutEffect(()=>{const el=dialogo.current;if(!el)return;el.showModal();fechar.current?.focus();return()=>{if(el.open)el.close();};},[]);
 const mover=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{
  let n=-1;if(e.key==="ArrowRight")n=(i+1)%abas.length;else if(e.key==="ArrowLeft")n=(i+abas.length-1)%abas.length;
  else if(e.key==="Home")n=0;else if(e.key==="End")n=abas.length-1;
  if(n<0)return;e.preventDefault();setAba(abas[n].id);document.getElementById(id+"-"+abas[n].id)?.focus();
 };
 return <dialog ref={dialogo} className="wd-ajustes-dialog wd-ajustes-hub" aria-labelledby={id+"-titulo"} data-sem-atalho
   onCancel={e=>{e.preventDefault();onFechar();}} onClick={e=>{if(e.target===e.currentTarget)onFechar();}}>
   <div className="wd-ajustes-hub-caixa">
     <header className="wd-ajustes-cabecalho">
       <Settings2 aria-hidden/><div><small>Wilddraw · Pergaminho de opções</small><h2 id={id+"-titulo"}>Configurações da jornada</h2></div>
       <button ref={fechar} type="button" data-voltar-fechar onClick={onFechar} aria-label="Fechar configurações do Wilddraw"><X aria-hidden/></button>
     </header>
     <div className="wd-ajustes-abas" role="tablist" aria-label="Configurações do Wilddraw">
       {abas.map(({id:secao,rotulo,Icone},i)=><button type="button" role="tab" id={id+"-"+secao} aria-selected={aba===secao}
        tabIndex={aba===secao?0:-1} aria-controls={id+"-painel"} key={secao} onKeyDown={e=>mover(e,i)} onClick={()=>setAba(secao)}><Icone aria-hidden/>{rotulo}</button>)}
     </div>
     <div className="wd-ajustes-rolagem" id={id+"-painel"} role="tabpanel" tabIndex={0} aria-labelledby={id+"-"+aba}>
       <ConteudoConfiguracoesWilddraw secao={aba} idUsuario={idUsuario} avatar={avatar} preferenciaBiotipo={preferenciaBiotipo}/>
       {aba==="visual"&&<div className="wd-ajustes-nota"><Camera aria-hidden/> A câmera e a aparência são preferências pessoais salvas neste aparelho.</div>}
     </div>
     <footer className="wd-ajustes-rodape">
       <button type="button" onClick={onCompanheiros}><Users aria-hidden/> Companheiros</button>
       <button type="button" onClick={onFechar} className="wd-ajustes-principal">Voltar ao jogo</button>
     </footer>
   </div>
 </dialog>;
}
