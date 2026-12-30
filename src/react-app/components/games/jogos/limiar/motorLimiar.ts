import {criarPrevisaoRedeWilddraw} from "@/react-app/utils/games/previsaoRedeWilddraw";
import {obstaculosDestrutiveisWilddraw} from "@/react-app/utils/games/destruicaoWilddraw";
import {configurarPremiosModosWilddraw,observarPremiosModosWilddraw,marcoPremiosModosWilddraw,registrarPremiosModosWilddraw,premiosModosWilddraw} from "./recompensasModosWilddraw";
import {marcoEntradaWilddraw,prepararEntradaSeguraWilddraw,type MarcoEntradaWilddraw} from "../../../../utils/games/entradaSeguraWilddraw.ts";
import {criarGravadorCampanhaEconomiaV4} from "./gravadorCampanhaEconomiaV4Wilddraw";
import type {RegrasCampanhaEconomiaV4} from "./replayCampanhaEconomiaV4Wilddraw";
import {configurarDiarioCombateWilddraw,observarDiarioCombateWilddraw} from "./registroDiarioCombateWilddraw";
import {configurarConquistasCombateWilddraw} from "./conquistasCombateWilddraw";
import {rotaReinicioCapituloWilddraw} from "../../../../utils/games/reinicioCapituloWilddraw.ts";
import {fixarDificuldadeCapituloWilddraw,fatoresDificuldadeCapituloWilddraw} from "../../../../utils/games/dificuldadeCapituloWilddraw.ts";
import {golpeChefeFinalWilddraw,dicaChefeFinalWilddraw} from "../../../../utils/games/chefesFinaisWilddraw.ts";
import {golpeSubchefeWilddraw} from "../../../../utils/games/subchefesWilddraw.ts";
import {textoProvaRelicarioWilddraw} from "@/react-app/utils/games/provasRelicarioWilddraw";
import {textoMissaoCercoWilddraw} from "../../../../utils/games/missaoCercoWilddraw";
import {guardarRecordeCercoWilddraw} from "./recordesCercoWilddraw";
import {criarRegistroDestaquesVfxWilddraw,destaquesVisiveisWilddraw,poseDestaqueVfxWilddraw} from "./destaquesVfxWilddraw";
import {criarRegistroDerrotasWilddraw,pintarDerrota2dWilddraw} from "./derrotaVisualWilddraw.ts";
import {avisosAtaqueMobWilddraw,pintarAvisosMob2dWilddraw,corpoMob2dWilddraw} from "./visualAntecipacaoMobWilddraw";
import {sinaisTaticosWilddraw,pintarTaticaWilddraw2d} from "./visualTaticaWilddraw";
import {classePoderWilddraw,familiasAtivasWilddraw,LIMITE_FAMILIAS_ATIVAS_WILDDRAW,NOMES_FAMILIAS_ATIVAS_WILDDRAW} from "@/react-app/utils/games/limitePoderesWilddraw";
import {ESPECIAIS_EQUIPAMENTO_WILDDRAW} from "@/react-app/utils/games/especialEquipamentoWilddraw";
import {amostrarTrocaArmaWilddraw,disponivelTrocaWilddraw} from "./trocaArmaWilddraw";
import {instrucaoDestruicaoWilddraw} from "../../../../utils/games/destruicaoWilddraw";
import type {ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw";
import {amostrarAtaqueArmaWilddraw,trilhasContatoArmaWilddraw,escalaImpactoArmaWilddraw} from "./ataqueArmaWilddraw";
import {pintarArmaJogavel2dWilddraw} from "./armaJogavelWilddraw";
import {armaFantasiaValida,perfilArmaWilddraw} from "./catalogoArmasFantasiaWilddraw";
import {textoAcontecimentoWilddraw,RAIO_ACONTECIMENTO_WILDDRAW} from "../../../../utils/games/acontecimentoWilddraw";
import {pintarSegredoBioma2dWilddraw} from "./cenaSegredoBiomaWilddraw";
import {criarRegistradorSegredosWilddraw} from "./registroSegredosWilddraw";
import {instrucaoSegredoCapituloWilddraw} from "../../../../utils/games/segredoCapituloWilddraw";
import {instrucaoObjetoWilddraw} from "../../../../utils/games/objetosBiomaWilddraw";
import {pintarObjetosBioma2dWilddraw} from "./cenaObjetosBiomaWilddraw";
import {configurarRecorrentesWilddraw,registrarPartidaRecorrentesWilddraw,cancelarRecorrentesWilddraw,marcoRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw";
import {configurarTreinoFichasWilddraw,provaTreinoFichasWilddraw,cancelarTreinoFichasWilddraw} from "./treinoFichasMotorWilddraw";
import {registrarFichaTreinoWilddraw} from "./fichasEventoWilddraw";
import {pintarCristalinos2dWilddraw} from "./cristalinos2dWilddraw";
import {cosmeticoDoAvatarWilddraw} from "./cosmeticosVisuaisWilddraw";
import {posicaoFamiliarPermanenteWilddraw} from "./familiarPermanentePartidaWilddraw";
import {idVisualFamiliarPermanente} from "./modelosFamiliaresPermanentesWilddraw";
import {DURACAO_EFEITO_FAMILIAR_PERMANENTE,poseProjetilFamiliarPermanenteWilddraw,poseEfeitoFamiliarPermanenteWilddraw} from "./efeitosFamiliaresPermanentesWilddraw";
import {pintarFamiliarPermanente2dWilddraw,pintarEfeitoFamiliarPermanente2dWilddraw} from "./familiaresPermanentes2dWilddraw";
import type {FamiliarIdWilddraw} from "./catalogoFamiliaresPermanentesWilddraw";
import {familiarPermanenteDaContaWilddraw} from "./familiaresPermanentesWilddraw";
import {pintarAprimoramentosAvatar2dWilddraw,pintarAprimoramentoArco2dWilddraw} from "./aprimoramentos2dWilddraw";
import {registrarGemaSaqueWilddraw,lerAprimoramentosDaContaWilddraw,aparenciaAprimoramentosWilddraw} from "./aprimoramentosWilddraw";
import {gemaWilddraw} from "./catalogoAprimoramentosWilddraw";
import {fichaRecompensaWilddraw,moedasConclusaoNaPartidaWilddraw} from "./recompensasCapituloWilddraw";
import {pintarEtiquetaPartidaWilddraw} from "./etiquetaPartidaWilddraw";
import {poseDropEquipamentoWilddraw} from "./lootFisicoWilddraw";
import {lerEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw";
import {registrarClasseDaCampanhaWilddraw,classeHibridaValidaWilddraw,CLASSES_HIBRIDAS_WILDDRAW} from "./classesHibridasWilddraw";
import {diaArenaWilddraw,textoArenaPveWilddraw} from "@/react-app/utils/games/arenaPveWilddraw";
import {nomeDaVagaJogo} from "@/react-app/utils/games/nomesPartida";
import {layoutOrbitaDoJogadorWilddraw,posicaoOrbitaDoJogadorWilddraw,RAIO_ORBITA_WILDDRAW} from "./posicaoOrbitaWilddraw";
import {niveisReforcosWilddraw} from "./reforcosWilddraw";
import {elevacaoSentinelaWilddraw,raioDeckSentinelaWilddraw,fracaoTorreVisualWilddraw} from "./torreSentinelaWilddraw";
import {cacheTrajetosSentinelaWilddraw,amostraTrajetoSentinelaWilddraw} from "./trajetoSentinelaWilddraw";
import {pintarTorreSentinela2d,pintarRuinaSentinela2d} from "./torreSentinela2dWilddraw";
import {aplicarSnapshotEquipamentoWilddraw,aplicarEquipamentoLocalWilddraw,snapshotDaAparenciaWilddraw} from "./atributosPermanentesWilddraw";
import {aprimoramentosDoAvatarWilddraw,equipamentosDoAvatarWilddraw,avatarComEquipamentosWilddraw} from "./equipamentoVisualAvatarWilddraw";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {lerInventarioWilddraw,registrarLootProtegidoWilddraw,registrarRecompensaCapituloWilddraw,fichaEquipamento} from "./dadosInventarioWilddraw";
import {criarGovernadorDesempenhoWilddraw,limitesDesempenhoWilddraw} from "./desempenhoWilddraw";
import {observarDesempenhoWilddraw} from "./preferenciasDesempenhoWilddraw";
import {orcamentoVfxWilddraw} from "./orcamentoVfxWilddraw";
import {adicionarFeedbackWilddraw,feedbackDoEventoWilddraw,estiloFeedbackWilddraw,perfilFeedbackWilddraw,linhasFeedbackWilddraw,selecionarFeedbackWilddraw,nivelMinimoFeedbackWilddraw,FEEDBACK_WILDDRAW_PADRAO,type TextoFeedbackWilddraw} from "./feedbackWilddraw";
import {observarFeedbackWilddraw} from "./preferenciasFeedbackWilddraw";
import {faiscasFlechaWilddraw,validarImpactoFlechaWilddraw,type ImpactoFlechaWilddraw} from "../../../../utils/games/impactoFlechaWilddraw.ts";
import {poseImpactoCriticoWilddraw} from "./impactoCriticoWilddraw";
import {cartaEvolucaoPoderWilddraw} from "../../../../utils/games/evolucaoPoderWilddraw";
import { criarRegistradorSinergiasWilddraw } from "./sinergiasDescobertasWilddraw";
import { criarRegistradorDescobertasWilddraw } from "./descobertasWilddraw";
import {estilosFamiliaresWilddraw,poseFamiliarWilddraw,poseDisparoFamiliarWilddraw} from "./familiaresVisuaisWilddraw";
import {poseProjetilMobWilddraw} from "./projeteisMobWilddraw";
import {poseItemWilddraw,poseAuraWilddraw,estilosAuraWilddraw} from "./visuaisItensEAurasWilddraw";
import "./HubArqueiros.css";
import "./WilddrawMobile.css";
import {observarHudWilddraw,resumoEsquivaHudWilddraw} from "./preferenciasHudWilddraw";
import { vistaWilddraw } from "./enquadramentoWilddraw";
import {lerCameraWilddraw,atualizarZoomCameraWilddraw,sinaisCameraWilddraw} from "./preferenciaCameraWilddraw";
import {EFEITO_LAMINA_RESPOSTA,poseLaminaResposta} from "./poderLaminaRespostaWilddraw";
import {EFEITO_LAMINA_COLHEITA,poseLaminaColheita} from "./poderLaminaColheitaWilddraw";
import {EFEITO_ELIXIR_ESTILHACOS,poseElixirEstilhacos} from "./poderElixirEstilhacosWilddraw";
import {EFEITO_LAMINA_FENDA,poseLaminaFenda} from "./poderLaminaFendaWilddraw";
import {ESTILO_SALVIA,poseLuaSalvia,impactoLuaSalvia} from "./poderLuasSalviaWilddraw";
import {ESTILO_GEADA,poseLuaGeada,impactoLuaGeada} from "./poderLuasGeadaWilddraw";
import {ESTILO_JACARANDA,poseLuaJacaranda,impactoLuaJacaranda} from "./poderLuasJacarandaWilddraw";
import {ESTILO_AMBAR,poseLuaAmbar,impactoLuaAmbar} from "./poderLuasAmbarWilddraw";
import {ESTILO_FERRUGEM,centroLua,ferrugem,impactoFerrugem} from "./poderLuasFerrugemWilddraw";
import {MARIPOSA_POLAR,EFEITO_MARIPOSA_POLAR,CORES_POLAR,poseMariposaPolar,impactoPolar} from "./poderMariposaPolarWilddraw";
import {MARIPOSA_VIOLETA,EFEITO_MARIPOSA_VIOLETA,CORES_VIOLETA,poseMariposaVioleta,impactoVioleta} from "./poderMariposaVioletaWilddraw";
import {MARIPOSA_DOURADA,EFEITO_MARIPOSA_DOURADA,CORES_DOURADA,poseMariposaDourada,impactoDourada} from "./poderMariposaDouradaWilddraw";
import {MARIPOSA_RUBRA,EFEITO_MARIPOSA_RUBRA,CORES_RUBRA,estilosMariposas,poseMariposaRubra,impactoRubra} from "./poderMariposaRubraWilddraw";
import {CORES_CACADA_NECTAR,poseNectarCacada} from "./poderNectarCacadaWilddraw";
import {CORES_PULMAO,posePulmao} from "./poderPulmaoMusgoWilddraw";
import {EFEITO_PASSOS_BRASA,CORES_PASSOS,posePassosBrasa} from "./poderPassosBrasaWilddraw";
import {PODER_REFLEXO_COSTAS,CORES_COSTAS,poseReflexoCostas} from "./poderReflexoCostasWilddraw";
import {EFEITO_PAREDES_VIVAS,CORES_PAREDES,poseParedes} from "./poderParedesVivasWilddraw";
import {PODER_IMPETO,CORES_IMPETO,poseImpeto} from "./poderImpetoWilddraw";
import {CORES_HORIZONTE,poseHorizonte} from "./poderHorizonteWilddraw";
import {CORES_COLOSSO,poseContraColosso} from "./poderContraColossoWilddraw";
import {PODER_PULSO_DEFESA,CORES_DEFESA,posePulsoDefesa} from "./poderPulsoDefesaWilddraw";
import {CORES_GOTA_CURA,poseGotaCura} from "./poderGotaCuraWilddraw";
import {CORES_NECTAR_VIDA,poseNectarVida} from "./poderNectarVidaWilddraw";
import {PODER_CALCADO_MUSGO,poseCalcado} from "./poderCalcadoMusgoWilddraw";
import {PODER_RITMO_FOLHA,CORES_RITMO,poseRitmoFolha} from "./poderRitmoFolhaWilddraw";
import {PODER_FRAGMENTO_FORCA,CORES_FORCA,poseFragmentoForca} from "./poderFragmentoForcaWilddraw";
import {PODER_SUSPIRO,CORES_SUSPIRO,poseSuspiro} from "./poderSuspiroWilddraw";
import {EFEITO_PONTE_LAMINAS,CORES_PONTE,posePonte} from "./poderPonteLaminasWilddraw";
import {EFEITO_GUARDA_ENTRADA,CORES_GUARDA_ENTRADA,poseGuardaEntrada} from "./poderGuardaEntradaWilddraw";
import {PODER_LUA_VERAO,EFEITO_LUA_VERAO,CORES_LUA_VERAO,poseLuaVerao,impactoLuaVerao} from "./poderLuaVeraoWilddraw";
import {EFEITO_ORDEM_GUARDIAO,CORES_ORDEM,poseOrdem} from "./poderOrdemGuardiaoWilddraw";
import {EFEITO_CORUJA,CORES_CORUJA,indicesCoruja,poseCoruja,impactoCoruja} from "./poderCorujaWilddraw";
import {CORES_SELO_GELO,poseSeloGelo} from "./poderSeloGeloWilddraw";
import {poseSeloNevoa} from "./poderSeloNevoaWilddraw";
import {EFEITO_SELO_FAISCA,CORES_SELO_FAISCA,poseSeloFaisca} from "./poderSeloFaiscaWilddraw";
import {poseSeloBrasa} from "./poderSeloBrasaWilddraw";
import {CORES_COLHEITA,poseColheita} from "./poderColheitaWilddraw";
import {CORES_ESTASE,poseEstase} from "./poderEstaseWilddraw";
import {CORES_SEDA,poseSeda} from "./poderSedaWilddraw";
import {CORES_VASO,poseVaso} from "./poderVasoWilddraw";
import {CORES_ORVALHO,poseOrvalho} from "./poderOrvalhoWilddraw";
import {CORES_NUTRE,poseNutre} from "./poderNutreWilddraw";
import {VISUAL_VENDAVAL,CORES_VENDAVAL,poseVendaval} from "./poderVendavalWilddraw";
import {PODER_FORTUNA,CORES_FORTUNA,poseFortuna} from "./poderFortunaWilddraw";
import {VISUAL_ANISTIA,CORES_ANISTIA,poseAnistia} from "./poderAnistiaWilddraw";
import {VISUAL_FIOS,CORES_FIOS,poseFios} from "./poderFiosWilddraw";
import {PODER_RAMO,CORES_RAMO,poseRamo} from "./poderRamoWilddraw";
import {PODER_PERFURANTE,CORES_PERFURANTE,posePerfurante,impactoPerfurante} from "./poderPerfuranteWilddraw";
import {PODER_COMETA,CORES_COMETA,poseCometa} from "./poderCometaWilddraw";
import {PODER_PAR_PONTAS,poseParPontas} from "./poderParPontasWilddraw";
import {PODER_BRISA,CORES_BRISA,poseBrisa} from "./poderBrisaWilddraw";
import {PODER_LUZ_ESTILHACADA,CORES_LUZ_ESTILHACADA,poseLuzEstilhacada} from "./poderLuzEstilhacadaWilddraw";
import {CORES_VOO_SAL,poseVooSal} from "./poderVooSalWilddraw";
import {PODER_ESPIRAL_CURTA,CORES_ESPIRAL,poseEspiral} from "./poderEspiralCurtaWilddraw";
import {PODER_QUIETUDE,CORES_QUIETUDE,poseQuietude} from "./poderQuietudeWilddraw";
import {PODER_AMBAR,CORES_AMBAR,poseAmbar} from "./poderAmbarWilddraw";
import {PODER_CACADA,CORES_CACADA,poseCacada} from "./poderCacadaWilddraw";
import {PODER_ACORDO,CORES_ACORDO,poseAcordo} from "./poderAcordoWilddraw";
import {CORES_IRMA,poseIrma} from "./poderIrmaWilddraw";
import {CORES_TEMPERA,poseTempera} from "./poderTemperaWilddraw";
import {LAMINA_ESCRITA,LAMINA_TEMPERA,LAMINA_IRMA} from "./visuaisLaminaWilddraw";
import {poseEscrita} from "./poderEscritaWilddraw";
import {CORES_QUATRO_LUAS,poseQuatroLuas,impactoQuatroLuas} from "./poderQuatroLuasWilddraw";
import {ESTILO_ORBITA_PRISMA,ESTILO_QUATRO_LUAS,estilosOrbitasWilddraw} from "./visuaisOrbitasWilddraw";
import {CORES_ORBPRISMA,poseOrbPrisma,impactoOrbPrisma} from "./poderOrbPrismaWilddraw";
import {PODER_CORO,VISUAL_CORO,CORES_CORO,poseCoro,impactoCoro} from "./poderCoroWilddraw";
import {VISUAL_FAROLEIRO,CORES_FAROLEIRO,indicesFaroleiro,poseFaroleiro,impactoFaroleiro} from "./poderFaroleiroWilddraw";
import {PODER_INVERNO,CORES_INVERNO,poseInverno} from "./poderInvernoWilddraw";
import {PODER_FONGO,CORES_FONGO,poseFungo} from "./poderFungoWilddraw";
import {VISUAL_TORMENTA,CORES_TORMENTA,poseTormenta} from "./poderTormentaWilddraw";
import {PODER_SOLALTO,CORES_SOLALTO,poseSolalto} from "./poderSolaltoWilddraw";
import {PODER_RETORNO,CORES_RETORNO,poseRetorno} from "./poderRetornoWilddraw";
import {PODER_SILENCIO,CORES_SILENCIO,poseSilencio,alvoSilenciado} from "./poderSilencioWilddraw";
import {PODER_MARE,CORES_MARE,poseMare} from "./poderMareWilddraw";
import {PODER_COLIBRI,ESCALA_COLIBRI,CORES_COLIBRI,poseColibri} from "./poderColibriWilddraw";
import {PODER_FENDA,VISUAL_FENDA_PEDRA,CORES_FENDA,poseFenda,impactoFenda} from "./poderFendaWilddraw";
import {VISUAL_HALO,CORES_HALO,poseHalo,DURACAO_HALO} from "./poderHaloWilddraw";
import {PODER_LEQUE,CORES_LEQUE,poseLeque} from "./poderLequeWilddraw";
import {PODER_BUSSOLA,CORES_BUSSOLA,poseBussola} from "./poderBussolaWilddraw";
import {PODER_JANELA,CORES_JANELA,poseJanela} from "./poderJanelaWilddraw";
import {PODER_VINCULO,CORES_VINCULO,poseVinculo} from "./poderVinculoWilddraw";
import {PODER_FOLEGO_PEDRA,CORES_PEDRA,poseFolegoPedra} from "./poderFolegoPedraWilddraw";
import {PODER_BIGORNA,CORES_BIGORNA,impactoBigorna} from "./poderBigornaWilddraw";
import {PODER_TRAMA,VISUAL_TRAMA,CORES_TRAMA,poseTrama} from "./poderTramaWilddraw";
import {VISUAL_LANTERNA,CORES_LANTERNA,poseLanterna,DURACAO_LANTERNA} from "./poderLanternaWilddraw";
import {VISUAL_REGENTE,CORES_REGENTE,indicesRegente,poseRegente,impactoRegente} from "./poderRegenteWilddraw";
import {PODER_UMBRAL,CORES_UMBRAL,poseUmbral} from "./poderUmbralWilddraw";
import {PODER_RAIZ_ANCESTRAL,poseRaizAncestral} from "./poderRaizAncestralWilddraw";
import {PODER_MERIDIANO,CORES_MERIDIANO,poseMeridiano} from "./poderMeridianoWilddraw";
import {PODER_EROSAO,CORES_EROSAO,poseErosao} from "./poderErosaoWilddraw";
import { criarCartaoPoderWilddraw } from "./artePoderWilddraw";
import "./PoderCartaoWilddraw.css";
import { resumoObjetivoLimiar } from "@/react-app/utils/games/objetivosLimiar";
import type { IdRotaObjetivoWilddraw } from "@/react-app/utils/games/rotaObjetivosWilddraw";
import { criarCartaoRotaObjetivosWilddraw } from "./cartaoRotaObjetivosWilddraw";
import { resumoDefesaSentinelaWilddraw } from "@/react-app/utils/games/defesaSentinelaWilddraw";
import { fasePerigoWilddraw, perigoProximoWilddraw, perfilPerigoVisualWilddraw, PERFIL_PERIGO_WILDDRAW, TICKS_DESARME_WILDDRAW } from "@/react-app/utils/games/perigosCapituloWilddraw";
import {prepararConsequenciaArcoWilddraw,resumoConsequenciaArcoWilddraw} from "@/react-app/utils/games/consequenciaArcoWilddraw";
import {fixarConsequenciaArcoWilddraw,concluirConsequenciaArcoWilddraw} from "./registroConsequenciaArcoWilddraw";
import { resumoCapituloObjetivoWilddraw, alvoPendenteObjetivoWilddraw } from "@/react-app/utils/games/objetivoCapituloWilddraw";
import { pintarCampoWilddraw2d } from "./campoWilddraw2d";
import { aplicarReliquiaWilddraw, type TierReliquiaWilddraw } from "./reliquiasWilddraw";
import { registrarQuadro, simularQuadroEvento, LIMITE_TICKS_EVENTO, type QuadroEvento } from "./replayEventoWilddraw";
import {ehDesafioCapituloWilddraw,type RegraEventoWilddraw} from "./eventosWilddraw";
import {versaoObjetivosCapituloWilddraw,versaoOndasCapituloWilddraw,versaoArcoCapituloWilddraw,type CapituloWilddraw} from "./campanhaWilddraw";
import { ajustarNomeNaLinhaWilddraw } from "./nomeNaLinhaWilddraw";
import { formatarCapituloWilddraw, nomeCapituloWilddraw } from "./capitulosWilddraw";
import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw";
import { transicaoBiomaWilddraw } from "./transicoesWilddraw";
import {textoClimaWilddraw} from "@/react-app/utils/games/climaWilddraw";
import {ecossistemaSubBiomaWilddraw} from "./ecossistemasSubBiomasWilddraw";
import { mapaDaPartidaWilddraw, sementeDoAndarWilddraw } from "./mapaPartidaWilddraw";
import { NOMES_ARQUEIROS } from "@/react-app/utils/games/nomesArqueiros";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import {criarGravadorCampanhaEconomiaWilddraw,type PrefixoCampanhaEconomiaWilddraw} from "./gravadorCampanhaEconomiaWilddraw";
import type {RegrasCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw";
import type {RegrasCampanhaEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw";
import {criarGravadorCampanhaEconomiaV2} from "./gravadorCampanhaEconomiaV2Wilddraw";
import type {RegrasCampanhaEconomiaV3} from "./replayCampanhaEconomiaV3Wilddraw";
import {criarGravadorCampanhaEconomiaV3} from "./gravadorCampanhaEconomiaV3Wilddraw";
import {criarGravadorCompeticaoV2Wilddraw} from "./replayCompeticaoV2Wilddraw";
import {pintarFestivalWilddraw2d,marcosFestivalWilddraw} from "./cenarioFestivalWilddraw";
import {criarGravadorCompeticaoV23Wilddraw,MOTOR_COMPETICAO_V23,resumoFestivalWilddraw} from "./replayCompeticaoV23Wilddraw";
import {criarGravadorCompeticaoV22Wilddraw,MOTOR_COMPETICAO_V22} from "./replayCompeticaoV22Wilddraw";
import type {RegraCompetitivaWilddraw} from "./competicaoWilddraw";
import {desafioPersonalizadoDaRegraWilddraw} from "./desafioPersonalizadoWilddraw";
import type {QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw";
export type SessaoMotorCompeticaoV2Wilddraw={
 regras:RegraCompetitivaWilddraw;
 prefixo?:{quadros:readonly QuadroEvento[];ticks:number;terminou:boolean};
 guardar:(prefixo:{quadros:QuadroEvento[];ticks:number;terminou:boolean})=>Promise<boolean>;
 podeAvancar?:()=>boolean;
 aoResultadoTreino?:(pontos:number)=>void;
};

/** Recorte opt-in de QA; não é a campanha normal nem um modo de ranking. */
export type SessaoMotorEconomiaWilddraw={
  regras:RegrasCampanhaEconomiaWilddraw|RegrasCampanhaEconomiaV2|RegrasCampanhaEconomiaV3|RegrasCampanhaEconomiaV4;
  prefixo?:PrefixoCampanhaEconomiaWilddraw;
  guardar:(prefixo:PrefixoCampanhaEconomiaWilddraw)=>Promise<boolean>;
  podeAvancar?:()=>boolean;
};
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { CARTA_LIMIAR, COR_EL } from "@/react-app/utils/games/cartasLimiar";
import { ALTURA_LIMIAR as H,LARGURA_LIMIAR as W,criarLimiar,passoLimiar,itensVisiveisCoopWilddraw,especialEquipadoLimiar,aplicarCartaLimiar,equipamentosColetaveisLimiar,confirmarColetaEquipamentoLimiar,conclusoesCapituloLimiar,confirmarConclusaoCapituloLimiar,escolherRotaLimiar,quadroLimiar,expandirQuadroLimiar,próximoNível,COR_FONTE_LIMIAR,TÍTULO_FONTE,type BiomaLimiar,type EstadoLimiar,type ModoLimiar,type JogadorLimiar } from "@/react-app/utils/games/limiar";
import { CORES_JOGADORES } from "../../central/sprites";
import {audioOriginalWilddraw,cueArmaWilddraw,cueTalentoWilddraw,cueMobWilddraw,cueProjetilWilddraw,cueElementoWilddraw,trilhaDaPartidaWilddraw} from "./audioOriginalWilddraw";
import {lerPreferenciasSomWilddraw,criarLimitadorSomWilddraw,volumeEfeitosWilddraw,type CategoriaSomWilddraw} from "./preferenciasSomWilddraw";
import { PODER_ECO,COR_ECO } from "./poderEcoWilddraw";
import { PODER_TRINDADE,visualPassivoWilddraw,poseTrindade } from "./poderTrindadeWilddraw";
import { PODER_QUARTZO,CORES_QUARTZO,impactoQuartzo } from "./poderQuartzoWilddraw";
import { creditarQuadroSaldoWilddraw,novaPartidaSaldoWilddraw } from "./saldoWilddraw";
import { sementeDoRng } from "@/react-app/utils/games/rngEstado";
import { fichaDaPartida } from "./mobsPartidaWilddraw";
import { criarCenaLimiar,PALETA_LIMIAR } from "./CenaLimiar";
import {tipoMeteoroWilddraw,poseMeteoroWilddraw,duracaoMeteoroWilddraw} from "./meteorosWilddraw";
import {tipoLaminaVooWilddraw,poseLaminaVooWilddraw,alvosDaLaminaWilddraw,DURACAO_LAMINA_VOO} from "./laminasVooWilddraw";
import { criarInterpoladorCombateWilddraw, nivelRastroWilddraw, perfilRastroWilddraw, poseImpactoCombateWilddraw } from "./animacaoCombateWilddraw";

const fonteWilddraw='"Alegreya Wilddraw",Georgia,serif';
function cartão(texto:string){
  const d=document.createElement("div");d.textContent=texto;return d;
}
export function criarMotorLimiar(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoLimiar,bioma:BiomaLimiar,g:GanchosMotor,sementeInicial?:number,capituloInicial=1,aoLiberarCapitulo?:(p:CapituloWilddraw)=>void,eventoRecebido?:RegraEventoWilddraw, enviarReplay?:(quadros:QuadroEvento[])=>void,reliquia?:TierReliquiaWilddraw,capituloReplay?:true,idUsuario?:number,previa=false,qualidadeCampoV2?:true,sessaoEconomia?:SessaoMotorEconomiaWilddraw,sessaoCompeticao?:SessaoMotorCompeticaoV2Wilddraw):MotorJogo&{ajustarPrevia?:(zoom:number,x:number,y:number)=>void;repetirCheckpointEconomia?:()=>void;flushCheckpointEconomia?:()=>Promise<boolean>} {
  // O caminho verificado deliberadamente não lê equipamento/conta/slots/descobertas
  // locais e não permite espelho, eventos, outro motor ou autoavanço de capítulo.
  if(sessaoEconomia&&(modo!=="expedicao"||bioma!==sessaoEconomia.regras.bioma||capituloInicial!==sessaoEconomia.regras.capitulo||vagas.length!==1||vagas[0].bot||vagas[0].privada||previa||eventoRecebido||enviarReplay||reliquia||capituloReplay||aoLiberarCapitulo||idUsuario||g.idUsuarioDescobertas))throw Error("Sessão econômica incompatível.");
  if(sessaoCompeticao&&(sessaoEconomia||modo!==sessaoCompeticao.regras.modo||bioma!==sessaoCompeticao.regras.bioma||vagas.length!==1||vagas[0].bot||vagas[0].privada||previa||eventoRecebido||enviarReplay||reliquia||capituloReplay||aoLiberarCapitulo||idUsuario||g.idUsuarioDescobertas))throw Error("Sessao competitiva incompativel.");
  const disputa=sessaoCompeticao?(sessaoCompeticao.regras.versaoMotor===MOTOR_COMPETICAO_V23?criarGravadorCompeticaoV23Wilddraw:sessaoCompeticao.regras.versaoMotor===MOTOR_COMPETICAO_V22?criarGravadorCompeticaoV22Wilddraw:criarGravadorCompeticaoV2Wilddraw)(sessaoCompeticao.regras,sessaoCompeticao.prefixo?.quadros??[]):undefined;
  const treinoPersonalizado=!!sessaoCompeticao&&!!desafioPersonalizadoDaRegraWilddraw(sessaoCompeticao.regras);
  if(treinoPersonalizado&&disputa)disputa.estado.tituloEvento="Desafio personalizado";
  const adaptadorDisputa=disputa?{estado:disputa.estado,terminou:disputa.terminou,passo:(entrada:Parameters<typeof disputa.passo>[0],carta:string|null,especial=false)=>{if(especial)throw Error("Especial fora do perfil neutro.");return disputa.passo(entrada,carta);},checkpoint:():PrefixoCampanhaEconomiaWilddraw=>({quadros:disputa.checkpoint().map(q=>[...q,false] as QuadroCampanhaEconomiaWilddraw),ticks:disputa.ticks(),terminou:disputa.terminou()})}:undefined;
  const regrasEconomia=sessaoEconomia?.regras;
  const gravador=regrasEconomia?(regrasEconomia.versao==="campanha-reliquia-v4" ?criarGravadorCampanhaEconomiaV4(regrasEconomia,sessaoEconomia?.prefixo?.quadros) :regrasEconomia.versao==="campanha-aprimorada-v3"
    ?criarGravadorCampanhaEconomiaV3(regrasEconomia,sessaoEconomia?.prefixo?.quadros)
    :regrasEconomia.versao==="campanha-loot-v2"
    ?criarGravadorCampanhaEconomiaV2(regrasEconomia,sessaoEconomia?.prefixo?.quadros)
    :criarGravadorCampanhaEconomiaWilddraw(regrasEconomia,sessaoEconomia?.prefixo?.quadros)):adaptadorDisputa;
  const capituloEconomia=regrasEconomia?.capitulo??1;
  const terminouEconomia=(e:EstadoLimiar)=>disputa?disputa.terminou():e.fase==="fim"||e.andar>capituloEconomia;
  // A aparência usa a mesma carga congelada pelo verificador, não o equipamento
  // declarado no avatar local. Mantém a identidade/cosmética base da vaga.
  if(regrasEconomia?.versao==="campanha-aprimorada-v3"||regrasEconomia?.versao==="campanha-reliquia-v4"){
    const fichas=Object.fromEntries(Object.entries(regrasEconomia.carga).map(([s,p])=>[s,p!.ficha]));
    vagas=[{...vagas[0],avatar:avatarComEquipamentosWilddraw(vagas[0].avatar??avatarPadrao(0),fichas)}];
  }else if(regrasEconomia?.versao==="campanha-loot-v2"){
    vagas=[{...vagas[0],avatar:avatarComEquipamentosWilddraw(vagas[0].avatar??avatarPadrao(0),regrasEconomia.carga)}];
  }
  if(disputa&&sessaoCompeticao?.prefixo&&(disputa.ticks()!==sessaoCompeticao.prefixo.ticks||disputa.terminou()!==sessaoCompeticao.prefixo.terminou))throw Error("Prefixo competitivo incompativel.");
  if(gravador&&sessaoEconomia?.prefixo){const cp=gravador.checkpoint();if(cp.ticks!==sessaoEconomia.prefixo.ticks||cp.terminou!==sessaoEconomia.prefixo.terminou)throw Error("Prefixo econômico incompatível.");}
  const desafioEspecial=!previa&&!enviarReplay&&ehDesafioCapituloWilddraw(modo,capituloReplay,eventoRecebido);
  const evento=desafioEspecial?undefined:eventoRecebido;
  const objetivosBiomaCasual=modo==="expedicao"&&!previa&&!enviarReplay&&!evento;
  const arcoCasual=objetivosBiomaCasual&&!desafioEspecial&&!capituloReplay&&!!idUsuario;
  const lerArcoCapitulo=(raiz:number,capitulo:number,b:BiomaLimiar)=>{if(!arcoCasual||!idUsuario)return;try{return versaoArcoCapituloWilddraw(localStorage,String(idUsuario),raiz,capitulo,b);}catch{return undefined;}};
  const lerOndasCapitulo=(raiz:number,capitulo:number,b:BiomaLimiar)=>{if(!objetivosBiomaCasual||!idUsuario)return;try{return versaoOndasCapituloWilddraw(localStorage,String(idUsuario),raiz,capitulo,b);}catch{return undefined;}};
  const lerFormatoCapitulo=(raiz:number,capitulo:number,b:BiomaLimiar)=>{if(!objetivosBiomaCasual||!idUsuario)return;try{return versaoObjetivosCapituloWilddraw(localStorage,String(idUsuario),raiz,capitulo,b);}catch{return undefined;}};
  const palco=document.createElement("div");palco.className="wilddraw-palco";
  const cv=document.createElement("canvas");cv.setAttribute("aria-label","Arena de "+nomeJogo("limiar"));cv.style.cssText="position:relative;display:block";
  palco.append(cv);caixa.append(palco);
  const ctx=cv.getContext("2d")!;
  let passosDesdeCheckpoint=0,checkpointEconomia:"pronto"|"pendente"|"falha"|"invalido"="pronto",motorEconomiaIniciado=false;
  let checkpointEmCurso:Promise<boolean>|undefined,resultadoTreinoNotificado=false;
  function salvarCheckpointEconomia():Promise<boolean>{
    if(checkpointEmCurso)return checkpointEmCurso;
    if(!sessaoEconomia&&!sessaoCompeticao||!gravador||checkpointEconomia==="invalido")return Promise.resolve(false);
    const cp=gravador.checkpoint();if(cp.ticks===0||passosDesdeCheckpoint===0&&checkpointEconomia==="pronto")return Promise.resolve(true);
    checkpointEconomia="pendente";cv.dataset.checkpointEconomia=checkpointEconomia;
    checkpointEmCurso=Promise.resolve().then(()=>sessaoEconomia?sessaoEconomia.guardar(cp):sessaoCompeticao!.guardar({quadros:cp.quadros.map(q=>q.slice(0,5) as QuadroEvento),ticks:cp.ticks,terminou:cp.terminou})).then(ok=>{
      checkpointEconomia=ok?"pronto":"falha";if(ok)passosDesdeCheckpoint=0;
      if(ok&&cp.terminou&&treinoPersonalizado&&disputa&&!resultadoTreinoNotificado){const resultado=disputa.resultado();if(resultado.concluido){resultadoTreinoNotificado=true;try{sessaoCompeticao?.aoResultadoTreino?.(resultado.pontuacao);}catch{/* recorde local opcional */}}}
      return ok;
    },()=>{checkpointEconomia="falha";return false;}).finally(()=>{cv.dataset.checkpointEconomia=checkpointEconomia;checkpointEmCurso=undefined;});
    return checkpointEmCurso;
  }
  if(gravador){cv.dataset.checkpointEconomia="pronto";if(regrasEconomia)cv.dataset.versaoEconomia=regrasEconomia.versao;else if(sessaoCompeticao)cv.dataset.versaoCompeticao=sessaoCompeticao.regras.versaoMotor;}
  const avataresVagas=vagas.map(v=>v.avatar);
  const cena=criarCenaLimiar(palco,cv,bioma,CORES_JOGADORES,undefined,previa?1.72:1,avataresVagas);
  const visualUpVagas=vagas.map(v=>aprimoramentosDoAvatarWilddraw(v.avatar));
  const visualCristaisVagas=vagas.map(v=>({cosmetico:cosmeticoDoAvatarWilddraw(v.avatar),eq:equipamentosDoAvatarWilddraw(v.avatar)}));
  let tema=PALETA_LIMIAR[bioma],zoomEnsaio=1.72,focoEnsaio={x:0,y:0};
  let cenaCercoAnterior:{andar:number;bioma:BiomaLimiar;passo:number}|undefined;
  let cancelarTravessiaCerco=()=>{};
  function limparTravessiaCerco(){cancelarTravessiaCerco();cancelarTravessiaCerco=()=>{};cenaCercoAnterior=undefined;}
  const dock=document.createElement("section");dock.className="wilddraw-evolucao";dock.setAttribute("aria-label","Escolha de evolução");dock.hidden=true;
  const barra=cartão("");barra.className="wilddraw-evolucao-titulo";
  const opções=document.createElement("div");opções.className="wilddraw-evolucao-opcoes";
  dock.append(barra,opções);caixa.append(dock);
  const cabecalho=document.createElement("div");cabecalho.className="wilddraw-hud";
  const ficha=document.createElement("section");ficha.className="wilddraw-ficha";ficha.setAttribute("aria-label","Cartão do jogador");
  const nomeFicha=document.createElement("strong");
  const nivelFicha=document.createElement("small");
  const vida=document.createElement("progress");vida.className="wilddraw-vida";vida.setAttribute("aria-label","Vida");
  const xp=document.createElement("progress");xp.className="wilddraw-xp";xp.setAttribute("aria-label","Experiência para o próximo nível");
  const armasHud=document.createElement("div");armasHud.className="wilddraw-armas-hud";armasHud.hidden=true;
  const armaI=document.createElement("span"),armaII=document.createElement("span"),trocaBar=document.createElement("progress");trocaBar.max=1;trocaBar.setAttribute("aria-label","Tempo para trocar arma");armasHud.append(armaI,armaII,trocaBar);armasHud.setAttribute("aria-label","Armas: A ou Z/Espaço para trocar");
  const especialBtn=document.createElement("button");especialBtn.type="button";especialBtn.className="wilddraw-especial-hud";especialBtn.hidden=true;
  let especialPendente=false;
  especialBtn.addEventListener("click",()=>{if(!recebendo&&local>=0&&privada<0&&(g.entradaAtiva?.()??true)&&!especialBtn.disabled)especialPendente=true;});
  const ativosHud=document.createElement("small");ativosHud.className="wilddraw-ativos-hud";ativosHud.hidden=true;
  const classeHud=document.createElement("small");classeHud.className="wilddraw-classe-hud";classeHud.hidden=true;
  const esquivaHud=document.createElement("small");esquivaHud.className="wilddraw-esquiva-hud";
  const detalhesBtn=document.createElement("button");detalhesBtn.type="button";detalhesBtn.className="wilddraw-detalhes-btn";detalhesBtn.textContent="Detalhes";detalhesBtn.setAttribute("aria-expanded","false");detalhesBtn.hidden=previa;
  const detalhesHud=document.createElement("section");detalhesHud.className="wilddraw-detalhes-hud";detalhesHud.setAttribute("aria-label","Detalhes da partida");detalhesHud.hidden=true;
  const detalhesLinhas=Array.from({length:5},()=>document.createElement("span"));detalhesHud.append(...detalhesLinhas);
  detalhesBtn.addEventListener("pointerdown",ev=>ev.stopPropagation());
  detalhesBtn.addEventListener("click",ev=>{ev.stopPropagation();detalhesHud.hidden=!detalhesHud.hidden;detalhesBtn.setAttribute("aria-expanded",String(!detalhesHud.hidden));detalhesBtn.textContent=detalhesHud.hidden?"Detalhes":"Recolher";});
  const linhaHud=document.createElement("div");linhaHud.className="wilddraw-linha-hud";linhaHud.append(esquivaHud,detalhesBtn);
  ficha.append(nomeFicha,classeHud,nivelFicha,vida,xp,linhaHud,armasHud,especialBtn,ativosHud,detalhesHud);
  const contaVisual=g.idUsuarioPreferencias??idUsuario??g.idUsuarioDescobertas;
  const pararHUD=previa?()=>{}:observarHudWilddraw(p=>{cabecalho.dataset.densidade=p.densidade;cabecalho.style.setProperty("--wd-hud-opacidade",p.opacidade+"%");},contaVisual);
  const capitulos=document.createElement("section");capitulos.className="wilddraw-capitulos";
  const selo=document.createElement("div");selo.className="wilddraw-capitulo-numero";
  const rotulo=document.createElement("span");rotulo.textContent="Capítulo";
  const nCap=document.createElement("strong");selo.append(rotulo,nCap);
  const nomeCap=document.createElement("small");nomeCap.className="wilddraw-capitulo-nome";
  capitulos.append(selo,nomeCap);
  const stats=document.createElement("section");stats.className="wilddraw-stats";stats.setAttribute("aria-label","Progresso da partida");
  function indicador(classe:string,simbolo:string,rotulo:string){
    const d=cartão("");d.className="wilddraw-indicador "+classe;const icon=cartão(simbolo);icon.setAttribute("aria-hidden","true");
    const descricao=cartão(rotulo),valor=cartão("0");valor.className="wilddraw-indicador-valor";descricao.className="wilddraw-indicador-rotulo";
    d.append(icon,valor,descricao);stats.append(d);return valor;
  }
  const onda=indicador("wd-onda","⚔",modo==="arena"?"Rodada":modo==="selo"?"Selo":"Onda"),relogio=indicador("wd-tempo","◷","Tempo"),mobs=indicador("wd-mobs","♟","Mobs");
  const moedas=indicador("wd-moedas","●","Moedas"),diamantes=indicador("wd-diamantes","◆","Diamantes");
  const limite=document.createElement("small");limite.className="wilddraw-meta";
  const bossBox=document.createElement("section");bossBox.className="wilddraw-boss";bossBox.hidden=true;
  const bossNome=cartão("");const bossVida=document.createElement("progress");bossVida.setAttribute("aria-label","Vida do chefe");
  const bossGolpe=document.createElement("small");bossGolpe.className="wilddraw-boss-golpe";bossGolpe.hidden=true;const bossDica=document.createElement("small");bossDica.className="wilddraw-boss-dica";bossDica.hidden=true;bossBox.append(bossNome,bossVida,bossGolpe,bossDica);
  cabecalho.append(ficha,capitulos,stats,limite,bossBox);palco.append(cabecalho);
  const treinoEvento=evento?.treinoEvento===true;
  const privada=vagas.findIndex(v=>v.privada),local=vagas.findIndex(v=>!v.bot&&v.controle===undefined&&v.gamepad===undefined);
  const próprio=privada>=0?privada:local>=0?local:0;
  nomeFicha.textContent=vagas[próprio]?.nome||"Arqueiro";
  const ajustarNome=()=>ajustarNomeNaLinhaWilddraw(nomeFicha);
  const tamanhoFicha=new ResizeObserver(ajustarNome);
  tamanhoFicha.observe(ficha);
  ajustarNome();
  void document.fonts.load("600 14px "+fonteWilddraw).then(()=>{if(nomeFicha.isConnected)ajustarNome();}).catch(()=>{});
  const fusoes=criarRegistradorSinergiasWilddraw(previa||treinoEvento||desafioEspecial||enviarReplay||evento?undefined:idUsuario??g.idUsuarioDescobertas);
  const descobertas=criarRegistradorDescobertasWilddraw(previa||treinoEvento||desafioEspecial?undefined:idUsuario??g.idUsuarioDescobertas);const segredos=criarRegistradorSegredosWilddraw(previa||treinoEvento||desafioEspecial?undefined:idUsuario??g.idUsuarioDescobertas);
  let primeiraRodada=true;
  let ultimoCredito="";
  const limiteSom=criarLimitadorSomWilddraw(),contaSom=contaVisual;
  const audioPartida=previa?undefined:audioOriginalWilddraw.abrir(contaSom,"combate");
  const efeitoSonoro=(categoria:CategoriaSomWilddraw,cue:string)=>{if(!previa&&volumeEfeitosWilddraw(lerPreferenciasSomWilddraw(contaSom))>0&&limiteSom.permitir(categoria))audioPartida?.tocar(cue);};
  const vozesMob=new Map<number,string>();let audioQuietoDesde=0,projeteisAudiveis=new Set<number>(),somAnterior:{passo:number;bioma:string;moedas:number;diamantes:number}|undefined;
  function observarAudioPartida(s:EstadoLimiar,ativo:boolean){
    if(!audioPartida)return;
    const chefe=s.monstros.some(m=>m.vida>0&&(m.classe==="chefe"||m.classe==="subchefe"||m.tipo==="colosso"));
    audioPartida.ambiente(trilhaDaPartidaWilddraw(chefe),!ativo);
    const j=s.jogadores[próprio];if(!j)return;
    const antes=somAnterior,agora={passo:s.passo,bioma:s.bioma,moedas:j.moedas??0,diamantes:j.diamantes??0};
    const mudou=!antes||antes.bioma!==s.bioma||s.passo<antes.passo;
    if(mudou){vozesMob.clear();projeteisAudiveis.clear();}
    for(const m of s.monstros){
      const classe=m.classe??({muda:"simples",vesper:"forte",vigia:"distancia",colosso:"chefe"} as const)[m.tipo];
      vozesMob.set(m.id,cueMobWilddraw(s.bioma,classe,m.variante??0));
    }
    while(vozesMob.size>512){const id=vozesMob.keys().next().value;if(id===undefined)break;vozesMob.delete(id);}
    const inimigos=new Set<number>();
    for(const p of s.pulsos)if(p.inimigo){inimigos.add(p.id);if(ativo&&!mudou&&!projeteisAudiveis.has(p.id))efeitoSonoro("alerta",cueProjetilWilddraw(s.bioma));}
    projeteisAudiveis=inimigos;
    if(ativo&&!mudou&&antes){if(agora.diamantes>antes.diamantes)efeitoSonoro("coleta","diamante");else if(agora.moedas>antes.moedas)efeitoSonoro("coleta","moeda");}
    somAnterior=agora;
  }
  let marcoAdmissao:MarcoEntradaWilddraw|undefined;
  const destaques=criarRegistroDestaquesVfxWilddraw(),derrotas=criarRegistroDerrotasWilddraw();let e:EstadoLimiar|null=null,tempo=0,w=0,h=0,u=1,dpr=1,visual=false,recebendo=false,dx=0,dy=0;
  let pendentes:EstadoLimiar["eventos"]=[], escolha:string|null=null, chave="", últimosTitulos="";
  let escolhaRota:IdRotaObjetivoWilddraw|null=null;
  const tentativasLoot=new Map<number,number>(),lootEmCurso=new Set<string>();
  const preverRede=criarPrevisaoRedeWilddraw();
  let ultimoMarcoModo="",salvandoModo=false,retentarModo=0;
  function guardarPremiosModos(s:EstadoLimiar){
    observarPremiosModosWilddraw(s);const marco=marcoPremiosModosWilddraw(s);
    if(!marco||ultimoMarcoModo===marco||salvandoModo||s.passo<retentarModo)return;
    salvandoModo=true;const antes=premiosModosWilddraw(idUsuario).reduce((n,p)=>n+p.quantidade,0);
    void registrarPremiosModosWilddraw(idUsuario,s).then(ok=>{
      if(e!==s)return;
      if(ok){ultimoMarcoModo=marco;const depois=premiosModosWilddraw(idUsuario).reduce((n,p)=>n+p.quantidade,0);if(depois>antes)avisarRecompensa("Troféu de modalidade — veja na Coleção!");}
      else retentarModo=s.passo+120;
    }).finally(()=>{salvandoModo=false;});
  }
  function configurarLoot(s:EstadoLimiar){
    ultimoMarcoModo="";retentarModo=0;
    configurarPremiosModosWilddraw(s,{conta:idUsuario,local,previa,ranqueado:!!enviarReplay||!!evento?.edicao,privada:privada>=0,treino:!!treinoEvento||!!evento?.treinoEvento,desafio:!!desafioEspecial,evento:evento?.id});
    configurarDiarioCombateWilddraw(s,{conta:idUsuario,local,previa,ranqueado:!!enviarReplay,privada:privada>=0,evento:!!evento,sentinela:!!(evento?.id==="sentinela"&&!evento.edicao&&s.sentinela),desafioEspecial});
    configurarConquistasCombateWilddraw(s,{conta:idUsuario,local,previa,ranqueado:!!enviarReplay,privada:privada>=0,evento:!!evento,desafioEspecial});
    configurarRecorrentesWilddraw(s,{conta:idUsuario,local,previa,ranqueado:!!enviarReplay,privada:privada>=0,evento:!!evento||desafioEspecial,sentinela:!!(evento?.id==="sentinela"&&!evento.edicao&&s.sentinela)});
    ultimaTentativaRecompensa=-60;limparAvisoRecompensa();
    tentativasLoot.clear();
    const autorizado=!previa&&!desafioEspecial&&!enviarReplay&&privada<0&&local>=0&&Number.isSafeInteger(idUsuario)&&Number(idUsuario)>0&&s.combateV3&&!s.jogadores[local]?.bot;
    const modoLoot=autorizado&&s.modo==="expedicao"&&!evento?"expedicao":autorizado&&s.modo==="surto"&&s.sentinela&&evento?.id==="sentinela"&&!evento.edicao?"sentinela":undefined;
    if(!modoLoot||s.lootConta!==undefined&&s.lootConta!==idUsuario){
      s.lootConta=undefined;s.lootVaga=undefined;s.lootModo=undefined;s.itens=s.itens.filter(i=>i.tipo!=="equipamento");return;
    }
    s.lootConta=idUsuario;s.lootVaga=local;s.lootModo=modoLoot;
  }
  function coletarLoot(s:EstadoLimiar){
    if(!s.lootModo||idUsuario===undefined||previa||enviarReplay||privada>=0||local<0)return;
    for(const item of equipamentosColetaveisLimiar(s,local,idUsuario)){
      const chaveSaque=s.idPartidaSaldo+":"+item.id;
      if(lootEmCurso.has(chaveSaque)||s.passo<(tentativasLoot.get(item.id)??0))continue;
      tentativasLoot.set(item.id,s.passo+60);lootEmCurso.add(chaveSaque);
      const modoLoot=s.lootModo,conta=idUsuario;
      void (async()=>{
        try{
          const r=await registrarLootProtegidoWilddraw(conta,item.origemLoot,{modo:modoLoot,ranqueado:false,evento:false,combateV3:true,humano:true});
          if(e!==s)return;
          if(r.ok&&(r.status==="recebido"||r.status==="duplicado")){
            const gema=await registrarGemaSaqueWilddraw(conta,item.origemLoot,{modo:modoLoot,ranqueado:false,evento:false,combateV3:true,humano:true});
            if(e!==s)return;
            if(!gema.ok){if(textos.length<32)textos.push({x:item.x,y:item.y,texto:gema.motivo,t:0});return;}
            if(confirmarColetaEquipamentoLimiar(s,item.id,local,conta)){
              if(r.status==="recebido")efeitoSonoro("coleta","item");
              if(r.status==="recebido"&&r.item&&textos.length<32)textos.push({x:item.x,y:item.y,texto:"Novo equipamento: "+(fichaEquipamento(r.item.ficha)?.nome??"Saque"),t:0});
              if(gema.status==="recebida"&&textos.length<32)textos.push({x:item.x,y:item.y-.65,texto:"Gema: "+(gemaWilddraw(gema.gemaId)?.nome??"Cristal"),t:0});
              if(gema.status==="cheio"&&textos.length<32)textos.push({x:item.x,y:item.y-.65,texto:"Bolsa desta gema cheia",t:0});
            }
          }else if(!r.ok&&textos.length<32)textos.push({x:item.x,y:item.y,texto:r.motivo,t:0});
        }finally{lootEmCurso.delete(chaveSaque);}
      })();
    }
    const ids=new Set(s.itens.filter(i=>i.tipo==="equipamento").map(i=>i.id));for(const id of tentativasLoot.keys())if(!ids.has(id))tentativasLoot.delete(id);
  }
  const avisoRecompensa=document.createElement("aside");avisoRecompensa.setAttribute("role","status");avisoRecompensa.setAttribute("aria-live","polite");avisoRecompensa.dataset.recompensaWilddraw="true";
  avisoRecompensa.style.cssText="position:absolute;z-index:16;left:50%;bottom:max(.55rem,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:calc(100% - 1.2rem);width:max-content;box-sizing:border-box;padding:.45rem .9rem;border:1px solid #cfac67;border-radius:.65rem;background:linear-gradient(135deg,#2f3b28,#1c2118);box-shadow:0 3px 16px #000c;color:#fff0c9;text-align:center;font:700 clamp(.8rem,2.5vw,1rem)/1.2 Alegreya Wilddraw,Georgia,serif;pointer-events:none;display:none";
  if(!previa)caixa.append(avisoRecompensa);
  let timerRecompensa:ReturnType<typeof setTimeout>|undefined,ultimoAvisoRecompensa="";
  function limparAvisoRecompensa(){
    if(timerRecompensa!==undefined)clearTimeout(timerRecompensa);timerRecompensa=undefined;ultimoAvisoRecompensa="";avisoRecompensa.style.display="none";
  }
  function avisarRecompensa(texto:string){
    if(!avisoRecompensa.isConnected||texto===ultimoAvisoRecompensa&&timerRecompensa!==undefined)return;
    limparAvisoRecompensa();ultimoAvisoRecompensa=texto;avisoRecompensa.textContent=texto;avisoRecompensa.style.display="block";
    timerRecompensa=setTimeout(limparAvisoRecompensa,5000);
  }
  let ultimaTentativaRecompensa=-60,guardandoRecompensa=false,moedasConclusaoConfirmadas=0;
  function atualizarMoedasConclusao(s:EstadoLimiar){try{moedasConclusaoConfirmadas=moedasConclusaoNaPartidaWilddraw(idUsuario,s.idPartidaSaldo,local,localStorage);}catch{moedasConclusaoConfirmadas=0;}}
  function guardarConclusoes(s:EstadoLimiar){
    if(!idUsuario||previa||enviarReplay||evento||privada>=0||local<0||s.capituloReplay||guardandoRecompensa)return;
    const pendentes=conclusoesCapituloLimiar(s);
    if(!pendentes.length||s.passo<ultimaTentativaRecompensa+60)return;
    ultimaTentativaRecompensa=s.passo;guardandoRecompensa=true;
    void (async()=>{
      try{
        for(const recibo of pendentes){
          if(recibo.conta!==idUsuario||recibo.vaga!==local)continue;
          const status=await registrarRecompensaCapituloWilddraw(idUsuario,recibo);
          const j=e===s?s.jogadores[local]:undefined;
          if(status==="recebido"||status==="duplicado"){
            confirmarConclusaoCapituloLimiar(s,recibo);if(e===s)atualizarMoedasConclusao(s);
            if(status==="recebido"&&j)avisarRecompensa(recibo.premio?"Capítulo "+recibo.capitulo+" concluído · +"+recibo.premio.xp+" XP da jornada · +"+recibo.premio.moedas+" moedas · "+fichaRecompensaWilddraw(recibo).nome:"Recompensa: "+fichaRecompensaWilddraw(recibo).nome);
          }else if(j)avisarRecompensa("Recompensa pendente: não foi possível guardar");
        }
      }finally{guardandoRecompensa=false;}
    })();
  }
  let fichaTreinoEncerrada:EstadoLimiar|undefined;
  let ultimoMarcoRecorrente=0,gravandoRecorrente=false;
  function guardarRecorrentes(s:EstadoLimiar){
    const marco=marcoRecorrentesWilddraw(s);if(marco<=ultimoMarcoRecorrente||gravandoRecorrente)return;
    ultimoMarcoRecorrente=marco;gravandoRecorrente=true;void registrarPartidaRecorrentesWilddraw(idUsuario,s).then(status=>{if(status==="falha"&&e===s)avisarRecompensa("Recompensa de diario pendente; sera conferida ao voltar.");}).finally(()=>{gravandoRecorrente=false;});
  }
  function guardarFichaTreino(s:EstadoLimiar){
    if(!treinoEvento||!idUsuario||s.fase!=="fim"||fichaTreinoEncerrada===s||previa||enviarReplay||privada>=0||local!==0)return;
    fichaTreinoEncerrada=s;
    if(!provaTreinoFichasWilddraw(s)){avisarRecompensa("Treino sem ficha: alcance o marco de participação dentro da edição.");return;}
    void registrarFichaTreinoWilddraw(idUsuario,s).then(status=>{
      if(e!==s||!avisoRecompensa.isConnected)return;
      avisarRecompensa(status==="recebida"?"Ficha de evento recebida!":status==="duplicada"?"Ficha desta edição já recebida hoje.":"Ficha não confirmada. Verifique o saldo no balcão de eventos.");
    });
  }
  function registrarSaldo(){
    if(previa||treinoEvento||desafioEspecial||e?.dificuldadeCapituloV1?.desafio||!idUsuario||enviarReplay||local<0||privada>=0||!e?.combateV3||!e.idPartidaSaldo)return;
    const j=e.jogadores[local];if(!j||j.bot)return;
    const chave=[e.idPartidaSaldo,j.moedas??0,j.diamantes??0].join(":");
    if(chave===ultimoCredito)return;
    if(creditarQuadroSaldoWilddraw(idUsuario,local,e))ultimoCredito=chave;
  }
  function migrarSaldoLegado(s:EstadoLimiar){
    if(!s.combateV3||s.idPartidaSaldo)return;
    const modoId=["expedicao","surto","selo","arena","objetivos"].indexOf(s.modo);
    const bits=[s.sementeTerreno??0,sementeDoRng(s.rng)??0,s.passo,s.sequência,modoId<0?0:modoId,s.andar].map(n=>Math.max(0,n).toString(16)).join("-");
    s.idPartidaSaldo="legado-"+bits;
    s.basePartidaSaldo=s.jogadores.map(j=>({moedas:j.moedas??0,diamantes:j.diamantes??0}));
  }
  const gravacao:QuadroEvento[]=[];
  let ticksGravados=0,replayEnviado=false;
  const correções:{impactoFlechaV1?:ImpactoFlechaWilddraw;golpeArma?:ArmaFantasiaWilddraw;danoContatoArma?:number;x:number;y:number;r:number;c:string;t:number;visual?:number;deX?:number;deY?:number;orbitaVisual?:number;laminaVisual?:number;laminaCores?:string[];criticoVisual?:boolean;impactoCritico?:number;efeitoVisual?:number;origemLamina?:{x:number;y:number};alvosLamina?:{x:number;y:number}[];familiar?:{tipo:number;origem:{x:number;y:number;z:number}};familiarPermanente?:FamiliarIdWilddraw}[]=[];
  const textos:TextoFeedbackWilddraw[]=[];
  let preferenciaFeedback={...FEEDBACK_WILDDRAW_PADRAO};
  const pararFeedback=previa?()=>{}:observarFeedbackWilddraw(p=>{preferenciaFeedback=p;cv.dataset.feedbackIntensidade=p.intensidade;cv.dataset.feedbackGrande=String(p.textoGrande);},contaVisual);
  const desempenho=criarGovernadorDesempenhoWilddraw();
  function publicarDesempenho(){cv.dataset.perfilDesempenho=desempenho.preferencias.perfil;cv.dataset.nivelDesempenho=String(desempenho.nivel);cv.dataset.adaptarDesempenho=String(desempenho.preferencias.adaptar);}
  const pararDesempenho=previa?()=>{}:observarDesempenhoWilddraw(p=>{desempenho.configurar(p);publicarDesempenho();},contaVisual);
  const nivelVfx=()=>Math.max(nivelMinimoFeedbackWilddraw(preferenciaFeedback),previa?0:limitesDesempenhoWilddraw(desempenho.nivel).vfx);
  let zoomFallback=lerCameraWilddraw().zoom as number,uBase=1;
  function redimensionar(){
    w=Math.max(1,caixa.clientWidth);h=Math.max(1,caixa.clientHeight);u=uBase=Math.max(.1,Math.max(w/W,h/H))*(previa?zoomEnsaio:1);
    dpr=Math.min(1.7,window.devicePixelRatio||1,Math.sqrt(1_300_000/(w*h)));
    cv.width=Math.max(1,Math.round(w*dpr));cv.height=Math.max(1,Math.round(h*dpr));
    cv.style.width=w+"px";cv.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  redimensionar();
  function mostrarOferta(s:EstadoLimiar) {
    const rota=s.rotaObjetivos?.escolha;
    if(rota&&s.fase!=="fim"){
      const autor=rota.autor,escolhedor=autor===próprio,podeTocar=escolhedor&&!recebendo;
      const titulo="Escolha o próximo caminho";
      const dica="Sem tempo limite · "+(escolhedor?(podeTocar?"Toque numa rota ou A confirma · B alterna":"A confirma · B alterna"):"Aguarde "+(vagas[autor]?.nome??"o líder"));
      const key="rota:"+rota.opcoes.join("|")+":"+autor+":"+recebendo;
      dock.hidden=false;dock.dataset.rota="true";dock.dataset.espelho=String(recebendo);opções.style.setProperty("--opcoes",String(rota.opcoes.length));
      if(últimosTitulos!==titulo+"|"+dica){const el=document.createElement("small");el.textContent=dica;barra.replaceChildren(document.createTextNode(titulo),el);barra.style.color="#edcb8e";últimosTitulos=titulo+"|"+dica;}
      if(chave!==key){
        chave=key;opções.replaceChildren(...rota.opcoes.map((id,i)=>criarCartaoRotaObjetivosWilddraw(id,i===rota.indice,!podeTocar,()=>{if(podeTocar&&(g.entradaAtiva?.()??true))escolhaRota=id;})));
      }else for(const [i,b] of Array.from(opções.children).entries())b.setAttribute("aria-pressed",String(i===rota.indice));
      return;
    }
    delete dock.dataset.rota;
    const o=s.ofertas[próprio], j=s.jogadores[próprio];
    if(!o||!j||s.fase==="fim"){dock.hidden=true;chave="";return;}
    const t=TÍTULO_FONTE[o.fonte]+(o.fonte==="ônus"?" · custa vida máxima":"");
    const instrução=(s.limiteAtivosV1?`Ativos ${familiasAtivasWilddraw(j.cartas).length}/${LIMITE_FAMILIAS_ATIVAS_WILDDRAW} · Passivos livres · `:"")+(s.fluxoV2?"Sem tempo limite · ":"")+(recebendo?"A confirma · B alterna":"Toque numa carta · A confirma · B alterna");
    const título=t+"|"+instrução;
    if(título!==últimosTitulos){
      const dica=document.createElement("small");dica.textContent=instrução;
      barra.replaceChildren(document.createTextNode(t),dica);barra.style.color=COR_FONTE_LIMIAR[o.fonte];últimosTitulos=título;
    }
    const key=o.id+":"+o.cartas.join("|")+":"+recebendo;
    if(key===chave){
      // Do not recreate the illustrations or restart animation when a gamepad changes selection.
      for(const [i,b] of Array.from(opções.children).entries()){
        const ativo=String(i===j.índice);if(b.getAttribute("aria-pressed")!==ativo)b.setAttribute("aria-pressed",ativo);
      }
      return;
    }
    chave=key;dock.hidden=false;
    dock.dataset.espelho=String(recebendo);
    opções.style.setProperty("--opcoes",String(o.cartas.length));
    opções.replaceChildren(...o.cartas.map((id,i)=>criarCartaoPoderWilddraw(s.evolucaoPoderV1?cartaEvolucaoPoderWilddraw(j,id)??CARTA_LIMIAR[id]:CARTA_LIMIAR[id],i===j.índice,recebendo,()=>{
      if((g.entradaAtiva?.()??true)&&!recebendo)escolha=id;
    })));
    if(s.limiteAtivosV1)for(const [i,b] of Array.from(opções.children).entries()){
      const classe=classePoderWilddraw(o.cartas[i]);if(!classe)continue;
      const ocupada=classe!=="passivo"&&familiasAtivasWilddraw(j.cartas).includes(classe),tipo=classe==="passivo"?"Passivo":ocupada?"Expansão":"Ativo",r=b.querySelector(".wilddraw-evolucao-raridade");if(r)r.textContent+=` · ${tipo}`;
      (b as HTMLElement).title=classe==="passivo"?"Passivo: não ocupa vaga ativa":`Ativo: ${NOMES_FAMILIAS_ATIVAS_WILDDRAW[classe]}${ocupada?" — família já aberta, não ocupa outra vaga":" — abre uma vaga"}`;
    }
  }
  function efeito(ev:EstadoLimiar["eventos"][number],lote:readonly EstadoLimiar["eventos"][number][]=[]){
    const impactoFlechaV1=e?.impactoFlechaV1&&ev.tipo==="impacto"&&validarImpactoFlechaWilddraw(ev.impactoFlechaV1,e.passo)?ev.impactoFlechaV1:undefined;
    if(ev.dono===próprio&&ev.tipo==="impacto"){
      if(impactoFlechaV1?.critico||ev.criticoVisual||ev.impactoCritico)efeitoSonoro("critico","critico");
      else if(ev.golpeArma)efeitoSonoro("arma",cueArmaWilddraw(ev.golpeArma));
      else if(impactoFlechaV1)efeitoSonoro("impacto","impacto");
      else if(ev.el||ev.visual||ev.familiarVisual||ev.familiarPermanente)efeitoSonoro("habilidade",cueElementoWilddraw(ev.el));
      else efeitoSonoro("impacto","impacto");
    }
    if(ev.tipo==="abate"&&ev.dono===próprio)efeitoSonoro("abate",ev.feedbackV1==="conquista"?"vitoria":vozesMob.get(ev.derrotaVisual?.id??-1)??"abate");
    destaques.capturar(ev);derrotas.capturar(ev,tempo);if(!previa&&ev.tipo==="queda"){if(typeof ev.dono==="number")g.morte(ev.dono);efeitoSonoro("alerta","queda");}
    if(!previa&&ev.tipo==="pulso"&&ev.dono===próprio)efeitoSonoro("arma",cueArmaWilddraw(e?.jogadores[próprio]?.armaV1));
    if(!previa&&ev.tipo==="cura"&&ev.dono===próprio)efeitoSonoro("habilidade","cura");
    if(!previa&&ev.impactoCritico&&ev.dono===próprio)g.vibrarLocal(próprio,[30,20,35]);
    const feedback=feedbackDoEventoWilddraw(ev,próprio);if(feedback)adicionarFeedbackWilddraw(textos,feedback);
    if((ev.tipo==="impacto"||ev.tipo==="abate")&&correções.length<105){
      const familiarPermanente=idVisualFamiliarPermanente(ev.familiarPermanente);
      if(familiarPermanente){const fase=ev.familiarPermanenteFase;
        if(fase==="lancamento"||(!fase&&(familiarPermanente==="familiar-raposa-musgo"||familiarPermanente==="familiar-coruja-geada")&&ev.r!==.35))return;
        correções.push({x:ev.x,y:ev.y,r:ev.r??.45,c:"#e1cf9d",t:0,deX:ev.deX,deY:ev.deY,familiarPermanente});return;
      }
      let familiar:{tipo:number;origem:{x:number;y:number;z:number}}|undefined;
      if(Number.isInteger(ev.familiarVisual)&&ev.familiarVisual!>=1&&ev.familiarVisual!<=7&&Number.isInteger(ev.familiarIndice)&&ev.familiarIndice!>=0&&ev.familiarIndice!<7&&Number.isFinite(ev.deX)&&Number.isFinite(ev.deY)){
        const passo=ev.familiarPasso??e?.passo??0,v=poseFamiliarWilddraw(ev.familiarVisual!,tempo,passo,passo,ev.familiarIndice!,ev.dono??0);
        familiar={tipo:v.tipo,origem:{x:ev.deX!+v.x,y:ev.deY!+v.y,z:v.z}};
      }
      const tipoLamina=familiar||tipoMeteoroWilddraw(ev.visual,ev.efeitoVisual)?undefined:tipoLaminaVooWilddraw(ev.visual,ev.efeitoVisual,ev.laminaVisual);
      const dono=tipoLamina?e?.jogadores.find(j=>j.id===ev.dono):undefined;
      const origemLamina=tipoLamina?{x:Number.isFinite(ev.deX)?ev.deX!:dono?.x??ev.x,y:Number.isFinite(ev.deY)?ev.deY!:dono?.y??ev.y}:undefined;
      const impacto={x:ev.x,y:ev.y},danoContatoArma=Number.isFinite(ev.danoContatoArma)&&ev.danoContatoArma!>=0?ev.danoContatoArma:undefined,r=(ev.r??.47)*(!ev.visual&&!ev.efeitoVisual&&!ev.golpeArma?escalaImpactoArmaWilddraw(danoContatoArma):1);
      const alvosExatos=Array.isArray(ev.alvosLamina)?ev.alvosLamina.slice(0,9).filter(a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&Math.hypot(a.x-impacto.x,a.y-impacto.y)<=r+.06):undefined;
      const alvosLamina=origemLamina?(alvosExatos??alvosDaLaminaWilddraw(origemLamina,impacto,r,
        [...(e?.monstros??[]),...lote.filter(k=>k.tipo==="abate"&&(ev.dono===undefined||k.dono===ev.dono))],
        Math.hypot(impacto.x-origemLamina.x,impacto.y-origemLamina.y)<.05)):undefined;
      correções.push({impactoFlechaV1,x:ev.x,y:ev.y,r,c:ev.el?COR_EL[ev.el]:ev.tipo==="abate"?"#d2f9b9":"#eac987",t:0,golpeArma:ev.golpeArma,danoContatoArma,visual:ev.visual,deX:ev.deX,deY:ev.deY,orbitaVisual:ev.orbitaVisual,laminaVisual:ev.laminaVisual,laminaCores:ev.laminaElementos?.map(el=>COR_EL[el]).filter(Boolean),criticoVisual:ev.criticoVisual,impactoCritico:ev.impactoCritico,efeitoVisual:ev.efeitoVisual,origemLamina,alvosLamina,familiar});
    }
  }
  function disco(x:number,y:number,r:number,c:string){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x*u,y*u,Math.max(.5,r*u),0,Math.PI*2);ctx.fill();}
  const baseCampo2d=document.createElement("canvas");
  let ultimaBase2d="";
  const animacaoFallback=criarInterpoladorCombateWilddraw(),trajetosFallback=cacheTrajetosSentinelaWilddraw();
  function fallback(s:EstadoLimiar,alfa:number){
    const {passoVisual}=animacaoFallback.atualizar(s,tempo,alfa,recebendo);
    // O objeto é somente de apresentação; o motor, os saves e o replay não recebem estes valores.
    const jogadoresTrajeto=s.jogadores,torreIntegra=!!s.sentinela&&(!s.defesaSentinela||s.defesaSentinela.integridade>0),
      fracaoTorre=s.sentinela?fracaoTorreVisualWilddraw(s.defesaSentinela,passoVisual):0,alturaVisual=fracaoTorre*elevacaoSentinelaWilddraw()*.78;
    const festival=resumoFestivalWilddraw(s);s={...s,passo:passoVisual};

    const w=W*u,h=H*u;
    const terreno=mapaDaPartidaWilddraw(s);
    ctx.fillStyle=tema.preto;ctx.fillRect(0,0,w,h);ctx.strokeStyle=tema.escuro;
    if(terreno?.campo){
      const larguraBase=Math.ceil(W*uBase),alturaBase=Math.ceil(H*uBase),chave=[terreno.bioma,terreno.semente,terreno.versao,!!s.sentinela,larguraBase,alturaBase].join(":");
      if(ultimaBase2d!==chave){
        ultimaBase2d=chave;baseCampo2d.width=larguraBase;baseCampo2d.height=alturaBase;cv.dataset.geracoesBaseCamera=String(Number(cv.dataset.geracoesBaseCamera??0)+1);
        const cc=baseCampo2d.getContext("2d");
        if(cc)pintarCampoWilddraw2d(cc,larguraBase,alturaBase,terreno.campo,terreno.bioma);
      }
      ctx.drawImage(baseCampo2d,0,0,w,h);const clima=textoClimaWilddraw(s);if(clima&&clima.fase!=="normal"){ctx.save();ctx.fillStyle=clima.cor;ctx.globalAlpha=clima.fase==="frente"?.05:.025;ctx.fillRect(0,0,w,h);ctx.globalAlpha=.45;for(let i=0;i<(previa?28:limitesDesempenhoWilddraw(desempenho.nivel).clima);i++){const x=((i*.61803399+passoVisual*.00037*clima.intensidade)%1)*w,y=((i*.41421356+passoVisual*.00019)%1)*h;ctx.beginPath();ctx.arc(x,y,clima.tipo==="neve"?2:1.25,0,Math.PI*2);ctx.fill();}ctx.restore();}
    }else if(terreno){
      for(const [formas,tom] of [[terreno.contornos,tema.piso],[terreno.pontes,"#8f7961"]] as const){
        ctx.fillStyle=tom;
        for(const poligono of formas){
          ctx.beginPath();poligono.forEach(({x,y},i)=>i?ctx.lineTo(x*u,y*u):ctx.moveTo(x*u,y*u));ctx.closePath();ctx.fill();ctx.stroke();
        }
      }
    }else{
      ctx.fillStyle=tema.fundo;ctx.fillRect(0,0,w,h);
      for(let x=0;x<W;x++)for(let y=0;y<H;y++)ctx.strokeRect(x*u,y*u,u,u);
    }
    if(festival&&terreno)pintarFestivalWilddraw2d(ctx,terreno,festival.id,u,tempo,festival.progresso.includes("apagada"));
    cv.dataset.festival=festival?.id??"";cv.dataset.marcosFestival=String(festival&&terreno?marcosFestivalWilddraw(terreno).length:0);
    pintarObjetosBioma2dWilddraw(ctx,s,u,tempo);pintarSegredoBioma2dWilddraw(ctx,s,u,tempo);
    if(s.sentinela){const centro=s.defesaSentinela??terreno?.centro??{x:14,y:9};if(!torreIntegra)pintarRuinaSentinela2d(ctx,centro.x*u,centro.y*u,u,s.bioma);if(fracaoTorre>.01)pintarTorreSentinela2d(ctx,centro.x*u,centro.y*u,u,fracaoTorre*elevacaoSentinelaWilddraw(),raioDeckSentinelaWilddraw(s.jogadores.length)*2.2,tema.luz,s.bioma);}for(const a of s.barreiras)disco(a.x,a.y,a.r,a.tipo==="lago"?tema.luz:tema.escuro);
    pintarAvisosMob2dWilddraw(ctx,avisosAtaqueMobWilddraw(s,passoVisual),u);const sinaisTaticos=sinaisTaticosWilddraw(s,passoVisual);pintarTaticaWilddraw2d(ctx,sinaisTaticos,u);
    for(const m of s.monstros){if((m.invernoAte??0)>s.passo&&m.frio>s.passo){const q=poseInverno(tempo,m.id,m.invernoAte!-s.passo,m.tipo==="colosso"?.78:.34);ctx.strokeStyle=CORES_INVERNO.base;ctx.beginPath();ctx.arc(m.x*u,m.y*u,q.r*u,0,Math.PI*2);ctx.stroke();for(const k of q.cristais)disco(m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.tam,k.cor);}if((m.esporosAte??0)>s.passo)for(const k of poseFungo(tempo,m.id,m.esporosAte!-s.passo).esporos)disco(m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.tam,CORES_FONGO.esporo);if((m.seloGeloAte??0)>s.passo){const v=poseSeloGelo(tempo,m.id,m.seloGeloAte!-s.passo);ctx.strokeStyle=CORES_SELO_GELO.base;ctx.beginPath();ctx.arc(m.x*u,m.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const k of v.cristais)disco(m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r-k.altura*.4,k.tam,CORES_SELO_GELO.gelo);}if((m.seloNevoaAte??0)>s.passo){ctx.save();ctx.globalAlpha=.5;for(const k of poseSeloNevoa(tempo,m.id,m.seloNevoaAte!-s.passo))disco(m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r-k.z*.4,k.tam,k.cor);ctx.restore();}if((m.seloBrasaAte??0)>s.passo)for(const k of poseSeloBrasa(tempo,m.id,m.seloBrasaAte!-s.passo))disco(m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r-k.z*.4,k.tam,k.cor);if((m.brasaSolarAte??0)>s.passo)for(const k of poseSolalto(tempo,m.id,m.brasaSolarAte!-s.passo).chamas)disco(m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.tam,CORES_SOLALTO.vidro);if(alvoSilenciado(m,s.jogadores,s.passo)){ctx.strokeStyle=CORES_SILENCIO.marca;ctx.beginPath();ctx.arc(m.x*u,m.y*u,.36*u,0,Math.PI*2);ctx.stroke();}const pose=corpoMob2dWilddraw(m,passoVisual);if(pose.ativo){ctx.save();ctx.translate(m.x*u,m.y*u);ctx.rotate(pose.f);ctx.fillStyle=pose.cor;ctx.beginPath();ctx.ellipse(-.045*u,0,pose.r*u*pose.compr,pose.r*u*(pose.preparo?1.14:.91),0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff2c2";for(const y of [-.08,.08]){ctx.beginPath();ctx.ellipse(pose.r*u*.55,y*u,.042*u,.042*u,0,0,Math.PI*2);ctx.fill();}ctx.restore();}else{disco(m.x,m.y,pose.r,pose.cor);disco(m.x-.095,m.y-.09,.045,"#fff2c2");disco(m.x+.095,m.y-.09,.045,"#fff2c2");}}
    for(const j of s.jogadores){const layoutOrb=layoutOrbitaDoJogadorWilddraw(j,s.jogadores,s.defesaSentinela),centroLocal=(i:number)=>{const q=posicaoOrbitaDoJogadorWilddraw(passoVisual,i,j,s.jogadores,s.defesaSentinela);return {...q,x:q.x-j.x,y:q.y-j.y};};const estilosFam=j.visualFamiliares??(j.familiares?.length?estilosFamiliaresWilddraw(j.cartas,j.familiares.length):undefined);if(j.hp>0&&estilosFam)estilosFam.slice(0,7).forEach((tipo,i)=>{const v=poseFamiliarWilddraw(tipo,tempo,passoVisual,j.sinaisFamiliares?.[i],i,j.id);for(const k of v.partes){ctx.save();ctx.translate((j.x+v.x+k.x)*u,(j.y+v.y+k.y-(v.z+k.z)*.28-alturaVisual)*u);ctx.rotate(k.giro);ctx.fillStyle=k.cor;ctx.beginPath();ctx.ellipse(0,0,Math.max(.7,k.sx*u),Math.max(.7,k.sy*u),0,0,Math.PI*2);ctx.fill();ctx.restore();}});if(!estilosFam&&j.hp>0)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_POLAR)return;const k=poseMariposaPolar(tempo,s.passo,j.sinaisMariposas?.[i],i),x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;disco(x,y,.05,CORES_POLAR.corpo);for(const w of k.asas){disco(x+w.l*.14,y-.035,w.abertura*.7,CORES_POLAR.asa);disco(x+w.l*.18,y+.075,w.abertura*.4,CORES_POLAR.nervo);}});if(!estilosFam&&j.hp>0)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_VIOLETA)return;const k=poseMariposaVioleta(tempo,s.passo,j.sinaisMariposas?.[i],i),x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;disco(x,y,.07,CORES_VIOLETA.corpo);for(const w of k.asas){disco(x+w.l*.14,y-.05,w.abertura*.8,CORES_VIOLETA.asa);disco(x+w.l*.12,y+.1,w.abertura*.54,CORES_VIOLETA.mancha);}});if(!estilosFam&&j.hp>0)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_DOURADA)return;const k=poseMariposaDourada(tempo,s.passo,j.sinaisMariposas?.[i],i),x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;disco(x,y,.052,CORES_DOURADA.corpo);for(const w of k.asas){disco(x+w.l*.16,y-.06,w.abertura*.7,CORES_DOURADA.asa);disco(x+w.l*.12,y+.1,w.abertura*.4,CORES_DOURADA.nervo);}});if(!estilosFam&&j.hp>0)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_RUBRA)return;const k=poseMariposaRubra(tempo,s.passo,j.sinaisMariposas?.[i],i),x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;disco(x,y,.055,CORES_RUBRA.corpo);for(const w of k.asas){disco(x+w.l*.13,y-.03,w.abertura*.7,CORES_RUBRA.asa);disco(x+w.l*.11,y+.09,w.abertura*.5,CORES_RUBRA.borda);}});if(j.hp>0){const v=poseNectarCacada(s.passo,j.sinalNectarCacada,(j.nectarCacadaX??j.x)-j.x,(j.nectarCacadaY??j.y)-j.y);for(const k of v.gotas)disco(j.x+k.x,j.y+k.y-k.z*.3,k.tam,CORES_CACADA_NECTAR.seiva);}if(j.hp>0){const v=posePulmao(s.passo,j.sinalPulmao);if(v.op>0){ctx.strokeStyle=CORES_PULMAO.seiva;ctx.beginPath();ctx.arc(j.x*u,j.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const k of v.folhas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.3,k.tam,CORES_PULMAO.musgo);}}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_IMPETO)!==0){const v=poseImpeto(tempo,s.passo,j.frenesi,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.miraX??1,my=j.miraY??0;for(const k of v.fitas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.3,k.tam,CORES_IMPETO.fita);for(const k of v.fagulhas)disco(j.x+mx*k.d-my*k.l,j.y+my*k.d+mx*k.l,k.tam,CORES_IMPETO.ouro);}if(j.hp>0){const v=poseHorizonte(s.passo,j.sinalHorizonte,j.forcaHorizonte),mx=j.miraX??1,my=j.miraY??0;ctx.strokeStyle=CORES_HORIZONTE.ouro;for(const k of v.marcas){ctx.beginPath();ctx.arc((j.x+mx*k.d)*u,(j.y+my*k.d)*u,k.larg*u,0,Math.PI*2);ctx.stroke();}}if(j.hp>0){const v=poseContraColosso(s.passo,j.sinalCuraColosso,j.sinalTiroColosso),mx=j.miraX??1,my=j.miraY??0;for(const k of v.coroa)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.3,k.tam,CORES_COLOSSO.bronze);for(const k of v.marcas)disco(j.x+mx*k.d-my*k.l,j.y+my*k.d+mx*k.l,k.tam,CORES_COLOSSO.ferro);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_PULSO_DEFESA)!==0){const v=posePulsoDefesa(tempo,s.passo,j.golpeAté,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.miraX??1,my=j.miraY??0;for(const k of v.placas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.tam,CORES_DEFESA.bronze);for(const k of v.fagulhas)disco(j.x+mx*k.d-my*k.l,j.y+my*k.d+mx*k.l,k.tam,CORES_DEFESA.brasa);}if(j.hp>0){const v=poseGotaCura(s.passo,j.sinalGotaCura);if(v.op>0){disco(j.x,j.y-v.z*.4,v.tam,CORES_GOTA_CURA.gota);ctx.strokeStyle=CORES_GOTA_CURA.aro;for(const k of v.aros){ctx.beginPath();ctx.arc(j.x*u,j.y*u,k.r*u,0,Math.PI*2);ctx.stroke();}}}if(j.hp>0){const v=poseNectarVida(s.passo,j.sinalNectarVida);if(v.op>0){disco(j.x,j.y-v.z*.3,v.tam,CORES_NECTAR_VIDA.rubi);for(const k of v.gotas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.3,k.tam,CORES_NECTAR_VIDA.luz);}}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CALCADO_MUSGO)!==0){const mx=j.movX??1,my=j.movY??0;for(const k of poseCalcado(tempo,j.estáAndando))disco(j.x-mx*k.d-my*k.l,j.y-my*k.d+mx*k.l,k.tam,k.cor);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RITMO_FOLHA)!==0){const v=poseRitmoFolha(tempo,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.miraX??1,my=j.miraY??0;disco(j.x+mx*v.d-my*v.l,j.y+my*v.d+mx*v.l,v.comp*.65,CORES_RITMO.folha);for(const k of v.marcas)disco(j.x+mx*k.d-my*k.l,j.y+my*k.d+mx*k.l,k.tam,CORES_RITMO.pulso);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FRAGMENTO_FORCA)!==0){const v=poseFragmentoForca(tempo,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.miraX??1,my=j.miraY??0;disco(j.x+mx*v.d,j.y+my*v.d,v.r,CORES_FORCA.ferro);for(const k of v.fragmentos)disco(j.x+mx*k.d-my*k.l,j.y+my*k.d+mx*k.l,k.tam,CORES_FORCA.faísca);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SUSPIRO)!==0){const v=poseSuspiro(tempo,j.hp,j.teto,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.miraX??1,my=j.miraY??0;ctx.strokeStyle=CORES_SUSPIRO.brasa;for(const g of v.ondas){ctx.beginPath();ctx.arc(j.x*u,j.y*u,g.r*u,0,Math.PI*2);ctx.stroke();}for(const k of v.fagulhas)disco(j.x+mx*k.d-my*k.l,j.y+my*k.d+mx*k.l,k.tam,CORES_SUSPIRO.luz);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_LUA_VERAO)!==0)(j.órbitas??[]).forEach((_,i)=>{const v={...poseLuaVerao(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};ctx.strokeStyle=CORES_LUA_VERAO.ouro;ctx.beginPath();ctx.arc((j.x+v.x)*u,(j.y+v.y)*u,v.aro*u,0,Math.PI*2);ctx.stroke();for(const k of v.raios)disco(j.x+v.x+Math.cos(k.a)*k.r,j.y+v.y+Math.sin(k.a)*k.r,k.tam,CORES_LUA_VERAO.solar);});if(!estilosFam&&j.hp>0)for(let i=0,n=j.visualCorujas??indicesCoruja(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseCoruja(tempo,s.passo,j.sinalCoruja,i),x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;disco(x,y,.15,CORES_CORUJA.pena);for(const w of k.asas){disco(x+w.l*.16,y+w.z,.09,CORES_CORUJA.asa);disco(x+w.l*.062,y-.08,.04,CORES_CORUJA.olho);}}if(j.hp>0){const v=poseEstase(tempo,s.passo,j.estaseAte);for(const k of v.ampulhetas){const x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r-k.z*.3;ctx.fillStyle=CORES_ESTASE.vidro;ctx.beginPath();ctx.moveTo((x-k.tam)*u,(y-k.tam)*u);ctx.lineTo((x+k.tam)*u,(y-k.tam)*u);ctx.lineTo((x-k.tam)*u,(y+k.tam)*u);ctx.lineTo((x+k.tam)*u,(y+k.tam)*u);ctx.closePath();ctx.fill();disco(x,y+k.tam*(1-v.areia),k.tam*.55,CORES_ESTASE.areia);}}if(j.hp>0){const v=poseSeda(tempo,s.passo,j.sedaAte);if(v.op>0){ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_SEDA.fio;ctx.beginPath();ctx.arc(j.x*u,j.y*u,v.aro*u,0,Math.PI*2);ctx.stroke();for(const k of v.faixas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.tam,CORES_SEDA.luz);ctx.restore();}}if(j.hp>0){const v=poseVaso(s.passo,j.sinalVaso);if(v.op>0){disco(j.x+.55,j.y-.18-v.z*.3,v.corpo,CORES_VASO.barro);disco(j.x+.55,j.y-.18-(v.z+v.separacao)*.3,v.tampa,CORES_VASO.borda);for(const k of v.essencia)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.3,k.tam,CORES_VASO.essencia);}}if(j.hp>0){const v=poseOrvalho(s.passo,j.sinalOrvalho);if(v.op>0){ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_ORVALHO.bronze;ctx.beginPath();ctx.arc(j.x*u,j.y*u,v.base*u,0,Math.PI*2);ctx.stroke();for(const k of v.gotas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.4,k.tam,CORES_ORVALHO.agua);ctx.restore();}}if(j.hp>0){const v=poseNutre(s.passo,j.sinalNutre);for(const k of v.folhas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.3,k.tam,CORES_NUTRE.folha);if(v.semente)disco(j.x,j.y-v.semente.z*.3,v.semente.tam,CORES_NUTRE.semente);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FORTUNA)!==0){const v=poseFortuna(tempo,s.passo,j.sinalFortuna),x=j.x+Math.cos(v.a)*v.r,y=j.y+Math.sin(v.a)*v.r;ctx.fillStyle=CORES_FORTUNA.latão;ctx.beginPath();ctx.ellipse(x*u,y*u,v.largura*u,.14*u,tempo*2.1,0,Math.PI*2);ctx.fill();disco(x,y,.045,CORES_FORTUNA.relevo);for(const k of v.estrelas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.tam,CORES_FORTUNA.luz);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_BRISA)!==0){const v=poseBrisa(tempo,j.estáAndando,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.movX??j.miraX??1,my=j.movY??j.miraY??0;for(const k of v.folhas)disco(j.x-mx*k.d-my*k.l*.22,j.y-my*k.d+mx*k.l*.22,k.tam,CORES_BRISA.folha);for(const k of v.notas)disco(j.x+(j.miraX??1)*(.4+k.d),j.y+(j.miraY??0)*(.4+k.d),k.tam,CORES_BRISA.compasso);}if(j.hp>0&&!j.estáAndando&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_QUIETUDE)!==0){const q=poseQuietude(tempo,j.passoParado??0);ctx.strokeStyle=CORES_QUIETUDE.fundo;ctx.beginPath();ctx.arc(j.x*u,j.y*u,q.raio*u,0,Math.PI*2);ctx.stroke();for(const g of q.marcas)disco(j.x+Math.cos(g.a)*q.raio,j.y+Math.sin(g.a)*q.raio,g.tam,CORES_QUIETUDE.luz);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_AMBAR)!==0){const v=poseAmbar(tempo,s.passo,j.sinalAmbar,j.cargasAmbar??0);if(v.joia>0)disco(j.x,j.y+.15,v.joia,CORES_AMBAR.mel);for(const g of v.gemas)disco(j.x+Math.cos(g.a)*g.r,j.y+Math.sin(g.a)*g.r,g.tam,CORES_AMBAR.reflexo);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CACADA)!==0)for(const g of poseCacada(tempo,s.passo,j.bônusAbate??0,j.bônusAté??0))disco(j.x+Math.cos(g.a)*g.r,j.y+Math.sin(g.a)*g.r,g.tam,CORES_CACADA.trofeu);if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_ACORDO)!==0){const guia=s.ofertas[j.id]?.fonte==="ônus",v=poseAcordo(tempo,guia,Math.max(0,1-(s.passo-j.sinal)/12));ctx.strokeStyle=guia?CORES_ACORDO.guia:CORES_ACORDO.lacre;ctx.beginPath();ctx.arc(j.x*u,j.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const k of v.marcas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.tam,guia?CORES_ACORDO.guia:CORES_ACORDO.lacre);}const estilosOrb=j.visualOrbitas??estilosOrbitasWilddraw(j.cartas,j.órbitas?.length??0);if(j.hp>0&&estilosOrb)estilosOrb.forEach((est,i)=>{if(est===ESTILO_QUATRO_LUAS){const q={...poseQuatroLuas(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};disco(j.x+q.x,j.y+q.y,q.contorno,CORES_QUATRO_LUAS.prata);disco(j.x+q.x+q.marca.x,j.y+q.y+q.marca.y,.11,CORES_QUATRO_LUAS.sombra);return;}if(est===ESTILO_AMBAR){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};for(const g of poseLuaAmbar(tempo+i))disco(j.x+p.x+g.x,j.y+p.y+g.y-g.z*.3,g.sx,g.cor);return;}if(est===ESTILO_JACARANDA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};for(const g of poseLuaJacaranda(tempo+i))disco(j.x+p.x+g.x,j.y+p.y+g.y-g.z*.3,g.sx,g.cor);return;}if(est===ESTILO_GEADA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};for(const g of poseLuaGeada(tempo+i))disco(j.x+p.x+g.x,j.y+p.y+g.y-g.z*.3,g.sx,g.cor);return;}if(est===ESTILO_SALVIA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};for(const g of poseLuaSalvia(tempo+i))disco(j.x+p.x+g.x,j.y+p.y+g.y-g.z*.3,g.sx,g.cor);return;}if(est===ESTILO_FERRUGEM){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};for(const g of ferrugem(tempo+i))disco(j.x+p.x+g.x,j.y+p.y+g.y-g.z*.3,g.sx,g.cor);return;}if(est!==ESTILO_ORBITA_PRISMA)return;const p={...poseOrbPrisma(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,tempo),...centroLocal(i)};disco(j.x+p.x,j.y+p.y,.15,CORES_ORBPRISMA.cristal);ctx.strokeStyle=CORES_ORBPRISMA.metal;ctx.beginPath();ctx.arc((j.x+p.x)*u,(j.y+p.y)*u,p.aro*u,0,Math.PI*2);ctx.stroke();});if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CORO)!==0){for(const k of poseCoro(tempo,s.passo,j.sinalCoro).marcas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.tam,CORES_CORO.runa);}if(!estilosFam&&j.hp>0)for(let i=0,n=j.visualFaroleiros??indicesFaroleiro(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseFaroleiro(tempo,s.passo,j.sinalFaroleiro,i),x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;disco(x,y-.12,.18,CORES_FAROLEIRO.metal);disco(x,y-.12,k.brilho,CORES_FAROLEIRO.vidro);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RETORNO)!==0){const v=poseRetorno(tempo,s.passo,j.sinalRetorno,j.revives??0);if(v.reserva)disco(j.x-.32,j.y+.23,.11,CORES_RETORNO.brasa);if(v.ativo){ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_RETORNO.brasa;ctx.beginPath();ctx.arc(j.x*u,j.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const k of v.brasas)disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r-k.z*.42,k.tam,CORES_RETORNO.luz);ctx.restore();}}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SILENCIO)!==0){const v=poseSilencio(tempo);ctx.strokeStyle=CORES_SILENCIO.aro;ctx.beginPath();ctx.arc(j.x*u,j.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const k of v.marcas)disco(j.x+Math.cos(k.a)*v.raio,j.y+Math.sin(k.a)*v.raio,k.tam,CORES_SILENCIO.marca);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_MARE)!==0){const v=poseMare(tempo,j.estáAndando,s.barreiras.some(o=>o.tipo==="lago"&&Math.hypot(o.x-j.x,o.y-j.y)<o.r)),mx=j.movX??j.miraX??1,my=j.movY??j.miraY??0;for(const k of v.ondas){ctx.save();ctx.globalAlpha=k.op;ctx.strokeStyle=CORES_MARE.agua;ctx.beginPath();ctx.arc((j.x-mx*k.dist)*u,(j.y-my*k.dist)*u,k.r*u,0,Math.PI*2);ctx.stroke();ctx.restore();}for(const k of v.pingos)disco(j.x-mx*k.dist-my*k.l*.18,j.y-my*k.dist+mx*k.l*.18,k.tam,CORES_MARE.espuma);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_COLIBRI)!==0){const v=poseColibri(tempo,j.estáAndando,((j.dashAte??0)>0&&s.passo-j.dashAte<14)||(j.sinalEsquiva!==undefined&&s.passo-j.sinalEsquiva<16)),mx=j.miraX??1,my=j.miraY??0;for(const k of v.asas)disco(j.x-mx*k.atrás-my*k.l*k.dist,j.y-my*k.atrás+mx*k.l*k.dist,k.tam,CORES_COLIBRI.asa);for(const k of v.rastro)disco(j.x-(j.movX??mx)*k.dist,j.y-(j.movY??my)*k.dist,k.tam,CORES_COLIBRI.brilho);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_JANELA)!==0){const v=poseJanela(tempo,j.estáAndando,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.movX??j.miraX??1,my=j.movY??j.miraY??0;for(const k of v.vento){ctx.save();ctx.translate((j.x-mx*k.dist-my*k.lado*.26)*u,(j.y-my*k.dist+mx*k.lado*.26)*u);ctx.rotate(Math.atan2(my,mx));ctx.fillStyle=CORES_JANELA.ar;ctx.beginPath();ctx.ellipse(0,0,k.larg*u,k.tam*u,0,0,Math.PI*2);ctx.fill();ctx.restore();}for(const k of v.clarão)disco(j.x+Math.cos(k.a)*k.dist,j.y+Math.sin(k.a)*k.dist,k.tam,CORES_JANELA.cadencia);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_VINCULO)!==0){const v=poseVinculo(tempo,j.estáAndando,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.miraX??1,my=j.miraY??0;ctx.strokeStyle=CORES_VINCULO.elo;for(const k of v.elos){ctx.beginPath();ctx.arc((j.x-mx*k.atrás-my*k.l*.29)*u,(j.y-my*k.atrás+mx*k.l*.29)*u,k.tam*u,k.giro,k.giro+Math.PI*1.6);ctx.stroke();}for(const k of v.fragmentos)disco(j.x-mx*k.atrás-my*k.l*.34,j.y-my*k.atrás+mx*k.l*.34,k.tam,CORES_VINCULO.sopro);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FOLEGO_PEDRA)!==0){const v=poseFolegoPedra(tempo,j.estáAndando,j.hp,j.teto,Math.max(0,1-(s.passo-j.sinal)/12)),mx=j.miraX??1,my=j.miraY??0;for(const l of [-1,1])disco(j.x-my*l*.28,j.y+mx*l*.28,v.largura,CORES_PEDRA.placa);for(const g of v.poeira)disco(j.x-mx*g.dist-my*g.lado*.19,j.y-my*g.dist+mx*g.lado*.19,g.tam,CORES_PEDRA.poeira);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_TRAMA)!==0){const v=poseTrama(passoVisual,layoutOrb.total,tempo),rs=layoutOrb.raio/RAIO_ORBITA_WILDDRAW;ctx.strokeStyle=CORES_TRAMA.fio;for(const [n,g] of v.fios.entries())if(layoutOrb.total<=2||n>=layoutOrb.indiceBase&&n<layoutOrb.indiceBase+j.órbitas.length){ctx.lineWidth=Math.max(1,g.g*u*2);ctx.beginPath();ctx.moveTo((layoutOrb.x+(g.x-Math.cos(g.a)*g.len*.5)*rs)*u,(layoutOrb.y+(g.y-Math.sin(g.a)*g.len*.5)*rs)*u);ctx.lineTo((layoutOrb.x+(g.x+Math.cos(g.a)*g.len*.5)*rs)*u,(layoutOrb.y+(g.y+Math.sin(g.a)*g.len*.5)*rs)*u);ctx.stroke();}j.órbitas.forEach((f,i)=>{if(estilosOrb?.[i])return;const p=centroLocal(i);disco(j.x+p.x,j.y+p.y,v.pulso,f==="prisma"?CORES_TRAMA.nucleo:f==="cura"?"#94f1b4":COR_EL[f]);});}else if(j.hp>0)(j.órbitas??[]).forEach((f,i)=>{if(estilosOrb?.[i])return;const p=centroLocal(i);disco(j.x+p.x,j.y+p.y,.145,f==="prisma"?"#ffe5a3":f==="cura"?"#94f1b4":COR_EL[f]);});if(!estilosFam&&j.hp>0)for(let i=0,n=j.visualRegentes??indicesRegente(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseRegente(tempo,s.passo,j.sinalRegente,i),x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;disco(x,y,.18,CORES_REGENTE.prisma);disco(x,y-.17,.085,CORES_REGENTE.coroa);for(const a of k.asas)disco(x+a.lado*a.abertura,y,.08,CORES_REGENTE.pulso);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_UMBRAL)!==0){if(j.escudo>0){ctx.strokeStyle=CORES_UMBRAL.selo;ctx.beginPath();ctx.arc(j.x*u,j.y*u,.72*u,0,Math.PI*2);ctx.stroke();}for(const k of poseUmbral(tempo,j.escudo,s.passo,j.sinalEscudo))disco(j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.tam,k.cor);}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RAIZ_ANCESTRAL)!==0){for(const k of poseRaizAncestral(tempo,j.hp,j.teto)){ctx.strokeStyle="#8e6542";ctx.lineWidth=.07*u;ctx.beginPath();ctx.moveTo(j.x*u,j.y*u);for(const g of k.raizes)ctx.lineTo((j.x+Math.cos(g.ang)*g.r)*u,(j.y+Math.sin(g.ang)*g.r)*u);ctx.stroke();disco(j.x+Math.cos(k.a)*k.alcance*.75,j.y+Math.sin(k.a)*k.alcance*.75,k.folha,k.cor);}}if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_EROSAO)!==0){const p=poseErosao(tempo,s.passo);ctx.save();ctx.strokeStyle=CORES_EROSAO.contorno;ctx.beginPath();ctx.arc(j.x*u,j.y*u,p.raio*u,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.2+.5*p.brilho;ctx.strokeStyle=CORES_EROSAO.corrosao;ctx.beginPath();ctx.arc(j.x*u,j.y*u,p.pulso*u,0,Math.PI*2);ctx.stroke();for(const k of p.fragmentos)disco(j.x+Math.cos(k.a)*k.raio,j.y+Math.sin(k.a)*k.raio,k.tam,CORES_EROSAO.centro);ctx.restore();}const derrota=derrotas.jogadores.get(j.id);if(j.hp<=0&&derrota)pintarDerrota2dWilddraw(ctx,derrota,tempo,u,CORES_JOGADORES[j.id%8],true,alturaVisual);else disco(j.x,j.y-alturaVisual,j.hp>0?.33*(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_COLIBRI)!==0?ESCALA_COLIBRI:1):.23,j.hp>0?CORES_JOGADORES[j.id%8]:"#6b7280");if(j.hp>0&&((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_TRINDADE)!==0)for(const k of poseTrindade(tempo+j.id*.2,Math.max(0,1-(s.passo-j.sinal)/12),j.hp,j.teto))disco(j.x+Math.cos(k.a)*.57,j.y+Math.sin(k.a)*.57,k.size,k.cor);}
    for(const d of derrotas.mobs.values())pintarDerrota2dWilddraw(ctx,d,tempo,u,"#987a60");const vfx=orcamentoVfxWilddraw(s.pulsos.length,s.monstros.length,correções.length,s.jogadores.length,nivelVfx()),densidade=nivelRastroWilddraw(vfx.rastro);
    let permanentes2d=0;
    for(const j of s.jogadores)if(j.hp>0){
      const f=j.familiarPermanenteV1,id=idVisualFamiliarPermanente(f?.id);
      if(f&&id){const q=posicaoFamiliarPermanenteWilddraw(j,passoVisual),a=Math.atan2(j.movY??j.miraY??0,j.movX??j.miraX??1);pintarFamiliarPermanente2dWilddraw(ctx,id,q.x*u,(q.y-q.z*.35-alturaVisual)*u,u,a,tempo,!!f.equipamento);permanentes2d++;}
      for(const [i,tipo] of estilosAuraWilddraw(j,passoVisual,s.modificadorOnda).entries()){
        const v=poseAuraWilddraw(tipo,tempo,j.id,.70+i*.22),auraCentro=torreIntegra&&s.defesaSentinela?s.defesaSentinela:j;ctx.save();ctx.translate(auraCentro.x*u,auraCentro.y*u);
        for(const k of v.aneis){ctx.globalAlpha=k.op;ctx.strokeStyle=k.cor;ctx.lineWidth=Math.max(1,.035*u);ctx.beginPath();ctx.ellipse(0,0,k.raio*u,k.raio*u*.81,0,0,Math.PI*2);ctx.stroke();}
        for(const k of v.marcas){ctx.globalAlpha=k.op;ctx.fillStyle=k.cor;ctx.save();ctx.translate(k.x*u,(k.y-k.z*.35)*u);ctx.rotate(k.giro);ctx.fillRect(-k.tam*u*.55,-k.tam*u,k.tam*u*1.1,k.tam*u*2);ctx.restore();}ctx.restore();
      }
      const mira=animacaoFallback.mira(j,tempo,passoVisual),k=mira.arco;
      ctx.save();ctx.translate(j.x*u,(j.y-alturaVisual)*u);ctx.rotate(Math.atan2(mira.y,mira.x));
      const troca=amostrarTrocaArmaWilddraw(j,passoVisual),x=(.47+k.recuo-.12*troca.abaixar)*u,y=(-.08+.17*troca.abaixar)*u,raio=.26*u,ponta=x-(.08+.10*(troca.ativa?0:k.tensao))*u;
      const up=visualUpVagas[j.id];if(up)pintarAprimoramentosAvatar2dWilddraw(ctx,u,up);
      const cristais=visualCristaisVagas[j.id];if(cristais)pintarCristalinos2dWilddraw(ctx,u,cristais.cosmetico,cristais.eq);
      if(armaFantasiaValida(troca.arma)&&troca.arma!=="arco"){const fase=amostrarAtaqueArmaWilddraw(troca.arma,j.armaAtaqueV1,passoVisual);pintarArmaJogavel2dWilddraw(ctx,troca.arma,u,fase.fase,fase.impacto,troca.abaixar);}else{
      ctx.strokeStyle="#b37845";ctx.lineWidth=Math.max(1.2,.055*u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(ponta,y-raio);ctx.quadraticCurveTo(x+.11*u,y-raio*.46,x,y);ctx.quadraticCurveTo(x+.11*u,y+raio*.46,ponta,y+raio);ctx.stroke();
      pintarAprimoramentoArco2dWilddraw(ctx,x,y,raio,u,troca.reserva?up?.armaReserva:up?.arco);
      ctx.strokeStyle="#fff0c6";ctx.lineWidth=Math.max(.65,.025*u);ctx.beginPath();ctx.moveTo(ponta,y-raio);ctx.lineTo(x-(.07+(troca.ativa?0:k.corda))*u,y);ctx.lineTo(ponta,y+raio);ctx.stroke();
      if(!troca.ativa&&k.flash>.025){ctx.globalAlpha=k.flash;ctx.strokeStyle="#fff4bf";ctx.lineWidth=Math.max(1,.08*u*k.flash);ctx.beginPath();ctx.moveTo(x+.06*u,y);ctx.lineTo(x+.24*u,y);ctx.stroke();}}
      ctx.restore();
    }
    const vistosTrajeto=new Set<number>();for(const original of s.pulsos){
      const vista=animacaoFallback.projetil(original.id),bruto=vista?{...original,id:vista.idVisual,x:vista.x,y:vista.y}:original;
      const centro=s.defesaSentinela??terreno?.centro??{x:W/2,y:H/2},idTrajeto=vista?.idVisual??original.id;
      const linha=torreIntegra&&!bruto.inimigo?trajetosFallback.amostrar(idTrajeto,original,centro,jogadoresTrajeto,s.monstros,()=>0,elevacaoSentinelaWilddraw()):!bruto.inimigo?trajetosFallback.ler(idTrajeto):undefined;
      if(linha)vistosTrajeto.add(idTrajeto);
      const amostra=linha?amostraTrajetoSentinelaWilddraw(linha,bruto.x,bruto.y):undefined,
        b=amostra?{...bruto,y:bruto.y-amostra.z*.78}:bruto,
        velocidade=Math.hypot(b.vx,b.vy),tr=perfilRastroWilddraw(velocidade,(vista?.dist??0)/Math.max(.0001,velocidade),b.inimigo,!!b.visual),
        cor=b.inimigo?"#ff95ab":b.elementos[0]?COR_EL[b.elementos[0]]:"#fae4a5",aRastro=Math.atan2(b.vy-(amostra?Math.tan(amostra.pitch)*velocidade*.78:0),b.vx);
      if(b.familiarPermanente){for(const v of poseProjetilFamiliarPermanenteWilddraw(b.familiarPermanente,b,tr.dist,tempo))pintarEfeitoFamiliarPermanente2dWilddraw(ctx,v,u);continue;}
      const estiloMob=b.inimigo?poseProjetilMobWilddraw(b.projetilMob,tempo,b.id,b.r):undefined;
      if(estiloMob){
        ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(aRastro);
        for(const k of estiloMob.pecas){
          ctx.save();ctx.translate(Math.max(k.frente,-Math.max(.04,tr.dist))*u,k.lado*u);ctx.rotate(-k.giro);ctx.globalAlpha=k.op;ctx.fillStyle=k.cor;ctx.strokeStyle=k.cor;ctx.lineWidth=Math.max(.6,k.sz*u);
          const x=k.sx*u,y=k.sy*u;ctx.beginPath();
          if(k.forma==="orb"||k.forma==="disk"||k.forma==="ring"){ctx.ellipse(0,0,x,y,0,0,Math.PI*2);if(k.forma==="ring")ctx.stroke();else ctx.fill();}
          else if(k.forma==="needle"){ctx.moveTo(x,0);ctx.lineTo(-x,-y);ctx.lineTo(-x,y);ctx.closePath();ctx.fill();}
          else if(k.forma==="block"){ctx.fillRect(-x,-y,x*2,y*2);}
          else {ctx.moveTo(x,0);ctx.lineTo(0,-y);ctx.lineTo(-x,0);ctx.lineTo(0,y);ctx.closePath();ctx.fill();}
          ctx.restore();
        }
        ctx.restore();continue;
      }
      if(tr.dist>.21){
        ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(aRastro);ctx.strokeStyle=cor;ctx.lineCap="round";
        for(let k=0;k<densidade;k++){const f=(k+.5)/densidade,ini=.18+(tr.dist-.18)*k/densidade,fim=.18+(tr.dist-.18)*(k+1)/densidade;
          ctx.globalAlpha=.4*(1-f);ctx.lineWidth=Math.max(.75,tr.largura*u*(1-f));ctx.beginPath();ctx.moveTo(-ini*u,0);ctx.lineTo(-fim*u,0);ctx.stroke();}
        ctx.restore();
      }
if(!b.inimigo&&((b.visual??0)&PODER_REFLEXO_COSTAS)!==0){const v=poseReflexoCostas(tempo,b.id),a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(a);ctx.fillStyle=CORES_COSTAS.obsidiana;ctx.beginPath();ctx.moveTo(v.comp*u,0);ctx.lineTo(0,v.larg*u);ctx.lineTo(-v.comp*u,0);ctx.lineTo(0,-v.larg*u);ctx.closePath();ctx.fill();ctx.restore();for(const k of v.rastro)disco(b.x-Math.cos(a)*k.d,b.y-Math.sin(a)*k.d,k.tam,CORES_COSTAS.rastro);}if(!b.inimigo&&((b.visual??0)&PODER_RAMO)!==0){const v=poseRamo(tempo,b.id),a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(a+v.giro);ctx.fillStyle=CORES_RAMO.madeira;ctx.beginPath();ctx.moveTo(v.farpa*u,0);ctx.lineTo(-.16*u,.075*u);ctx.lineTo(-.11*u,0);ctx.lineTo(-.16*u,-.075*u);ctx.closePath();ctx.fill();ctx.restore();for(const k of v.seiva)disco(b.x-Math.cos(a)*k.d-Math.sin(a)*k.l,b.y-Math.sin(a)*k.d+Math.cos(a)*k.l,k.tam,CORES_RAMO.seiva);}if(!b.inimigo&&((b.visual??0)&PODER_PERFURANTE)!==0){const v=posePerfurante(tempo,b.id),a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(a);ctx.fillStyle=CORES_PERFURANTE.ponta;ctx.beginPath();ctx.moveTo(.37*u,0);ctx.lineTo(0,v.nucleo*u);ctx.lineTo(-.37*u,0);ctx.lineTo(0,-v.nucleo*u);ctx.closePath();ctx.fill();ctx.restore();for(const k of v.rastro)disco(b.x-Math.cos(a)*k.d,b.y-Math.sin(a)*k.d,k.tam,CORES_PERFURANTE.corte);}if(!b.inimigo&&((b.visual??0)&PODER_COMETA)!==0){const v=poseCometa(tempo,b.id),a=Math.atan2(b.vy,b.vx);for(const k of v.cauda)disco(b.x-Math.cos(a)*k.d-Math.sin(a)*k.l,b.y-Math.sin(a)*k.d+Math.cos(a)*k.l,k.tam,CORES_COMETA.incandescente);disco(b.x,b.y,v.raio,CORES_COMETA.pedra);for(const k of v.aneis){ctx.strokeStyle=CORES_COMETA.cobre;ctx.beginPath();ctx.arc((b.x+Math.cos(a)*k.d)*u,(b.y+Math.sin(a)*k.d)*u,k.r*u,0,Math.PI*2);ctx.stroke();}}if(!b.inimigo&&((b.visual??0)&PODER_PAR_PONTAS)!==0){const v=poseParPontas(tempo,b.id),a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(a);for(const k of v.pontas){ctx.fillStyle=k.cor;ctx.beginPath();ctx.moveTo((k.d+k.comp)*u,k.l*u);ctx.lineTo(k.d*u,(k.l+k.larg)*u);ctx.lineTo((k.d-k.comp)*u,k.l*u);ctx.lineTo(k.d*u,(k.l-k.larg)*u);ctx.closePath();ctx.fill();}ctx.restore();}if(!b.inimigo&&((b.visual??0)&PODER_LUZ_ESTILHACADA)!==0){const v=poseLuzEstilhacada(tempo,b.id),a=Math.atan2(b.vy,b.vx);for(const k of v.fragmentos)disco(b.x-Math.cos(a)*k.d-Math.sin(a)*k.l,b.y-Math.sin(a)*k.d+Math.cos(a)*k.l,k.tam,CORES_LUZ_ESTILHACADA.sombra);}if(!b.inimigo&&((b.visual??0)&PODER_ESPIRAL_CURTA)!==0){const v=poseEspiral(tempo,b.id),a=Math.atan2(b.vy,b.vx);ctx.strokeStyle=CORES_ESPIRAL.anel;ctx.beginPath();ctx.arc(b.x*u,b.y*u,v.pulso*u,0,Math.PI*2);ctx.stroke();for(const k of v.helice)disco(b.x-Math.cos(a)*k.d-Math.sin(a)*k.l,b.y-Math.sin(a)*k.d+Math.cos(a)*k.l,k.tam,CORES_ESPIRAL.cobre);}if(!b.inimigo&&((b.visual??0)&PODER_INVERNO)!==0&&b.elementos.includes("gelo")){ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(Math.atan2(b.vy,b.vx));ctx.fillStyle=CORES_INVERNO.gelo;ctx.beginPath();ctx.moveTo(.33*u,0);ctx.lineTo(0,.12*u);ctx.lineTo(-.33*u,0);ctx.lineTo(0,-.12*u);ctx.closePath();ctx.fill();ctx.restore();}if(!b.inimigo&&((b.visual??0)&PODER_FONGO)!==0&&b.elementos.includes("névoa")){disco(b.x,b.y,.16,CORES_FONGO.capa);disco(b.x-.09,b.y+.09,.07,CORES_FONGO.micelio);}if(!b.inimigo&&((b.visual??0)&PODER_SOLALTO)!==0&&b.elementos.includes("brasa")){disco(b.x,b.y,.18,CORES_SOLALTO.vidro);disco(b.x,b.y,.09,CORES_SOLALTO.nucleo);}if(!b.inimigo&&((b.visual??0)&PODER_FENDA)!==0){const v=poseFenda(tempo,b.id),a=Math.atan2(b.vy,b.vx);disco(b.x,b.y,v.raio,CORES_FENDA.nucleo);for(const k of v.riscos)disco(b.x-Math.cos(a)*k.d,b.y-Math.sin(a)*k.d,k.tam,CORES_FENDA.borda);}if(!b.inimigo&&((b.visual??0)&PODER_LEQUE)!==0){const v=poseLeque(tempo,b.id),a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(a);ctx.fillStyle=CORES_LEQUE.asa;for(const k of v.asas){ctx.beginPath();ctx.moveTo(.22*u,0);ctx.lineTo(-.22*u,k.l*v.abertura*u);ctx.lineTo(-.03*u,0);ctx.closePath();ctx.fill();}ctx.restore();for(const k of v.rastro)disco(b.x-Math.cos(a)*k.d,b.y-Math.sin(a)*k.d,k.tam,CORES_LEQUE.rastro);}if(!b.inimigo&&((b.visual??0)&PODER_BUSSOLA)!==0){const v=poseBussola(tempo,b.id),a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(a);ctx.fillStyle=CORES_BUSSOLA.semente;ctx.beginPath();ctx.ellipse(0,0,.22*u,v.casca*u,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=CORES_BUSSOLA.nervo;ctx.beginPath();ctx.moveTo(-.16*u,0);ctx.lineTo(.16*u,0);ctx.stroke();ctx.restore();for(const k of v.rastro)disco(b.x-Math.cos(a)*k.d-Math.sin(a)*k.l,b.y-Math.sin(a)*k.d+Math.cos(a)*k.l,k.tam,CORES_BUSSOLA.rastro);}if(!b.inimigo&&((b.visual??0)&PODER_BIGORNA)!==0){ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(Math.atan2(b.vy,b.vx));ctx.fillStyle=CORES_BIGORNA.metal;ctx.beginPath();ctx.moveTo(.34*u,0);ctx.lineTo(.1*u,.13*u);ctx.lineTo(-.15*u,.09*u);ctx.lineTo(-.15*u,-.09*u);ctx.lineTo(.1*u,-.13*u);ctx.closePath();ctx.fill();ctx.fillStyle=CORES_BIGORNA.aresta;ctx.fillRect(.13*u,-.036*u,.14*u,.072*u);ctx.restore();}if(!b.inimigo&&((b.visual??0)&PODER_MERIDIANO)!==0){const v=poseMeridiano(tempo,b.id,b.dono>=0?Math.hypot(b.x-b.sx,b.y-b.sy):undefined),a=Math.atan2(b.vy,b.vx);ctx.save();ctx.lineCap="round";for(const [larg,cor] of [[v.largura,CORES_MERIDIANO.borda],[v.nucleo,CORES_MERIDIANO.nucleo]] as const){ctx.strokeStyle=cor;ctx.lineWidth=larg*u*2;ctx.beginPath();ctx.moveTo(b.x*u,b.y*u);ctx.lineTo((b.x-Math.cos(a)*v.comp)*u,(b.y-Math.sin(a)*v.comp)*u);ctx.stroke();}ctx.restore();}if(((b.visual??0)&PODER_ECO)!==0&&!b.inimigo){ctx.strokeStyle=COR_ECO;ctx.beginPath();ctx.arc(b.x*u,b.y*u,.16*u,0,Math.PI*2);ctx.stroke();}if(((b.visual??0)&PODER_QUARTZO)!==0&&!b.inimigo){ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(Math.atan2(b.vy,b.vx));ctx.fillStyle=b.elementos[0]?COR_EL[b.elementos[0]]:CORES_QUARTZO.luz;ctx.beginPath();ctx.moveTo(.32*u,0);ctx.lineTo(0,.09*u);ctx.lineTo(-.32*u,0);ctx.lineTo(0,-.09*u);ctx.closePath();ctx.fill();ctx.restore();}else if(b.inimigo)disco(b.x,b.y,b.r,cor);
       else if(b.armaV1&&b.armaV1!=="arco"&&b.armaV1!=="besta"){
         const tipo=perfilArmaWilddraw(b.armaV1);ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(aRastro);ctx.fillStyle=tipo.classe==="magia"?(b.armaV1==="varinha"?"#cfafff":"#a1eaff"):"#c5c9c1";
         if(b.armaV1==="arremesso"){ctx.beginPath();ctx.moveTo(.18*u,0);ctx.lineTo(-.08*u,-.07*u);ctx.lineTo(-.15*u,0);ctx.lineTo(-.08*u,.07*u);ctx.closePath();ctx.fill();}else{ctx.beginPath();ctx.arc(0,0,(b.armaV1==="funda"?.12:.14)*u,0,Math.PI*2);ctx.fill();}ctx.restore();
       }
      else if(!((b.visual??0)&(PODER_BIGORNA|PODER_BUSSOLA|PODER_LEQUE|PODER_FENDA|PODER_LUZ_ESTILHACADA|PODER_PAR_PONTAS|PODER_COMETA|PODER_PERFURANTE|PODER_RAMO|PODER_REFLEXO_COSTAS|PODER_MERIDIANO))){
        ctx.save();ctx.translate(b.x*u,b.y*u);ctx.rotate(aRastro);ctx.lineCap="round";ctx.strokeStyle="#dbc390";ctx.lineWidth=Math.max(1,.045*u);
        ctx.beginPath();ctx.moveTo(-.37*u,0);ctx.lineTo(.08*u,0);ctx.stroke();ctx.fillStyle=cor;
        ctx.beginPath();ctx.moveTo(.20*u,0);ctx.lineTo(-.02*u,-.075*u);ctx.lineTo(.02*u,0);ctx.lineTo(-.02*u,.075*u);ctx.closePath();ctx.fill();
        ctx.fillStyle="#ded3b2";for(const lado of [-1,1]){ctx.beginPath();ctx.moveTo(-.20*u,0);ctx.lineTo(-.34*u,lado*.07*u);ctx.lineTo(-.38*u,0);ctx.closePath();ctx.fill();}ctx.restore();
      }
    }
    trajetosFallback.limpar(vistosTrajeto);for(const i of s.itens){
      if(i.tipo==="equipamento"){const v=poseDropEquipamentoWilddraw(i.fichaLoot,tempo,i.id),x=i.x*u,y=i.y*u,r=v.raio*u;ctx.save();ctx.translate(x,y);ctx.fillStyle=v.cor+"42";ctx.beginPath();ctx.ellipse(0,0,r,r*.48,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=v.luz;ctx.stroke();ctx.fillStyle="#493226";ctx.fillRect(-.31*u,-.27*u,.62*u,.36*u);ctx.strokeStyle=v.metal;ctx.strokeRect(-.31*u,-.27*u,.62*u,.36*u);ctx.fillStyle=v.cor;ctx.fillRect(-.06*u,-.15*u,.12*u,.13*u);ctx.fillStyle=v.cor+"44";ctx.fillRect(-.055*u,-v.altura*u,.11*u,(v.altura-.28)*u);for(const p of v.particulas){ctx.fillStyle=v.luz;ctx.beginPath();ctx.arc(p.x*u,(p.y-p.z*.6)*u,Math.max(1,p.tam*u),0,Math.PI*2);ctx.fill();}ctx.restore();continue;}
      const v=poseItemWilddraw(i.tipo,tempo,i.id),x=i.x*u,y=i.y*u,r=v.raio*u,q=v.escala*u;
      ctx.save();ctx.translate(x,y);
      const halo=ctx.createRadialGradient(0,0,0,0,0,r);halo.addColorStop(0,v.halo+"77");halo.addColorStop(1,v.halo+"00");ctx.fillStyle=halo;ctx.fillRect(-r,-r,r*2,r*2);
      ctx.strokeStyle=v.halo+"99";ctx.lineWidth=Math.max(1,.025*u);ctx.beginPath();ctx.ellipse(0,0,r*.65,r*.48,0,0,Math.PI*2);ctx.stroke();
      ctx.save();ctx.translate(0,-v.altura*u*.72);ctx.scale(i.tipo==="moeda"?.42+.58*Math.abs(Math.cos(v.giro)):1,1);
      const g=ctx.createLinearGradient(-q,-q,q,q);g.addColorStop(0,v.luz);g.addColorStop(.43,v.cor);g.addColorStop(1,v.halo);ctx.fillStyle=g;ctx.strokeStyle=v.luz;ctx.beginPath();
      if(i.tipo==="moeda"){ctx.arc(0,0,q,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,0,q*.72,0,Math.PI*2);ctx.stroke();ctx.fillStyle=v.luz;ctx.fillRect(-q*.10,-q*.42,q*.20,q*.84);}
      else if(i.tipo==="diamante"){ctx.moveTo(0,-q*1.4);ctx.lineTo(q,0);ctx.lineTo(0,q*1.4);ctx.lineTo(-q,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-q,0);ctx.lineTo(q,0);ctx.moveTo(0,-q*1.4);ctx.lineTo(0,q*1.4);ctx.stroke();}
      else if(i.tipo==="coração"){ctx.moveTo(0,q);ctx.bezierCurveTo(-1.6*q,-q,-.75*q,-1.4*q,0,-.5*q);ctx.bezierCurveTo(.75*q,-1.4*q,1.6*q,-q,0,q);ctx.fill();ctx.stroke();}
      else{ctx.ellipse(0,q*.25,q*.78,q*.85,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillRect(-q*.25,-q,q*.5,q*.55);ctx.fillStyle="#bd9658";ctx.fillRect(-q*.32,-q*1.2,q*.64,q*.27);}
      ctx.restore();for(const k of v.particulas){ctx.globalAlpha=k.op;ctx.fillStyle=k.cor;ctx.beginPath();ctx.arc(k.x*u,(k.y-k.z*.5)*u,Math.max(1,k.tam*u),0,Math.PI*2);ctx.fill();}ctx.restore();
      if(i.colheita){const v=poseColheita(tempo,i.id);ctx.strokeStyle=CORES_COLHEITA.trigo;ctx.beginPath();ctx.arc(x,y,v.aro*u,0,Math.PI*2);ctx.stroke();for(const k of v.espigas)disco(i.x+Math.cos(k.a)*k.r,i.y+Math.sin(k.a)*k.r,k.tam,CORES_COLHEITA.trigo);}
    }
    const totalMeteoros=Math.max(vfx.meteor,correções.reduce((n,k)=>n+(tipoMeteoroWilddraw(k.visual,k.efeitoVisual)?1:0),0));
    const cargaLaminas=Math.max(vfx.lamina,correções.filter(f=>!!f.origemLamina).length);let impactosCriticos=0,impactosFlecha=0;
    let permanentesEfeitos2d=0;
    for(const f of correções){
      if(f.familiarPermanente){const e=poseEfeitoFamiliarPermanenteWilddraw(f.familiarPermanente,{x:f.deX??f.x,y:f.deY??f.y,z:.2},{x:f.x,y:f.y,z:.1},f.t,f.r);for(const v of e)pintarEfeitoFamiliarPermanente2dWilddraw(ctx,v,u);permanentesEfeitos2d+=e.length;continue;}
       if(f.impactoFlechaV1&&f.t<.28&&impactosFlecha<Math.max(2,vfx.criticos)){impactosFlecha++;ctx.save();ctx.lineCap="round";for(const g of faiscasFlechaWilddraw(f.impactoFlechaV1,f.t).slice(0,vfx.faiscas)){ctx.globalAlpha=g.op;ctx.strokeStyle=f.impactoFlechaV1.critico?"#fff0af":f.c;ctx.lineWidth=Math.max(1.2,g.tam*u*1.4);const x=f.x+g.x,y=f.y+g.y-g.z*.26;ctx.beginPath();ctx.moveTo((x-Math.cos(g.giro)*g.tam*2)*u,(y-Math.sin(g.giro)*g.tam*2)*u);ctx.lineTo(x*u,y*u);ctx.stroke();}ctx.restore();}
       if(f.impactoCritico&&impactosCriticos<vfx.criticos){const v=poseImpactoCriticoWilddraw(f.t,f.impactoCritico);if(v.vivo){impactosCriticos++;ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle="#ffc96a";ctx.lineWidth=Math.max(1,3*v.op);ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const g of v.faiscas.slice(0,vfx.faiscas))disco(f.x+g.x,f.y+g.y-g.z*.26,g.tam,"#fff0af");ctx.restore();}}
      if(armaFantasiaValida(f.golpeArma)&&f.deX!==undefined&&f.deY!==undefined){ctx.save();ctx.lineCap="round";for(const v of trilhasContatoArmaWilddraw(f.golpeArma,{x:f.deX,y:f.deY},f,f.t,f.danoContatoArma)){ctx.strokeStyle=v.cor;ctx.lineWidth=Math.max(.5,v.raio*u*2);ctx.beginPath();ctx.moveTo(v.de.x*u,(v.de.y-v.de.z*.28)*u);ctx.lineTo(v.ate.x*u,(v.ate.y-v.ate.z*.28)*u);ctx.stroke();}ctx.restore();}
      if(f.familiar){
        const v=poseDisparoFamiliarWilddraw(f.familiar.tipo,f.familiar.origem,f,f.t);
        if(v.vivo){ctx.save();for(const k of v.segmentos){ctx.globalAlpha=k.op;ctx.strokeStyle=k.cor;ctx.lineWidth=Math.max(1,.063*u*k.op);ctx.beginPath();ctx.moveTo(k.de.x*u,(k.de.y-k.de.z*.28)*u);ctx.lineTo(k.ate.x*u,(k.ate.y-k.ate.z*.28)*u);ctx.stroke();}
          ctx.globalAlpha=v.op;if(!v.impacto)disco(v.x,v.y-v.z*.28,v.raio,v.luz);else{ctx.strokeStyle=v.cor;ctx.beginPath();ctx.arc(f.x*u,f.y*u,f.r*u*(1.15-v.op*.48),0,Math.PI*2);ctx.stroke();}ctx.restore();}
        continue;
      }

      const tipo=tipoMeteoroWilddraw(f.visual,f.efeitoVisual);
      if(tipo){
        const v=poseMeteoroWilddraw(tipo,f.t,f.r,Math.round(f.x*1000+f.y*10187),totalMeteoros),p=v.perfil;
        ctx.save();ctx.lineCap="round";
        if(v.ancora>.01){ctx.globalAlpha=v.ancora;ctx.strokeStyle=p.impacto;ctx.lineWidth=Math.max(.8,.045*u);ctx.beginPath();ctx.arc(f.x*u,f.y*u,f.r*.26*u,0,Math.PI*2);ctx.stroke();}
        if(v.terra>.01){ctx.globalAlpha=.30*v.terra;disco(f.x,f.y,f.r*.42*v.terra,tipo==="polar"?"#8ed5eb":"#422c30");}
        for(const g of v.rastro){
          ctx.globalAlpha=.64*g.op;ctx.strokeStyle=p.trilha;ctx.lineWidth=Math.max(.7,g.raio*u*2);
          ctx.beginPath();ctx.moveTo((f.x+g.a.x)*u,(f.y+g.a.y-g.a.z*.72)*u);ctx.lineTo((f.x+g.b.x)*u,(f.y+g.b.y-g.b.z*.72)*u);ctx.stroke();
          if(g.op>.38){ctx.globalAlpha=g.op;ctx.strokeStyle=p.incandescente;ctx.lineWidth=Math.max(.6,g.raio*u*.58);ctx.stroke();}
        }
        for(const g of v.nucleos){
          ctx.globalAlpha=1;ctx.save();ctx.translate((f.x+g.x)*u,(f.y+g.y-g.z*.72)*u);ctx.rotate(g.giro);
          ctx.fillStyle=p.corpo;ctx.beginPath();for(let i=0;i<7;i++){const a=i*Math.PI*2/7,rr=g.tam*u*(i%2===0?1:.82);if(i)ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();
          ctx.strokeStyle=p.incandescente;ctx.lineWidth=Math.max(1,g.tam*u*.14);ctx.stroke();ctx.restore();
        }
        if(v.clarão>.025){ctx.globalAlpha=v.clarão;disco(f.x,f.y-.12,.45*v.clarão,p.incandescente);}
        for(const g of v.ondas){ctx.globalAlpha=.8*g.op;ctx.strokeStyle=p.impacto;ctx.lineWidth=Math.max(.8,.095*u*g.op);ctx.beginPath();ctx.arc((f.x+g.x)*u,(f.y+g.y)*u,g.r*u,0,Math.PI*2);ctx.stroke();}
        for(const g of v.estilhacos){ctx.globalAlpha=1;disco(f.x+g.x,f.y+g.y-g.z*.65,g.tam,g.fogo?p.incandescente:p.corpo);}
        for(const g of v.poeira){ctx.globalAlpha=.35*g.op;disco(f.x+g.x,f.y+g.y-g.z*.65,g.tam,p.poeira);}
        ctx.restore();continue;
      }
      const tipoLamina=tipoLaminaVooWilddraw(f.visual,f.efeitoVisual,f.laminaVisual);
      if(tipoLamina&&f.origemLamina){
        const v=poseLaminaVooWilddraw(tipoLamina,f.t,f.origemLamina,f.alvosLamina??[],f.r,f.laminaVisual,f.laminaCores,cargaLaminas);
        ctx.save();ctx.lineCap="round";
        if(v.invocacao>.015){ctx.globalAlpha=v.invocacao;ctx.strokeStyle=v.perfil.luz;ctx.lineWidth=Math.max(.8,.06*u);ctx.beginPath();ctx.arc(f.origemLamina.x*u,f.origemLamina.y*u,.46*u,0,Math.PI*2);ctx.stroke();}
        for(const k of v.laminas){
          for(const g of k.rastro){ctx.globalAlpha=.65*g.op;ctx.strokeStyle=k.fio;ctx.lineWidth=Math.max(.8,g.raio*u*1.4);ctx.beginPath();ctx.moveTo(g.a.x*u,(g.a.y-g.a.z*.45)*u);ctx.lineTo(g.b.x*u,(g.b.y-g.b.z*.45)*u);ctx.stroke();}
          ctx.globalAlpha=1;ctx.save();ctx.translate(k.x*u,(k.y-k.z*.45)*u);ctx.rotate(k.a);ctx.scale(k.tam*u,k.tam*u);
          ctx.fillStyle=k.aco;ctx.beginPath();ctx.moveTo(.43,0);ctx.lineTo(.19,-.072);ctx.lineTo(-.29,-.065);ctx.lineTo(-.29,.065);ctx.lineTo(.19,.072);ctx.closePath();ctx.fill();
          ctx.fillStyle=k.punho;if(k.forma!=="estilhaco"){ctx.fillRect(-.32,-.13,.07,.26);ctx.fillRect(-.48,-.037,.16,.074);}
          ctx.strokeStyle=k.fio;ctx.lineWidth=.027;ctx.beginPath();ctx.moveTo(-.26,0);ctx.lineTo(.35,0);ctx.stroke();ctx.restore();
        }
        for(const g of v.cortes){ctx.globalAlpha=.8;ctx.strokeStyle=g.cor;ctx.lineWidth=Math.max(.75,g.tam*u*.8);ctx.beginPath();ctx.moveTo((g.x-Math.cos(g.a)*g.tam)*u,(g.y-Math.sin(g.a)*g.tam-g.z*.45)*u);ctx.lineTo((g.x+Math.cos(g.a)*g.tam)*u,(g.y+Math.sin(g.a)*g.tam-g.z*.45)*u);ctx.stroke();}
        for(const g of v.centelhas)disco(g.x,g.y-g.z*.45,g.tam,g.cor);
        ctx.restore();continue;
      }
      const impacto=poseImpactoCombateWilddraw(f.t,f.r);
      if(impacto.op>.01){
        ctx.save();ctx.globalAlpha=.62*impacto.op;ctx.strokeStyle=f.c;ctx.lineWidth=Math.max(.75,.075*u*impacto.op);ctx.beginPath();ctx.arc(f.x*u,f.y*u,impacto.raio*u,0,Math.PI*2);ctx.stroke();
        if(f.t<.2){ctx.strokeStyle="#fff2d2";ctx.lineWidth=Math.max(.75,.035*u);ctx.beginPath();ctx.arc(f.x*u,f.y*u,impacto.raio2*u,0,Math.PI*2);ctx.stroke();}
        if(impacto.flash>.025){ctx.globalAlpha=impacto.flash;disco(f.x,f.y,.17*impacto.flash,f.c);}ctx.restore();
      }

      if(((f.visual??0)&PODER_PERFURANTE)!==0){const v=impactoPerfurante(f.t,f.r);ctx.strokeStyle=CORES_PERFURANTE.aro;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const g of v.lascas)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_PERFURANTE.corte);}
      if(((f.visual??0)&VISUAL_FIOS)!==0&&f.deX!==undefined&&f.deY!==undefined){const v=poseFios(f.deX,f.deY,f.x,f.y,f.t);ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_FIOS.fio;ctx.lineWidth=Math.max(1,.056*u);ctx.beginPath();ctx.moveTo(f.deX*u,f.deY*u);for(const g of v.segmentos)ctx.lineTo(g.x2*u,g.y2*u);ctx.stroke();for(const g of v.nos)disco(g.x,g.y,g.tam,CORES_FIOS.no);ctx.restore();continue;}
      if(((f.visual??0)&VISUAL_ANISTIA)!==0){const v=poseAnistia(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;for(const [r,cor] of [[v.raio,CORES_ANISTIA.ouro],[v.raio*.62,CORES_ANISTIA.selo]] as const){ctx.strokeStyle=cor;ctx.beginPath();ctx.arc(f.x*u,f.y*u,r*u,0,Math.PI*2);ctx.stroke();}for(const g of v.faixas){ctx.save();ctx.translate((f.x+Math.cos(g.a)*g.r)*u,(f.y+Math.sin(g.a)*g.r)*u);ctx.rotate(g.a+Math.PI/2);ctx.fillStyle=CORES_ANISTIA.linho;ctx.fillRect(-g.len*u*.5,-g.tam*u,g.len*u,g.tam*u*2);ctx.restore();}for(const g of v.selos)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_ANISTIA.ouro);ctx.restore();continue;}
      if(((f.visual??0)&VISUAL_VENDAVAL)!==0){const v=poseVendaval(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_VENDAVAL.vento;ctx.lineWidth=Math.max(1,.12*u);for(const g of v.arcos){ctx.beginPath();ctx.arc(f.x*u,f.y*u,g.raio*u,g.a,g.a+.85);ctx.stroke();}for(const g of v.folhas)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_VENDAVAL.folha);ctx.restore();continue;}

      if(((f.efeitoVisual??0)&EFEITO_MARIPOSA_POLAR)!==0){const v=impactoPolar(f.t,f.r);for(const g of v.cristais)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r-g.altura*.3,g.tam,CORES_POLAR.asa);}
      if(((f.efeitoVisual??0)&EFEITO_MARIPOSA_VIOLETA)!==0){const v=impactoVioleta(f.t,f.r);ctx.save();ctx.globalAlpha=.6*v.op;for(const g of v.nuvens)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r-g.z*.3,g.tam,CORES_VIOLETA.mancha);ctx.restore();}
      if(((f.efeitoVisual??0)&EFEITO_MARIPOSA_DOURADA)!==0){const v=impactoDourada(f.t,f.r);for(const g of v.raios)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_DOURADA.nervo);}
      if(((f.efeitoVisual??0)&EFEITO_MARIPOSA_RUBRA)!==0){const v=impactoRubra(f.t,f.r);for(const g of v.chamas)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r-g.z*.3,g.tam,CORES_RUBRA.faísca);}
      if(((f.efeitoVisual??0)&EFEITO_PASSOS_BRASA)!==0){const v=posePassosBrasa(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;disco(f.x,f.y,v.base,CORES_PASSOS.carvão);for(const g of v.chamas)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r-g.z*.3,g.tam,CORES_PASSOS.brasa);ctx.restore();continue;}
      if(((f.efeitoVisual??0)&EFEITO_PAREDES_VIVAS)!==0){const v=poseParedes(f.t,f.r);ctx.strokeStyle=CORES_PAREDES.luz;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const g of v.lascas)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_PAREDES.pedra);continue;}
      if(((f.efeitoVisual??0)&EFEITO_PONTE_LAMINAS)!==0){const v=posePonte(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;for(const g of v.laminas){ctx.save();ctx.translate((f.x+Math.cos(g.a)*g.d)*u,(f.y+Math.sin(g.a)*g.d)*u);ctx.rotate(g.a);ctx.fillStyle=CORES_PONTE.aço;ctx.beginPath();ctx.moveTo(g.tam*u,0);ctx.lineTo(-g.tam*u,.075*u);ctx.lineTo(-g.tam*u,-.075*u);ctx.closePath();ctx.fill();ctx.restore();}for(const g of v.rastros)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_PONTE.fio);ctx.restore();}
      if(((f.efeitoVisual??0)&EFEITO_GUARDA_ENTRADA)!==0){const v=poseGuardaEntrada(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_GUARDA_ENTRADA.luz;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const g of v.espadas){ctx.save();ctx.translate((f.x+Math.cos(g.a)*g.r)*u,(f.y+Math.sin(g.a)*g.r)*u);ctx.rotate(g.a);ctx.fillStyle=CORES_GUARDA_ENTRADA.aço;ctx.beginPath();ctx.moveTo(g.tam*u,0);ctx.lineTo(-g.tam*u,.075*u);ctx.lineTo(-g.tam*u,-.075*u);ctx.closePath();ctx.fill();ctx.fillStyle=CORES_GUARDA_ENTRADA.bronze;ctx.fillRect(-g.tam*u,-.15*u,.05*u,.3*u);ctx.restore();}ctx.restore();continue;}
      if(((f.efeitoVisual??0)&EFEITO_LUA_VERAO)!==0){const v=impactoLuaVerao(f.t,f.r);for(const g of v.raios)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_LUA_VERAO.luz);}
      if(((f.efeitoVisual??0)&EFEITO_ORDEM_GUARDIAO)!==0){const v=poseOrdem(f.t,f.r);ctx.strokeStyle=CORES_ORDEM.ouro;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();disco(f.x,f.y-v.z*.3,v.medalha,CORES_ORDEM.latão);for(const g of v.marcas)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_ORDEM.selo);}
      if(((f.efeitoVisual??0)&EFEITO_CORUJA)!==0){const v=impactoCoruja(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_CORUJA.olho;for(const k of v.aros){ctx.beginPath();ctx.arc(f.x*u,f.y*u,k.r*u,0,Math.PI*2);ctx.stroke();}ctx.restore();}
      if(((f.efeitoVisual??0)&EFEITO_SELO_FAISCA)!==0&&f.deX!==undefined&&f.deY!==undefined){const v=poseSeloFaisca(f.deX,f.deY,f.x,f.y,f.t);ctx.save();ctx.globalAlpha=v.op;for(const [larg,cor] of [[.068,CORES_SELO_FAISCA.arco],[.026,CORES_SELO_FAISCA.centro]] as const){ctx.lineWidth=Math.max(1,larg*u);ctx.strokeStyle=cor;ctx.beginPath();ctx.moveTo(f.deX*u,f.deY*u);for(const g of v.segmentos)ctx.lineTo(g.x2*u,g.y2*u);ctx.stroke();}ctx.restore();continue;}
      if(f.criticoVisual)for(const g of poseVooSal(f.t,Math.max(.65,f.r)).penas)disco(f.x+g.x,f.y+g.y-g.z*.4,g.tam,CORES_VOO_SAL.sal);
      if(((f.efeitoVisual??0)&EFEITO_ELIXIR_ESTILHACOS)!==0){for(const g of poseElixirEstilhacos(f.t,f.r)){ctx.save();ctx.translate((f.x+g.x)*u,(f.y+g.y-g.z*.3)*u);ctx.rotate(-g.giro);ctx.fillStyle=g.cor;ctx.beginPath();if(g.forma==="aro"){ctx.strokeStyle=g.cor;ctx.arc(0,0,g.sx*u,0,Math.PI*2);ctx.stroke();}else{ctx.moveTo(g.sx*u,0);ctx.lineTo(0,g.sy*u);ctx.lineTo(-g.sx*u,0);ctx.lineTo(0,-g.sy*u);ctx.closePath();ctx.fill();}ctx.restore();}}if(((f.efeitoVisual??0)&EFEITO_LAMINA_COLHEITA)!==0){for(const g of poseLaminaColheita(f.t,f.r)){ctx.save();ctx.translate((f.x+g.x)*u,(f.y+g.y-g.z*.3)*u);ctx.rotate(-g.giro);ctx.fillStyle=g.cor;ctx.beginPath();ctx.moveTo(g.sx*u,0);ctx.lineTo(0,g.sy*u);ctx.lineTo(-g.sx*u,0);ctx.lineTo(0,-g.sy*u);ctx.closePath();ctx.fill();ctx.restore();}}if(((f.efeitoVisual??0)&EFEITO_LAMINA_RESPOSTA)!==0){for(const g of poseLaminaResposta(f.t,f.r)){ctx.save();ctx.translate((f.x+g.x)*u,(f.y+g.y-g.z*.3)*u);ctx.rotate(-g.giro);ctx.fillStyle=g.cor;ctx.beginPath();ctx.moveTo(g.sx*u,0);ctx.lineTo(0,g.sy*u);ctx.lineTo(-g.sx*u,0);ctx.lineTo(0,-g.sy*u);ctx.closePath();ctx.fill();ctx.restore();}}if(((f.efeitoVisual??0)&EFEITO_LAMINA_FENDA)!==0){for(const g of poseLaminaFenda(f.t,f.r)){ctx.save();ctx.translate((f.x+g.x)*u,(f.y+g.y-g.z*.3)*u);ctx.rotate(-g.giro);ctx.fillStyle=g.cor;ctx.beginPath();ctx.moveTo(g.sx*u,0);ctx.lineTo(0,g.sy*u);ctx.lineTo(-g.sx*u,0);ctx.lineTo(0,-g.sy*u);ctx.closePath();ctx.fill();ctx.restore();}}if(((f.laminaVisual??0)&LAMINA_IRMA)!==0){const v=poseIrma(f.t,f.r),x=f.x+Math.cos(v.a)*v.dist,y=f.y+Math.sin(v.a)*v.dist;ctx.save();ctx.globalAlpha=v.op;ctx.translate(x*u,y*u);ctx.rotate(v.a);ctx.fillStyle=CORES_IRMA.aco;ctx.beginPath();ctx.moveTo(.62*u,0);ctx.lineTo(0,.09*u);ctx.lineTo(-.16*u,0);ctx.lineTo(0,-.09*u);ctx.closePath();ctx.fill();ctx.fillStyle=CORES_IRMA.punho;ctx.fillRect(-.24*u,-.13*u,.08*u,.26*u);ctx.fillRect(-.42*u,-.035*u,.2*u,.07*u);ctx.restore();for(const g of v.arcos)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_IRMA.rastro);}
      if(((f.laminaVisual??0)&LAMINA_TEMPERA)!==0){const v=poseTempera(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_TEMPERA.fio;ctx.lineWidth=.08*u;ctx.beginPath();ctx.moveTo((f.x+Math.cos(v.a)*v.dist)*u,(f.y+Math.sin(v.a)*v.dist)*u);ctx.lineTo((f.x+Math.cos(v.a)*(v.dist+.72))*u,(f.y+Math.sin(v.a)*(v.dist+.72))*u);ctx.stroke();for(const k of v.estrelas)disco(f.x+Math.cos(k.a)*k.r,f.y+Math.sin(k.a)*k.r,k.tam,CORES_TEMPERA.estrela);ctx.restore();}
      if(((f.laminaVisual??0)&LAMINA_ESCRITA)!==0){const cs=f.laminaCores??[f.c],v=poseEscrita(f.t,f.r,cs.length);for(const k of v.runas)disco(f.x+Math.cos(v.a)*(v.dist+k.d),f.y+Math.sin(v.a)*(v.dist+k.d),k.tam,cs[k.cor]??f.c);}
      if(f.orbitaVisual===ESTILO_AMBAR){for(const g of impactoLuaAmbar(f.t,f.r))disco(f.x+g.x,f.y+g.y,g.sx,g.cor);}if(f.orbitaVisual===ESTILO_JACARANDA){for(const g of impactoLuaJacaranda(f.t,f.r))disco(f.x+g.x,f.y+g.y,g.sx,g.cor);}if(f.orbitaVisual===ESTILO_GEADA){for(const g of impactoLuaGeada(f.t,f.r))disco(f.x+g.x,f.y+g.y,g.sx,g.cor);}if(f.orbitaVisual===ESTILO_SALVIA){for(const g of impactoLuaSalvia(f.t,f.r))disco(f.x+g.x,f.y+g.y,g.sx,g.cor);}if(f.orbitaVisual===ESTILO_FERRUGEM){for(const g of impactoFerrugem(f.t,f.r))disco(f.x+g.x,f.y+g.y,g.sx,g.cor);}if(f.orbitaVisual===ESTILO_QUATRO_LUAS){const v=impactoQuatroLuas(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;for(const k of v.estrelinhas)disco(f.x+Math.cos(k.a)*k.r,f.y+Math.sin(k.a)*k.r,k.tam,CORES_QUATRO_LUAS.estrela);ctx.restore();}
      if(f.orbitaVisual===ESTILO_ORBITA_PRISMA){const v=impactoOrbPrisma(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_ORBPRISMA.luz;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const k of v.partes)disco(f.x+Math.cos(k.a)*k.r,f.y+Math.sin(k.a)*k.r,k.tam,CORES_ORBPRISMA.luz);ctx.restore();}

      if(((f.visual??0)&VISUAL_CORO)!==0){const v=impactoCoro(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;for(const r of v.raios){ctx.strokeStyle=CORES_CORO.onda;ctx.beginPath();ctx.arc(f.x*u,f.y*u,r*u,0,Math.PI*2);ctx.stroke();}ctx.restore();}
      if(((f.visual??0)&VISUAL_FAROLEIRO)!==0){const v=impactoFaroleiro(f.t,f.r);ctx.save();ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_FAROLEIRO.vidro;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.r*u,0,Math.PI*2);ctx.stroke();for(const k of v.raios)disco(f.x+Math.cos(k.a)*k.r,f.y+Math.sin(k.a)*k.r,k.tam,CORES_FAROLEIRO.luz);ctx.restore();continue;}
      if(((f.visual??0)&VISUAL_TORMENTA)!==0&&f.deX!==undefined&&f.deY!==undefined){const v=poseTormenta(f.deX,f.deY,f.x,f.y,f.t);ctx.save();ctx.globalAlpha=v.op;for(const [larg,cor] of [[.09,CORES_TORMENTA.raio],[.035,CORES_TORMENTA.nucleo]] as const){ctx.lineWidth=Math.max(1,larg*u);ctx.strokeStyle=cor;ctx.beginPath();ctx.moveTo(f.deX*u,f.deY*u);for(const k of v.segmentos)ctx.lineTo(k.x2*u,k.y2*u);ctx.stroke();}ctx.restore();continue;}
      if(((f.visual??0)&VISUAL_FENDA_PEDRA)!==0){for(const g of impactoFenda(f.t,f.r)){ctx.strokeStyle=CORES_FENDA.rachadura;ctx.lineWidth=Math.max(1,g.tam*u);ctx.beginPath();ctx.moveTo((f.x+Math.cos(g.a)*g.dist)*u,(f.y+Math.sin(g.a)*g.dist)*u);ctx.lineTo((f.x+Math.cos(g.a)*(g.dist+g.tam*3))*u,(f.y+Math.sin(g.a)*(g.dist+g.tam*3))*u);ctx.stroke();}continue;}
      if(((f.visual??0)&VISUAL_HALO)!==0){const v=poseHalo(f.t,f.r);ctx.globalAlpha=v.op;for(const [r,c] of [[v.raio,CORES_HALO.anel],[v.segundo,CORES_HALO.sombra]] as const){ctx.strokeStyle=c;ctx.beginPath();ctx.arc(f.x*u,f.y*u,r*u,0,Math.PI*2);ctx.stroke();}for(const k of v.raios)disco(f.x+Math.cos(k.a)*k.r,f.y+Math.sin(k.a)*k.r,k.tam,CORES_HALO.raio);continue;}
      if(((f.visual??0)&PODER_BIGORNA)!==0){for(const k of impactoBigorna(f.t,f.r))disco(f.x+Math.cos(k.a)*k.dist,f.y+Math.sin(k.a)*k.dist,k.tam,CORES_BIGORNA.centelha);}
      if(((f.visual??0)&VISUAL_TRAMA)!==0){ctx.strokeStyle=CORES_TRAMA.pulso;ctx.globalAlpha=Math.max(0,1-f.t/.34);ctx.beginPath();ctx.arc(f.x*u,f.y*u,f.r*(.3+.7*Math.min(1,f.t/.34))*u,0,Math.PI*2);ctx.stroke();continue;}
      if(((f.visual??0)&VISUAL_LANTERNA)!==0){const v=poseLanterna(f.t,f.r),x=f.x+Math.cos(v.a)*v.dist,y=f.y+Math.sin(v.a)*v.dist;ctx.save();ctx.translate(x*u,y*u);ctx.rotate(v.a);ctx.globalAlpha=v.op;ctx.fillStyle=CORES_LANTERNA.aco;ctx.beginPath();ctx.moveTo(.62*u,0);ctx.lineTo(0,.095*u);ctx.lineTo(-.16*u,0);ctx.lineTo(0,-.095*u);ctx.closePath();ctx.fill();ctx.fillStyle=CORES_LANTERNA.punho;ctx.fillRect(-.24*u,-.13*u,.08*u,.26*u);ctx.fillRect(-.42*u,-.035*u,.20*u,.07*u);ctx.restore();for(const g of v.arcos)disco(f.x+Math.cos(g.a)*g.r,f.y+Math.sin(g.a)*g.r,g.tam,CORES_LANTERNA.luz);continue;}

      if(((f.visual??0)&VISUAL_REGENTE)!==0){const v=impactoRegente(f.t,f.r);ctx.strokeStyle=CORES_REGENTE.prisma;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.raio*u,0,Math.PI*2);ctx.stroke();for(const k of v.fragmentos)disco(f.x+Math.cos(k.a)*k.r,f.y+Math.sin(k.a)*k.r,k.tam,CORES_REGENTE.pulso);continue;}
      if(((f.visual??0)&PODER_ECO)!==0){ctx.strokeStyle=COR_ECO;ctx.globalAlpha=Math.max(0,1-f.t*2.9);ctx.beginPath();ctx.arc(f.x*u,f.y*u,f.r*u*(.35+f.t*2),0,Math.PI*2);ctx.stroke();}if(((f.visual??0)&PODER_QUARTZO)!==0){const v=impactoQuartzo(f.t,f.r);ctx.globalAlpha=v.op;ctx.strokeStyle=CORES_QUARTZO.sombra;ctx.beginPath();ctx.arc(f.x*u,f.y*u,v.r*u,0,Math.PI*2);ctx.stroke();for(const k of v.fragmentos)disco(f.x+Math.cos(k.a)*k.dist,f.y+Math.sin(k.a)*k.dist,k.tam,CORES_QUARTZO.luz);continue;}
      if((f.orbitaVisual??0)>=3||((f.efeitoVisual??0)&(EFEITO_LAMINA_FENDA|EFEITO_ELIXIR_ESTILHACOS|EFEITO_LAMINA_COLHEITA|EFEITO_LAMINA_RESPOSTA))!==0)continue;ctx.strokeStyle=f.c;ctx.globalAlpha=Math.max(0,1-f.t*2.4);ctx.beginPath();ctx.arc(f.x*u,f.y*u,Math.max(1,f.r*u*(.3+f.t*2.8)),0,Math.PI*2);ctx.stroke();
    }
    ctx.globalAlpha=1;
    const visiveis=destaquesVisiveisWilddraw(destaques.ativos,vfx.nivel);
    for(const d of visiveis){const pose=poseDestaqueVfxWilddraw(d,vfx.nivel);ctx.save();ctx.globalAlpha=pose.op;ctx.strokeStyle=pose.cor;ctx.lineWidth=Math.max(1,u*.025);ctx.beginPath();ctx.arc(d.x*u,d.y*u,pose.raio*u,0,2*Math.PI);ctx.stroke();
      if(pose.anelSecundario){ctx.strokeStyle=d.guardiao?"#f7e2a5":pose.cor;ctx.beginPath();ctx.arc(d.x*u,d.y*u,pose.anelSecundario*u,0,2*Math.PI);ctx.stroke();}
      for(const p of pose.pecas){ctx.save();ctx.translate((d.x+p.x)*u,(d.y+p.y-p.z*.26)*u);ctx.rotate(p.ang);ctx.fillStyle=pose.cor;ctx.beginPath();ctx.moveTo(0,-p.tam*p.altura*u);ctx.lineTo(p.tam*u,0);ctx.lineTo(0,p.tam*p.altura*u);ctx.lineTo(-p.tam*u,0);ctx.closePath();ctx.fill();ctx.restore();}
      ctx.restore();}
    cv.dataset.destaquesVfx=String(visiveis.length);cv.dataset.destaquesGuardiao=String(visiveis.filter(d=>d.guardiao).length);cv.dataset.nivelVfx=String(vfx.nivel);
    cv.dataset.impactosFlecha=String(impactosFlecha);cv.dataset.impactosCriticos=String(impactosCriticos);cv.dataset.familiaresPermanentes=String(permanentes2d);cv.dataset.familiaresPermanentesEfeitos=String(permanentesEfeitos2d);cv.dataset.cosmeticosCristalinos=String(s.jogadores.filter(j=>j.hp>0&&visualCristaisVagas[j.id]?.cosmetico).length);cv.dataset.joiasCristalinas=String(s.jogadores.filter(j=>j.hp>0).reduce((n,j)=>n+Object.values(visualCristaisVagas[j.id]?.eq??{}).filter(id=>id==="amuleto-orvalho-cristalino"||id==="anel-estrela-cinzenta").length,0));
  }
  function ponto(x:number,y:number,z:number){return visual&&cena?cena.ponto(x,y,z,w,h):{x:x*u+dx,y:(y-z*.78)*u+dy};}function pontoJogador(x:number,y:number,z:number){return visual&&cena?cena.pontoJogador(x,y,z,w,h):ponto(x,y,z+(e?.sentinela?elevacaoSentinelaWilddraw()*fracaoTorreVisualWilddraw(e.defesaSentinela,e.passo):0));}
  /** Santuário central: selo no chão, proteção visível e indicador de integridade em tempo real. */
  function desenharSaqueEquipamento(s:EstadoLimiar){
    const raridades={comum:"Comum",incomum:"Incomum",rara:"Raro",epica:"Épico"} as const;
    const eu=s.jogadores[próprio],itens=s.itens.filter(i=>i.tipo==="equipamento"&&i.fichaLoot&&i.donoSaque===próprio);
    cv.dataset.equipamentosChao=String(itens.length);
    // Identifica explicitamente o equipamento, sem confundir com moedas e números de dano.
    for(const i of itens.sort((a,b)=>eu?Math.hypot(a.x-eu.x,a.y-eu.y)-Math.hypot(b.x-eu.x,b.y-eu.y):a.id-b.id).slice(0,4)){
      const p=ponto(i.x,i.y,1.50),v=poseDropEquipamentoWilddraw(i.fichaLoot,tempo,i.id);
      if(p.x<20||p.x>w-20||p.y<42||p.y>h-12)continue;
      ctx.save();ctx.font="700 "+Math.max(10,Math.min(13,u*.46))+"px Alegreya Wilddraw, Georgia, serif";
      const titulo="Saque • "+raridades[v.raridade],larg=Math.min(132,Math.max(78,ctx.measureText(titulo).width+16)),x=Math.max(larg/2+4,Math.min(w-larg/2-4,p.x)),y=p.y-12;
      ctx.fillStyle="#13211eea";ctx.strokeStyle=v.cor;ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(x-larg/2,y-15,larg,20,5);ctx.fill();ctx.stroke();
      ctx.fillStyle=v.luz;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(titulo,x,y-5,larg-8);
      ctx.fillStyle=v.luz;ctx.beginPath();ctx.moveTo(x-4,y+5);ctx.lineTo(x+4,y+5);ctx.lineTo(x,y+10);ctx.closePath();ctx.fill();ctx.restore();
    }
  }
  function desenharDefesaSentinela(s:EstadoLimiar){
    const d=s.defesaSentinela;if(!d)return;
    const atingido=s.passo-d.sinalDano<18,cor=d.integridade<=0?"#7d7771":atingido?"#ff9b8b":d.escudo?"#9edcff":"#e9ca81";
    ctx.save();ctx.strokeStyle=cor;ctx.lineWidth=2;const p=d.integridade>0?pontoJogador(d.x,d.y,1.72):ponto(d.x,d.y,.32);
    ctx.translate(p.x,p.y);ctx.fillStyle="#15231de9";ctx.strokeStyle=cor;ctx.lineJoin="round";
    ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(12,-10);ctx.lineTo(10,2);ctx.quadraticCurveTo(7,10,0,14);ctx.quadraticCurveTo(-7,10,-10,2);ctx.lineTo(-12,-10);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-1,4);ctx.lineTo(6,-5);ctx.stroke();
    ctx.fillStyle="#17241ee6";ctx.fillRect(-28,18,56,6);ctx.fillStyle=cor;ctx.fillRect(-28,18,56*Math.max(0,d.integridade/d.max),6);
    ctx.restore();
  }
  /** Perigos projetados no chão real, antecipação visual e alavanca acessível fora da área de dano. */
  function desenharPerigos(s:EstadoLimiar){
    if(!s.perigosCapitulo?.length||s.fase!=="batalha")return;
    ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
    for(const p of s.perigosCapitulo){
      if(p.desarmado)continue;
      const c=PERFIL_PERIGO_WILDDRAW[p.tipo],perfil=perfilPerigoVisualWilddraw(s.bioma),f=fasePerigoWilddraw(p,s.tempoCapitulo??0),at=f.fase==="ativo",av=f.fase==="aviso";
      const centro=ponto(p.x,p.y,.08);
      if(centro.x>=-120&&centro.x<=w+120&&centro.y>=-120&&centro.y<=h+120){
        ctx.strokeStyle=av?"#ffdf8a":at?c.cor:c.cor+"89";
        ctx.fillStyle=at?c.cor+(visual?"25":"58"):av?"#ffd87838":c.cor+"12";ctx.lineWidth=av||at?2.6:1.3;
        ctx.setLineDash(av?[6,4]:[]);
        ctx.beginPath();
        for(let i=0;i<=32;i++){const ag=i*Math.PI/16,q=ponto(p.x+Math.cos(ag)*p.raio,p.y+Math.sin(ag)*p.raio,.07);if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);}
        ctx.closePath();ctx.fill();ctx.stroke();ctx.setLineDash([]);
        if(!visual)for(let i=0;i<8;i++){
          const ag=i*Math.PI/4+tempo*.34,q=ponto(p.x+Math.cos(ag)*p.raio*.62,p.y+Math.sin(ag)*p.raio*.62,.10),r=at?5+Math.sin(tempo*8+i)*1.4:3;
          ctx.save();ctx.translate(q.x,q.y);ctx.strokeStyle=c.cor;ctx.fillStyle=c.cor;ctx.globalAlpha=at?.94:av?.72:.34;
          if(p.tipo==="espinhos"){ctx.beginPath();ctx.moveTo(-r,3);ctx.lineTo(0,-r*1.7);ctx.lineTo(r,3);ctx.closePath();if(at)ctx.fill();else ctx.stroke();}
          else if(p.tipo==="gelo"){for(let k=0;k<3;k++){const a=k*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(-Math.cos(a)*r,-Math.sin(a)*r);ctx.stroke();}}
          else if(p.tipo==="brasas"){ctx.beginPath();ctx.moveTo(-r,3);ctx.quadraticCurveTo(-r*1.2,-r/2,0,-r*1.8);ctx.quadraticCurveTo(r*1.2,-r/2,r,3);ctx.closePath();if(at)ctx.fill();else ctx.stroke();}
          else {ctx.rotate(Math.PI/4+ag);ctx.strokeRect(-r*.65,-r*.65,r*1.3,r*1.3);}
          ctx.restore();
        }
        if(av||at){const q=ponto(p.x,p.y,.55);ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.strokeStyle="#101a15";ctx.lineWidth=4;ctx.strokeText(av?"CUIDADO":perfil.nome,q.x,q.y-18);ctx.fillStyle=av?"#ffdf8a":c.cor;ctx.fillText(av?"CUIDADO":perfil.nome,q.x,q.y-18);}
      }
      const q=ponto(p.controle.x,p.controle.y,.35);
      if(q.x>=-14&&q.x<=w+14&&q.y>=-18&&q.y<=h+18){
        ctx.save();ctx.translate(q.x,q.y);ctx.fillStyle="#213129e8";ctx.strokeStyle="#b9f4db";ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(0,-8,12,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.moveTo(-6,-3);ctx.lineTo(6,-3);ctx.moveTo(-2,-3);ctx.lineTo(3,-14);ctx.stroke();ctx.beginPath();ctx.arc(3,-14,2.6,0,Math.PI*2);ctx.fillStyle="#b9f4db";ctx.fill();
        if(p.desarme){ctx.fillStyle="#17231c";ctx.fillRect(-15,7,30,4);ctx.fillStyle="#b9f4db";ctx.fillRect(-15,7,30*p.desarme/TICKS_DESARME_WILDDRAW,4);}
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function desenharAcontecimento(s:EstadoLimiar){
    const a=s.acontecimentoV1,j=s.jogadores[próprio],info=textoAcontecimentoWilddraw(s,j);if(!a||!info||!j||s.fase!=="batalha")return;
    const alvo=a.tipo==="cacada"&&a.fase==="ativo"?s.monstros.find(m=>m.id===a.alvo&&m.vida>0):undefined,centro=alvo??a,q=ponto(centro.x,centro.y,.10),raio=alvo?(alvo.tipo==="vigia"?.74:.68):RAIO_ACONTECIMENTO_WILDDRAW;
    ctx.save();ctx.lineWidth=2;ctx.strokeStyle=info.cor;ctx.fillStyle=info.cor+"28";ctx.setLineDash([5,5]);ctx.beginPath();for(let i=0;i<=40;i++){const t=i*Math.PI/20,g=ponto(centro.x+Math.cos(t)*raio,centro.y+Math.sin(t)*raio,.045);if(!i)ctx.moveTo(g.x,g.y);else ctx.lineTo(g.x,g.y);}ctx.closePath();ctx.fill();ctx.stroke();ctx.setLineDash([]);
    if(q.x>=12&&q.x<=w-12&&q.y>=12&&q.y<=h-12){
      const h0=alvo?1.2:a.tipo==="mercador"?.84:.65,rot=ponto(centro.x,centro.y,h0);ctx.translate(rot.x,rot.y);ctx.fillStyle="#17261fef";ctx.beginPath();ctx.arc(0,-10,12,0,Math.PI*2);ctx.fill();ctx.strokeStyle=info.cor;ctx.stroke();ctx.fillStyle=info.cor;ctx.font="bold 14px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(a.tipo==="cacada"?"◆":a.tipo==="mercador"?"✦":"✧",0,-10);
      if(!visual&&!alvo){ctx.fillStyle=info.cor+"88";ctx.beginPath();ctx.ellipse(0,12,10,6,0,0,Math.PI*2);ctx.fill();}
      ctx.font="bold 10px system-ui";ctx.strokeStyle="#101a15";ctx.lineWidth=4;const txt=a.fase==="oferta"?(a.aceite?"ACEITAR "+Math.floor(a.aceite/45*100)+"%":"OPCIONAL"):a.tipo==="cacada"?"ALVO ESPECIAL":Math.floor(a.progresso/180*100)+"%";
      ctx.strokeText(txt,0,-27);ctx.fillStyle=info.cor;ctx.fillText(txt,0,-27);
    }else{
      const x=Math.max(22,Math.min(w-22,q.x)),y=Math.max(124,Math.min(h-85,q.y)),ang=Math.atan2(q.y-h*.5,q.x-w*.5);
      ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle="#15251eea";ctx.strokeStyle=info.cor;ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-7,-8);ctx.lineTo(-3,0);ctx.lineTo(-7,8);ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }
  /** Círculos no solo e guia de direção, projetados pelo mesmo espaço da arena 3D/2D. */
  function desenharConsequenciaArco(s:EstadoLimiar){
    const m=s.consequenciaArcoV1;if(!m||m.concluida||s.fase!=="batalha")return;
    const a=m.alvos.find(a=>a.progresso<a.meta);if(!a)return;
    const p=resumoConsequenciaArcoWilddraw(m),q=ponto(a.x,a.y,.08);
    ctx.save();ctx.lineWidth=2;ctx.strokeStyle=p.cor;ctx.fillStyle=p.cor+"25";
    if(q.x<20||q.x>w-20||q.y<80||q.y>h-60){const x=Math.max(28,Math.min(w-28,q.x)),y=Math.max(135,Math.min(h-95,q.y));ctx.translate(x,y);ctx.rotate(Math.atan2(q.y-h/2,q.x-w/2));ctx.fillStyle="#1b2b24ed";ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-7,-8);ctx.lineTo(-3,0);ctx.lineTo(-7,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();return;}
    ctx.beginPath();for(let i=0;i<=32;i++){const t=i*Math.PI/16,g=ponto(a.x+Math.cos(t)*p.raio,a.y+Math.sin(t)*p.raio,.055);if(!i)ctx.moveTo(g.x,g.y);else ctx.lineTo(g.x,g.y);}ctx.closePath();ctx.fill();ctx.stroke();
    const h0=ponto(a.x,a.y,.72);ctx.translate(h0.x,h0.y-12);ctx.fillStyle="#1c302aee";ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();if(m.rota==="investigar"){ctx.moveTo(-7,-3);ctx.lineTo(0,-7);ctx.lineTo(7,-3);ctx.lineTo(0,7);ctx.closePath();ctx.moveTo(-3,-1);ctx.lineTo(3,-1);}else{ctx.moveTo(0,-8);ctx.lineTo(7,-5);ctx.lineTo(6,2);ctx.quadraticCurveTo(3,6,0,8);ctx.quadraticCurveTo(-3,6,-6,2);ctx.lineTo(-7,-5);ctx.closePath();}ctx.stroke();
    ctx.fillStyle="#14221adb";ctx.fillRect(-17,19,34,4);ctx.fillStyle=p.cor;ctx.fillRect(-17,19,34*a.progresso/a.meta,4);ctx.restore();
  }
  function desenharEmboscada(s:EstadoLimiar){
    const a=s.emboscadaV1;if(!a||s.fase!=="batalha")return;
    const progresso=Math.max(0,Math.min(1,((s.tempoCapitulo??0)-a.inicio)/(a.chega-a.inicio)));
    ctx.save();ctx.lineJoin="round";ctx.lineWidth=2.5;ctx.strokeStyle="#ffb86a";ctx.fillStyle="#ff7b492b";
    for(const p of a.pontos){
      const q=ponto(p.x,p.y,.08),visivel=q.x>=24&&q.x<=w-24&&q.y>=76&&q.y<=h-45;
      if(!visivel){const x=Math.max(24,Math.min(w-24,q.x)),y=Math.max(100,Math.min(h-75,q.y));ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(q.y-h/2,q.x-w/2));ctx.fillStyle="#351e18ee";ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-8,-9);ctx.lineTo(-5,0);ctx.lineTo(-8,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();continue;}
      ctx.beginPath();for(let i=0;i<=28;i++){const t=i*Math.PI/14,g=ponto(p.x+Math.cos(t)*.85,p.y+Math.sin(t)*.85,.06);if(!i)ctx.moveTo(g.x,g.y);else ctx.lineTo(g.x,g.y);}ctx.closePath();ctx.fill();ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([]);
      const h0=ponto(p.x,p.y,.75);ctx.save();ctx.translate(h0.x,h0.y);ctx.fillStyle="#331b16f2";ctx.beginPath();ctx.arc(0,-12,15,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.arc(0,-12,11,-Math.PI/2,-Math.PI/2+Math.PI*2*progresso);ctx.stroke();
      ctx.fillStyle="#ffe1a6";ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("!",0,-12);ctx.restore();
    }ctx.restore();
  }
  function desenharObjetivo(s:EstadoLimiar){
    const obj=s.objetivoCapitulo,j=s.jogadores[próprio];
    if(!obj||obj.concluido||s.fase!=="batalha"||!j)return;
    const alvo=alvoPendenteObjetivoWilddraw(obj,j);
    const cor=obj.tipo==="resgate"?"#ffe4a6":obj.tipo==="defesa"?"#92e9d9":"#c1befc";
    ctx.save();ctx.lineWidth=2;ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 12px system-ui";
    for(const [i,a] of obj.alvos.entries()){
      if(a.progresso>=a.meta)continue;
      const p=ponto(a.x,a.y,.7);
      if(p.x<12||p.x>w-12||p.y<12||p.y>h-12){
        if(a!==alvo)continue;
        const cx=w/2,cy=h/2,dx=p.x-cx,dy=p.y-cy,k=Math.min((cx-30)/Math.max(1,Math.abs(dx)),(cy-70)/Math.max(1,Math.abs(dy)));
        const x=cx+dx*Math.max(0,k),y=cy+dy*Math.max(0,k),ag=Math.atan2(dy,dx);
        ctx.save();ctx.translate(x,y);ctx.rotate(ag);ctx.fillStyle="#171d18ee";ctx.strokeStyle=cor;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-7,-10);ctx.lineTo(-4,0);ctx.lineTo(-7,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();continue;
      }
      ctx.strokeStyle=cor;ctx.fillStyle="#26363032";ctx.beginPath();
      for(let n=0;n<=24;n++){const ang=n*Math.PI*2/24,q=ponto(a.x+Math.cos(ang)*a.raio,a.y+Math.sin(ang)*a.raio,.05);if(n===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);}
      ctx.closePath();ctx.fill();ctx.stroke();
      const oscilacao=Math.sin(tempo*3+i)*3,py=p.y-14+oscilacao;
      ctx.fillStyle="#18231bea";ctx.beginPath();ctx.arc(p.x,py,14,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.save();ctx.translate(p.x,py);ctx.strokeStyle=cor;ctx.fillStyle=cor;ctx.lineWidth=1.5;ctx.lineJoin="round";ctx.lineCap="round";
      if(obj.tipo==="resgate"){
        ctx.beginPath();ctx.arc(0,-5,3,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.moveTo(-6,3);ctx.lineTo(-6,0);ctx.quadraticCurveTo(0,-2,6,0);ctx.lineTo(6,3);ctx.lineTo(3,3);ctx.lineTo(2,8);ctx.lineTo(-2,8);ctx.lineTo(-3,3);ctx.closePath();ctx.stroke();
      }else if(obj.tipo==="defesa"){
        ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(7,-5);ctx.lineTo(6,2);ctx.quadraticCurveTo(3,6,0,9);ctx.quadraticCurveTo(-3,6,-6,2);ctx.lineTo(-7,-5);ctx.closePath();ctx.stroke();
        ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(-.5,3);ctx.lineTo(4,-3);ctx.stroke();
      }else{
        ctx.beginPath();ctx.moveTo(6,-7);ctx.lineTo(2,3);ctx.lineTo(-7,7);ctx.lineTo(-3,-2);ctx.closePath();ctx.stroke();
        ctx.beginPath();ctx.moveTo(6,-7);ctx.lineTo(-3,-2);ctx.lineTo(2,3);ctx.closePath();ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle="#14211ad9";ctx.fillRect(p.x-18,py+18,36,5);ctx.fillStyle=cor;ctx.fillRect(p.x-18,py+18,36*Math.min(1,a.progresso/a.meta),5);
    }
    ctx.restore();
  }
  function hud(s:EstadoLimiar,j:JogadorLimiar){
    const classe=s.classesHibridasV1&&classeHibridaValidaWilddraw(j.classePerfilV1)&&j.classePerfilV1!=="viajante"?CLASSES_HIBRIDAS_WILDDRAW[j.classePerfilV1]:undefined;classeHud.hidden=!classe;
    if(classe){if(classeHud.textContent!==classe.curto)classeHud.textContent=classe.curto;classeHud.title=classe.nome;}
    ativosHud.hidden=!s.limiteAtivosV1;
    if(s.limiteAtivosV1){const familias=familiasAtivasWilddraw(j.cartas),txt=`Ativos ${familias.length}/${LIMITE_FAMILIAS_ATIVAS_WILDDRAW}`;if(ativosHud.textContent!==txt)ativosHud.textContent=txt;ativosHud.title=`${familias.map(f=>NOMES_FAMILIAS_ATIVAS_WILDDRAW[f]).join(", ")||"Nenhuma família ativa"}. Passivos livres.`;}
    const especial=recebendo?j.especialPublicoV1:especialEquipadoLimiar(s,j);
    especialBtn.hidden=!especial;
    if(especial){const p=ESPECIAIS_EQUIPAMENTO_WILDDRAW[especial.id],seg=Math.max(0,Math.ceil((especial.prontoEm-s.passo)/60));
      const txt=seg?`Especial · ${seg}s`:`Especial · ${p.nome}`;if(especialBtn.textContent!==txt)especialBtn.textContent=txt;
      especialBtn.title=`${p.nome}: ${p.descricao}. A+B / toque para usar.`;
      especialBtn.setAttribute("aria-label",`${p.nome}: ${seg?`${seg} segundos de recarga`:"pronto"}. A+B.`);
      especialBtn.disabled=recebendo||privada>=0||local<0||seg>0||s.fase!=="batalha"||Object.keys(s.ofertas).length>0||j.hp<=0;
    }
    armasHud.hidden=!disponivelTrocaWilddraw(j);
    if(!armasHud.hidden){const nomes:Record<string,string>={arco:"Arco",besta:"Besta",cajado:"Cajado","espada-curta":"Espada",varinha:"Varinha",funda:"Funda",arremesso:"Arremesso",adaga:"Adaga","espada-pesada":"Espadão",machado:"Machado","machado-pesado":"Machado grande",martelo:"Martelo","martelo-pesado":"Malho",lanca:"Lança"};
      const i="I · "+(nomes[j.armaPrincipalV1??"arco"]??"Arco"),ii="II · "+(nomes[j.armaReservaV1??"arco"]??"Arco");if(armaI.textContent!==i)armaI.textContent=i;if(armaII.textContent!==ii)armaII.textContent=ii;armaI.dataset.ativa=String(!j.armaAlternadaV1);armaII.dataset.ativa=String(!!j.armaAlternadaV1);armasHud.dataset.ativa=j.armaAlternadaV1?"2":"1";armasHud.dataset.troca=String(!!j.armaTrocaV1);trocaBar.hidden=!j.armaTrocaV1;trocaBar.value=j.armaTrocaV1?Math.max(0,Math.min(1,(s.passo-j.armaTrocaV1.inicio)/(j.armaTrocaV1.fim-j.armaTrocaV1.inicio))):0;}

    const objetivo=s.modo==="objetivos"?resumoObjetivoLimiar(s):null;
    const campanha=s.objetivoCapitulo?resumoCapituloObjetivoWilddraw(s.objetivoCapitulo,s.tempoCapitulo??0):null;
    const biomaCerco=s.cercoCenariosV1?BIOMAS_WILDDRAW.find(b=>b.id===s.bioma)?.nome:undefined;
    const travessiaCerco=Boolean(s.cercoCenariosV1&&s.andar>1&&s.andarCenario===s.andar&&(s.fase==="ofertas"||s.fase==="preparo"));
    const rot=s.provaRelicarioV1?"Relicário · "+(BIOMAS_WILDDRAW.find(b=>b.id===s.bioma)?.nome??s.bioma):s.arenaPveV1?"Páreo · "+(BIOMAS_WILDDRAW.find(b=>b.id===s.bioma)?.nome??s.bioma):biomaCerco?"Cerco · "+biomaCerco:objetivo?.titulo??s.tituloEvento??(Number.isInteger(s.sementeTerreno)
      ?nomeCapituloWilddraw(s.bioma,sementeDoAndarWilddraw(s.sementeTerreno!,s.andarCenario??s.andar)):NOMES_ARQUEIROS[s.modo]);
    const c=formatarCapituloWilddraw(s.andar);
    const etapa=s.provaRelicarioV1?"Selo":s.arenaPveV1?"Rodada":objetivo?"Missão":s.modo==="expedicao"?"Capítulo":"Onda";
    if(rotulo.textContent!==etapa)rotulo.textContent=etapa;
    if(nCap.textContent!==c){nCap.textContent=c;nCap.setAttribute("aria-label",etapa+" "+s.andar);}
    if(nomeCap.textContent!==rot){nomeCap.textContent=rot;const campo=mapaDaPartidaWilddraw(s)?.campo,eco=campo?ecossistemaSubBiomaWilddraw(campo,s.bioma):undefined;nomeCap.title=eco?`${eco.visual.titulo} · ${eco.clima.nome} · ${eco.flora}`:rot;nomeCap.setAttribute("aria-label",eco?rot+" · "+nomeCap.title:rot);}
    const status=`Nv. ${j.nível} · Vida ${Math.ceil(j.hp)}/${j.teto}`;
    if(nivelFicha.textContent!==status)nivelFicha.textContent=status;
    if(vida.max!==j.teto)vida.max=j.teto;
    if(vida.value!==Math.max(0,j.hp))vida.value=Math.max(0,j.hp);
    const atualizar=(el:HTMLElement,v:string)=>{if(el.textContent!==v)el.textContent=v;};
    const segundos=s.provaRelicarioV1||s.arenaPveV1?Math.ceil(s.relógio/60):Math.floor((s.tempoCapitulo??s.passo)/60);
    const semFim=!!(s.cercoCenariosV1||s.defesaSentinela);
    atualizar(relogio,semFim?"∞":Math.floor(segundos/60)+":"+String(segundos%60).padStart(2,"0"));relogio.title=semFim?"Sem limite de tempo":s.provaRelicarioV1?"Tempo restante do selo":s.arenaPveV1?"Tempo restante da rodada":"";
    atualizar(onda,String(s.onda??s.andar));
    const curva=s.dificuldadeCapituloV1;
    if(curva){const f=fatoresDificuldadeCapituloWilddraw(curva);onda.title=(curva.desafio?"Desafio especial · Dificuldade recalculada · Nível ":"Dificuldade fixada no capítulo · Nível ")+curva.nivel+" · Equipamento "+curva.equipamento+"/100 · Vida inimiga +"+Math.round((f.vida-1)*100)+"%";onda.dataset.dificuldadeCapitulo=String(curva.capitulo);if(curva.desafio)onda.dataset.desafioEspecial="true";else delete onda.dataset.desafioEspecial;}
    else{onda.title="";delete onda.dataset.dificuldadeCapitulo;delete onda.dataset.desafioEspecial;}
    atualizar(mobs,String(s.monstros.length));
    atualizar(moedas,String((j.moedas??0)+(j.id===local?moedasConclusaoConfirmadas:0)));atualizar(diamantes,String(j.diamantes??0));
    const maxXP=próximoNível(j,!!s.combateV3);
    if(xp.max!==maxXP)xp.max=maxXP;
    if(xp.value!==j.xp)xp.value=j.xp;
    const esquiva=resumoEsquivaHudWilddraw(j,s.passo,!!s.defesaSentinela,recebendo);
    atualizar(esquivaHud,esquiva.curto);esquivaHud.title=esquiva.detalhe;
    if(!previa&&!detalhesHud.hidden){
      atualizar(detalhesLinhas[0],classe?"Classe: "+classe.nome:"Classe: Viajante");
      atualizar(detalhesLinhas[1],"XP: "+Math.floor(j.xp)+"/"+maxXP);
      atualizar(detalhesLinhas[2],esquiva.detalhe);
      atualizar(detalhesLinhas[3],"Abates: "+(j.abates??0)+" · Pontos: "+j.pontos);
      atualizar(detalhesLinhas[4],s.limiteAtivosV1?(ativosHud.title||"Passivos livres."):"Talentos escolhidos: "+j.cartas.length);
    }
    const menuRota=!!s.rotaObjetivos?.escolha;
    const meta=menuRota?"Escolha o próximo caminho":(s.fase==="ofertas"||s.fluxoV2&&(s.ofertasPendentes??Object.keys(s.ofertas).length)>0)?(travessiaCerco?"Novo bioma · "+biomaCerco:"Escolha de upgrade"):
      campanha?.contador??objetivo?.contador??(s.cercoInfinito?"Sem limite":
      s.modo==="selo"?"Ecos "+s.favor+"/"+(2+s.jogadores.length*2):
      s.modo==="surto"||s.modo==="arena"?Math.ceil(s.relógio/60)+" s":"Esquiva "+(j.cargasEsquiva??2)+"/2");
    const mod=s.modificadorOnda;
    const modAtivo=mod&&mod.ate>s.passo;
    const temaMensal=sessaoCompeticao?.regras.versaoMotor===MOTOR_COMPETICAO_V22;
    limite.dataset.modificador=modAtivo?mod.tipo:"";
    const fortaleza=s.defesaSentinela?resumoDefesaSentinelaWilddraw(s.defesaSentinela):null;
    limite.dataset.santuario=fortaleza?String(s.defesaSentinela!.integridade):"";
    const segredo=s.rotaObjetivos&&!menuRota?(s.segredoRota?.revelado?s.segredoRota.titulo+" · Segredos "+s.rotaObjetivos.segredos+"/4":"Segredos "+s.rotaObjetivos.segredos+"/4"):"";
    const metaCompleta=(curva?.desafio?"Desafio especial · ":"")+(segredo?meta+" · "+segredo:meta);
    limite.dataset.missaoCerco=s.missaoCercoV1?.tipo??"";
    limite.dataset.rota=menuRota?"escolha":s.rotaObjetivos?.atual??"";
    const perigo=perigoProximoWilddraw(s.perigosCapitulo,j,s.tempoCapitulo??0);
    limite.dataset.perigo=perigo?.tipo??"";
    const clima=textoClimaWilddraw(s);limite.dataset.clima=clima?.fase??"";const acontecimento=textoAcontecimentoWilddraw(s,j);limite.dataset.acontecimento=s.acontecimentoV1?.fase??"";const instrucaoObjeto=instrucaoSegredoCapituloWilddraw(s,j)||instrucaoDestruicaoWilddraw(s,j)||instrucaoObjetoWilddraw(s,j);
    const metaBase=fortaleza?fortaleza.texto+" · "+((s.fase==="ofertas"||s.ofertasPendentes)?fortaleza.melhoria:fortaleza.evento):perigo?metaCompleta+" · "+perigo.texto:campanha?metaCompleta+(modAtivo?" · "+mod.nome+" "+Math.ceil((mod.ate-s.passo)/60)+"s":campanha.onda!=="Horda mista"?" · "+campanha.onda:""):modAtivo?(temaMensal?metaCompleta+" · "+mod.nome+" (regra da etapa)":mod.nome+" · "+Math.ceil((mod.ate-s.passo)/60)+"s"):metaCompleta;let textoMeta=acontecimento&&!instrucaoObjeto&&!clima?.alerta?(s.acontecimentoV1?.fase==="ativo"||s.acontecimentoV1&&Math.hypot(j.x-s.acontecimentoV1.x,j.y-s.acontecimentoV1.y)<1.45?acontecimento.texto:metaBase+" · "+acontecimento.nome+" "+acontecimento.restante+"s"):metaBase+(clima?.alerta?" · "+clima.alerta:"")+(instrucaoObjeto?" · "+instrucaoObjeto:"");
    if(s.missaoCercoV1){const m=s.missaoCercoV1,ult=m.ultimo;const linha=(s.fase==="ofertas"&&ult?.onda===s.andar-1?(ult.sucesso?"Selo da onda conquistado":"Onda vencida")+" · ":"")+textoMissaoCercoWilddraw(m,s);textoMeta+="\n"+linha;}
    limite.dataset.arenaPve=s.arenaPveV1?String(s.arenaPveV1.dia):"";
    if(s.arenaPveV1)textoMeta=(s.fase==="ofertas"?"Escolha de upgrade\n":"")+textoArenaPveWilddraw(s.arenaPveV1,próprio);
    limite.dataset.provaRelicario=s.provaRelicarioV1?.tipo??"";
    if(s.provaRelicarioV1)textoMeta=(s.fase==="ofertas"?"Escolha de upgrade\n":"")+textoProvaRelicarioWilddraw(s.provaRelicarioV1,s.stageTimer)+(modAtivo?"\n"+mod.nome:"");
    const festival=resumoFestivalWilddraw(s);if(festival)textoMeta=metaCompleta+" · "+festival.progresso+"\n"+festival.nome;
    atualizar(limite,textoMeta);
    if(s.acontecimentoV1?.onda!==undefined&&acontecimento&&modAtivo){limite.dataset.desafioOnda="sim";atualizar(limite,`${mod.nome} · ${Math.ceil((mod.ate-s.passo)/60)}s\n${acontecimento.texto}`);}else delete limite.dataset.desafioOnda;
    const instrucao=fortaleza?"Proteja o santuário e sobreviva às hordas infinitas. "+fortaleza.melhoria:campanha?.tarefa??objetivo?.tarefa??"";const tituloMeta=instrucao+(acontecimento?" · "+acontecimento.texto:"")+(clima?" · Clima: "+clima.nome+" · "+clima.efeito:"");if(limite.title!==tituloMeta)limite.title=tituloMeta;
    const arcoCampo=s.consequenciaArcoV1?resumoConsequenciaArcoWilddraw(s.consequenciaArcoV1):undefined;limite.dataset.rotaArco=s.consequenciaArcoV1?.rota??"";limite.dataset.rotaArcoConcluida=s.consequenciaArcoV1?.concluida?"true":"";if(arcoCampo&&s.fase==="batalha"){textoMeta+=" · "+arcoCampo.texto;atualizar(limite,textoMeta);limite.title+=" · "+arcoCampo.acao;}
    limite.dataset.emboscada=s.emboscadaV1?"aviso":"";if(s.emboscadaV1&&s.fase==="batalha")atualizar(limite,"Emboscada: dois flancos!\n"+textoMeta);
    limite.dataset.objetivo=s.objetivoCapitulo?.tipo??"";limite.dataset.formatoObjetivo=campanha?.formato??"";
    limite.dataset.travessiaCerco=travessiaCerco?"true":"";
    ctx.textBaseline="middle";
    const colosso=s.monstros.find(m=>m.tipo==="colosso"||m.classe==="subchefe"||m.classe==="chefe")??(s.provaRelicarioV1?.tipo==="elite"&&!s.provaRelicarioV1.elite?s.monstros.find(m=>m.id===s.provaRelicarioV1?.alvo):undefined);
    bossBox.hidden=!colosso;
    if(colosso){
      atualizar(bossNome,(colosso.classe==="elite"?"Alvo · ":"")+fichaDaPartida(s.bioma,colosso.tipo,colosso.id,colosso.classe,colosso.variante).nome);
      const estadoChefe=s.chefesFinaisV1&&colosso.classe==="chefe"?colosso.chefeFinalV1:undefined;
      const especial=s.subchefesV1&&colosso.classe==="subchefe"?colosso.ataqueV1?.especialSubchefeV1:undefined,especialFinal=estadoChefe?colosso.ataqueV1?.especialChefeV1:undefined;
      const nomeGolpe=especialFinal?golpeChefeFinalWilddraw(s.bioma,especialFinal.indice).nome:especial?golpeSubchefeWilddraw(s.bioma,especial.indice).nome:undefined;
      bossGolpe.hidden=!nomeGolpe;if(nomeGolpe)atualizar(bossGolpe,(colosso.ataqueV1!.executado?"Recuperando · ":"Prepare-se · ")+nomeGolpe);
      bossDica.hidden=!estadoChefe;if(estadoChefe)atualizar(bossDica,dicaChefeFinalWilddraw(s.bioma,estadoChefe,s.passo,!!colosso.ataqueV1?.executado,s.monstros.some(m=>m.vida>0&&estadoChefe.escolta.includes(m.id))));
      if(bossVida.max!==colosso.max)bossVida.max=colosso.max;
      if(bossVida.value!==Math.max(0,colosso.vida))bossVida.value=Math.max(0,colosso.vida);
    }
    for(const a of s.jogadores){
      const comp=.82*u,{x,y}=pontoJogador(a.x,a.y,.85);
      ctx.fillStyle="#121e29bb";ctx.fillRect(x-comp*.5,y,comp,3);
      ctx.fillStyle=a.hp>0?CORES_JOGADORES[a.id%8]:"#f5a3b2";
      ctx.fillRect(x-comp*.5,y,comp*(a.hp>0?Math.max(0,a.hp/a.teto):Math.min(1,a.resgate/110)),3);
      if(a.id===próprio||a.hp<=0||a.controleTemporarioV1){
        pintarEtiquetaPartidaWilddraw(ctx,a.hp>0?nomeDaVagaJogo(vagas,a.id)+(a.controleTemporarioV1?" · Bot":""):"+",x,y-12,w,h);
      }
    }
    for(const m of s.monstros)if(m.tipo!=="colosso"&&m.vida<m.max){
      const {x,y}=ponto(m.x,m.y,.72);ctx.fillStyle="#231727aa";ctx.fillRect(x-.36*u,y,u*.72,2);ctx.fillStyle="#ed93a6";ctx.fillRect(x-.36*u,y,u*.72*Math.max(0,m.vida/m.max),2);
    }
    const perfil=perfilFeedbackWilddraw(preferenciaFeedback,w),visiveis=selecionarFeedbackWilddraw(textos,preferenciaFeedback,w),ocupados:{x:number;y:number;larg:number;alt:number}[]=[];
    // Evita cobrir os avisos essenciais do HUD, sobretudo em paisagem no celular.
    if(visiveis.length&&!previa){const tela=palco.getBoundingClientRect();for(const el of [ficha,capitulos,stats,limite,bossBox]){
      if(el.hidden)continue;const r=el.getBoundingClientRect();if(r.width&&r.height)ocupados.push({x:r.left-tela.left+r.width/2,y:r.top-tela.top+r.height/2,larg:r.width+6,alt:r.height+6});}}
    const limiteHud=ocupados.length,categorias=new Set<string>();ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
    for(const a of visiveis){const estilo=estiloFeedbackWilddraw(a),tam=perfil.tamanho+(a.categoria==="critico"?2:0),p=ponto(a.x,a.y,.85);
      if(p.x<0||p.x>w||p.y<0||p.y>h)continue;
      ctx.font=`800 ${tam}px system-ui, sans-serif`;
      const linhas=linhasFeedbackWilddraw(a.texto,v=>ctx.measureText(v).width,Math.min(300,w*.66)),larg=Math.max(...linhas.map(v=>ctx.measureText(v).width))+12,alt=linhas.length*(tam+3)+5;
      const x=Math.max(larg/2+3,Math.min(w-larg/2-3,p.x)),base=Math.max(alt/2+5,Math.min(h-alt/2-5,p.y-14-a.t*perfil.drift));
      const livre=(y:number)=>y>=alt/2+5&&y<=h-alt/2-5&&!ocupados.some(o=>Math.abs(o.x-x)<(o.larg+larg)/2&&Math.abs(o.y-y)<(o.alt+alt)/2);
      const y=[base,base-alt,base+alt,base-2*alt,base+2*alt,base+3*alt].find(livre);
      if(y===undefined)continue;
      ocupados.push({x,y,larg,alt});categorias.add(a.categoria??"info");
      ctx.globalAlpha=Math.max(.2,Math.min(1,(perfil.duracao-a.t)*2.5));if(estilo.fundo){ctx.fillStyle=estilo.fundo;ctx.beginPath();ctx.roundRect(x-larg/2,y-alt/2,larg,alt,6);ctx.fill();}
      ctx.strokeStyle="#111916";ctx.lineWidth=3.5;ctx.fillStyle=estilo.cor;for(let i=0;i<linhas.length;i++){const ly=y+(i-(linhas.length-1)/2)*(tam+3);ctx.strokeText(linhas[i],x,ly);ctx.fillText(linhas[i],x,ly);}
    }
    ctx.restore();cv.dataset.feedbackCategorias=[...categorias].join(",");cv.dataset.feedbackVisiveis=String(ocupados.length-limiteHud);cv.dataset.feedbackFonte=String(perfil.tamanho);
    ctx.globalAlpha=1;
  }
  return {
    ajustarPrevia(zoom:number,x:number,y:number){if(!previa)return;
      zoomEnsaio=Math.max(1.4,Math.min(3,zoom));focoEnsaio={x,y};correções.length=0;textos.length=0;derrotas.limpar();destaques.limpar();zoomFallback=lerCameraWilddraw().zoom;e=null;animacaoFallback.limpar();
      cena?.ajustarPrevia(zoomEnsaio,x,y);redimensionar();
    },
    repetirCheckpointEconomia:gravador?()=>{if(checkpointEconomia==="falha")salvarCheckpointEconomia();}:undefined,
    flushCheckpointEconomia:gravador?salvarCheckpointEconomia:undefined,
    slot:gravador||previa||treinoEvento||desafioEspecial?undefined:criarSlotNativo("limiar",evento?[modo,bioma,evento.id]:[modo,bioma],vagas,()=>({estado:e,tempo}),n=>{limparTravessiaCerco();registrarSaldo();e=n.estado;especialPendente=false;if(e){if(objetivosBiomaCasual&&!capituloReplay&&e.objetivosCapituloV1&&e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!e.capituloReplay){e.objetivosBiomaAposAvancoV1=true;e.ondasTaticasAposAvancoV1=true;}migrarSaldoLegado(e);configurarLoot(e);atualizarMoedasConclusao(e);}ultimoCredito="";registrarSaldo();if(e&&!e.fluxoV2){e.fluxoV2=true;e.andarCenario=e.andar;}tempo=n.tempo;pendentes=[];escolha=null;escolhaRota=null;chave="";correções.length=0;textos.length=0;derrotas.limpar();destaques.limpar();zoomFallback=lerCameraWilddraw().zoom;},true),
    iniciarRodada(){marcoAdmissao=undefined;if(gravador){if(motorEconomiaIniciado)return;motorEconomiaIniciado=true;e=gravador.estado;pendentes=[];correções.length=0;textos.length=0;derrotas.limpar();destaques.limpar();escolha=null;escolhaRota=null;chave="";return;}const reinicio=!previa&&!enviarReplay&&!evento&&!treinoEvento?rotaReinicioCapituloWilddraw(e):undefined;especialPendente=false;if(e){cancelarRecorrentesWilddraw(e);if(treinoEvento)cancelarTreinoFichasWilddraw(e);}ultimoMarcoRecorrente=0;fichaTreinoEncerrada=undefined;limparTravessiaCerco();registrarSaldo();ultimoCredito="";moedasConclusaoConfirmadas=0;const semente=reinicio?.raiz??evento?.semente??(sementeInicial!==undefined&&modo==="expedicao"?sementeInicial:primeiraRodada&&sementeInicial!==undefined?sementeInicial:Math.floor(Math.random()*0x100000000));primeiraRodada=false;e=criarLimiar({modo,bioma:reinicio?.bioma??bioma,semente,terrenoProcedural:true,campoNovo:reinicio?reinicio.campoNovo:true,qualidadeCampoV2:!previa&&!enviarReplay&&!treinoEvento&&(modo==="expedicao"?(reinicio?reinicio.qualidadeCampoV2:qualidadeCampoV2):!evento||evento.cercoInfinito)?true:undefined,fluxoV2:true,combateV3:enviarReplay?undefined:true,impactoFlechaV1:!previa&&!enviarReplay&&!treinoEvento&&(!evento||evento.cercoInfinito&&!evento.edicao)?true:undefined,recompensaConclusaoV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&!capituloReplay&&modo==="expedicao"?true:undefined,chefesFinaisV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,subchefesV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,balanceamentoModoV1:!previa&&!enviarReplay&&!treinoEvento?true:undefined,recompensasCoopV1:!previa&&!enviarReplay&&!treinoEvento&&!desafioEspecial?true:undefined,relicarioProvasV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="selo"?true:undefined,arenaDiaV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="arena"?diaArenaWilddraw():undefined,defesaTipadaV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,raridadePoderV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,sinergiasPoderV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,classesHibridasV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,equilibrioLivreV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,elementosCombateV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,desafioOndaV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,limiteAtivosV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,especialEquipamentoV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,evolucaoPoderV1:!previa&&!enviarReplay&&!treinoEvento&&!evento&&modo==="expedicao"?true:undefined,rotaObjetivosV2:!previa&&!enviarReplay&&modo==="objetivos"?true:undefined,objetivosCapituloV1:!previa&&!enviarReplay&&modo==="expedicao"?true:undefined,objetivosBiomaV1:reinicio?reinicio.objetivosBiomaV1:lerFormatoCapitulo(semente,capituloInicial,bioma),objetivosBiomaAposAvancoV1:objetivosBiomaCasual&&!capituloReplay?true:undefined,ondasTaticasV1:reinicio?reinicio.ondasTaticasV1:lerOndasCapitulo(semente,capituloInicial,bioma),ondasTaticasAposAvancoV1:objetivosBiomaCasual&&!capituloReplay?true:undefined,perigosCapituloV1:!previa&&!enviarReplay&&modo==="expedicao"?true:undefined,sentinelaDefesaV1:!previa&&!enviarReplay&&evento?.sentinela?true:undefined,cercoCenariosV1:!previa&&!enviarReplay&&evento?.cercoInfinito&&!evento.sentinela?true:undefined,cercoMissoesV1:!previa&&!enviarReplay&&evento?.id==="cerco-infinito"&&!evento.edicao&&!evento.treinoEvento?true:undefined,sementeCombate:enviarReplay?undefined:treinoEvento?evento?.semente:Math.floor(Math.random()*0x100000000),capituloReplay,capituloInicial:reinicio?.capitulo??capituloInicial,evento,bots:vagas.map(v=>v.bot)});if(arcoCasual&&(reinicio?reinicio.arcoNarrativoV1:lerArcoCapitulo(semente,capituloInicial,bioma)))e.arcoNarrativoV1=true;if(reinicio?.barreiras)e.barreiras=reinicio.barreiras;if(e.combateV3&&!treinoEvento&&!desafioEspecial)e.idPartidaSaldo=novaPartidaSaldoWilddraw();if(treinoEvento)configurarTreinoFichasWilddraw(e,evento,{conta:idUsuario,partida:novaPartidaSaldoWilddraw(),local,previa,ranqueado:!!enviarReplay,privada:privada>=0});configurarLoot(e);if(!previa&&!enviarReplay&&!evento&&e.modo==="expedicao"){const contexto={modo:e.modo,ranqueado:false,evento:false,combateV3:!!e.combateV3,equilibrioLivreV1:e.equilibrioLivreV1};for(const j of e.jogadores){if(j.bot)continue;if(j.id===local&&idUsuario){const niveis=niveisReforcosWilddraw(idUsuario),inv=lerInventarioWilddraw(idUsuario),aprim=lerAprimoramentosDaContaWilddraw(idUsuario),evolucao=lerEvolucaoWilddraw(idUsuario);const aplicada=aplicarEquipamentoLocalWilddraw(j,inv,niveis.ok?niveis.niveis:new Map(),contexto,evolucao.bonus,aprim.ok?aprim.bonus:undefined,aparenciaAprimoramentosWilddraw(idUsuario,inv));registrarClasseDaCampanhaWilddraw(e,j,evolucao,aplicada);j.familiarPermanenteV1=familiarPermanenteDaContaWilddraw(idUsuario);}else{aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(j.id,equipamentosDoAvatarWilddraw(vagas[j.id]?.avatar),contexto),contexto);}}}if(reliquia&&e.modo==="expedicao"&&e.jogadores[próprio])aplicarReliquiaWilddraw(e.jogadores[próprio],reliquia);if(!previa&&!enviarReplay&&!treinoEvento&&!evento&&e.modo==="expedicao"&&local>=0&&privada<0){try{fixarDificuldadeCapituloWilddraw(e,idUsuario,localStorage,desafioEspecial,reinicio?.referencia);}catch{fixarDificuldadeCapituloWilddraw(e,undefined,undefined,desafioEspecial,reinicio?.referencia);}}pendentes=[];correções.length=0;textos.length=0;derrotas.limpar();destaques.limpar();zoomFallback=lerCameraWilddraw().zoom;escolha=null;escolhaRota=null;chave="";},
    atualizarElencoEspelhoWilddraw(novas){
      if(privada<0||gravador||vagas.length+novas.length>8)return;
      for(const v of novas){vagas.push(v);avataresVagas.push(v.avatar);visualUpVagas.push(aprimoramentosDoAvatarWilddraw(v.avatar));visualCristaisVagas.push({cosmetico:cosmeticoDoAvatarWilddraw(v.avatar),eq:equipamentosDoAvatarWilddraw(v.avatar)});}
    },
    admitirVagaWilddraw(vaga){
      if(!e||!marcoAdmissao||gravador||previa||recebendo||privada>=0||enviarReplay||treinoEvento||capituloReplay||(evento&&evento.id!=="cerco-infinito")||vaga.bot||vaga.privada||vaga.reserva||vaga.gamepad!==undefined||typeof vaga.controle!=="number"||!Number.isInteger(vaga.controle)||vaga.controle<1||vaga.controle>7||vagas.some(v=>v.controle===vaga.controle)||e.jogadores.length!==vagas.length)return false;
      const j=prepararEntradaSeguraWilddraw(e,marcoAdmissao);if(!j)return false;
      if(e.modo==="expedicao"){
        const contexto={modo:e.modo,ranqueado:false,evento:false,combateV3:!!e.combateV3,equilibrioLivreV1:e.equilibrioLivreV1};
        aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(j.id,equipamentosDoAvatarWilddraw(vaga.avatar),contexto),contexto);
      }
      // O leitor, placar e transmissor consultam este elenco estável por índice.
      vagas.push(vaga);e.jogadores.push(j);avataresVagas.push(vaga.avatar);
      visualUpVagas.push(aprimoramentosDoAvatarWilddraw(vaga.avatar));
      visualCristaisVagas.push({cosmetico:cosmeticoDoAvatarWilddraw(vaga.avatar),eq:equipamentosDoAvatarWilddraw(vaga.avatar)});
      return true;
    },
    passo(entradas){
      if(!e)return null;
      if(!marcoAdmissao||marcoAdmissao.andar!==e.andar||marcoAdmissao.onda!==(e.onda??e.andar)||e.passo<marcoAdmissao.passo)marcoAdmissao=marcoEntradaWilddraw(e);
      if(gravador&&checkpointEconomia!=="pronto")return null;
      if(gravador&&terminouEconomia(e))return {vencedor:disputa?e.resultado:e.andar>capituloEconomia?0:e.resultado,pontos:e.jogadores.map(j=>j.pontos),definitiva:true};
      if(gravador&&(sessaoEconomia?.podeAvancar&&!sessaoEconomia.podeAvancar()||sessaoCompeticao?.podeAvancar&&!sessaoCompeticao.podeAvancar())){
        cv.dataset.leaseEconomia="bloqueado";if(passosDesdeCheckpoint>0)void salvarCheckpointEconomia();return null;
      }
      if(gravador)cv.dataset.leaseEconomia="ativo";
      const j=e.jogadores[próprio],o=e.ofertas[próprio];
      const carta=escolha&&o?.cartas.includes(escolha)&&j?escolha:null;
      const anterior=e.andar,cenarioAnterior=e.andarCenario,biomaAnterior=e.bioma,rotaEscolhida=escolhaRota;
      escolha=null;escolhaRota=null;
      if(gravador){
        // Na V2, esperar na escolha de poder não gasta a cota de prova.
        // Transições de A/B e a carta escolhida continuam registradas.
        const controle=entradas[0];
        if((disputa||regrasEconomia?.versao==="campanha-loot-v2"||regrasEconomia?.versao==="campanha-aprimorada-v3"||regrasEconomia?.versao==="campanha-reliquia-v4")&&e.fluxoV2&&j&&o&&!carta&&!especialPendente&&!!controle?.a===j.aAntes&&!!controle?.b===j.bAntes){e.eventos=[];return null;}
        // As cartas/entradas percorrem o MESMO passo quantizado do replay do servidor.
        // O estado de renderização não pode ser substituído por JSON de rede/slot.
        const especial=especialPendente&&(g.entradaAtiva?.()??true)&&!especialBtn.disabled;especialPendente=false;
        try{gravador.passo(entradas[0],carta,especial);}
        catch{checkpointEconomia="invalido";cv.dataset.checkpointEconomia=checkpointEconomia;return null;}
        passosDesdeCheckpoint++;
        if(carta)efeitoSonoro("coleta",cueTalentoWilddraw(carta));
        if(passosDesdeCheckpoint>=180||terminouEconomia(e))salvarCheckpointEconomia();
      }else if(enviarReplay){
        const controle=entradas[0];
        // Espera ociosa na escolha não consome quadros do replay.
        if(e.fluxoV2&&j&&o&&!carta&&!!controle?.a===j.aAntes&&!!controle?.b===j.bAntes){e.eventos=[];return null;}
        const q=registrarQuadro(ticksGravados<LIMITE_TICKS_EVENTO?gravacao:[],entradas[0],carta);
        ticksGravados++;
        simularQuadroEvento(e,q);
        if(e.fase==="fim"&&!replayEnviado){
          replayEnviado=true;enviarReplay(ticksGravados<=LIMITE_TICKS_EVENTO?gravacao:[]);
        }
      }else{
        if(rotaEscolhida)escolherRotaLimiar(e,rotaEscolhida,próprio);
        if(carta){aplicarCartaLimiar(e,j,carta);efeitoSonoro("coleta",cueTalentoWilddraw(carta));}
        const podeArco=arcoCasual&&local>=0&&privada<0&&e.sementeTerreno!==undefined&&!e.capituloReplay;
        const identidadeArco=podeArco?{raiz:e.sementeTerreno!,capitulo:e.andar,bioma:e.bioma,arcoNarrativoV1:e.arcoNarrativoV1}:undefined;
        if(identidadeArco&&e.arcoNarrativoV1&&!e.arcoNarrativoFixadoV1&&e.fase==="batalha"&&(e.tempoCapitulo??0)===0){
          try{const r=fixarConsequenciaArcoWilddraw(localStorage,idUsuario,identidadeArco);prepararConsequenciaArcoWilddraw(e,r.rota,r.concluida);}catch{prepararConsequenciaArcoWilddraw(e,"nenhum");}
        }
        const especial=especialPendente&&local>=0&&privada<0&&(g.entradaAtiva?.()??true)?local:undefined;especialPendente=false;const aberta=e.consequenciaArcoV1?.concluida;passoLimiar(e,entradas,especial);if(identidadeArco&&!aberta&&e.andar===anterior&&e.consequenciaArcoV1?.concluida){try{concluirConsequenciaArcoWilddraw(localStorage,idUsuario,identidadeArco,e.consequenciaArcoV1.rota);}catch{/* sem alterar campanha */}}if(podeArco&&e.andar>anterior)e.arcoNarrativoV1=true;
        if(privada<0&&local>=0&&!previa&&!treinoEvento&&!evento)fusoes.observar(e,próprio,true);
        registrarSaldo();guardarConclusoes(e);guardarFichaTreino(e);guardarRecorrentes(e);guardarPremiosModos(e);
      }
      if(!gravador&&e.dificuldadeCapituloV1&&e.andar>anterior&&!previa&&!enviarReplay&&!evento&&local>=0&&privada<0){try{fixarDificuldadeCapituloWilddraw(e,idUsuario,localStorage);}catch{fixarDificuldadeCapituloWilddraw(e);}}
      if(!gravador&&e.modo==="expedicao"&&e.andar>anterior&&e.sementeTerreno!==undefined)
        aoLiberarCapitulo?.({raiz:e.sementeTerreno,capitulo:e.andar,bioma:e.bioma,...(e.qualidadeCampoV2?{qualidadeCampoV2:true}:{}),...(e.objetivosBiomaV1?{objetivosBiomaV1:true}:{}),...(e.ondasTaticasV1?{ondasTaticasV1:true}:{}),...(e.arcoNarrativoV1?{arcoNarrativoV1:true}:{})});
      if(idUsuario&&local>=0&&privada<0&&!previa&&!enviarReplay&&!treinoEvento&&evento?.id==="cerco-infinito"&&(e.andar>anterior||e.fase==="fim"))guardarRecordeCercoWilddraw(idUsuario,local,e);
      const mudouCenaCerco=!!e.cercoCenariosV1&&(e.andarCenario!==cenarioAnterior||e.bioma!==biomaAnterior)||!!(e.arenaPveV1||e.provaRelicarioV1)&&e.andar!==anterior;
      if(mudouCenaCerco){correções.length=0;textos.length=0;derrotas.limpar();destaques.limpar();pendentes=[];}
      if(!gravador)coletarLoot(e);destaques.sincronizar(e);derrotas.sincronizar(e,tempo);if(!mudouCenaCerco)e.eventos.forEach(ev=>efeito(ev,e!.eventos));
      if(!mudouCenaCerco&&pendentes.length<88)pendentes.push(...e.eventos.filter(ev=>ev.tipo!=="pulso").slice(0,88-pendentes.length));
      if(gravador)return null; // terminal só é exibido depois do checkpoint durável
      return e.fase==="fim"?{vencedor:e.resultado,pontos:e.jogadores.map(j=>j.pontos),definitiva:true,...(e.arenaPveV1?{vencedores:e.vitória?e.jogadores.map(j=>j.id):[],classificacao:[...e.jogadores].sort((a,b)=>b.pontos-a.pontos||a.id-b.id).map(j=>nomeDaVagaJogo(vagas,j.id)+" · "+j.pontos+" pts")}: {})}:null;
    },
    desenhar(alfa,dt,fasePartida){
      if(!e)return;const inicioQuadro=performance.now();
      if(dt>0)audioQuietoDesde=0;else if(!audioQuietoDesde)audioQuietoDesde=performance.now();
      const audioEmJogo=fasePartida==="jogando"&&document.visibilityState!=="hidden"&&(!audioQuietoDesde||performance.now()-audioQuietoDesde<180);
      observarAudioPartida(e,audioEmJogo);
      if(e.cercoCenariosV1){
        const atual={andar:e.andarCenario??e.andar,bioma:e.bioma,passo:e.passo},ant=cenaCercoAnterior;
        if(ant&&atual.passo<ant.passo)limparTravessiaCerco();
        else if(ant&&atual.andar>ant.andar){cancelarTravessiaCerco();cancelarTravessiaCerco=transicaoBiomaWilddraw(palco,{origem:ant.bioma,destino:atual.bioma,titulo:"Travessia do Cerco"});}
        cenaCercoAnterior=atual;
      }
      tema=PALETA_LIMIAR[e.bioma]??PALETA_LIMIAR[bioma];
      tempo+=dt;
      ctx.clearRect(0,0,w,h);
      for(let k=correções.length-1;k>=0;k--){
        const fx=correções[k];
        const duracao=(fx.familiarPermanente?DURACAO_EFEITO_FAMILIAR_PERMANENTE:undefined)??(fx.familiar?.tipo? .51:undefined)??duracaoMeteoroWilddraw(fx.visual,fx.efeitoVisual)??(fx.origemLamina?DURACAO_LAMINA_VOO:undefined)??(((fx.visual??0)&VISUAL_HALO)!==0?DURACAO_HALO:((fx.visual??0)&VISUAL_LANTERNA)!==0?DURACAO_LANTERNA:((fx.visual??0)&(PODER_QUARTZO|VISUAL_REGENTE))!==0?.48:.34);
        if((fx.t+=dt)>duracao)correções.splice(k,1);
      }
      const duracaoFeedback=perfilFeedbackWilddraw(preferenciaFeedback,w).duracao;for(let k=textos.length-1;k>=0;k--)if((textos[k].t+=dt)>duracaoFeedback)textos.splice(k,1);
      const itensVisiveis=itensVisiveisCoopWilddraw(e,próprio);let quadroVisual=itensVisiveis===e.itens?e:{...e,itens:itensVisiveis};
      const proprio=e.jogadores[próprio];
      if(privada>=0&&recebendo&&proprio&&g.entradaVisualWilddraw){
        const mapa=mapaDaPartidaWilddraw(e),obstaculos=obstaculosDestrutiveisWilddraw(e);
        const p=preverRede({partida:e.idPartidaSaldo??String(e.sementeTerreno??0),andar:e.andar,passo:e.passo,autoridade:proprio,agora:performance.now(),dt,leitura:g.entradaVisualWilddraw(),
          ativo:fasePartida==="jogando"&&e.fase==="batalha"&&!!g.entradaAtiva?.()&&!e.sentinela&&proprio.hp>0&&!proprio.controleTemporarioV1&&!Object.keys(e.ofertas).length&&!e.ofertasPendentes&&!(proprio.dashAte>e.passo),
          livre:(x,y)=>x>=.29&&x<=W-.29&&y>=.29&&y<=H-.29&&(!mapa||mapa.anda(x,y,.29))&&!obstaculos.some(o=>o.tipo==="pedra"&&Math.hypot(o.x-x,o.y-y)<o.r+.29)});
        cv.dataset.previsaoWilddraw=p.deslocamento.toFixed(3);
        if(p.deslocamento>.001||p.andando)quadroVisual={...quadroVisual,jogadores:quadroVisual.jogadores.map(j=>j.id===proprio.id?{...j,x:p.x,y:p.y,estáAndando:p.andando,movX:p.andando?p.movX:j.movX,movY:p.andando?p.movY:j.movY}:j)};
      }
      destaques.sincronizar(e);destaques.avancar(dt);derrotas.sincronizar(e,tempo);visual=cena?.desenhar(quadroVisual,tempo,w,h,previa?dpr:window.devicePixelRatio||1,correções,próprio,alfa,recebendo,derrotas,destaques.ativos,nivelVfx(),previa?undefined:desempenho.nivel)??false;cv.dataset.derrotasMobs=String(derrotas.mobs.size);cv.dataset.derrotasJogadores=String(derrotas.jogadores.size);
      if(!visual){
        const j=quadroVisual.jogadores[próprio];
        const {boss,especial}=sinaisCameraWilddraw(j,e.monstros,correções,destaques.ativos);
        if(!previa)zoomFallback=atualizarZoomCameraWilddraw(zoomFallback,lerCameraWilddraw(),boss,especial,dt);
        const v=vistaWilddraw({x1:0,x2:W,y1:0,y2:H},w/h,j,previa?1:zoomFallback);
        u=previa?uBase:w/(v.right-v.left);
        dx=previa&&j?w*.5-(j.x+focoEnsaio.x)*u:-v.left*u;dy=previa&&j?h*.5-(j.y+focoEnsaio.y)*u:-v.bottom*u;
        cv.dataset.zoomCamera=String((previa?zoomEnsaio:zoomFallback).toFixed(3));
        ctx.fillStyle=tema.preto;ctx.fillRect(0,0,w,h);
        ctx.save();ctx.translate(dx,dy);fallback(quadroVisual,alfa);ctx.restore();
      }
      if(!previa&&!treinoEvento&&(idUsuario??g.idUsuarioDescobertas)&&fasePartida==="jogando"&&w>2&&h>2&&caixa.isConnected&&document.visibilityState!=="hidden"&&(privada<0||recebendo)&&!vagas[próprio]?.bot){
        const vistos=visual?new Set(cena?.mobsVisiveis??[]):new Set(e.monstros.filter(m=>{
          const x=m.x*u+dx,y=m.y*u+dy;return x>=0&&x<=w&&y>=0&&y<=h;
        }).map(m=>m.id));
        if(!e.dificuldadeCapituloV1?.desafio){observarDiarioCombateWilddraw(e,próprio,vistos);descobertas.observar(e,próprio,vistos,true);segredos.observar(e,próprio,true);fusoes.observar(e,próprio,true);}
      }
      let danoContato=0;for(const fx of correções)if(fx.danoContatoArma!==undefined)danoContato=Math.max(danoContato,fx.danoContatoArma);const contato=String(danoContato);if(cv.dataset.danoContatoArma!==contato)cv.dataset.danoContatoArma=contato;if(cv.dataset.visual!==(visual?"3d":"2d"))cv.dataset.visual=visual?"3d":"2d";const armas=e.jogadores.map(j=>j.armaV1??"arco").join(",");if(cv.dataset.armas!==armas)cv.dataset.armas=armas;
      if(!previa){desenharSaqueEquipamento(e);desenharDefesaSentinela(e);desenharPerigos(e);desenharObjetivo(e);desenharAcontecimento(e);desenharConsequenciaArco(e);desenharEmboscada(e);cv.dataset.perigos=String(e.perigosCapitulo?.filter(p=>!p.desarmado).length??0);}
      const j=e.jogadores[próprio];if(j)hud(e,j);
      if(!previa){mostrarOferta(e);if(fasePartida==="jogando"&&dt>0&&document.visibilityState!=="hidden"){
        if(desempenho.amostrar(dt*1000,performance.now()-inicioQuadro))publicarDesempenho();
        const fps=String(Math.round(desempenho.fps)),custo=desempenho.custoMs.toFixed(1);if(cv.dataset.fpsDesempenho!==fps)cv.dataset.fpsDesempenho=fps;if(cv.dataset.custoDesempenho!==custo)cv.dataset.custoDesempenho=custo;
      }else desempenho.interromper();}
    },
    resumoPausaWilddraw(){const j=e?.jogadores[próprio];if(!e||!j)return;const poderes=new Map<string,number>();for(const id of j.cartas){const nome=(e.evolucaoPoderV1?cartaEvolucaoPoderWilddraw(j,id)?.nome:undefined)??CARTA_LIMIAR[id]?.nome??id;poderes.set(nome,(poderes.get(nome)??0)+1);}return {nome:vagas[próprio]?.nome??"Viajante",nivel:j.nível,vida:Math.ceil(j.hp),teto:j.teto,xp:Math.floor(j.xp),xpMax:próximoNível(j,!!e.combateV3),onda:e.onda??e.andar,abates:j.abates,pontos:j.pontos,moedas:(j.moedas??0)+(j.id===local?moedasConclusaoConfirmadas:0),diamantes:j.diamantes??0,arma:perfilArmaWilddraw(j.armaV1).nome,classe:classeHibridaValidaWilddraw(j.classePerfilV1)?CLASSES_HIBRIDAS_WILDDRAW[j.classePerfilV1].nome:"Viajante",poderes:[...poderes].map(([nome,quantidade])=>({nome,quantidade}))};},
    placar(){return e?{tempo:Math.floor(e.passo/60),semCronometro:e.cercoInfinito,alerta:e.jogadores.some(j=>j.hp<=0),jogadores:e.jogadores.map(j=>({vivo:j.hp>0,texto:j.hp>0?`Nv. ${j.nível} · ${j.pontos} pts${j.controleTemporarioV1?" · Bot temporário":""}`:"Aguardando aliado"}))}:{tempo:0,jogadores:[]};},
    redimensionar,
    destruir(){audioPartida?.fechar();vozesMob.clear();projeteisAudiveis.clear();if(gravador&&passosDesdeCheckpoint>0&&checkpointEconomia==="pronto")salvarCheckpointEconomia();if(e&&!gravador){cancelarRecorrentesWilddraw(e);if(treinoEvento)cancelarTreinoFichasWilddraw(e);}limparAvisoRecompensa();avisoRecompensa.remove();limparTravessiaCerco();registrarSaldo();pararHUD();pararFeedback();pararDesempenho();tamanhoFicha.disconnect();cena?.destruir();palco.remove();dock.remove();},
    quadro(para){return !gravador&&e?quadroLimiar(e,para):null;},
    tirarEventos(){
      if(gravador)return [];
      let limiteAlvos=36;
      const l=pendentes.map(x=>{
        if(!x.alvosLamina)return serializar(x);
        const alvosLamina=x.alvosLamina.slice(0,limiteAlvos);limiteAlvos-=alvosLamina.length;
        return serializar({...x,alvosLamina});
      });pendentes=[];return l;
    },
    aplicar(d,events){if(gravador)return;const v=expandirQuadroLimiar(desserializar(d));if(!v||privada>=0&&v.jogadores.length!==vagas.length)return;recebendo=true;const mudouCenaCerco=!!e&&(!!v.cercoCenariosV1&&(v.andarCenario!==e.andarCenario||v.bioma!==e.bioma)||!!(v.arenaPveV1||v.provaRelicarioV1)&&v.andar!==e.andar);if(e&&v.passo<e.passo||mudouCenaCerco){correções.length=0;textos.length=0;derrotas.limpar();destaques.limpar();zoomFallback=lerCameraWilddraw().zoom;chave="";}e=v;destaques.sincronizar(v);derrotas.sincronizar(v,tempo);const lote=events.map(a=>desserializar(a) as EstadoLimiar["eventos"][number]|null).filter((ev):ev is EstadoLimiar["eventos"][number]=>!!ev&&typeof ev.tipo==="string");if(!mudouCenaCerco)for(const ev of lote)efeito(ev,lote);},
  };
}
