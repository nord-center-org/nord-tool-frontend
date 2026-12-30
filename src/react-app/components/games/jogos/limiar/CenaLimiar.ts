import {arteOfflineWilddraw} from "./recursosOfflineWilddraw";
import {destaquesVisiveisWilddraw,poseDestaqueVfxWilddraw,type DestaqueAtivoWilddraw} from "./destaquesVfxWilddraw";
import type {RegistroDerrotasWilddraw} from "./derrotaVisualWilddraw.ts";
import {configurarRenderCartoonWilddraw} from "./direcaoArteWilddraw";
import {avisosAtaqueMobWilddraw,linhasAvisoAtaqueWilddraw} from "./visualAntecipacaoMobWilddraw";
import {sinaisTaticosWilddraw} from "./visualTaticaWilddraw";
import {amostrarTrocaArmaWilddraw} from "./trocaArmaWilddraw";
import {amostrarAtaqueArmaWilddraw,trilhasContatoArmaWilddraw} from "./ataqueArmaWilddraw";
import {criarArmaJogavelWilddraw,poseArmaJogavelWilddraw} from "./armaJogavelWilddraw";
import {armaFantasiaValida,perfilArmaWilddraw,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw";
import {montarAcontecimentoBiomaWilddraw,animarAcontecimentoBiomaWilddraw} from "./cenaAcontecimentoBiomaWilddraw";
import {montarSegredoBiomaWilddraw,animarSegredoBiomaWilddraw} from "./cenaSegredoBiomaWilddraw";
import {montarPerigosBiomaWilddraw,animarPerigosBiomaWilddraw} from "./cenaPerigosBiomaWilddraw";
import {montarObjetosBiomaWilddraw,animarObjetosBiomaWilddraw} from "./cenaObjetosBiomaWilddraw";
import {textoClimaWilddraw} from "@/react-app/utils/games/climaWilddraw";
import {criarModeloFamiliarPermanenteWilddraw,idVisualFamiliarPermanente} from "./modelosFamiliaresPermanentesWilddraw";
import {posicaoFamiliarPermanenteWilddraw} from "./familiarPermanentePartidaWilddraw";
import {poseProjetilFamiliarPermanenteWilddraw,poseEfeitoFamiliarPermanenteWilddraw,type PecaEfeitoFamiliarPermanente} from "./efeitosFamiliaresPermanentesWilddraw";
import type {FamiliarIdWilddraw} from "./catalogoFamiliaresPermanentesWilddraw";
import {poseDropEquipamentoWilddraw,MAX_DROP_EQUIPAMENTO_WILDDRAW} from "./lootFisicoWilddraw";
import {RAIO_ORBITA_WILDDRAW,layoutOrbitaDoJogadorWilddraw,posicaoOrbitaDoJogadorWilddraw} from "./posicaoOrbitaWilddraw";
import {aprimoramentosDoAvatarWilddraw,equipamentosDoAvatarWilddraw} from "./equipamentoVisualAvatarWilddraw";
import {criarArcoDePersonagemWilddraw} from "./arcoDePersonagemWilddraw";
import {criarQuedaAvatarWilddraw,direcaoQuedaLocalWilddraw} from "./quedaAvatarWilddraw";
import {biotipoDeAvatarWilddraw} from "./perfilAvatarWilddraw";
import {criarReacaoAvatarWilddraw} from "./reacoesAvatarWilddraw";
import {lerCameraWilddraw,atualizarZoomCameraWilddraw,sinaisCameraWilddraw} from "./preferenciaCameraWilddraw";
import {criarLocomocaoPartidaWilddraw,type ControleLocomocaoPartidaWilddraw} from "./locomocaoPartidaWilddraw";
import {resolucaoDesempenhoWilddraw,type NivelDesempenhoWilddraw} from "./desempenhoWilddraw";
import {orcamentoVfxWilddraw} from "./orcamentoVfxWilddraw";
import {faiscasFlechaWilddraw,type ImpactoFlechaWilddraw} from "../../../../utils/games/impactoFlechaWilddraw.ts";
import {criarFilaVfxFlechaWilddraw,chaveVfxFlechaWilddraw} from "./vfxWilddraw/filaVfxFlechaWilddraw";
import {criarFilaVfxMeteoroWilddraw} from "./vfxWilddraw/filaVfxMeteoroWilddraw";
import {criarVfxFlechaEffekseerWilddraw} from "./vfxWilddraw/vfxFlechaEffekseerWilddraw";
import {poseImpactoCriticoWilddraw} from "./impactoCriticoWilddraw";
import {HORARIOS_WILDDRAW,horarioCapituloWilddraw} from "./iluminacaoCapituloWilddraw";
import {criarAvatarArqueiroWilddraw} from "./avatarArqueiroWilddraw";
import type {AvatarConfig} from "../../../../utils/avatar";
import {estilosFamiliaresWilddraw,poseFamiliarWilddraw,poseDisparoFamiliarWilddraw} from "./familiaresVisuaisWilddraw";
import {poseProjetilMobWilddraw} from "./projeteisMobWilddraw";
import {poseItemWilddraw,poseAuraWilddraw,estilosAuraWilddraw} from "./visuaisItensEAurasWilddraw";
import { vistaWilddraw, type LimitesVista } from "./enquadramentoWilddraw";
import {sincronizarLoteWilddraw} from "./sincronizarLoteWilddraw";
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
import {VISUAL_HALO,CORES_HALO,poseHalo} from "./poderHaloWilddraw";
import {PODER_LEQUE,CORES_LEQUE,poseLeque} from "./poderLequeWilddraw";
import {PODER_BUSSOLA,CORES_BUSSOLA,poseBussola} from "./poderBussolaWilddraw";
import {PODER_JANELA,CORES_JANELA,poseJanela} from "./poderJanelaWilddraw";
import {PODER_VINCULO,CORES_VINCULO,poseVinculo} from "./poderVinculoWilddraw";
import {PODER_FOLEGO_PEDRA,CORES_PEDRA,poseFolegoPedra} from "./poderFolegoPedraWilddraw";
import {PODER_BIGORNA,CORES_BIGORNA,poseBigorna,impactoBigorna} from "./poderBigornaWilddraw";
import {PODER_TRAMA,VISUAL_TRAMA,CORES_TRAMA,poseTrama} from "./poderTramaWilddraw";
import {VISUAL_LANTERNA,CORES_LANTERNA,poseLanterna} from "./poderLanternaWilddraw";
import {VISUAL_REGENTE,CORES_REGENTE,indicesRegente,poseRegente,impactoRegente} from "./poderRegenteWilddraw";
import {PODER_UMBRAL,CORES_UMBRAL,poseUmbral} from "./poderUmbralWilddraw";
import {PODER_RAIZ_ANCESTRAL,poseRaizAncestral} from "./poderRaizAncestralWilddraw";
import {PODER_MERIDIANO,CORES_MERIDIANO,poseMeridiano} from "./poderMeridianoWilddraw";
import {PODER_EROSAO,CORES_EROSAO,poseErosao} from "./poderErosaoWilddraw";
import { PODER_ECO,COR_ECO,poseEco } from "./poderEcoWilddraw";
import { PODER_TRINDADE,visualPassivoWilddraw,poseTrindade } from "./poderTrindadeWilddraw";
import { PODER_QUARTZO,CORES_QUARTZO,poseQuartzo,impactoQuartzo } from "./poderQuartzoWilddraw";
import { criarMobsPartidaWilddraw } from "./mobsPartidaWilddraw";
import { montarCampoWilddraw, animarCampoWilddraw } from "./cenaCampoWilddraw";
import {criarMapasJardimWilddraw,aplicarMaterialJardimWilddraw,adaptarMaterialJardimWilddraw,type MaterialJardimMapas} from "./materiaisWilddraw/materialJardimWilddraw";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { lerKitDoBlender, montarChaoWilddraw, montarComPecasDoBlender, type KitBiomaWilddraw } from "./cenaBiomaWilddraw";
import { mapaDaPartidaWilddraw, TRANSFORMACAO_WILDDRAW, type MapaPartidaWilddraw } from "./mapaPartidaWilddraw";
import {montarFestivalWilddraw,animarFestivalWilddraw} from "./cenarioFestivalWilddraw";
import {resumoFestivalWilddraw} from "./replayCompeticaoV23Wilddraw";
import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw";
import * as T from "three";
import {tipoMeteoroWilddraw,poseMeteoroWilddraw,type EstiloMeteoroWilddraw} from "./meteorosWilddraw";
import {tipoLaminaVooWilddraw,poseLaminaVooWilddraw,type TipoLaminaVoo} from "./laminasVooWilddraw";
import { criarInterpoladorCombateWilddraw, nivelRastroWilddraw, perfilRastroWilddraw, poseImpactoCombateWilddraw } from "./animacaoCombateWilddraw";
import { ALTURA_LIMIAR as H,LARGURA_LIMIAR as W,type EstadoLimiar,type BiomaLimiar } from "@/react-app/utils/games/limiar";
import { COR_EL } from "@/react-app/utils/games/cartasLimiar";
import {criarTorreSentinelaWilddraw,elevacaoSentinelaWilddraw,fundacaoTorreSentinelaWilddraw,alturaDisparoSentinelaWilddraw,fracaoTorreVisualWilddraw,criarRuinaSentinelaWilddraw} from "./torreSentinelaWilddraw";
import {cacheTrajetosSentinelaWilddraw,amostraTrajetoSentinelaWilddraw} from "./trajetoSentinelaWilddraw";

type PaletaLimiar={nome:string;preto:string;fundo:string;piso:string;escuro:string;luz:string;ouro:string};
const PALETAS_CLASSICAS:Partial<Record<BiomaLimiar,PaletaLimiar>> = {
  jardim:{nome:"Jardim das Ruínas",preto:"#101f23",fundo:"#203d37",piso:"#62706a",escuro:"#2a3a3d",luz:"#89e5b3",ouro:"#ffd698"},
  geada:{nome:"Estufas de Geada",preto:"#131c2b",fundo:"#24465a",piso:"#466b7a",escuro:"#2d3c5c",luz:"#9eeaff",ouro:"#b5ddff"},
  eclipse:{nome:"Ruínas do Eclipse",preto:"#21182a",fundo:"#423445",piso:"#62566d",escuro:"#322842",luz:"#e0a3ed",ouro:"#ffb68e"},
};
export const PALETA_LIMIAR=Object.fromEntries(BIOMAS_WILDDRAW.map(b=>[b.id,PALETAS_CLASSICAS[b.id]??{
  nome:b.nome,preto:b.fundo,fundo:new T.Color(b.fundo).lerp(new T.Color(b.nevoa),.25).getStyle(),
  piso:b.nevoa,escuro:new T.Color(b.fundo).lerp(new T.Color(b.nevoa),.13).getStyle(),luz:b.detalhe,ouro:b.detalhe,
}])) as Record<BiomaLimiar,PaletaLimiar>;

export function criarCenaLimiar(palco:HTMLElement,hud:HTMLCanvasElement,bioma:BiomaLimiar,cores:readonly string[],atualizarArte?:()=>void,zoomPrevia=1,avatares?:readonly AvatarConfig[],fitMapa=false){
  let gl:T.WebGLRenderer;try{gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}catch{return null;}
  const tela=gl.domElement;tela.setAttribute("aria-hidden","true");tela.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden";palco.insertBefore(tela,hud);
  let p=PALETA_LIMIAR[bioma];
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,W,0,-H,.1,50);
  // Vista fixa em três quartos, sem girar os eixos dos controles.
  cam.position.set(W/2,-H/2-25,24);
  cam.lookAt(W/2,-H/2,0);
  cam.updateMatrixWorld();
  cena.background=new T.Color(p.preto);
  const arqueiros=new Map<number,ReturnType<typeof criarAvatarArqueiroWilddraw>>();
  const permanentes=new Map<number,{chave:string;modelo:NonNullable<ReturnType<typeof criarModeloFamiliarPermanenteWilddraw>>}>();
  function familiarPermanente(j:EstadoLimiar["jogadores"][number]){
    const v=j.familiarPermanenteV1,id=idVisualFamiliarPermanente(v?.id);
    if(!v||!id)return undefined;
    const chave=id+":"+String(v.equipamento??""),ant=permanentes.get(j.id);
    if(ant?.chave===chave)return ant.modelo;
    ant?.modelo.destruir();permanentes.delete(j.id);
    const modelo=criarModeloFamiliarPermanenteWilddraw(id,v.equipamento);if(!modelo)return undefined;
    modelo.grupo.visible=false;cena.add(modelo.grupo);permanentes.set(j.id,{chave,modelo});return modelo;
  }

  const armasPorJogador=new Map<number,{tipo:ArmaFantasiaWilddraw;modelo:ReturnType<typeof criarArmaJogavelWilddraw>}>();
  function armaDoJogador(id:number,tipo:ArmaFantasiaWilddraw,ator:ReturnType<typeof criarAvatarArqueiroWilddraw>){let arma=armasPorJogador.get(id);if(!arma||arma.tipo!==tipo){arma?.modelo.destruir();const modelo=criarArmaJogavelWilddraw(tipo);ator.grupo.add(modelo.grupo);arma={tipo,modelo};armasPorJogador.set(id,arma);}return arma.modelo;}
  const arcosPorJogador=new Map<number,{id?:string;arco:ReturnType<typeof criarArcoDePersonagemWilddraw>}>();
  const arcoDoJogador=(id:number,ator:ReturnType<typeof criarAvatarArqueiroWilddraw>,reserva=false)=>{const slot=reserva?"armaReserva":"arco",visual=equipamentosDoAvatarWilddraw(avatares?.[id])?.[slot];let atual=arcosPorJogador.get(id);if(!atual||atual.id!==visual){atual?.arco.destruir();const arco=criarArcoDePersonagemWilddraw(visual,aprimoramentosDoAvatarWilddraw(avatares?.[id])[slot]);ator.grupo.add(arco.grupo);atual={id:visual,arco};arcosPorJogador.set(id,atual);}return atual.arco;};
  const movimentos=new Map<number,ControleLocomocaoPartidaWilddraw>(),reacoes=new Map<number,ReturnType<typeof criarReacaoAvatarWilddraw>>(),quedas=new Map<number,ReturnType<typeof criarQuedaAvatarWilddraw>>();let tempoMovimento:number|undefined;
  const arqueiro=(id:number)=>{let a=arqueiros.get(id);if(!a){a=criarAvatarArqueiroWilddraw(avatares?.[id],cores[id%8]);a.grupo.visible=false;cena.add(a.grupo);arqueiros.set(id,a);tela.dataset.biotipos=[...arqueiros].sort((a,b)=>a[0]-b[0]).map(([vaga,m])=>vaga+":"+m.biotipo).join(",");}return a;};
  const proj=new T.Vector3();
  let zoomEnsaio=zoomPrevia,deslocamentoEnsaio={x:0,y:0},zoomCamera=lerCameraWilddraw().zoom as number;
  let limitesVista:LimitesVista={x1:-W*.5-.8,x2:W*.5+.8,y1:-H*.38-2.05,y2:H*.38+2.05};
  function prepararVista(){
    if(!terrenoAtivo)return;
    let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity;
    for(const contorno of terrenoAtivo.contornos)for(const {x,y} of contorno){
      proj.set(x,-y,TRANSFORMACAO_WILDDRAW.piso+elevar(x,y)).applyMatrix4(cam.matrixWorldInverse);
      x1=Math.min(x1,proj.x);x2=Math.max(x2,proj.x);y1=Math.min(y1,proj.y);y2=Math.max(y2,proj.y);
    }
    if(Number.isFinite(x1))limitesVista={x1:x1-1.55,x2:x2+1.55,y1:y1-1.87,y2:y2+3.13};
  }
  function enquadrar(w:number,h:number,j?:EstadoLimiar["jogadores"][number]){
    let alvo: {x:number;y:number}|undefined;
    if(j){proj.set(j.x+(zoomPrevia>1?deslocamentoEnsaio.x:0),-j.y-(zoomPrevia>1?deslocamentoEnsaio.y:0),elevar(j.x,j.y)+elevarTorre(j.x,j.y)+.8).applyMatrix4(cam.matrixWorldInverse);alvo={x:proj.x,y:proj.y};}
    const v=vistaWilddraw(limitesVista,w/h,alvo,fitMapa||zoomPrevia>1?1:zoomCamera);
    if(fitMapa){const hx=(limitesVista.x2-limitesVista.x1)/2,hy=(limitesVista.y2-limitesVista.y1)/2,
      centroX=(limitesVista.x1+limitesVista.x2)/2,centroY=(limitesVista.y1+limitesVista.y2)/2,
      mx=Math.max(hx,hy*w/h),my=mx*h/w;
      v.left=centroX-mx;v.right=centroX+mx;v.bottom=centroY-my;v.top=centroY+my;}

    if(zoomPrevia>1&&alvo){const hw=(v.right-v.left)/2/zoomEnsaio,hh=(v.top-v.bottom)/2/zoomEnsaio;
      v.left=alvo.x-hw;v.right=alvo.x+hw;v.bottom=alvo.y-hh;v.top=alvo.y+hh;}

    if(cam.left===v.left&&cam.right===v.right&&cam.bottom===v.bottom&&cam.top===v.top)return;
    Object.assign(cam,v);cam.updateProjectionMatrix();
  }
  const sol=new T.DirectionalLight("#fff2d5",2.35),rim=new T.DirectionalLight("#8cdbdf",1.5);
  sol.position.set(-10,9,12);rim.position.set(6,-8,5);
  const ambiente=new T.HemisphereLight("#d0e8fb","#53474d",1.45);cena.add(sol,rim,ambiente);
  configurarRenderCartoonWilddraw(gl,"arena");
  const esfera=new T.SphereGeometry(1,12,9), dodeca=new T.DodecahedronGeometry(1), cubo=new T.BoxGeometry(), anel=new T.TorusGeometry(1,.056,7,36), disco=new T.CircleGeometry(1,30), oct=new T.OctahedronGeometry(1);
  const forma=new T.Shape();
  forma.moveTo(-.45,-.37);forma.lineTo(-.35,-.45);forma.lineTo(.35,-.45);forma.lineTo(.45,-.37);forma.lineTo(.45,.37);forma.lineTo(.35,.45);forma.lineTo(-.35,.45);forma.lineTo(-.45,.37);forma.closePath();
  const pedra=new T.ExtrudeGeometry(forma,{depth:.125,bevelEnabled:true,bevelSegments:1,bevelThickness:.056,bevelSize:.037,steps:1});
  const geometrias:T.BufferGeometry[]=[esfera,dodeca,cubo,anel,disco,oct,pedra],materiais:T.Material[]=[],lotes:T.InstancedMesh[]=[];
  function metal(cor:string,emissive=0,metalness=.12){
    const m=new T.MeshStandardMaterial({color:cor,roughness:metalness>.45?.44:.72,metalness,emissive:cor,emissiveIntensity:emissive});materiais.push(m);return m;
  }
  function plano(cor:string,op:number){
    const m=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:op,depthWrite:false,toneMapped:false});materiais.push(m);return m;
  }
  function mesh(g:T.BufferGeometry,m:T.Material,pai:T.Object3D,x:number,y:number,z:number,a:number,b:number,c:number){
    const o=new T.Mesh(g,m);pai.add(o);o.position.set(x,-y,z);o.scale.set(a,b,c);return o;
  }
  function lote(g:T.BufferGeometry,m:T.Material,n:number){
    const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;lotes.push(o);cena.add(o);return o;
  }
  const d=new T.Object3D(), cor=new T.Color();
  let terrenoAtivo:MapaPartidaWilddraw|undefined;
  const elevar=(x:number,y:number)=>(terrenoAtivo?.solo(x,y)??0)*TRANSFORMACAO_WILDDRAW.altura;
  let torreAtiva=false,fracaoTorre=0;
  let elevarEfeito:(x:number,y:number)=>number=()=>0;
  const elevarTorre=(x:number,y:number)=>fracaoTorre>0&&terrenoAtivo?fracaoTorre*(elevacaoSentinelaWilddraw(TRANSFORMACAO_WILDDRAW.altura)+elevar(terrenoAtivo.centro.x,terrenoAtivo.centro.y)-elevar(x,y)):0;
  function inst(o:T.InstancedMesh,x:number,y:number,z:number,a:number,b:number,c:number,tom?:string,rot=0,rx=0,ry=0,pitch=0){
    if(o.count>=o.instanceMatrix.count)return;
    d.position.set(x,-y,z+elevar(x,y)+elevarEfeito(x,y));d.rotation.set(rx,ry-pitch,rot,pitch?"ZYX":"XYZ");d.scale.set(a,b,c);d.updateMatrix();
    const i=o.count++;o.setMatrixAt(i,d.matrix);if(tom)o.setColorAt(i,cor.set(tom));
  }
  function sync(o:T.InstancedMesh){sincronizarLoteWilddraw(o);}
  const escuro=metal(p.escuro,.08),bloco=metal(p.fundo,.08,.23),dourado=metal(p.ouro,.4,.48),vagaLuz=metal(p.luz,.76,.31);
  const neutro=metal("#ffffff"),neutroEmite=metal("#ffffff",.32),solo=metal(p.preto);
  mesh(cubo,solo,cena,W/2,H/2,-1.12,W,H,.47);
  const azulejo=lote(pedra,neutro,W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=x+y*W;
    const trilha=Math.abs(x-W/2+.5)<2.4||Math.abs(y-H/2+.5)<1.6;
    const borda=Math.min(x,y,W-x-1,H-y-1)<2;
    const corPiso=bioma==="jardim"?(trilha?"#8d8470":borda?"#556646":p.piso):p.piso;
    const c=cor.set(corPiso).multiplyScalar(.78+(i*91%19)*.023).getHexString();
    inst(azulejo,x+.5,y+.5,-.84,.965,.965,1,"#"+c,(i%5===0?.016:0));
  }
  sync(azulejo);
  for(const y of [.16,H-.16])mesh(cubo,dourado,cena,W/2,y,-.40,W,.096,.20);
  for(const x of [.16,W-.16])mesh(cubo,dourado,cena,x,H/2,-.40,.096,H,.20);
  mesh(anel,bloco,cena,W/2,H/2,-.54,3.95,3.95,.16);
  mesh(anel,bloco,cena,W/2,H/2,-.54,3.32,3.32,.16);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,r=3.95;
    mesh(oct,vagaLuz,cena,W/2+Math.cos(a)*r,H/2+Math.sin(a)*r,-.43,.105,.105,.065);
  }
  for(const [x,y] of [[.64,.67],[W-.64,.67],[.64,H-.67],[W-.64,H-.67]]){
    mesh(pedra,escuro,cena,x,y,-.35,.89,.9,1.45);
    mesh(anel,dourado,cena,x,y,.26,.39,.39,.48);
    mesh(oct,vagaLuz,cena,x,y,.32,.24,.28,.3);
  }
  const debris=lote(dodeca,neutro,114);
  for(let i=0;i<114;i++){
    const pz=i%2?i*77%270/10+.5:i*49%170/10+.41;
    const x=i%2?pz:i%4===0?.36:W-.36,y=i%2?(i%4===1?.43:H-.43):pz;
    inst(debris,x,y,-.25,.08+(i*13%10)*.017,.07+(i*11%8)*.016,.12,i%3?p.escuro:p.luz,i*.17);
  }
  sync(debris);
  if(bioma==="jardim"){
    // Vergas e pilares estão fora da superfície jogável; nada esconde as criaturas.
    const granito=lote(pedra,neutro,85),musgo=lote(dodeca,neutro,98),erva=lote(oct,neutro,62);
    const tons=["#52665b","#647568","#758479","#455851"];
    for(let i=0;i<28;i++){
      const x=.55+i*.98, de=i%9===4||i%9===5?1:2;
      for(let j=0;j<de;j++)inst(granito,x,-.15,-.28+j*.29,.94,.61,1.9,tons[(i+j)%4],(i%3-1)*.06);
      if(i%3!==0)inst(musgo,x,-.16,-.08+de*.29,.42,.23,.085,i%2?"#617848":"#77974c",i*.2);
    }
    for(const centro of [4.2,14,23.8]){
      for(const lado of [-1,1])for(let n=0;n<4;n++)inst(granito,centro+lado*.83,-.55,-.23+n*.32,.49,.53,2.2,tons[n],.03*lado);
      for(let i=0;i<7;i++){
        const a=i*Math.PI/6;
        inst(granito,centro+Math.cos(a)*.82,-.55,.80+Math.sin(a)*.62,.44,.52,1.75,tons[i%4],Math.cos(a)*.40);
      }
    }
    for(let i=0;i<57;i++){
      const x=.5+(i*97%265)/10,y=i%2?H-.46+i%3*.16:.23+i%3*.14;
      const cor=i%7===0?"#d8b56a":i%3===0?"#84a76a":"#486c46";
      inst(erva,x,y,-.28+(i%5)*.043,.13+i%4*.066,.24+i%7*.06,.48,cor,i*1.91);
      if(i%2)inst(musgo,x,y,-.40,.31,.23,.14,"#56754c",i*.43);
    }
    for(const [x,y] of [[1.4,1.2],[26.4,1.2],[1.3,16.8],[26.5,17.0]]){
      inst(granito,x,y,-.36,.8,.62,1.5,"#858773",.1);
      inst(granito,x,y-.18,-.15,.6,.6,2.1,"#5f7764",.2);
      inst(musgo,x+.14,y-.03,-.02,.36,.31,.18,"#8a984d");
    }
    [granito,musgo,erva].forEach(sync);
  }
  // Cenário retangular preservado apenas para estados antigos sem semente.
  const cenarioAnterior=cena.children.filter(o=>o instanceof T.Mesh);
  const palcoTerreno=new T.Group();
  const transform=TRANSFORMACAO_WILDDRAW;
  palcoTerreno.position.set(transform.x,-transform.y,transform.piso);
  palcoTerreno.rotation.x=Math.PI/2;
  palcoTerreno.scale.set(transform.escala,transform.altura,transform.escala);
  cena.add(palcoTerreno);
  const fontes=new Map<string,{fonte:T.Object3D;kit:KitBiomaWilddraw}>();
  const carregando=new Set<string>();
  let festivalMontado:T.Group|undefined,chaveFestival="";let acontecimentoMontado:T.Group|undefined,chaveAcontecimento="";let segredoMontado:T.Group|undefined,chaveSegredo="";let perigosMontados:T.Group|undefined,chavePerigos="";let objetosMontados:T.Group|undefined,chaveObjetos="";let terrenoMontado:T.Object3D|undefined,chaveDoTerreno="";let torreMontada:T.Group|undefined,ruinaMontada:T.Group|undefined;
  function liberar(obj:T.Object3D){
    obj.traverse(o=>{
      if(!(o instanceof T.Mesh)&&!(o instanceof T.Points))return;
      if(o instanceof T.InstancedMesh)o.dispose();
      o.geometry.dispose();
      const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats)m.dispose();
    });
  }
  let mapasJardim:MaterialJardimMapas|null=null,sementeMapas:number|undefined;
  function limparMapasJardim(){mapasJardim?.destruir();mapasJardim=null;sementeMapas=undefined;}
  function trocarTerreno(sentinela:boolean,jogadores=8,nivel=1){
    const mapa=terrenoAtivo,kit=mapa?fontes.get(mapa.bioma)?.kit:undefined;
    const chave=mapa?mapa.bioma+":"+mapa.semente+":"+Boolean(kit)+":"+sentinela+":"+(sentinela?jogadores:0)+":"+Boolean(mapa.campo)+":"+mapa.versao:"";
    if(mapasJardim)adaptarMaterialJardimWilddraw(mapasJardim,nivel);
    if(chaveDoTerreno===chave)return;
    chaveDoTerreno=chave;
    if(terrenoMontado){palcoTerreno.remove(terrenoMontado);liberar(terrenoMontado);terrenoMontado=undefined;torreMontada=undefined;ruinaMontada=undefined;festivalMontado=undefined;chaveFestival="";objetosMontados=undefined;chaveObjetos="";perigosMontados=undefined;chavePerigos="";segredoMontado=undefined;chaveSegredo="";acontecimentoMontado=undefined;chaveAcontecimento="";}
    cenarioAnterior.forEach(o=>{o.visible=!mapa;});
    if(mapa?.bioma!=="jardim"||!mapa.campo)limparMapasJardim();
    tela.dataset.materialJardim="base";
    if(!mapa)return;
    p=PALETA_LIMIAR[mapa.bioma as BiomaLimiar]??PALETA_LIMIAR[bioma];
    // Preview dos poderes mantém luz de treino; capítulo e mapa têm o horário da semente.
    const hora=zoomPrevia>1?HORARIOS_WILDDRAW[1]:horarioCapituloWilddraw(mapa.semente);
    cena.background=new T.Color(p.preto).lerp(new T.Color(hora.fundo),.24);
    sol.color.set(hora.sol);sol.intensity=hora.intensidade;sol.position.set(hora.pos[0],hora.pos[1],hora.pos[2]);
    rim.color.set(hora.rim);rim.intensity=hora.rimI;
    ambiente.color.set(hora.ceu);ambiente.groundColor.set(hora.chao);ambiente.intensity=hora.ambiente;
    tela.dataset.horario=hora.id;
    (lagos.material as T.MeshBasicMaterial).color.set(p.luz);
    if(mapa.bioma==="jardim"&&mapa.campo){
      if(sementeMapas!==mapa.semente){limparMapasJardim();sementeMapas=mapa.semente;mapasJardim=criarMapasJardimWilddraw(gl,mapa.semente,nivel);}
      if(mapasJardim){adaptarMaterialJardimWilddraw(mapasJardim,nivel);tela.dataset.materialJardim="material-maker";}
    }
    const pedra=mapasJardim;
    if(mapa.campo)terrenoMontado=montarCampoWilddraw(mapa.campo,mapa.bioma,kit,pedra?m=>aplicarMaterialJardimWilddraw(m,pedra):undefined);
    if(sentinela){
      const x=(mapa.centro.x-transform.x)/transform.escala,z=(mapa.centro.y-transform.y)/transform.escala;
      terrenoMontado??=montarChaoWilddraw(mapa.bioma,mapa.semente,p.piso,{x,z,raio:1.02});
      const y=mapa.solo(mapa.centro.x,mapa.centro.y)??0;
      const base=Array.from({length:12},(_,i)=>mapa.solo(mapa.centro.x+Math.cos(i*Math.PI/6)*.70,mapa.centro.y+Math.sin(i*Math.PI/6)*.70)??y);
      const profundidade=fundacaoTorreSentinelaWilddraw(y,base),torre=criarTorreSentinelaWilddraw(p.luz,jogadores,mapa.bioma as BiomaLimiar,profundidade);
      tela.dataset.estiloTorreSentinela=torre.userData.familia;
      torre.position.set(x,y,z);terrenoMontado.add(torre);torreMontada=torre;ruinaMontada=criarRuinaSentinelaWilddraw(mapa.bioma as BiomaLimiar,profundidade);ruinaMontada.position.set(x,y,z);ruinaMontada.visible=false;terrenoMontado.add(ruinaMontada);
    }else if(!terrenoMontado)terrenoMontado=kit?montarComPecasDoBlender(kit,mapa.semente):montarChaoWilddraw(mapa.bioma,mapa.semente,p.piso);
    palcoTerreno.add(terrenoMontado);
    tela.dataset.semente=String(mapa.semente);tela.dataset.bioma=mapa.bioma;
    tela.dataset.barranco=terrenoMontado.getObjectByName("barranco-esculpido-jardim")?"esculpido":"base";
    tela.dataset.maquete=String(Boolean(terrenoMontado.getObjectByName("marco-modelado-da-maquete")));
    if((!mapa.campo&&sentinela)||carregando.has(mapa.bioma)||kit)return;
    const asset=BIOMAS_WILDDRAW.find(b=>b.id===mapa.bioma)?.asset;
    if(!asset)return;
    carregando.add(mapa.bioma);
    void arteOfflineWilddraw.carregar(asset+".glb").then(dados=>new GLTFLoader().parseAsync(dados,"/games-player/wilddraw/")).then(({scene})=>{
      if(morto){liberar(scene);return;}
      fontes.set(mapa.bioma,{fonte:scene,kit:lerKitDoBlender(scene,mapa.bioma)});
      for(const [id,origem] of fontes)if(fontes.size>4&&id!==mapa.bioma&&id!==terrenoAtivo?.bioma){
        liberar(origem.fonte);fontes.delete(id);carregando.delete(id);
      }
      if(terrenoAtivo?.bioma===mapa.bioma)atualizarArte?.();
    }).catch(()=>{carregando.delete(mapa.bioma); /* O terreno geométrico continua jogável se o kit não carregar. */ });
  }
  const pedrasParede=lote(dodeca,neutro,30), lagos=lote(disco,plano(p.luz,.43),16), lagoBorda=lote(anel,vagaLuz,16);
  const sombra=lote(disco,plano("#08121a",.38),128),simbolos=lote(pedra,neutro,400);
  const moedaGeo=new T.CylinderGeometry(1,1,.25,24).rotateX(Math.PI/2);geometrias.push(moedaGeo);
  const saqueBaus=lote(cubo,metal("#513c2a",.10,.08),MAX_DROP_EQUIPAMENTO_WILDDRAW*2),saqueFechos=lote(cubo,metal("#ffffff",.29,.65),MAX_DROP_EQUIPAMENTO_WILDDRAW*4),saqueGemas=lote(oct,neutroEmite,MAX_DROP_EQUIPAMENTO_WILDDRAW*2);
  const saqueMoedas=lote(moedaGeo,metal("#f9bd49",.16,.72),36),saqueAros=lote(anel,neutroEmite,24),saqueDiamantes=lote(oct,metal("#54ddf1",.24,.20),8);
  const coracaoForma=new T.Shape();coracaoForma.moveTo(0,-1);coracaoForma.bezierCurveTo(-1.65,.15,-1.12,1.4,0,.69);coracaoForma.bezierCurveTo(1.12,1.4,1.65,.15,0,-1);
  const coracaoGeo=new T.ExtrudeGeometry(coracaoForma,{depth:.34,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:2,steps:1,curveSegments:10});coracaoGeo.translate(0,0,-.17);geometrias.push(coracaoGeo);
  const saqueEquipHalo=lote(disco,plano("#ffffff",.28),MAX_DROP_EQUIPAMENTO_WILDDRAW),saqueEquipAro=lote(anel,plano("#ffffff",.82),MAX_DROP_EQUIPAMENTO_WILDDRAW),saqueEquipLuz=lote(oct,neutroEmite,MAX_DROP_EQUIPAMENTO_WILDDRAW*5),saqueEquipFeixe=lote(cubo,plano("#ffffff",.36),MAX_DROP_EQUIPAMENTO_WILDDRAW);
  const saqueHalo=lote(disco,plano("#ffffff",.13),64),saqueBrilho=lote(anel,plano("#ffffff",.55),64),saqueLuz=lote(oct,neutroEmite,144),saqueCoracoes=lote(coracaoGeo,metal("#ffffff",.32,.18),24),saqueFrascos=lote(esfera,metal("#ffffff",.18,.16),48),saqueTampas=lote(moedaGeo,metal("#ffffff",.12,.33),24),saqueRelevo=lote(oct,neutroEmite,36);
  const auraAros=lote(anel,plano("#ffffff",.49),32),auraRunas=lote(oct,neutroEmite,80),auraHalo=lote(disco,plano("#ffffff",.085),16);
  // Oito geometrias partilhadas, em lotes: o perfil é da criatura, não do material genérico.
  const mobAgulhaGeo=new T.ConeGeometry(1,2,5).rotateZ(-Math.PI/2),mobPetalaGeo=new T.IcosahedronGeometry(1,0);
  geometrias.push(mobAgulhaGeo,mobPetalaGeo);
  const projetilMobLotes={orb:lote(esfera,neutroEmite,1890),shard:lote(oct,neutroEmite,1890),disk:lote(moedaGeo,neutroEmite,1890),ring:lote(anel,neutroEmite,1890),needle:lote(mobAgulhaGeo,neutroEmite,1890),ribbon:lote(oct,neutroEmite,1890),block:lote(cubo,neutroEmite,1890),petal:lote(mobPetalaGeo,neutroEmite,1890)};
  const familiarLotes={esfera:lote(esfera,neutro,560),cubo:lote(cubo,neutro,560),cristal:lote(oct,neutro,560),asa:lote(mobPetalaGeo,neutro,560),cone:lote(mobAgulhaGeo,neutro,560)};
  const permanenteLotes={folha:lote(mobPetalaGeo,neutroEmite,100),cristal:lote(oct,neutroEmite,100),aro:lote(anel,plano("#ffffff",.65),48),gota:lote(esfera,neutroEmite,80),marca:lote(cubo,neutroEmite,64)};
  const familiarDisparo=lote(oct,neutroEmite,105),familiarRastro=lote(esfera,plano("#ffffff",.75),525),familiarImpacto=lote(anel,plano("#ffffff",.64),105);
  const membros=lote(esfera,neutro,380),brasões=lote(oct,neutroEmite,380),ameacas=lote(anel,neutroEmite,260);
  const avisoMobLinhas=lote(esfera,plano("#ffffff",.72),168);
  const taticasAros=lote(anel,plano("#ffffff",.66),100),taticasMarcas=lote(oct,neutroEmite,240),taticasFios=lote(esfera,plano("#ffffff",.60),80);
  const pulsos=lote(esfera,neutroEmite,320),efeitos=lote(anel,neutroEmite,240),quartzos=lote(oct,neutroEmite,1500),talismas=lote(oct,neutro,64),talismasAro=lote(anel,neutro,32),ecos=lote(anel,neutro,950),brisaFolhas=lote(oct,neutro,32),brisaNotas=lote(oct,neutroEmite,24),luzEstilhacos=lote(oct,neutro,1575),parPontas=lote(oct,neutro,1575),cometaCorpo=lote(dodeca,neutro,315),cometaAros=lote(anel,neutro,630),cometaCauda=lote(oct,neutroEmite,1575),perfuranteCristal=lote(oct,neutro,1890),perfuranteImpacto=lote(oct,neutroEmite,525),perfuranteAro=lote(anel,plano("#ffffff",.65),105),ramoFarpas=lote(oct,neutro,945),ramoSeiva=lote(oct,neutroEmite,945),fiosLinho=lote(esfera,neutro,840),fiosNos=lote(oct,neutroEmite,315),anistiaAros=lote(anel,plano("#ffffff",.67),210),anistiaFaixas=lote(oct,neutro,1260),fortunaFicha=lote(disco,neutro,16),fortunaEstrelas=lote(oct,neutroEmite,56),ventoFaixas=lote(esfera,plano("#ffffff",.6),1680),ventoFolhas=lote(oct,neutro,840),nutreFolhas=lote(oct,neutro,48),nutreSemente=lote(dodeca,neutro,8),orvalhoBase=lote(anel,neutro,16),orvalhoGotas=lote(oct,neutro,64),vasoCorpo=lote(dodeca,neutro,8),vasoTampa=lote(disco,neutro,16),vasoEssencia=lote(oct,neutroEmite,40),sedaFios=lote(esfera,plano("#ffffff",.65),64),sedaAros=lote(anel,plano("#ffffff",.55),16),estaseVidro=lote(oct,plano("#ffffff",.65),48),estaseAreia=lote(oct,neutro,48),estaseAro=lote(anel,neutro,24),colheitaEspigas=lote(oct,neutro,130),colheitaAro=lote(anel,neutro,13),seloBrasas=lote(oct,neutro,640),seloFaiscaRaios=lote(esfera,neutroEmite,1050),seloFaiscaPontos=lote(oct,neutroEmite,105),seloNevoaNuvens=lote(esfera,plano("#ffffff",.48),768),seloGeloCristais=lote(oct,neutro,640),seloGeloAros=lote(anel,plano("#ffffff",.55),128),corujasCorpo=lote(dodeca,neutro,224),corujasPenas=lote(oct,neutro,448),corujasOlhos=lote(esfera,neutroEmite,112),corujasOndas=lote(anel,plano("#ffffff",.55),315),ordemMedalhas=lote(dodeca,neutro,105),ordemRunas=lote(oct,neutro,420),ordemAro=lote(anel,neutro,105),luaVeraoAros=lote(anel,neutro,96),luaVeraoRaios=lote(oct,neutroEmite,384),luaVeraoImpacto=lote(oct,neutroEmite,735),guardaEntradaAco=lote(oct,neutro,1890),guardaEntradaAro=lote(anel,plano("#ffffff",.55),105),ponteAco=lote(oct,neutro,630),ponteRastro=lote(oct,plano("#ffffff",.62),630),suspiroAros=lote(anel,plano("#ffffff",.60),16),suspiroFagulhas=lote(oct,neutroEmite,32),forcaRocha=lote(dodeca,neutro,8),forcaFragmentos=lote(oct,neutroEmite,24),ritmoFolhas=lote(oct,neutro,16),ritmoMarcas=lote(oct,neutroEmite,16),calcadoMusgo=lote(dodeca,neutro,32),nectarVidaRubi=lote(oct,neutro,8),nectarVidaGotas=lote(oct,neutroEmite,32),gotaCura=lote(oct,neutro,8),gotaCuraAros=lote(anel,plano("#ffffff",.55),16),defesaPlacas=lote(oct,neutro,32),defesaFagulhas=lote(oct,neutroEmite,24),contraColossoCoroa=lote(oct,neutro,48),contraColossoTiros=lote(oct,neutro,24),horizonteMarcas=lote(anel,neutroEmite,32),impetoFitas=lote(oct,neutro,48),impetoFagulhas=lote(oct,neutroEmite,32),paredesLascas=lote(dodeca,neutro,630),paredesAro=lote(anel,plano("#ffffff",.55),105),costasSetas=lote(oct,neutro,945),costasRastro=lote(oct,neutro,945),passosCarvao=lote(disco,plano("#ffffff",.52),105),passosChamas=lote(oct,neutro,630),pulmaoAro=lote(anel,plano("#ffffff",.53),8),pulmaoFolhas=lote(oct,neutro,40),nectarCacadaGotas=lote(oct,neutro,40),rubraCorpo=lote(dodeca,neutro,112),rubraAsas=lote(oct,neutro,448),rubraChamas=lote(oct,neutro,525),douradaCorpo=lote(dodeca,neutro,112),douradaAsas=lote(oct,neutro,448),douradaRaios=lote(oct,neutro,630),violetaCorpo=lote(dodeca,neutro,112),violetaAsas=lote(esfera,neutro,448),violetaNuvens=lote(esfera,plano("#ffffff",.52),735),polarCorpo=lote(dodeca,neutro,112),polarAsas=lote(oct,neutro,448),polarCristais=lote(oct,neutro,630),salPenas=lote(oct,neutro,840),espiralCobre=lote(oct,neutro,1575),espiralAro=lote(anel,neutro,315),quietudeAro=lote(anel,plano("#ffffff",.55),8),quietudeMarcas=lote(oct,neutro,64),ambarGemas=lote(oct,neutro,48),cacadaTrofeus=lote(oct,neutro,64),acordoAro=lote(anel,plano("#ffffff",.6),8),acordoSelos=lote(oct,neutro,48),irmaAco=lote(oct,neutro,315),irmaRastro=lote(oct,neutroEmite,525),temperaFio=lote(oct,neutro,105),temperaEstrelas=lote(oct,neutroEmite,525),escritaRunas=lote(oct,neutroEmite,840),escritaLamina=lote(oct,neutro,315),luasRocha=lote(dodeca,neutro,192),luasCristal=lote(oct,neutro,768),luasAro=lote(anel,plano("#ffffff",.66),192),luasImpacto=lote(oct,neutro,1260),laminasAco=lote(oct,neutro,1470),laminasRastro=lote(oct,plano("#ffffff",.72),1050),laminasAro=lote(anel,plano("#ffffff",.58),210),quatroLuas=lote(dodeca,neutro,104),quatroSombras=lote(oct,neutro,104),quatroEstrelas=lote(oct,neutroEmite,420),orbPrismaPedras=lote(oct,neutro,104),orbPrismaArma=lote(anel,neutro,312),orbPrismaFX=lote(oct,neutroEmite,315),orbPrismaOnda=lote(anel,plano("#ffffff",.65),105),coroRunas=lote(oct,neutro,32),coroOndas=lote(anel,plano("#ffffff",.54),315),faroleiroMetal=lote(oct,neutro,336),faroleiroLuz=lote(oct,neutroEmite,735),faroleiroOndas=lote(anel,neutroEmite,105),invernoLancas=lote(oct,neutro,630),invernoCristais=lote(oct,plano("#ffffff",.78),640),invernoAros=lote(anel,plano("#ffffff",.65),128),fungoCapsulas=lote(dodeca,neutro,945),fungoEsporos=lote(oct,plano("#ffffff",.7),896),tormentaRaios=lote(esfera,neutroEmite,1260),tormentaPontas=lote(oct,neutroEmite,210),solarVidro=lote(oct,neutro,945),solarChamas=lote(oct,neutro,640),retornoBrasas=lote(oct,neutroEmite,160),retornoSelo=lote(anel,neutroEmite,8),retornoCarvao=lote(dodeca,neutro,8),silencioAro=lote(anel,plano("#ffffff",.46),8),silencioMarcas=lote(oct,neutro,144),silencioMobs=lote(anel,plano("#ffffff",.6),128),mareOndas=lote(anel,plano("#ffffff",.65),24),marePingos=lote(oct,neutroEmite,32),colibriAsas=lote(oct,neutro,48),colibriRastro=lote(oct,neutroEmite,40),fendaPulsos=lote(oct,plano("#ffffff",.82),1260),fendaRiscos=lote(oct,neutroEmite,735),haloAros=lote(anel,plano("#ffffff",.72),210),haloRaios=lote(oct,neutroEmite,1260),lequeSetas=lote(oct,neutro,945),lequeRastro=lote(oct,neutroEmite,945),bussolaSemente=lote(oct,neutro,945),bussolaRastro=lote(oct,neutroEmite,1260),janelaVento=lote(esfera,plano("#ffffff",.62),48),janelaClara=lote(oct,neutroEmite,24),vinculoElos=lote(anel,neutro,32),vinculoFragmentos=lote(oct,neutroEmite,32),folegoPedra=lote(dodeca,neutro,64),folegoPoeira=lote(dodeca,plano("#ffffff",.62),32),bigornaMetal=lote(oct,neutro,1260),bigornaFaiscas=lote(oct,neutroEmite,735),tramaFios=lote(esfera,neutroEmite,96),tramaLuas=lote(oct,neutroEmite,96),tramaChoques=lote(anel,neutroEmite,105),lanternaLaminas=lote(oct,neutro,840),lanternaRiscos=lote(oct,neutroEmite,525),regentes3d=lote(oct,neutro,336),regenteOndas=lote(anel,neutroEmite,105),umbralFacetas=lote(oct,plano("#ffffff",.8),48),umbralSelos=lote(anel,neutroEmite,16),raizesVida=lote(oct,neutro,128),meridianos=lote(esfera,neutroEmite,630),meridianoArcos=lote(anel,neutroEmite,945),erosaoPoeira=lote(oct,neutroEmite,96),erosaoAro=lote(anel,plano("#ffffff",.52),16);
  // Geometria compartilhada para centenas de flechas, sem criar um Mesh por projétil.
  const tuboFlecha=new T.CylinderGeometry(1,1,1,7).rotateZ(-Math.PI/2),
    pontaFlecha=new T.ConeGeometry(1,1,4).rotateZ(-Math.PI/2),tuboArco=new T.CylinderGeometry(1,1,1,7);
  geometrias.push(tuboFlecha,pontaFlecha,tuboArco);
  const haste=lote(tuboFlecha,metal("#d6b57a",.12,.22),315),
    ponteira=lote(pontaFlecha,metal("#ffffff",.30,.6),315),
    penasFlecha=lote(oct,neutro,630),
    trilhaFlecha=lote(tuboFlecha,plano("#ffffff",.26),945),
    arcoBrilho=lote(oct,neutroEmite,32),
    impactoFaisca=lote(pontaFlecha,neutroEmite,210),
    impactoOndas=lote(anel,plano("#ffffff",.34),210),
    impactoNucleo=lote(oct,metal("#ffffff",.62,.08),105);
  // Um pequeno grupo de lotes serve aos oito meteoros (em vez de duplicar malhas por poder).
  const meteorFogo=plano("#ffffff",.65);meteorFogo.blending=T.AdditiveBlending;
  const meteorPoeiraMat=plano("#ffffff",.23),meteorMarcaMat=plano("#ffffff",.46);
  const meteorNucleo=lote(dodeca,neutro,210),meteorCristal=lote(oct,neutro,210),
    meteorCentelha=lote(oct,neutroEmite,630),meteorRastro=lote(tuboArco,meteorFogo,945),
    meteorRastroCentro=lote(tuboArco,neutroEmite,420),meteorOnda=lote(anel,meteorFogo,210),
    meteorPoeira=lote(esfera,meteorPoeiraMat,420),meteorMarca=lote(disco,meteorMarcaMat,105);
  const sabreForma=new T.Shape();sabreForma.moveTo(.46,0);sabreForma.lineTo(.19,-.077);sabreForma.lineTo(-.29,-.06);sabreForma.lineTo(-.29,.06);sabreForma.lineTo(.19,.077);sabreForma.closePath();
  const sabreGeo=new T.ExtrudeGeometry(sabreForma,{depth:.04,bevelEnabled:true,bevelSize:.01,bevelThickness:.008,bevelSegments:1,steps:1});
  const foiceForma=new T.Shape();foiceForma.moveTo(-.17,-.055);foiceForma.quadraticCurveTo(.37,-.14,.46,.16);foiceForma.quadraticCurveTo(.24,.035,-.07,.08);foiceForma.lineTo(-.17,-.055);foiceForma.closePath();
  const foiceGeo=new T.ExtrudeGeometry(foiceForma,{depth:.035,bevelEnabled:false,steps:1});
  geometrias.push(sabreGeo,foiceGeo);
  const laminaVooMetal=lote(sabreGeo,metal("#ffffff",.12,.58),420),laminaVooFoice=lote(foiceGeo,metal("#ffffff",.14,.48),105),
    laminaVooPunho=lote(cubo,metal("#ffffff",.06,.26),840),laminaVooFio=lote(oct,neutroEmite,420),
    laminaVooRastro=lote(tuboArco,meteorFogo,1260),laminaVooCorte=lote(oct,meteorFogo,735),laminaVooCentelha=lote(oct,neutroEmite,525),
    laminaVooInvocacao=lote(anel,meteorFogo,105);
  const destaqueAros=lote(anel,neutroEmite,12),destaquePedras=lote(oct,neutroEmite,72);
  const dinâmicos=[destaqueAros,destaquePedras,avisoMobLinhas,taticasAros,taticasMarcas,taticasFios,...Object.values(permanenteLotes),...Object.values(familiarLotes),familiarDisparo,familiarRastro,familiarImpacto,...Object.values(projetilMobLotes),saqueBaus,saqueFechos,saqueGemas,saqueEquipHalo,saqueEquipAro,saqueEquipLuz,saqueEquipFeixe,saqueHalo,saqueBrilho,saqueLuz,saqueCoracoes,saqueFrascos,saqueTampas,saqueRelevo,auraAros,auraRunas,auraHalo,laminaVooMetal,laminaVooFoice,laminaVooPunho,laminaVooFio,laminaVooRastro,laminaVooCorte,laminaVooCentelha,laminaVooInvocacao,meteorNucleo,meteorCristal,meteorCentelha,meteorRastro,meteorRastroCentro,meteorOnda,meteorPoeira,meteorMarca,haste,ponteira,penasFlecha,trilhaFlecha,arcoBrilho,impactoFaisca,impactoOndas,impactoNucleo,saqueMoedas,saqueAros,saqueDiamantes,pedrasParede,lagos,lagoBorda,sombra,simbolos,membros,brasões,ameacas,pulsos,efeitos,quartzos,talismas,talismasAro,ecos,brisaFolhas,brisaNotas,luzEstilhacos,parPontas,cometaCorpo,cometaAros,cometaCauda,perfuranteCristal,perfuranteImpacto,perfuranteAro,ramoFarpas,ramoSeiva,fiosLinho,fiosNos,anistiaAros,anistiaFaixas,fortunaFicha,fortunaEstrelas,ventoFaixas,ventoFolhas,nutreFolhas,nutreSemente,orvalhoBase,orvalhoGotas,vasoCorpo,vasoTampa,vasoEssencia,sedaFios,sedaAros,estaseVidro,estaseAreia,estaseAro,colheitaEspigas,colheitaAro,seloBrasas,seloFaiscaRaios,seloFaiscaPontos,seloNevoaNuvens,seloGeloCristais,seloGeloAros,corujasCorpo,corujasPenas,corujasOlhos,corujasOndas,ordemMedalhas,ordemRunas,ordemAro,luaVeraoAros,luaVeraoRaios,luaVeraoImpacto,guardaEntradaAco,guardaEntradaAro,ponteAco,ponteRastro,suspiroAros,suspiroFagulhas,forcaRocha,forcaFragmentos,ritmoFolhas,ritmoMarcas,calcadoMusgo,nectarVidaRubi,nectarVidaGotas,gotaCura,gotaCuraAros,defesaPlacas,defesaFagulhas,contraColossoCoroa,contraColossoTiros,horizonteMarcas,impetoFitas,impetoFagulhas,paredesLascas,paredesAro,costasSetas,costasRastro,passosCarvao,passosChamas,pulmaoAro,pulmaoFolhas,nectarCacadaGotas,rubraCorpo,rubraAsas,rubraChamas,douradaCorpo,douradaAsas,douradaRaios,violetaCorpo,violetaAsas,violetaNuvens,polarCorpo,polarAsas,polarCristais,salPenas,espiralCobre,espiralAro,quietudeAro,quietudeMarcas,ambarGemas,cacadaTrofeus,acordoAro,acordoSelos,irmaAco,irmaRastro,temperaFio,temperaEstrelas,escritaRunas,escritaLamina,luasRocha,luasCristal,luasAro,luasImpacto,laminasAco,laminasRastro,laminasAro,quatroLuas,quatroSombras,quatroEstrelas,orbPrismaPedras,orbPrismaArma,orbPrismaFX,orbPrismaOnda,coroRunas,coroOndas,faroleiroMetal,faroleiroLuz,faroleiroOndas,invernoLancas,invernoCristais,invernoAros,fungoCapsulas,fungoEsporos,tormentaRaios,tormentaPontas,solarVidro,solarChamas,retornoBrasas,retornoSelo,retornoCarvao,silencioAro,silencioMarcas,silencioMobs,mareOndas,marePingos,colibriAsas,colibriRastro,fendaPulsos,fendaRiscos,haloAros,haloRaios,lequeSetas,lequeRastro,bussolaSemente,bussolaRastro,janelaVento,janelaClara,vinculoElos,vinculoFragmentos,folegoPedra,folegoPoeira,bigornaMetal,bigornaFaiscas,tramaFios,tramaLuas,tramaChoques,lanternaLaminas,lanternaRiscos,regentes3d,regenteOndas,umbralFacetas,umbralSelos,raizesVida,meridianos,meridianoArcos,erosaoPoeira,erosaoAro];
  let perdido=false,morto=false,w0=0,h0=0,q0=0;
  let mobsVisiveis:readonly number[]=[];
  const filaVfxFlecha=criarFilaVfxFlechaWilddraw(),filaVfxMeteoro=criarFilaVfxMeteoroWilddraw();let vfxFlecha=criarVfxFlechaEffekseerWilddraw(gl);
  function esconder(){tela.style.visibility="hidden";mobsVisiveis=[];vfxFlecha.limpar();}
  const perdeu=(e:Event)=>{e.preventDefault();perdido=true;esconder();vfxFlecha.destruir();filaVfxFlecha.limpar();filaVfxMeteoro.limpar();};const voltou=()=>{perdido=false;limparMapasJardim();chaveDoTerreno="";vfxFlecha=criarVfxFlechaEffekseerWilddraw(gl);};
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);

  const eixo=new T.Vector3(0,1,0),vet=new T.Vector3();
  // Uma peça de madeira ou corda realmente liga os pontos da curva, sem lacunas.
  function segmentoLote(o:T.InstancedMesh,x:number,y:number,z:number,tx:number,ty:number,tz:number,grossura:number,tom?:string,preciso=false){
    if(o.count>=o.instanceMatrix.count)return;
    const za=z+elevar(x,y)+elevarEfeito(x,y),zb=tz+elevar(tx,ty)+elevarEfeito(tx,ty),dx=tx-x,dy=ty-y,dz=zb-za,len=Math.hypot(dx,dy,dz);
    if(len<.0001)return;
    d.position.set((x+tx)/2,-(y+ty)/2,(za+zb)/2);
    d.quaternion.setFromUnitVectors(eixo,vet.set(dx/len,-dy/len,dz/len));
    d.scale.set(grossura,len*(preciso?.5:1.025),grossura);d.updateMatrix();
    const i=o.count++;o.setMatrixAt(i,d.matrix);if(tom)o.setColorAt(i,cor.set(tom));
  }
  const animacaoCombate=criarInterpoladorCombateWilddraw(),trajetosSentinela=cacheTrajetosSentinelaWilddraw();
  const mobCamada=criarMobsPartidaWilddraw(cena);
  const eliminados=new Map<number,{x:number;y:number;cor:string;t:number}>();
  let presentes=new Map<number,{x:number;y:number;cor:string}>(),passoAnterior=-1,andarAnterior=-1;
  function corMonstro(tipo:string){return tipo==="colosso"?"#8d4569":tipo==="vigia"?"#6c6090":tipo==="vesper"?"#43a49f":"#7b984f";}
  return {
    get mobsVisiveis(){return mobsVisiveis;},
    ajustarPrevia(zoom:number,x:number,y:number){if(zoomPrevia>1){
      zoomEnsaio=Math.max(1.4,Math.min(3,zoom));deslocamentoEnsaio={x,y};
      mobCamada.reiniciarPrevia();animacaoCombate.limpar();movimentos.clear();reacoes.clear();quedas.clear();tempoMovimento=undefined;presentes.clear();eliminados.clear();esconder();
    }},
    desenhar(e:EstadoLimiar,t:number,w:number,h:number,dpr:number,fx:readonly {impactoFlechaV1?:ImpactoFlechaWilddraw;golpeArma?:ArmaFantasiaWilddraw;danoContatoArma?:number;x:number;y:number;r:number;c:string;t:number;visual?:number;deX?:number;deY?:number;orbitaVisual?:number;laminaVisual?:number;laminaCores?:string[];criticoVisual?:boolean;impactoCritico?:number;efeitoVisual?:number;origemLamina?:{x:number;y:number};alvosLamina?:{x:number;y:number}[];familiar?:{tipo:number;origem:{x:number;y:number;z:number}};familiarPermanente?:FamiliarIdWilddraw}[],proprio=0,alfa=1,remota=false,derrotas?:RegistroDerrotasWilddraw,destaques:readonly DestaqueAtivoWilddraw[]=[],nivelMinimoFeedback=0,nivelDesempenho?:NivelDesempenhoWilddraw){
      if(perdido||morto||gl.getContext().isContextLost()||w<1||h<1){esconder();return false;}
      const q=nivelDesempenho===undefined?Math.min(1.45,dpr,Math.sqrt(1_130_000/(w*h))):resolucaoDesempenhoWilddraw(nivelDesempenho,w,h,dpr);
      if(tela.dataset.resolucaoDpr!==q.toFixed(3))tela.dataset.resolucaoDpr=q.toFixed(3);
      const mapa=mapaDaPartidaWilddraw(e),mudou=terrenoAtivo!==mapa;
      terrenoAtivo=mapa;torreAtiva=Boolean(mapa&&e.sentinela&&(!e.defesaSentinela||e.defesaSentinela.integridade>0));
      fracaoTorre=mapa&&e.sentinela?fracaoTorreVisualWilddraw(e.defesaSentinela,e.passo+Math.max(0,Math.min(1,alfa))):0;
      elevarEfeito=()=>0;trocarTerreno(Boolean(e.sentinela),e.jogadores.length,nivelDesempenho??1);
      const festival=resumoFestivalWilddraw(e);
      const chaveF=festival&&mapa?festival.id+":"+mapa.semente:"";
      if(chaveFestival!==chaveF){if(festivalMontado){terrenoMontado?.remove(festivalMontado);liberar(festivalMontado);festivalMontado=undefined;}chaveFestival=chaveF;
        if(festival&&mapa&&terrenoMontado){festivalMontado=montarFestivalWilddraw(mapa,festival.id);terrenoMontado.add(festivalMontado);}}
      if(festivalMontado&&festival)animarFestivalWilddraw(festivalMontado,t,festival.progresso.includes("apagada"));
      tela.dataset.festival=festival?.id??"";tela.dataset.marcosFestival=String(festivalMontado?.children.length??0);
      if(torreMontada){torreMontada.visible=fracaoTorre>.01;torreMontada.scale.y=Math.max(.001,fracaoTorre);}
      if(ruinaMontada)ruinaMontada.visible=!!e.sentinela&&!torreAtiva;
      tela.dataset.torreSentinela=String(torreAtiva);tela.dataset.torreColapsada=String(!!e.sentinela&&!torreAtiva);tela.dataset.alturaTorre=String(fracaoTorre*elevacaoSentinelaWilddraw());tela.dataset.orbitasTorre=String(torreAtiva?e.jogadores.filter(j=>j.hp>0).reduce((n,j)=>n+(j.órbitas?.length??0),0):0);
      if(mudou||tempoMovimento!==undefined&&t<tempoMovimento){filaVfxFlecha.limpar();filaVfxMeteoro.limpar();vfxFlecha.limpar();trajetosSentinela.limpar();movimentos.clear();reacoes.clear();quedas.clear();tempoMovimento=undefined;}
      const dtMovimento=tempoMovimento===undefined?1/60:Math.max(0,Math.min(.1,t-tempoMovimento));tempoMovimento=t;
      const nivelVfx=zoomPrevia>1?0:nivelDesempenho??1;vfxFlecha.preparar(nivelVfx);vfxFlecha.atualizar(nivelVfx,dtMovimento);
      if(mapa?.campo&&terrenoMontado&&e.objetosBiomaV1){if(!objetosMontados||chaveObjetos!==e.objetosBiomaV1.chave+"|"+(e.destruicaoV1?.estrutura?e.destruicaoV1.chave:"")){if(objetosMontados){terrenoMontado.remove(objetosMontados);liberar(objetosMontados);}objetosMontados=montarObjetosBiomaWilddraw(e,mapa);chaveObjetos=e.objetosBiomaV1.chave+"|"+(e.destruicaoV1?.estrutura?e.destruicaoV1.chave:"");terrenoMontado.add(objetosMontados);}animarObjetosBiomaWilddraw(objetosMontados,e,t,cam);}
      if(mapa?.campo&&terrenoMontado&&e.perigosCapitulo?.length){const chave=mapa.bioma+":"+mapa.semente+":"+e.perigosCapitulo.map(p=>[p.x,p.y,p.controle.x,p.controle.y].join(",")).join(";");if(!perigosMontados||chavePerigos!==chave){if(perigosMontados){terrenoMontado.remove(perigosMontados);liberar(perigosMontados);}perigosMontados=montarPerigosBiomaWilddraw(e,mapa);chavePerigos=chave;terrenoMontado.add(perigosMontados);}animarPerigosBiomaWilddraw(perigosMontados,e,t);}
      if(mapa?.campo&&terrenoMontado&&e.segredoCapituloV1){const s=e.segredoCapituloV1;if(!segredoMontado||chaveSegredo!==s.chave){if(segredoMontado){terrenoMontado.remove(segredoMontado);liberar(segredoMontado);}segredoMontado=montarSegredoBiomaWilddraw(e,mapa);chaveSegredo=s.chave;terrenoMontado.add(segredoMontado);}animarSegredoBiomaWilddraw(segredoMontado,s,t,cam);}
      if(mapa?.campo&&terrenoMontado&&e.acontecimentoV1){const a=e.acontecimentoV1,chaveEvento=`${a.chave}:${a.onda??0}`;if(!acontecimentoMontado||chaveAcontecimento!==chaveEvento){if(acontecimentoMontado){terrenoMontado.remove(acontecimentoMontado);liberar(acontecimentoMontado);}acontecimentoMontado=montarAcontecimentoBiomaWilddraw(e,mapa);chaveAcontecimento=chaveEvento;terrenoMontado.add(acontecimentoMontado);}animarAcontecimentoBiomaWilddraw(acontecimentoMontado,a,t);}
      if(mapa?.campo)animarCampoWilddraw(terrenoMontado,t,textoClimaWilddraw(e)?.intensidade??1);
      if(mudou)prepararVista();
      if(mudou||w0!==w||h0!==h||q0!==q){w0=w;h0=h;q0=q;gl.setPixelRatio(q);gl.setSize(w,h,false);}
      if(!fitMapa&&zoomPrevia<=1){const {boss,especial}=sinaisCameraWilddraw(e.jogadores[proprio],e.monstros,fx,destaques);zoomCamera=atualizarZoomCameraWilddraw(zoomCamera,lerCameraWilddraw(),boss,especial,dtMovimento);tela.dataset.zoomCamera=zoomCamera.toFixed(3);}
      enquadrar(w,h,e.jogadores[proprio]);
      const {passoVisual}=animacaoCombate.atualizar(e,t,alfa,remota);
      if(passoAnterior>e.passo||andarAnterior!==e.andar){presentes.clear();eliminados.clear();}
      if(passoAnterior!==e.passo){
        const novos=new Map(e.monstros.map(m=>[m.id,{x:m.x,y:m.y,cor:corMonstro(m.tipo)}]));
        for(const [id,m] of presentes)if(!novos.has(id)&&eliminados.size<28)eliminados.set(id,{...m,t});
        presentes=novos;passoAnterior=e.passo;andarAnterior=e.andar;
      }
      dinâmicos.forEach(o=>o.count=0);
      for(const b of e.barreiras){
        if(b.tipo==="lago"){
          inst(lagos,b.x,b.y,-.23,b.r,b.r,1);
          inst(lagoBorda,b.x,b.y,-.16,b.r,b.r,.14);
          for(let i=0;i<3;i++)inst(ameacas,b.x,b.y,-.10,b.r*(.25+(t*.21+i/3)%1*.62),b.r*(.25+(t*.21+i/3)%1*.62),.3,p.luz);
        }else{
          inst(sombra,b.x,b.y+.14,-.16,b.r,b.r*.83,1);
          for(let i=0;i<4;i++){
            const a=i*Math.PI/2+.61;
            inst(pedrasParede,b.x+Math.cos(a)*b.r*.39,b.y+Math.sin(a)*b.r*.39,-.025,b.r*.59,b.r*.53,.47,p.escuro,a*.61);
          }
          inst(brasões,b.x+.04,b.y-.11,.43,b.r*.30,b.r*.29,.31,p.luz,t*.31);
        }
      }
      const modelos=mobCamada.atualizar(e,t,(x,y)=>TRANSFORMACAO_WILDDRAW.piso+elevar(x,y),derrotas?.mobs);
      tela.dataset.mobsPlaceholder="0";tela.dataset.mobsPendentes=String(modelos.pendentes);tela.dataset.mobsFalhas=String(modelos.falhas);
      if(modelos.falhas>0){esconder();return false;}
      tela.dataset.reacoesMobs=String(modelos.reagindo);tela.dataset.mobs3d=String(modelos.vivos.size);tela.dataset.mobsMortos=String(modelos.mortos.size);tela.dataset.mobsChamadas=String(mobCamada.chamadas);
      const temSilencio=e.jogadores.some(j=>((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SILENCIO)!==0);
      const avisosMob=avisosAtaqueMobWilddraw(e,passoVisual);tela.dataset.avisosMob=String(avisosMob.length);for(const v of avisosMob)for(const l of linhasAvisoAtaqueWilddraw(v))segmentoLote(avisoMobLinhas,l.x,l.y,.055,l.tx,l.ty,.055,(v.linhas?.length ? .046 : .024)*v.op,v.cor,!!v.linhas);
      const sinaisTaticos=sinaisTaticosWilddraw(e,passoVisual);tela.dataset.esquadrao=String(sinaisTaticos.length);
      for(const v of sinaisTaticos){if(v.op<.06)continue;inst(taticasAros,v.x,v.y,.045,v.r,v.r*.86,.035*v.op,v.cor);
        if(v.destino)segmentoLote(taticasFios,v.x,v.y,.07,v.destino.x,v.destino.y,.07,.021*v.op,v.cor);
        if(v.reforco)for(let i=0;i<3;i++){const a=i*Math.PI*2/3+t*.65,r=v.r*.8;inst(taticasMarcas,v.x+Math.cos(a)*r,v.y+Math.sin(a)*r,.10,.035*(v.reforco==="velocidade"?1.3:1),.04,.055*(v.reforco==="forca"?1.4:1),v.cor,a);}
      }
      for(const m of e.monstros){
        if((m.invernoAte??0)>e.passo&&m.frio>e.passo){const q=poseInverno(t,m.id,m.invernoAte!-e.passo,m.tipo==="colosso"?.78:.34);inst(invernoAros,m.x,m.y,.035,q.r,q.r,.49,CORES_INVERNO.base,t);for(const k of q.cristais)inst(invernoCristais,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.h,k.cor,k.a);}
        if((m.esporosAte??0)>e.passo){const q=poseFungo(t,m.id,m.esporosAte!-e.passo);for(const k of q.esporos)inst(fungoEsporos,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.tam*1.3,CORES_FONGO.esporo,k.a);}
        if((m.seloGeloAte??0)>e.passo){const v=poseSeloGelo(t,m.id,m.seloGeloAte!-e.passo);inst(seloGeloAros,m.x,m.y,.06,v.raio,v.raio,.035,CORES_SELO_GELO.base);for(const k of v.cristais)inst(seloGeloCristais,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.altura,CORES_SELO_GELO.gelo,k.a);}
        if((m.seloNevoaAte??0)>e.passo)for(const k of poseSeloNevoa(t,m.id,m.seloNevoaAte!-e.passo))inst(seloNevoaNuvens,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam*1.6,k.tam,k.tam*.72,k.cor,k.a);
        if((m.seloBrasaAte??0)>e.passo)for(const k of poseSeloBrasa(t,m.id,m.seloBrasaAte!-e.passo))inst(seloBrasas,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam*.7,k.tam*.7,k.tam*2,k.cor,k.a);
        if((m.brasaSolarAte??0)>e.passo){const q=poseSolalto(t,m.id,m.brasaSolarAte!-e.passo);for(const k of q.chamas)inst(solarChamas,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam*.9,k.tam*.9,k.tam*2.4,CORES_SOLALTO.vidro,k.a);}
        if(temSilencio&&alvoSilenciado(m,e.jogadores,e.passo))inst(silencioMobs,m.x,m.y,.07,.31,.31,.55,CORES_SILENCIO.marca,t*.25);
        const col=m.tipo==="colosso"?1.84:m.tipo==="vigia"?1.25:m.tipo==="vesper"?.83:1;
        inst(sombra,m.x,m.y+.17,-.07,.43*col,.30*col,.8);
        // Um marcador discreto identifica a ameaça durante carregamento, nunca o mob geométrico antigo.
        if(!modelos.vivos.has(m.id)){inst(ameacas,m.x,m.y,.055,.40*col,.40*col,.38,"#d9b78b");continue;}
        const geloVisivel=m.frio>e.passo&&(zoomPrevia<=1||m.frio<90000);
        if(m.tipo==="colosso"||geloVisivel)inst(ameacas,m.x,m.y,.07,.79*col,.73*col,.65,geloVisivel?"#afe6ff":"#ff7d9d");

      }
      for(const [id,m] of eliminados){
        if(modelos.mortos.has(id)){eliminados.delete(id);continue;}
        const f=(t-m.t)/.43;
        if(f>=1){eliminados.delete(id);continue;}
        inst(efeitos,m.x,m.y,-.20,.31+f*.46,.30+f*.33,.45,p.ouro);
      }
      const contaFam=new Array<number>(8).fill(0),contaFamAtaque=new Array<number>(8).fill(0);
      for(const a of arqueiros.values())a.grupo.visible=false;
      for(const {arco} of arcosPorJogador.values())arco.grupo.visible=false;for(const {modelo} of armasPorJogador.values())modelo.grupo.visible=false;
      for(const {modelo} of permanentes.values())modelo.grupo.visible=false;
      const pintarPermanente=(v:PecaEfeitoFamiliarPermanente)=>{if(v.op>.05)inst(permanenteLotes[v.forma],v.x,v.y,v.z,v.sx*v.op,v.sy*v.op,v.sz*v.op,v.cor,-v.giro);};

      for(const j of e.jogadores){
        const x=j.x,y=j.y;elevarEfeito=elevarTorre;
        inst(sombra,x,y,-.29,.41,.33,1);elevarEfeito=()=>0;
        if(j.hp<=0){movimentos.delete(j.id);reacoes.delete(j.id);
          const a=arqueiro(j.id);a.grupo.visible=true;a.grupo.position.set(x,-y,elevar(x,y)+elevarTorre(x,y));let controleQueda=quedas.get(j.id);if(!controleQueda){controleQueda=criarQuedaAvatarWilddraw(biotipoDeAvatarWilddraw(avatares?.[j.id]));quedas.set(j.id,controleQueda);}const causa=derrotas?.jogadores.get(j.id),direcao=causa?direcaoQuedaLocalWilddraw(causa.dx,causa.dy,a.grupo.rotation.z):undefined,queda=controleQueda.atualizar({dt:dtMovimento,hp:j.hp,dirX:direcao?.x,dirY:direcao?.y,motivo:causa?.motivo});a.posar({f:0,z:0,andando:false,caido:true,semArco:true,queda,arco:{recuo:0,mao:-.16,nock:1,tensao:0,torso:0}});
          if(j.resgate>0){
            const k=Math.min(1,j.resgate/110),r=.38+Math.sin(t*6)*.06;
            inst(efeitos,x,y,-.03,r,r,.55,"#9af0bf");
            for(let n=0;n<8;n++){
              if(n/8>k)break;
              const a=n*Math.PI/4+t*2;
              inst(brasões,x+Math.cos(a)*r,y+Math.sin(a)*r,.2+k*.5,.055,.055,.12,"#ceffcd");
            }
          }
          continue;
        }
        quedas.delete(j.id);
        const auraCentro=torreAtiva&&e.defesaSentinela?e.defesaSentinela:j;const ax=auraCentro.x,ay=auraCentro.y;
        for(const [i,tipo] of estilosAuraWilddraw(j,passoVisual,e.modificadorOnda).entries()){
          const v=poseAuraWilddraw(tipo,t,j.id,.70+i*.22);
          if(i===0)inst(auraHalo,ax,ay,.035,v.raio*.84,v.raio*.84,1,v.cor);
          for(const k of v.aneis)inst(auraAros,ax,ay,k.z,k.raio,k.raio,.5*k.op,k.cor,v.giro);
          for(const k of v.marcas)inst(auraRunas,ax+k.x,ay+k.y,k.z,k.tam*.62,k.tam*.38,k.tam*1.45,k.cor,k.giro);
        }
        const caindo=(j.dashAte??0)>passoVisual;
        const mira=animacaoCombate.mira(j,t,passoVisual),mx=mira.x,my=mira.y,nx=-my,ny=mx,troca=amostrarTrocaArmaWilddraw(j,passoVisual),poseArco=troca.ativa?{...mira.arco,recuo:mira.arco.recuo-.13*troca.abaixar,torso:mira.arco.torso-.48*troca.abaixar,tensao:0,corda:0,nock:0,flash:0}:mira.arco;
        let controleMovimento=movimentos.get(j.id);if(!controleMovimento){controleMovimento=criarLocomocaoPartidaWilddraw();movimentos.set(j.id,controleMovimento);}
        const amostraMovimento=controleMovimento.atualizar({dt:dtMovimento,passo:e.passo,ator:j,correndo:caindo,fixo:!!e.sentinela,miraX:mx,miraY:my});
        let controleReacao=reacoes.get(j.id);if(!controleReacao){controleReacao=criarReacaoAvatarWilddraw();reacoes.set(j.id,controleReacao);}const reacao=controleReacao.atualizar({dt:dtMovimento,hp:j.hp,maxHp:j.teto});
        if(j.id===proprio){tela.dataset.locomocao=amostraMovimento.intensidade.toFixed(3);tela.dataset.passoAvatar=amostraMovimento.fase.toFixed(3);tela.dataset.passadaAvatar=amostraMovimento.pes.map(p=>p.elevacao.toFixed(3)).join(",");}
        const f=amostraMovimento.f,z=amostraMovimento.altura+(1-amostraMovimento.intensidade)*.006*Math.sin(t*2.5+j.id);
        const tiro=passoVisual-(j.sinal??0);
        const estalo=j.sinal&&tiro>=0&&tiro<12?Math.max(0,1-tiro/12)**1.6:0;
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_TRINDADE)!==0){
          for(const k of poseTrindade(t+j.id*.2,estalo,j.hp,j.teto)){const x0=x+Math.cos(k.a)*.66,y0=y+Math.sin(k.a)*.66;if(k.forma==="halo")inst(talismasAro,x0,y0,k.altura,k.size*1.5,k.size*1.5,.75,k.cor,t);else inst(talismas,x0,y0,k.altura,k.size*.74,k.size*.74,k.size*(k.forma==="lança"?2.3:1.5),k.cor,k.a);}
        }
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_EROSAO)!==0){const p=poseErosao(t+j.id*.2,passoVisual);inst(erosaoAro,x,y,.045,p.raio,p.raio,.65,CORES_EROSAO.contorno,t*.16);inst(erosaoAro,x,y,.05,p.pulso,p.pulso,.7,CORES_EROSAO.corrosao,-t*.35);for(const k of p.fragmentos)inst(erosaoPoeira,x+Math.cos(k.a)*k.raio,y+Math.sin(k.a)*k.raio,k.altura,k.tam,k.tam,k.tam*.7,CORES_EROSAO.centro,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RAIZ_ANCESTRAL)!==0){for(const k of poseRaizAncestral(t+j.id*.2,j.hp,j.teto)){for(const g of k.raizes)inst(raizesVida,x+Math.cos(g.ang)*g.r,y+Math.sin(g.ang)*g.r,.045,g.espessura*2.2,g.espessura,.055,"#8e6542",-g.ang);inst(raizesVida,x+Math.cos(k.a)*k.alcance*.75,y+Math.sin(k.a)*k.alcance*.75,k.altura,k.folha*.63,k.folha*.44,k.folha*1.4,k.cor,-k.a);}}
        const familiarPerm=familiarPermanente(j),vf=j.familiarPermanenteV1;
        if(familiarPerm&&vf){
          const q=posicaoFamiliarPermanenteWilddraw(j,passoVisual),idade=vf.sinal===undefined?Infinity:Math.max(0,(passoVisual-vf.sinal)/60),at=Math.max(0,1-idade/.58);
          const voa=vf.id==="familiar-coruja-geada"||vf.id==="familiar-raia-mare",dx=at>.01&&vf.alvoX!==undefined?vf.alvoX-q.x:j.movX??mx,dy=at>.01&&vf.alvoY!==undefined?vf.alvoY-q.y:j.movY??my;
          familiarPerm.grupo.visible=true;familiarPerm.grupo.position.set(q.x,-q.y,elevar(q.x,q.y)+elevarTorre(q.x,q.y)-.32+q.z-.10);
          familiarPerm.grupo.rotation.z=Math.atan2(-dy,dx);familiarPerm.animar({tempo:t+j.id*.17,andar:amostraMovimento.intensidade,ataque:at});
          if(!voa){elevarEfeito=elevarTorre;inst(sombra,q.x,q.y,-.29,.25,.19,.8);elevarEfeito=()=>0;}
        }
        elevarEfeito=elevarTorre;const estilosFam=j.visualFamiliares??(j.familiares?.length?estilosFamiliaresWilddraw(j.cartas,j.familiares.length):undefined);
        if(estilosFam)estilosFam.slice(0,7).forEach((tipo,i)=>{
          const v=poseFamiliarWilddraw(tipo,t,passoVisual,j.sinaisFamiliares?.[i],i,j.id);
          contaFam[v.tipo]+=v.partes.length;
          for(const k of v.partes)inst(familiarLotes[k.forma],x+v.x+k.x,y+v.y+k.y,v.z+k.z,k.sx,k.sy,k.sz,k.cor,-k.giro);
        });
        if(!estilosFam)for(let i=0,n=j.visualRegentes??indicesRegente(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseRegente(t,passoVisual,j.sinalRegente,i),x0=x+Math.cos(k.a)*k.r,y0=y+Math.sin(k.a)*k.r;inst(regentes3d,x0,y0,k.z,.22,.20,.33,CORES_REGENTE.prisma,t*.8);for(let b=0;b<3;b++){const q=t*.8+b*Math.PI*2/3;inst(regentes3d,x0+Math.cos(q)*.12,y0+Math.sin(q)*.12,k.z+.28,.055,.055,.14,CORES_REGENTE.coroa,q);}for(const a of k.asas)inst(regentes3d,x0+Math.cos(k.a+Math.PI/2)*a.lado*a.abertura,y0+Math.sin(k.a+Math.PI/2)*a.lado*a.abertura,k.z,.09,.18,.22,CORES_REGENTE.pulso,k.a);}
        elevarEfeito=()=>0;if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SILENCIO)!==0){const v=poseSilencio(t);inst(silencioAro,x,y,.045,v.raio,v.raio,.65,CORES_SILENCIO.aro,t*.08);for(const k of v.marcas)inst(silencioMarcas,x+Math.cos(k.a)*v.raio,y+Math.sin(k.a)*v.raio,k.z,k.tam*1.8,k.tam*.6,.045,CORES_SILENCIO.marca,-k.a);for(const k of v.bruma)inst(silencioMarcas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,.07,k.tam,k.tam,k.tam*.4,CORES_SILENCIO.bruma,t);}
        elevarEfeito=elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_RUBRA)return;const k=poseMariposaRubra(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;inst(rubraCorpo,cx,cy,k.z,.06,.12,.08,CORES_RUBRA.corpo,k.a);inst(rubraCorpo,cx,cy-.10,k.z+.025,.049,.049,.049,CORES_RUBRA.olho,k.a);for(const w of k.asas){inst(rubraAsas,cx+w.l*.13,cy-.03,k.z+w.z,w.abertura,.14,.035,CORES_RUBRA.asa,w.giro);inst(rubraAsas,cx+w.l*.11,cy+.09,k.z+w.z*.7,w.abertura*.72,.095,.032,CORES_RUBRA.borda,w.giro);inst(rubraAsas,cx+w.l*.21,cy+.04,k.z+w.z,.04,.10,.022,CORES_RUBRA.borda,w.giro);}});
        elevarEfeito=elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_DOURADA)return;const k=poseMariposaDourada(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;inst(douradaCorpo,cx,cy,k.z,.052,.145,.07,CORES_DOURADA.corpo,k.a);inst(douradaCorpo,cx,cy-.12,k.z+.04,.046,.046,.046,CORES_DOURADA.luz,k.a);for(const w of k.asas){inst(douradaAsas,cx+w.l*.16,cy-.06,k.z+w.z,w.abertura,.18,.032,CORES_DOURADA.asa,w.giro);inst(douradaAsas,cx+w.l*.12,cy+.10,k.z+w.z*.7,w.abertura*.55,.12,.031,CORES_DOURADA.asa,w.giro);inst(douradaAsas,cx+w.l*.16,cy-.06,k.z+w.z+.025,w.abertura*.82,.018,.012,CORES_DOURADA.nervo,w.giro);}});
        elevarEfeito=elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_VIOLETA)return;const k=poseMariposaVioleta(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;inst(violetaCorpo,cx,cy,k.z,.07,.115,.08,CORES_VIOLETA.corpo,k.a);inst(violetaCorpo,cx,cy-.10,k.z+.025,.05,.05,.05,CORES_VIOLETA.luz,k.a);for(const w of k.asas){inst(violetaAsas,cx+w.l*.14,cy-.05,k.z+w.z,w.abertura,.135,.038,CORES_VIOLETA.asa,w.giro);inst(violetaAsas,cx+w.l*.12,cy+.10,k.z+w.z*.6,w.abertura*.72,.11,.04,CORES_VIOLETA.asa,w.giro);inst(violetaAsas,cx+w.l*.19,cy-.05,k.z+w.z+.03,.05,.063,.02,CORES_VIOLETA.mancha,w.giro);}});
        elevarEfeito=elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_POLAR)return;const k=poseMariposaPolar(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;inst(polarCorpo,cx,cy,k.z,.05,.137,.068,CORES_POLAR.corpo,k.a);inst(polarCorpo,cx,cy-.11,k.z+.03,.043,.043,.043,CORES_POLAR.luz,k.a);for(const w of k.asas){inst(polarAsas,cx+w.l*.14,cy-.035,k.z+w.z,w.abertura,.11,.035,CORES_POLAR.asa,w.giro);inst(polarAsas,cx+w.l*.18,cy+.075,k.z+w.z*.7,w.abertura*.70,.07,.03,CORES_POLAR.nervo,w.giro);inst(polarAsas,cx+w.l*.22,cy+.015,k.z+w.z+.018,w.abertura*.48,.032,.024,CORES_POLAR.luz,w.giro);}});
        if(!estilosFam)for(let i=0,n=j.visualCorujas??indicesCoruja(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseCoruja(t,passoVisual,j.sinalCoruja,i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;inst(corujasCorpo,cx,cy,k.z,.135,.13,.19,CORES_CORUJA.pena,k.a);inst(corujasCorpo,cx,cy-.06,k.z+.16,.14,.12,.14,CORES_CORUJA.peito);inst(corujasCorpo,cx,cy-.105,k.z-.025,.095,.07,.14,CORES_CORUJA.peito);for(const w of k.asas){inst(corujasPenas,cx+w.l*.14,cy,k.z+w.z,w.larg,.09,.042,CORES_CORUJA.asa,w.giro);inst(corujasPenas,cx+w.l*.075,cy-.06,k.z+.28,.051,.045,.084,CORES_CORUJA.pena,w.giro);inst(corujasOlhos,cx+w.l*.064,cy-.14,k.z+.18,.044,.025,.045,CORES_CORUJA.olho);}inst(corujasPenas,cx,cy-.18,k.z+.115,.034,.059,.06,CORES_CORUJA.bico);}
        if(!estilosFam)for(let i=0,n=j.visualFaroleiros??indicesFaroleiro(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseFaroleiro(t,passoVisual,j.sinalFaroleiro,i),x0=x+Math.cos(k.a)*k.r,y0=y+Math.sin(k.a)*k.r;inst(faroleiroLuz,x0,y0,k.z,k.brilho,k.brilho,.22,CORES_FAROLEIRO.vidro,t);inst(faroleiroMetal,x0,y0,k.z+.21,.16,.16,.067,CORES_FAROLEIRO.metal,t);inst(faroleiroMetal,x0,y0,k.z-.2,.15,.15,.064,CORES_FAROLEIRO.metal,t);for(let b=0;b<4;b++){const a=t*.6+b*Math.PI/2;inst(faroleiroMetal,x0+Math.cos(a)*.12,y0+Math.sin(a)*.12,k.z,.03,.03,.19,CORES_FAROLEIRO.metal,a);}}
        elevarEfeito=()=>0;if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CORO)!==0){const v=poseCoro(t,passoVisual,j.sinalCoro);for(const k of v.marcas)inst(coroRunas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam*.55,k.tam*1.7,CORES_CORO.runa,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_ACORDO)!==0){const guia=e.ofertas[j.id]?.fonte==="ônus",v=poseAcordo(t,guia,estalo);inst(acordoAro,x,y,.04,v.raio,v.raio,.6*v.op,guia?CORES_ACORDO.guia:CORES_ACORDO.lacre,t);for(const k of v.marcas)inst(acordoSelos,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.altura,k.tam,k.tam*.75,k.tam*1.3,guia?CORES_ACORDO.guia:CORES_ACORDO.lacre,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CACADA)!==0){for(const g of poseCacada(t,passoVisual,j.bônusAbate??0,j.bônusAté??0)){const x0=x+Math.cos(g.a)*g.r,y0=y+Math.sin(g.a)*g.r;inst(cacadaTrofeus,x0,y0,g.z,g.tam*.7,g.tam*.75,g.tam*1.6,CORES_CACADA.trofeu,-g.a);inst(cacadaTrofeus,x0,y0,g.z+.07,g.tam*.45,g.tam*.42,g.tam,CORES_CACADA.aresta,-g.a);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_QUIETUDE)!==0&&!j.estáAndando){const q=poseQuietude(t,j.passoParado??0);inst(quietudeAro,x,y,.045,q.raio,q.raio,.6,CORES_QUIETUDE.fundo,t*.2);for(const g of q.marcas)inst(quietudeMarcas,x+Math.cos(g.a)*q.raio,y+Math.sin(g.a)*q.raio,g.z,g.tam*1.65,g.tam*.55,.045,CORES_QUIETUDE.luz,-g.a);}

        const frente=(d:number,l:number)=>({x:x+mx*d+nx*l,y:y+my*d+ny*l});
        const colibri=((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_COLIBRI)!==0,escalaCorpo=colibri?ESCALA_COLIBRI:1;const instCorpo=(...a:Parameters<typeof inst>)=>{a[1]=x+(a[1]-x)*escalaCorpo;a[2]=y+(a[2]-y)*escalaCorpo;a[3]=-.23+(a[3]+.23)*escalaCorpo;for(const i of [4,5,6] as const)a[i]*=escalaCorpo;const ant=elevarEfeito;elevarEfeito=elevarTorre;inst(...a);elevarEfeito=ant;};
        const dxMov=j.movX??mx,dyMov=j.movY??my;const trilha=(d:number,l:number)=>({x:x+dxMov*d-dyMov*l,y:y+dyMov*d+dxMov*l});
        const a=arqueiro(j.id);a.grupo.visible=true;a.grupo.position.set(x,-y,elevar(x,y)+elevarTorre(x,y)+.23*(escalaCorpo-1));a.grupo.rotation.z=Math.atan2(-my,mx);const tipoArma=armaFantasiaValida(troca.arma)&&troca.arma!=="arco"&&!e.tituloEvento?troca.arma:undefined,poseBase={f,z,andando:amostraMovimento.intensidade>.002,arco:poseArco,escala:escalaCorpo,movimento:amostraMovimento,reacao};const faseArma=tipoArma?amostrarAtaqueArmaWilddraw(tipoArma,j.armaAtaqueV1,passoVisual):undefined,armaPose=tipoArma&&faseArma?poseArmaJogavelWilddraw(tipoArma,poseBase,faseArma.fase,faseArma.impacto,troca.abaixar):undefined;a.posar(armaPose?{...poseBase,semArco:true,armaMaos:armaPose.maos}:poseBase);if(tipoArma&&armaPose){const modelo=armaDoJogador(j.id,tipoArma,a);modelo.grupo.visible=true;modelo.posar(armaPose);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FOLEGO_PEDRA)!==0){const v=poseFolegoPedra(t+j.id*.2,j.estáAndando,j.hp,j.teto,estalo);for(const lado of [-1,1]){const p=frente(-.035,lado*.25);instCorpo(folegoPedra,p.x,p.y,.56+z,v.largura,v.largura*.85,v.altura,CORES_PEDRA.placa,Math.atan2(-my,mx));instCorpo(folegoPedra,p.x,p.y,.64+z,v.largura*.76,v.largura*.78,v.altura*.42,CORES_PEDRA.borda,t*.08);}for(const g of v.poeira){const p=trilha(-g.dist,g.lado*.19);inst(folegoPoeira,p.x,p.y,g.z,g.tam,g.tam,g.tam*.7,CORES_PEDRA.poeira,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_VINCULO)!==0){const v=poseVinculo(t,j.estáAndando,estalo);for(const k of v.elos){const p=trilha(-k.atrás,k.l*.29);inst(vinculoElos,p.x,p.y,k.z,k.tam*.7,k.tam*1.15,.85,CORES_VINCULO.elo,k.giro);inst(vinculoElos,p.x-dxMov*.13,p.y-dyMov*.13,k.z-.05,k.tam*.58,k.tam,.65,CORES_VINCULO.quebra,k.giro+Math.PI/2);}for(const k of v.fragmentos){const p=trilha(-k.atrás,k.l*.34);inst(vinculoFragmentos,p.x,p.y,.28,k.tam,k.tam,k.tam*1.4,CORES_VINCULO.sopro,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_JANELA)!==0){const v=poseJanela(t,j.estáAndando,estalo);for(const k of v.vento){const p=trilha(-k.dist,k.lado*.26);inst(janelaVento,p.x,p.y,k.alt,k.larg,k.tam,k.tam*.8,CORES_JANELA.ar,Math.atan2(-dyMov,dxMov));}const arco=frente(.42,0);for(const k of v.clarão)inst(janelaClara,arco.x+Math.cos(k.a)*k.dist,arco.y+Math.sin(k.a)*k.dist,.52+z,k.tam,k.tam,k.tam*1.6,CORES_JANELA.cadencia,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_MARE)!==0){const molhado=e.barreiras.some(o=>o.tipo==="lago"&&Math.hypot(o.x-x,o.y-y)<o.r),v=poseMare(t,j.estáAndando,molhado);for(const k of v.ondas){const p=trilha(-k.dist,0);inst(mareOndas,p.x,p.y,.04,k.r,k.r,.65*k.op,CORES_MARE.agua,t);}for(const k of v.pingos){const p=trilha(-k.dist,k.l*.18);inst(marePingos,p.x,p.y,k.z,k.tam,k.tam,k.tam*1.7,CORES_MARE.espuma,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RETORNO)!==0){const v=poseRetorno(t,passoVisual,j.sinalRetorno,j.revives??0);if(v.reserva){const p=frente(-.30,.28);inst(retornoCarvao,p.x,p.y,.58+z,.115,.10,.14,CORES_RETORNO.carvao,t);inst(retornoBrasas,p.x,p.y,.65+z,.075,.068,.10,CORES_RETORNO.brasa,t);}if(v.ativo){inst(retornoSelo,x,y,.065,v.raio,v.raio,.6*v.op,CORES_RETORNO.brasa,t);for(const k of v.brasas)inst(retornoBrasas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.tam*1.8,CORES_RETORNO.luz,k.a);for(const k of v.asas){const p=frente(-.1,k.l*k.dist);inst(retornoBrasas,p.x,p.y,k.z,k.tam*.7,k.tam*2.2,k.tam*.6,CORES_RETORNO.brasa,k.l*.7+Math.atan2(-my,mx));}}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_AMBAR)!==0){const v=poseAmbar(t,passoVisual,j.sinalAmbar,j.cargasAmbar??0);if(v.joia>0){const p=frente(.205,0);instCorpo(ambarGemas,p.x,p.y,.44+z,v.joia*.65,v.joia*.65,v.joia*1.15,CORES_AMBAR.mel,t);}for(const g of v.gemas)inst(ambarGemas,x+Math.cos(g.a)*g.r,y+Math.sin(g.a)*g.r,g.z,g.tam,g.tam,g.tam*1.5,CORES_AMBAR.reflexo,g.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_IMPETO)!==0){const v=poseImpeto(t,passoVisual,j.frenesi,estalo);for(const k of v.fitas)inst(impetoFitas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*2,k.tam*.55,k.tam*.5,CORES_IMPETO.fita,-k.a+Math.PI/2);for(const k of v.fagulhas){const p=frente(k.d,k.l);inst(impetoFagulhas,p.x,p.y,.68,k.tam*1.7,k.tam,k.tam,CORES_IMPETO.ouro,t);}}
        {const v=poseNectarCacada(passoVisual,j.sinalNectarCacada,(j.nectarCacadaX??x)-x,(j.nectarCacadaY??y)-y);for(const k of v.gotas)inst(nectarCacadaGotas,x+k.x,y+k.y,k.z,k.tam*.8,k.tam*.8,k.tam*1.55,CORES_CACADA_NECTAR.seiva,t);}
        {const v=posePulmao(passoVisual,j.sinalPulmao);if(v.op>0){inst(pulmaoAro,x,y,.08,v.raio,v.raio,.035,CORES_PULMAO.seiva);for(const k of v.folhas)inst(pulmaoFolhas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*1.5,k.tam*.65,k.tam*.6,CORES_PULMAO.musgo,k.a);}}
        {const v=poseHorizonte(passoVisual,j.sinalHorizonte,j.forcaHorizonte);for(const k of v.marcas){const p=frente(k.d,0);inst(horizonteMarcas,p.x,p.y,.69,k.tam,k.larg,.025,CORES_HORIZONTE.ouro,t);}}
        {const v=poseContraColosso(passoVisual,j.sinalCuraColosso,j.sinalTiroColosso);for(const g of v.coroa)inst(contraColossoCoroa,x+Math.cos(g.a)*g.r,y+Math.sin(g.a)*g.r,g.z,g.tam*.6,g.tam*.6,g.tam*1.6,CORES_COLOSSO.bronze,g.a);for(const k of v.marcas){const p=frente(k.d,k.l);inst(contraColossoTiros,p.x,p.y,.68,k.tam*1.5,k.tam*.7,k.tam,CORES_COLOSSO.ferro,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_PULSO_DEFESA)!==0){const v=posePulsoDefesa(t,passoVisual,j.golpeAté,estalo);for(const k of v.placas){const cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;inst(defesaPlacas,cx,cy,k.z,k.tam*.8,k.tam*.6,k.tam*1.35,CORES_DEFESA.bronze,k.a);inst(defesaPlacas,cx,cy,k.z+.06,k.tam*.52,k.tam*.5,k.tam*.55,CORES_DEFESA.borda,k.a);}for(const k of v.fagulhas){const p=frente(k.d,k.l);inst(defesaFagulhas,p.x,p.y,.66,k.tam,k.tam,k.tam*1.6,CORES_DEFESA.brasa,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CALCADO_MUSGO)!==0)for(const k of poseCalcado(t,j.estáAndando)){const p=trilha(-k.d,k.l);inst(calcadoMusgo,p.x,p.y,.04,k.tam*1.6,k.tam*.8,k.tam*.4,k.cor,k.giro);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RITMO_FOLHA)!==0){const v=poseRitmoFolha(t,estalo),p=frente(v.d,v.l);inst(ritmoFolhas,p.x,p.y,v.z,v.comp,v.larg,.035,CORES_RITMO.folha,v.a);inst(ritmoFolhas,p.x,p.y,v.z+.025,v.comp*.8,.014,.013,CORES_RITMO.nervo,v.a);for(const k of v.marcas){const q=frente(k.d,k.l);inst(ritmoMarcas,q.x,q.y,v.z,k.tam,k.tam*.55,k.tam,CORES_RITMO.pulso,v.a);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FRAGMENTO_FORCA)!==0){const v=poseFragmentoForca(t,estalo),p=frente(v.d,0);inst(forcaRocha,p.x,p.y,v.z,v.r,v.r,v.r*1.3,CORES_FORCA.ferro,v.giro);for(const k of v.fragmentos){const q=frente(k.d,k.l);inst(forcaFragmentos,q.x,q.y,v.z,k.tam*1.6,k.tam,k.tam,CORES_FORCA.faísca,v.giro);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SUSPIRO)!==0){const v=poseSuspiro(t,j.hp,j.teto,estalo);for(const k of v.ondas)inst(suspiroAros,x,y,k.z,k.r,k.r,.035,CORES_SUSPIRO.brasa);for(const k of v.fagulhas){const p=frente(k.d,k.l);inst(suspiroFagulhas,p.x,p.y,.68,k.tam*1.8,k.tam,k.tam,CORES_SUSPIRO.luz,t);}}
        {const v=poseGotaCura(passoVisual,j.sinalGotaCura);if(v.op>0){inst(gotaCura,x,y,v.z,v.tam*.78,v.tam*.78,v.tam*1.6,CORES_GOTA_CURA.gota,t);for(const k of v.aros)inst(gotaCuraAros,x,y,k.z,k.r,k.r,.035,CORES_GOTA_CURA.aro);}}
        {const v=poseNectarVida(passoVisual,j.sinalNectarVida);if(v.op>0){inst(nectarVidaRubi,x,y,v.z,v.tam,v.tam,v.tam*1.35,CORES_NECTAR_VIDA.rubi,t*3);for(const k of v.gotas)inst(nectarVidaGotas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*.7,k.tam*.7,k.tam*1.7,CORES_NECTAR_VIDA.luz,k.a);}}
        {const v=poseEstase(t,passoVisual,j.estaseAte);for(const k of v.ampulhetas){const x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;inst(estaseVidro,x,y,k.z+k.tam,k.tam,k.tam,k.tam*1.1,CORES_ESTASE.vidro,k.a);inst(estaseVidro,x,y,k.z-k.tam,k.tam,k.tam,k.tam*1.1,CORES_ESTASE.vidro,k.a);inst(estaseAreia,x,y,k.z+k.tam,k.tam*.63,k.tam*.63,k.tam*v.areia,CORES_ESTASE.areia);inst(estaseAreia,x,y,k.z-k.tam,k.tam*.63,k.tam*.63,k.tam*(1-v.areia),CORES_ESTASE.areia);inst(estaseAro,x,y,k.z,k.tam*1.1,k.tam*1.1,.035,CORES_ESTASE.aro);}}
        {const v=poseSeda(t,passoVisual,j.sedaAte);if(v.op>0){inst(sedaAros,j.x,j.y,.1,v.aro,v.aro,.035,CORES_SEDA.trama);inst(sedaAros,j.x,j.y,.78,v.aro*.82,v.aro*.82,.035,CORES_SEDA.fio);for(const k of v.faixas)inst(sedaFios,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,.14*v.op,k.tam*.46,.36*v.op,CORES_SEDA.luz,-k.a+Math.PI/2);}}
        {const v=poseVaso(passoVisual,j.sinalVaso);if(v.op>0){const x=j.x+.55,y=j.y-.18;inst(vasoCorpo,x,y,v.z,v.corpo,v.corpo,v.corpo*1.45,CORES_VASO.barro,t);inst(vasoTampa,x,y,v.z+.15,v.tampa,v.tampa,.047,CORES_VASO.borda);inst(vasoTampa,x,y,v.z+.15+v.separacao,v.tampa,v.tampa,.05,CORES_VASO.borda,t);for(const k of v.essencia)inst(vasoEssencia,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.tam*1.5,CORES_VASO.essencia,k.a);}}
        {const v=poseOrvalho(passoVisual,j.sinalOrvalho);if(v.op>0){inst(orvalhoBase,j.x,j.y,.09,v.base,v.base,.07,CORES_ORVALHO.bronze);inst(orvalhoBase,j.x,j.y,.12,v.base*.74,v.base*.74,.04,CORES_ORVALHO.vidro);for(const k of v.gotas)inst(orvalhoGotas,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,k.tam*.8,k.tam*.8,k.tam*1.7,CORES_ORVALHO.agua,k.a);}}
        {const v=poseNutre(passoVisual,j.sinalNutre);for(const k of v.folhas)inst(nutreFolhas,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,k.tam*1.9,k.tam*.57,k.tam*.55,CORES_NUTRE.folha,-k.a);if(v.semente)inst(nutreSemente,j.x,j.y,v.semente.z,v.semente.tam,v.semente.tam,v.semente.tam*.8,CORES_NUTRE.semente,t);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FORTUNA)!==0){const v=poseFortuna(t,passoVisual,j.sinalFortuna),x=j.x+Math.cos(v.a)*v.r,y=j.y+Math.sin(v.a)*v.r;inst(fortunaFicha,x,y,v.z,v.largura,.14,.055,CORES_FORTUNA.latão,t*2.1);inst(fortunaEstrelas,x,y,v.z+.048,v.largura*.55,.055,.035,CORES_FORTUNA.relevo,t*2.1);for(const k of v.estrelas)inst(fortunaEstrelas,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,.45,k.tam,k.tam,k.tam*1.5,CORES_FORTUNA.luz,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_BRISA)!==0){const v=poseBrisa(t,j.estáAndando,estalo);for(const k of v.folhas){const p=trilha(-k.d,k.l*.22);inst(brisaFolhas,p.x,p.y,k.z,k.tam*1.8,k.tam*.58,k.tam*.5,CORES_BRISA.folha,k.giro);}for(const k of v.notas){const p=frente(.40+k.d,Math.sin(k.a)*.27);inst(brisaNotas,p.x,p.y,.48+z,k.tam,k.tam,k.tam*1.8,CORES_BRISA.compasso,k.a);}}
        // A fase de largada libera a corda, a mão acompanha o disparo e recupera a pegada.
        // Todas as amostras são contínuas; o sinal da simulação continua sendo o instante do disparo.
        elevarEfeito=elevarTorre;const pegada=.46+poseArco.recuo,alturaA=.58+z+poseArco.torso*.32;
        if(!tipoArma)arcoDoJogador(j.id,a,troca.reserva).atualizar({pegada,altura:alturaA,tensao:poseArco.tensao,corda:poseArco.corda,nock:poseArco.nock});
        if(!tipoArma&&poseArco.flash>.025){
          const aa=Math.atan2(j.miraY??0,j.miraX??1),ux=Math.cos(aa),uy=Math.sin(aa),s=poseArco.flash;
          inst(arcoBrilho,x+ux*.54,y+uy*.54,.67,.14*s,.095*s,.095*s,"#fff1b4",-aa);
          for(const lado of [-1,1])inst(arcoBrilho,x+ux*(.54+.20*(1-s))-uy*lado*.11*(1-s),y+uy*(.54+.20*(1-s))+ux*lado*.11*(1-s),.66,.075*s,.035*s,.035*s,"#ffe09e",-aa);
        }
        if(colibri){const v=poseColibri(t,j.estáAndando,((j.dashAte??0)>0&&passoVisual-j.dashAte<14)||(j.sinalEsquiva!==undefined&&passoVisual-j.sinalEsquiva<16));for(const k of v.asas){const p=frente(-k.atrás,k.l*k.dist);instCorpo(colibriAsas,p.x,p.y,k.z+z,k.tam*.7,k.tam*1.7,k.tam*.5,k.l===1?CORES_COLIBRI.asa:CORES_COLIBRI.pena,k.giro+Math.atan2(-my,mx));}for(const k of v.rastro){const p=trilha(-k.dist,0);inst(colibriRastro,p.x,p.y,.36,k.tam*1.6,k.tam,k.tam,CORES_COLIBRI.brilho,t);}}
        elevarEfeito=()=>0;if(caindo)inst(efeitos,x,y,-.19,.55,.49,.24,"#c8f5e2");
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_UMBRAL)!==0){const fs=poseUmbral(t,j.escudo,passoVisual,j.sinalEscudo);for(const k of fs)inst(umbralFacetas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*.8,k.tam*.57,k.tam*1.9,k.cor,-k.a);if(j.escudo>0)inst(umbralSelos,x,y,.03,.72,.72,.45,CORES_UMBRAL.selo,t);}
        elevarEfeito=()=>0;
        const layoutOrb=layoutOrbitaDoJogadorWilddraw({...j,órbitas:j.órbitas??[]},e.jogadores,e.defesaSentinela),
          centroLocal=(i:number)=>{const q=posicaoOrbitaDoJogadorWilddraw(passoVisual,i,j,e.jogadores,e.defesaSentinela);return {...q,x:q.x-x,y:q.y-y};};
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_LUA_VERAO)!==0)(j.órbitas??[]).forEach((_,i)=>{const v={...poseLuaVerao(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};inst(luaVeraoAros,x+v.x,y+v.y,v.z,v.aro,v.aro,.035,CORES_LUA_VERAO.ouro,t);for(const g of v.raios)inst(luaVeraoRaios,x+v.x+Math.cos(g.a)*g.r,y+v.y+Math.sin(g.a)*g.r,v.z,g.tam*1.8,g.tam,g.tam,CORES_LUA_VERAO.solar,g.a);});
        const estilosOrb=j.visualOrbitas??estilosOrbitasWilddraw(j.cartas,j.órbitas?.length??0);if(estilosOrb)estilosOrb.forEach((est,i)=>{if(est===ESTILO_QUATRO_LUAS){const q={...poseQuatroLuas(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};inst(quatroLuas,x+q.x,y+q.y,q.z,q.contorno,q.contorno,.17,CORES_QUATRO_LUAS.prata,q.fase);inst(quatroSombras,x+q.x+q.marca.x,y+q.y+q.marca.y,q.z+.105,.12,.115,.07,CORES_QUATRO_LUAS.sombra,q.fase);return;}if(est===ESTILO_AMBAR){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaAmbar(t+i))inst(g.forma==="rocha"?luasRocha:g.forma==="aro"?luasAro:luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_JACARANDA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaJacaranda(t+i))inst(g.forma==="rocha"?luasRocha:g.forma==="aro"?luasAro:luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_GEADA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaGeada(t+i))inst(g.forma==="rocha"?luasRocha:g.forma==="aro"?luasAro:luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_SALVIA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaSalvia(t+i))inst(g.forma==="rocha"?luasRocha:g.forma==="aro"?luasAro:luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_FERRUGEM){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of ferrugem(t+i))inst(g.forma==="rocha"?luasRocha:g.forma==="aro"?luasAro:luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est!==ESTILO_ORBITA_PRISMA)return;const p={...poseOrbPrisma(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};inst(orbPrismaPedras,x+p.x,y+p.y,p.z,.16,.15,.22,CORES_ORBPRISMA.cristal,p.giro);for(let a=0;a<3;a++)inst(orbPrismaArma,x+p.x,y+p.y,p.z+.045*a,p.aro*.96,p.aro*.65,.48,CORES_ORBPRISMA.metal,p.giro+a*Math.PI/3);});
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_TRAMA)!==0){const v=poseTrama(passoVisual,layoutOrb.total,t),escalaOrb=layoutOrb.raio/RAIO_ORBITA_WILDDRAW;for(const [n,g] of v.fios.entries())if(layoutOrb.total<=2||n>=layoutOrb.indiceBase&&n<layoutOrb.indiceBase+j.órbitas.length)inst(tramaFios,layoutOrb.x+g.x*escalaOrb,layoutOrb.y+g.y*escalaOrb,layoutOrb.altura,g.len*.53*escalaOrb,g.g,g.g,CORES_TRAMA.fio,-g.a);j.órbitas.forEach((f,i)=>{if(estilosOrb?.[i])return;const p=centroLocal(i);inst(tramaLuas,x+p.x,y+p.y,p.z,v.pulso,v.pulso,.14,f==="prisma"?CORES_TRAMA.nucleo:f==="cura"?"#94f1b4":COR_EL[f],t);});}
        else (j.órbitas??[]).forEach((f,i)=>{if(estilosOrb?.[i])return;
          const centro=centroLocal(i);
          inst(brasões,x+centro.x,y+centro.y,centro.z,.145,.145,.135,f==="prisma"?"#ffe5a3":f==="cura"?"#94f1b4":COR_EL[f],t*1.5);
        });
      }
      elevarEfeito=()=>0;const idsTrajeto=new Set<number>();const vfx=orcamentoVfxWilddraw(e.pulsos.length,e.monstros.length,fx.length,e.jogadores.length,nivelMinimoFeedback),densidadeRastro=nivelRastroWilddraw(vfx.rastro);
      for(const original of e.pulsos){
        const vista=animacaoCombate.projetil(original.id);
        const p0=vista?{...original,id:vista.idVisual,x:vista.x,y:vista.y}:original;
        const idTrajeto=vista?.idVisual??original.id,centroTorre=terrenoAtivo?.centro;
        const trajeto=torreAtiva&&!p0.inimigo&&centroTorre?trajetosSentinela.amostrar(idTrajeto,original,centroTorre,e.jogadores,e.monstros,elevar,elevacaoSentinelaWilddraw()):!p0.inimigo?trajetosSentinela.ler(idTrajeto):undefined;
        if(trajeto)idsTrajeto.add(idTrajeto);
        const pitch=trajeto?amostraTrajetoSentinelaWilddraw(trajeto,p0.x,p0.y).pitch:0;
        elevarEfeito=trajeto?(x,y)=>amostraTrajetoSentinelaWilddraw(trajeto,x,y).z-elevar(x,y):()=>0;
        const a=Math.atan2(-p0.vy,p0.vx),c=p0.inimigo?"#fd93a0":p0.elementos[0]?COR_EL[p0.elementos[0]]:"#fce5a2";
        const ux=Math.cos(a),uy=-Math.sin(a),vel=Math.hypot(p0.vx,p0.vy);
        const perfil=perfilRastroWilddraw(vel,(vista?.dist??0)/Math.max(.0001,vel),p0.inimigo,!!p0.visual);
        if(p0.familiarPermanente){for(const v of poseProjetilFamiliarPermanenteWilddraw(p0.familiarPermanente,p0,perfil.dist,t))pintarPermanente(v);continue;}
        const estiloMob=p0.inimigo?poseProjetilMobWilddraw(p0.projetilMob,t,p0.id,p0.r):undefined;
        if(estiloMob){
          for(const k of estiloMob.pecas)if(k.op>.1){
            // Posições relativas à trajetória real, sem antecipar o movimento autoritativo.
            const fade=Math.max(.4,k.op),frente=k.frente<0?Math.max(k.frente,-Math.max(.04,perfil.dist)):k.frente;
            inst(projetilMobLotes[k.forma],p0.x+ux*frente-uy*k.lado,p0.y+uy*frente+ux*k.lado,k.z,k.sx*fade,k.sy*fade,k.sz*fade,k.cor,a+k.giro,k.forma==="disk"?.35:0,k.forma==="ring"?Math.PI*.25:0);
          }
          continue;
        }
        // Rastro curto e afilado, limitado à parte efetivamente percorrida e reiniciado no ricochete.
        const inicio=Math.min(perfil.dist,.18),comprimento=Math.max(0,perfil.dist-inicio);
        for(let i=0;i<densidadeRastro&&comprimento>.045;i++){
          const f=(i+.5)/densidadeRastro,tam=comprimento/densidadeRastro,dist=inicio+f*comprimento,gross=perfil.largura*(1-f)*(.65+.35*Math.sin(t*14+p0.id));
          inst(trilhaFlecha,p0.x-ux*dist,p0.y-uy*dist,perfil.altura,tam*1.04,Math.max(.009,gross),Math.max(.009,gross*.62),c,a,0,0,pitch);
        }
        if(!p0.inimigo&&((p0.visual??0)&PODER_LEQUE)!==0){const v=poseLeque(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(lequeSetas,p0.x,p0.y,.66,.25,.075,.068,CORES_LEQUE.nucleo,a);for(const k of v.asas)inst(lequeSetas,p0.x-ux*.11-uy*k.l*v.abertura,p0.y-uy*.11+ux*k.l*v.abertura,.66,.22,.065,.05,CORES_LEQUE.asa,a+k.giro);for(const k of v.rastro)inst(lequeRastro,p0.x-ux*k.d,p0.y-uy*k.d,.65,k.tam*2,k.tam,k.tam,CORES_LEQUE.rastro,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_FENDA)!==0){const v=poseFenda(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(fendaPulsos,p0.x,p0.y,.68,.27,v.raio,v.raio*.85,CORES_FENDA.nucleo,a);for(const k of v.riscos)inst(fendaPulsos,p0.x-ux*k.d,p0.y-uy*k.d,.67,k.tam*2.5,k.tam,k.tam,CORES_FENDA.borda,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_SOLALTO)!==0&&p0.elementos.includes("brasa")){const v=poseSolalto(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(solarVidro,p0.x,p0.y,.68,.20,.15,.15,CORES_SOLALTO.vidro,a+v.giro);inst(solarVidro,p0.x+ux*.07,p0.y+uy*.07,.69,.13*v.brilho,.11,.115,CORES_SOLALTO.nucleo,a);inst(solarVidro,p0.x-ux*.23,p0.y-uy*.23,.67,.20,.065,.065,CORES_SOLALTO.borda,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_FONGO)!==0&&p0.elementos.includes("névoa")){const v=poseFungo(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(fungoCapsulas,p0.x,p0.y,.67,v.capa*1.35,v.capa,v.capa*.75,CORES_FONGO.capa,a);inst(fungoCapsulas,p0.x-ux*.13,p0.y-uy*.13,.64,.11,.08,.065,CORES_FONGO.micelio,a);inst(fungoCapsulas,p0.x-ux*.25,p0.y-uy*.25,.64,.06,.06,.065,CORES_FONGO.esporo,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_INVERNO)!==0&&p0.elementos.includes("gelo")){const v=poseInverno(t,p0.id,108),ux=Math.cos(a),uy=-Math.sin(a);inst(invernoLancas,p0.x+ux*.08,p0.y+uy*.08,.68,.33,v.brilho,v.brilho,CORES_INVERNO.gelo,a);inst(invernoLancas,p0.x-ux*.22,p0.y-uy*.22,.65,.15,.075,.07,CORES_INVERNO.cristal,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_ESPIRAL_CURTA)!==0){const v=poseEspiral(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(espiralAro,p0.x,p0.y,.67,v.pulso,v.pulso,.6,CORES_ESPIRAL.anel,a);for(const k of v.helice)inst(espiralCobre,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,k.z,k.tam*1.8,k.tam,k.tam,CORES_ESPIRAL.cobre,a+k.l);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_REFLEXO_COSTAS)!==0){const v=poseReflexoCostas(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(costasSetas,p0.x,p0.y,.66,v.comp,v.larg,v.larg*.7,CORES_COSTAS.obsidiana,a);for(const k of v.aletas)inst(costasSetas,p0.x-uy*k.l-ux*.1,p0.y+ux*k.l-uy*.1,.66,.13,.035,.03,CORES_COSTAS.prata,a+k.giro);for(const k of v.rastro)inst(costasRastro,p0.x-ux*k.d,p0.y-uy*k.d,.65,k.tam*1.7,k.tam,k.tam,CORES_COSTAS.rastro,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_RAMO)!==0){const v=poseRamo(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(ramoFarpas,p0.x,p0.y,.66,v.farpa,.075,.055,CORES_RAMO.madeira,a+v.giro);for(const k of v.lascas)inst(ramoFarpas,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.66,.11,.041,.035,CORES_RAMO.casca,a+k.giro);for(const k of v.seiva)inst(ramoSeiva,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.65,k.tam*1.4,k.tam,k.tam,CORES_RAMO.seiva,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_PERFURANTE)!==0){const v=posePerfurante(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(perfuranteCristal,p0.x,p0.y,.68,.37,v.nucleo,v.nucleo,CORES_PERFURANTE.ponta,a);for(const k of v.facetas)inst(perfuranteCristal,p0.x-uy*k.l,p0.y+ux*k.l,k.z,.19,.046,.034,CORES_PERFURANTE.base,a+k.giro);for(const k of v.rastro)inst(perfuranteCristal,p0.x-ux*k.d,p0.y-uy*k.d,.66,k.tam*2,k.tam,k.tam,CORES_PERFURANTE.corte,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_COMETA)!==0){const v=poseCometa(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(cometaCorpo,p0.x,p0.y,.67,v.raio*1.38,v.raio,v.raio,CORES_COMETA.pedra,a+t*2);for(const k of v.aneis)inst(cometaAros,p0.x+ux*k.d,p0.y+uy*k.d,.68,k.r,k.r,.09,CORES_COMETA.cobre,k.giro+a);for(const k of v.cauda)inst(cometaCauda,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.66,k.tam*1.8,k.tam,k.tam,CORES_COMETA.incandescente,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_PAR_PONTAS)!==0){const v=poseParPontas(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);for(const k of v.pontas)inst(parPontas,p0.x+ux*k.d-uy*k.l,p0.y+uy*k.d+ux*k.l,.66,k.comp,k.larg,k.larg*.7,k.cor,a+k.giro);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_LUZ_ESTILHACADA)!==0){const v=poseLuzEstilhacada(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(luzEstilhacos,p0.x,p0.y,.67,.23,v.núcleo,v.núcleo*.8,CORES_LUZ_ESTILHACADA.prisma,a);for(const k of v.fragmentos)inst(luzEstilhacos,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.66,k.tam*2,k.tam,k.tam,CORES_LUZ_ESTILHACADA.sombra,a+k.giro);}
        const eco=!p0.inimigo&&((p0.visual??0)&PODER_ECO)!==0;
        if(eco){const v=poseEco(t,p0.id);for(const k of v.rastro)inst(ecos,p0.x-Math.cos(a)*k.dist,p0.y+Math.sin(a)*k.dist,.64,k.raio,k.raio,.38,COR_ECO,a);inst(ecos,p0.x,p0.y,.66,.15+v.pulso*.04,.10,.5,COR_ECO,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_BUSSOLA)!==0){const v=poseBussola(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(bussolaSemente,p0.x,p0.y,.67,.22,v.casca,v.casca*.76,CORES_BUSSOLA.semente,a+v.giro);for(const k of v.nervos)inst(bussolaSemente,p0.x-ux*k.dist-uy*k.desvio,p0.y-uy*k.dist+ux*k.desvio,.69,.12,.035,.045,CORES_BUSSOLA.nervo,a+k.l*.35);for(const k of v.rastro)inst(bussolaRastro,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.65,k.tam*1.8,k.tam,k.tam,CORES_BUSSOLA.rastro,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_BIGORNA)!==0){const v=poseBigorna(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);inst(bigornaMetal,p0.x+ux*.11,p0.y+uy*.11,.66,.25,.13,.12,CORES_BIGORNA.metal,a);inst(bigornaMetal,p0.x+ux*.24,p0.y+uy*.24,.66,.14,v.brilho,v.brilho*.7,CORES_BIGORNA.aresta,a);for(const k of v.rebites)inst(bigornaMetal,p0.x-ux*k.d,p0.y-uy*k.d,k.z,.045,.075,.05,CORES_BIGORNA.rebite,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_MERIDIANO)!==0){const v=poseMeridiano(t,p0.id,p0.dono>=0?Math.hypot(p0.x-p0.sx,p0.y-p0.sy):undefined),ux=Math.cos(a),uy=-Math.sin(a),x0=p0.x-ux*v.comp*.5,y0=p0.y-uy*v.comp*.5;inst(meridianos,x0,y0,.66,v.comp*.55,v.largura,v.largura,CORES_MERIDIANO.borda,a);inst(meridianos,x0,y0,.67,v.comp*.55,v.nucleo,v.nucleo,CORES_MERIDIANO.nucleo,a);for(const k of v.arcos)inst(meridianoArcos,p0.x-ux*k.dist,p0.y-uy*k.dist,.64,k.raio*.74,k.raio,.55,CORES_MERIDIANO.arco,a);if(((p0.visual??0)&PODER_QUARTZO)===0)continue;}
        if(((p0.visual??0)&PODER_QUARTZO)!==0&&!p0.inimigo){
          const pose=poseQuartzo(t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);
          inst(quartzos,p0.x+ux*.08,p0.y+uy*.08,.68,.30*pose.brilho,.102,.105,p0.elementos[0]?c:CORES_QUARTZO.luz,a+pose.torcao);
          inst(quartzos,p0.x-ux*.11,p0.y-uy*.11,.64,.22,.071,.077,CORES_QUARTZO.sombra,a);
          for(const k of pose.cauda)inst(quartzos,p0.x-ux*k.dist-uy*k.desvio,p0.y-uy*k.dist+ux*k.desvio,.63,k.largura*1.8,k.largura,k.largura,CORES_QUARTZO.ouro,a);
          continue;
        }

        if(!p0.inimigo&&(((p0.visual??0)&(PODER_BIGORNA|PODER_BUSSOLA|PODER_LEQUE|PODER_FENDA|PODER_LUZ_ESTILHACADA|PODER_PAR_PONTAS|PODER_COMETA|PODER_PERFURANTE|PODER_RAMO|PODER_REFLEXO_COSTAS))!==0||(((p0.visual??0)&PODER_SOLALTO)!==0&&p0.elementos.includes("brasa"))||(((p0.visual??0)&PODER_FONGO)!==0&&p0.elementos.includes("névoa"))||(((p0.visual??0)&PODER_INVERNO)!==0&&p0.elementos.includes("gelo"))))continue;
        if(p0.inimigo)inst(pulsos,p0.x,p0.y,.66,(p0.r??.12)*1.35,p0.r??.12,.10,c,a);
         else if(p0.armaV1&&p0.armaV1!=="arco"&&p0.armaV1!=="besta"){const tipo=perfilArmaWilddraw(p0.armaV1);if(tipo.classe==="magia"){const cor=p0.elementos[0]?c:p0.armaV1==="varinha"?"#c7a7f4":"#9de9ff";inst(pulsos,p0.x,p0.y,.67,.19,.15,.14,cor,a);inst(efeitos,p0.x,p0.y,.67,.20,.20,.055,cor,a+t*2);}else if(p0.armaV1==="funda"){inst(cometaCorpo,p0.x,p0.y,.65,.17,.14,.13,"#a5a49b",a+t*6);}else{inst(ponteira,p0.x,p0.y,.66,.35,.095,.07,"#cfdbd6",a,0,0,pitch);inst(haste,p0.x-ux*.16,p0.y-uy*.16,.66,.15,.045,.045,"#79533b",a,0,0,pitch);}}

        else{
          // Flecha física: haste, ponteira forjada e duas penas, orientadas pela trajetória.
          const escala=Math.min(1.5,Math.max(.85,(p0.r??.105)/.105))*(p0.armaV1==="besta"?.72:1),px=p0.x,py=p0.y,altura=.67,tremor=Math.sin(t*26+p0.id*1.618)*.010;
          inst(haste,px-ux*.12*escala,py-uy*.12*escala,altura,.49*escala,.025*escala,.025*escala,undefined,a,0,0,pitch);
          inst(ponteira,px+ux*.10*escala,py+uy*.10*escala,altura,.23*escala,.085*escala,.085*escala,eco?COR_ECO:c,a,0,0,pitch);
          for(const lado of [-1,1]){
            inst(penasFlecha,px-ux*.29*escala-uy*lado*.047*escala,py-uy*.29*escala+ux*lado*.047*escala,altura+tremor*lado,.14*escala,.057*escala,.018*escala,eco?COR_ECO:"#dfcaa0",a+lado*.23,0,0,pitch);
          }
        }
      }
      elevarEfeito=()=>0;
      const elevarSaque=(it:typeof e.itens[number],x:number,y:number)=>{
        if(!torreAtiva||it.imantadoPara===undefined)return 0;
        const alvo=e.jogadores.find(j=>j.id===it.imantadoPara);if(!alvo)return 0;
        const r=Math.hypot(x-alvo.x,y-alvo.y),f=1-Math.max(0,Math.min(1,(r-.67)/2.0));return elevarTorre(x,y)*f*f*(3-2*f);
      };
      vfxFlecha.sincronizarSaque(e.itens.filter(it=>it.tipo==="equipamento").map(it=>({id:it.id,x:it.x,y:it.y,z:elevar(it.x,it.y)+elevarSaque(it,it.x,it.y)+.05,cor:poseDropEquipamentoWilddraw(it.fichaLoot,t,it.id).cor})),e.jogadores.filter(j=>j.hp>0),nivelVfx);
      trajetosSentinela.limpar(idsTrajeto);for(const it of e.itens){elevarEfeito=()=>0;
        elevarEfeito=(x,y)=>elevarSaque(it,x,y);
        if(it.tipo==="equipamento"){
          // Baú em contato com o piso, fechos metálicos e feixe de raridade; nunca confunde com moeda/diamante.
          const v=poseDropEquipamentoWilddraw(it.fichaLoot,t,it.id),x=it.x,y=it.y;
          inst(saqueEquipHalo,x,y,-.275,v.raio,v.raio,.035,v.cor);
          inst(saqueEquipAro,x,y,-.26,v.raio*.90,v.raio*.90,.055,v.luz,t*.2);
          inst(saqueBaus,x,y,-.13,.56,.39,.35,undefined);
          inst(saqueBaus,x,y,.069,.59,.41,.12,"#725032");
          for(const lado of [-1,1]){
            inst(saqueFechos,x+lado*.18,y,.078,.045,.43,.137,v.metal);
            inst(saqueFechos,x+lado*.18,y+.202,-.09,.045,.025,.30,v.metal);
          }
          inst(saqueGemas,x,y+.222,-.03,.092,.042,.10,v.cor);
          if(!vfxFlecha.temSaque(it.id)){
            inst(saqueGemas,x,y,v.altura+.05,.105,.105,.18,v.luz,t*1.8);
            inst(saqueEquipFeixe,x,y,v.altura*.47,.10,.10,v.altura,v.cor,Math.PI*.25);
            for(const k of v.particulas)inst(saqueEquipLuz,x+k.x,y+k.y,k.z,k.tam,k.tam,k.tam*1.4,v.luz,t);
          }
          continue;
        }
        const v=poseItemWilddraw(it.tipo,t,it.id),q=v.escala,h=v.altura+.07,ri=.045+v.pulso*.014;
        inst(saqueHalo,it.x,it.y,.025,v.raio*.83,v.raio*.83,1,v.halo);
        inst(saqueBrilho,it.x,it.y,.045,v.raio*.64,v.raio*.64,.45,v.halo);
        for(const k of v.particulas)if(k.op>.16)inst(saqueLuz,it.x+k.x,it.y+k.y,k.z,k.tam*k.op,k.tam*k.op,k.tam*1.8*k.op,k.cor,k.giro);
        if(it.tipo==="moeda"){
          // Face turns continuously; the rim and heraldic relief share its orientation.
          const rx=.42+Math.sin(v.giro)*.72,ry=Math.cos(v.giro)*.85,
            nx=Math.sin(ry),ny=Math.sin(rx)*Math.cos(ry),nz=Math.cos(rx)*Math.cos(ry);
          inst(saqueMoedas,it.x,it.y,h,q,q,q,v.cor,v.giro*.65,rx,ry);
          inst(saqueAros,it.x+nx*q*.14,it.y+ny*q*.14,h+nz*q*.14,q*.82,q*.82,q*.65,v.luz,v.giro*.65,rx,ry);
          inst(saqueRelevo,it.x+nx*q*.2,it.y+ny*q*.2,h+nz*q*.2,q*.35,q*.55,ri,v.luz,v.giro*.65,rx,ry);
          inst(saqueMoedas,it.x+.13,it.y-.08,.12,q*.63,q*.63,q*.46,v.cor,t*.8);continue;
        }
        if(it.tipo==="diamante"){
          inst(saqueDiamantes,it.x,it.y,h+.08,q*.78,q*.78,q*1.3,v.cor,v.giro);
          inst(saqueLuz,it.x-q*.16,it.y-.03,h+.25,q*.17,q*.17,q*.22,v.luz,v.giro);continue;
        }
        if(it.tipo==="coração")inst(saqueCoracoes,it.x,it.y,h,q*.88,q*.88,q*.58,v.cor,v.giro*.3,.25,Math.sin(v.giro)*.30);
        else{
          inst(saqueFrascos,it.x,it.y,h,q*.76,q*.68,q*.82,v.cor,v.giro);
          inst(saqueFrascos,it.x,it.y,h+q*.52,q*.34,q*.34,q*.53,v.luz,v.giro);
          inst(saqueTampas,it.x,it.y,h+q*.92,q*.40,q*.40,q*.6,"#bd9658",v.giro);
          inst(saqueLuz,it.x-.06,it.y-.06,h+.05,q*.19,q*.19,q*.35,v.luz,t);
        }
        if(it.colheita){const v=poseColheita(t,it.id);inst(colheitaAro,it.x,it.y,.08,v.aro,v.aro,.045,CORES_COLHEITA.trigo);for(const k of v.espigas){const x=it.x+Math.cos(k.a)*k.r,y=it.y+Math.sin(k.a)*k.r;inst(colheitaEspigas,x,y,k.z,k.tam*.65,k.tam*.65,k.tam*1.8,CORES_COLHEITA.trigo,k.a);inst(colheitaEspigas,x,y,k.z-.1,k.tam*1.2,k.tam*.45,k.tam*.5,CORES_COLHEITA.folha,k.a);}}
      }
      elevarEfeito=()=>0;const contagemMeteoro:Partial<Record<EstiloMeteoroWilddraw,number>>={};
      const totalMeteoros=Math.max(vfx.meteor,fx.reduce((n,k)=>n+(tipoMeteoroWilddraw(k.visual,k.efeitoVisual)?1:0),0));
      let meteorosVoando=0,meteoritosImpactos=0;
      const cargaLaminas=Math.max(vfx.lamina,fx.filter(k=>!!k.origemLamina).length),contagensLamina:Partial<Record<TipoLaminaVoo,number>>={};let laminaIrmaVoo=0,laminaTemperaVoo=0,laminaEscritaVoo=0;
      let impactosCriticos=0,impactosFlecha=0;
      const limiteFlecha=nivelVfx===0||vfxFlecha.estado!=="pronto"?0:Math.min(nivelVfx===2?4:2,vfx.criticos);
      for(const v of filaVfxFlecha.coletar(fx,e.passo,Math.max(0,limiteFlecha-vfxFlecha.ativos)))vfxFlecha.iniciar(v,elevar(v.x,v.y),limiteFlecha);
      for(const v of filaVfxMeteoro.coletar(fx,nivelVfx>0&&vfxFlecha.meteoroPronto?1:0))vfxFlecha.iniciarMeteoro(v,elevar(v.x,v.y),nivelVfx);
      for(const k of fx){elevarEfeito=()=>0;const novoImpactoCritico=!!k.impactoFlechaV1&&vfxFlecha.tem(chaveVfxFlechaWilddraw(k));
        if(k.familiarPermanente){for(const v of poseEfeitoFamiliarPermanenteWilddraw(k.familiarPermanente,{x:k.deX??k.x,y:k.deY??k.y,z:.2},{x:k.x,y:k.y,z:.1},k.t,k.r))pintarPermanente(v);continue;}

                 if(k.impactoFlechaV1&&k.t<.28&&!novoImpactoCritico&&impactosFlecha<Math.max(2,vfx.criticos)){impactosFlecha++;for(const g of faiscasFlechaWilddraw(k.impactoFlechaV1,k.t).slice(0,vfx.faiscas))if(g.tam>.004)inst(quartzos,k.x+g.x,k.y+g.y,g.z,g.tam*3.2,g.tam*.72,g.tam,k.impactoFlechaV1.critico?"#fff0af":k.c,-g.giro);}
         if(k.impactoCritico&&!novoImpactoCritico&&impactosCriticos<vfx.criticos){const v=poseImpactoCriticoWilddraw(k.t,k.impactoCritico);if(v.vivo){impactosCriticos++;inst(efeitos,k.x,k.y,.09,v.raio,v.raio,.025*v.op,"#ffc96a");for(const g of v.faiscas.slice(0,vfx.faiscas))if(g.tam>.004)inst(quartzos,k.x+g.x,k.y+g.y,g.z,g.tam*1.7,g.tam*.65,g.tam,"#fff0af",-g.giro);}}
        if(armaFantasiaValida(k.golpeArma)&&k.deX!==undefined&&k.deY!==undefined)for(const v of trilhasContatoArmaWilddraw(k.golpeArma,{x:k.deX,y:k.deY},k,k.t,k.danoContatoArma))segmentoLote(familiarRastro,v.de.x,v.de.y,v.de.z,v.ate.x,v.ate.y,v.ate.z,v.raio,v.cor);
        if(k.familiar){if(torreAtiva){const o=k.familiar.origem;elevarEfeito=(x,y)=>alturaDisparoSentinelaWilddraw(Math.hypot(x-(terrenoAtivo?.centro.x??o.x),y-(terrenoAtivo?.centro.y??o.y)),TRANSFORMACAO_WILDDRAW.altura);}
          const v=poseDisparoFamiliarWilddraw(k.familiar.tipo,k.familiar.origem,k,k.t);
          if(v.vivo){
            contaFamAtaque[v.tipo]+=v.particulas.length+1;
            if(!v.impacto)inst(familiarDisparo,v.x,v.y,v.z,v.raio*1.8,v.raio*.85,v.raio*.85,v.luz,-v.giro);
            for(const seg of v.segmentos)if(seg.op>.05&&Math.hypot(seg.de.x-seg.ate.x,seg.de.y-seg.ate.y,seg.de.z-seg.ate.z)>.002)
              segmentoLote(familiarRastro,seg.de.x,seg.de.y,seg.de.z,seg.ate.x,seg.ate.y,seg.ate.z,.055*seg.op,seg.cor);
            if(v.impacto)inst(familiarImpacto,k.x,k.y,.075,k.r*(1.15-v.op*.48),k.r*(1.15-v.op*.48),.65*v.op,v.cor);
          }continue;
        }
        const tipoMeteor=tipoMeteoroWilddraw(k.visual,k.efeitoVisual);
        if(tipoMeteor){
          const v=poseMeteoroWilddraw(tipoMeteor,k.t,k.r,Math.round(k.x*1000+k.y*10187),totalMeteoros),
            p=v.perfil,forma=p.forma==="rocha"?meteorNucleo:meteorCristal,novoMeteoro=vfxFlecha.temMeteoro(k);
          contagemMeteoro[tipoMeteor]=(contagemMeteoro[tipoMeteor]??0)+v.nucleos.length+v.rastro.length+v.estilhacos.length+v.ondas.length;
          meteorosVoando+=v.nucleos.length;meteoritosImpactos+=v.ondas.length;
          // Marca sutil no instante em que o dano já foi calculado.
          if(v.ancora>.01)inst(meteorOnda,k.x,k.y,.075,k.r*.26,k.r*.26,.3*v.ancora,p.impacto);
          // Escurecimento curto e fusão do terreno após colisão visual.
          if(v.terra>.01)inst(meteorMarca,k.x,k.y,.032,k.r*.47*v.terra,k.r*.38*v.terra,1,p.forma==="cristal"?"#7ab8c7":tipoMeteor==="violeta"?"#74498f":"#35241c");
          for(const g of v.rastro){
            const a={x:k.x+g.a.x,y:k.y+g.a.y,z:g.a.z},b={x:k.x+g.b.x,y:k.y+g.b.y,z:g.b.z};
            if(g.raio<.012)continue;
            segmentoLote(meteorRastro,a.x,a.y,a.z,b.x,b.y,b.z,g.raio,p.trilha);
            if(g.op>.38)segmentoLote(meteorRastroCentro,a.x,a.y,a.z,b.x,b.y,b.z,g.raio*.37,p.incandescente);
          }
          for(const g of v.nucleos){
            const x=k.x+g.x,y=k.y+g.y,z=g.z,along=p.forma==="cristal"?1.55:p.forma==="prisma"?1.28:1.04;
            inst(forma,x,y,z,g.tam,g.tam*.83,g.tam*along,p.corpo,g.giro);
            // Facetas irregulares, núcleo brilhante e coroa curta, não uma bolinha solta.
            for(let i=0;i<(totalMeteoros>12?2:4);i++){
              const a=g.giro+i*Math.PI*.5,rr=g.tam*.62;
              inst(meteorCentelha,x+Math.cos(a)*rr,y+Math.sin(a)*rr,z-.04,g.tam*.28,g.tam*.24,g.tam*.52,p.incandescente,a);
            }
          }
          if(v.clarão>.025)inst(meteorCentelha,k.x,k.y,.35,.52*v.clarão,.52*v.clarão,.78*v.clarão,p.incandescente,t);
          for(const o of v.ondas){if(o.op>.015)inst(meteorOnda,k.x+o.x,k.y+o.y,.075,o.r,o.r,.55*o.op,p.impacto,t*.3);}
          for(const g of v.estilhacos){if(novoMeteoro&&g.fogo)continue;
            const x=k.x+g.x,y=k.y+g.y;
            inst(g.fogo?meteorCentelha:forma,x,y,g.z,g.tam*.86,g.tam,g.tam*(p.forma==="cristal"?1.8:1.15),g.fogo?p.incandescente:p.corpo,g.giro);
          }
          if(!novoMeteoro)for(const g of v.poeira)inst(meteorPoeira,k.x+g.x,k.y+g.y,g.z,g.tam*1.55,g.tam*1.2,g.tam*.72,p.poeira);
          continue;
        }
        const tipoLamina=tipoLaminaVooWilddraw(k.visual,k.efeitoVisual,k.laminaVisual);
        if(tipoLamina&&k.origemLamina){
          const v=poseLaminaVooWilddraw(tipoLamina,k.t,k.origemLamina,k.alvosLamina??[],k.r,k.laminaVisual,k.laminaCores,cargaLaminas);
          contagensLamina[tipoLamina]=(contagensLamina[tipoLamina]??0)+v.laminas.length+v.cortes.length+v.centelhas.length;
          if((k.laminaVisual??0)&LAMINA_IRMA)laminaIrmaVoo+=v.laminas.length+v.cortes.length;
          if((k.laminaVisual??0)&LAMINA_TEMPERA)laminaTemperaVoo+=v.laminas.length+v.centelhas.length;
          if((k.laminaVisual??0)&LAMINA_ESCRITA)laminaEscritaVoo+=v.laminas.length+v.cortes.length;
          if(v.invocacao>.012)inst(laminaVooInvocacao,k.origemLamina.x,k.origemLamina.y,.10,.43,.43,.42*v.invocacao,v.perfil.luz);
          for(const g of v.laminas){
            for(const f of g.rastro)segmentoLote(laminaVooRastro,f.a.x,f.a.y,f.a.z,f.b.x,f.b.y,f.b.z,f.raio,g.fio);
            const ux=Math.cos(g.a),uy=Math.sin(g.a),tam=g.tam;
            inst(g.forma==="foice"?laminaVooFoice:laminaVooMetal,g.x,g.y,g.z,tam,tam,tam,g.aco,-g.a);
            if(g.forma!=="estilhaco"){
              inst(laminaVooPunho,g.x-ux*.31*tam,g.y-uy*.31*tam,g.z,.055*tam,.25*tam,.08*tam,g.punho,-g.a);
              inst(laminaVooPunho,g.x-ux*.40*tam,g.y-uy*.40*tam,g.z,.17*tam,.067*tam,.067*tam,g.punho,-g.a);
            }
            inst(laminaVooFio,g.x+ux*.075*tam,g.y+uy*.075*tam,g.z+.04*tam,.325*tam,.023*tam,.018*tam,g.fio,-g.a);
          }
          for(const g of v.cortes)inst(laminaVooCorte,g.x,g.y,g.z,g.tam*2.8,g.tam*.64,g.tam*.4,g.cor,-g.a);
          for(const g of v.centelhas)inst(laminaVooCentelha,g.x,g.y,g.z,g.tam,g.tam*.62,g.tam*1.5,g.cor,g.a);
          continue;
        }
        // Base de impacto curta que respeita a cor/forma específica dos cem poderes.
        const impacto=poseImpactoCombateWilddraw(k.t,k.r);
        if(impacto.op>.012&&!novoImpactoCritico){
          inst(impactoOndas,k.x,k.y,.11,impacto.raio,impacto.raio,.26*impacto.op,k.c);
          if(k.t<.20)inst(impactoOndas,k.x,k.y,.15,impacto.raio2,impacto.raio2,.24*impacto.op,"#fff1ce");
          if(impacto.flash>.025)inst(impactoNucleo,k.x,k.y,.68,.18*impacto.flash,.18*impacto.flash,.32*impacto.flash,k.c,t);
          // Two directional flecks at normal load, more only when the field is sparse.
          const n=fx.length>45?1:fx.length>15?2:5;
          for(let i=0;i<n;i++){
            const a=i*Math.PI*2/n+k.x*1.78+k.y*.37,r=impacto.raio*(.42+i*.07),size=.094*impacto.op;
            inst(impactoFaisca,k.x+Math.cos(a)*r,k.y+Math.sin(a)*r,.34+.34*Math.sin(Math.PI*Math.min(1,k.t/.36)),size*2.8,size*.40,size*.40,k.c,-a);
          }
        }

        if(((k.visual??0)&PODER_PERFURANTE)!==0){const v=impactoPerfurante(k.t,k.r);inst(perfuranteAro,k.x,k.y,.06,v.raio,v.raio,.03,CORES_PERFURANTE.aro);for(const g of v.lascas)inst(perfuranteImpacto,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*2,g.tam,g.tam,CORES_PERFURANTE.corte,g.a);}
        if(((k.visual??0)&VISUAL_FIOS)!==0&&k.deX!==undefined&&k.deY!==undefined){const v=poseFios(k.deX,k.deY,k.x,k.y,k.t);for(const g of v.segmentos)inst(fiosLinho,g.x,g.y,.74,g.len*.56,.028*v.op,.028*v.op,CORES_FIOS.fio,-g.a);for(const g of v.nos)inst(fiosNos,g.x,g.y,.76,g.tam,g.tam,g.tam,CORES_FIOS.no,t);continue;}
        if(((k.visual??0)&VISUAL_ANISTIA)!==0){const v=poseAnistia(k.t,k.r);inst(anistiaAros,k.x,k.y,.1,v.raio,v.raio,.04,CORES_ANISTIA.ouro);inst(anistiaAros,k.x,k.y,.15,v.raio*.62,v.raio*.62,.03,CORES_ANISTIA.selo);for(const g of v.faixas)inst(anistiaFaixas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.len*v.op,g.tam,.045,CORES_ANISTIA.linho,-g.a+Math.PI/2);for(const g of v.selos)inst(anistiaFaixas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.2,g.tam,g.tam,.045,CORES_ANISTIA.ouro,-g.a);continue;}
        if(((k.visual??0)&VISUAL_VENDAVAL)!==0){const v=poseVendaval(k.t,k.r);for(const g of v.arcos)for(let i=0;i<4;i++){const a=g.a+i*.24,r=g.raio-i*.09;inst(ventoFaixas,k.x+Math.cos(a)*r,k.y+Math.sin(a)*r,.26+i*.06,.24+i*.035,g.tam,.08,CORES_VENDAVAL.vento,-a+Math.PI/2);}for(const g of v.folhas)inst(ventoFolhas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.8,g.tam*.58,g.tam*.55,CORES_VENDAVAL.folha,-g.a+t);continue;}

        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_POLAR)!==0){const v=impactoPolar(k.t,k.r);for(const g of v.cristais)inst(polarCristais,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam,g.tam,g.altura,CORES_POLAR.asa,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_VIOLETA)!==0){const v=impactoVioleta(k.t,k.r);for(const g of v.nuvens)inst(violetaNuvens,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.4,g.tam,g.tam*.8,CORES_VIOLETA.mancha,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_DOURADA)!==0){const v=impactoDourada(k.t,k.r);for(const g of v.raios)inst(douradaRaios,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.42,g.tam*2.3,g.tam*.55,g.tam*.55,CORES_DOURADA.nervo,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_RUBRA)!==0){const v=impactoRubra(k.t,k.r);for(const g of v.chamas)inst(rubraChamas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*.7,g.tam*.7,g.tam*2.1,CORES_RUBRA.faísca,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_PASSOS_BRASA)!==0){const v=posePassosBrasa(k.t,k.r);inst(passosCarvao,k.x,k.y,.05,v.base,v.base,.025,CORES_PASSOS.carvão);for(const g of v.chamas)inst(passosChamas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*.8,g.tam*.8,g.tam*2.1,CORES_PASSOS.brasa,g.a);continue;}
        if(((k.efeitoVisual??0)&EFEITO_PAREDES_VIVAS)!==0){const v=poseParedes(k.t,k.r);inst(paredesAro,k.x,k.y,.08,v.raio,v.raio,.035,CORES_PAREDES.luz);for(const g of v.lascas)inst(paredesLascas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.3,g.tam,g.tam,CORES_PAREDES.pedra,g.a);continue;}
        if(((k.efeitoVisual??0)&EFEITO_PONTE_LAMINAS)!==0){const v=posePonte(k.t,k.r);for(const g of v.laminas){const ux=Math.cos(g.a),uy=Math.sin(g.a),x=k.x+ux*g.d,y=k.y+uy*g.d;inst(ponteAco,x,y,g.z,g.tam,.075*v.op,.055*v.op,CORES_PONTE.aço,-g.a);inst(ponteAco,x-ux*g.tam,y-uy*g.tam,g.z,.06*v.op,.15*v.op,.055*v.op,CORES_PONTE.cobre,-g.a);inst(ponteAco,x-ux*g.tam*1.33,y-uy*g.tam*1.33,g.z,.13*v.op,.047*v.op,.04*v.op,CORES_PONTE.cobre,-g.a);}for(const g of v.rastros)inst(ponteRastro,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.35,g.tam*2.4,g.tam,g.tam,CORES_PONTE.fio,-g.a+Math.PI/2);}
        if(((k.efeitoVisual??0)&EFEITO_GUARDA_ENTRADA)!==0){const v=poseGuardaEntrada(k.t,k.r);inst(guardaEntradaAro,k.x,k.y,.09,v.raio,v.raio,.04,CORES_GUARDA_ENTRADA.luz);for(const g of v.espadas){const ux=Math.cos(g.a),uy=Math.sin(g.a),x=k.x+ux*g.r,y=k.y+uy*g.r;inst(guardaEntradaAco,x,y,g.z,g.tam,.075*v.op,.05*v.op,CORES_GUARDA_ENTRADA.aço,-g.a);inst(guardaEntradaAco,x-ux*g.tam,y-uy*g.tam,g.z,.05*v.op,.15*v.op,.04*v.op,CORES_GUARDA_ENTRADA.bronze,-g.a);inst(guardaEntradaAco,x-ux*g.tam*1.42,y-uy*g.tam*1.42,g.z,.12*v.op,.045*v.op,.04*v.op,CORES_GUARDA_ENTRADA.punho,-g.a);}continue;}
        if(((k.efeitoVisual??0)&EFEITO_LUA_VERAO)!==0){const v=impactoLuaVerao(k.t,k.r);for(const g of v.raios)inst(luaVeraoImpacto,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.30,g.tam*2,g.tam*.7,g.tam,CORES_LUA_VERAO.luz,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_ORDEM_GUARDIAO)!==0){const v=poseOrdem(k.t,k.r);inst(ordemMedalhas,k.x,k.y,v.z,v.medalha,v.medalha,.08*v.op,CORES_ORDEM.latão,t*2);inst(ordemAro,k.x,k.y,.18,v.raio,v.raio,.035,CORES_ORDEM.ouro);for(const g of v.marcas)inst(ordemRunas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.36,g.tam*.65,g.tam,g.tam,CORES_ORDEM.selo,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_CORUJA)!==0){const v=impactoCoruja(k.t,k.r);for(const g of v.aros)inst(corujasOndas,k.x,k.y,g.z,g.r,g.r,g.tam,CORES_CORUJA.olho);}
        if(((k.efeitoVisual??0)&EFEITO_SELO_FAISCA)!==0&&k.deX!==undefined&&k.deY!==undefined){const v=poseSeloFaisca(k.deX,k.deY,k.x,k.y,k.t);for(const g of v.segmentos){inst(seloFaiscaRaios,g.x,g.y,.50,g.len*.56,.034*v.op,.034*v.op,CORES_SELO_FAISCA.arco,-g.a);inst(seloFaiscaRaios,g.x,g.y,.51,g.len*.56,.013*v.op,.013*v.op,CORES_SELO_FAISCA.centro,-g.a);}inst(seloFaiscaPontos,k.x,k.y,.54,.09*v.op,.09*v.op,.16*v.op,CORES_SELO_FAISCA.faísca,t);continue;}
        if(k.criticoVisual){for(const g of poseVooSal(k.t,Math.max(.65,k.r)).penas)inst(salPenas,k.x+g.x,k.y+g.y,g.z,g.tam*.6,g.tam*2,g.tam*.5,CORES_VOO_SAL.sal,g.giro);}
        if(((k.efeitoVisual??0)&EFEITO_ELIXIR_ESTILHACOS)!==0){for(const g of poseElixirEstilhacos(k.t,k.r))inst(g.forma==="aro"?laminasAro:g.forma==="rastro"?laminasRastro:laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.efeitoVisual??0)&EFEITO_LAMINA_COLHEITA)!==0){for(const g of poseLaminaColheita(k.t,k.r))inst(g.forma==="aro"?laminasAro:g.forma==="rastro"?laminasRastro:laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.efeitoVisual??0)&EFEITO_LAMINA_RESPOSTA)!==0){for(const g of poseLaminaResposta(k.t,k.r))inst(g.forma==="aro"?laminasAro:g.forma==="rastro"?laminasRastro:laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.efeitoVisual??0)&EFEITO_LAMINA_FENDA)!==0){for(const g of poseLaminaFenda(k.t,k.r))inst(g.forma==="aro"?laminasAro:g.forma==="rastro"?laminasRastro:laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.laminaVisual??0)&LAMINA_IRMA)!==0){const v=poseIrma(k.t,k.r),ux=Math.cos(v.a),uy=Math.sin(v.a),x0=k.x+ux*v.dist,y0=k.y+uy*v.dist;inst(irmaAco,x0+ux*.20,y0+uy*.20,v.z,.43*v.op,.09*v.op,.055*v.op,CORES_IRMA.aco,-v.a);inst(irmaAco,x0-ux*.19,y0-uy*.19,v.z,.08*v.op,.19*v.op,.07*v.op,CORES_IRMA.punho,-v.a);inst(irmaAco,x0-ux*.34,y0-uy*.34,v.z,.14*v.op,.055*v.op,.065*v.op,CORES_IRMA.punho,-v.a);for(const g of v.arcos)inst(irmaRastro,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,v.z*.55,g.tam*2.7,g.tam,g.tam*.5,CORES_IRMA.rastro,-g.a+Math.PI/2);}
        if(((k.laminaVisual??0)&LAMINA_TEMPERA)!==0){const v=poseTempera(k.t,k.r),ux=Math.cos(v.a),uy=Math.sin(v.a);inst(temperaFio,k.x+ux*(v.dist+.25),k.y+uy*(v.dist+.25),v.z+.05,.47*v.op,.065*v.op,.04*v.op,CORES_TEMPERA.fio,-v.a);for(const g of v.estrelas)inst(temperaEstrelas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam,g.tam*.6,g.tam*1.4,CORES_TEMPERA.estrela,g.a);}
        if(((k.laminaVisual??0)&LAMINA_ESCRITA)!==0){const cs=k.laminaCores??[k.c],v=poseEscrita(k.t,k.r,cs.length),ux=Math.cos(v.a),uy=Math.sin(v.a);if(((k.visual??0)&VISUAL_LANTERNA)===0)inst(escritaLamina,k.x+ux*v.dist,k.y+uy*v.dist,v.z,.43*v.op,.095*v.op,.055*v.op,cs[0]??k.c,-v.a);for(const g of v.runas)inst(escritaRunas,k.x+ux*(v.dist+g.d),k.y+uy*(v.dist+g.d),v.z+.06,g.tam,g.tam*.65,g.tam*1.4,cs[g.cor]??k.c,-g.a);}
        if(k.orbitaVisual===ESTILO_AMBAR){for(const g of impactoLuaAmbar(k.t,k.r))inst(luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_JACARANDA){for(const g of impactoLuaJacaranda(k.t,k.r))inst(luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_GEADA){for(const g of impactoLuaGeada(k.t,k.r))inst(luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_SALVIA){for(const g of impactoLuaSalvia(k.t,k.r))inst(luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_FERRUGEM){for(const g of impactoFerrugem(k.t,k.r))inst(luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_QUATRO_LUAS){const v=impactoQuatroLuas(k.t,k.r);for(const g of v.estrelinhas)inst(quatroEstrelas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.20,g.tam,g.tam*.6,g.tam*1.8,CORES_QUATRO_LUAS.estrela,g.a);}
        if(k.orbitaVisual===ESTILO_ORBITA_PRISMA){const v=impactoOrbPrisma(k.t,k.r);inst(orbPrismaOnda,k.x,k.y,.08,v.raio,v.raio,.5*v.op,CORES_ORBPRISMA.luz,t);for(const g of v.partes)inst(orbPrismaFX,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.18,g.tam,g.tam,g.tam*1.6,CORES_ORBPRISMA.luz,g.a);}

        if(((k.visual??0)&VISUAL_CORO)!==0){const v=impactoCoro(k.t,k.r);v.raios.forEach((r,i)=>inst(coroOndas,k.x,k.y,.08+i*.10,r,r,.58*v.op,i%2?CORES_CORO.runa:CORES_CORO.onda,t));}
        if(((k.visual??0)&VISUAL_FAROLEIRO)!==0){const v=impactoFaroleiro(k.t,k.r);inst(faroleiroOndas,k.x,k.y,.10,v.r,v.r,.65*v.op,CORES_FAROLEIRO.vidro,t);inst(faroleiroLuz,k.x,k.y,.16+v.altura*.5,.12*v.op,.12*v.op,v.altura,CORES_FAROLEIRO.luz,t);for(const g of v.raios)inst(faroleiroLuz,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.18,g.tam,g.tam,g.tam*2,CORES_FAROLEIRO.vidro,g.a);continue;}
        if(((k.visual??0)&VISUAL_TORMENTA)!==0&&k.deX!==undefined&&k.deY!==undefined){const v=poseTormenta(k.deX,k.deY,k.x,k.y,k.t);for(const g of v.segmentos){inst(tormentaRaios,g.x,g.y,.52,g.len*.57,.045*v.op,.045*v.op,CORES_TORMENTA.raio,-g.a);inst(tormentaRaios,g.x,g.y,.53,g.len*.57,.021*v.op,.021*v.op,CORES_TORMENTA.nucleo,-g.a);}inst(tormentaPontas,k.x,k.y,.46,.13*v.op,.13*v.op,.22*v.op,CORES_TORMENTA.faísca,t);continue;}
        if(((k.visual??0)&VISUAL_FENDA_PEDRA)!==0){for(const g of impactoFenda(k.t,k.r))inst(fendaRiscos,k.x+Math.cos(g.a)*g.dist,k.y+Math.sin(g.a)*g.dist,g.z+.18,g.tam*3,g.tam*.5,g.tam*.7,CORES_FENDA.rachadura,-g.a);continue;}
        if(((k.visual??0)&VISUAL_HALO)!==0){const v=poseHalo(k.t,k.r);inst(haloAros,k.x,k.y,.06,v.raio,v.raio,.8*v.op,CORES_HALO.anel,t);inst(haloAros,k.x,k.y,.07,v.segundo,v.segundo,.5*v.op,CORES_HALO.sombra,-t);for(const g of v.raios)inst(haloRaios,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.7,g.tam*.56,g.tam,CORES_HALO.raio,-g.a);continue;}
        if(((k.visual??0)&PODER_BIGORNA)!==0){for(const g of impactoBigorna(k.t,k.r))inst(bigornaFaiscas,k.x+Math.cos(g.a)*g.dist,k.y+Math.sin(g.a)*g.dist,g.z,g.tam*1.5,g.tam,g.tam,CORES_BIGORNA.centelha,g.a);}
        if(((k.visual??0)&VISUAL_TRAMA)!==0){const f=Math.min(1,k.t/.34),r=k.r*(.3+.7*f);inst(tramaChoques,k.x,k.y,.13,r,r,.55*(1-f),CORES_TRAMA.pulso,t);continue;}
        if(((k.visual??0)&VISUAL_LANTERNA)!==0){const v=poseLanterna(k.t,k.r),ux=Math.cos(v.a),uy=Math.sin(v.a),x0=k.x+ux*v.dist,y0=k.y+uy*v.dist;inst(lanternaLaminas,x0+ux*.20,y0+uy*.20,v.z,.42*v.op,.095*v.op,.055*v.op,CORES_LANTERNA.aco,-v.a);inst(lanternaLaminas,x0-ux*.19,y0-uy*.19,v.z,.09*v.op,.19*v.op,.07*v.op,CORES_LANTERNA.punho,-v.a);inst(lanternaLaminas,x0-ux*.34,y0-uy*.34,v.z,.14*v.op,.055*v.op,.065*v.op,CORES_LANTERNA.punho,-v.a);for(const g of v.arcos)inst(lanternaRiscos,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,v.z*.55,g.tam*2.9,g.tam,g.tam*.5,CORES_LANTERNA.luz,-g.a+Math.PI/2);continue;}

        if(((k.visual??0)&VISUAL_REGENTE)!==0){const v=impactoRegente(k.t,k.r);inst(regenteOndas,k.x,k.y,.10,v.raio,v.raio,.65,CORES_REGENTE.prisma,t);for(const f of v.fragmentos)inst(regentes3d,k.x+Math.cos(f.a)*f.r,k.y+Math.sin(f.a)*f.r,.16+v.altura,f.tam,f.tam,f.tam*1.8,CORES_REGENTE.pulso,f.a);continue;}
        if(((k.visual??0)&PODER_ECO)!==0)inst(ecos,k.x,k.y,.30,k.r*(.35+k.t*2),k.r*(.35+k.t*2),.30,COR_ECO,t*2);
        if(((k.visual??0)&PODER_QUARTZO)!==0){const v=impactoQuartzo(k.t,k.r);inst(efeitos,k.x,k.y,.36,v.r,v.r,.35*v.op,CORES_QUARTZO.sombra,t);for(const f of v.fragmentos)inst(quartzos,k.x+Math.cos(f.a)*f.dist,k.y+Math.sin(f.a)*f.dist,f.altura,f.tam,f.tam*.62,f.tam*1.5,CORES_QUARTZO.luz,f.a+t);continue;}
        const r=Math.max(.14,k.r*Math.min(1.25,.42+k.t*3.4));
        if(!novoImpactoCritico&&(k.orbitaVisual??0)<3&&((k.efeitoVisual??0)&(EFEITO_LAMINA_FENDA|EFEITO_ELIXIR_ESTILHACOS|EFEITO_LAMINA_COLHEITA|EFEITO_LAMINA_RESPOSTA))===0)inst(efeitos,k.x,k.y,.73,r,r,.6,k.c,t*.9);
      }
      elevarEfeito=()=>0;
      const destaquesVisiveis=destaquesVisiveisWilddraw(destaques,vfx.nivel);
      for(const d of destaquesVisiveis){const pose=poseDestaqueVfxWilddraw(d,vfx.nivel);
        inst(destaqueAros,d.x,d.y,.065,pose.raio,pose.raio,.025*pose.op,pose.cor);
        if(pose.anelSecundario)inst(destaqueAros,d.x,d.y,.08,pose.anelSecundario,pose.anelSecundario,.018*pose.op,d.guardiao?"#f7e2a5":pose.cor);
        for(const p of pose.pecas)if(p.tam>.003)inst(destaquePedras,d.x+p.x,d.y+p.y,p.z,p.tam,p.tam,p.tam*p.altura,pose.cor,p.ang);
      }
      tela.dataset.destaquesVfx=String(destaquesVisiveis.length);tela.dataset.destaquesGuardiao=String(destaquesVisiveis.filter(d=>d.guardiao).length);
      tela.dataset.nivelVfx=String(vfx.nivel);tela.dataset.impactosCriticos=String(impactosCriticos);tela.dataset.impactosFlecha=String(impactosFlecha);tela.dataset.poderQuartzo=String(quartzos.count);tela.dataset.poderTrindade=String(talismas.count+talismasAro.count);tela.dataset.poderEco=String(ecos.count);tela.dataset.poderMeridiano=String(meridianos.count+meridianoArcos.count);tela.dataset.poderBrisa=String(brisaFolhas.count);tela.dataset.poderBrisaTiro=String(brisaNotas.count);tela.dataset.poderElixirPolar=String(contagemMeteoro.polar??0);tela.dataset.poderElixirVioleta=String(contagemMeteoro.violeta??0);tela.dataset.poderElixirDourado=String(contagemMeteoro.dourado??0);tela.dataset.poderElixirRubro=String(contagemMeteoro.rubro??0);tela.dataset.poderCadente=String(contagemMeteoro.cadente??0);tela.dataset.poderPolar=String(polarCorpo.count+polarAsas.count+contaFam[4]);tela.dataset.poderPolarAtaque=String(polarCristais.count+contaFamAtaque[4]);tela.dataset.poderVioleta=String(violetaCorpo.count+violetaAsas.count+contaFam[3]);tela.dataset.poderVioletaAtaque=String(violetaNuvens.count+contaFamAtaque[3]);tela.dataset.poderDourada=String(douradaCorpo.count+douradaAsas.count+contaFam[2]);tela.dataset.poderDouradaAtaque=String(douradaRaios.count+contaFamAtaque[2]);tela.dataset.poderRubra=String(rubraCorpo.count+rubraAsas.count+contaFam[1]);tela.dataset.poderRubraAtaque=String(rubraChamas.count+contaFamAtaque[1]);tela.dataset.poderNectarCacada=String(nectarCacadaGotas.count);tela.dataset.poderPulmao=String(pulmaoAro.count+pulmaoFolhas.count);tela.dataset.poderPassosBrasa=String(passosCarvao.count+passosChamas.count);tela.dataset.poderReflexoCostas=String(costasSetas.count+costasRastro.count);tela.dataset.poderParedes=String(paredesLascas.count+paredesAro.count);tela.dataset.poderImpeto=String(impetoFitas.count);tela.dataset.poderImpetoTiro=String(impetoFagulhas.count);tela.dataset.poderHorizonte=String(horizonteMarcas.count);tela.dataset.poderContraColosso=String(contraColossoCoroa.count);tela.dataset.poderContraColossoTiro=String(contraColossoTiros.count);tela.dataset.poderPulsoDefesa=String(defesaPlacas.count);tela.dataset.poderPulsoDefesaTiro=String(defesaFagulhas.count);tela.dataset.poderGotaCura=String(gotaCura.count+gotaCuraAros.count);tela.dataset.poderNectarVida=String(nectarVidaRubi.count+nectarVidaGotas.count);tela.dataset.poderCalcado=String(calcadoMusgo.count);tela.dataset.poderRitmoFolha=String(ritmoFolhas.count);tela.dataset.poderRitmoFolhaTiro=String(ritmoMarcas.count);tela.dataset.poderFragmentoForca=String(forcaRocha.count);tela.dataset.poderFragmentoForcaTiro=String(forcaFragmentos.count);tela.dataset.poderSuspiro=String(suspiroAros.count);tela.dataset.poderSuspiroTiro=String(suspiroFagulhas.count);tela.dataset.poderPonte=String((contagensLamina.ponte??0)+ponteAco.count+ponteRastro.count);tela.dataset.poderGuardaEntrada=String((contagensLamina.guarda??0)+guardaEntradaAco.count+guardaEntradaAro.count);tela.dataset.poderLuaVerao=String(luaVeraoAros.count+luaVeraoRaios.count);tela.dataset.poderLuaVeraoAtaque=String(luaVeraoImpacto.count);tela.dataset.poderOrdem=String(ordemMedalhas.count+ordemRunas.count+ordemAro.count);tela.dataset.poderCoruja=String(corujasCorpo.count+corujasPenas.count+corujasOlhos.count+contaFam[5]);tela.dataset.poderCorujaAtaque=String(corujasOndas.count+contaFamAtaque[5]);tela.dataset.poderSeloGelo=String(seloGeloCristais.count+seloGeloAros.count);tela.dataset.poderSeloNevoa=String(seloNevoaNuvens.count);tela.dataset.poderSeloFaisca=String(seloFaiscaRaios.count+seloFaiscaPontos.count);tela.dataset.poderSeloBrasa=String(seloBrasas.count);tela.dataset.poderColheita=String(colheitaEspigas.count+colheitaAro.count);tela.dataset.poderEstase=String(estaseVidro.count+estaseAreia.count+estaseAro.count);tela.dataset.poderSeda=String(sedaFios.count+sedaAros.count);tela.dataset.poderVaso=String(vasoCorpo.count+vasoTampa.count+vasoEssencia.count);tela.dataset.poderOrvalho=String(orvalhoBase.count+orvalhoGotas.count);tela.dataset.poderNutre=String(nutreFolhas.count+nutreSemente.count);tela.dataset.poderVendaval=String(ventoFaixas.count+ventoFolhas.count);tela.dataset.poderFortuna=String(fortunaFicha.count);tela.dataset.poderFortunaEsquiva=String(Math.max(0,fortunaEstrelas.count-fortunaFicha.count));tela.dataset.poderAnistia=String(anistiaAros.count+anistiaFaixas.count);tela.dataset.poderFios=String(fiosLinho.count+fiosNos.count);tela.dataset.poderRamo=String(ramoFarpas.count+ramoSeiva.count);tela.dataset.poderPerfurante=String(perfuranteCristal.count);tela.dataset.poderPerfuranteImpacto=String(perfuranteImpacto.count);tela.dataset.poderCometa=String(cometaCorpo.count+cometaAros.count+cometaCauda.count);tela.dataset.poderParPontas=String(parPontas.count);tela.dataset.poderLuzEstilhacada=String(luzEstilhacos.count);tela.dataset.poderVooSal=String(salPenas.count);tela.dataset.poderEspiral=String(espiralCobre.count+espiralAro.count);tela.dataset.poderQuietude=String(quietudeAro.count+quietudeMarcas.count);tela.dataset.poderAmbar=String(ambarGemas.count);tela.dataset.poderCacada=String(cacadaTrofeus.count);tela.dataset.poderAcordo=String(acordoAro.count+acordoSelos.count);tela.dataset.poderIrma=String(laminaIrmaVoo+irmaAco.count+irmaRastro.count);tela.dataset.poderTempera=String(laminaTemperaVoo+temperaFio.count+temperaEstrelas.count);tela.dataset.poderEscrita=String(laminaEscritaVoo+escritaRunas.count+escritaLamina.count);tela.dataset.poderLaminasNovas=String((contagensLamina.fenda??0)+(contagensLamina.resposta??0)+(contagensLamina.colheita??0)+(contagensLamina.estilhacos??0)+(contagensLamina.elemental??0)+laminasAco.count+laminasRastro.count+laminasAro.count);tela.dataset.poderLuasElementais=String(luasRocha.count+luasCristal.count+luasAro.count);tela.dataset.poderLuasElementaisAtaque=String(luasImpacto.count);tela.dataset.poderQuatroLuas=String(quatroLuas.count+quatroSombras.count);tela.dataset.poderQuatroLuasAtaque=String(quatroEstrelas.count);tela.dataset.poderOrbPrisma=String(orbPrismaPedras.count+orbPrismaArma.count);tela.dataset.poderOrbPrismaAtaque=String(orbPrismaOnda.count);tela.dataset.poderChuva=String(contagemMeteoro.chuva??0);tela.dataset.poderPedras=String(contagemMeteoro.pedras??0);tela.dataset.poderCoro=String(coroRunas.count);tela.dataset.poderCoroAtaque=String(coroOndas.count);tela.dataset.poderFaroleiro=String(faroleiroMetal.count+contaFam[6]);tela.dataset.poderFaroleiroAtaque=String(faroleiroOndas.count+contaFamAtaque[6]);tela.dataset.poderInverno=String(invernoLancas.count);tela.dataset.poderInvernoAlvos=String(invernoCristais.count+invernoAros.count);tela.dataset.poderFungo=String(fungoCapsulas.count);tela.dataset.poderFungoAlvos=String(fungoEsporos.count);tela.dataset.poderTormenta=String(tormentaRaios.count+tormentaPontas.count);tela.dataset.poderSolalto=String(solarVidro.count);tela.dataset.poderSolaltoAlvos=String(solarChamas.count);tela.dataset.poderRetorno=String(retornoCarvao.count);tela.dataset.poderRetornoRenascimento=String(retornoSelo.count+Math.max(0,retornoBrasas.count-retornoCarvao.count));tela.dataset.poderSilencio=String(silencioAro.count+silencioMarcas.count);tela.dataset.poderSilencioMobs=String(silencioMobs.count);tela.dataset.poderMare=String(mareOndas.count+marePingos.count);tela.dataset.poderColibri=String(colibriAsas.count);tela.dataset.poderColibriEsquiva=String(colibriRastro.count);tela.dataset.poderFenda=String(fendaPulsos.count);tela.dataset.poderFendaPedra=String(fendaRiscos.count);tela.dataset.poderHalo=String(haloAros.count+haloRaios.count);tela.dataset.poderLeque=String(lequeSetas.count+lequeRastro.count);tela.dataset.poderBussola=String(bussolaSemente.count+bussolaRastro.count);tela.dataset.poderJanela=String(janelaVento.count);tela.dataset.poderJanelaTiro=String(janelaClara.count);tela.dataset.poderVinculo=String(vinculoElos.count);tela.dataset.poderVinculoTiro=String(vinculoFragmentos.count);tela.dataset.poderFolego=String(folegoPedra.count);tela.dataset.poderFolegoPoeira=String(folegoPoeira.count);tela.dataset.poderBigorna=String(bigornaMetal.count+bigornaFaiscas.count);tela.dataset.poderTrama=String(tramaFios.count+tramaLuas.count);tela.dataset.poderTramaAtaque=String(tramaChoques.count);tela.dataset.poderLanterna=String((contagensLamina.lanterna??0)+lanternaLaminas.count+lanternaRiscos.count);tela.dataset.poderConstelacao=String(contagemMeteoro.constelacao??0);tela.dataset.poderRegente=String(regentes3d.count+contaFam[7]);tela.dataset.poderRegenteAtaque=String(regenteOndas.count+contaFamAtaque[7]);tela.dataset.poderUmbral=String(umbralFacetas.count+umbralSelos.count);tela.dataset.poderRaiz=String(raizesVida.count);tela.dataset.poderErosao=String(erosaoAro.count+erosaoPoeira.count);
      tela.dataset.familiaresPartes=String(contaFam.reduce((a,b)=>a+b,0));tela.dataset.familiaresDisparos=String(familiarDisparo.count);tela.dataset.familiaresRastros=String(familiarRastro.count);
      tela.dataset.projeteisMobPecas=String(Object.values(projetilMobLotes).reduce((n,o)=>n+o.count,0));
      tela.dataset.itensBrilho=String(saqueLuz.count+saqueEquipLuz.count);tela.dataset.itensModelos=String(saqueMoedas.count+saqueDiamantes.count+saqueCoracoes.count+saqueFrascos.count+saqueBaus.count/2);tela.dataset.equipamentosChao=String(saqueBaus.count/2);tela.dataset.aurasAvatar=String(auraAros.count+auraRunas.count);
      tela.dataset.laminasVoando=String(laminaVooMetal.count+laminaVooFoice.count);
      elevarEfeito=()=>0;tela.dataset.laminasRastro=String(laminaVooRastro.count);
      tela.dataset.laminasCorte=String(laminaVooCorte.count);
      tela.dataset.meteorosVoando=String(meteorosVoando);
      tela.dataset.meteoritosImpactos=String(meteoritosImpactos);
      tela.dataset.meteorosRastro=String(meteorRastro.count);
      tela.dataset.flechas=String(haste.count);
      tela.dataset.rastrosFlecha=String(trilhaFlecha.count);
      tela.dataset.familiaresPermanentes=String([...permanentes.values()].filter(({modelo})=>modelo.grupo.visible).length);
      tela.dataset.familiaresPermanentesEfeitos=String(Object.values(permanenteLotes).reduce((n,l)=>n+l.count,0));
      tela.dataset.cosmeticosCristalinos=String([...arqueiros.values()].filter(a=>a.grupo.visible&&a.cosmetico).length);
      tela.dataset.joiasCristalinas=String([...arqueiros.values()].filter(a=>a.grupo.visible).reduce((n,a)=>n+Object.values(a.equipamentos??{}).filter(id=>id==="amuleto-orvalho-cristalino"||id==="anel-estrela-cinzenta").length,0));
      tela.dataset.arcosAnimados=String([...arcosPorJogador.values()].filter(({arco})=>arco.grupo.visible&&arco.grupo.parent?.visible).length);
      tela.dataset.impactosAnimados=String(impactoOndas.count);
      tela.dataset.passoVisual=passoVisual.toFixed(2);
      dinâmicos.forEach(sync);
      try{gl.render(cena,cam);vfxFlecha.render(cam);tela.dataset.effekseerEstado=vfxFlecha.estado;tela.dataset.effekseerAtivos=String(vfxFlecha.ativos);tela.dataset.effekseerImpactos=String(vfxFlecha.emitidos);tela.dataset.effekseerSaques=String(vfxFlecha.saquesAtivos);tela.dataset.effekseerSaquesEmitidos=String(vfxFlecha.saquesEmitidos);tela.dataset.effekseerMeteoros=String(vfxFlecha.meteorosAtivos);tela.dataset.effekseerMeteorosEmitidos=String(vfxFlecha.meteorosEmitidos);tela.dataset.effekseerMeteoroPronto=String(vfxFlecha.meteoroPronto);mobsVisiveis=e.monstros.filter(m=>{
        if(!modelos.vivos.has(m.id))return false;
        proj.set(m.x,-m.y,elevar(m.x,m.y)+.46).project(cam);
        return Math.abs(proj.x)<=1&&Math.abs(proj.y)<=1&&Math.abs(proj.z)<=1;
      }).map(m=>m.id);tela.dataset.drawCalls=String(gl.info.render.calls);tela.dataset.triangulos=String(gl.info.render.triangles);tela.style.visibility="";return true;}catch{esconder();return false;}
    },
    pontoJogador(x:number,y:number,z:number,w:number,h:number){
      proj.set(x,-y,z+elevar(x,y)+elevarTorre(x,y)).project(cam);
      return {x:(proj.x*.5+.5)*w,y:(.5-proj.y*.5)*h};
    },
    ponto(x:number,y:number,z:number,w:number,h:number){
      proj.set(x,-y,z+elevar(x,y)).project(cam);
      return {x:(proj.x*.5+.5)*w,y:(.5-proj.y*.5)*h};
    },
    esconder,
    destruir(){if(morto)return;morto=true;vfxFlecha.destruir();filaVfxFlecha.limpar();filaVfxMeteoro.limpar();mobCamada.destruir();for(const {arco} of arcosPorJogador.values())arco.destruir();arcosPorJogador.clear();for(const {modelo} of armasPorJogador.values())modelo.destruir();armasPorJogador.clear();for(const a of arqueiros.values())a.destruir();arqueiros.clear();for(const {modelo} of permanentes.values())modelo.destruir();permanentes.clear();tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);lotes.forEach(o=>o.dispose());geometrias.forEach(g=>g.dispose());materiais.forEach(m=>m.dispose());if(terrenoMontado)liberar(terrenoMontado);limparMapasJardim();fontes.forEach(({fonte})=>liberar(fonte));gl.dispose();gl.forceContextLoss();tela.remove();},
  };
}
