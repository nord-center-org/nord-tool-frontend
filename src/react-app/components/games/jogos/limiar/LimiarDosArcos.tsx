import {ConteudoConfiguracoesWilddraw,type PreferenciaBiotipoWilddraw} from "./ConfiguracoesWilddraw";
import type { TierReliquiaWilddraw } from "./reliquiasWilddraw";
import type { QuadroEvento } from "./replayEventoWilddraw";
import {ehDesafioCapituloWilddraw,type RegraEventoWilddraw} from "./eventosWilddraw";
import {listarCapitulosWilddraw,type CapituloWilddraw} from "./campanhaWilddraw";
import LivroNarrativaWilddraw from "./LivroNarrativaWilddraw";
import {deveApresentarArcoWilddraw,lembrarCapituloWilddraw,lerDiarioWilddraw,salvarDiarioWilddraw,type DiarioWilddraw} from "./narrativaWilddraw";
import { NOMES_ARQUEIROS } from "@/react-app/utils/games/nomesArqueiros";
import { nomeJogo } from "@/react-app/utils/games/catalogo";
import {useCallback,useEffect,useRef,useState,type ComponentProps} from "react";
import MolduraPartida from "../../comum/MolduraPartida";
import type { BiomaLimiar,ModoLimiar } from "@/react-app/utils/games/limiar";
import { PALETA_LIMIAR } from "./CenaLimiar";
import { criarMotorLimiar } from "./motorLimiar";
import "./HubArqueiros.css";
type Props=Omit<ComponentProps<typeof MolduraPartida>,"titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"textosSolo"> & { modo:ModoLimiar; bioma:BiomaLimiar; sementeInicial?:number; capituloInicial?:number; qualidadeCampoV2?:true; capituloReplay?:true; aoLiberarCapitulo?:(p:CapituloWilddraw)=>void; evento?:RegraEventoWilddraw; enviarReplay?:(quadros:QuadroEvento[])=>void; reliquia?:TierReliquiaWilddraw; idUsuarioSaldo?:number; preferenciaBiotipo?:PreferenciaBiotipoWilddraw };
function storageNarrativaLocal(){try{return globalThis.localStorage;}catch{return undefined;}}
export default function LimiarDosArcos({modo,bioma,vagas,sementeInicial,capituloInicial,qualidadeCampoV2,capituloReplay,aoLiberarCapitulo,evento,enviarReplay,reliquia,idUsuarioSaldo,preferenciaBiotipo,...resto}:Props){
  const desafioEspecial=ehDesafioCapituloWilddraw(modo,capituloReplay,evento);
  const narrativaSuspensa=useRef(false),ultimoCapitulo=useRef<CapituloWilddraw>({raiz:sementeInicial??0,capitulo:capituloInicial??1,bioma});
  const contexto=useRef({idUsuarioSaldo,modo,evento,enviarReplay,capituloReplay,vagas,remotas:resto.remotas,slotsBloqueados:resto.slotsBloqueados});
  contexto.current={idUsuarioSaldo,modo,evento,enviarReplay,capituloReplay,vagas,remotas:resto.remotas,slotsBloqueados:resto.slotsBloqueados};
  const [historia,setHistoria]=useState<{capitulo:CapituloWilddraw;fecho?:CapituloWilddraw;capitulos:CapituloWilddraw[];diario:DiarioWilddraw;conta:number}|null>(null);
  const [avisoCronica,setAvisoCronica]=useState("");
  const liberar=useCallback((novo:CapituloWilddraw)=>{
    if(resto.checkpointSalaWilddraw!==undefined)return;
    if(!ehDesafioCapituloWilddraw(contexto.current.modo,contexto.current.capituloReplay,contexto.current.evento))aoLiberarCapitulo?.(novo);
    const cfg=contexto.current,anterior=ultimoCapitulo.current;
    if(cfg.modo!=="expedicao"||cfg.evento||cfg.enviarReplay||cfg.capituloReplay||!cfg.idUsuarioSaldo||novo.raiz!==anterior.raiz||novo.capitulo<=anterior.capitulo)return;
    ultimoCapitulo.current=novo;
    const conta=cfg.idUsuarioSaldo,loja=storageNarrativaLocal(),diario=lerDiarioWilddraw(loja,conta,novo.raiz);
    if(!deveApresentarArcoWilddraw(novo,novo.capitulo,diario))return;
    // Em coop a partida permanece intocada. A crônica continua pendente no diário.
    if(cfg.vagas.length!==1||cfg.vagas[0]?.bot||cfg.vagas[0]?.privada||cfg.vagas[0]?.controle!==undefined||(cfg.slotsBloqueados??!!cfg.remotas)){
      setAvisoCronica("Nova crônica disponível no Livro das Fendas.");return;
    }
    const capitulos=listarCapitulosWilddraw(loja,String(conta),novo);
    const fecho=capitulos.find(c=>c.capitulo===novo.capitulo-1&&c.raiz===novo.raiz)??(anterior.capitulo===novo.capitulo-1?anterior:undefined);
    // Bloqueia o próximo passo imediatamente; não altera o callback ou a transição real do motor.
    narrativaSuspensa.current=true;
    setHistoria({capitulo:novo,fecho,capitulos,diario,conta});
  },[aoLiberarCapitulo,resto.checkpointSalaWilddraw]);
  const fecharHistoria=(acao?:"ler"|"pular")=>{
    if(historia&&acao)salvarDiarioWilddraw(storageNarrativaLocal(),historia.conta,historia.capitulo.raiz,lembrarCapituloWilddraw(historia.diario,historia.capitulo,acao));
    narrativaSuspensa.current=false;setHistoria(null);
  };
  useEffect(()=>()=>{narrativaSuspensa.current=false;},[]);
  const suspender=useCallback(()=>narrativaSuspensa.current,[]);
  const m=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g)=>criarMotorLimiar(c,vagas,modo,bioma,resto.checkpointSalaWilddraw!==undefined?{...g,idUsuarioPreferencias:idUsuarioSaldo}:g,sementeInicial,capituloInicial,liberar,evento,enviarReplay,reliquia,capituloReplay,resto.checkpointSalaWilddraw!==undefined?undefined:idUsuarioSaldo,false,qualidadeCampoV2),[vagas,modo,bioma,sementeInicial,capituloInicial,liberar,evento,enviarReplay,reliquia,capituloReplay,idUsuarioSaldo,qualidadeCampoV2,resto.checkpointSalaWilddraw]);
  return <div className={evento?.sentinela?"wilddraw-moldura wilddraw-sentinela":"wilddraw-moldura"}><MolduraPartida {...resto} onFim={desafioEspecial||resto.checkpointSalaWilddraw!==undefined?undefined:resto.onFim} telaLimpa placarSobreposto={false} controleSobreposto vagas={vagas} criarMotor={m} titulo={nomeJogo("limiar")} modoRotulo={evento?.nome??NOMES_ARQUEIROS[modo]} detalhe={PALETA_LIMIAR[bioma].nome}
    botoes={{a:modo==="expedicao"&&(!evento||desafioEspecial)?"Trocar / OK":"OK",b:evento?.sentinela?"Guarda":"Esquiva"}}
    ajudaTeclado={evento?.sentinela?"Você defende o centro imóvel e atira sozinho no inimigo mais próximo. Z ou Espaço confirma a carta; X alterna a carta ou ativa a guarda. Esc abre a pausa.":"WASD, setas, analógico ou toque para andar. Ataque automático. Z/Espaço ou A confirma a carta ou troca a arma; X alterna ou esquiva. Fique perto de um aliado caído para levantá-lo. Esc abre a pausa."}
    suspenderPorNarrativa={suspender} rotaAutosaveWilddraw={resto.checkpointSalaWilddraw===undefined&&!evento&&!enviarReplay&&!capituloReplay&&modo==="expedicao"&&Number.isSafeInteger(sementeInicial)&&sementeInicial!==undefined?{raiz:sementeInicial,capitulo:capituloInicial??1,bioma}:undefined}
    textosSolo={modo==="arena"?{venceu:"Arena concluída!",perdeu:"Desafio encerrado. Tente outra vez."}:modo==="expedicao"?{venceu:"Você atravessou o Limiar!",perdeu:"Você caiu. O capítulo recomeça com novos poderes.",revanche:"Tentar capítulo novamente"}:{venceu:"Você atravessou o Limiar!",perdeu:"O jardim ficou em silêncio."}} bpm={0} chaveAudioJogo="limiar" videoExtra={<ConteudoConfiguracoesWilddraw secao="visual" idUsuario={idUsuarioSaldo} preferenciaBiotipo={preferenciaBiotipo} durantePartida/>} umaRodada cooperativoContinuo={modo!=="arena"||!evento&&!enviarReplay} />{historia&&<LivroNarrativaWilddraw idUsuario={historia.conta} capitulo={historia.capitulo} fecho={historia.fecho} ultimo={historia.capitulo.capitulo} capitulos={historia.capitulos} nome={vagas[0]?.nome??"Viajante"} diario={historia.diario} onDiario={d=>{if(historia)setHistoria({...historia,diario:salvarDiarioWilddraw(storageNarrativaLocal(),historia.conta,historia.capitulo.raiz,d)});}} onFechar={()=>fecharHistoria()} onJogar={()=>fecharHistoria("ler")} onPular={()=>fecharHistoria("pular")} rotuloJogar="Continuar capítulo"/>}{avisoCronica&&<span role="status" className="sr-only">{avisoCronica}</span>}</div>;
}
