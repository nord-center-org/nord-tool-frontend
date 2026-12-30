import type { MotorJogo } from "../../comum/MolduraPartida";
import { lerCameraWilddraw, sinaisCameraWilddraw, atualizarZoomCameraWilddraw } from "./preferenciaCameraWilddraw";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { rotaReinicioCapituloWilddraw } from "../../../../utils/games/reinicioCapituloWilddraw.ts";
import { cancelarRecorrentesWilddraw } from "./recompensasRecorrentesWilddraw";
import { cancelarTreinoFichasWilddraw, configurarTreinoFichasWilddraw } from "./treinoFichasMotorWilddraw";
import { criarLimiar, escolherRotaLimiar, aplicarCartaLimiar, passoLimiar, itensVisiveisCoopWilddraw, LARGURA_LIMIAR as W, ALTURA_LIMIAR as H, próximoNível, quadroLimiar, expandirQuadroLimiar, type EstadoLimiar } from "@/react-app/utils/games/limiar";
import { diaArenaWilddraw } from "@/react-app/utils/games/arenaPveWilddraw";
import { novaPartidaSaldoWilddraw } from "./saldoWilddraw";
import { niveisReforcosWilddraw } from "./reforcosWilddraw";
import { lerInventarioWilddraw } from "./dadosInventarioWilddraw";
import { lerAprimoramentosDaContaWilddraw, aparenciaAprimoramentosWilddraw } from "./aprimoramentosWilddraw";
import { lerEvolucaoWilddraw } from "./evolucaoPermanenteWilddraw";
import { aplicarEquipamentoLocalWilddraw, aplicarSnapshotEquipamentoWilddraw, snapshotDaAparenciaWilddraw } from "./atributosPermanentesWilddraw";
import { registrarClasseDaCampanhaWilddraw, classeHibridaValidaWilddraw, CLASSES_HIBRIDAS_WILDDRAW } from "./classesHibridasWilddraw";
import { familiarPermanenteDaContaWilddraw } from "./familiaresPermanentesWilddraw";
import { equipamentosDoAvatarWilddraw, aprimoramentosDoAvatarWilddraw } from "./equipamentoVisualAvatarWilddraw";
import { aplicarReliquiaWilddraw } from "./reliquiasWilddraw";
import { fixarDificuldadeCapituloWilddraw } from "../../../../utils/games/dificuldadeCapituloWilddraw.ts";
import { cosmeticoDoAvatarWilddraw } from "./cosmeticosVisuaisWilddraw";
import { prepararEntradaSeguraWilddraw, marcoEntradaWilddraw } from "../../../../utils/games/entradaSeguraWilddraw.ts";
import { cueTalentoWilddraw } from "./audioOriginalWilddraw";
import { registrarQuadro, LIMITE_TICKS_EVENTO, simularQuadroEvento } from "./replayEventoWilddraw";
import { fixarConsequenciaArcoWilddraw, concluirConsequenciaArcoWilddraw } from "./registroConsequenciaArcoWilddraw";
import { prepararConsequenciaArcoWilddraw } from "@/react-app/utils/games/consequenciaArcoWilddraw";
import { guardarRecordeCercoWilddraw } from "./recordesCercoWilddraw";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { transicaoBiomaWilddraw } from "./transicoesWilddraw";
import { PALETA_LIMIAR } from "./CenaLimiar";
import { DURACAO_EFEITO_FAMILIAR_PERMANENTE } from "./efeitosFamiliaresPermanentesWilddraw";
import { duracaoMeteoroWilddraw } from "./meteorosWilddraw";
import { DURACAO_LAMINA_VOO } from "./laminasVooWilddraw";
import { VISUAL_HALO, DURACAO_HALO } from "./poderHaloWilddraw";
import { VISUAL_LANTERNA, DURACAO_LANTERNA } from "./poderLanternaWilddraw";
import { PODER_QUARTZO } from "./poderQuartzoWilddraw";
import { VISUAL_REGENTE } from "./poderRegenteWilddraw";
import { perfilFeedbackWilddraw } from "./feedbackWilddraw";
import { mapaDaPartidaWilddraw } from "./mapaPartidaWilddraw";
import { obstaculosDestrutiveisWilddraw } from "@/react-app/utils/games/destruicaoWilddraw";
import { vistaWilddraw } from "./enquadramentoWilddraw";
import { observarDiarioCombateWilddraw } from "./registroDiarioCombateWilddraw";
import { cartaEvolucaoPoderWilddraw } from "../../../../utils/games/evolucaoPoderWilddraw";
import { CARTA_LIMIAR } from "@/react-app/utils/games/cartasLimiar";
import { perfilArmaWilddraw } from "./catalogoArmasFantasiaWilddraw";
import { serializar, desserializar } from "@/react-app/utils/games/espelho";
import type { ContextoRecursosMotorLimiarWilddraw } from './recursosMotorLimiarWilddraw';
import type { ContextoEconomiaMotorLimiarWilddraw } from './economiaMotorLimiarWilddraw';
import type { ContextoEfeitosMotorLimiarWilddraw } from './efeitosMotorLimiarWilddraw';
import type { ContextoFallbackMotorLimiarWilddraw } from './fallbackMotorLimiarWilddraw';
import type { ContextoHudMotorLimiarWilddraw } from './hudMotorLimiarWilddraw';
export function criarCicloMotorLimiarWilddraw(ctxBaseMotor:ContextoRecursosMotorLimiarWilddraw, ctxEconomiaMotor:ContextoEconomiaMotorLimiarWilddraw, ctxEfeitosMotor:ContextoEfeitosMotorLimiarWilddraw, ctxFallbackMotor:ContextoFallbackMotorLimiarWilddraw, ctxHudMotor:ContextoHudMotorLimiarWilddraw):MotorJogo&{ajustarPrevia?:(zoom:number,x:number,y:number)=>void;repetirCheckpointEconomia?:()=>void;flushCheckpointEconomia?:()=>Promise<boolean>}{
return {
    ajustarPrevia(zoom:number,x:number,y:number){if(!ctxBaseMotor.previa)return;
      ctxBaseMotor.zoomEnsaio=Math.max(1.4,Math.min(3,zoom));ctxBaseMotor.focoEnsaio={x,y};ctxEconomiaMotor.correções.length=0;ctxEconomiaMotor.textos.length=0;ctxBaseMotor.derrotas.limpar();ctxBaseMotor.destaques.limpar();ctxEconomiaMotor.zoomFallback=lerCameraWilddraw().zoom;ctxBaseMotor.e=null;ctxEfeitosMotor.animacaoFallback.limpar();
      ctxBaseMotor.cena?.ajustarPrevia(ctxBaseMotor.zoomEnsaio,x,y);ctxEconomiaMotor.redimensionar();
    },
    repetirCheckpointEconomia:ctxBaseMotor.gravador?()=>{if(ctxBaseMotor.checkpointEconomia==="falha")ctxBaseMotor.salvarCheckpointEconomia();}:undefined,
    flushCheckpointEconomia:ctxBaseMotor.gravador?ctxBaseMotor.salvarCheckpointEconomia:undefined,
    slot:ctxBaseMotor.gravador||ctxBaseMotor.previa||ctxBaseMotor.treinoEvento||ctxBaseMotor.desafioEspecial?undefined:criarSlotNativo("limiar",ctxBaseMotor.evento?[ctxBaseMotor.modo,ctxBaseMotor.bioma,ctxBaseMotor.evento.id]:[ctxBaseMotor.modo,ctxBaseMotor.bioma],ctxBaseMotor.vagas,()=>({estado:ctxBaseMotor.e,tempo:ctxBaseMotor.tempo}),n=>{ctxBaseMotor.limparTravessiaCerco();ctxEconomiaMotor.registrarSaldo();ctxBaseMotor.e=n.estado;ctxBaseMotor.especialPendente=false;if(ctxBaseMotor.e){if(ctxBaseMotor.objetivosBiomaCasual&&!ctxBaseMotor.capituloReplay&&ctxBaseMotor.e.objetivosCapituloV1&&ctxBaseMotor.e.combateV3&&ctxBaseMotor.e.modo==="expedicao"&&!ctxBaseMotor.e.tituloEvento&&!ctxBaseMotor.e.capituloReplay){ctxBaseMotor.e.objetivosBiomaAposAvancoV1=true;ctxBaseMotor.e.ondasTaticasAposAvancoV1=true;}ctxEconomiaMotor.migrarSaldoLegado(ctxBaseMotor.e);ctxEconomiaMotor.configurarLoot(ctxBaseMotor.e);ctxEconomiaMotor.atualizarMoedasConclusao(ctxBaseMotor.e);}ctxBaseMotor.ultimoCredito="";ctxEconomiaMotor.registrarSaldo();if(ctxBaseMotor.e&&!ctxBaseMotor.e.fluxoV2){ctxBaseMotor.e.fluxoV2=true;ctxBaseMotor.e.andarCenario=ctxBaseMotor.e.andar;}ctxBaseMotor.tempo=n.tempo;ctxBaseMotor.pendentes=[];ctxBaseMotor.escolha=null;ctxBaseMotor.escolhaRota=null;ctxBaseMotor.chave="";ctxEconomiaMotor.correções.length=0;ctxEconomiaMotor.textos.length=0;ctxBaseMotor.derrotas.limpar();ctxBaseMotor.destaques.limpar();ctxEconomiaMotor.zoomFallback=lerCameraWilddraw().zoom;},true),
    iniciarRodada(){ctxBaseMotor.marcoAdmissao=undefined;if(ctxBaseMotor.gravador){if(ctxBaseMotor.motorEconomiaIniciado)return;ctxBaseMotor.motorEconomiaIniciado=true;ctxBaseMotor.e=ctxBaseMotor.gravador.estado;ctxBaseMotor.pendentes=[];ctxEconomiaMotor.correções.length=0;ctxEconomiaMotor.textos.length=0;ctxBaseMotor.derrotas.limpar();ctxBaseMotor.destaques.limpar();ctxBaseMotor.escolha=null;ctxBaseMotor.escolhaRota=null;ctxBaseMotor.chave="";return;}const reinicio=!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.evento&&!ctxBaseMotor.treinoEvento?rotaReinicioCapituloWilddraw(ctxBaseMotor.e):undefined;ctxBaseMotor.especialPendente=false;if(ctxBaseMotor.e){cancelarRecorrentesWilddraw(ctxBaseMotor.e);if(ctxBaseMotor.treinoEvento)cancelarTreinoFichasWilddraw(ctxBaseMotor.e);}ctxEconomiaMotor.ultimoMarcoRecorrente=0;ctxEconomiaMotor.fichaTreinoEncerrada=undefined;ctxBaseMotor.limparTravessiaCerco();ctxEconomiaMotor.registrarSaldo();ctxBaseMotor.ultimoCredito="";ctxEconomiaMotor.moedasConclusaoConfirmadas=0;const semente=reinicio?.raiz??ctxBaseMotor.evento?.semente??(ctxBaseMotor.sementeInicial!==undefined&&ctxBaseMotor.modo==="expedicao"?ctxBaseMotor.sementeInicial:ctxBaseMotor.primeiraRodada&&ctxBaseMotor.sementeInicial!==undefined?ctxBaseMotor.sementeInicial:Math.floor(Math.random()*0x100000000));ctxBaseMotor.primeiraRodada=false;ctxBaseMotor.e=criarLimiar({modo:ctxBaseMotor.modo,bioma:reinicio?.bioma??ctxBaseMotor.bioma,semente,terrenoProcedural:true,campoNovo:reinicio?reinicio.campoNovo:true,qualidadeCampoV2:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&(ctxBaseMotor.modo==="expedicao"?(reinicio?reinicio.qualidadeCampoV2:ctxBaseMotor.qualidadeCampoV2):!ctxBaseMotor.evento||ctxBaseMotor.evento.cercoInfinito)?true:undefined,fluxoV2:true,combateV3:ctxBaseMotor.enviarReplay?undefined:true,impactoFlechaV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&(!ctxBaseMotor.evento||ctxBaseMotor.evento.cercoInfinito&&!ctxBaseMotor.evento.edicao)?true:undefined,recompensaConclusaoV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&!ctxBaseMotor.capituloReplay&&ctxBaseMotor.modo==="expedicao"?true:undefined,chefesFinaisV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,subchefesV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,balanceamentoModoV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento?true:undefined,recompensasCoopV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.desafioEspecial?true:undefined,relicarioProvasV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="selo"?true:undefined,arenaDiaV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="arena"?diaArenaWilddraw():undefined,defesaTipadaV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,raridadePoderV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,sinergiasPoderV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,classesHibridasV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,equilibrioLivreV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,elementosCombateV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,desafioOndaV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,limiteAtivosV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,especialEquipamentoV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,evolucaoPoderV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.modo==="expedicao"?true:undefined,rotaObjetivosV2:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&ctxBaseMotor.modo==="objetivos"?true:undefined,objetivosCapituloV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&ctxBaseMotor.modo==="expedicao"?true:undefined,objetivosBiomaV1:reinicio?reinicio.objetivosBiomaV1:ctxBaseMotor.lerFormatoCapitulo(semente,ctxBaseMotor.capituloInicial,ctxBaseMotor.bioma),objetivosBiomaAposAvancoV1:ctxBaseMotor.objetivosBiomaCasual&&!ctxBaseMotor.capituloReplay?true:undefined,ondasTaticasV1:reinicio?reinicio.ondasTaticasV1:ctxBaseMotor.lerOndasCapitulo(semente,ctxBaseMotor.capituloInicial,ctxBaseMotor.bioma),ondasTaticasAposAvancoV1:ctxBaseMotor.objetivosBiomaCasual&&!ctxBaseMotor.capituloReplay?true:undefined,perigosCapituloV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&ctxBaseMotor.modo==="expedicao"?true:undefined,sentinelaDefesaV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&ctxBaseMotor.evento?.sentinela?true:undefined,cercoCenariosV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&ctxBaseMotor.evento?.cercoInfinito&&!ctxBaseMotor.evento.sentinela?true:undefined,cercoMissoesV1:!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&ctxBaseMotor.evento?.id==="cerco-infinito"&&!ctxBaseMotor.evento.edicao&&!ctxBaseMotor.evento.treinoEvento?true:undefined,sementeCombate:ctxBaseMotor.enviarReplay?undefined:ctxBaseMotor.treinoEvento?ctxBaseMotor.evento?.semente:Math.floor(Math.random()*0x100000000),capituloReplay:ctxBaseMotor.capituloReplay,capituloInicial:reinicio?.capitulo??ctxBaseMotor.capituloInicial,evento:ctxBaseMotor.evento,bots:ctxBaseMotor.vagas.map(v=>v.bot)});if(ctxBaseMotor.arcoCasual&&(reinicio?reinicio.arcoNarrativoV1:ctxBaseMotor.lerArcoCapitulo(semente,ctxBaseMotor.capituloInicial,ctxBaseMotor.bioma)))ctxBaseMotor.e.arcoNarrativoV1=true;if(reinicio?.barreiras)ctxBaseMotor.e.barreiras=reinicio.barreiras;if(ctxBaseMotor.e.combateV3&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.desafioEspecial)ctxBaseMotor.e.idPartidaSaldo=novaPartidaSaldoWilddraw();if(ctxBaseMotor.treinoEvento)configurarTreinoFichasWilddraw(ctxBaseMotor.e,ctxBaseMotor.evento,{conta:ctxBaseMotor.idUsuario,partida:novaPartidaSaldoWilddraw(),local:ctxBaseMotor.local,previa:ctxBaseMotor.previa,ranqueado:!!ctxBaseMotor.enviarReplay,privada:ctxBaseMotor.privada>=0});ctxEconomiaMotor.configurarLoot(ctxBaseMotor.e);if(!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.evento&&ctxBaseMotor.e.modo==="expedicao"){const contexto={modo:ctxBaseMotor.e.modo,ranqueado:false,evento:false,combateV3:!!ctxBaseMotor.e.combateV3,equilibrioLivreV1:ctxBaseMotor.e.equilibrioLivreV1};for(const j of ctxBaseMotor.e.jogadores){if(j.bot)continue;if(j.id===ctxBaseMotor.local&&ctxBaseMotor.idUsuario){const niveis=niveisReforcosWilddraw(ctxBaseMotor.idUsuario),inv=lerInventarioWilddraw(ctxBaseMotor.idUsuario),aprim=lerAprimoramentosDaContaWilddraw(ctxBaseMotor.idUsuario),evolucao=lerEvolucaoWilddraw(ctxBaseMotor.idUsuario);const aplicada=aplicarEquipamentoLocalWilddraw(j,inv,niveis.ok?niveis.niveis:new Map(),contexto,evolucao.bonus,aprim.ok?aprim.bonus:undefined,aparenciaAprimoramentosWilddraw(ctxBaseMotor.idUsuario,inv));registrarClasseDaCampanhaWilddraw(ctxBaseMotor.e,j,evolucao,aplicada);j.familiarPermanenteV1=familiarPermanenteDaContaWilddraw(ctxBaseMotor.idUsuario);}else{aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(j.id,equipamentosDoAvatarWilddraw(ctxBaseMotor.vagas[j.id]?.avatar),contexto),contexto);}}}if(ctxBaseMotor.reliquia&&ctxBaseMotor.e.modo==="expedicao"&&ctxBaseMotor.e.jogadores[ctxBaseMotor.próprio])aplicarReliquiaWilddraw(ctxBaseMotor.e.jogadores[ctxBaseMotor.próprio],ctxBaseMotor.reliquia);if(!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento&&ctxBaseMotor.e.modo==="expedicao"&&ctxBaseMotor.local>=0&&ctxBaseMotor.privada<0){try{fixarDificuldadeCapituloWilddraw(ctxBaseMotor.e,ctxBaseMotor.idUsuario,localStorage,ctxBaseMotor.desafioEspecial,reinicio?.referencia);}catch{fixarDificuldadeCapituloWilddraw(ctxBaseMotor.e,undefined,undefined,ctxBaseMotor.desafioEspecial,reinicio?.referencia);}}ctxBaseMotor.pendentes=[];ctxEconomiaMotor.correções.length=0;ctxEconomiaMotor.textos.length=0;ctxBaseMotor.derrotas.limpar();ctxBaseMotor.destaques.limpar();ctxEconomiaMotor.zoomFallback=lerCameraWilddraw().zoom;ctxBaseMotor.escolha=null;ctxBaseMotor.escolhaRota=null;ctxBaseMotor.chave="";},
    atualizarElencoEspelhoWilddraw(novas){
      if(ctxBaseMotor.privada<0||ctxBaseMotor.gravador||ctxBaseMotor.vagas.length+novas.length>8)return;
      for(const v of novas){ctxBaseMotor.vagas.push(v);ctxBaseMotor.avataresVagas.push(v.avatar);ctxBaseMotor.visualUpVagas.push(aprimoramentosDoAvatarWilddraw(v.avatar));ctxBaseMotor.visualCristaisVagas.push({cosmetico:cosmeticoDoAvatarWilddraw(v.avatar),eq:equipamentosDoAvatarWilddraw(v.avatar)});}
    },
    admitirVagaWilddraw(vaga){
      if(!ctxBaseMotor.e||!ctxBaseMotor.marcoAdmissao||ctxBaseMotor.gravador||ctxBaseMotor.previa||ctxBaseMotor.recebendo||ctxBaseMotor.privada>=0||ctxBaseMotor.enviarReplay||ctxBaseMotor.treinoEvento||ctxBaseMotor.capituloReplay||(ctxBaseMotor.evento&&ctxBaseMotor.evento.id!=="cerco-infinito")||vaga.bot||vaga.privada||vaga.reserva||vaga.gamepad!==undefined||typeof vaga.controle!=="number"||!Number.isInteger(vaga.controle)||vaga.controle<1||vaga.controle>7||ctxBaseMotor.vagas.some(v=>v.controle===vaga.controle)||ctxBaseMotor.e.jogadores.length!==ctxBaseMotor.vagas.length)return false;
      const j=prepararEntradaSeguraWilddraw(ctxBaseMotor.e,ctxBaseMotor.marcoAdmissao);if(!j)return false;
      if(ctxBaseMotor.e.modo==="expedicao"){
        const contexto={modo:ctxBaseMotor.e.modo,ranqueado:false,evento:false,combateV3:!!ctxBaseMotor.e.combateV3,equilibrioLivreV1:ctxBaseMotor.e.equilibrioLivreV1};
        aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(j.id,equipamentosDoAvatarWilddraw(vaga.avatar),contexto),contexto);
      }
      // O leitor, placar e transmissor consultam este elenco estável por índice.
      ctxBaseMotor.vagas.push(vaga);ctxBaseMotor.e.jogadores.push(j);ctxBaseMotor.avataresVagas.push(vaga.avatar);
      ctxBaseMotor.visualUpVagas.push(aprimoramentosDoAvatarWilddraw(vaga.avatar));
      ctxBaseMotor.visualCristaisVagas.push({cosmetico:cosmeticoDoAvatarWilddraw(vaga.avatar),eq:equipamentosDoAvatarWilddraw(vaga.avatar)});
      return true;
    },
    passo(entradas){
      if(!ctxBaseMotor.e)return null;
      if(!ctxBaseMotor.marcoAdmissao||ctxBaseMotor.marcoAdmissao.andar!==ctxBaseMotor.e.andar||ctxBaseMotor.marcoAdmissao.onda!==(ctxBaseMotor.e.onda??ctxBaseMotor.e.andar)||ctxBaseMotor.e.passo<ctxBaseMotor.marcoAdmissao.passo)ctxBaseMotor.marcoAdmissao=marcoEntradaWilddraw(ctxBaseMotor.e);
      if(ctxBaseMotor.gravador&&ctxBaseMotor.checkpointEconomia!=="pronto")return null;
      if(ctxBaseMotor.gravador&&ctxBaseMotor.terminouEconomia(ctxBaseMotor.e))return {vencedor:ctxBaseMotor.disputa?ctxBaseMotor.e.resultado:ctxBaseMotor.e.andar>ctxBaseMotor.capituloEconomia?0:ctxBaseMotor.e.resultado,pontos:ctxBaseMotor.e.jogadores.map(j=>j.pontos),definitiva:true};
      if(ctxBaseMotor.gravador&&(ctxBaseMotor.sessaoEconomia?.podeAvancar&&!ctxBaseMotor.sessaoEconomia.podeAvancar()||ctxBaseMotor.sessaoCompeticao?.podeAvancar&&!ctxBaseMotor.sessaoCompeticao.podeAvancar())){
        ctxBaseMotor.cv.dataset.leaseEconomia="bloqueado";if(ctxBaseMotor.passosDesdeCheckpoint>0)void ctxBaseMotor.salvarCheckpointEconomia();return null;
      }
      if(ctxBaseMotor.gravador)ctxBaseMotor.cv.dataset.leaseEconomia="ativo";
      const j=ctxBaseMotor.e.jogadores[ctxBaseMotor.próprio],o=ctxBaseMotor.e.ofertas[ctxBaseMotor.próprio];
      const carta=ctxBaseMotor.escolha&&o?.cartas.includes(ctxBaseMotor.escolha)&&j?ctxBaseMotor.escolha:null;
      const anterior=ctxBaseMotor.e.andar,cenarioAnterior=ctxBaseMotor.e.andarCenario,biomaAnterior=ctxBaseMotor.e.bioma,rotaEscolhida=ctxBaseMotor.escolhaRota;
      ctxBaseMotor.escolha=null;ctxBaseMotor.escolhaRota=null;
      if(ctxBaseMotor.gravador){
        // Na V2, esperar na escolha de poder não gasta a cota de prova.
        // Transições de A/B e a carta escolhida continuam registradas.
        const controle=entradas[0];
        if((ctxBaseMotor.disputa||ctxBaseMotor.regrasEconomia?.versao==="campanha-loot-v2"||ctxBaseMotor.regrasEconomia?.versao==="campanha-aprimorada-v3"||ctxBaseMotor.regrasEconomia?.versao==="campanha-reliquia-v4")&&ctxBaseMotor.e.fluxoV2&&j&&o&&!carta&&!ctxBaseMotor.especialPendente&&!!controle?.a===j.aAntes&&!!controle?.b===j.bAntes){ctxBaseMotor.e.eventos=[];return null;}
        // As cartas/entradas percorrem o MESMO passo quantizado do replay do servidor.
        // O estado de renderização não pode ser substituído por JSON de rede/slot.
        const especial=ctxBaseMotor.especialPendente&&(ctxBaseMotor.g.entradaAtiva?.()??true)&&!ctxBaseMotor.especialBtn.disabled;ctxBaseMotor.especialPendente=false;
        try{ctxBaseMotor.gravador.passo(entradas[0],carta,especial);}
        catch{ctxBaseMotor.checkpointEconomia="invalido";ctxBaseMotor.cv.dataset.checkpointEconomia=ctxBaseMotor.checkpointEconomia;return null;}
        ctxBaseMotor.passosDesdeCheckpoint++;
        if(carta)ctxBaseMotor.efeitoSonoro("coleta",cueTalentoWilddraw(carta));
        if(ctxBaseMotor.passosDesdeCheckpoint>=180||ctxBaseMotor.terminouEconomia(ctxBaseMotor.e))ctxBaseMotor.salvarCheckpointEconomia();
      }else if(ctxBaseMotor.enviarReplay){
        const controle=entradas[0];
        // Espera ociosa na escolha não consome quadros do replay.
        if(ctxBaseMotor.e.fluxoV2&&j&&o&&!carta&&!!controle?.a===j.aAntes&&!!controle?.b===j.bAntes){ctxBaseMotor.e.eventos=[];return null;}
        const q=registrarQuadro(ctxEconomiaMotor.ticksGravados<LIMITE_TICKS_EVENTO?ctxEconomiaMotor.gravacao:[],entradas[0],carta);
        ctxEconomiaMotor.ticksGravados++;
        simularQuadroEvento(ctxBaseMotor.e,q);
        if(ctxBaseMotor.e.fase==="fim"&&!ctxEconomiaMotor.replayEnviado){
          ctxEconomiaMotor.replayEnviado=true;ctxBaseMotor.enviarReplay(ctxEconomiaMotor.ticksGravados<=LIMITE_TICKS_EVENTO?ctxEconomiaMotor.gravacao:[]);
        }
      }else{
        if(rotaEscolhida)escolherRotaLimiar(ctxBaseMotor.e,rotaEscolhida,ctxBaseMotor.próprio);
        if(carta){aplicarCartaLimiar(ctxBaseMotor.e,j,carta);ctxBaseMotor.efeitoSonoro("coleta",cueTalentoWilddraw(carta));}
        const podeArco=ctxBaseMotor.arcoCasual&&ctxBaseMotor.local>=0&&ctxBaseMotor.privada<0&&ctxBaseMotor.e.sementeTerreno!==undefined&&!ctxBaseMotor.e.capituloReplay;
        const identidadeArco=podeArco?{raiz:ctxBaseMotor.e.sementeTerreno!,capitulo:ctxBaseMotor.e.andar,bioma:ctxBaseMotor.e.bioma,arcoNarrativoV1:ctxBaseMotor.e.arcoNarrativoV1}:undefined;
        if(identidadeArco&&ctxBaseMotor.e.arcoNarrativoV1&&!ctxBaseMotor.e.arcoNarrativoFixadoV1&&ctxBaseMotor.e.fase==="batalha"&&(ctxBaseMotor.e.tempoCapitulo??0)===0){
          try{const r=fixarConsequenciaArcoWilddraw(localStorage,ctxBaseMotor.idUsuario,identidadeArco);prepararConsequenciaArcoWilddraw(ctxBaseMotor.e,r.rota,r.concluida);}catch{prepararConsequenciaArcoWilddraw(ctxBaseMotor.e,"nenhum");}
        }
        const especial=ctxBaseMotor.especialPendente&&ctxBaseMotor.local>=0&&ctxBaseMotor.privada<0&&(ctxBaseMotor.g.entradaAtiva?.()??true)?ctxBaseMotor.local:undefined;ctxBaseMotor.especialPendente=false;const aberta=ctxBaseMotor.e.consequenciaArcoV1?.concluida;passoLimiar(ctxBaseMotor.e,entradas,especial);if(identidadeArco&&!aberta&&ctxBaseMotor.e.andar===anterior&&ctxBaseMotor.e.consequenciaArcoV1?.concluida){try{concluirConsequenciaArcoWilddraw(localStorage,ctxBaseMotor.idUsuario,identidadeArco,ctxBaseMotor.e.consequenciaArcoV1.rota);}catch{/* sem alterar campanha */}}if(podeArco&&ctxBaseMotor.e.andar>anterior)ctxBaseMotor.e.arcoNarrativoV1=true;
        if(ctxBaseMotor.privada<0&&ctxBaseMotor.local>=0&&!ctxBaseMotor.previa&&!ctxBaseMotor.treinoEvento&&!ctxBaseMotor.evento)ctxBaseMotor.fusoes.observar(ctxBaseMotor.e,ctxBaseMotor.próprio,true);
        ctxEconomiaMotor.registrarSaldo();ctxEconomiaMotor.guardarConclusoes(ctxBaseMotor.e);ctxEconomiaMotor.guardarFichaTreino(ctxBaseMotor.e);ctxEconomiaMotor.guardarRecorrentes(ctxBaseMotor.e);ctxEconomiaMotor.guardarPremiosModos(ctxBaseMotor.e);
      }
      if(!ctxBaseMotor.gravador&&ctxBaseMotor.e.dificuldadeCapituloV1&&ctxBaseMotor.e.andar>anterior&&!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.evento&&ctxBaseMotor.local>=0&&ctxBaseMotor.privada<0){try{fixarDificuldadeCapituloWilddraw(ctxBaseMotor.e,ctxBaseMotor.idUsuario,localStorage);}catch{fixarDificuldadeCapituloWilddraw(ctxBaseMotor.e);}}
      if(!ctxBaseMotor.gravador&&ctxBaseMotor.e.modo==="expedicao"&&ctxBaseMotor.e.andar>anterior&&ctxBaseMotor.e.sementeTerreno!==undefined)
        ctxBaseMotor.aoLiberarCapitulo?.({raiz:ctxBaseMotor.e.sementeTerreno,capitulo:ctxBaseMotor.e.andar,bioma:ctxBaseMotor.e.bioma,...(ctxBaseMotor.e.qualidadeCampoV2?{qualidadeCampoV2:true}:{}),...(ctxBaseMotor.e.objetivosBiomaV1?{objetivosBiomaV1:true}:{}),...(ctxBaseMotor.e.ondasTaticasV1?{ondasTaticasV1:true}:{}),...(ctxBaseMotor.e.arcoNarrativoV1?{arcoNarrativoV1:true}:{})});
      if(ctxBaseMotor.idUsuario&&ctxBaseMotor.local>=0&&ctxBaseMotor.privada<0&&!ctxBaseMotor.previa&&!ctxBaseMotor.enviarReplay&&!ctxBaseMotor.treinoEvento&&ctxBaseMotor.evento?.id==="cerco-infinito"&&(ctxBaseMotor.e.andar>anterior||ctxBaseMotor.e.fase==="fim"))guardarRecordeCercoWilddraw(ctxBaseMotor.idUsuario,ctxBaseMotor.local,ctxBaseMotor.e);
      const mudouCenaCerco=!!ctxBaseMotor.e.cercoCenariosV1&&(ctxBaseMotor.e.andarCenario!==cenarioAnterior||ctxBaseMotor.e.bioma!==biomaAnterior)||!!(ctxBaseMotor.e.arenaPveV1||ctxBaseMotor.e.provaRelicarioV1)&&ctxBaseMotor.e.andar!==anterior;
      if(mudouCenaCerco){ctxEconomiaMotor.correções.length=0;ctxEconomiaMotor.textos.length=0;ctxBaseMotor.derrotas.limpar();ctxBaseMotor.destaques.limpar();ctxBaseMotor.pendentes=[];}
      if(!ctxBaseMotor.gravador)ctxEconomiaMotor.coletarLoot(ctxBaseMotor.e);ctxBaseMotor.destaques.sincronizar(ctxBaseMotor.e);ctxBaseMotor.derrotas.sincronizar(ctxBaseMotor.e,ctxBaseMotor.tempo);if(!mudouCenaCerco)ctxBaseMotor.e.eventos.forEach(ev=>ctxEfeitosMotor.efeito(ev,ctxBaseMotor.e!.eventos));
      if(!mudouCenaCerco&&ctxBaseMotor.pendentes.length<88)ctxBaseMotor.pendentes.push(...ctxBaseMotor.e.eventos.filter(ev=>ev.tipo!=="pulso").slice(0,88-ctxBaseMotor.pendentes.length));
      if(ctxBaseMotor.gravador)return null; // terminal só é exibido depois do checkpoint durável
      return ctxBaseMotor.e.fase==="fim"?{vencedor:ctxBaseMotor.e.resultado,pontos:ctxBaseMotor.e.jogadores.map(j=>j.pontos),definitiva:true,...(ctxBaseMotor.e.arenaPveV1?{vencedores:ctxBaseMotor.e.vitória?ctxBaseMotor.e.jogadores.map(j=>j.id):[],classificacao:[...ctxBaseMotor.e.jogadores].sort((a,b)=>b.pontos-a.pontos||a.id-b.id).map(j=>nomeDaVagaJogo(ctxBaseMotor.vagas,j.id)+" · "+j.pontos+" pts")}: {})}:null;
    },
    desenhar(alfa,dt,fasePartida){
      if(!ctxBaseMotor.e)return;const inicioQuadro=performance.now();
      if(dt>0)ctxBaseMotor.audioQuietoDesde=0;else if(!ctxBaseMotor.audioQuietoDesde)ctxBaseMotor.audioQuietoDesde=performance.now();
      const audioEmJogo=fasePartida==="jogando"&&document.visibilityState!=="hidden"&&(!ctxBaseMotor.audioQuietoDesde||performance.now()-ctxBaseMotor.audioQuietoDesde<180);
      ctxBaseMotor.observarAudioPartida(ctxBaseMotor.e,audioEmJogo);
      if(ctxBaseMotor.e.cercoCenariosV1){
        const atual={andar:ctxBaseMotor.e.andarCenario??ctxBaseMotor.e.andar,bioma:ctxBaseMotor.e.bioma,passo:ctxBaseMotor.e.passo},ant=ctxBaseMotor.cenaCercoAnterior;
        if(ant&&atual.passo<ant.passo)ctxBaseMotor.limparTravessiaCerco();
        else if(ant&&atual.andar>ant.andar){ctxBaseMotor.cancelarTravessiaCerco();ctxBaseMotor.cancelarTravessiaCerco=transicaoBiomaWilddraw(ctxBaseMotor.palco,{origem:ant.bioma,destino:atual.bioma,titulo:"Travessia do Cerco"});}
        ctxBaseMotor.cenaCercoAnterior=atual;
      }
      ctxBaseMotor.tema=PALETA_LIMIAR[ctxBaseMotor.e.bioma]??PALETA_LIMIAR[ctxBaseMotor.bioma];
      ctxBaseMotor.tempo+=dt;
      ctxBaseMotor.ctx.clearRect(0,0,ctxBaseMotor.w,ctxBaseMotor.h);
      for(let k=ctxEconomiaMotor.correções.length-1;k>=0;k--){
        const fx=ctxEconomiaMotor.correções[k];
        const duracao=(fx.familiarPermanente?DURACAO_EFEITO_FAMILIAR_PERMANENTE:undefined)??(fx.familiar?.tipo? .51:undefined)??duracaoMeteoroWilddraw(fx.visual,fx.efeitoVisual)??(fx.origemLamina?DURACAO_LAMINA_VOO:undefined)??(((fx.visual??0)&VISUAL_HALO)!==0?DURACAO_HALO:((fx.visual??0)&VISUAL_LANTERNA)!==0?DURACAO_LANTERNA:((fx.visual??0)&(PODER_QUARTZO|VISUAL_REGENTE))!==0?.48:.34);
        if((fx.t+=dt)>duracao)ctxEconomiaMotor.correções.splice(k,1);
      }
      const duracaoFeedback=perfilFeedbackWilddraw(ctxEconomiaMotor.preferenciaFeedback,ctxBaseMotor.w).duracao;for(let k=ctxEconomiaMotor.textos.length-1;k>=0;k--)if((ctxEconomiaMotor.textos[k].t+=dt)>duracaoFeedback)ctxEconomiaMotor.textos.splice(k,1);
      const itensVisiveis=itensVisiveisCoopWilddraw(ctxBaseMotor.e,ctxBaseMotor.próprio);let quadroVisual=itensVisiveis===ctxBaseMotor.e.itens?ctxBaseMotor.e:{...ctxBaseMotor.e,itens:itensVisiveis};
      const proprio=ctxBaseMotor.e.jogadores[ctxBaseMotor.próprio];
      if(ctxBaseMotor.privada>=0&&ctxBaseMotor.recebendo&&proprio&&ctxBaseMotor.g.entradaVisualWilddraw){
        const mapa=mapaDaPartidaWilddraw(ctxBaseMotor.e),obstaculos=obstaculosDestrutiveisWilddraw(ctxBaseMotor.e);
        const p=ctxBaseMotor.preverRede({partida:ctxBaseMotor.e.idPartidaSaldo??String(ctxBaseMotor.e.sementeTerreno??0),andar:ctxBaseMotor.e.andar,passo:ctxBaseMotor.e.passo,autoridade:proprio,agora:performance.now(),dt,leitura:ctxBaseMotor.g.entradaVisualWilddraw(),
          ativo:fasePartida==="jogando"&&ctxBaseMotor.e.fase==="batalha"&&!!ctxBaseMotor.g.entradaAtiva?.()&&!ctxBaseMotor.e.sentinela&&proprio.hp>0&&!proprio.controleTemporarioV1&&!Object.keys(ctxBaseMotor.e.ofertas).length&&!ctxBaseMotor.e.ofertasPendentes&&!(proprio.dashAte>ctxBaseMotor.e.passo),
          livre:(x,y)=>x>=.29&&x<=W-.29&&y>=.29&&y<=H-.29&&(!mapa||mapa.anda(x,y,.29))&&!obstaculos.some(o=>o.tipo==="pedra"&&Math.hypot(o.x-x,o.y-y)<o.r+.29)});
        ctxBaseMotor.cv.dataset.previsaoWilddraw=p.deslocamento.toFixed(3);
        if(p.deslocamento>.001||p.andando)quadroVisual={...quadroVisual,jogadores:quadroVisual.jogadores.map(j=>j.id===proprio.id?{...j,x:p.x,y:p.y,estáAndando:p.andando,movX:p.andando?p.movX:j.movX,movY:p.andando?p.movY:j.movY}:j)};
      }
      ctxBaseMotor.destaques.sincronizar(ctxBaseMotor.e);ctxBaseMotor.destaques.avancar(dt);ctxBaseMotor.derrotas.sincronizar(ctxBaseMotor.e,ctxBaseMotor.tempo);ctxBaseMotor.visual=ctxBaseMotor.cena?.desenhar(quadroVisual,ctxBaseMotor.tempo,ctxBaseMotor.w,ctxBaseMotor.h,ctxBaseMotor.previa?ctxBaseMotor.dpr:window.devicePixelRatio||1,ctxEconomiaMotor.correções,ctxBaseMotor.próprio,alfa,ctxBaseMotor.recebendo,ctxBaseMotor.derrotas,ctxBaseMotor.destaques.ativos,ctxEconomiaMotor.nivelVfx(),ctxBaseMotor.previa?undefined:ctxEconomiaMotor.desempenho.nivel)??false;ctxBaseMotor.cv.dataset.derrotasMobs=String(ctxBaseMotor.derrotas.mobs.size);ctxBaseMotor.cv.dataset.derrotasJogadores=String(ctxBaseMotor.derrotas.jogadores.size);
      if(!ctxBaseMotor.visual){
        const j=quadroVisual.jogadores[ctxBaseMotor.próprio];
        const {boss,especial}=sinaisCameraWilddraw(j,ctxBaseMotor.e.monstros,ctxEconomiaMotor.correções,ctxBaseMotor.destaques.ativos);
        if(!ctxBaseMotor.previa)ctxEconomiaMotor.zoomFallback=atualizarZoomCameraWilddraw(ctxEconomiaMotor.zoomFallback,lerCameraWilddraw(),boss,especial,dt);
        const v=vistaWilddraw({x1:0,x2:W,y1:0,y2:H},ctxBaseMotor.w/ctxBaseMotor.h,j,ctxBaseMotor.previa?1:ctxEconomiaMotor.zoomFallback);
        ctxBaseMotor.u=ctxBaseMotor.previa?ctxEconomiaMotor.uBase:ctxBaseMotor.w/(v.right-v.left);
        ctxBaseMotor.dx=ctxBaseMotor.previa&&j?ctxBaseMotor.w*.5-(j.x+ctxBaseMotor.focoEnsaio.x)*ctxBaseMotor.u:-v.left*ctxBaseMotor.u;ctxBaseMotor.dy=ctxBaseMotor.previa&&j?ctxBaseMotor.h*.5-(j.y+ctxBaseMotor.focoEnsaio.y)*ctxBaseMotor.u:-v.bottom*ctxBaseMotor.u;
        ctxBaseMotor.cv.dataset.zoomCamera=String((ctxBaseMotor.previa?ctxBaseMotor.zoomEnsaio:ctxEconomiaMotor.zoomFallback).toFixed(3));
        ctxBaseMotor.ctx.fillStyle=ctxBaseMotor.tema.preto;ctxBaseMotor.ctx.fillRect(0,0,ctxBaseMotor.w,ctxBaseMotor.h);
        ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.translate(ctxBaseMotor.dx,ctxBaseMotor.dy);ctxFallbackMotor.fallback(quadroVisual,alfa);ctxBaseMotor.ctx.restore();
      }
      if(!ctxBaseMotor.previa&&!ctxBaseMotor.treinoEvento&&(ctxBaseMotor.idUsuario??ctxBaseMotor.g.idUsuarioDescobertas)&&fasePartida==="jogando"&&ctxBaseMotor.w>2&&ctxBaseMotor.h>2&&ctxBaseMotor.caixa.isConnected&&document.visibilityState!=="hidden"&&(ctxBaseMotor.privada<0||ctxBaseMotor.recebendo)&&!ctxBaseMotor.vagas[ctxBaseMotor.próprio]?.bot){
        const vistos=ctxBaseMotor.visual?new Set(ctxBaseMotor.cena?.mobsVisiveis??[]):new Set(ctxBaseMotor.e.monstros.filter(m=>{
          const x=m.x*ctxBaseMotor.u+ctxBaseMotor.dx,y=m.y*ctxBaseMotor.u+ctxBaseMotor.dy;return x>=0&&x<=ctxBaseMotor.w&&y>=0&&y<=ctxBaseMotor.h;
        }).map(m=>m.id));
        if(!ctxBaseMotor.e.dificuldadeCapituloV1?.desafio){observarDiarioCombateWilddraw(ctxBaseMotor.e,ctxBaseMotor.próprio,vistos);ctxBaseMotor.descobertas.observar(ctxBaseMotor.e,ctxBaseMotor.próprio,vistos,true);ctxBaseMotor.segredos.observar(ctxBaseMotor.e,ctxBaseMotor.próprio,true);ctxBaseMotor.fusoes.observar(ctxBaseMotor.e,ctxBaseMotor.próprio,true);}
      }
      let danoContato=0;for(const fx of ctxEconomiaMotor.correções)if(fx.danoContatoArma!==undefined)danoContato=Math.max(danoContato,fx.danoContatoArma);const contato=String(danoContato);if(ctxBaseMotor.cv.dataset.danoContatoArma!==contato)ctxBaseMotor.cv.dataset.danoContatoArma=contato;if(ctxBaseMotor.cv.dataset.visual!==(ctxBaseMotor.visual?"3d":"2d"))ctxBaseMotor.cv.dataset.visual=ctxBaseMotor.visual?"3d":"2d";const armas=ctxBaseMotor.e.jogadores.map(j=>j.armaV1??"arco").join(",");if(ctxBaseMotor.cv.dataset.armas!==armas)ctxBaseMotor.cv.dataset.armas=armas;
      if(!ctxBaseMotor.previa){ctxHudMotor.desenharSaqueEquipamento(ctxBaseMotor.e);ctxHudMotor.desenharDefesaSentinela(ctxBaseMotor.e);ctxHudMotor.desenharPerigos(ctxBaseMotor.e);ctxHudMotor.desenharObjetivo(ctxBaseMotor.e);ctxHudMotor.desenharAcontecimento(ctxBaseMotor.e);ctxHudMotor.desenharConsequenciaArco(ctxBaseMotor.e);ctxHudMotor.desenharEmboscada(ctxBaseMotor.e);ctxBaseMotor.cv.dataset.perigos=String(ctxBaseMotor.e.perigosCapitulo?.filter(p=>!p.desarmado).length??0);}
      const j=ctxBaseMotor.e.jogadores[ctxBaseMotor.próprio];if(j)ctxHudMotor.hud(ctxBaseMotor.e,j);
      if(!ctxBaseMotor.previa){ctxEconomiaMotor.mostrarOferta(ctxBaseMotor.e);if(fasePartida==="jogando"&&dt>0&&document.visibilityState!=="hidden"){
        if(ctxEconomiaMotor.desempenho.amostrar(dt*1000,performance.now()-inicioQuadro))ctxEconomiaMotor.publicarDesempenho();
        const fps=String(Math.round(ctxEconomiaMotor.desempenho.fps)),custo=ctxEconomiaMotor.desempenho.custoMs.toFixed(1);if(ctxBaseMotor.cv.dataset.fpsDesempenho!==fps)ctxBaseMotor.cv.dataset.fpsDesempenho=fps;if(ctxBaseMotor.cv.dataset.custoDesempenho!==custo)ctxBaseMotor.cv.dataset.custoDesempenho=custo;
      }else ctxEconomiaMotor.desempenho.interromper();}
    },
    resumoPausaWilddraw(){const j=ctxBaseMotor.e?.jogadores[ctxBaseMotor.próprio];if(!ctxBaseMotor.e||!j)return;const poderes=new Map<string,number>();for(const id of j.cartas){const nome=(ctxBaseMotor.e.evolucaoPoderV1?cartaEvolucaoPoderWilddraw(j,id)?.nome:undefined)??CARTA_LIMIAR[id]?.nome??id;poderes.set(nome,(poderes.get(nome)??0)+1);}return {nome:ctxBaseMotor.vagas[ctxBaseMotor.próprio]?.nome??"Viajante",nivel:j.nível,vida:Math.ceil(j.hp),teto:j.teto,xp:Math.floor(j.xp),xpMax:próximoNível(j,!!ctxBaseMotor.e.combateV3),onda:ctxBaseMotor.e.onda??ctxBaseMotor.e.andar,abates:j.abates,pontos:j.pontos,moedas:(j.moedas??0)+(j.id===ctxBaseMotor.local?ctxEconomiaMotor.moedasConclusaoConfirmadas:0),diamantes:j.diamantes??0,arma:perfilArmaWilddraw(j.armaV1).nome,classe:classeHibridaValidaWilddraw(j.classePerfilV1)?CLASSES_HIBRIDAS_WILDDRAW[j.classePerfilV1].nome:"Viajante",poderes:[...poderes].map(([nome,quantidade])=>({nome,quantidade}))};},
    placar(){return ctxBaseMotor.e?{tempo:Math.floor(ctxBaseMotor.e.passo/60),semCronometro:ctxBaseMotor.e.cercoInfinito,alerta:ctxBaseMotor.e.jogadores.some(j=>j.hp<=0),jogadores:ctxBaseMotor.e.jogadores.map(j=>({vivo:j.hp>0,texto:j.hp>0?`Nv. ${j.nível} · ${j.pontos} pts${j.controleTemporarioV1?" · Bot temporário":""}`:"Aguardando aliado"}))}:{tempo:0,jogadores:[]};},
    redimensionar:ctxEconomiaMotor.redimensionar,
    destruir(){ctxBaseMotor.audioPartida?.fechar();ctxBaseMotor.vozesMob.clear();ctxBaseMotor.projeteisAudiveis.clear();if(ctxBaseMotor.gravador&&ctxBaseMotor.passosDesdeCheckpoint>0&&ctxBaseMotor.checkpointEconomia==="pronto")ctxBaseMotor.salvarCheckpointEconomia();if(ctxBaseMotor.e&&!ctxBaseMotor.gravador){cancelarRecorrentesWilddraw(ctxBaseMotor.e);if(ctxBaseMotor.treinoEvento)cancelarTreinoFichasWilddraw(ctxBaseMotor.e);}ctxEconomiaMotor.limparAvisoRecompensa();ctxEconomiaMotor.avisoRecompensa.remove();ctxBaseMotor.limparTravessiaCerco();ctxEconomiaMotor.registrarSaldo();ctxBaseMotor.pararHUD();ctxEconomiaMotor.pararFeedback();ctxEconomiaMotor.pararDesempenho();ctxBaseMotor.tamanhoFicha.disconnect();ctxBaseMotor.cena?.destruir();ctxBaseMotor.palco.remove();ctxBaseMotor.dock.remove();},
    quadro(para){return !ctxBaseMotor.gravador&&ctxBaseMotor.e?quadroLimiar(ctxBaseMotor.e,para):null;},
    tirarEventos(){
      if(ctxBaseMotor.gravador)return [];
      let limiteAlvos=36;
      const l=ctxBaseMotor.pendentes.map(x=>{
        if(!x.alvosLamina)return serializar(x);
        const alvosLamina=x.alvosLamina.slice(0,limiteAlvos);limiteAlvos-=alvosLamina.length;
        return serializar({...x,alvosLamina});
      });ctxBaseMotor.pendentes=[];return l;
    },
    aplicar(d,events){if(ctxBaseMotor.gravador)return;const v=expandirQuadroLimiar(desserializar(d));if(!v||ctxBaseMotor.privada>=0&&v.jogadores.length!==ctxBaseMotor.vagas.length)return;ctxBaseMotor.recebendo=true;const mudouCenaCerco=!!ctxBaseMotor.e&&(!!v.cercoCenariosV1&&(v.andarCenario!==ctxBaseMotor.e.andarCenario||v.bioma!==ctxBaseMotor.e.bioma)||!!(v.arenaPveV1||v.provaRelicarioV1)&&v.andar!==ctxBaseMotor.e.andar);if(ctxBaseMotor.e&&v.passo<ctxBaseMotor.e.passo||mudouCenaCerco){ctxEconomiaMotor.correções.length=0;ctxEconomiaMotor.textos.length=0;ctxBaseMotor.derrotas.limpar();ctxBaseMotor.destaques.limpar();ctxEconomiaMotor.zoomFallback=lerCameraWilddraw().zoom;ctxBaseMotor.chave="";}ctxBaseMotor.e=v;ctxBaseMotor.destaques.sincronizar(v);ctxBaseMotor.derrotas.sincronizar(v,ctxBaseMotor.tempo);const lote=events.map(a=>desserializar(a) as EstadoLimiar["eventos"][number]|null).filter((ev):ev is EstadoLimiar["eventos"][number]=>!!ev&&typeof ev.tipo==="string");if(!mudouCenaCerco)for(const ev of lote)ctxEfeitosMotor.efeito(ev,lote);},
  };
}
