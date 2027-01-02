import {antecipacaoAtivaWilddraw,iniciarAtaqueInimigoWilddraw,alvoNoGolpeInimigoWilddraw,validarAtaqueInimigoWilddraw,type AtaqueInimigoWilddraw} from "./ataquesInimigosWilddraw.ts";
import {planejarEsquadraoWilddraw,taticasAtivasWilddraw,fatoresReforcoInimigoWilddraw,protecaoEsquadraoWilddraw,validarTaticaQuadroWilddraw,type EstadoTaticoWilddraw} from "./taticaInimigoWilddraw.ts";
import {disponivelTrocaWilddraw,iniciarTrocaArmaWilddraw,validarTrocaArmaWilddraw,type TrocaArmaWilddraw} from "../../components/games/jogos/limiar/trocaArmaWilddraw.ts";
import {garantirDestruicaoWilddraw,estruturaAtivaWilddraw,obstaculosDestrutiveisWilddraw,ferirEstruturaWilddraw,danoMaterialWilddraw,nomesEstruturasWilddraw,validarDestruicaoQuadroWilddraw,type EstadoDestruicaoWilddraw,type EstruturaDestrutivelWilddraw} from "./destruicaoWilddraw.ts";
import {iniciarAtaqueArmaWilddraw,ataqueArmaValidoWilddraw,type AtaqueArmaWilddraw} from "../../components/games/jogos/limiar/ataqueArmaWilddraw.ts";
import {armaFantasiaValida,perfilArmaWilddraw,codigoArmaWilddraw,armaDoCodigoWilddraw,type ArmaFantasiaWilddraw} from "../../components/games/jogos/limiar/catalogoArmasFantasiaWilddraw.ts";
import {garantirAcontecimentoWilddraw,avancarAcontecimentoWilddraw,fatorAcontecimentoWilddraw,validarAcontecimentoWilddraw,chaveAcontecimentoValidaWilddraw,PERFIS_ACONTECIMENTO_WILDDRAW,type AcontecimentoWilddraw} from "./acontecimentoWilddraw.ts";
import {garantirSegredoCapituloWilddraw,avancarSegredoCapituloWilddraw,validarSegredoCapituloWilddraw,validarChaveSegredoWilddraw,type SegredoCapituloWilddraw} from "./segredoCapituloWilddraw.ts";
import {garantirObjetosWilddraw,urnasAtivasWilddraw,ferirUrnaWilddraw,avancarInteracoesObjetosWilddraw,validarObjetosQuadroWilddraw,perfisObjetosWilddraw,bencaosObjetosWilddraw,textoBencaoObjetoWilddraw,type EstadoObjetosWilddraw,type ObjetoBiomaWilddraw} from "./objetosBiomaWilddraw.ts";
import {avancarClimaWilddraw,fatoresClimaWilddraw,validarClimaQuadroWilddraw,type RelogioClimaWilddraw} from "./climaWilddraw.ts";
import {atualizarRecorrentesWilddraw,concluirRecorrentesWilddraw,marcarVitoriaRecorrenteWilddraw} from "../../components/games/jogos/limiar/recompensasRecorrentesWilddraw.ts";
import {concluirTreinoFichasWilddraw} from "../../components/games/jogos/limiar/treinoFichasMotorWilddraw.ts";
import {familiarPermanenteWilddraw,type FamiliarIdWilddraw} from "../../components/games/jogos/limiar/catalogoFamiliaresPermanentesWilddraw.ts";
import {posicaoFamiliarPermanenteWilddraw,visualFamiliarPermanenteWilddraw,intervaloFamiliarPermanenteWilddraw,fatorFamiliarPermanenteWilddraw,type SnapshotFamiliarPermanenteWilddraw} from "../../components/games/jogos/limiar/familiarPermanentePartidaWilddraw.ts";
import type {ReciboCapituloWilddraw} from "../../components/games/jogos/limiar/recompensasCapituloWilddraw.ts";
import {itemDeLootWilddraw,idLootWilddraw,type OrigemLootWilddraw} from "../../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {MAX_DROP_EQUIPAMENTO_WILDDRAW,ATRASO_DROP_EQUIPAMENTO_WILDDRAW} from "../../components/games/jogos/limiar/lootFisicoWilddraw.ts";
import {poolCartasElegiveisWilddraw,idCartaElegivelWilddraw,sanitizarOfertaCartasWilddraw} from "./regrasRepeticaoCartasWilddraw.ts";
import {posicaoOrbitaDoJogadorWilddraw} from "../../components/games/jogos/limiar/posicaoOrbitaWilddraw.ts";
import {danoAposEquipamentoWilddraw,concluirTrocaEquipamentoWilddraw} from "../../components/games/jogos/limiar/atributosPermanentesWilddraw.ts";
import { alcanceCorporalWilddraw,caminhoCorporalLivre } from "../../components/games/jogos/limiar/alcanceCorporalWilddraw.ts";
import {estilosFamiliaresWilddraw} from "../../components/games/jogos/limiar/familiaresVisuaisWilddraw.ts";
import {codigoProjetilMobWilddraw,lerCodigoProjetilMobWilddraw} from "../../components/games/jogos/limiar/projeteisMobWilddraw.ts";
import {EFEITO_LAMINA_RESPOSTA} from "../../components/games/jogos/limiar/poderLaminaRespostaWilddraw.ts";
import {tipoLaminaVooWilddraw} from "../../components/games/jogos/limiar/laminasVooWilddraw.ts";
import {EFEITO_LAMINA_COLHEITA} from "../../components/games/jogos/limiar/poderLaminaColheitaWilddraw.ts";
import {EFEITO_ELIXIR_ESTILHACOS} from "../../components/games/jogos/limiar/poderElixirEstilhacosWilddraw.ts";
import {EFEITO_LAMINA_FENDA} from "../../components/games/jogos/limiar/poderLaminaFendaWilddraw.ts";
import {EFEITO_ELIXIR_POLAR} from "../../components/games/jogos/limiar/poderElixirPolarWilddraw.ts";
import {EFEITO_ELIXIR_VIOLETA} from "../../components/games/jogos/limiar/poderElixirVioletaWilddraw.ts";
import {EFEITO_ELIXIR_DOURADO} from "../../components/games/jogos/limiar/poderElixirDouradoWilddraw.ts";
import {EFEITO_ELIXIR_RUBRO} from "../../components/games/jogos/limiar/poderElixirRubroWilddraw.ts";
import {EFEITO_FRAGMENTO_CADENTE} from "../../components/games/jogos/limiar/poderFragmentoCadenteWilddraw.ts";
import {MARIPOSA_POLAR,EFEITO_MARIPOSA_POLAR} from "../../components/games/jogos/limiar/poderMariposaPolarWilddraw.ts";
import {MARIPOSA_VIOLETA,EFEITO_MARIPOSA_VIOLETA} from "../../components/games/jogos/limiar/poderMariposaVioletaWilddraw.ts";
import {MARIPOSA_DOURADA,EFEITO_MARIPOSA_DOURADA} from "../../components/games/jogos/limiar/poderMariposaDouradaWilddraw.ts";
import {MARIPOSA_RUBRA,EFEITO_MARIPOSA_RUBRA,estilosMariposas} from "../../components/games/jogos/limiar/poderMariposaRubraWilddraw.ts";
import {EFEITO_PASSOS_BRASA} from "../../components/games/jogos/limiar/poderPassosBrasaWilddraw.ts";
import {costasDaRajada} from "../../components/games/jogos/limiar/poderReflexoCostasWilddraw.ts";
import {EFEITO_PAREDES_VIVAS} from "../../components/games/jogos/limiar/poderParedesVivasWilddraw.ts";
import {intensidadeHorizonte} from "../../components/games/jogos/limiar/poderHorizonteWilddraw.ts";
import {EFEITO_PONTE_LAMINAS} from "../../components/games/jogos/limiar/poderPonteLaminasWilddraw.ts";
import {EFEITO_GUARDA_ENTRADA} from "../../components/games/jogos/limiar/poderGuardaEntradaWilddraw.ts";
import {EFEITO_LUA_VERAO} from "../../components/games/jogos/limiar/poderLuaVeraoWilddraw.ts";
import {EFEITO_ORDEM_GUARDIAO} from "../../components/games/jogos/limiar/poderOrdemGuardiaoWilddraw.ts";
import {EFEITO_CORUJA,indicesCoruja} from "../../components/games/jogos/limiar/poderCorujaWilddraw.ts";
import {EFEITO_SELO_FAISCA} from "../../components/games/jogos/limiar/poderSeloFaiscaWilddraw.ts";
import {VISUAL_VENDAVAL} from "../../components/games/jogos/limiar/poderVendavalWilddraw.ts";
import {VISUAL_ANISTIA} from "../../components/games/jogos/limiar/poderAnistiaWilddraw.ts";
import {VISUAL_FIOS} from "../../components/games/jogos/limiar/poderFiosWilddraw.ts";
import {ramoDoContato} from "../../components/games/jogos/limiar/poderRamoWilddraw.ts";
import {perfuranteDaRajada} from "../../components/games/jogos/limiar/poderPerfuranteWilddraw.ts";
import {cometaDaRajada} from "../../components/games/jogos/limiar/poderCometaWilddraw.ts";
import {frenteDaRajada} from "../../components/games/jogos/limiar/poderParPontasWilddraw.ts";
import {espiralDaDistancia} from "../../components/games/jogos/limiar/poderEspiralCurtaWilddraw.ts";
import {visualLaminaWilddraw} from "../../components/games/jogos/limiar/visuaisLaminaWilddraw.ts";
import {estilosOrbitasWilddraw} from "../../components/games/jogos/limiar/visuaisOrbitasWilddraw.ts";
import {VISUAL_CHUVA} from "../../components/games/jogos/limiar/poderChuvaWilddraw.ts";
import {VISUAL_PEDRAS} from "../../components/games/jogos/limiar/poderPedrasWilddraw.ts";
import {VISUAL_CORO} from "../../components/games/jogos/limiar/poderCoroWilddraw.ts";
import {VISUAL_FAROLEIRO,indicesFaroleiro} from "../../components/games/jogos/limiar/poderFaroleiroWilddraw.ts";
import {VISUAL_TORMENTA} from "../../components/games/jogos/limiar/poderTormentaWilddraw.ts";
import {PODER_FENDA,VISUAL_FENDA_PEDRA} from "../../components/games/jogos/limiar/poderFendaWilddraw.ts";
import {VISUAL_HALO} from "../../components/games/jogos/limiar/poderHaloWilddraw.ts";
import {lequeDaRajada} from "../../components/games/jogos/limiar/poderLequeWilddraw.ts";
import {VISUAL_TRAMA} from "../../components/games/jogos/limiar/poderTramaWilddraw.ts";
import {VISUAL_LANTERNA} from "../../components/games/jogos/limiar/poderLanternaWilddraw.ts";
import {VISUAL_CONSTELACAO} from "../../components/games/jogos/limiar/poderConstelacaoWilddraw.ts";
import {VISUAL_REGENTE,indicesRegente} from "../../components/games/jogos/limiar/poderRegenteWilddraw.ts";
import { criarRotaObjetivosWilddraw, prepararProximaRotaObjetivosWilddraw, confirmarRotaObjetivosWilddraw, autorRotaObjetivosWilddraw, criarSegredoRotaWilddraw, revelarSegredoRotaWilddraw, segredoPublicoRotaWilddraw, validarRotaObjetivosQuadroWilddraw, validarSegredoRotaQuadroWilddraw, type RotaObjetivosWilddraw, type SegredoRotaWilddraw, type IdRotaObjetivoWilddraw } from "./rotaObjetivosWilddraw.ts";
import { OBJETIVOS_LIMIAR, objetivoLimiar, resumoObjetivoLimiar, TEMPO_OBJETIVO_LIMIAR } from "./objetivosLimiar.ts";
import { criarPerigosCapituloWilddraw, fasePerigoWilddraw, atualizarDesarmePerigoWilddraw, fatorMovimentoPerigoWilddraw, pontoSeguroPerigosWilddraw, validarPerigosQuadroWilddraw, PERFIL_PERIGO_WILDDRAW, type PerigoCapituloWilddraw } from "./perigosCapituloWilddraw.ts";
import { criarObjetivoCapituloWilddraw, atualizarObjetivoCapituloWilddraw, alvoPendenteObjetivoWilddraw, temaOndaCapituloWilddraw, sortearInimigoTemaCapituloWilddraw, type ObjetivoCapituloWilddraw } from "./objetivoCapituloWilddraw.ts";
import { alvoImantadoSentinelaWilddraw, avancarItemSentinelaWilddraw } from "./atracaoSentinelaWilddraw.ts";
import { criarDefesaSentinelaWilddraw, avancarDefesaSentinelaWilddraw, fatoresDefesaSentinelaWilddraw, atingeEstruturaSentinelaWilddraw, ferirEstruturaSentinelaWilddraw, validarDefesaSentinelaQuadroWilddraw, type DefesaSentinelaWilddraw } from "./defesaSentinelaWilddraw.ts";
import { entradaSentinela, inimigoSentinela } from "../../components/games/jogos/limiar/inimigosSentinela.ts";
import type { RegraEventoWilddraw } from "../../components/games/jogos/limiar/eventosWilddraw.ts";
import { proximoBiomaWilddraw } from "../../components/games/jogos/limiar/campanhaWilddraw.ts";
import {ecossistemaSubBiomaWilddraw,varianteEcossistemaWilddraw} from "../../components/games/jogos/limiar/ecossistemasSubBiomasWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { ecoDaRajada } from "../../components/games/jogos/limiar/poderEcoWilddraw.ts";
import { visualPassivoWilddraw } from "../../components/games/jogos/limiar/poderTrindadeWilddraw.ts";
import { visualPulsoWilddraw,quadroVisualPulsoWilddraw } from "../../components/games/jogos/limiar/poderQuartzoWilddraw.ts";
import { serializar } from "./espelho.ts";
import { DIRECOES, rng, type Dificuldade, type Entrada } from "./bombas.ts";
import { CARTAS_LIMIAR, CARTA_LIMIAR, ELEMENTOS, type Atributos, type Elemento } from "./cartasLimiar.ts";
import { TICKS_ONDA,TICKS_SUBCHEFE,TICKS_CHEFE,perfilClasseWilddraw,sortearInimigoWilddraw,sortearSaqueWilddraw,dificuldadeOndaWilddraw,sortearModificadorWilddraw,fatoresModificadorWilddraw,type ClasseCombateWilddraw,type ModificadorOndaWilddraw } from "./combateWilddraw.ts";
import type { BiomaLimiar } from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";

export type { BiomaLimiar } from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
export const LARGURA_LIMIAR = 28, ALTURA_LIMIAR = 18;
export type ModoLimiar = "expedicao" | "surto" | "selo" | "arena" | "objetivos";
export type FonteLimiar = "abertura" | "nível" | "roleta" | "vigia" | "ônus" | "orvalho" | "arena";
export type Ponto = { x:number;y:number };
type Tom = Elemento | "cura" | "prisma";
export type MonstroLimiar = Ponto & { id:number; tipo:"muda"|"vesper"|"vigia"|"colosso"; classe?:ClasseCombateWilddraw; variante?:number; taticaV1?:EstadoTaticoWilddraw; ataqueV1?:AtaqueInimigoWilddraw; vida:number; max:number; fase:number; frio:number; marca:number; proximo:number; sinalAtaque?:number; dot:Ponto; últimoFrio:number; brasaSolarAte?:number; seloBrasaAte?:number; seloNevoaAte?:number; seloGeloAte?:number; esporosAte?:number; invernoAte?:number };
export type JogadorLimiar = Ponto & {
  id:number; bot:Dificuldade|null; armaV1?:ArmaFantasiaWilddraw; armaPrincipalV1?:ArmaFantasiaWilddraw; armaReservaV1?:ArmaFantasiaWilddraw; armaAlternadaV1?:true; armaTrocaV1?:TrocaArmaWilddraw; armaAtaqueV1?:AtaqueArmaWilddraw; hp:number; teto:number; cartas:string[]; a:Atributos; familiarPermanenteV1?:SnapshotFamiliarPermanenteWilddraw;
  infusões:Elemento[]; aumentos:Elemento[]; familiares:("eco"|Tom)[]; órbitas:Tom[]; elixires:Elemento[];
  nível:number; xp:number; pontos:number; abates:number; moedas?:number; diamantes?:number; aAntes:boolean; bAntes:boolean; índice:number; fila:number;
  ritmo:number; passoParado:number; estáAndando:boolean; cdPulso:number; invulnerável:number; escudo:number; revives:number;
  quedouEm:number; resgate:number; bônusAbate:number; bônusAté:number; golpeAté:number; frenesi:number; sinal:number; dashAte:number; dashX:number; dashY:number; dashCd:number; cargasEsquiva?:number; miraX?:number; miraY?:number; visualAlcance?:number; visualPassivo?:number; sinalEscudo?:number; sinalRegente?:number; visualRegentes?:number; movX?:number; movY?:number; sinalEsquiva?:number; sinalFortuna?:number; sinalNutre?:number; sinalOrvalho?:number; sinalVaso?:number; sedaAte?:number; estaseAte?:number; sinalNectarVida?:number; sinalGotaCura?:number; sinalCuraColosso?:number; sinalTiroColosso?:number; sinalHorizonte?:number; sinalPulmao?:number; sinalNectarCacada?:number; nectarCacadaX?:number; nectarCacadaY?:number; forcaHorizonte?:number; sinalRetorno?:number; visualFaroleiros?:number; sinalFaroleiro?:number; sinalCoruja?:number; visualCorujas?:number; visualFamiliares?:number[]; sinaisFamiliares?:number[]; visualMariposas?:number[]; sinaisMariposas?:number[]; sinalCoro?:number; visualOrbitas?:number[]; sinalAmbar?:number; cargasAmbar?:number;
};
type Pulso = Ponto & { id:number; sx:number; sy:number; vx:number; vy:number; dono:number; dano:number; t:number; inimigo:boolean; fura:number; paredes:number; saltos:number; dividir:boolean; quer:boolean; acertou:number[]; elementos:Elemento[]; r:number; visual?:number; projetilMob?:number; atravessandoPedra?:boolean; familiarPermanente?:FamiliarIdWilddraw; armaV1?:ArmaFantasiaWilddraw };
export type Oferta = { id:number; fonte:FonteLimiar; cartas:string[] };
type Evento = { golpeArma?:ArmaFantasiaWilddraw; tipo:"pulso"|"impacto"|"abate"|"nota"|"queda"|"cura"; x:number;y:number; dono?:number; texto?:string; el?:Elemento; r?:number; visual?:number; deX?:number; deY?:number; orbitaVisual?:number; laminaVisual?:number; laminaElementos?:Elemento[]; criticoVisual?:boolean; impactoCritico?:number; efeitoVisual?:number; alvosLamina?:Ponto[]; familiarVisual?:number; familiarIndice?:number; familiarPasso?:number; familiarPermanente?:FamiliarIdWilddraw; familiarPermanenteFase?:"lancamento"|"impacto"|"apoio"; };
export type EstadoLimiar = {
  destruicaoV1?:EstadoDestruicaoWilddraw; climaV1?:RelogioClimaWilddraw; objetosBiomaV1?:EstadoObjetosWilddraw; segredoCapituloV1?:SegredoCapituloWilddraw; segredoSemPontoV1?:string; acontecimentoV1?:AcontecimentoWilddraw; acontecimentoSemPontoV1?:string;
  idPartidaSaldo?:string; lootVaga?:number; lootConta?:number; lootModo?:"expedicao"|"sentinela"; basePartidaSaldo?:{moedas:number;diamantes:number}[];
  rotaObjetivos?:RotaObjetivosWilddraw; segredoRota?:SegredoRotaWilddraw;
  cercoCenariosV1?:true;
  sentinelaDefesaV1?:true; defesaSentinela?:DefesaSentinelaWilddraw;
  perigosCapituloV1?:true; perigosCapitulo?:PerigoCapituloWilddraw[];
  objetivosCapituloV1?:true; objetivoCapitulo?:ObjetivoCapituloWilddraw;
  combateV3?:true; capituloReplay?:true; onda?:number; tempoCapitulo?:number; subchefeInvocado?:true; chefeInvocado?:true; chefeVencido?:true; modificadorOnda?:ModificadorOndaWilddraw; ultimaOndaModificada?:number;
  sementeTerreno?:number; campoWilddraw?:true; qualidadeCampoV2?:true; antecipacaoMobV1?:true; fluxoV2?:true; andarCenario?:number; cercoInfinito?:true; sentinela?:true; tituloEvento?:string;
  passo:number; fase:"preparo"|"batalha"|"ofertas"|"fim"; modo:ModoLimiar; bioma:BiomaLimiar; andar:number; limite:number; fimEm:number; relógio:number; chefes:number;
  jogadores:JogadorLimiar[]; monstros:MonstroLimiar[]; pulsos:Pulso[]; itens:(Ponto&{id:number; tipo:"coração"|"elixir"|"moeda"|"diamante"|"equipamento"; até:number; colheita?:boolean; quantidade?:number; donoSaque?:number; imantadoPara?:number; origemLoot?:OrigemLootWilddraw; fichaLoot?:string; coletarApos?:number})[];
  barreiras:(Ponto&{r:number; tipo:"pedra"|"lago"})[]; ofertas:Record<number,Oferta>; ofertasPendentes?:number; eventos:Evento[];
  stageTimer:number; timeLimit:number; sequência:number; rng:()=>number; resultado:number|null; vitória:boolean; favor:number; golpesNoAndar:number;
};
const perto=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x));
const soma=(p:JogadorLimiar,k:keyof Atributos)=>p.a[k]??0;
const viva=(j:JogadorLimiar)=>j.hp>0;
const fonteCor:Record<FonteLimiar,string>={abertura:"#96eed8","nível":"#95d9fb",roleta:"#ffd283",vigia:"#dfa7fb","ônus":"#ff969b",orvalho:"#a1f5ad",arena:"#f0b9ff"};
export const COR_FONTE_LIMIAR=fonteCor;
export const TÍTULO_FONTE:Record<FonteLimiar,string>={abertura:"Talismã de partida","nível":"Novo nível",roleta:"Roda dos Ecos",vigia:"Vigia do Véu","ônus":"Guia do Ônus",orvalho:"Fonte do Orvalho",arena:"Sorteio da Arena"};

function jogador(i:number, bot:Dificuldade|null):JogadorLimiar {
  return {id:i,bot,x:14+Math.cos(i*Math.PI/4)*2.3,y:12+Math.sin(i*Math.PI/4)*1.6,hp:100,teto:100,cargasEsquiva:2,cartas:[],a:{},infusões:[],aumentos:[],familiares:[],órbitas:[],elixires:[],
    nível:1,xp:0,pontos:0,abates:0,aAntes:false,bAntes:false,índice:0,fila:0,ritmo:0,passoParado:0,estáAndando:false,cdPulso:0,invulnerável:0,escudo:0,revives:0,quedouEm:0,resgate:0,
    bônusAbate:0,bônusAté:0,golpeAté:0,frenesi:0,sinal:0,dashAte:0,dashX:0,dashY:0,dashCd:0};
}
export function criarLimiar(op:{modo:ModoLimiar;bioma:BiomaLimiar;semente:number;sementeCombate?:number;terrenoProcedural?:boolean;campoNovo?:true;qualidadeCampoV2?:true;fluxoV2?:true;combateV3?:true;rotaObjetivosV2?:true;sentinelaDefesaV1?:true;cercoCenariosV1?:true;objetivosCapituloV1?:true;perigosCapituloV1?:true;capituloReplay?:true;capituloInicial?:number;evento?:RegraEventoWilddraw;bots:(Dificuldade|null)[]}):EstadoLimiar {
  const n=clamp(op.bots.length,1,8), modo=op.modo==="arena"&&n===1?"expedicao":op.modo;
  const cercoInfinito=modo==="surto"&&op.evento?.cercoInfinito;
  const e:EstadoLimiar={...(op.combateV3&&!op.evento?.nome&&modo!=="arena"&&op.bots.some(b=>!b)?{antecipacaoMobV1:true as const}:{}),...(op.combateV3&&op.rotaObjetivosV2&&modo==="objetivos"?{rotaObjetivos:criarRotaObjetivosWilddraw(op.semente)}:{}),...(op.combateV3&&op.cercoCenariosV1&&cercoInfinito&&!op.evento?.sentinela?{cercoCenariosV1:true as const}:{}),...(op.combateV3&&op.sentinelaDefesaV1&&cercoInfinito&&op.evento?.sentinela?{sentinelaDefesaV1:true as const}:{}),...(op.combateV3&&op.perigosCapituloV1&&modo==="expedicao"?{perigosCapituloV1:true as const}:{}),...(op.combateV3&&op.objetivosCapituloV1&&modo==="expedicao"?{objetivosCapituloV1:true as const}:{}),...(op.combateV3?{combateV3:true as const,onda:1,tempoCapitulo:0}:{}),...(op.capituloReplay?{capituloReplay:true as const}:{}),...(op.fluxoV2||modo==="objetivos"?{fluxoV2:true as const}:{}),...(cercoInfinito?{cercoInfinito:true as const}:{}),...(cercoInfinito&&op.evento?.sentinela?{sentinela:true as const}:{}),...(op.evento?.nome?{tituloEvento:op.evento.nome}:{}),...(op.terrenoProcedural?{sementeTerreno:op.semente>>>0,...(op.campoNovo?{campoWilddraw:true as const}:{}),...(op.campoNovo&&op.qualidadeCampoV2?{qualidadeCampoV2:true as const}:{})}:{}),passo:0,fase:"preparo",modo,bioma:op.bioma,andar:modo==="expedicao"?Math.max(0,(op.capituloInicial??1)-1):0,limite:modo==="objetivos"?OBJETIVOS_LIMIAR.length:modo==="expedicao"||cercoInfinito?0:op.evento?.limite??(modo==="selo"?10:modo==="surto"?8:3),fimEm:0,relógio:0,chefes:0,
    jogadores:Array.from({length:n},(_,i)=>jogador(i,op.bots[i]??null)),monstros:[],pulsos:[],itens:[],barreiras:[],ofertas:{},eventos:[],
    stageTimer:0,timeLimit:0,sequência:0,rng:rng(op.combateV3?op.sementeCombate??op.semente:op.semente),resultado:null,vitória:false,favor:0,golpesNoAndar:0};
  if(e.combateV3)for(const j of e.jogadores){j.moedas=0;j.diamantes=0;}
  iniciarAndar(e,true);
  return e;
}
export const próximoNível=(j:Pick<JogadorLimiar,"nível">,progressiva=false)=>{const n=Math.max(0,Math.floor(j.nível));return progressiva?4+2*Math.min(5,n)+Math.max(0,n-5):4+Math.min(10,n*2);};
export function potênciaLimiar(p:JogadorLimiar,passo:number,daArma:boolean,alvo:"comum"|"colosso"="comum",dist=0) {
  const força=1+soma(p,"força")+(p.hp<p.teto*.5?soma(p,"ferido"):0)+(p.golpeAté>passo?soma(p,"breve")*.10:0)+(p.bônusAté>passo?p.bônusAbate:0)+Math.min(.42,p.passoParado/320*soma(p,"firme"));
  const arma=daArma?Math.max(.24,1+soma(p,"arma")):1;
  const situação=1+(alvo==="colosso"?soma(p,"chefe"):0)+soma(p,"longe")*clamp(dist/13,0,1)+(dist<4?soma(p,"perto"):0);
  return Math.max(1,12*força*arma*situação);
}
export function cadênciaLimiar(p:JogadorLimiar,step:number){
  const nível=Math.floor((soma(p,"cadência")+(p.frenesi>step?.42:0)+Math.min(.9,p.passoParado/220*soma(p,"firme")))/.12);
  return Math.max(8,Math.round(32/Math.max(.38,1+nível*.12)));
}
function nota(e:EstadoLimiar,p:Ponto,texto:string,dono?:number){ e.eventos.push({tipo:"nota",x:p.x,y:p.y,texto,dono}); }
function curar(e:EstadoLimiar,j:JogadorLimiar,n:number){ if(!viva(j)||n<=0)return;const delta=Math.min(j.teto-j.hp,n);j.hp+=delta;if(delta>=1)e.eventos.push({tipo:"cura",x:j.x,y:j.y,dono:j.id}); }
function sorteio(e:EstadoLimiar,p:JogadorLimiar,fonte:FonteLimiar){
  const mínimo=fonte==="vigia"?1:0;
  const max=fonte==="orvalho"?1:3;
  const possíveis=CARTAS_LIMIAR.filter(c=>c.raro>=mínimo&&c.raro<=max&&(!p.cartas.includes(c.id)||[0,1].includes(c.raro)&&p.cartas.filter(k=>k===c.id).length<2));
  const pool=e.combateV3?poolCartasElegiveisWilddraw(p,mínimo,max):possíveis.length<3?CARTAS_LIMIAR.filter(c=>c.raro<=max):possíveis;
  const resultado:string[]=[];
  for(let i=0;i<Math.min(3,pool.length);i++){
    const tabela=pool.filter(c=>!resultado.includes(c.id));
    const pesos=tabela.map(c=> Math.max(.02,[9,4,1.6,.6][c.raro]*(1+(c.raro>0?soma(p,"sorte")*c.raro:0))*(fonte==="ônus"||fonte==="vigia"||fonte==="roleta"?1+c.raro*.7:1)));
    let n=e.rng()*pesos.reduce((s,x)=>s+x,0);
    let k=0;while(k<pesos.length-1&&n>=pesos[k])n-=pesos[k++];
    resultado.push(tabela[k].id);
  }
  return resultado;
}
function oferecer(e:EstadoLimiar,j:JogadorLimiar,f:FonteLimiar){
  if(!viva(j)||e.ofertas[j.id])return;
  if(e.combateV3){const cartas=sorteio(e,j,f);if(!cartas.length)return;e.ofertas[j.id]={id:e.sequência++,fonte:f,cartas};}else{e.ofertas[j.id]={id:e.sequência++,fonte:f,cartas:sorteio(e,j,f)};}j.índice=0;
}
export function aplicarCartaLimiar(e:EstadoLimiar,j:JogadorLimiar,id:string){
  const c=CARTA_LIMIAR[id];if(!c||e.combateV3&&e.ofertas[j.id]&&(!e.ofertas[j.id].cartas.includes(id)||!idCartaElegivelWilddraw(j,id)))return false;
  const f=e.ofertas[j.id]?.fonte;
  if(f==="ônus"){
    const taxa=[6,10,16,23][c.raro];
    j.teto=Math.max(32,j.teto-taxa);j.hp=Math.max(1,Math.min(j.teto,j.hp-taxa));
  }
  const a=c.efeito.a??{};
  for(const [k,v] of Object.entries(a)) { const chave=k as keyof Atributos; j.a[chave]=soma(j,chave)+v; }
  if(a.vida){const qt=Math.round(100*a.vida);j.teto+=qt;j.hp+=qt;if(c.id==="sangue")j.sinalNectarVida=e.passo;}
  if(a.cura){const hp=j.hp;curar(e,j,Math.round(j.teto*a.cura));if(c.id==="orvalho"&&j.hp>hp)j.sinalGotaCura=e.passo;}if(c.id==="fonte")j.sinalOrvalho=e.passo;
  if(a.segunda)j.revives=Math.min(2,j.revives+1);
  if(a.guarda)j.escudo=Math.min(3,j.escudo+1);
  if(c.efeito.infunde&&!j.infusões.includes(c.efeito.infunde))j.infusões.push(c.efeito.infunde);
  if(c.efeito.aprimora){if(!j.aumentos.includes(c.efeito.aprimora))j.aumentos.push(c.efeito.aprimora);if(!j.infusões.includes(c.efeito.aprimora))j.infusões.push(c.efeito.aprimora);}
  if(c.efeito.familiar&&j.familiares.length<7)j.familiares.push(c.efeito.familiar);
  if(c.efeito.órbita&&j.órbitas.length<12)j.órbitas.push(c.efeito.órbita,c.efeito.órbita);
  if(c.efeito.poção&&!j.elixires.includes(c.efeito.poção))j.elixires.push(c.efeito.poção);
  if(a.lua)for(let i=0;i<a.lua&&j.órbitas.length<12;i++)j.órbitas.push("prisma");
  if(a.familiarRei&&j.familiares.length<7)j.familiares.push("prisma");
  j.cartas.push(c.id); delete e.ofertas[j.id];
  if(j.nível<100&&j.fila>0){j.fila--;oferecer(e,j,"nível");}
  return true;
}
function prepararOfertas(e:EstadoLimiar,f:FonteLimiar,por=480){
  e.fase="ofertas";e.fimEm=e.fluxoV2?0:e.passo+por;e.ofertas={};
  for(const j of e.jogadores) {
    oferecer(e,j,f);
    if(f==="arena"&&!e.fluxoV2&&viva(j))for(let i=0;i<3;i++)aplicarCartaLimiar(e,j,sorteio(e,j,f)[0]);
  }
}
function iniciarAndar(e:EstadoLimiar,primeiro=false){
  const terminouGuardião=!primeiro&&e.andar>0&&(e.combateV3&&e.modo==="expedicao"?e.chefeVencido:seráChefe(e));
  const limpo=e.golpesNoAndar===0;
  e.golpesNoAndar=0;
  e.andar++;
  if(e.combateV3){
    if(e.modo==="expedicao"){e.onda=1;e.tempoCapitulo=0;e.subchefeInvocado=undefined;e.chefeInvocado=undefined;e.chefeVencido=undefined;e.modificadorOnda=undefined;e.ultimaOndaModificada=0;}
    else {e.onda=e.andar;atualizarModificadorOnda(e);}
  }
  const travessiaCerco=Boolean(e.cercoCenariosV1&&!e.sentinela&&terminouGuardião);
  const trocaCenario=!e.fluxoV2||primeiro||e.modo==="expedicao"||e.modo==="objetivos"||travessiaCerco;
  if(e.fluxoV2&&trocaCenario)e.andarCenario=e.andar;
  if(!primeiro&&trocaCenario&&e.combateV3&&!e.tituloEvento&&e.modo==="expedicao"&&e.campoWilddraw)e.qualidadeCampoV2=true;
  if(!primeiro&&(e.modo==="expedicao"||e.modo==="objetivos"||travessiaCerco)&&e.sementeTerreno!==undefined)
    e.bioma=proximoBiomaWilddraw(e.sementeTerreno,e.andar,e.bioma,!e.campoWilddraw);
  e.pulsos=[];e.itens=[];e.monstros=[];e.ofertas={};e.favor=0;
  e.relógio=e.modo==="objetivos"?(objetivoLimiar(e.andar,e.rotaObjetivos?.atual).id==="resistir"?TEMPO_OBJETIVO_LIMIAR:0):e.cercoInfinito?0:e.modo==="surto"?26*60:e.modo==="selo"?19*60:e.modo==="arena"?35*60:0;
  e.timeLimit=e.relógio; e.stageTimer=0;
  if(trocaCenario)e.barreiras=e.andar%3===1?[{x:9,y:6,r:1.18,tipo:"pedra"},{x:19,y:11,r:1.18,tipo:"pedra"}]
    :e.andar%3===2?[{x:19,y:6,r:1.34,tipo:"lago"},{x:9,y:11,r:1.34,tipo:"lago"}]
    :[{x:10,y:7,r:.92,tipo:"pedra"},{x:18,y:7,r:.92,tipo:"pedra"},{x:14,y:12,r:1.18,tipo:"lago"}];
  for(const j of e.jogadores) {
    if(trocaCenario){j.x=14+Math.cos(j.id*Math.PI/4)*3;j.y=12+Math.sin(j.id*Math.PI/4)*1.8;}
    if(j.hp<=0)j.hp=Math.round(j.teto*.46);
    j.escudo=Math.min(3,soma(j,"guarda"));if(j.familiarPermanenteV1)j.familiarPermanenteV1.escudoAte=undefined;j.invulnerável=e.passo+75;j.bônusAbate=0;
    j.resgate=0;j.quedouEm=0;j.passoParado=0;j.fila=0;j.estáAndando=false;if(j.armaAtaqueV1)delete j.armaAtaqueV1;if(j.armaTrocaV1)delete j.armaTrocaV1;
    if(seráChefe(e)&&soma(j,"curaChefe")){const hp=j.hp;curar(e,j,j.teto);if(j.hp>hp&&j.cartas.includes("sentinela"))j.sinalCuraColosso=e.passo;}
  }
  if(e.modo==="expedicao"&&e.limite===0&&e.andar>1) {
    // Varia as duas metades da arena sem bloquear as posições iniciais.
    e.barreiras=e.barreiras.map(b=>({...b,x:b.x+(e.rng()-.5)*3,y:clamp(b.y+(e.rng()-.5)*1.4,4,11)}));
  }
  if(trocaCenario&&e.bioma==="geada") e.barreiras.push({x:14,y:5.5,r:1,tipo:"lago"});
  if(trocaCenario&&e.bioma==="eclipse") e.barreiras.push({x:5.4,y:7.2,r:1,tipo:"pedra"},{x:22.6,y:7.2,r:1,tipo:"pedra"});
  const mapa=mapaDaPartidaWilddraw(e);
  if(mapa&&trocaCenario){
    // O terreno é parte da simulação, não só uma decoração. O círculo de entrada
    // fica no núcleo principal, com uma folga de movimento para as oito vagas.
    for(const j of e.jogadores){
      const a=j.id*Math.PI*2/(e.sentinela?e.jogadores.length:8);
      const raio=e.sentinela&&e.jogadores.length===1?0:1.10;
      const x=mapa.centro.x+Math.cos(a)*raio,y=mapa.centro.y+Math.sin(a)*raio;
      j.x=mapa.anda(x,y,.34)?x:mapa.centro.x;
      j.y=mapa.anda(x,y,.34)?y:mapa.centro.y;
    }
    e.barreiras=e.barreiras.filter(b=>b.tipo==="lago"&&mapa.anda(b.x,b.y,b.r+.25)&&
      e.jogadores.every(j=>perto(j,b)>b.r+1));
  }
  if(e.objetivosCapituloV1&&e.modo==="expedicao"){
    const centro=mapa?.centro??{x:14,y:9};
    const pontos=mapa?.pontos??Array.from({length:240},(_,i)=>({x:2+(i%20)*1.23,y:2+Math.floor(i/20)*1.24}));
    e.objetivoCapitulo=criarObjetivoCapituloWilddraw(e.andar,e.sementeTerreno??0,e.bioma,{centro,pontos,livre:p=>(!mapa||mapa.anda(p.x,p.y,.50))&&!e.barreiras.some(b=>b.tipo==="pedra"&&perto(b,p)<b.r+.50)});
  }
  if(e.perigosCapituloV1&&e.modo==="expedicao"){
    const pontos=mapa?.pontos??Array.from({length:240},(_,i)=>({x:2+(i%20)*1.23,y:2+Math.floor(i/20)*1.24}));
    e.perigosCapitulo=criarPerigosCapituloWilddraw(e.andar,e.sementeTerreno??0,e.bioma,{pontos,entrada:e.jogadores,objetivos:e.objetivoCapitulo?.alvos??[],anda:(p,r)=>(!mapa||mapa.anda(p.x,p.y,r))&&p.x>=r&&p.x<=LARGURA_LIMIAR-r&&p.y>=r&&p.y<=ALTURA_LIMIAR-r&&!e.barreiras.some(b=>b.tipo==="pedra"&&perto(b,p)<b.r+r)});
  }
  if(e.sentinela)e.barreiras=[];
  if(trocaCenario&&e.sentinela&&!mapa){
    for(const j of e.jogadores){j.x=LARGURA_LIMIAR/2;j.y=ALTURA_LIMIAR/2;}
  }
  if(e.rotaObjetivos&&e.modo==="objetivos"){
    e.segredoRota=criarSegredoRotaWilddraw(e.rotaObjetivos.raiz,e.andar,e.bioma,e.jogadores,mapa?.pontos??[],q=>(!mapa||mapa.anda(q.x,q.y,.35))&&!e.barreiras.some(b=>b.tipo==="pedra"&&perto(q,b)<b.r+.5));
  }
  if(e.sentinelaDefesaV1&&e.sentinela){
    if(!e.defesaSentinela)e.defesaSentinela=criarDefesaSentinelaWilddraw(mapa?.centro??{x:LARGURA_LIMIAR/2,y:ALTURA_LIMIAR/2},e.jogadores.length);
    else avancarDefesaSentinelaWilddraw(e.defesaSentinela,e.andar,e.sementeTerreno??0);
  }
  if(e.modo==="arena"){prepararOfertas(e,"arena",55);return;}
  const f:FonteLimiar=primeiro||e.andar===1?"abertura":terminouGuardião&&(limpo||e.jogadores.some(j=>soma(j,"chamaGuia")))?"ônus":e.andar%4===1?"vigia":e.andar%4===0?"orvalho":"roleta";
  prepararOfertas(e,f, primeiro||e.andar===1?690:470);
}
const seráChefe=(e:EstadoLimiar)=>e.modo==="expedicao"&&e.combateV3?false:e.modo==="expedicao"||e.cercoInfinito?e.andar%5===0:e.andar===e.limite;
function atualizarModificadorOnda(e:EstadoLimiar){
  const mod=sortearModificadorWilddraw(e.onda??1,e.passo,e.ultimaOndaModificada??0,e.rng);
  if(mod){e.modificadorOnda=mod;e.ultimaOndaModificada=e.onda;for(const j of e.jogadores)if(viva(j))nota(e,j,mod.nome,j.id);}
}
function varianteFauna(e:EstadoLimiar,classe:ClasseCombateWilddraw,original:number){const campo=e.combateV3&&(!e.tituloEvento||e.cercoInfinito)?mapaDaPartidaWilddraw(e)?.campo:undefined,eco=campo?ecossistemaSubBiomaWilddraw(campo,e.bioma):undefined;return varianteEcossistemaWilddraw(classe,original,eco,e.rng);}
function nascerAleatorio(e:EstadoLimiar){const sorteio=e.objetivoCapitulo?sortearInimigoTemaCapituloWilddraw(e.onda??e.andar,e.rng,e.objetivoCapitulo.tema):sortearInimigoWilddraw(e.onda??e.andar,e.rng);nascer(e,sorteio.tipo,{...sorteio,variante:varianteFauna(e,sorteio.classe,sorteio.variante)});}
function nascerChefe(e:EstadoLimiar,classe:"subchefe"|"chefe"){
  const sorteio=sortearInimigoWilddraw(e.onda??e.andar,e.rng,classe);nascer(e,sorteio.tipo,sorteio);
  if(e.modo==="expedicao")for(const j of e.jogadores)if(viva(j)&&soma(j,"curaChefe")){const hp=j.hp;curar(e,j,j.teto);if(j.hp>hp&&j.cartas.includes("sentinela"))j.sinalCuraColosso=e.passo;}
}
function reforcarCapitulo(e:EstadoLimiar){
  const tempo=e.tempoCapitulo??0,onda=1+Math.floor(tempo/TICKS_ONDA);
  if(onda!==(e.onda??1)&&!e.chefeInvocado){e.onda=onda;if(e.objetivoCapitulo)e.objetivoCapitulo.tema=temaOndaCapituloWilddraw(e.sementeTerreno??0,e.andar,e.bioma,onda);atualizarModificadorOnda(e);for(const j of e.jogadores)if(viva(j))curar(e,j,j.teto*.12); }
  if(!e.subchefeInvocado&&tempo>=TICKS_SUBCHEFE){nascerChefe(e,"subchefe");e.subchefeInvocado=true;}
  if(!e.chefeInvocado&&tempo>=TICKS_CHEFE){nascerChefe(e,"chefe");e.chefeInvocado=true;}
  if(e.chefeInvocado)return;
  const limite=Math.min(30,4+e.jogadores.length*2+Math.floor(onda*1.2));
  const vivos=e.monstros.filter(m=>m.vida>0).length;
  const emboscada=e.objetivoCapitulo?.tema==="emboscada";
  const intervalo=Math.max(300,Math.floor(((onda<=2?540:750)-onda*32)*(emboscada?.85:1)));
  // Reforços leves quando o campo esvazia, sem exceder o teto da onda.
  const lote=tempo%intervalo===0?2+Math.floor(onda/3)+(emboscada?1:0):
    onda<=2&&tempo%240===0&&vivos<Math.min(limite,1+e.jogadores.length)?1:0;
  for(let i=0;i<Math.min(lote,limite-vivos);i++)nascerAleatorio(e);
}
const raioM=(m:MonstroLimiar)=>m.tipo==="colosso"?.83:m.tipo==="vigia"?.48:.31;
function nascer(e:EstadoLimiar,tipo:MonstroLimiar["tipo"],identidade?:ReturnType<typeof sortearInimigoWilddraw>){
  if(e.monstros.length>=(e.combateV3&&tipo!=="colosso"?36:38))return;
  const k=e.rng()*Math.PI*2;
  let x=clamp(14+Math.cos(k)*12,.8,27.2),y=clamp(8.6+Math.sin(k)*7.8,.8,17.2);
  const mapa=mapaDaPartidaWilddraw(e);
  if(e.sentinela){
    const lado=(e.andar-1+e.monstros.length)%4;
    const p=entradaSentinela(lado,LARGURA_LIMIAR,ALTURA_LIMIAR,e.rng,
      (x,y)=>!mapa||mapa.anda(x,y,.38),e.monstros);
    x=p.x;y=p.y;
  }else if(mapa){
    x=mapa.centro.x;y=mapa.centro.y;
    let nota=-Infinity;
    for(let i=0;i<19;i++){
      const p=mapa.pontos[Math.floor(e.rng()*mapa.pontos.length)];
      if(!p||!mapa.anda(p.x,p.y,.55)||!pontoSeguroPerigosWilddraw(e.perigosCapitulo,p))continue;
      const d=Math.min(...e.jogadores.filter(viva).map(j=>perto(j,p)));
      const ruido=e.rng()*.48;
      const abertura=e.combateV3&&e.modo==="expedicao"&&(e.tempoCapitulo??0)<2*TICKS_ONDA&&tipo!=="colosso";
      const atual=abertura?(d>=3.6?7-Math.abs(d-5.8)+ruido-(e.monstros.some(m=>perto(m,p)<1.2)?2:0):-Infinity):Math.min(d,7)+ruido;
      if(atual>nota){nota=atual;x=p.x;y=p.y;}
    }
  }
  if(e.combateV3&&e.modo==="expedicao"){
    const vivos=e.jogadores.filter(viva),ponto={x,y};
    const seguro=(p:Ponto)=>vivos.every(j=>perto(j,p)>=3.6)&&!obstaculosDestrutiveisWilddraw(e).some(o=>o.tipo==="pedra"&&perto(o,p)<o.r+.55)&&pontoSeguroPerigosWilddraw(e.perigosCapitulo,p);
    if(!seguro(ponto)){
      const pontos=mapa?.pontos??Array.from({length:48},(_,i)=>({x:1+(i%8)*26/7,y:1+Math.floor(i/8)*16/5}));
      const p=pontos.find(p=>(!mapa||mapa.anda(p.x,p.y,.55))&&seguro(p));
      if(!p&&tipo!=="colosso")return;
      if(p){x=p.x;y=p.y;}
    }
  }
  const n=e.jogadores.length, escala=1+(.15*n-.15)+(e.combateV3?.08:.12)*e.andar;
  const dificuldade=e.combateV3?dificuldadeOndaWilddraw(e.onda??1,e.modo==="expedicao"?e.andar:1):undefined;
  const classe=identidade?perfilClasseWilddraw(identidade.classe):undefined;
  const defesa=e.sentinela?inimigoSentinela(tipo,e.andar,n):undefined;
  const vida=defesa?defesa.vida:
    Math.round((tipo==="colosso"?150:tipo==="vigia"?61:tipo==="vesper"?26:34)*escala);
  const inicioCampanha=e.combateV3&&e.modo==="expedicao"&&tipo!=="colosso"?Math.min(1,.78+((e.onda??1)-1)*.11):1; const hp=Math.round(vida*(classe?.vida??1)*(e.sentinela?1:dificuldade?.vida??1)*inicioCampanha);
  e.monstros.push({x,y,tipo,...(identidade?{classe:identidade.classe,variante:identidade.variante}:{}),id:e.sequência++,vida:hp,max:hp,fase:0,frio:0,marca:0,proximo:e.passo+(defesa?defesa.primeiroAtaque+(66*e.rng()|0):30+(24*e.rng()|0)),dot:{x:0,y:0},últimoFrio:-999});
}
function entrar(e:EstadoLimiar){
  e.fase="batalha";e.stageTimer=0;
  if(seráChefe(e)){if(e.combateV3)nascerChefe(e,"chefe");else nascer(e,"colosso");}
  const n=e.sentinela?Math.min(34,4+e.jogadores.length*2+Math.floor(e.andar*1.1)+fatoresDefesaSentinelaWilddraw(e.defesaSentinela).extraMobs):
    e.combateV3&&e.modo==="expedicao"?Math.min(20,3+e.jogadores.length*2):Math.min(28,2+e.jogadores.length*2+e.andar);
  for(let i=0;i<n;i++){
    if(e.combateV3&&e.modo==="expedicao"&&i>=2+e.jogadores.length)nascer(e,"muda",{classe:"simples",tipo:"muda",variante:varianteFauna(e,"simples",Math.floor(e.rng()*3))});
    else if(e.combateV3)nascerAleatorio(e);else nascer(e,i%5===0?"vigia":i%3===0?"vesper":"muda");
  }
  for(const j of e.jogadores)if(soma(j,"lâminaInicial"))campo(e,j,2.25,.73,[],j,0,0,0,j.cartas.includes("triagem")?EFEITO_GUARDA_ENTRADA:0);
}
function mover(e:EstadoLimiar,p:Ponto,dx:number,dy:number,r=.31){
  const x=clamp(p.x+dx,r,LARGURA_LIMIAR-r),y=clamp(p.y+dy,r,ALTURA_LIMIAR-r);
  const mapa=mapaDaPartidaWilddraw(e);
  const toca=(a:number,b:number)=>(mapa&&!mapa.anda(a,b,Math.min(r,.26)))||obstaculosDestrutiveisWilddraw(e).some(o=>o.tipo==="pedra"&&perto(o,{x:a,y:b})<o.r+r);
  if(!toca(x,p.y))p.x=x;
  if(!toca(p.x,y))p.y=y;
}
function campo(e:EstadoLimiar,j:JogadorLimiar,r:number,f:number,el:Elemento[],p:Ponto=j,visualExtra=0,orbitaVisual=0,laminaVisual=0,efeitoVisual=0,familiar?:{tipo:number;indice:number}){
  if(!j.bot)for(const o of urnasAtivasWilddraw(e))if(perto(o,p)<=r)danificarUrna(e,o,potênciaLimiar(j,e.passo,false)*f,j.id,undefined,el);
  const estrutura=estruturaAtivaWilddraw(e);if(!j.bot&&estrutura&&perto(estrutura,p)<=r+estrutura.r)danificarEstrutura(e,estrutura,potênciaLimiar(j,e.passo,false)*f,j.id,undefined,el);
  const lamina=tipoLaminaVooWilddraw(visualExtra,efeitoVisual,laminaVisual),alvosLamina:Ponto[]=[];
  for(const m of e.monstros)if(m.vida>0&&perto(m,p)<=r){
    const antes=m.vida;
    atingir(e,j,m,potênciaLimiar(j,e.passo,false)*f,el,false);
    // Pontos registrados apenas para alvos realmente atingidos pelo laço de área.
    if(lamina&&m.vida<antes&&alvosLamina.length<9)alvosLamina.push({x:Math.round(m.x*100)/100,y:Math.round(m.y*100)/100});
  }
  e.eventos.push({tipo:"impacto",x:p.x,y:p.y,el:el[0],r,visual:visualPulsoWilddraw(j.cartas)|visualExtra,orbitaVisual:orbitaVisual||undefined,laminaVisual:laminaVisual||undefined,laminaElementos:laminaVisual?el:undefined,efeitoVisual:efeitoVisual||undefined,
    ...(lamina?{dono:j.id,deX:j.x,deY:j.y,alvosLamina}:{}),...(familiar?{dono:j.id,deX:j.x,deY:j.y,familiarVisual:familiar.tipo,familiarIndice:familiar.indice,familiarPasso:e.passo}:{})});
}
function ferir(e:EstadoLimiar,j:JogadorLimiar,valor:number,dono?:JogadorLimiar,elementalOuAmbiente=false){
  if(!viva(j)||j.invulnerável>e.passo)return;
  if(e.rng()<Math.min(.4,soma(j,"esquiva"))){if(j.cartas.includes("colibri"))j.sinalEsquiva=e.passo;if(j.cartas.includes("dado"))j.sinalFortuna=e.passo;return;}
  if(j.escudo>0){j.escudo--;if(j.familiarPermanenteV1?.escudoAte)j.familiarPermanenteV1.escudoAte=undefined;j.sinalEscudo=e.passo;j.invulnerável=e.passo+22;nota(e,j,"Escudo",j.id);return;}
  valor=danoAposEquipamentoWilddraw(j,valor,elementalOuAmbiente,{modo:e.modo,ranqueado:!e.combateV3,evento:!!e.tituloEvento,combateV3:!!e.combateV3});e.golpesNoAndar++;j.hp=Math.max(0,j.hp-valor);j.golpeAté=e.passo+250;
  j.invulnerável=e.passo+Math.min(130,37+soma(j,"breve")*39);if(j.cartas.includes("refúgio"))j.sedaAte=j.invulnerável;
  if(viva(j)&&soma(j,"lâminaResposta"))campo(e,j,2.7,1.7,[],j,0,0,0,j.cartas.includes("lferido")?EFEITO_LAMINA_RESPOSTA:0);
  if(j.hp===0&&j.revives>0){j.revives--;if(j.cartas.includes("retorno"))j.sinalRetorno=e.passo;j.hp=j.teto;j.invulnerável=e.passo+150;nota(e,j,"De volta ao Limiar",j.id);}
  else if(j.hp===0){j.quedouEm=e.passo;j.resgate=0;e.eventos.push({tipo:"queda",x:j.x,y:j.y,dono:j.id});if(dono){dono.pontos+=175;dono.abates++;}}
}
function atingir(e:EstadoLimiar,j:JogadorLimiar,m:MonstroLimiar,quantia:number,els:Elemento[],crit:boolean){
  if(m.vida<=0)return;
  const modificador=fatoresModificadorWilddraw(e.modificadorOnda,e.passo);
  const tatico=taticasAtivasWilddraw(e)?fatoresReforcoInimigoWilddraw(m,e.passo).recebido*protecaoEsquadraoWilddraw(e,m,j):1;const n=quantia*modificador.dano*fatoresClimaWilddraw(e,j,els).dano*(m.marca>e.passo?1.23:1)*(crit?1.65:1)*tatico;m.vida-=n;
  if(e.eventos.length<18)nota(e,m,String(Math.max(1,Math.round(n))),j.id);
  for(const el of els){
    const forte=j.aumentos.includes(el);
    if(el==="gelo"&&e.passo-m.últimoFrio>=150){m.últimoFrio=e.passo;m.frio=e.passo+(m.tipo==="colosso"?25:forte?108:64);if(!forte&&j.cartas.includes("gelo"))m.seloGeloAte=m.frio;if(forte&&j.cartas.includes("inverno"))m.invernoAte=m.frio;m.vida-=n*(forte?.31:.14);}
    if(el==="brasa"||el==="névoa"){m.dot.x=Math.max(m.dot.x,n*(forte?.48:.25));m.dot.y=Math.max(m.dot.y,e.passo+(el==="brasa"?170:280));if(el==="brasa"&&j.cartas.includes("brasa")&&!forte)m.seloBrasaAte=e.passo+170;if(el==="brasa"&&forte&&j.cartas.includes("solalto"))m.brasaSolarAte=e.passo+170;if(el==="névoa"&&!forte&&j.cartas.includes("veneno"))m.seloNevoaAte=e.passo+280;if(el==="névoa"&&forte&&j.cartas.includes("fungo"))m.esporosAte=e.passo+280;}
    if(el==="faísca")for(const o of e.monstros.filter(o=>o!==m&&o.vida>0&&perto(o,m)<(forte?4.4:2.7)).slice(0,forte?6:2)){
      // Mantém crédito de abate e impede recursão de corrente.
      atingir(e,j,o,n*(forte?.31:.18),[],false);if(forte&&j.cartas.includes("tormenta")&&e.eventos.length<80)e.eventos.push({tipo:"impacto",x:o.x,y:o.y,deX:m.x,deY:m.y,el:"faísca",r:.25,visual:VISUAL_TORMENTA});else if(!forte&&j.cartas.includes("raio")&&e.eventos.length<80)e.eventos.push({tipo:"impacto",x:o.x,y:o.y,deX:m.x,deY:m.y,el:"faísca",r:.25,efeitoVisual:EFEITO_SELO_FAISCA});
    }
  }
  m.fase=j.id;
  if(m.vida>0)return;
  if(e.acontecimentoV1?.fase==="ativo"&&e.acontecimentoV1.alvo===m.id)e.acontecimentoV1.alvoVencido=true;
  j.abates++;j.pontos+=m.tipo==="colosso"?410:40;
  e.favor+=m.tipo==="colosso"?6:1;
  for(const a of e.jogadores)if(viva(a)){
    a.xp+=m.tipo==="colosso"?5:1;
    if(a.xp>=próximoNível(a,!!e.combateV3)){
      a.xp-=próximoNível(a,!!e.combateV3);a.nível++;
      if(e.modo!=="arena") {if(e.ofertas[a.id])a.fila=Math.min(3,a.fila+1);else oferecer(e,a,"nível");}
    }
  }
  if(m.tipo==="colosso")e.chefes++;
  if(e.combateV3&&m.classe){
    if(m.classe==="chefe")e.chefeVencido=true;
    const saque=sortearSaqueWilddraw(m.classe,e.onda??e.andar,e.rng);
    largarSaque(e,m,"moeda",saque.moedas,j.id);largarSaque(e,m,"diamante",saque.diamantes,j.id);
  }
  if(j.bônusAté<e.passo)j.bônusAbate=0;
  j.bônusAbate=Math.min(.49,j.bônusAbate+soma(j,"abateDano"));j.bônusAté=e.passo+190;
  if(soma(j,"abateCura")>e.rng()){const hp=j.hp;curar(e,j,j.teto*.065);if(j.hp>hp&&j.cartas.includes("recolhe")){j.sinalNectarCacada=e.passo;j.nectarCacadaX=m.x;j.nectarCacadaY=m.y;}}
  const nItens=e.combateV3?e.itens.filter(i=>i.tipo==="coração"||i.tipo==="elixir").length:e.itens.length;
  const rolagem=nItens<13?e.rng():1;if(nItens<13&&rolagem<.15+soma(j,"potênciaPoção")*.10){
    e.itens.push({id:e.sequência++,x:m.x,y:m.y,tipo:e.rng()<.52?"coração":"elixir",até:e.passo+780,...(e.sentinela&&e.combateV3?{imantadoPara:j.id}:{}),colheita:rolagem>=.15&&j.cartas.includes("pomos")?true:undefined});
  }
  largarEquipamentoLimiar(e,j,m);
  e.eventos.push({tipo:"abate",x:m.x,y:m.y,dono:j.id,el:els[0],r:raioM(m),visual:visualPulsoWilddraw(j.cartas)});
  // Guarda a animação sem disparar cascatas de habilidade por abates de área.
  if(els.length&&soma(j,"lâminaAbate")>e.rng())e.eventos.push({tipo:"impacto",x:m.x,y:m.y,el:els[0],r:1.05});
}
const modoLootLimiar=(e:EstadoLimiar)=>e.combateV3&&(e.lootModo==="expedicao"&&e.modo==="expedicao"&&!e.tituloEvento||e.lootModo==="sentinela"&&e.modo==="surto"&&e.sentinela===true);
type EquipamentoNoChaoLimiar=EstadoLimiar["itens"][number] & {tipo:"equipamento";origemLoot:OrigemLootWilddraw;fichaLoot:string;donoSaque:number};
/** Gera a recompensa econômica pelo recibo, sem usar RNG de combate. */
function largarEquipamentoLimiar(e:EstadoLimiar,j:JogadorLimiar,m:MonstroLimiar){
  if(!modoLootLimiar(e)||j.bot||e.lootVaga!==j.id||!e.lootConta||!e.idPartidaSaldo||!(m.classe==="elite"||m.classe==="chefe"))return;
  const origem:OrigemLootWilddraw={partida:e.idPartidaSaldo,vaga:j.id,capitulo:e.andar,evento:m.id,bioma:e.bioma,fonte:m.classe};
  const ficha=itemDeLootWilddraw(origem);if(!ficha||e.itens.some(i=>i.tipo==="equipamento"&&i.origemLoot&&idLootWilddraw(i.origemLoot)===idLootWilddraw(origem)))return;
  const itens=e.itens.filter(i=>i.tipo==="equipamento");
  if(itens.length>=MAX_DROP_EQUIPAMENTO_WILDDRAW){if(m.classe!=="chefe")return;const maisAntigo=itens.find(i=>i.origemLoot?.fonte==="elite");if(!maisAntigo)return;e.itens=e.itens.filter(i=>i.id!==maisAntigo.id);}
  const mapa=mapaDaPartidaWilddraw(e);
  const origemChao=mapa&&!mapa.anda(m.x,m.y,.29)?mapa.pontos.reduce<{x:number;y:number}|undefined>((a,p)=>!a||perto(p,m)<perto(a,m)?p:a,undefined)??j:m;
  e.itens.push({id:e.sequência++,x:origemChao.x,y:origemChao.y,tipo:"equipamento",até:e.passo+3600,coletarApos:e.passo+ATRASO_DROP_EQUIPAMENTO_WILDDRAW,donoSaque:j.id,origemLoot:origem,fichaLoot:ficha.id,...(e.sentinela?{imantadoPara:j.id}:{})});
}
/** A autoridade local só propõe coleta quando o dono vivo alcançou o baú; outro
 * jogador, preview, evento, ranking, quadro remoto e item inválido não recebem nada. */
export function equipamentosColetaveisLimiar(e:EstadoLimiar,dono:number,conta:number):EquipamentoNoChaoLimiar[]{
  const j=e.jogadores.find(j=>j.id===dono);
  if(!modoLootLimiar(e)||e.lootVaga!==dono||e.lootConta!==conta||!j||!viva(j)||j.bot||e.fase!=="batalha"||Object.keys(e.ofertas).length)return [];
  return e.itens.filter((i):i is EquipamentoNoChaoLimiar=>i.tipo==="equipamento"&&i.donoSaque===dono&&!!i.origemLoot&&i.origemLoot.partida===e.idPartidaSaldo&&i.origemLoot.vaga===dono&&i.origemLoot.capitulo===e.andar&&i.origemLoot.bioma===e.bioma&&i.fichaLoot===itemDeLootWilddraw(i.origemLoot)?.id&&!!i.fichaLoot&&e.passo>= (i.coletarApos??Infinity)&&i.até>e.passo&&perto(i,j)<=.80);
}
/** Depois do recibo persistido (ou já existente), consome exatamente o objeto validado. */
export function confirmarColetaEquipamentoLimiar(e:EstadoLimiar,id:number,dono:number,conta:number){
  if(!equipamentosColetaveisLimiar(e,dono,conta).some(i=>i.id===id))return false;
  e.itens=e.itens.filter(i=>i.id!==id);return true;
}
const ehSaque=(item:EstadoLimiar["itens"][number])=>item.tipo==="moeda"||item.tipo==="diamante";
function largarSaque(e:EstadoLimiar,p:Ponto,tipo:"moeda"|"diamante",quantidade:number,dono?:number){
  if(quantidade<=0)return;
  const donoSaque=e.sentinela&&e.combateV3?dono:undefined;
  const existentes=e.itens.filter(i=>i.tipo===tipo&&i.donoSaque===donoSaque);
  // Limite de objetos e de tamanho do quadro de rede; pilhas acumulam valor, sem perder recompensas.
  const maisPerto=existentes.sort((a,b)=>perto(a,p)-perto(b,p))[0];
  if(maisPerto&&(perto(maisPerto,p)<.75||existentes.length>=(donoSaque!==undefined?(tipo==="moeda"?2:1):(tipo==="moeda"?12:4)))){maisPerto.quantidade=(maisPerto.quantidade??1)+quantidade;maisPerto.até=e.passo+30*60;return;}
  e.itens.push({id:e.sequência++,x:p.x,y:p.y,tipo,quantidade,até:e.passo+30*60,...(donoSaque!==undefined?{donoSaque,imantadoPara:donoSaque}:{})});
}
function danificarUrna(e:EstadoLimiar,o:ObjetoBiomaWilddraw,dano:number,dono:number,arma?:ArmaFantasiaWilddraw,elementos:Elemento[]=[]){const p=perfisObjetosWilddraw[e.bioma];if(!p)return;const n=e.destruicaoV1?danoMaterialWilddraw(p.forma,dano,arma,elementos):dano;if(!ferirUrnaWilddraw(o,n))return;largarSaque(e,o,"moeda",p.ouro,dono);nota(e,o,p.urna+" — destruído",dono);e.eventos.push({tipo:"impacto",x:o.x,y:o.y,r:.62});}
function danificarEstrutura(e:EstadoLimiar,o:EstruturaDestrutivelWilddraw,dano:number,dono:number,arma?:ArmaFantasiaWilddraw,elementos:Elemento[]=[]){
 const p=perfisObjetosWilddraw[e.bioma];if(!p||!e.destruicaoV1)return;
 const n=danoMaterialWilddraw(p.forma,dano,arma,elementos);if(n<=0)return;
 const caiu=ferirEstruturaWilddraw(o,n,e.passo);
 if(e.eventos.length<55)e.eventos.push({tipo:"impacto",x:o.x,y:o.y,r:caiu?.94:.36,el:elementos[0],dono,golpeArma:arma&&perfilArmaWilddraw(arma).classe==="corpo a corpo"?arma:undefined,deX:e.jogadores[dono]?.x,deY:e.jogadores[dono]?.y});
 if(caiu)nota(e,o,nomesEstruturasWilddraw[e.bioma]+" - passagem aberta",dono);
}
function recolherSaque(e:EstadoLimiar,j:JogadorLimiar,i:EstadoLimiar["itens"][number]){
  const quantidade=i.quantidade??1;
  if(i.tipo==="moeda")j.moedas=(j.moedas??0)+quantidade;else j.diamantes=(j.diamantes??0)+quantidade;
  nota(e,j,"+"+quantidade+(i.tipo==="moeda"?" ouro":" diamantes"),j.id);
}
function recolherRestante(e:EstadoLimiar){
  for(const i of e.itens.filter(ehSaque)){const j=e.jogadores.filter(viva).sort((a,b)=>perto(a,i)-perto(b,i))[0];if(j)recolherSaque(e,j,i);}
  e.itens=e.itens.filter(i=>!ehSaque(i));
}
function pulso(e:EstadoLimiar,p:Ponto,dono:number,ang:number,dano:number,í=false,opt:Partial<Pulso>={}){
  if(e.pulsos.length>=315)return;
  const v=í?.115:.33;
  e.pulsos.push({id:e.sequência++,x:p.x,y:p.y,sx:p.x,sy:p.y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,dono,dano,t:í?150:95,inimigo:í,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],visual:dono>=0?visualPulsoWilddraw(e.jogadores[dono]?.cartas??[]):0,r:í?.14:.105,...opt});
}
/** Companheiro permanente: um canal de habilidade próprio, sem ocupar cartas,
 * índices de familiares temporários, RNG de ataque/crítico ou pool de upgrades. */
function agirFamiliarPermanente(e:EstadoLimiar,j:JogadorLimiar,alvo?:MonstroLimiar){
  const f=j.familiarPermanenteV1,modelo=f&&familiarPermanenteWilddraw(f.id);
  if(!f||!modelo||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||j.bot||!viva(j)||!Number.isFinite(f.forca)||!Number.isSafeInteger(f.proximo)||f.forca<=0)return;
  if(f.escudoAte!==undefined&&e.passo>=f.escudoAte){if(j.escudo>0)j.escudo--;f.escudoAte=undefined;}
  if(e.passo<f.proximo)return;
  const p=posicaoFamiliarPermanenteWilddraw(j,e.passo),fator=fatorFamiliarPermanenteWilddraw(f);
  let destino:Ponto=j,agiu=false;
  const distancia=alvo&&perto(alvo,j);
  if(modelo.habilidade==="dardo"||modelo.habilidade==="geada"){
    if(!alvo||alvo.vida<=0||distancia===undefined||distancia>8||e.pulsos.length>=315)return;
    const gelo=modelo.habilidade==="geada";
    pulso(e,p,j.id,Math.atan2(alvo.y-p.y,alvo.x-p.x),potênciaLimiar(j,e.passo,false)*(gelo?.24:.38)*fator,false,
      {r:.13,t:45,visual:0,elementos:gelo?["gelo"]:[],familiarPermanente:f.id});
    destino=alvo;agiu=true;
  }else if(modelo.habilidade==="marca"){
    if(alvo&&alvo.vida>0&&distancia!==undefined&&distancia<=7&&alvo.marca<=e.passo){
      alvo.marca=e.passo+Math.round(90*fator);destino=alvo;agiu=true;
    }
  }else if(modelo.habilidade==="cura"){
    if(j.hp<j.teto*.70){curar(e,j,j.teto*.025*fator);agiu=true;}
  }else if(modelo.habilidade==="corrente"){
    const ameacas=e.monstros.filter(m=>m.vida>0&&m.tipo!=="colosso"&&perto(m,j)<2.9).sort((a,b)=>perto(a,j)-perto(b,j)).slice(0,2);
    for(const m of ameacas){
      const d=Math.max(.02,perto(m,j)),x=m.x,y=m.y;mover(e,m,(m.x-j.x)/d*.58*fator,(m.y-j.y)/d*.58*fator,raioM(m)*.7);
      if(perto(m,{x,y})>.02){destino=m;agiu=true;}
    }
  }else if(modelo.habilidade==="escudo"&&j.hp<j.teto*.8&&j.escudo===0&&distancia!==undefined&&distancia<4){
    j.escudo=1;f.escudoAte=e.passo+180;j.sinalEscudo=e.passo;agiu=true;
  }
  if(!agiu)return;
  f.proximo=e.passo+intervaloFamiliarPermanenteWilddraw(f);f.sinal=e.passo;f.alvoX=destino.x;f.alvoY=destino.y;
  if(e.eventos.length<80)e.eventos.push({tipo:"impacto",x:destino.x,y:destino.y,deX:p.x,deY:p.y,dono:j.id,familiarPermanente:f.id,familiarPermanenteFase:modelo.habilidade==="dardo"||modelo.habilidade==="geada"?"lancamento":"apoio",r:modelo.habilidade==="corrente"?1.3:.45});
}
export function armaAtivaLimiar(e:EstadoLimiar,j:JogadorLimiar):ArmaFantasiaWilddraw{return e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&armaFantasiaValida(j.armaV1)?j.armaV1:"arco";}
export function alcanceArmaLimiar(e:EstadoLimiar,j:JogadorLimiar){return (9.5+soma(j,"alcance"))*perfilArmaWilddraw(armaAtivaLimiar(e,j)).alcance;}
function alcanceCorpoJogadorLivre(e:EstadoLimiar,j:JogadorLimiar,p:Ponto){const m=mapaDaPartidaWilddraw(e);return caminhoCorporalLivre(j,p,m?(x,y)=>m.anda(x,y,.12):undefined,obstaculosDestrutiveisWilddraw(e,p));}
function intervaloArmaLimiar(e:EstadoLimiar,j:JogadorLimiar){
 const arma=armaAtivaLimiar(e,j),p=perfilArmaWilddraw(arma),carregou=soma(j,"carregar")||soma(j,"feixe")||soma(j,"anel");
 return Math.max(arma==="arco"?0:6,Math.round((cadênciaLimiar(j,e.passo)+(carregou?9:0)+(j.estáAndando&&!soma(j,"autônomo")?6:0))*fatoresClimaWilddraw(e,j).cadencia*p.intervalo));
}
function ataque(e:EstadoLimiar,j:JogadorLimiar,alvo:Ponto){
  const dx=alvo.x-j.x,dy=alvo.y-j.y,d=Math.hypot(dx,dy);
  const arma=armaAtivaLimiar(e,j),perfil=perfilArmaWilddraw(arma),alcance=alcanceArmaLimiar(e,j);
  if(d>alcance||perfil.classe==="corpo a corpo"&&!alcanceCorpoJogadorLivre(e,j,alvo))return;
  const opções=[0];
  const n=Math.min(3,soma(j,"frente"));
  for(let k=1;k<=n;k++) opções.push(-k*.12,k*.12);
  if(soma(j,"diagonal"))opções.push(-.54,.54);
  if(soma(j,"costas"))opções.push(Math.PI);
  if(soma(j,"rajada"))opções.push(.078,-.078);
  const ângulo=Math.atan2(dy,dx);
  j.miraX=Math.cos(ângulo);j.miraY=Math.sin(ângulo);
  const colosso="tipo" in alvo&&alvo.tipo==="colosso";if(colosso&&j.cartas.includes("sentinela"))j.sinalTiroColosso=e.passo;const horizonte=intensidadeHorizonte(j.cartas,d);if(horizonte>0){j.sinalHorizonte=e.passo;j.forcaHorizonte=horizonte;}const base=potênciaLimiar(j,e.passo,true,colosso?"colosso":"comum",d)*perfil.dano;
  const carregou=soma(j,"carregar")||soma(j,"feixe")||soma(j,"anel");
  if(soma(j,"anel"))campo(e,j,2.7+soma(j,"feixe")*.36,.42,j.infusões,j,j.cartas.includes("eclipse")?VISUAL_HALO:0);
  if(perfil.classe==="corpo a corpo"){
    const direcao=(P:Ponto)=>Math.cos(ângulo)*(P.x-j.x)+Math.sin(ângulo)*(P.y-j.y);
    const frente=e.monstros.filter(m=>m.vida>0&&perto(j,m)<=alcance&&direcao(m)>=perto(j,m)*.32&&alcanceCorpoJogadorLivre(e,j,m)).sort((a,b)=>perto(a,j)-perto(b,j));
    const limite=perfil.duasMaos?3:arma==="adaga"?1:2;
    for(const m of frente.slice(0,limite+Math.min(3,soma(j,"frente")))){const crit=e.rng()<.05+soma(j,"crítico")+(j.frenesi>e.passo?.18:0);atingir(e,j,m,base*(carregou?1.45:1),j.infusões,crit);e.eventos.push({tipo:"impacto",x:m.x,y:m.y,r:.62,el:j.infusões[0],dono:j.id,golpeArma:arma,deX:j.x,deY:j.y,...(crit?{criticoVisual:true,impactoCritico:base}:{} )});}
    for(const o of urnasAtivasWilddraw(e))if(perto(j,o)<=alcance&&direcao(o)>=perto(j,o)*.32&&alcanceCorpoJogadorLivre(e,j,o))danificarUrna(e,o,base,j.id,arma,j.infusões);
    const estrutura=estruturaAtivaWilddraw(e);if(estrutura&&!j.bot&&perto(j,estrutura)<=alcance&&direcao(estrutura)>=perto(j,estrutura)*.32&&alcanceCorpoJogadorLivre(e,j,estrutura))danificarEstrutura(e,estrutura,base,j.id,arma,j.infusões);
  }else for(const o of opções) pulso(e,j,j.id,ângulo+o,base*(carregou?1.45:1),false,{
    ...(arma!=="arco"?{armaV1:arma,vx:Math.cos(ângulo+o)*.33*perfil.velocidade,vy:Math.sin(ângulo+o)*.33*perfil.velocidade,t:Math.ceil(alcance/(.33*perfil.velocidade))+3}:{}),

    visual:visualPulsoWilddraw(j.cartas)|ecoDaRajada(soma(j,"rajada"),o)|lequeDaRajada(j.cartas,o)|frenteDaRajada(j.cartas,o)|costasDaRajada(j.cartas,o)|cometaDaRajada(j.cartas,!!carregou)|perfuranteDaRajada(j.cartas)|espiralDaDistancia(j.cartas,d),fura:Math.min(9,soma(j,"perfurar")+soma(j,"feixe")),paredes:Math.min(50,soma(j,"parede")),saltos:Math.min(5,soma(j,"ricochete")),dividir:!!soma(j,"dividir"),quer:!!soma(j,"guiada"),elementos:[...j.infusões],r:carregou?.19:.11,
  });
  if(soma(j,"meteoroAcerto")>e.rng())campo(e,j,soma(j,"meteoroDuplo")?2.2:1.72,.69,[ELEMENTOS[e.rng()*4|0]],alvo,(j.cartas.includes("tresceu")?VISUAL_PEDRAS:0)|(j.cartas.includes("chuva")?VISUAL_CHUVA:0));
  if(soma(j,"lâminaAcerto")>e.rng())campo(e,j,1.85,.42,soma(j,"lâminaElemento")?j.infusões:[],alvo,0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],false),j.cartas.includes("lacerto")?EFEITO_LAMINA_FENDA:0);
  j.cdPulso=arma!=="arco"&&j.armaAtaqueV1?.arma===arma?Math.max(e.passo+1,j.armaAtaqueV1.fim):e.passo+intervaloArmaLimiar(e,j);j.sinal=e.passo;
  e.eventos.push({tipo:"pulso",x:j.x,y:j.y,dono:j.id});
}
function danoEstruturaSentinela(e:EstadoLimiar,valor:number){
  const d=e.defesaSentinela;if(!d)return;const estavaDePe=d.integridade>0,dano=ferirEstruturaSentinelaWilddraw(d,valor,e.passo);if(estavaDePe&&d.integridade<=0){d.evento="regular";d.escudo=0;for(const j of e.jogadores)if(viva(j))j.invulnerável=Math.max(j.invulnerável,e.passo+48);nota(e,d,"Torre caída - defenda no chão");}
  if(dano&&e.eventos.length<80)nota(e,d,"Torre -"+dano);
}
function simularPulsos(e:EstadoLimiar){
  for(const b of e.pulsos){
    if(b.t<=0)continue;
    if(b.quer&&!b.inimigo){
      const próximo=e.monstros.filter(m=>m.vida>0&&!b.acertou.includes(m.id)).sort((x,y)=>perto(x,b)-perto(y,b))[0];
      if(próximo){const d=Math.max(.01,perto(próximo,b));b.vx=b.vx*.91+(próximo.x-b.x)/d*.028;b.vy=b.vy*.91+(próximo.y-b.y)/d*.028;}
    }
    b.x+=b.vx;b.y+=b.vy;b.t--;
    const fx=b.x<0||b.x>LARGURA_LIMIAR,fy=b.y<0||b.y>ALTURA_LIMIAR;
    if(fx||fy){
      if(b.paredes>0&&b.paredes<50){b.paredes--;if(fx)b.vx*=-1;if(fy)b.vy*=-1;b.x=clamp(b.x,.07,LARGURA_LIMIAR-.07);b.y=clamp(b.y,.07,ALTURA_LIMIAR-.07);if(!b.inimigo&&e.jogadores[b.dono]?.cartas.includes("quina")&&e.eventos.length<80)e.eventos.push({tipo:"impacto",x:b.x,y:b.y,r:.45,efeitoVisual:EFEITO_PAREDES_VIVAS});}
      else {b.t=0;continue;}
    }
    const estrutura=estruturaAtivaWilddraw(e);if(estrutura&&perto(estrutura,b)<estrutura.r+b.r){if(!b.inimigo&&e.jogadores[b.dono]&&!e.jogadores[b.dono].bot)danificarEstrutura(e,estrutura,b.dano,b.dono,b.armaV1??(b.familiarPermanente?undefined:"arco"),b.elementos);b.t=0;continue;}
    if(b.paredes<50&&e.barreiras.some(o=>o.tipo==="pedra"&&perto(o,b)<o.r-.08)){b.t=0;continue;}
    if(!b.inimigo&&b.paredes>=50&&((b.visual??0)&PODER_FENDA)!==0){const pedra=e.barreiras.find(o=>o.tipo==="pedra"&&perto(o,b)<o.r-.08);if(pedra&&!b.atravessandoPedra&&e.eventos.length<32)e.eventos.push({tipo:"impacto",x:b.x,y:b.y,r:Math.min(.8,pedra.r),visual:VISUAL_FENDA_PEDRA});b.atravessandoPedra=!!pedra;}
    if(b.inimigo){
      if(atingeEstruturaSentinelaWilddraw(e.defesaSentinela,b,b.r)){danoEstruturaSentinela(e,b.dano);b.t=0;continue;}
      const h=e.jogadores.find(o=>viva(o)&&perto(o,b)<b.r+.28);
      if(h){ferir(e,h,b.dano,undefined,b.elementos.length>0);b.t=0;}
    }
    if(b.inimigo)continue;
    const m=e.monstros.find(x=>x.vida>0&&!b.acertou.includes(x.id)&&perto(x,b)<raioM(x)+b.r);
    if(!m){const o=e.jogadores[b.dono]&&!e.jogadores[b.dono].bot?urnasAtivasWilddraw(e).find(o=>perto(o,b)<.41+b.r):undefined;if(o){danificarUrna(e,o,b.dano,b.dono,b.armaV1??(b.familiarPermanente?undefined:"arco"),b.elementos);b.t=0;}continue;}
    b.acertou.push(m.id);
    const j=e.jogadores[b.dono];let criticoVisual=false,impactoCritico:number|undefined;
    if(b.familiarPermanente){
      if(j&&e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&j.familiarPermanenteV1?.id===b.familiarPermanente)atingir(e,j,m,b.dano,b.elementos,false);
      e.eventos.push({tipo:"impacto",x:m.x,y:m.y,el:b.elementos[0],r:.35,dono:b.dono,familiarPermanente:b.familiarPermanente,familiarPermanenteFase:"impacto",deX:b.sx,deY:b.sy});
      b.t=0;continue;
    }
    if(j){const antes=m.vida,crit=e.rng()<.05+soma(j,"crítico")+(j.frenesi>e.passo?.18:0);criticoVisual=crit&&j.cartas.includes("asa");atingir(e,j,m,b.dano,b.elementos,crit);if(e.combateV3&&crit)impactoCritico=Math.max(0,antes-Math.max(0,m.vida))||undefined;
      if(antes>0&&m.vida<=0){
        if(soma(j,"meteoroAbate")>e.rng()){
          const elemento=ELEMENTOS[e.rng()*4|0];
          // A gravacao competitiva legada manteve o centro do abate. Nas partidas V3,
          // o efeito procura outro inimigo ainda vivo sem consumir aleatoriedade extra.
          let alvo:MonstroLimiar|undefined=m;
          if(e.combateV3){
            alvo=undefined;let melhor=Infinity;
            for(const o of e.monstros)if(o.id!==m.id&&o.vida>0){
              const d=(o.x-m.x)**2+(o.y-m.y)**2;
              if(d<melhor||d===melhor&&(!alvo||o.id<alvo.id)){alvo=o;melhor=d;}
            }
          }
          if(alvo)campo(e,j,1.85,.80,[elemento],alvo,0,0,0,j.cartas.includes("quedaabate")?EFEITO_FRAGMENTO_CADENTE:0);
        }
        if(soma(j,"lâminaAbate")>e.rng())campo(e,j,1.35,.55,soma(j,"lâminaElemento")?j.infusões:[],m,0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],false),j.cartas.includes("labate")?EFEITO_LAMINA_COLHEITA:0);
      }
    }
    e.eventos.push({tipo:"impacto",x:m.x,y:m.y,el:b.elementos[0],r:.40,visual:b.visual,criticoVisual:criticoVisual||undefined,...(impactoCritico?{impactoCritico,dono:b.dono}:{})});
    if(b.dividir){b.dividir=false;const a=Math.atan2(b.vy,b.vx);for(const q of [-.52,.52])pulso(e,b,b.dono,a+q,b.dano*.33,false,{acertou:[...b.acertou],elementos:[...b.elementos],t:21,visual:visualPulsoWilddraw(j?.cartas??[])|ramoDoContato(j?.cartas??[])});}
    const s=b.saltos>0?e.monstros.find(q=>q.vida>0&&!b.acertou.includes(q.id)&&perto(q,m)<4):undefined;
    if(s){if(j?.cartas.includes("reflete")&&e.eventos.length<80)e.eventos.push({tipo:"impacto",x:s.x,y:s.y,deX:m.x,deY:m.y,r:.25,visual:VISUAL_FIOS});b.saltos--;const d=Math.max(.01,perto(s,b));b.vx=(s.x-b.x)/d*.34;b.vy=(s.y-b.y)/d*.34;b.dano*=.7;}
    else if(b.fura>0)b.fura--;
    else b.t=0;
  }
  e.pulsos=e.pulsos.filter(b=>b.t>0);
}
function consome(e:EstadoLimiar,j:JogadorLimiar,item:"coração"|"elixir"){
  if(item==="coração"){
    const antesCura=j.hp;curar(e,j,j.teto*(.22+soma(j,"coraçãoCura")));if(j.cartas.includes("recipiente")&&j.hp-antesCura>j.teto*.22+.001)j.sinalVaso=e.passo;
    if(soma(j,"coraçãoVida")){const n=Math.round(100*soma(j,"coraçãoVida")),antes=j.teto;j.teto=Math.min(850,j.teto+n);curar(e,j,n);if(j.teto>antes&&j.cartas.includes("nutre"))j.sinalNutre=e.passo;}
    if(soma(j,"coraçãoDano")){const antes=soma(j,"força");j.a.força=Math.min(3,antes+soma(j,"coraçãoDano"));if(j.a.força>antes&&j.cartas.includes("coleciona")){j.sinalAmbar=e.passo;j.cargasAmbar=(j.cargasAmbar??0)+1;}}
    return;
  }
  curar(e,j,j.teto*.08);
  if(soma(j,"poçãoEscudo")){j.invulnerável=e.passo+120;if(j.cartas.includes("frascos"))j.estaseAte=j.invulnerável;}
  if(soma(j,"poçãoFrenesi"))j.frenesi=e.passo+360;
  if(soma(j,"poçãoLimpa")){e.pulsos=e.pulsos.filter(p=>!p.inimigo);campo(e,j,4,1.2,[],j,j.cartas.includes("limpa")?VISUAL_ANISTIA:0);}
  if(soma(j,"poçãoLâmina"))campo(e,j,3.2,1.25,soma(j,"lâminaElemento")?j.infusões:[],j,0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],false),j.cartas.includes("lpoção")?EFEITO_ELIXIR_ESTILHACOS:0);
  for(const el of j.elixires)campo(e,j,2.45,1.15,[el],j,0,0,0,el==="brasa"&&j.cartas.includes("tbrasa")?EFEITO_ELIXIR_RUBRO:el==="faísca"&&j.cartas.includes("traio")?EFEITO_ELIXIR_DOURADO:el==="névoa"&&j.cartas.includes("tveneno")?EFEITO_ELIXIR_VIOLETA:el==="gelo"&&j.cartas.includes("tgelo")?EFEITO_ELIXIR_POLAR:0);
}
/** A rota é decidida na autoridade da partida; uma vaga alheia não pode confirmá-la. */
export function escolherRotaLimiar(e:EstadoLimiar,id:IdRotaObjetivoWilddraw,autor:number){
  if(e.fase!=="ofertas"||!e.rotaObjetivos||!e.jogadores.some(j=>j.id===autor&&viva(j))||!confirmarRotaObjetivosWilddraw(e.rotaObjetivos,id,autor))return false;
  iniciarAndar(e);return true;
}
function cartaDoBotLimiar(e:EstadoLimiar,j:JogadorLimiar,cartas:string[]){
  const sorte=e.rng(),aleatoria=cartas[Math.floor(sorte*cartas.length)];
  if(!e.combateV3||e.modo!=="expedicao"||sorte<.24)return aleatoria;
  // O bot não conhece o futuro: prefere opções disponíveis que ajudam a
  // sobreviver ou atacar agora, mas mantém uma parcela de escolhas livres.
  let melhor=aleatoria,notaMelhor=-Infinity;
  for(const id of cartas){
    const f=CARTA_LIMIAR[id]?.efeito,a=f?.a??{},risco=j.hp<j.teto*.5?1.8:1;
    const nota=(a.força??0)*2+(a.cadência??0)*1.1+(a.passo??0)*1.8+(a.vida??0)*2*risco+(a.cura??0)*(risco-1)
      +(a.abateCura??0)*risco+(a.segunda??0)*.8*risco+(a.lentidão??0)*.7+(a.aura??0)*.5
      +(a.meteoro??0)*.6+(a.lâmina??0)*.6+(a.familiarRei??0)*.6+(f?.familiar?.length? .55:0)+(f?.órbita? .4:0)+(f?.infunde? .4:0)+(a.frente??0)*.4+(a.ricochete??0)*.2;
    if(nota>notaMelhor){melhor=id;notaMelhor=nota;}
  }
  return notaMelhor>.25?melhor:aleatoria;
}
function aplicarAcontecimentoWilddraw(e:EstadoLimiar){
  const acao=avancarAcontecimentoWilddraw(e);if(!acao)return;const a=acao.evento,p=PERFIS_ACONTECIMENTO_WILDDRAW[e.bioma],j=e.jogadores.find(j=>j.id===a.ator&&!j.bot);if(!p)return;
  if(acao.tipo==="aviso"){for(const k of e.jogadores)if(viva(k)&&!k.bot)nota(e,k,"Opcional: "+p[a.tipo],k.id);return;}
  if(acao.tipo==="expirou"){if(j)nota(e,j,"Acontecimento encerrado · sem penalidade",j.id);return;}
  if(acao.tipo==="invocar"){const antes=e.monstros.length,perfil=perfilClasseWilddraw("elite");nascer(e,perfil.tipo,{classe:"elite",tipo:perfil.tipo,variante:0});const m=e.monstros[antes];if(m){a.alvo=m.id;nota(e,m,p.cacada,j?.id);}else{a.fase="expirado";if(j)nota(e,j,"Caçada indisponível · sem penalidade",j.id);}return;}
  if(acao.tipo==="aceito"){if(j)nota(e,j,a.tipo==="mercador"?"Proteja o viajante por 3s":"Fique na área durante 3s",j.id);return;}
  if(acao.tipo==="premio"&&j){if(a.premio){j.moedas=(j.moedas??0)+a.premio;nota(e,j,"Evento concluído · +"+a.premio+" ouro",j.id);if(e.itens.filter(i=>i.tipo==="coração"||i.tipo==="elixir").length<13)e.itens.push({id:e.sequência++,x:j.x,y:j.y,tipo:a.tipo==="mercador"?"elixir":"coração",até:e.passo+780});}else nota(e,j,"Evento concluído",j.id);}
}
export function passoLimiar(e:EstadoLimiar,entradas:Entrada[]){garantirObjetosWilddraw(e);garantirSegredoCapituloWilddraw(e);garantirAcontecimentoWilddraw(e);garantirDestruicaoWilddraw(e);avancarClimaWilddraw(e);const antes=e.passo,chave=e.objetosBiomaV1?.chave,chaveSegredo=e.segredoCapituloV1?.chave,chaveAcontecimento=e.acontecimentoV1?.chave;passoLimiarInterno(e,entradas);garantirObjetosWilddraw(e);garantirSegredoCapituloWilddraw(e);garantirAcontecimentoWilddraw(e);garantirDestruicaoWilddraw(e);if(e.passo>antes&&chave===e.objetosBiomaV1?.chave)for(const r of avancarInteracoesObjetosWilddraw(e)){const j=e.jogadores.find(j=>j.id===r.ator);if(!j)continue;const p=perfisObjetosWilddraw[e.bioma];if(r.destino){j.x=r.destino.x;j.y=r.destino.y;j.invulnerável=Math.max(j.invulnerável,e.passo+45);nota(e,j,p.porta,j.id);}else if(r.efeito){const b=bencaosObjetosWilddraw[e.bioma];if(b.cura)curar(e,j,j.teto*b.cura);if(b.escudo)j.escudo=Math.max(j.escudo,b.escudo);if(b.frenesi)j.frenesi=Math.max(j.frenesi,e.passo+b.frenesi);nota(e,j,p.altar+" · "+textoBencaoObjetoWilddraw(b),j.id);}}if(e.passo>antes&&chaveSegredo===e.segredoCapituloV1?.chave){const r=avancarSegredoCapituloWilddraw(e);if(r){const j=e.jogadores.find(k=>k.id===r.ator);if(j){if(r.segredo.destino){j.x=r.segredo.destino.x;j.y=r.segredo.destino.y;j.invulnerável=Math.max(j.invulnerável,e.passo+45);}if(r.premio)largarSaque(e,j,"moeda",r.premio,j.id);nota(e,j,r.perfil.nome+" · Diário",j.id);}}}if(e.passo>antes&&chaveAcontecimento===e.acontecimentoV1?.chave)aplicarAcontecimentoWilddraw(e);atualizarRecorrentesWilddraw(e);}
function passoLimiarInterno(e:EstadoLimiar,entradas:Entrada[]){
  e.eventos=[];if(e.fase==="fim")return;if(e.combateV3){for(const [id,o] of Object.entries(e.ofertas)){const j=e.jogadores[Number(id)];if(!j||!viva(j)){delete e.ofertas[Number(id)];continue;}const limpa=sanitizarOfertaCartasWilddraw(j,o.cartas,j.índice);if(!limpa.alterada)continue;j.aAntes=!!entradas[j.id]?.a;j.bAntes=!!entradas[j.id]?.b;if(limpa.cartas.length){o.cartas=limpa.cartas;j.índice=limpa.indice;}else{delete e.ofertas[j.id];oferecer(e,j,o.fonte);}}}
  const rota=e.rotaObjetivos?.escolha;
  if(rota){
    const autorId=autorRotaObjetivosWilddraw(e.jogadores)?.id,autor=e.jogadores.find(j=>j.id===autorId);
    if(!autor){terminar(e,false);return;}
    rota.autor=autor.id;
    const n=entradas[autor.id],a=!!n?.a,b=!!n?.b;
    if(b&&!autor.bAntes)rota.indice=(rota.indice+1)%rota.opcoes.length;
    const confirma=!!autor.bot||a&&!autor.aAntes;
    for(const j of e.jogadores){j.aAntes=!!entradas[j.id]?.a;j.bAntes=!!entradas[j.id]?.b;}
    if(confirma)escolherRotaLimiar(e,rota.opcoes[rota.indice],autor.id);
    return;
  }
  if(e.fluxoV2&&(e.fase==="ofertas"||Object.keys(e.ofertas).length)){
    for(const j of e.jogadores){
      const o=e.ofertas[j.id],n=entradas[j.id],a=!!n?.a,b=!!n?.b;
      if(o&&viva(j)){
        if(b&&!j.bAntes)j.índice=(j.índice+1)%o.cartas.length;
        if((a&&!j.aAntes)||j.bot)aplicarCartaLimiar(e,j,j.bot?cartaDoBotLimiar(e,j,o.cartas):o.cartas[j.índice]);
      }else if(o){delete e.ofertas[j.id];}
      j.aAntes=a;j.bAntes=b;
    }
    if(e.fase==="ofertas"&&!Object.keys(e.ofertas).length)entrar(e);
    return;
  }
  e.passo++;
  if(e.fase==="ofertas"){
    for(const j of e.jogadores){
      const o=e.ofertas[j.id];if(!o)continue;
      const n=entradas[j.id];const a=!!n?.a,b=!!n?.b;
      if(b&&!j.bAntes)j.índice=(j.índice+1)%o.cartas.length;
      if((a&&!j.aAntes)||j.bot&&e.passo>=e.fimEm-410||e.passo>=e.fimEm)aplicarCartaLimiar(e,j,j.bot?cartaDoBotLimiar(e,j,o.cartas):o.cartas[j.índice]);
      j.aAntes=a;j.bAntes=b;
    }
    if((!Object.keys(e.ofertas).length && e.modo!=="arena") || e.passo>=e.fimEm)entrar(e);
    return;
  }
  if(e.fase!=="batalha")return;
  e.stageTimer++;
  if(e.combateV3){
    if(e.modificadorOnda&&e.passo>=e.modificadorOnda.ate)e.modificadorOnda=undefined;
    if(e.modo==="expedicao"){e.tempoCapitulo=(e.tempoCapitulo??0)+1;reforcarCapitulo(e);}
  }
  if(e.relógio>0)e.relógio--;
  for(const j of e.jogadores){
    if(!viva(j)){
      if(j.armaAtaqueV1)delete j.armaAtaqueV1;if(j.armaTrocaV1)delete j.armaTrocaV1;
      if(e.modo!=="arena"&&e.jogadores.some(k=>viva(k)&&perto(k,j)<1.16)){
        j.resgate++;if(j.resgate>=110){j.hp=Math.round(j.teto*.36);j.invulnerável=e.passo+135;nota(e,j,"De pé!",j.id);}
      }else j.resgate=Math.max(0,j.resgate-2);
      continue;
    }
    const t=entradas[j.id],a=!!t?.a,b=!!t?.b,tinhaOferta=!!e.ofertas[j.id],novaTroca=a&&!j.aAntes&&!tinhaOferta;
    const próximo=e.monstros.reduce<MonstroLimiar|undefined>((melhor,m)=>
      m.vida>0&&(!melhor||perto(j,m)<perto(j,melhor))?m:melhor,undefined);
    if(e.ofertas[j.id]){
      const o=e.ofertas[j.id];
      if(b&&!j.bAntes)j.índice=(j.índice+1)%o.cartas.length;
      if((a&&!j.aAntes)||j.bot)aplicarCartaLimiar(e,j,j.bot?cartaDoBotLimiar(e,j,o.cartas):o.cartas[j.índice]);
    }
    const d=t?.direcao?DIRECOES[t.direcao]:[0,0];
    let dx=clamp(t?.eixoX??d[0],-1,1),dy=clamp(t?.eixoY??d[1],-1,1);
    if(j.bot&&próximo){
      const dist=perto(j,próximo);
      const aliado=e.modo==="arena"?undefined:e.jogadores.find(o=>!viva(o)&&perto(j,o)<4.5);
      const destino=aliado??próximo;
      const alvo=mapaDaPartidaWilddraw(e)?.rumo(j,destino)??destino;
      const d0=Math.max(.01,perto(j,alvo));
      const avança=aliado?(d0>1?.82:0):dist<2.65?-.87:dist>5.6?.78:0;
      const desvio=aliado?0:Math.sin((e.passo+j.id*31)/25)*.43;
      dx=(alvo.x-j.x)*avança/d0-(alvo.y-j.y)*desvio/d0;
      dy=(alvo.y-j.y)*avança/d0+(alvo.x-j.x)*desvio/d0;
    }
    // Campanha V3: o bot médio precisa respeitar as paredes ao recuar;
    // inverter a rota até um inimigo empurrava-o para dentro de becos.
    if(j.bot&&e.combateV3&&e.modo==="expedicao"&&próximo&&!e.jogadores.some(o=>!viva(o)&&perto(j,o)<4.5)){
      const mapa=mapaDaPartidaWilddraw(e);
      const risco=perto(j,próximo);
      const cura=j.hp<j.teto*.72?e.itens.filter(i=>i.tipo==="coração"&&perto(i,j)<5&&e.monstros.every(m=>m.vida<=0||perto(i,m)>1.6)).sort((a,b)=>perto(a,j)-perto(b,j))[0]:undefined;
      if(cura&&risco>1.55){
        const alvo=mapa?.rumo(j,cura)??cura,d=Math.max(.01,perto(j,alvo));
        dx=(alvo.x-j.x)*.82/d;dy=(alvo.y-j.y)*.82/d;
      }else if(risco<3.5){
        const heading=Math.atan2(dy,dx);
        let melhor=-Infinity,mx=0,my=0;
        const inimigos=e.monstros.filter(m=>m.vida>0&&perto(m,j)<6);
        // Avalia movimentos possíveis, não altera atributos nem rouba o RNG.
        for(let i=0;i<12;i++){
          const a=heading+i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
          const p={x:j.x+c*.75,y:j.y+s*.75},q={x:j.x+c*.35,y:j.y+s*.35};
          if(p.x<.31||p.y<.31||p.x>LARGURA_LIMIAR-.31||p.y>ALTURA_LIMIAR-.31||
            mapa&&(!mapa.anda(p.x,p.y,.26)||!mapa.anda(q.x,q.y,.26))||
            e.barreiras.some(o=>o.tipo==="pedra"&&(perto(o,p)<o.r+.31||perto(o,q)<o.r+.31)))continue;
          const dist=Math.min(...inimigos.map(m=>perto(m,p)));
          const margem=Math.min(2,p.x,p.y,LARGURA_LIMIAR-p.x,ALTURA_LIMIAR-p.y);
          const espaco=mapa?[{x:p.x+1.2,y:p.y},{x:p.x-1.2,y:p.y},{x:p.x,y:p.y+1.2},{x:p.x,y:p.y-1.2}].filter(q=>mapa.anda(q.x,q.y,.26)).length:4;
          const nota=dist+Math.cos(a-heading)*.12+margem*.22+espaco*.14;
          if(nota>melhor){melhor=nota;mx=c;my=s;}
        }
        if(melhor>-Infinity){dx=mx*.86;dy=my*.86;}
      }
    }
    if(j.bot&&e.objetivoCapitulo&&!e.jogadores.some(o=>!viva(o)&&perto(j,o)<4.5)){
      const meta=alvoPendenteObjetivoWilddraw(e.objetivoCapitulo,j);
      if(meta){
        const alvo=mapaDaPartidaWilddraw(e)?.rumo(j,meta)??meta,d=Math.max(.01,perto(alvo,j));
        if(perto(j,meta)>meta.raio*.7){dx=(alvo.x-j.x)*.78/d;dy=(alvo.y-j.y)*.78/d;}else{dx=0;dy=0;}
      }
    }
    const den=Math.max(1,Math.hypot(dx,dy));dx/=den;dy/=den;
    j.estáAndando=!e.sentinela&&Math.abs(dx)+Math.abs(dy)>.11;
    j.cargasEsquiva??=2;
    if(j.cargasEsquiva<2&&e.passo>=j.dashCd){j.cargasEsquiva++;j.dashCd=e.passo+150;}
    if(b&&!j.bAntes&&!e.ofertas[j.id]&&j.estáAndando&&j.cargasEsquiva>0&&e.passo>=j.dashAte){
      if(j.cargasEsquiva===2)j.dashCd=e.passo+150;
      j.cargasEsquiva--;j.dashAte=e.passo+8;j.dashX=dx;j.dashY=dy;j.invulnerável=Math.max(j.invulnerável,e.passo+11);
    }
    if(e.sentinela&&b&&!j.bAntes&&!e.ofertas[j.id]&&j.cargasEsquiva>0&&e.passo>=j.invulnerável){
      if(j.cargasEsquiva===2)j.dashCd=e.passo+150;
      j.cargasEsquiva--;j.invulnerável=e.passo+22;
      nota(e,j,"Guarda",j.id);
    }
    if(!e.sentinela&&j.dashAte>e.passo){dx=j.dashX*2.6;dy=j.dashY*2.6;j.estáAndando=true;}
    const lento=e.barreiras.some(o=>o.tipo==="lago"&&perto(o,j)<o.r)&&soma(j,"passo")<.2?.61:1;
    const v=.089*Math.max(.4,lento*(1+Math.min(1,soma(j,"passo"))))*fatoresModificadorWilddraw(e.modificadorOnda,e.passo).movimento*fatorMovimentoPerigoWilddraw(e.perigosCapitulo,j,e.tempoCapitulo??0)*fatoresClimaWilddraw(e,j).movimento*fatorAcontecimentoWilddraw(e,j);
    if(!e.sentinela){const norma=Math.hypot(dx,dy);if(norma>.001){j.movX=dx/norma;j.movY=dy/norma;}}
    if(!e.sentinela)mover(e,j,dx*v,dy*v,clamp(.29+soma(j,"gigante")*.04-soma(j,"pequeno")*.11,.19,.46));
    j.passoParado=j.estáAndando?0:Math.min(400,j.passoParado+1);
    if(e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&disponivelTrocaWilddraw(j)){
      if(j.armaTrocaV1&&e.passo>=j.armaTrocaV1.fim){concluirTrocaEquipamentoWilddraw(j,j.armaTrocaV1.paraReserva);delete j.armaTrocaV1;}
      else if(novaTroca&&!j.armaTrocaV1&&e.passo>=j.dashAte){const troca=iniciarTrocaArmaWilddraw(j,e.passo);if(troca){j.armaTrocaV1=troca;j.cdPulso=Math.max(j.cdPulso,troca.fim);delete j.armaAtaqueV1;}}
    }
    j.aAntes=a;j.bAntes=b;
    const arma=armaAtivaLimiar(e,j),faseArma=j.armaAtaqueV1;
    if(!j.armaTrocaV1&&(e.passo>=j.cdPulso||arma!=="arco"&&faseArma&&!faseArma.resolvido&&e.passo>=faseArma.impacto)){
      const perfil=perfilArmaWilddraw(arma),alcance=alcanceArmaLimiar(e,j),corporal=perfil.classe==="corpo a corpo";
      const mob=corporal?e.monstros.filter(m=>m.vida>0&&perto(j,m)<=alcance&&alcanceCorpoJogadorLivre(e,j,m)).sort((a,b)=>perto(j,a)-perto(j,b))[0]:próximo;
      const estrutura=estruturaAtivaWilddraw(e),alvosCenario:Ponto[]=[...urnasAtivasWilddraw(e),...(estrutura?[estrutura]:[])];const alvo=mob&&perto(j,mob)<=alcance?mob:!j.bot?alvosCenario.filter(o=>perto(j,o)<=alcance&&(!corporal||alcanceCorpoJogadorLivre(e,j,o))).sort((a,b)=>perto(j,a)-perto(j,b))[0]:undefined;
      if(arma==="arco"){if(alvo)ataque(e,j,alvo);}
      else if(faseArma&&!faseArma.resolvido&&faseArma.arma===arma&&e.passo>=faseArma.impacto){
        faseArma.resolvido=true;if(alvo)ataque(e,j,alvo);
      }else if(alvo&&(!faseArma||faseArma.arma!==arma||e.passo>=faseArma.fim)){
        const fase=iniciarAtaqueArmaWilddraw(arma,e.passo,intervaloArmaLimiar(e,j));j.armaAtaqueV1=fase;j.cdPulso=fase.fim;j.sinal=e.passo;const d=perto(alvo,j)||1;j.miraX=(alvo.x-j.x)/d;j.miraY=(alvo.y-j.y)/d;
      }
    }
    if(j.estáAndando&&soma(j,"trilha")&&(e.passo+j.id*3)%19===0)campo(e,j,.95,.22,["brasa"],j,0,0,0,j.cartas.includes("trilha")?EFEITO_PASSOS_BRASA:0);
    if(soma(j,"vento")&&(e.passo+j.id*9)%142===0)campo(e,j,2.5,.56,[],j,j.cartas.includes("ventania")?VISUAL_VENDAVAL:0);
    if(soma(j,"meteoro")&&próximo&&(e.passo+j.id*17)%171===0)campo(e,j,soma(j,"meteoroChoque")?2.72:1.8,1.78,[ELEMENTOS[e.rng()*4|0]],próximo,j.cartas.includes("constelacao")?VISUAL_CONSTELACAO:0);
    if(soma(j,"lâmina")&&próximo&&(e.passo+j.id*9)%95===0)campo(e,j,1.2,.71*(1+soma(j,"lâminaForte"))*(1+soma(j,"lâminaDobro")),soma(j,"lâminaElemento")?j.infusões:[],próximo,j.cartas.includes("espectro")?VISUAL_LANTERNA:0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],true),j.cartas.includes("dança")?EFEITO_PONTE_LAMINAS:0);
    if(soma(j,"recupera")&&j.hp<j.teto*.33&&e.passo%98===0){const hp=j.hp;curar(e,j,j.teto*.053);if(j.hp>hp&&j.cartas.includes("respira"))j.sinalPulmao=e.passo;}
    const regentes=indicesRegente(j.cartas,j.familiares.length),faroleiros=indicesFaroleiro(j.cartas,j.familiares.length),corujas=indicesCoruja(j.cartas,j.familiares.length),mariposas=estilosMariposas(j.cartas,j.familiares.length);
    const estilosFamiliares=estilosFamiliaresWilddraw(j.cartas,j.familiares.length);
    j.familiares.forEach((f,i)=>{
      if(!próximo||(e.passo+j.id*27+i*21)%Math.max(25,56-Math.round(soma(j,"familiarRápido")*30))!==0)return;
      const el=ELEMENTOS.includes(f as Elemento)?[f as Elemento]:[];
      campo(e,j,.9+(f==="prisma"?.47:0),.54*(1+soma(j,"familiarForte"))*(f==="eco"?1+.20*soma(j,"familiarMulti"):1),el,próximo,(regentes.includes(i)?VISUAL_REGENTE:faroleiros.includes(i)?VISUAL_FAROLEIRO:0)|(j.cartas.includes("coro")?VISUAL_CORO:0),0,0,(corujas.includes(i)?EFEITO_CORUJA:0)|(j.cartas.includes("raçafam")?EFEITO_ORDEM_GUARDIAO:0)|(mariposas?.[i]===MARIPOSA_RUBRA?EFEITO_MARIPOSA_RUBRA:mariposas?.[i]===MARIPOSA_DOURADA?EFEITO_MARIPOSA_DOURADA:mariposas?.[i]===MARIPOSA_VIOLETA?EFEITO_MARIPOSA_VIOLETA:mariposas?.[i]===MARIPOSA_POLAR?EFEITO_MARIPOSA_POLAR:0),{tipo:estilosFamiliares[i]??5,indice:i});j.sinaisFamiliares??=[];j.sinaisFamiliares[i]=e.passo;if(mariposas?.[i]){j.sinaisMariposas??=[];j.sinaisMariposas[i]=e.passo;}if(corujas.includes(i))j.sinalCoruja=e.passo;if(j.cartas.includes("coro"))j.sinalCoro=e.passo;if(regentes.includes(i))j.sinalRegente=e.passo;if(faroleiros.includes(i))j.sinalFaroleiro=e.passo;
    });
    agirFamiliarPermanente(e,j,próximo);
    const estilosOrb=estilosOrbitasWilddraw(j.cartas,j.órbitas.length);
    j.órbitas.forEach((f,i)=>{
      if((e.passo+i*2+j.id)%14!==0)return;
      const p=posicaoOrbitaDoJogadorWilddraw(e.passo,i,j,e.jogadores,e.defesaSentinela);
      const el=ELEMENTOS.includes(f as Elemento)?[f as Elemento]:[];
      if(f==="cura"&&e.monstros.some(m=>m.vida>0&&perto(p,m)<.6))curar(e,j,j.teto*.018);
      campo(e,j,soma(j,"teia")?.74:.57,.43*(1+soma(j,"luaForte")),el,p,j.cartas.includes("trama")?VISUAL_TRAMA:0,estilosOrb?.[i]??0,0,j.cartas.includes("luaalta")?EFEITO_LUA_VERAO:0);
    });
  }
  const esquadra=planejarEsquadraoWilddraw(e),taticas=taticasAtivasWilddraw(e),antecipacao=antecipacaoAtivaWilddraw(e);if(antecipacao)e.antecipacaoMobV1=true;else if(e.antecipacaoMobV1){delete e.antecipacaoMobV1;for(const m of e.monstros)delete m.ataqueV1;}
  for(const m of e.monstros)if(m.vida>0){
    const alvo=e.jogadores.filter(viva).sort((a,b)=>perto(a,m)-perto(b,m))[0];if(!alvo)break;const plano=esquadra.get(m.id),reforco=taticas?fatoresReforcoInimigoWilddraw(m,e.passo):{movimento:1,dano:1,recebido:1};
    if(m.dot.y>e.passo&&e.passo%24===0)atingir(e,e.jogadores[m.fase]??alvo,m,m.dot.x,[],false);
    if(m.vida<=0||m.frio>e.passo){if(m.ataqueV1){delete m.ataqueV1;m.proximo=Math.max(m.proximo,e.passo+12);}continue;}
    if(m.ataqueV1&&e.passo>=m.ataqueV1.fim)delete m.ataqueV1;
    const ficha=e.sentinela?inimigoSentinela(m.tipo,e.andar,e.jogadores.length):undefined;
    const dist=Math.max(.02,perto(alvo,m));let v=ficha?.velocidade??(m.tipo==="vesper"?.069:m.tipo==="colosso"?.039:.044)*(1+Math.min(.28,e.andar*.022));
    const classe=m.classe?perfilClasseWilddraw(m.classe):undefined;
    const escala=e.combateV3?dificuldadeOndaWilddraw(e.onda??1,e.modo==="expedicao"?e.andar:1):undefined;
    const apoio=!taticas&&e.combateV3&&e.monstros.some(o=>o!==m&&o.classe==="suporte"&&o.vida>0&&perto(o,m)<3.4)?1.12:1;
    const campanha=e.combateV3&&e.modo==="expedicao",onda=e.onda??1;
    const ritmoCampanha=campanha?(m.tipo==="colosso"?.88:Math.min(.94,.63+.024*(onda-1))):1;
    const danoCampanha=campanha?(m.classe==="chefe"?.62:m.classe==="subchefe"?.55:Math.min(.68,.28+.028*(onda-1))*Math.min(1,.68+.16*(onda-1))):1;
    v*=(classe?.velocidade??1)*(ficha?1:escala?.movimento??1)*apoio*reforco.movimento*(plano?.velocidade??1)*ritmoCampanha*fatorMovimentoPerigoWilddraw(e.perigosCapitulo,m,e.tempoCapitulo??0)*fatoresDefesaSentinelaWilddraw(e.defesaSentinela).movimento*fatoresClimaWilddraw(e,m).movimento*fatorAcontecimentoWilddraw(e,m);
    const escalaDano=(classe?.dano??1)*(ficha?1:escala?.dano??1)*apoio*reforco.dano*danoCampanha;
    if(soma(alvo,"lentidão")&&dist<3.2)v*=.58;
    if(soma(alvo,"aura")&&dist<2.2){m.marca=e.passo+23;if(e.passo%22===0)atingir(e,alvo,m,potênciaLimiar(alvo,e.passo,false)*.37,[],false);}
    const corporal=e.combateV3?alcanceCorporalWilddraw(m.tipo,m.classe):undefined;
    const mapaCorporal=corporal?mapaDaPartidaWilddraw(e):undefined;
    const livre=()=>caminhoCorporalLivre(m,alvo,mapaCorporal?(x,y)=>mapaCorporal.anda(x,y,0):undefined,obstaculosDestrutiveisWilddraw(e));
    const faixa=corporal?.parada??plano?.distancia??ficha?.distanciaMira??(m.tipo==="vigia"?4.7:.34);
    const bloqueado=!!corporal&&dist<=corporal.golpe&&!livre();
    if(!m.ataqueV1&&(dist>faixa||bloqueado||plano?.retirar||plano?.destino&&perto(m,plano.destino)>(plano.parada??.26))){
      if(corporal&&!bloqueado&&dist<corporal.golpe)v=Math.min(v,Math.max(0,dist-faixa));
      const mapa=mapaDaPartidaWilddraw(e),pretendido=plano?.destino&&(!corporal||dist>corporal.golpe)?plano.destino:alvo;let destino:Ponto=pretendido;
      if(mapa&&!mapa.anda(pretendido.x,pretendido.y,.26)){
        if(plano?.retirar){const ang=Math.atan2(m.y-alvo.y,m.x-alvo.x);const alternativo=[.85,-.85,1.42,-1.42].map(g=>({x:m.x+Math.cos(ang+g)*.85,y:m.y+Math.sin(ang+g)*.85})).find(p=>mapa.anda(p.x,p.y,.26));destino=alternativo??m;if(!alternativo)v=0;}
        else destino=alvo;
      }
      if(plano?.destino&&destino===pretendido)v=Math.min(v,Math.max(0,perto(m,destino)-(plano.parada??.12)));
      const caminho=mapa?.rumo(m,destino,.26)??destino;
      const heading=Math.atan2(caminho.y-m.y,caminho.x-m.x);
      let andou=false;
      for(const giro of [0,.63,-.63,1.32,-1.32,2.23,-2.23]) {
        const x=m.x,y=m.y;mover(e,m,Math.cos(heading+giro)*v,Math.sin(heading+giro)*v,raioM(m)*.7);
        if(Math.hypot(m.x-x,m.y-y)>v*.25){andou=true;break;}
      }
      if(!ficha&&!andou&&e.passo%100===0)m.proximo=e.passo;
    }
    if(antecipacao){
      const a=m.ataqueV1,furia=m.tipo==="colosso"&&m.vida<m.max*.5;
      const golpe=corporal?.golpe??raioM(m)+.42,alcance=m.tipo==="colosso"?12:m.tipo==="vigia"?12:0;
      if(a&&!a.executado&&e.passo>=a.impacto){
        a.executado=true;m.sinalAtaque=e.passo;const alvoAvisado=e.jogadores.find(j=>j.id===a.alvo&&viva(j));
        if(a.corpo&&alvoAvisado&&alvoNoGolpeInimigoWilddraw(a,m,alvoAvisado,golpe)&&caminhoCorporalLivre(m,alvoAvisado,mapaCorporal?(x,y)=>mapaCorporal.anda(x,y,0):undefined,obstaculosDestrutiveisWilddraw(e)))ferir(e,alvoAvisado,(m.tipo==="colosso"?25:12)*escalaDano);
        if(a.projetil){const ang=Math.atan2(a.dy,a.dx),espalha=furia?[-.94,-.67,-.33,0,.33,.67,.94]:m.tipo==="colosso"?[-.67,-.33,0,.33,.67]:[0],projetilMob=codigoProjetilMobWilddraw(e.bioma,m);for(const o of espalha)pulso(e,m,-1,ang+o,(m.tipo==="colosso"?19:12)*escalaDano,true,{projetilMob});}
      }else if(!a&&e.passo>=m.proximo){
        const corpo=perto(alvo,m)<=golpe&&livre(),projetil=alcance>0&&perto(alvo,m)<alcance&&(m.tipo==="colosso"||caminhoCorporalLivre(m,alvo,undefined,obstaculosDestrutiveisWilddraw(e)));
        if(corpo||projetil){const ataque=iniciarAtaqueInimigoWilddraw(e,m,alvo,corpo,projetil);m.ataqueV1=ataque;m.proximo=Math.max(ataque.fim+1,e.passo+(m.tipo==="colosso"?(furia?66:95):m.tipo==="vigia"?125:45));}
      }
    }else if(e.passo>=m.proximo){
      const fúria=m.tipo==="colosso"&&m.vida<m.max*.5;
      m.proximo=e.passo+(ficha?.intervalo??(m.tipo==="colosso"?(fúria?66:95):m.tipo==="vigia"?125:45));
      const danoCorpo=(ficha?.dano??(m.tipo==="colosso"?25:12))*escalaDano;
      if(corporal?(perto(alvo,m)<=corporal.golpe&&livre()):dist<raioM(m)+.42){m.sinalAtaque=e.passo;ferir(e,alvo,danoCorpo);}
      if(m.tipo!=="vigia"&&atingeEstruturaSentinelaWilddraw(e.defesaSentinela,m,Math.max(.48,raioM(m)+.28))){m.sinalAtaque=e.passo;danoEstruturaSentinela(e,danoCorpo);}
      if((m.tipo==="vigia"||m.tipo==="colosso")&&dist<(ficha?.alcance??12)&&(!taticas||m.tipo==="colosso"||caminhoCorporalLivre(m,alvo,undefined,obstaculosDestrutiveisWilddraw(e)))){m.sinalAtaque=e.passo;
        const ângulo=Math.atan2(alvo.y-m.y,alvo.x-m.x);
        const espalha=fúria?[-.94,-.67,-.33,0,.33,.67,.94]:m.tipo==="colosso"?[-.67,-.33,0,.33,.67]:[0];
        const projetilMob=codigoProjetilMobWilddraw(e.bioma,m);
        for(const o of espalha)pulso(e,m,-1,ângulo+o,(ficha?Math.round(ficha.dano*.72):m.tipo==="colosso"?19:12)*escalaDano,true,{projetilMob});
      }
    }
  }
  simularPulsos(e);
  for(const p of e.perigosCapitulo??[]){
    const tempo=e.tempoCapitulo??0,perfil=PERFIL_PERIGO_WILDDRAW[p.tipo];
    if(atualizarDesarmePerigoWilddraw(p,e.jogadores)){
      if(e.eventos.length<80)e.eventos.push({tipo:"nota",x:p.controle.x,y:p.controle.y,texto:"Perigo desarmado"});
      continue;
    }
    const fase=fasePerigoWilddraw(p,tempo);
    if(!fase.pulso)continue;
    for(const j of e.jogadores)if(viva(j)&&perto(j,p)<=p.raio)ferir(e,j,perfil.dano,undefined,true);
    for(const m of e.monstros)if(m.vida>0&&perto(m,p)<=p.raio){
      const dano=Math.min(18,Math.max(perfil.mob,Math.round(m.max*(m.tipo==="colosso"?.012:.032))));
      const dono=e.jogadores.filter(viva).sort((a,b)=>perto(a,p)-perto(b,p))[0];
      // Abates estratégicos são creditados só a quem está perto da armadilha; à distância ela não termina a onda.
      if(dono&&perto(dono,p)<=7.5)atingir(e,dono,m,dano,[],false);
      else m.vida=Math.max(1,m.vida-dano);
    }
  }
  e.monstros=e.monstros.filter(x=>x.vida>0);
  e.itens=e.itens.filter(item=>{
    if(item.até<=e.passo)return false;
    if(item.tipo==="equipamento"){
      if(e.sentinela&&modoLootLimiar(e)&&e.passo>=(item.coletarApos??Infinity)){
        const dono=e.jogadores.find(j=>j.id===item.donoSaque&&viva(j)&&!j.bot);
        if(dono){item.imantadoPara=dono.id;avancarItemSentinelaWilddraw(item,dono);}
      }
      return true;
    }
    if(e.sentinela&&e.combateV3){
      const alvo=alvoImantadoSentinelaWilddraw(item,e.jogadores);if(!alvo)return true;
      if(!avancarItemSentinelaWilddraw(item,alvo))return true;
      if(item.tipo==="moeda"||item.tipo==="diamante")recolherSaque(e,alvo,item);else consome(e,alvo,item.tipo);
      return false;
    }
    if(item.tipo==="moeda"||item.tipo==="diamante"){
      const j=e.jogadores.filter(viva).sort((a,b)=>perto(item,a)-perto(item,b))[0];if(!j)return true;
      const d=perto(item,j);if(d<.67){recolherSaque(e,j,item);return false;}
      if(e.sentinela||d<1.8){const v=Math.min(d,e.sentinela?.18:.09);item.x+=(j.x-item.x)/d*v;item.y+=(j.y-item.y)/d*v;}
      return true;
    }
    const j=e.jogadores.find(p=>viva(p)&&perto(item,p)<.67);if(!j)return true;consome(e,j,item.tipo);return false;
  });
  if(e.modo==="arena"){
    if(!e.jogadores.some(viva)||e.relógio<=0||!e.monstros.length) {
      if(e.andar>=e.limite||!e.jogadores.some(viva)){terminar(e,true);return;}
      iniciarAndar(e);
    }
    return;
  }
  // A queda da torre não termina a partida: a defesa prossegue no solo até não haver sobreviventes.
  if(!e.jogadores.some(viva)){terminar(e,false);return;}
  if(e.combateV3&&e.modo==="expedicao"){
    if(e.objetivoCapitulo)atualizarObjetivoCapituloWilddraw(e.objetivoCapitulo,e.tempoCapitulo??0,e.jogadores,e.monstros);
    if(e.chefeVencido&&(!e.objetivoCapitulo||e.objetivoCapitulo.concluido)&&!e.monstros.some(m=>m.classe==="subchefe")&&!Object.keys(e.ofertas).length&&!e.itens.some(i=>i.tipo==="equipamento"&&e.jogadores.some(j=>j.id===i.donoSaque&&viva(j)))){marcarVitoriaRecorrenteWilddraw(e);registrarConclusaoCapituloLimiar(e);recolherRestante(e);if(e.capituloReplay)terminar(e,true);else iniciarAndar(e);}
    return;
  }
  if(e.modo==="objetivos"){
    if(objetivoLimiar(e.andar,e.rotaObjetivos?.atual).id==="resistir"&&e.relógio>0&&e.stageTimer%130===0&&e.monstros.length<20)
      {if(e.combateV3)nascerAleatorio(e);else nascer(e,e.stageTimer%260===0?"vigia":"vesper");}
    const concluida=resumoObjetivoLimiar(e).concluido;
    if(e.segredoRota&&e.rotaObjetivos){
      const premio=e.segredoRota.premio,ganhadores=revelarSegredoRotaWilddraw(e.segredoRota,e.jogadores,concluida,e.golpesNoAndar===0);
      if(ganhadores.length){
        e.rotaObjetivos.segredos++;
        for(const id of ganhadores){const j=e.jogadores.find(j=>j.id===id);if(j){j.moedas=(j.moedas??0)+premio;nota(e,j,e.segredoRota.titulo+" · +"+premio+" moedas",id);}}
      }
    }
    if(concluida&&!Object.keys(e.ofertas).length){
      if(e.combateV3)recolherRestante(e);
      if(e.andar>=e.limite)terminar(e,true);
      else if(e.rotaObjetivos){
        const autorId=autorRotaObjetivosWilddraw(e.jogadores)?.id,autor=e.jogadores.find(j=>j.id===autorId);
        if(!autor){terminar(e,false);return;}
        const prox=prepararProximaRotaObjetivosWilddraw(e.rotaObjetivos,e.rotaObjetivos.raiz,autor.id);
        if(prox==="escolha"){e.fase="ofertas";e.pulsos=[];e.monstros=[];e.itens=[];e.ofertas={};e.fimEm=0;}
        else if(prox==="avancar")iniciarAndar(e);
        else terminar(e,true);
      }else iniciarAndar(e);
    }
    return;
  }
  if((e.modo==="surto"||e.modo==="selo")&&e.relógio>0&&e.stageTimer%130===0&&e.monstros.length<20){if(e.combateV3)nascerAleatorio(e);else nascer(e,e.andar%3===0?"vigia":"vesper");}
  const fim=e.cercoInfinito?!e.monstros.length&&(!(e.sentinela&&e.combateV3)||!e.itens.length):e.modo==="surto"?e.relógio<=0&&(!seráChefe(e)||!e.monstros.some(m=>m.tipo==="colosso")):
    e.modo==="selo"?e.favor>=2+e.jogadores.length*2&&(!seráChefe(e)||!e.monstros.some(m=>m.tipo==="colosso")):!e.monstros.length;
  if((fim||e.modo==="selo"&&!e.monstros.length&&e.relógio<=0)&&(!e.fluxoV2||!Object.keys(e.ofertas).length)){if(e.combateV3)recolherRestante(e);if(e.limite>0&&e.andar>=e.limite)terminar(e,true);else iniciarAndar(e);}
}
// Prova efêmera emitida pela transição real; nunca enviada no quadro nem usada
// para acreditar resultado remoto/rankeado. O motor guarda a prova no ledger local.
const conclusoesPendentesWilddraw=new WeakMap<EstadoLimiar,ReciboCapituloWilddraw[]>();
export function conclusoesCapituloLimiar(e:EstadoLimiar):readonly ReciboCapituloWilddraw[]{return conclusoesPendentesWilddraw.get(e)??[];}
export function confirmarConclusaoCapituloLimiar(e:EstadoLimiar,r:ReciboCapituloWilddraw){
  const pendentes=conclusoesPendentesWilddraw.get(e);if(pendentes)conclusoesPendentesWilddraw.set(e,pendentes.filter(p=>p!==r));
}
function registrarConclusaoCapituloLimiar(e:EstadoLimiar){
  const j=e.jogadores[e.lootVaga??-1];
  if(e.capituloReplay||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||e.lootModo!=="expedicao"||!j||j.bot||!viva(j)||
    !e.lootConta||!e.idPartidaSaldo||!/^[0-9a-f]{32}$/.test(e.idPartidaSaldo)||!e.subchefeInvocado||!e.chefeInvocado||!e.chefeVencido||
    (e.tempoCapitulo??0)<TICKS_CHEFE||e.monstros.some(m=>m.classe==="chefe"||m.classe==="subchefe")||
    (e.objetivoCapitulo&&!e.objetivoCapitulo.concluido))return;
  const pendentes=conclusoesPendentesWilddraw.get(e)??[];
  const r={conta:e.lootConta,capitulo:e.andar,partida:e.idPartidaSaldo,vaga:j.id,bioma:e.bioma,tempo:e.tempoCapitulo!,passo:e.passo};
  pendentes.push(r);conclusoesPendentesWilddraw.set(e,pendentes);
}
function terminar(e:EstadoLimiar,v:boolean){
  e.fase="fim";e.vitória=v;
  e.resultado=v?e.jogadores.reduce((a,b)=>b.pontos>a.pontos?b:a).id:null;concluirTreinoFichasWilddraw(e);concluirRecorrentesWilddraw(e);
}


export function quadroLimiar(e:EstadoLimiar,para:number){
  return serializar({
    ...e,rng:undefined,lootVaga:undefined,lootConta:undefined,lootModo:undefined,itens:e.itens.map(i=>i.tipo==="equipamento"?{id:i.id,x:i.x,y:i.y,tipo:i.tipo,até:i.até,fichaLoot:i.fichaLoot,donoSaque:i.donoSaque}:i),segredoRota:segredoPublicoRotaWilddraw(e.segredoRota),
    jogadores:e.jogadores.map(j=>({id:j.id,...(armaAtivaLimiar(e,j)!=="arco"?{armaV1:armaAtivaLimiar(e,j),...(j.armaAtaqueV1?{armaAtaqueV1:{...j.armaAtaqueV1}}:{})}:{}),...(e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&disponivelTrocaWilddraw(j)?{armaPrincipalV1:j.armaPrincipalV1,armaReservaV1:j.armaReservaV1,...(j.armaAlternadaV1?{armaAlternadaV1:true}:{}),...(j.armaTrocaV1?{armaTrocaV1:{...j.armaTrocaV1}}:{})}:{}),...(j.familiarPermanenteV1?{familiarPermanenteV1:visualFamiliarPermanenteWilddraw(j.familiarPermanenteV1)}:{}),x:j.x,y:j.y,hp:j.hp,teto:j.teto,nível:j.nível,xp:j.xp,pontos:j.pontos,abates:j.abates,moedas:j.moedas,diamantes:j.diamantes,escudo:j.escudo,sinalEscudo:j.sinalEscudo,estáAndando:j.estáAndando,sinal:j.sinal,miraX:j.miraX,miraY:j.miraY,visualAlcance:alcanceArmaLimiar(e,j),dashAte:j.dashAte,cargasEsquiva:j.cargasEsquiva,órbitas:j.órbitas,visualPassivo:visualPassivoWilddraw(j.cartas),visualRegentes:indicesRegente(j.cartas,j.familiares.length).length||undefined,sinalRegente:j.sinalRegente,visualFaroleiros:indicesFaroleiro(j.cartas,j.familiares.length).length||undefined,sinalFaroleiro:j.sinalFaroleiro,sinalCoruja:j.sinalCoruja,visualCorujas:indicesCoruja(j.cartas,j.familiares.length).length||undefined,visualFamiliares:estilosFamiliaresWilddraw(j.cartas,j.familiares.length),sinaisFamiliares:j.sinaisFamiliares?.slice(0,7),visualMariposas:estilosMariposas(j.cartas,j.familiares.length),sinaisMariposas:j.sinaisMariposas,sinalCoro:j.sinalCoro,visualOrbitas:estilosOrbitasWilddraw(j.cartas,j.órbitas.length),bônusAbate:j.bônusAbate||undefined,bônusAté:j.bônusAbate?j.bônusAté:undefined,sinalAmbar:j.sinalAmbar,cargasAmbar:j.cargasAmbar,passoParado:j.cartas.includes("imóvel")?j.passoParado:undefined,movX:j.movX,movY:j.movY,sinalEsquiva:j.sinalEsquiva,sinalFortuna:j.sinalFortuna,sinalNutre:j.sinalNutre,sinalOrvalho:j.sinalOrvalho,sinalVaso:j.sinalVaso,sedaAte:j.sedaAte,estaseAte:j.estaseAte,sinalNectarVida:j.sinalNectarVida,sinalGotaCura:j.sinalGotaCura,sinalCuraColosso:j.sinalCuraColosso,sinalTiroColosso:j.sinalTiroColosso,sinalHorizonte:j.sinalHorizonte,sinalPulmao:j.sinalPulmao,sinalNectarCacada:j.sinalNectarCacada,nectarCacadaX:j.nectarCacadaX,nectarCacadaY:j.nectarCacadaY,forcaHorizonte:j.forcaHorizonte,golpeAté:j.cartas.includes("fechadura")?j.golpeAté:undefined,frenesi:j.cartas.includes("frascofuria")?j.frenesi:undefined,sinalRetorno:j.sinalRetorno,revives:j.revives||undefined,cartas:j.id===para?j.cartas:[],índice:j.id===para?j.índice:0,resgate:j.resgate,quedouEm:j.quedouEm})),
    monstros:e.monstros.map(m=>({id:m.id,tipo:m.tipo,classe:m.classe,variante:m.variante,...(m.taticaV1?{taticaV1:{...m.taticaV1}}:{}),...(m.ataqueV1?{ataqueV1:{...m.ataqueV1}}:{}),x:m.x,y:m.y,vida:m.vida,max:m.max,frio:m.frio,proximo:m.proximo,sinalAtaque:m.sinalAtaque,brasaSolarAte:m.brasaSolarAte,seloBrasaAte:m.seloBrasaAte,seloNevoaAte:m.seloNevoaAte,seloGeloAte:m.seloGeloAte,esporosAte:m.esporosAte,invernoAte:m.invernoAte})),
    ofertas:e.ofertas[para]?{[para]:e.ofertas[para]}:{},ofertasPendentes:Object.keys(e.ofertas).length,
    pulsos:undefined,
    pulsosCompactos:e.pulsos.map(p=>[Math.round(p.x*100),Math.round(p.y*100),Math.round(p.vx*100),Math.round(p.vy*100),Math.round(p.r*100),p.inimigo?1:0,p.elementos[0]?ELEMENTOS.indexOf(p.elementos[0])+1:0,...(p.inimigo?(p.projetilMob?[p.projetilMob]:[]):p.familiarPermanente?[0,p.familiarPermanente==="familiar-raposa-musgo"?1:2]:p.armaV1&&codigoArmaWilddraw(p.armaV1)>0?[quadroVisualPulsoWilddraw(p.visual),0,codigoArmaWilddraw(p.armaV1)]:p.visual?[quadroVisualPulsoWilddraw(p.visual)]:[])]),
    eventos:[],
  });
}

type QuadroParcial = EstadoLimiar & { pulsosCompactos?: unknown };
export function expandirQuadroLimiar(d:unknown):EstadoLimiar|null{
  const s=d as QuadroParcial|null;
  if(!s||s.antecipacaoMobV1!==undefined&&s.antecipacaoMobV1!==true||s.qualidadeCampoV2!==undefined&&s.qualidadeCampoV2!==true||!Array.isArray(s.itens)||s.itens.filter(i=>i?.tipo==="equipamento").length>MAX_DROP_EQUIPAMENTO_WILDDRAW||!Array.isArray(s.jogadores)||s.jogadores.length>8||s.jogadores.some(j=>!j||j.armaV1!==undefined&&!armaFantasiaValida(j.armaV1)||!ataqueArmaValidoWilddraw(j.armaAtaqueV1)||!validarTrocaArmaWilddraw(j)||j.armaAtaqueV1!==undefined&&j.armaAtaqueV1.arma!==j.armaV1)||!Array.isArray(s.monstros)||s.monstros.some(m=>!m||!validarTaticaQuadroWilddraw(m.taticaV1)||!validarAtaqueInimigoWilddraw(m.ataqueV1))||!validarClimaQuadroWilddraw(s.climaV1)||!validarObjetosQuadroWilddraw(s.objetosBiomaV1)||!validarDestruicaoQuadroWilddraw(s.destruicaoV1)||!validarSegredoCapituloWilddraw(s.segredoCapituloV1)||!validarChaveSegredoWilddraw(s.segredoSemPontoV1)||!validarAcontecimentoWilddraw(s.acontecimentoV1)||!chaveAcontecimentoValidaWilddraw(s.acontecimentoSemPontoV1)||!validarPerigosQuadroWilddraw(s.perigosCapitulo)||!validarDefesaSentinelaQuadroWilddraw(s.defesaSentinela)||!validarRotaObjetivosQuadroWilddraw(s.rotaObjetivos)||!validarSegredoRotaQuadroWilddraw(s.segredoRota)||!s.ofertas||!Array.isArray(s.pulsosCompactos)||s.pulsosCompactos.length>315)return null;
  const compactos=s.pulsosCompactos;
  if(compactos.some(a=>!Array.isArray(a)||(a.length!==7&&a.length!==8&&a.length!==9&&a.length!==10)||a.length===9&&(a[5]!==0||![1,2].includes(a[8]))||a.length===10&&(a[5]!==0||a[8]!==0||!armaDoCodigoWilddraw(a[9]))||!a.every((v,i)=>Number.isInteger(v)&&(i===7?v>=0&&v<2147483648:Math.abs(v)<10000))))return null;
  const pulsos=compactos.map((a,id)=>({
    id, x:a[0]/100,y:a[1]/100,vx:a[2]/100,vy:a[3]/100,r:a[4]/100,inimigo:a[5]===1,elementos:a[6]>=1&&a[6]<=4?[ELEMENTOS[a[6]-1]]:[],visual:a[5]===1?0:quadroVisualPulsoWilddraw(a[7]),projetilMob:a[5]===1?lerCodigoProjetilMobWilddraw(a[7]):undefined,...(a.length===9?{familiarPermanente:(a[8]===1?"familiar-raposa-musgo":"familiar-coruja-geada") as FamiliarIdWilddraw}:{}),...(a.length===10?{armaV1:armaDoCodigoWilddraw(a[9])}:{}),
    sx:0,sy:0,dono:-1,dano:0,t:0,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],
  }));
  const jogadores=s.jogadores.map(j=>{
    if(!j.familiarPermanenteV1)return j;
    const visual=visualFamiliarPermanenteWilddraw(j.familiarPermanenteV1);
    return {...j,familiarPermanenteV1:visual?{...visual,forca:0,proximo:Number.MAX_SAFE_INTEGER}:undefined};
  });
  return {...s,jogadores,pulsos};
}
