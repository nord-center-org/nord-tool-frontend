import { orcamentoVfxWilddraw } from "./orcamentoVfxWilddraw";
import { nivelRastroWilddraw, perfilRastroWilddraw, poseImpactoCombateWilddraw } from "./animacaoCombateWilddraw";
import { elevacaoSentinelaWilddraw, alturaDisparoSentinelaWilddraw } from "./torreSentinelaWilddraw";
import { amostraTrajetoSentinelaWilddraw } from "./trajetoSentinelaWilddraw";
import { COR_EL } from "@/react-app/utils/games/cartasLimiar";
import { poseProjetilFamiliarPermanenteWilddraw, poseEfeitoFamiliarPermanenteWilddraw } from "./efeitosFamiliaresPermanentesWilddraw";
import { poseProjetilMobWilddraw } from "./projeteisMobWilddraw";
import { PODER_LEQUE, poseLeque, CORES_LEQUE } from "./poderLequeWilddraw";
import { PODER_FENDA, poseFenda, CORES_FENDA, VISUAL_FENDA_PEDRA, impactoFenda } from "./poderFendaWilddraw";
import { PODER_SOLALTO, poseSolalto, CORES_SOLALTO } from "./poderSolaltoWilddraw";
import { PODER_FONGO, poseFungo, CORES_FONGO } from "./poderFungoWilddraw";
import { PODER_INVERNO, poseInverno, CORES_INVERNO } from "./poderInvernoWilddraw";
import { PODER_ESPIRAL_CURTA, poseEspiral, CORES_ESPIRAL } from "./poderEspiralCurtaWilddraw";
import { PODER_REFLEXO_COSTAS, poseReflexoCostas, CORES_COSTAS } from "./poderReflexoCostasWilddraw";
import { PODER_RAMO, poseRamo, CORES_RAMO } from "./poderRamoWilddraw";
import { PODER_PERFURANTE, posePerfurante, CORES_PERFURANTE, impactoPerfurante } from "./poderPerfuranteWilddraw";
import { PODER_COMETA, poseCometa, CORES_COMETA } from "./poderCometaWilddraw";
import { PODER_PAR_PONTAS, poseParPontas } from "./poderParPontasWilddraw";
import { PODER_LUZ_ESTILHACADA, poseLuzEstilhacada, CORES_LUZ_ESTILHACADA } from "./poderLuzEstilhacadaWilddraw";
import { PODER_ECO, poseEco, COR_ECO } from "./poderEcoWilddraw";
import { PODER_BUSSOLA, poseBussola, CORES_BUSSOLA } from "./poderBussolaWilddraw";
import { PODER_BIGORNA, poseBigorna, CORES_BIGORNA, impactoBigorna } from "./poderBigornaWilddraw";
import { PODER_MERIDIANO, poseMeridiano, CORES_MERIDIANO } from "./poderMeridianoWilddraw";
import { PODER_QUARTZO, poseQuartzo, CORES_QUARTZO, impactoQuartzo } from "./poderQuartzoWilddraw";
import { perfilArmaWilddraw, armaFantasiaValida } from "./catalogoArmasFantasiaWilddraw";
import { poseDropEquipamentoWilddraw } from "./lootFisicoWilddraw";
import { poseItemWilddraw } from "./visuaisItensEAurasWilddraw";
import { poseColheita, CORES_COLHEITA } from "./poderColheitaWilddraw";
import { type EstiloMeteoroWilddraw, tipoMeteoroWilddraw, poseMeteoroWilddraw } from "./meteorosWilddraw";
import { type TipoLaminaVoo, tipoLaminaVooWilddraw, poseLaminaVooWilddraw } from "./laminasVooWilddraw";
import { chaveVfxFlechaWilddraw } from "./vfxWilddraw/filaVfxFlechaWilddraw";
import { faiscasFlechaWilddraw } from "../../../../utils/games/impactoFlechaWilddraw.ts";
import { poseImpactoCriticoWilddraw } from "./impactoCriticoWilddraw";
import { trilhasContatoArmaWilddraw } from "./ataqueArmaWilddraw";
import { TRANSFORMACAO_WILDDRAW } from "./mapaPartidaWilddraw";
import { poseDisparoFamiliarWilddraw } from "./familiaresVisuaisWilddraw";
import { LAMINA_IRMA, LAMINA_TEMPERA, LAMINA_ESCRITA } from "./visuaisLaminaWilddraw";
import { VISUAL_FIOS, poseFios, CORES_FIOS } from "./poderFiosWilddraw";
import { VISUAL_ANISTIA, poseAnistia, CORES_ANISTIA } from "./poderAnistiaWilddraw";
import { VISUAL_VENDAVAL, poseVendaval, CORES_VENDAVAL } from "./poderVendavalWilddraw";
import { EFEITO_MARIPOSA_POLAR, impactoPolar, CORES_POLAR } from "./poderMariposaPolarWilddraw";
import { EFEITO_MARIPOSA_VIOLETA, impactoVioleta, CORES_VIOLETA } from "./poderMariposaVioletaWilddraw";
import { EFEITO_MARIPOSA_DOURADA, impactoDourada, CORES_DOURADA } from "./poderMariposaDouradaWilddraw";
import { EFEITO_MARIPOSA_RUBRA, impactoRubra, CORES_RUBRA } from "./poderMariposaRubraWilddraw";
import { EFEITO_PASSOS_BRASA, posePassosBrasa, CORES_PASSOS } from "./poderPassosBrasaWilddraw";
import { EFEITO_PAREDES_VIVAS, poseParedes, CORES_PAREDES } from "./poderParedesVivasWilddraw";
import { EFEITO_PONTE_LAMINAS, posePonte, CORES_PONTE } from "./poderPonteLaminasWilddraw";
import { EFEITO_GUARDA_ENTRADA, poseGuardaEntrada, CORES_GUARDA_ENTRADA } from "./poderGuardaEntradaWilddraw";
import { EFEITO_LUA_VERAO, impactoLuaVerao, CORES_LUA_VERAO } from "./poderLuaVeraoWilddraw";
import { EFEITO_ORDEM_GUARDIAO, poseOrdem, CORES_ORDEM } from "./poderOrdemGuardiaoWilddraw";
import { EFEITO_CORUJA, impactoCoruja, CORES_CORUJA } from "./poderCorujaWilddraw";
import { EFEITO_SELO_FAISCA, poseSeloFaisca, CORES_SELO_FAISCA } from "./poderSeloFaiscaWilddraw";
import { poseVooSal, CORES_VOO_SAL } from "./poderVooSalWilddraw";
import { EFEITO_ELIXIR_ESTILHACOS, poseElixirEstilhacos } from "./poderElixirEstilhacosWilddraw";
import { EFEITO_LAMINA_COLHEITA, poseLaminaColheita } from "./poderLaminaColheitaWilddraw";
import { EFEITO_LAMINA_RESPOSTA, poseLaminaResposta } from "./poderLaminaRespostaWilddraw";
import { EFEITO_LAMINA_FENDA, poseLaminaFenda } from "./poderLaminaFendaWilddraw";
import { poseIrma, CORES_IRMA } from "./poderIrmaWilddraw";
import { poseTempera, CORES_TEMPERA } from "./poderTemperaWilddraw";
import { poseEscrita } from "./poderEscritaWilddraw";
import { VISUAL_LANTERNA, poseLanterna, CORES_LANTERNA } from "./poderLanternaWilddraw";
import { ESTILO_AMBAR, impactoLuaAmbar } from "./poderLuasAmbarWilddraw";
import { ESTILO_JACARANDA, impactoLuaJacaranda } from "./poderLuasJacarandaWilddraw";
import { ESTILO_GEADA, impactoLuaGeada } from "./poderLuasGeadaWilddraw";
import { ESTILO_SALVIA, impactoLuaSalvia } from "./poderLuasSalviaWilddraw";
import { ESTILO_FERRUGEM, impactoFerrugem } from "./poderLuasFerrugemWilddraw";
import { ESTILO_QUATRO_LUAS, ESTILO_ORBITA_PRISMA } from "./visuaisOrbitasWilddraw";
import { impactoQuatroLuas, CORES_QUATRO_LUAS } from "./poderQuatroLuasWilddraw";
import { impactoOrbPrisma, CORES_ORBPRISMA } from "./poderOrbPrismaWilddraw";
import { VISUAL_CORO, impactoCoro, CORES_CORO } from "./poderCoroWilddraw";
import { VISUAL_FAROLEIRO, impactoFaroleiro, CORES_FAROLEIRO } from "./poderFaroleiroWilddraw";
import { VISUAL_TORMENTA, poseTormenta, CORES_TORMENTA } from "./poderTormentaWilddraw";
import { VISUAL_HALO, poseHalo, CORES_HALO } from "./poderHaloWilddraw";
import { VISUAL_TRAMA, CORES_TRAMA } from "./poderTramaWilddraw";
import { VISUAL_REGENTE, impactoRegente, CORES_REGENTE } from "./poderRegenteWilddraw";
import { destaquesVisiveisWilddraw, poseDestaqueVfxWilddraw } from "./destaquesVfxWilddraw";
import type { ContextoCenaLimiarWilddraw } from './recursosCenaLimiarWilddraw';
import type {prepararQuadroCenaLimiarWilddraw} from './prepararQuadroCenaLimiarWilddraw';
export function renderizarQuadroCenaLimiarWilddraw(recursosCena:ContextoCenaLimiarWilddraw,quadroCena:Exclude<ReturnType<typeof prepararQuadroCenaLimiarWilddraw>,false>){
recursosCena.elevarEfeito=()=>0; const idsTrajeto=new Set<number>(); const vfx=orcamentoVfxWilddraw(quadroCena.e.pulsos.length,quadroCena.e.monstros.length,quadroCena.fx.length,quadroCena.e.jogadores.length,quadroCena.nivelMinimoFeedback),densidadeRastro=nivelRastroWilddraw(vfx.rastro);
for(const original of quadroCena.e.pulsos){
        const vista=recursosCena.animacaoCombate.projetil(original.id);
        const p0=vista?{...original,id:vista.idVisual,x:vista.x,y:vista.y}:original;
        const idTrajeto=vista?.idVisual??original.id,centroTorre=recursosCena.terrenoAtivo?.centro;
        const trajeto=recursosCena.torreAtiva&&!p0.inimigo&&centroTorre?recursosCena.trajetosSentinela.amostrar(idTrajeto,original,centroTorre,quadroCena.e.jogadores,quadroCena.e.monstros,recursosCena.elevar,elevacaoSentinelaWilddraw()):!p0.inimigo?recursosCena.trajetosSentinela.ler(idTrajeto):undefined;
        if(trajeto)idsTrajeto.add(idTrajeto);
        const pitch=trajeto?amostraTrajetoSentinelaWilddraw(trajeto,p0.x,p0.y).pitch:0;
        recursosCena.elevarEfeito=trajeto?(x,y)=>amostraTrajetoSentinelaWilddraw(trajeto,x,y).z-recursosCena.elevar(x,y):()=>0;
        const a=Math.atan2(-p0.vy,p0.vx),c=p0.inimigo?"#fd93a0":p0.elementos[0]?COR_EL[p0.elementos[0]]:"#fce5a2";
        const ux=Math.cos(a),uy=-Math.sin(a),vel=Math.hypot(p0.vx,p0.vy);
        const perfil=perfilRastroWilddraw(vel,(vista?.dist??0)/Math.max(.0001,vel),p0.inimigo,!!p0.visual);
        if(p0.familiarPermanente){for(const v of poseProjetilFamiliarPermanenteWilddraw(p0.familiarPermanente,p0,perfil.dist,quadroCena.t))quadroCena.pintarPermanente(v);continue;}
        const estiloMob=p0.inimigo?poseProjetilMobWilddraw(p0.projetilMob,quadroCena.t,p0.id,p0.r):undefined;
        if(estiloMob){
          for(const k of estiloMob.pecas)if(k.op>.1){
            // Posições relativas à trajetória real, sem antecipar o movimento autoritativo.
            const fade=Math.max(.4,k.op),frente=k.frente<0?Math.max(k.frente,-Math.max(.04,perfil.dist)):k.frente;
            recursosCena.inst(recursosCena.projetilMobLotes[k.forma],p0.x+ux*frente-uy*k.lado,p0.y+uy*frente+ux*k.lado,k.z,k.sx*fade,k.sy*fade,k.sz*fade,k.cor,a+k.giro,k.forma==="disk"?.35:0,k.forma==="ring"?Math.PI*.25:0);
          }
          continue;
        }
        // Rastro curto e afilado, limitado à parte efetivamente percorrida e reiniciado no ricochete.
        const inicio=Math.min(perfil.dist,.18),comprimento=Math.max(0,perfil.dist-inicio);
        for(let i=0;i<densidadeRastro&&comprimento>.045;i++){
          const f=(i+.5)/densidadeRastro,tam=comprimento/densidadeRastro,dist=inicio+f*comprimento,gross=perfil.largura*(1-f)*(.65+.35*Math.sin(quadroCena.t*14+p0.id));
          recursosCena.inst(recursosCena.trilhaFlecha,p0.x-ux*dist,p0.y-uy*dist,perfil.altura,tam*1.04,Math.max(.009,gross),Math.max(.009,gross*.62),c,a,0,0,pitch);
        }
        if(!p0.inimigo&&((p0.visual??0)&PODER_LEQUE)!==0){const v=poseLeque(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.lequeSetas,p0.x,p0.y,.66,.25,.075,.068,CORES_LEQUE.nucleo,a);for(const k of v.asas)recursosCena.inst(recursosCena.lequeSetas,p0.x-ux*.11-uy*k.l*v.abertura,p0.y-uy*.11+ux*k.l*v.abertura,.66,.22,.065,.05,CORES_LEQUE.asa,a+k.giro);for(const k of v.rastro)recursosCena.inst(recursosCena.lequeRastro,p0.x-ux*k.d,p0.y-uy*k.d,.65,k.tam*2,k.tam,k.tam,CORES_LEQUE.rastro,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_FENDA)!==0){const v=poseFenda(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.fendaPulsos,p0.x,p0.y,.68,.27,v.raio,v.raio*.85,CORES_FENDA.nucleo,a);for(const k of v.riscos)recursosCena.inst(recursosCena.fendaPulsos,p0.x-ux*k.d,p0.y-uy*k.d,.67,k.tam*2.5,k.tam,k.tam,CORES_FENDA.borda,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_SOLALTO)!==0&&p0.elementos.includes("brasa")){const v=poseSolalto(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.solarVidro,p0.x,p0.y,.68,.20,.15,.15,CORES_SOLALTO.vidro,a+v.giro);recursosCena.inst(recursosCena.solarVidro,p0.x+ux*.07,p0.y+uy*.07,.69,.13*v.brilho,.11,.115,CORES_SOLALTO.nucleo,a);recursosCena.inst(recursosCena.solarVidro,p0.x-ux*.23,p0.y-uy*.23,.67,.20,.065,.065,CORES_SOLALTO.borda,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_FONGO)!==0&&p0.elementos.includes("névoa")){const v=poseFungo(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.fungoCapsulas,p0.x,p0.y,.67,v.capa*1.35,v.capa,v.capa*.75,CORES_FONGO.capa,a);recursosCena.inst(recursosCena.fungoCapsulas,p0.x-ux*.13,p0.y-uy*.13,.64,.11,.08,.065,CORES_FONGO.micelio,a);recursosCena.inst(recursosCena.fungoCapsulas,p0.x-ux*.25,p0.y-uy*.25,.64,.06,.06,.065,CORES_FONGO.esporo,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_INVERNO)!==0&&p0.elementos.includes("gelo")){const v=poseInverno(quadroCena.t,p0.id,108),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.invernoLancas,p0.x+ux*.08,p0.y+uy*.08,.68,.33,v.brilho,v.brilho,CORES_INVERNO.gelo,a);recursosCena.inst(recursosCena.invernoLancas,p0.x-ux*.22,p0.y-uy*.22,.65,.15,.075,.07,CORES_INVERNO.cristal,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_ESPIRAL_CURTA)!==0){const v=poseEspiral(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.espiralAro,p0.x,p0.y,.67,v.pulso,v.pulso,.6,CORES_ESPIRAL.anel,a);for(const k of v.helice)recursosCena.inst(recursosCena.espiralCobre,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,k.z,k.tam*1.8,k.tam,k.tam,CORES_ESPIRAL.cobre,a+k.l);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_REFLEXO_COSTAS)!==0){const v=poseReflexoCostas(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.costasSetas,p0.x,p0.y,.66,v.comp,v.larg,v.larg*.7,CORES_COSTAS.obsidiana,a);for(const k of v.aletas)recursosCena.inst(recursosCena.costasSetas,p0.x-uy*k.l-ux*.1,p0.y+ux*k.l-uy*.1,.66,.13,.035,.03,CORES_COSTAS.prata,a+k.giro);for(const k of v.rastro)recursosCena.inst(recursosCena.costasRastro,p0.x-ux*k.d,p0.y-uy*k.d,.65,k.tam*1.7,k.tam,k.tam,CORES_COSTAS.rastro,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_RAMO)!==0){const v=poseRamo(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.ramoFarpas,p0.x,p0.y,.66,v.farpa,.075,.055,CORES_RAMO.madeira,a+v.giro);for(const k of v.lascas)recursosCena.inst(recursosCena.ramoFarpas,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.66,.11,.041,.035,CORES_RAMO.casca,a+k.giro);for(const k of v.seiva)recursosCena.inst(recursosCena.ramoSeiva,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.65,k.tam*1.4,k.tam,k.tam,CORES_RAMO.seiva,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_PERFURANTE)!==0){const v=posePerfurante(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.perfuranteCristal,p0.x,p0.y,.68,.37,v.nucleo,v.nucleo,CORES_PERFURANTE.ponta,a);for(const k of v.facetas)recursosCena.inst(recursosCena.perfuranteCristal,p0.x-uy*k.l,p0.y+ux*k.l,k.z,.19,.046,.034,CORES_PERFURANTE.base,a+k.giro);for(const k of v.rastro)recursosCena.inst(recursosCena.perfuranteCristal,p0.x-ux*k.d,p0.y-uy*k.d,.66,k.tam*2,k.tam,k.tam,CORES_PERFURANTE.corte,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_COMETA)!==0){const v=poseCometa(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.cometaCorpo,p0.x,p0.y,.67,v.raio*1.38,v.raio,v.raio,CORES_COMETA.pedra,a+quadroCena.t*2);for(const k of v.aneis)recursosCena.inst(recursosCena.cometaAros,p0.x+ux*k.d,p0.y+uy*k.d,.68,k.r,k.r,.09,CORES_COMETA.cobre,k.giro+a);for(const k of v.cauda)recursosCena.inst(recursosCena.cometaCauda,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.66,k.tam*1.8,k.tam,k.tam,CORES_COMETA.incandescente,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_PAR_PONTAS)!==0){const v=poseParPontas(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);for(const k of v.pontas)recursosCena.inst(recursosCena.parPontas,p0.x+ux*k.d-uy*k.l,p0.y+uy*k.d+ux*k.l,.66,k.comp,k.larg,k.larg*.7,k.cor,a+k.giro);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_LUZ_ESTILHACADA)!==0){const v=poseLuzEstilhacada(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.luzEstilhacos,p0.x,p0.y,.67,.23,v.núcleo,v.núcleo*.8,CORES_LUZ_ESTILHACADA.prisma,a);for(const k of v.fragmentos)recursosCena.inst(recursosCena.luzEstilhacos,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.66,k.tam*2,k.tam,k.tam,CORES_LUZ_ESTILHACADA.sombra,a+k.giro);}
        const eco=!p0.inimigo&&((p0.visual??0)&PODER_ECO)!==0;
        if(eco){const v=poseEco(quadroCena.t,p0.id);for(const k of v.rastro)recursosCena.inst(recursosCena.ecos,p0.x-Math.cos(a)*k.dist,p0.y+Math.sin(a)*k.dist,.64,k.raio,k.raio,.38,COR_ECO,a);recursosCena.inst(recursosCena.ecos,p0.x,p0.y,.66,.15+v.pulso*.04,.10,.5,COR_ECO,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_BUSSOLA)!==0){const v=poseBussola(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.bussolaSemente,p0.x,p0.y,.67,.22,v.casca,v.casca*.76,CORES_BUSSOLA.semente,a+v.giro);for(const k of v.nervos)recursosCena.inst(recursosCena.bussolaSemente,p0.x-ux*k.dist-uy*k.desvio,p0.y-uy*k.dist+ux*k.desvio,.69,.12,.035,.045,CORES_BUSSOLA.nervo,a+k.l*.35);for(const k of v.rastro)recursosCena.inst(recursosCena.bussolaRastro,p0.x-ux*k.d-uy*k.l,p0.y-uy*k.d+ux*k.l,.65,k.tam*1.8,k.tam,k.tam,CORES_BUSSOLA.rastro,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_BIGORNA)!==0){const v=poseBigorna(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);recursosCena.inst(recursosCena.bigornaMetal,p0.x+ux*.11,p0.y+uy*.11,.66,.25,.13,.12,CORES_BIGORNA.metal,a);recursosCena.inst(recursosCena.bigornaMetal,p0.x+ux*.24,p0.y+uy*.24,.66,.14,v.brilho,v.brilho*.7,CORES_BIGORNA.aresta,a);for(const k of v.rebites)recursosCena.inst(recursosCena.bigornaMetal,p0.x-ux*k.d,p0.y-uy*k.d,k.z,.045,.075,.05,CORES_BIGORNA.rebite,a);}
        if(!p0.inimigo&&((p0.visual??0)&PODER_MERIDIANO)!==0){const v=poseMeridiano(quadroCena.t,p0.id,p0.dono>=0?Math.hypot(p0.x-p0.sx,p0.y-p0.sy):undefined),ux=Math.cos(a),uy=-Math.sin(a),x0=p0.x-ux*v.comp*.5,y0=p0.y-uy*v.comp*.5;recursosCena.inst(recursosCena.meridianos,x0,y0,.66,v.comp*.55,v.largura,v.largura,CORES_MERIDIANO.borda,a);recursosCena.inst(recursosCena.meridianos,x0,y0,.67,v.comp*.55,v.nucleo,v.nucleo,CORES_MERIDIANO.nucleo,a);for(const k of v.arcos)recursosCena.inst(recursosCena.meridianoArcos,p0.x-ux*k.dist,p0.y-uy*k.dist,.64,k.raio*.74,k.raio,.55,CORES_MERIDIANO.arco,a);if(((p0.visual??0)&PODER_QUARTZO)===0)continue;}
        if(((p0.visual??0)&PODER_QUARTZO)!==0&&!p0.inimigo){
          const pose=poseQuartzo(quadroCena.t,p0.id),ux=Math.cos(a),uy=-Math.sin(a);
          recursosCena.inst(recursosCena.quartzos,p0.x+ux*.08,p0.y+uy*.08,.68,.30*pose.brilho,.102,.105,p0.elementos[0]?c:CORES_QUARTZO.luz,a+pose.torcao);
          recursosCena.inst(recursosCena.quartzos,p0.x-ux*.11,p0.y-uy*.11,.64,.22,.071,.077,CORES_QUARTZO.sombra,a);
          for(const k of pose.cauda)recursosCena.inst(recursosCena.quartzos,p0.x-ux*k.dist-uy*k.desvio,p0.y-uy*k.dist+ux*k.desvio,.63,k.largura*1.8,k.largura,k.largura,CORES_QUARTZO.ouro,a);
          continue;
        }

        if(!p0.inimigo&&(((p0.visual??0)&(PODER_BIGORNA|PODER_BUSSOLA|PODER_LEQUE|PODER_FENDA|PODER_LUZ_ESTILHACADA|PODER_PAR_PONTAS|PODER_COMETA|PODER_PERFURANTE|PODER_RAMO|PODER_REFLEXO_COSTAS))!==0||(((p0.visual??0)&PODER_SOLALTO)!==0&&p0.elementos.includes("brasa"))||(((p0.visual??0)&PODER_FONGO)!==0&&p0.elementos.includes("névoa"))||(((p0.visual??0)&PODER_INVERNO)!==0&&p0.elementos.includes("gelo"))))continue;
        if(p0.inimigo)recursosCena.inst(recursosCena.pulsos,p0.x,p0.y,.66,(p0.r??.12)*1.35,p0.r??.12,.10,c,a);
         else if(p0.armaV1&&p0.armaV1!=="arco"&&p0.armaV1!=="besta"){const tipo=perfilArmaWilddraw(p0.armaV1);if(tipo.classe==="magia"){const cor=p0.elementos[0]?c:p0.armaV1==="varinha"?"#c7a7f4":"#9de9ff";recursosCena.inst(recursosCena.pulsos,p0.x,p0.y,.67,.19,.15,.14,cor,a);recursosCena.inst(recursosCena.efeitos,p0.x,p0.y,.67,.20,.20,.055,cor,a+quadroCena.t*2);}else if(p0.armaV1==="funda"){recursosCena.inst(recursosCena.cometaCorpo,p0.x,p0.y,.65,.17,.14,.13,"#a5a49b",a+quadroCena.t*6);}else{recursosCena.inst(recursosCena.ponteira,p0.x,p0.y,.66,.35,.095,.07,"#cfdbd6",a,0,0,pitch);recursosCena.inst(recursosCena.haste,p0.x-ux*.16,p0.y-uy*.16,.66,.15,.045,.045,"#79533b",a,0,0,pitch);}}

        else{
          // Flecha física: haste, ponteira forjada e duas penas, orientadas pela trajetória.
          const escala=Math.min(1.5,Math.max(.85,(p0.r??.105)/.105))*(p0.armaV1==="besta"?.72:1),px=p0.x,py=p0.y,altura=.67,tremor=Math.sin(quadroCena.t*26+p0.id*1.618)*.010;
          recursosCena.inst(recursosCena.haste,px-ux*.12*escala,py-uy*.12*escala,altura,.49*escala,.025*escala,.025*escala,undefined,a,0,0,pitch);
          recursosCena.inst(recursosCena.ponteira,px+ux*.10*escala,py+uy*.10*escala,altura,.23*escala,.085*escala,.085*escala,eco?COR_ECO:c,a,0,0,pitch);
          for(const lado of [-1,1]){
            recursosCena.inst(recursosCena.penasFlecha,px-ux*.29*escala-uy*lado*.047*escala,py-uy*.29*escala+ux*lado*.047*escala,altura+tremor*lado,.14*escala,.057*escala,.018*escala,eco?COR_ECO:"#dfcaa0",a+lado*.23,0,0,pitch);
          }
        }
      }
recursosCena.elevarEfeito=()=>0;
const elevarSaque=(it:typeof quadroCena.e.itens[number],x:number,y:number)=>{
        if(!recursosCena.torreAtiva||it.imantadoPara===undefined)return 0;
        const alvo=quadroCena.e.jogadores.find(j=>j.id===it.imantadoPara);if(!alvo)return 0;
        const r=Math.hypot(x-alvo.x,y-alvo.y),f=1-Math.max(0,Math.min(1,(r-.67)/2.0));return recursosCena.elevarTorre(x,y)*f*f*(3-2*f);
      };
recursosCena.vfxFlecha.sincronizarSaque(quadroCena.e.itens.filter(it=>it.tipo==="equipamento").map(it=>({id:it.id,x:it.x,y:it.y,z:recursosCena.elevar(it.x,it.y)+elevarSaque(it,it.x,it.y)+.05,cor:poseDropEquipamentoWilddraw(it.fichaLoot,quadroCena.t,it.id).cor})),quadroCena.e.jogadores.filter(j=>j.hp>0),quadroCena.nivelVfx);
recursosCena.trajetosSentinela.limpar(idsTrajeto); for(const it of quadroCena.e.itens){recursosCena.elevarEfeito=()=>0;
        recursosCena.elevarEfeito=(x,y)=>elevarSaque(it,x,y);
        if(it.tipo==="equipamento"){
          // Baú em contato com o piso, fechos metálicos e feixe de raridade; nunca confunde com moeda/diamante.
          const v=poseDropEquipamentoWilddraw(it.fichaLoot,quadroCena.t,it.id),x=it.x,y=it.y;
          recursosCena.inst(recursosCena.saqueEquipHalo,x,y,-.275,v.raio,v.raio,.035,v.cor);
          recursosCena.inst(recursosCena.saqueEquipAro,x,y,-.26,v.raio*.90,v.raio*.90,.055,v.luz,quadroCena.t*.2);
          recursosCena.inst(recursosCena.saqueBaus,x,y,-.13,.56,.39,.35,undefined);
          recursosCena.inst(recursosCena.saqueBaus,x,y,.069,.59,.41,.12,"#725032");
          for(const lado of [-1,1]){
            recursosCena.inst(recursosCena.saqueFechos,x+lado*.18,y,.078,.045,.43,.137,v.metal);
            recursosCena.inst(recursosCena.saqueFechos,x+lado*.18,y+.202,-.09,.045,.025,.30,v.metal);
          }
          recursosCena.inst(recursosCena.saqueGemas,x,y+.222,-.03,.092,.042,.10,v.cor);
          if(!recursosCena.vfxFlecha.temSaque(it.id)){
            recursosCena.inst(recursosCena.saqueGemas,x,y,v.altura+.05,.105,.105,.18,v.luz,quadroCena.t*1.8);
            recursosCena.inst(recursosCena.saqueEquipFeixe,x,y,v.altura*.47,.10,.10,v.altura,v.cor,Math.PI*.25);
            for(const k of v.particulas)recursosCena.inst(recursosCena.saqueEquipLuz,x+k.x,y+k.y,k.z,k.tam,k.tam,k.tam*1.4,v.luz,quadroCena.t);
          }
          continue;
        }
        const v=poseItemWilddraw(it.tipo,quadroCena.t,it.id),q=v.escala,h=v.altura+.07,ri=.045+v.pulso*.014;
        recursosCena.inst(recursosCena.saqueHalo,it.x,it.y,.025,v.raio*.83,v.raio*.83,1,v.halo);
        recursosCena.inst(recursosCena.saqueBrilho,it.x,it.y,.045,v.raio*.64,v.raio*.64,.45,v.halo);
        for(const k of v.particulas)if(k.op>.16)recursosCena.inst(recursosCena.saqueLuz,it.x+k.x,it.y+k.y,k.z,k.tam*k.op,k.tam*k.op,k.tam*1.8*k.op,k.cor,k.giro);
        if(it.tipo==="moeda"){
          // Face turns continuously; the rim and heraldic relief share its orientation.
          const rx=.42+Math.sin(v.giro)*.72,ry=Math.cos(v.giro)*.85,
            nx=Math.sin(ry),ny=Math.sin(rx)*Math.cos(ry),nz=Math.cos(rx)*Math.cos(ry);
          recursosCena.inst(recursosCena.saqueMoedas,it.x,it.y,h,q,q,q,v.cor,v.giro*.65,rx,ry);
          recursosCena.inst(recursosCena.saqueAros,it.x+nx*q*.14,it.y+ny*q*.14,h+nz*q*.14,q*.82,q*.82,q*.65,v.luz,v.giro*.65,rx,ry);
          recursosCena.inst(recursosCena.saqueRelevo,it.x+nx*q*.2,it.y+ny*q*.2,h+nz*q*.2,q*.35,q*.55,ri,v.luz,v.giro*.65,rx,ry);
          recursosCena.inst(recursosCena.saqueMoedas,it.x+.13,it.y-.08,.12,q*.63,q*.63,q*.46,v.cor,quadroCena.t*.8);continue;
        }
        if(it.tipo==="diamante"){
          recursosCena.inst(recursosCena.saqueDiamantes,it.x,it.y,h+.08,q*.78,q*.78,q*1.3,v.cor,v.giro);
          recursosCena.inst(recursosCena.saqueLuz,it.x-q*.16,it.y-.03,h+.25,q*.17,q*.17,q*.22,v.luz,v.giro);continue;
        }
        if(it.tipo==="coração")recursosCena.inst(recursosCena.saqueCoracoes,it.x,it.y,h,q*.88,q*.88,q*.58,v.cor,v.giro*.3,.25,Math.sin(v.giro)*.30);
        else{
          recursosCena.inst(recursosCena.saqueFrascos,it.x,it.y,h,q*.76,q*.68,q*.82,v.cor,v.giro);
          recursosCena.inst(recursosCena.saqueFrascos,it.x,it.y,h+q*.52,q*.34,q*.34,q*.53,v.luz,v.giro);
          recursosCena.inst(recursosCena.saqueTampas,it.x,it.y,h+q*.92,q*.40,q*.40,q*.6,"#bd9658",v.giro);
          recursosCena.inst(recursosCena.saqueLuz,it.x-.06,it.y-.06,h+.05,q*.19,q*.19,q*.35,v.luz,quadroCena.t);
        }
        if(it.colheita){const v=poseColheita(quadroCena.t,it.id);recursosCena.inst(recursosCena.colheitaAro,it.x,it.y,.08,v.aro,v.aro,.045,CORES_COLHEITA.trigo);for(const k of v.espigas){const x=it.x+Math.cos(k.a)*k.r,y=it.y+Math.sin(k.a)*k.r;recursosCena.inst(recursosCena.colheitaEspigas,x,y,k.z,k.tam*.65,k.tam*.65,k.tam*1.8,CORES_COLHEITA.trigo,k.a);recursosCena.inst(recursosCena.colheitaEspigas,x,y,k.z-.1,k.tam*1.2,k.tam*.45,k.tam*.5,CORES_COLHEITA.folha,k.a);}}
      }
recursosCena.elevarEfeito=()=>0; const contagemMeteoro:Partial<Record<EstiloMeteoroWilddraw,number>>={};
const totalMeteoros=Math.max(vfx.meteor,quadroCena.fx.reduce((n,k)=>n+(tipoMeteoroWilddraw(k.visual,k.efeitoVisual)?1:0),0));
let meteorosVoando=0,meteoritosImpactos=0;
const cargaLaminas=Math.max(vfx.lamina,quadroCena.fx.filter(k=>!!k.origemLamina).length),contagensLamina:Partial<Record<TipoLaminaVoo,number>>={}; let laminaIrmaVoo=0,laminaTemperaVoo=0,laminaEscritaVoo=0;
let impactosCriticos=0,impactosFlecha=0;
const limiteFlecha=quadroCena.nivelVfx===0||recursosCena.vfxFlecha.estado!=="pronto"?0:Math.min(quadroCena.nivelVfx===2?4:2,vfx.criticos);
for(const v of recursosCena.filaVfxFlecha.coletar(quadroCena.fx,quadroCena.e.passo,Math.max(0,limiteFlecha-recursosCena.vfxFlecha.ativos)))recursosCena.vfxFlecha.iniciar(v,recursosCena.elevar(v.x,v.y),limiteFlecha);
for(const v of recursosCena.filaVfxMeteoro.coletar(quadroCena.fx,quadroCena.nivelVfx>0&&recursosCena.vfxFlecha.meteoroPronto?1:0))recursosCena.vfxFlecha.iniciarMeteoro(v,recursosCena.elevar(v.x,v.y),quadroCena.nivelVfx);
for(const k of quadroCena.fx){recursosCena.elevarEfeito=()=>0;const novoImpactoCritico=!!k.impactoFlechaV1&&recursosCena.vfxFlecha.tem(chaveVfxFlechaWilddraw(k));
        if(k.familiarPermanente){for(const v of poseEfeitoFamiliarPermanenteWilddraw(k.familiarPermanente,{x:k.deX??k.x,y:k.deY??k.y,z:.2},{x:k.x,y:k.y,z:.1},k.t,k.r))quadroCena.pintarPermanente(v);continue;}

                 if(k.impactoFlechaV1&&k.t<.28&&!novoImpactoCritico&&impactosFlecha<Math.max(2,vfx.criticos)){impactosFlecha++;for(const g of faiscasFlechaWilddraw(k.impactoFlechaV1,k.t).slice(0,vfx.faiscas))if(g.tam>.004)recursosCena.inst(recursosCena.quartzos,k.x+g.x,k.y+g.y,g.z,g.tam*3.2,g.tam*.72,g.tam,k.impactoFlechaV1.critico?"#fff0af":k.c,-g.giro);}
         if(k.impactoCritico&&!novoImpactoCritico&&impactosCriticos<vfx.criticos){const v=poseImpactoCriticoWilddraw(k.t,k.impactoCritico);if(v.vivo){impactosCriticos++;recursosCena.inst(recursosCena.efeitos,k.x,k.y,.09,v.raio,v.raio,.025*v.op,"#ffc96a");for(const g of v.faiscas.slice(0,vfx.faiscas))if(g.tam>.004)recursosCena.inst(recursosCena.quartzos,k.x+g.x,k.y+g.y,g.z,g.tam*1.7,g.tam*.65,g.tam,"#fff0af",-g.giro);}}
        if(armaFantasiaValida(k.golpeArma)&&k.deX!==undefined&&k.deY!==undefined)for(const v of trilhasContatoArmaWilddraw(k.golpeArma,{x:k.deX,y:k.deY},k,k.t,k.danoContatoArma))recursosCena.segmentoLote(recursosCena.familiarRastro,v.de.x,v.de.y,v.de.z,v.ate.x,v.ate.y,v.ate.z,v.raio,v.cor);
        if(k.familiar){if(recursosCena.torreAtiva){const o=k.familiar.origem;recursosCena.elevarEfeito=(x,y)=>alturaDisparoSentinelaWilddraw(Math.hypot(x-(recursosCena.terrenoAtivo?.centro.x??o.x),y-(recursosCena.terrenoAtivo?.centro.y??o.y)),TRANSFORMACAO_WILDDRAW.altura);}
          const v=poseDisparoFamiliarWilddraw(k.familiar.tipo,k.familiar.origem,k,k.t);
          if(v.vivo){
            quadroCena.contaFamAtaque[v.tipo]+=v.particulas.length+1;
            if(!v.impacto)recursosCena.inst(recursosCena.familiarDisparo,v.x,v.y,v.z,v.raio*1.8,v.raio*.85,v.raio*.85,v.luz,-v.giro);
            for(const seg of v.segmentos)if(seg.op>.05&&Math.hypot(seg.de.x-seg.ate.x,seg.de.y-seg.ate.y,seg.de.z-seg.ate.z)>.002)
              recursosCena.segmentoLote(recursosCena.familiarRastro,seg.de.x,seg.de.y,seg.de.z,seg.ate.x,seg.ate.y,seg.ate.z,.055*seg.op,seg.cor);
            if(v.impacto)recursosCena.inst(recursosCena.familiarImpacto,k.x,k.y,.075,k.r*(1.15-v.op*.48),k.r*(1.15-v.op*.48),.65*v.op,v.cor);
          }continue;
        }
        const tipoMeteor=tipoMeteoroWilddraw(k.visual,k.efeitoVisual);
        if(tipoMeteor){
          const v=poseMeteoroWilddraw(tipoMeteor,k.t,k.r,Math.round(k.x*1000+k.y*10187),totalMeteoros),
            p=v.perfil,forma=p.forma==="rocha"?recursosCena.meteorNucleo:recursosCena.meteorCristal,novoMeteoro=recursosCena.vfxFlecha.temMeteoro(k);
          contagemMeteoro[tipoMeteor]=(contagemMeteoro[tipoMeteor]??0)+v.nucleos.length+v.rastro.length+v.estilhacos.length+v.ondas.length;
          meteorosVoando+=v.nucleos.length;meteoritosImpactos+=v.ondas.length;
          // Marca sutil no instante em que o dano já foi calculado.
          if(v.ancora>.01)recursosCena.inst(recursosCena.meteorOnda,k.x,k.y,.075,k.r*.26,k.r*.26,.3*v.ancora,p.impacto);
          // Escurecimento curto e fusão do terreno após colisão visual.
          if(v.terra>.01)recursosCena.inst(recursosCena.meteorMarca,k.x,k.y,.032,k.r*.47*v.terra,k.r*.38*v.terra,1,p.forma==="cristal"?"#7ab8c7":tipoMeteor==="violeta"?"#74498f":"#35241c");
          for(const g of v.rastro){
            const a={x:k.x+g.a.x,y:k.y+g.a.y,z:g.a.z},b={x:k.x+g.b.x,y:k.y+g.b.y,z:g.b.z};
            if(g.raio<.012)continue;
            recursosCena.segmentoLote(recursosCena.meteorRastro,a.x,a.y,a.z,b.x,b.y,b.z,g.raio,p.trilha);
            if(g.op>.38)recursosCena.segmentoLote(recursosCena.meteorRastroCentro,a.x,a.y,a.z,b.x,b.y,b.z,g.raio*.37,p.incandescente);
          }
          for(const g of v.nucleos){
            const x=k.x+g.x,y=k.y+g.y,z=g.z,along=p.forma==="cristal"?1.55:p.forma==="prisma"?1.28:1.04;
            recursosCena.inst(forma,x,y,z,g.tam,g.tam*.83,g.tam*along,p.corpo,g.giro);
            // Facetas irregulares, núcleo brilhante e coroa curta, não uma bolinha solta.
            for(let i=0;i<(totalMeteoros>12?2:4);i++){
              const a=g.giro+i*Math.PI*.5,rr=g.tam*.62;
              recursosCena.inst(recursosCena.meteorCentelha,x+Math.cos(a)*rr,y+Math.sin(a)*rr,z-.04,g.tam*.28,g.tam*.24,g.tam*.52,p.incandescente,a);
            }
          }
          if(v.clarão>.025)recursosCena.inst(recursosCena.meteorCentelha,k.x,k.y,.35,.52*v.clarão,.52*v.clarão,.78*v.clarão,p.incandescente,quadroCena.t);
          for(const o of v.ondas){if(o.op>.015)recursosCena.inst(recursosCena.meteorOnda,k.x+o.x,k.y+o.y,.075,o.r,o.r,.55*o.op,p.impacto,quadroCena.t*.3);}
          for(const g of v.estilhacos){if(novoMeteoro&&g.fogo)continue;
            const x=k.x+g.x,y=k.y+g.y;
            recursosCena.inst(g.fogo?recursosCena.meteorCentelha:forma,x,y,g.z,g.tam*.86,g.tam,g.tam*(p.forma==="cristal"?1.8:1.15),g.fogo?p.incandescente:p.corpo,g.giro);
          }
          if(!novoMeteoro)for(const g of v.poeira)recursosCena.inst(recursosCena.meteorPoeira,k.x+g.x,k.y+g.y,g.z,g.tam*1.55,g.tam*1.2,g.tam*.72,p.poeira);
          continue;
        }
        const tipoLamina=tipoLaminaVooWilddraw(k.visual,k.efeitoVisual,k.laminaVisual);
        if(tipoLamina&&k.origemLamina){
          const v=poseLaminaVooWilddraw(tipoLamina,k.t,k.origemLamina,k.alvosLamina??[],k.r,k.laminaVisual,k.laminaCores,cargaLaminas);
          contagensLamina[tipoLamina]=(contagensLamina[tipoLamina]??0)+v.laminas.length+v.cortes.length+v.centelhas.length;
          if((k.laminaVisual??0)&LAMINA_IRMA)laminaIrmaVoo+=v.laminas.length+v.cortes.length;
          if((k.laminaVisual??0)&LAMINA_TEMPERA)laminaTemperaVoo+=v.laminas.length+v.centelhas.length;
          if((k.laminaVisual??0)&LAMINA_ESCRITA)laminaEscritaVoo+=v.laminas.length+v.cortes.length;
          if(v.invocacao>.012)recursosCena.inst(recursosCena.laminaVooInvocacao,k.origemLamina.x,k.origemLamina.y,.10,.43,.43,.42*v.invocacao,v.perfil.luz);
          for(const g of v.laminas){
            for(const f of g.rastro)recursosCena.segmentoLote(recursosCena.laminaVooRastro,f.a.x,f.a.y,f.a.z,f.b.x,f.b.y,f.b.z,f.raio,g.fio);
            const ux=Math.cos(g.a),uy=Math.sin(g.a),tam=g.tam;
            recursosCena.inst(g.forma==="foice"?recursosCena.laminaVooFoice:recursosCena.laminaVooMetal,g.x,g.y,g.z,tam,tam,tam,g.aco,-g.a);
            if(g.forma!=="estilhaco"){
              recursosCena.inst(recursosCena.laminaVooPunho,g.x-ux*.31*tam,g.y-uy*.31*tam,g.z,.055*tam,.25*tam,.08*tam,g.punho,-g.a);
              recursosCena.inst(recursosCena.laminaVooPunho,g.x-ux*.40*tam,g.y-uy*.40*tam,g.z,.17*tam,.067*tam,.067*tam,g.punho,-g.a);
            }
            recursosCena.inst(recursosCena.laminaVooFio,g.x+ux*.075*tam,g.y+uy*.075*tam,g.z+.04*tam,.325*tam,.023*tam,.018*tam,g.fio,-g.a);
          }
          for(const g of v.cortes)recursosCena.inst(recursosCena.laminaVooCorte,g.x,g.y,g.z,g.tam*2.8,g.tam*.64,g.tam*.4,g.cor,-g.a);
          for(const g of v.centelhas)recursosCena.inst(recursosCena.laminaVooCentelha,g.x,g.y,g.z,g.tam,g.tam*.62,g.tam*1.5,g.cor,g.a);
          continue;
        }
        // Base de impacto curta que respeita a cor/forma específica dos cem poderes.
        const impacto=poseImpactoCombateWilddraw(k.t,k.r);
        if(impacto.op>.012&&!novoImpactoCritico){
          recursosCena.inst(recursosCena.impactoOndas,k.x,k.y,.11,impacto.raio,impacto.raio,.26*impacto.op,k.c);
          if(k.t<.20)recursosCena.inst(recursosCena.impactoOndas,k.x,k.y,.15,impacto.raio2,impacto.raio2,.24*impacto.op,"#fff1ce");
          if(impacto.flash>.025)recursosCena.inst(recursosCena.impactoNucleo,k.x,k.y,.68,.18*impacto.flash,.18*impacto.flash,.32*impacto.flash,k.c,quadroCena.t);
          // Two directional flecks at normal load, more only when the field is sparse.
          const n=quadroCena.fx.length>45?1:quadroCena.fx.length>15?2:5;
          for(let i=0;i<n;i++){
            const a=i*Math.PI*2/n+k.x*1.78+k.y*.37,r=impacto.raio*(.42+i*.07),size=.094*impacto.op;
            recursosCena.inst(recursosCena.impactoFaisca,k.x+Math.cos(a)*r,k.y+Math.sin(a)*r,.34+.34*Math.sin(Math.PI*Math.min(1,k.t/.36)),size*2.8,size*.40,size*.40,k.c,-a);
          }
        }

        if(((k.visual??0)&PODER_PERFURANTE)!==0){const v=impactoPerfurante(k.t,k.r);recursosCena.inst(recursosCena.perfuranteAro,k.x,k.y,.06,v.raio,v.raio,.03,CORES_PERFURANTE.aro);for(const g of v.lascas)recursosCena.inst(recursosCena.perfuranteImpacto,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*2,g.tam,g.tam,CORES_PERFURANTE.corte,g.a);}
        if(((k.visual??0)&VISUAL_FIOS)!==0&&k.deX!==undefined&&k.deY!==undefined){const v=poseFios(k.deX,k.deY,k.x,k.y,k.t);for(const g of v.segmentos)recursosCena.inst(recursosCena.fiosLinho,g.x,g.y,.74,g.len*.56,.028*v.op,.028*v.op,CORES_FIOS.fio,-g.a);for(const g of v.nos)recursosCena.inst(recursosCena.fiosNos,g.x,g.y,.76,g.tam,g.tam,g.tam,CORES_FIOS.no,quadroCena.t);continue;}
        if(((k.visual??0)&VISUAL_ANISTIA)!==0){const v=poseAnistia(k.t,k.r);recursosCena.inst(recursosCena.anistiaAros,k.x,k.y,.1,v.raio,v.raio,.04,CORES_ANISTIA.ouro);recursosCena.inst(recursosCena.anistiaAros,k.x,k.y,.15,v.raio*.62,v.raio*.62,.03,CORES_ANISTIA.selo);for(const g of v.faixas)recursosCena.inst(recursosCena.anistiaFaixas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.len*v.op,g.tam,.045,CORES_ANISTIA.linho,-g.a+Math.PI/2);for(const g of v.selos)recursosCena.inst(recursosCena.anistiaFaixas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.2,g.tam,g.tam,.045,CORES_ANISTIA.ouro,-g.a);continue;}
        if(((k.visual??0)&VISUAL_VENDAVAL)!==0){const v=poseVendaval(k.t,k.r);for(const g of v.arcos)for(let i=0;i<4;i++){const a=g.a+i*.24,r=g.raio-i*.09;recursosCena.inst(recursosCena.ventoFaixas,k.x+Math.cos(a)*r,k.y+Math.sin(a)*r,.26+i*.06,.24+i*.035,g.tam,.08,CORES_VENDAVAL.vento,-a+Math.PI/2);}for(const g of v.folhas)recursosCena.inst(recursosCena.ventoFolhas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.8,g.tam*.58,g.tam*.55,CORES_VENDAVAL.folha,-g.a+quadroCena.t);continue;}

        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_POLAR)!==0){const v=impactoPolar(k.t,k.r);for(const g of v.cristais)recursosCena.inst(recursosCena.polarCristais,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam,g.tam,g.altura,CORES_POLAR.asa,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_VIOLETA)!==0){const v=impactoVioleta(k.t,k.r);for(const g of v.nuvens)recursosCena.inst(recursosCena.violetaNuvens,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.4,g.tam,g.tam*.8,CORES_VIOLETA.mancha,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_DOURADA)!==0){const v=impactoDourada(k.t,k.r);for(const g of v.raios)recursosCena.inst(recursosCena.douradaRaios,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.42,g.tam*2.3,g.tam*.55,g.tam*.55,CORES_DOURADA.nervo,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_MARIPOSA_RUBRA)!==0){const v=impactoRubra(k.t,k.r);for(const g of v.chamas)recursosCena.inst(recursosCena.rubraChamas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*.7,g.tam*.7,g.tam*2.1,CORES_RUBRA.faísca,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_PASSOS_BRASA)!==0){const v=posePassosBrasa(k.t,k.r);recursosCena.inst(recursosCena.passosCarvao,k.x,k.y,.05,v.base,v.base,.025,CORES_PASSOS.carvão);for(const g of v.chamas)recursosCena.inst(recursosCena.passosChamas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*.8,g.tam*.8,g.tam*2.1,CORES_PASSOS.brasa,g.a);continue;}
        if(((k.efeitoVisual??0)&EFEITO_PAREDES_VIVAS)!==0){const v=poseParedes(k.t,k.r);recursosCena.inst(recursosCena.paredesAro,k.x,k.y,.08,v.raio,v.raio,.035,CORES_PAREDES.luz);for(const g of v.lascas)recursosCena.inst(recursosCena.paredesLascas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.3,g.tam,g.tam,CORES_PAREDES.pedra,g.a);continue;}
        if(((k.efeitoVisual??0)&EFEITO_PONTE_LAMINAS)!==0){const v=posePonte(k.t,k.r);for(const g of v.laminas){const ux=Math.cos(g.a),uy=Math.sin(g.a),x=k.x+ux*g.d,y=k.y+uy*g.d;recursosCena.inst(recursosCena.ponteAco,x,y,g.z,g.tam,.075*v.op,.055*v.op,CORES_PONTE.aço,-g.a);recursosCena.inst(recursosCena.ponteAco,x-ux*g.tam,y-uy*g.tam,g.z,.06*v.op,.15*v.op,.055*v.op,CORES_PONTE.cobre,-g.a);recursosCena.inst(recursosCena.ponteAco,x-ux*g.tam*1.33,y-uy*g.tam*1.33,g.z,.13*v.op,.047*v.op,.04*v.op,CORES_PONTE.cobre,-g.a);}for(const g of v.rastros)recursosCena.inst(recursosCena.ponteRastro,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.35,g.tam*2.4,g.tam,g.tam,CORES_PONTE.fio,-g.a+Math.PI/2);}
        if(((k.efeitoVisual??0)&EFEITO_GUARDA_ENTRADA)!==0){const v=poseGuardaEntrada(k.t,k.r);recursosCena.inst(recursosCena.guardaEntradaAro,k.x,k.y,.09,v.raio,v.raio,.04,CORES_GUARDA_ENTRADA.luz);for(const g of v.espadas){const ux=Math.cos(g.a),uy=Math.sin(g.a),x=k.x+ux*g.r,y=k.y+uy*g.r;recursosCena.inst(recursosCena.guardaEntradaAco,x,y,g.z,g.tam,.075*v.op,.05*v.op,CORES_GUARDA_ENTRADA.aço,-g.a);recursosCena.inst(recursosCena.guardaEntradaAco,x-ux*g.tam,y-uy*g.tam,g.z,.05*v.op,.15*v.op,.04*v.op,CORES_GUARDA_ENTRADA.bronze,-g.a);recursosCena.inst(recursosCena.guardaEntradaAco,x-ux*g.tam*1.42,y-uy*g.tam*1.42,g.z,.12*v.op,.045*v.op,.04*v.op,CORES_GUARDA_ENTRADA.punho,-g.a);}continue;}
        if(((k.efeitoVisual??0)&EFEITO_LUA_VERAO)!==0){const v=impactoLuaVerao(k.t,k.r);for(const g of v.raios)recursosCena.inst(recursosCena.luaVeraoImpacto,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.30,g.tam*2,g.tam*.7,g.tam,CORES_LUA_VERAO.luz,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_ORDEM_GUARDIAO)!==0){const v=poseOrdem(k.t,k.r);recursosCena.inst(recursosCena.ordemMedalhas,k.x,k.y,v.z,v.medalha,v.medalha,.08*v.op,CORES_ORDEM.latão,quadroCena.t*2);recursosCena.inst(recursosCena.ordemAro,k.x,k.y,.18,v.raio,v.raio,.035,CORES_ORDEM.ouro);for(const g of v.marcas)recursosCena.inst(recursosCena.ordemRunas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.36,g.tam*.65,g.tam,g.tam,CORES_ORDEM.selo,g.a);}
        if(((k.efeitoVisual??0)&EFEITO_CORUJA)!==0){const v=impactoCoruja(k.t,k.r);for(const g of v.aros)recursosCena.inst(recursosCena.corujasOndas,k.x,k.y,g.z,g.r,g.r,g.tam,CORES_CORUJA.olho);}
        if(((k.efeitoVisual??0)&EFEITO_SELO_FAISCA)!==0&&k.deX!==undefined&&k.deY!==undefined){const v=poseSeloFaisca(k.deX,k.deY,k.x,k.y,k.t);for(const g of v.segmentos){recursosCena.inst(recursosCena.seloFaiscaRaios,g.x,g.y,.50,g.len*.56,.034*v.op,.034*v.op,CORES_SELO_FAISCA.arco,-g.a);recursosCena.inst(recursosCena.seloFaiscaRaios,g.x,g.y,.51,g.len*.56,.013*v.op,.013*v.op,CORES_SELO_FAISCA.centro,-g.a);}recursosCena.inst(recursosCena.seloFaiscaPontos,k.x,k.y,.54,.09*v.op,.09*v.op,.16*v.op,CORES_SELO_FAISCA.faísca,quadroCena.t);continue;}
        if(k.criticoVisual){for(const g of poseVooSal(k.t,Math.max(.65,k.r)).penas)recursosCena.inst(recursosCena.salPenas,k.x+g.x,k.y+g.y,g.z,g.tam*.6,g.tam*2,g.tam*.5,CORES_VOO_SAL.sal,g.giro);}
        if(((k.efeitoVisual??0)&EFEITO_ELIXIR_ESTILHACOS)!==0){for(const g of poseElixirEstilhacos(k.t,k.r))recursosCena.inst(g.forma==="aro"?recursosCena.laminasAro:g.forma==="rastro"?recursosCena.laminasRastro:recursosCena.laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.efeitoVisual??0)&EFEITO_LAMINA_COLHEITA)!==0){for(const g of poseLaminaColheita(k.t,k.r))recursosCena.inst(g.forma==="aro"?recursosCena.laminasAro:g.forma==="rastro"?recursosCena.laminasRastro:recursosCena.laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.efeitoVisual??0)&EFEITO_LAMINA_RESPOSTA)!==0){for(const g of poseLaminaResposta(k.t,k.r))recursosCena.inst(g.forma==="aro"?recursosCena.laminasAro:g.forma==="rastro"?recursosCena.laminasRastro:recursosCena.laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.efeitoVisual??0)&EFEITO_LAMINA_FENDA)!==0){for(const g of poseLaminaFenda(k.t,k.r))recursosCena.inst(g.forma==="aro"?recursosCena.laminasAro:g.forma==="rastro"?recursosCena.laminasRastro:recursosCena.laminasAco,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(((k.laminaVisual??0)&LAMINA_IRMA)!==0){const v=poseIrma(k.t,k.r),ux=Math.cos(v.a),uy=Math.sin(v.a),x0=k.x+ux*v.dist,y0=k.y+uy*v.dist;recursosCena.inst(recursosCena.irmaAco,x0+ux*.20,y0+uy*.20,v.z,.43*v.op,.09*v.op,.055*v.op,CORES_IRMA.aco,-v.a);recursosCena.inst(recursosCena.irmaAco,x0-ux*.19,y0-uy*.19,v.z,.08*v.op,.19*v.op,.07*v.op,CORES_IRMA.punho,-v.a);recursosCena.inst(recursosCena.irmaAco,x0-ux*.34,y0-uy*.34,v.z,.14*v.op,.055*v.op,.065*v.op,CORES_IRMA.punho,-v.a);for(const g of v.arcos)recursosCena.inst(recursosCena.irmaRastro,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,v.z*.55,g.tam*2.7,g.tam,g.tam*.5,CORES_IRMA.rastro,-g.a+Math.PI/2);}
        if(((k.laminaVisual??0)&LAMINA_TEMPERA)!==0){const v=poseTempera(k.t,k.r),ux=Math.cos(v.a),uy=Math.sin(v.a);recursosCena.inst(recursosCena.temperaFio,k.x+ux*(v.dist+.25),k.y+uy*(v.dist+.25),v.z+.05,.47*v.op,.065*v.op,.04*v.op,CORES_TEMPERA.fio,-v.a);for(const g of v.estrelas)recursosCena.inst(recursosCena.temperaEstrelas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam,g.tam*.6,g.tam*1.4,CORES_TEMPERA.estrela,g.a);}
        if(((k.laminaVisual??0)&LAMINA_ESCRITA)!==0){const cs=k.laminaCores??[k.c],v=poseEscrita(k.t,k.r,cs.length),ux=Math.cos(v.a),uy=Math.sin(v.a);if(((k.visual??0)&VISUAL_LANTERNA)===0)recursosCena.inst(recursosCena.escritaLamina,k.x+ux*v.dist,k.y+uy*v.dist,v.z,.43*v.op,.095*v.op,.055*v.op,cs[0]??k.c,-v.a);for(const g of v.runas)recursosCena.inst(recursosCena.escritaRunas,k.x+ux*(v.dist+g.d),k.y+uy*(v.dist+g.d),v.z+.06,g.tam,g.tam*.65,g.tam*1.4,cs[g.cor]??k.c,-g.a);}
        if(k.orbitaVisual===ESTILO_AMBAR){for(const g of impactoLuaAmbar(k.t,k.r))recursosCena.inst(recursosCena.luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_JACARANDA){for(const g of impactoLuaJacaranda(k.t,k.r))recursosCena.inst(recursosCena.luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_GEADA){for(const g of impactoLuaGeada(k.t,k.r))recursosCena.inst(recursosCena.luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_SALVIA){for(const g of impactoLuaSalvia(k.t,k.r))recursosCena.inst(recursosCena.luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_FERRUGEM){for(const g of impactoFerrugem(k.t,k.r))recursosCena.inst(recursosCena.luasImpacto,k.x+g.x,k.y+g.y,g.z,g.sx,g.sy,g.sz,g.cor,g.giro);}if(k.orbitaVisual===ESTILO_QUATRO_LUAS){const v=impactoQuatroLuas(k.t,k.r);for(const g of v.estrelinhas)recursosCena.inst(recursosCena.quatroEstrelas,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.20,g.tam,g.tam*.6,g.tam*1.8,CORES_QUATRO_LUAS.estrela,g.a);}
        if(k.orbitaVisual===ESTILO_ORBITA_PRISMA){const v=impactoOrbPrisma(k.t,k.r);recursosCena.inst(recursosCena.orbPrismaOnda,k.x,k.y,.08,v.raio,v.raio,.5*v.op,CORES_ORBPRISMA.luz,quadroCena.t);for(const g of v.partes)recursosCena.inst(recursosCena.orbPrismaFX,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.18,g.tam,g.tam,g.tam*1.6,CORES_ORBPRISMA.luz,g.a);}

        if(((k.visual??0)&VISUAL_CORO)!==0){const v=impactoCoro(k.t,k.r);v.raios.forEach((r,i)=>recursosCena.inst(recursosCena.coroOndas,k.x,k.y,.08+i*.10,r,r,.58*v.op,i%2?CORES_CORO.runa:CORES_CORO.onda,quadroCena.t));}
        if(((k.visual??0)&VISUAL_FAROLEIRO)!==0){const v=impactoFaroleiro(k.t,k.r);recursosCena.inst(recursosCena.faroleiroOndas,k.x,k.y,.10,v.r,v.r,.65*v.op,CORES_FAROLEIRO.vidro,quadroCena.t);recursosCena.inst(recursosCena.faroleiroLuz,k.x,k.y,.16+v.altura*.5,.12*v.op,.12*v.op,v.altura,CORES_FAROLEIRO.luz,quadroCena.t);for(const g of v.raios)recursosCena.inst(recursosCena.faroleiroLuz,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,.18,g.tam,g.tam,g.tam*2,CORES_FAROLEIRO.vidro,g.a);continue;}
        if(((k.visual??0)&VISUAL_TORMENTA)!==0&&k.deX!==undefined&&k.deY!==undefined){const v=poseTormenta(k.deX,k.deY,k.x,k.y,k.t);for(const g of v.segmentos){recursosCena.inst(recursosCena.tormentaRaios,g.x,g.y,.52,g.len*.57,.045*v.op,.045*v.op,CORES_TORMENTA.raio,-g.a);recursosCena.inst(recursosCena.tormentaRaios,g.x,g.y,.53,g.len*.57,.021*v.op,.021*v.op,CORES_TORMENTA.nucleo,-g.a);}recursosCena.inst(recursosCena.tormentaPontas,k.x,k.y,.46,.13*v.op,.13*v.op,.22*v.op,CORES_TORMENTA.faísca,quadroCena.t);continue;}
        if(((k.visual??0)&VISUAL_FENDA_PEDRA)!==0){for(const g of impactoFenda(k.t,k.r))recursosCena.inst(recursosCena.fendaRiscos,k.x+Math.cos(g.a)*g.dist,k.y+Math.sin(g.a)*g.dist,g.z+.18,g.tam*3,g.tam*.5,g.tam*.7,CORES_FENDA.rachadura,-g.a);continue;}
        if(((k.visual??0)&VISUAL_HALO)!==0){const v=poseHalo(k.t,k.r);recursosCena.inst(recursosCena.haloAros,k.x,k.y,.06,v.raio,v.raio,.8*v.op,CORES_HALO.anel,quadroCena.t);recursosCena.inst(recursosCena.haloAros,k.x,k.y,.07,v.segundo,v.segundo,.5*v.op,CORES_HALO.sombra,-quadroCena.t);for(const g of v.raios)recursosCena.inst(recursosCena.haloRaios,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,g.z,g.tam*1.7,g.tam*.56,g.tam,CORES_HALO.raio,-g.a);continue;}
        if(((k.visual??0)&PODER_BIGORNA)!==0){for(const g of impactoBigorna(k.t,k.r))recursosCena.inst(recursosCena.bigornaFaiscas,k.x+Math.cos(g.a)*g.dist,k.y+Math.sin(g.a)*g.dist,g.z,g.tam*1.5,g.tam,g.tam,CORES_BIGORNA.centelha,g.a);}
        if(((k.visual??0)&VISUAL_TRAMA)!==0){const f=Math.min(1,k.t/.34),r=k.r*(.3+.7*f);recursosCena.inst(recursosCena.tramaChoques,k.x,k.y,.13,r,r,.55*(1-f),CORES_TRAMA.pulso,quadroCena.t);continue;}
        if(((k.visual??0)&VISUAL_LANTERNA)!==0){const v=poseLanterna(k.t,k.r),ux=Math.cos(v.a),uy=Math.sin(v.a),x0=k.x+ux*v.dist,y0=k.y+uy*v.dist;recursosCena.inst(recursosCena.lanternaLaminas,x0+ux*.20,y0+uy*.20,v.z,.42*v.op,.095*v.op,.055*v.op,CORES_LANTERNA.aco,-v.a);recursosCena.inst(recursosCena.lanternaLaminas,x0-ux*.19,y0-uy*.19,v.z,.09*v.op,.19*v.op,.07*v.op,CORES_LANTERNA.punho,-v.a);recursosCena.inst(recursosCena.lanternaLaminas,x0-ux*.34,y0-uy*.34,v.z,.14*v.op,.055*v.op,.065*v.op,CORES_LANTERNA.punho,-v.a);for(const g of v.arcos)recursosCena.inst(recursosCena.lanternaRiscos,k.x+Math.cos(g.a)*g.r,k.y+Math.sin(g.a)*g.r,v.z*.55,g.tam*2.9,g.tam,g.tam*.5,CORES_LANTERNA.luz,-g.a+Math.PI/2);continue;}

        if(((k.visual??0)&VISUAL_REGENTE)!==0){const v=impactoRegente(k.t,k.r);recursosCena.inst(recursosCena.regenteOndas,k.x,k.y,.10,v.raio,v.raio,.65,CORES_REGENTE.prisma,quadroCena.t);for(const f of v.fragmentos)recursosCena.inst(recursosCena.regentes3d,k.x+Math.cos(f.a)*f.r,k.y+Math.sin(f.a)*f.r,.16+v.altura,f.tam,f.tam,f.tam*1.8,CORES_REGENTE.pulso,f.a);continue;}
        if(((k.visual??0)&PODER_ECO)!==0)recursosCena.inst(recursosCena.ecos,k.x,k.y,.30,k.r*(.35+k.t*2),k.r*(.35+k.t*2),.30,COR_ECO,quadroCena.t*2);
        if(((k.visual??0)&PODER_QUARTZO)!==0){const v=impactoQuartzo(k.t,k.r);recursosCena.inst(recursosCena.efeitos,k.x,k.y,.36,v.r,v.r,.35*v.op,CORES_QUARTZO.sombra,quadroCena.t);for(const f of v.fragmentos)recursosCena.inst(recursosCena.quartzos,k.x+Math.cos(f.a)*f.dist,k.y+Math.sin(f.a)*f.dist,f.altura,f.tam,f.tam*.62,f.tam*1.5,CORES_QUARTZO.luz,f.a+quadroCena.t);continue;}
        const r=Math.max(.14,k.r*Math.min(1.25,.42+k.t*3.4));
        if(!novoImpactoCritico&&(k.orbitaVisual??0)<3&&((k.efeitoVisual??0)&(EFEITO_LAMINA_FENDA|EFEITO_ELIXIR_ESTILHACOS|EFEITO_LAMINA_COLHEITA|EFEITO_LAMINA_RESPOSTA))===0)recursosCena.inst(recursosCena.efeitos,k.x,k.y,.73,r,r,.6,k.c,quadroCena.t*.9);
      }
recursosCena.elevarEfeito=()=>0;
const destaquesVisiveis=destaquesVisiveisWilddraw(quadroCena.destaques,vfx.nivel);
for(const d of destaquesVisiveis){const pose=poseDestaqueVfxWilddraw(d,vfx.nivel);
        recursosCena.inst(recursosCena.destaqueAros,d.x,d.y,.065,pose.raio,pose.raio,.025*pose.op,pose.cor);
        if(pose.anelSecundario)recursosCena.inst(recursosCena.destaqueAros,d.x,d.y,.08,pose.anelSecundario,pose.anelSecundario,.018*pose.op,d.guardiao?"#f7e2a5":pose.cor);
        for(const p of pose.pecas)if(p.tam>.003)recursosCena.inst(recursosCena.destaquePedras,d.x+p.x,d.y+p.y,p.z,p.tam,p.tam,p.tam*p.altura,pose.cor,p.ang);
      }
recursosCena.tela.dataset.destaquesVfx=String(destaquesVisiveis.length); recursosCena.tela.dataset.destaquesGuardiao=String(destaquesVisiveis.filter(d=>d.guardiao).length);
recursosCena.tela.dataset.nivelVfx=String(vfx.nivel); recursosCena.tela.dataset.impactosCriticos=String(impactosCriticos); recursosCena.tela.dataset.impactosFlecha=String(impactosFlecha); recursosCena.tela.dataset.poderQuartzo=String(recursosCena.quartzos.count); recursosCena.tela.dataset.poderTrindade=String(recursosCena.talismas.count+recursosCena.talismasAro.count); recursosCena.tela.dataset.poderEco=String(recursosCena.ecos.count); recursosCena.tela.dataset.poderMeridiano=String(recursosCena.meridianos.count+recursosCena.meridianoArcos.count); recursosCena.tela.dataset.poderBrisa=String(recursosCena.brisaFolhas.count); recursosCena.tela.dataset.poderBrisaTiro=String(recursosCena.brisaNotas.count); recursosCena.tela.dataset.poderElixirPolar=String(contagemMeteoro.polar??0); recursosCena.tela.dataset.poderElixirVioleta=String(contagemMeteoro.violeta??0); recursosCena.tela.dataset.poderElixirDourado=String(contagemMeteoro.dourado??0); recursosCena.tela.dataset.poderElixirRubro=String(contagemMeteoro.rubro??0); recursosCena.tela.dataset.poderCadente=String(contagemMeteoro.cadente??0); recursosCena.tela.dataset.poderPolar=String(recursosCena.polarCorpo.count+recursosCena.polarAsas.count+quadroCena.contaFam[4]); recursosCena.tela.dataset.poderPolarAtaque=String(recursosCena.polarCristais.count+quadroCena.contaFamAtaque[4]); recursosCena.tela.dataset.poderVioleta=String(recursosCena.violetaCorpo.count+recursosCena.violetaAsas.count+quadroCena.contaFam[3]); recursosCena.tela.dataset.poderVioletaAtaque=String(recursosCena.violetaNuvens.count+quadroCena.contaFamAtaque[3]); recursosCena.tela.dataset.poderDourada=String(recursosCena.douradaCorpo.count+recursosCena.douradaAsas.count+quadroCena.contaFam[2]); recursosCena.tela.dataset.poderDouradaAtaque=String(recursosCena.douradaRaios.count+quadroCena.contaFamAtaque[2]); recursosCena.tela.dataset.poderRubra=String(recursosCena.rubraCorpo.count+recursosCena.rubraAsas.count+quadroCena.contaFam[1]); recursosCena.tela.dataset.poderRubraAtaque=String(recursosCena.rubraChamas.count+quadroCena.contaFamAtaque[1]); recursosCena.tela.dataset.poderNectarCacada=String(recursosCena.nectarCacadaGotas.count); recursosCena.tela.dataset.poderPulmao=String(recursosCena.pulmaoAro.count+recursosCena.pulmaoFolhas.count); recursosCena.tela.dataset.poderPassosBrasa=String(recursosCena.passosCarvao.count+recursosCena.passosChamas.count); recursosCena.tela.dataset.poderReflexoCostas=String(recursosCena.costasSetas.count+recursosCena.costasRastro.count); recursosCena.tela.dataset.poderParedes=String(recursosCena.paredesLascas.count+recursosCena.paredesAro.count); recursosCena.tela.dataset.poderImpeto=String(recursosCena.impetoFitas.count); recursosCena.tela.dataset.poderImpetoTiro=String(recursosCena.impetoFagulhas.count); recursosCena.tela.dataset.poderHorizonte=String(recursosCena.horizonteMarcas.count); recursosCena.tela.dataset.poderContraColosso=String(recursosCena.contraColossoCoroa.count); recursosCena.tela.dataset.poderContraColossoTiro=String(recursosCena.contraColossoTiros.count); recursosCena.tela.dataset.poderPulsoDefesa=String(recursosCena.defesaPlacas.count); recursosCena.tela.dataset.poderPulsoDefesaTiro=String(recursosCena.defesaFagulhas.count); recursosCena.tela.dataset.poderGotaCura=String(recursosCena.gotaCura.count+recursosCena.gotaCuraAros.count); recursosCena.tela.dataset.poderNectarVida=String(recursosCena.nectarVidaRubi.count+recursosCena.nectarVidaGotas.count); recursosCena.tela.dataset.poderCalcado=String(recursosCena.calcadoMusgo.count); recursosCena.tela.dataset.poderRitmoFolha=String(recursosCena.ritmoFolhas.count); recursosCena.tela.dataset.poderRitmoFolhaTiro=String(recursosCena.ritmoMarcas.count); recursosCena.tela.dataset.poderFragmentoForca=String(recursosCena.forcaRocha.count); recursosCena.tela.dataset.poderFragmentoForcaTiro=String(recursosCena.forcaFragmentos.count); recursosCena.tela.dataset.poderSuspiro=String(recursosCena.suspiroAros.count); recursosCena.tela.dataset.poderSuspiroTiro=String(recursosCena.suspiroFagulhas.count); recursosCena.tela.dataset.poderPonte=String((contagensLamina.ponte??0)+recursosCena.ponteAco.count+recursosCena.ponteRastro.count); recursosCena.tela.dataset.poderGuardaEntrada=String((contagensLamina.guarda??0)+recursosCena.guardaEntradaAco.count+recursosCena.guardaEntradaAro.count); recursosCena.tela.dataset.poderLuaVerao=String(recursosCena.luaVeraoAros.count+recursosCena.luaVeraoRaios.count); recursosCena.tela.dataset.poderLuaVeraoAtaque=String(recursosCena.luaVeraoImpacto.count); recursosCena.tela.dataset.poderOrdem=String(recursosCena.ordemMedalhas.count+recursosCena.ordemRunas.count+recursosCena.ordemAro.count); recursosCena.tela.dataset.poderCoruja=String(recursosCena.corujasCorpo.count+recursosCena.corujasPenas.count+recursosCena.corujasOlhos.count+quadroCena.contaFam[5]); recursosCena.tela.dataset.poderCorujaAtaque=String(recursosCena.corujasOndas.count+quadroCena.contaFamAtaque[5]); recursosCena.tela.dataset.poderSeloGelo=String(recursosCena.seloGeloCristais.count+recursosCena.seloGeloAros.count); recursosCena.tela.dataset.poderSeloNevoa=String(recursosCena.seloNevoaNuvens.count); recursosCena.tela.dataset.poderSeloFaisca=String(recursosCena.seloFaiscaRaios.count+recursosCena.seloFaiscaPontos.count); recursosCena.tela.dataset.poderSeloBrasa=String(recursosCena.seloBrasas.count); recursosCena.tela.dataset.poderColheita=String(recursosCena.colheitaEspigas.count+recursosCena.colheitaAro.count); recursosCena.tela.dataset.poderEstase=String(recursosCena.estaseVidro.count+recursosCena.estaseAreia.count+recursosCena.estaseAro.count); recursosCena.tela.dataset.poderSeda=String(recursosCena.sedaFios.count+recursosCena.sedaAros.count); recursosCena.tela.dataset.poderVaso=String(recursosCena.vasoCorpo.count+recursosCena.vasoTampa.count+recursosCena.vasoEssencia.count); recursosCena.tela.dataset.poderOrvalho=String(recursosCena.orvalhoBase.count+recursosCena.orvalhoGotas.count); recursosCena.tela.dataset.poderNutre=String(recursosCena.nutreFolhas.count+recursosCena.nutreSemente.count); recursosCena.tela.dataset.poderVendaval=String(recursosCena.ventoFaixas.count+recursosCena.ventoFolhas.count); recursosCena.tela.dataset.poderFortuna=String(recursosCena.fortunaFicha.count); recursosCena.tela.dataset.poderFortunaEsquiva=String(Math.max(0,recursosCena.fortunaEstrelas.count-recursosCena.fortunaFicha.count)); recursosCena.tela.dataset.poderAnistia=String(recursosCena.anistiaAros.count+recursosCena.anistiaFaixas.count); recursosCena.tela.dataset.poderFios=String(recursosCena.fiosLinho.count+recursosCena.fiosNos.count); recursosCena.tela.dataset.poderRamo=String(recursosCena.ramoFarpas.count+recursosCena.ramoSeiva.count); recursosCena.tela.dataset.poderPerfurante=String(recursosCena.perfuranteCristal.count); recursosCena.tela.dataset.poderPerfuranteImpacto=String(recursosCena.perfuranteImpacto.count); recursosCena.tela.dataset.poderCometa=String(recursosCena.cometaCorpo.count+recursosCena.cometaAros.count+recursosCena.cometaCauda.count); recursosCena.tela.dataset.poderParPontas=String(recursosCena.parPontas.count); recursosCena.tela.dataset.poderLuzEstilhacada=String(recursosCena.luzEstilhacos.count); recursosCena.tela.dataset.poderVooSal=String(recursosCena.salPenas.count); recursosCena.tela.dataset.poderEspiral=String(recursosCena.espiralCobre.count+recursosCena.espiralAro.count); recursosCena.tela.dataset.poderQuietude=String(recursosCena.quietudeAro.count+recursosCena.quietudeMarcas.count); recursosCena.tela.dataset.poderAmbar=String(recursosCena.ambarGemas.count); recursosCena.tela.dataset.poderCacada=String(recursosCena.cacadaTrofeus.count); recursosCena.tela.dataset.poderAcordo=String(recursosCena.acordoAro.count+recursosCena.acordoSelos.count); recursosCena.tela.dataset.poderIrma=String(laminaIrmaVoo+recursosCena.irmaAco.count+recursosCena.irmaRastro.count); recursosCena.tela.dataset.poderTempera=String(laminaTemperaVoo+recursosCena.temperaFio.count+recursosCena.temperaEstrelas.count); recursosCena.tela.dataset.poderEscrita=String(laminaEscritaVoo+recursosCena.escritaRunas.count+recursosCena.escritaLamina.count); recursosCena.tela.dataset.poderLaminasNovas=String((contagensLamina.fenda??0)+(contagensLamina.resposta??0)+(contagensLamina.colheita??0)+(contagensLamina.estilhacos??0)+(contagensLamina.elemental??0)+recursosCena.laminasAco.count+recursosCena.laminasRastro.count+recursosCena.laminasAro.count); recursosCena.tela.dataset.poderLuasElementais=String(recursosCena.luasRocha.count+recursosCena.luasCristal.count+recursosCena.luasAro.count); recursosCena.tela.dataset.poderLuasElementaisAtaque=String(recursosCena.luasImpacto.count); recursosCena.tela.dataset.poderQuatroLuas=String(recursosCena.quatroLuas.count+recursosCena.quatroSombras.count); recursosCena.tela.dataset.poderQuatroLuasAtaque=String(recursosCena.quatroEstrelas.count); recursosCena.tela.dataset.poderOrbPrisma=String(recursosCena.orbPrismaPedras.count+recursosCena.orbPrismaArma.count); recursosCena.tela.dataset.poderOrbPrismaAtaque=String(recursosCena.orbPrismaOnda.count); recursosCena.tela.dataset.poderChuva=String(contagemMeteoro.chuva??0); recursosCena.tela.dataset.poderPedras=String(contagemMeteoro.pedras??0); recursosCena.tela.dataset.poderCoro=String(recursosCena.coroRunas.count); recursosCena.tela.dataset.poderCoroAtaque=String(recursosCena.coroOndas.count); recursosCena.tela.dataset.poderFaroleiro=String(recursosCena.faroleiroMetal.count+quadroCena.contaFam[6]); recursosCena.tela.dataset.poderFaroleiroAtaque=String(recursosCena.faroleiroOndas.count+quadroCena.contaFamAtaque[6]); recursosCena.tela.dataset.poderInverno=String(recursosCena.invernoLancas.count); recursosCena.tela.dataset.poderInvernoAlvos=String(recursosCena.invernoCristais.count+recursosCena.invernoAros.count); recursosCena.tela.dataset.poderFungo=String(recursosCena.fungoCapsulas.count); recursosCena.tela.dataset.poderFungoAlvos=String(recursosCena.fungoEsporos.count); recursosCena.tela.dataset.poderTormenta=String(recursosCena.tormentaRaios.count+recursosCena.tormentaPontas.count); recursosCena.tela.dataset.poderSolalto=String(recursosCena.solarVidro.count); recursosCena.tela.dataset.poderSolaltoAlvos=String(recursosCena.solarChamas.count); recursosCena.tela.dataset.poderRetorno=String(recursosCena.retornoCarvao.count); recursosCena.tela.dataset.poderRetornoRenascimento=String(recursosCena.retornoSelo.count+Math.max(0,recursosCena.retornoBrasas.count-recursosCena.retornoCarvao.count)); recursosCena.tela.dataset.poderSilencio=String(recursosCena.silencioAro.count+recursosCena.silencioMarcas.count); recursosCena.tela.dataset.poderSilencioMobs=String(recursosCena.silencioMobs.count); recursosCena.tela.dataset.poderMare=String(recursosCena.mareOndas.count+recursosCena.marePingos.count); recursosCena.tela.dataset.poderColibri=String(recursosCena.colibriAsas.count); recursosCena.tela.dataset.poderColibriEsquiva=String(recursosCena.colibriRastro.count); recursosCena.tela.dataset.poderFenda=String(recursosCena.fendaPulsos.count); recursosCena.tela.dataset.poderFendaPedra=String(recursosCena.fendaRiscos.count); recursosCena.tela.dataset.poderHalo=String(recursosCena.haloAros.count+recursosCena.haloRaios.count); recursosCena.tela.dataset.poderLeque=String(recursosCena.lequeSetas.count+recursosCena.lequeRastro.count); recursosCena.tela.dataset.poderBussola=String(recursosCena.bussolaSemente.count+recursosCena.bussolaRastro.count); recursosCena.tela.dataset.poderJanela=String(recursosCena.janelaVento.count); recursosCena.tela.dataset.poderJanelaTiro=String(recursosCena.janelaClara.count); recursosCena.tela.dataset.poderVinculo=String(recursosCena.vinculoElos.count); recursosCena.tela.dataset.poderVinculoTiro=String(recursosCena.vinculoFragmentos.count); recursosCena.tela.dataset.poderFolego=String(recursosCena.folegoPedra.count); recursosCena.tela.dataset.poderFolegoPoeira=String(recursosCena.folegoPoeira.count); recursosCena.tela.dataset.poderBigorna=String(recursosCena.bigornaMetal.count+recursosCena.bigornaFaiscas.count); recursosCena.tela.dataset.poderTrama=String(recursosCena.tramaFios.count+recursosCena.tramaLuas.count); recursosCena.tela.dataset.poderTramaAtaque=String(recursosCena.tramaChoques.count); recursosCena.tela.dataset.poderLanterna=String((contagensLamina.lanterna??0)+recursosCena.lanternaLaminas.count+recursosCena.lanternaRiscos.count); recursosCena.tela.dataset.poderConstelacao=String(contagemMeteoro.constelacao??0); recursosCena.tela.dataset.poderRegente=String(recursosCena.regentes3d.count+quadroCena.contaFam[7]); recursosCena.tela.dataset.poderRegenteAtaque=String(recursosCena.regenteOndas.count+quadroCena.contaFamAtaque[7]); recursosCena.tela.dataset.poderUmbral=String(recursosCena.umbralFacetas.count+recursosCena.umbralSelos.count); recursosCena.tela.dataset.poderRaiz=String(recursosCena.raizesVida.count); recursosCena.tela.dataset.poderErosao=String(recursosCena.erosaoAro.count+recursosCena.erosaoPoeira.count);
recursosCena.tela.dataset.familiaresPartes=String(quadroCena.contaFam.reduce((a,b)=>a+b,0)); recursosCena.tela.dataset.familiaresDisparos=String(recursosCena.familiarDisparo.count); recursosCena.tela.dataset.familiaresRastros=String(recursosCena.familiarRastro.count);
recursosCena.tela.dataset.projeteisMobPecas=String(Object.values(recursosCena.projetilMobLotes).reduce((n,o)=>n+o.count,0));
recursosCena.tela.dataset.itensBrilho=String(recursosCena.saqueLuz.count+recursosCena.saqueEquipLuz.count); recursosCena.tela.dataset.itensModelos=String(recursosCena.saqueMoedas.count+recursosCena.saqueDiamantes.count+recursosCena.saqueCoracoes.count+recursosCena.saqueFrascos.count+recursosCena.saqueBaus.count/2); recursosCena.tela.dataset.equipamentosChao=String(recursosCena.saqueBaus.count/2); recursosCena.tela.dataset.aurasAvatar=String(recursosCena.auraAros.count+recursosCena.auraRunas.count);
recursosCena.tela.dataset.laminasVoando=String(recursosCena.laminaVooMetal.count+recursosCena.laminaVooFoice.count);
recursosCena.elevarEfeito=()=>0; recursosCena.tela.dataset.laminasRastro=String(recursosCena.laminaVooRastro.count);
recursosCena.tela.dataset.laminasCorte=String(recursosCena.laminaVooCorte.count);
recursosCena.tela.dataset.meteorosVoando=String(meteorosVoando);
recursosCena.tela.dataset.meteoritosImpactos=String(meteoritosImpactos);
recursosCena.tela.dataset.meteorosRastro=String(recursosCena.meteorRastro.count);
recursosCena.tela.dataset.flechas=String(recursosCena.haste.count);
recursosCena.tela.dataset.rastrosFlecha=String(recursosCena.trilhaFlecha.count);
recursosCena.tela.dataset.familiaresPermanentes=String([...recursosCena.permanentes.values()].filter(({modelo})=>modelo.grupo.visible).length);
recursosCena.tela.dataset.familiaresPermanentesEfeitos=String(Object.values(recursosCena.permanenteLotes).reduce((n,l)=>n+l.count,0));
recursosCena.tela.dataset.cosmeticosCristalinos=String([...recursosCena.arqueiros.values()].filter(a=>a.grupo.visible&&a.cosmetico).length);
recursosCena.tela.dataset.joiasCristalinas=String([...recursosCena.arqueiros.values()].filter(a=>a.grupo.visible).reduce((n,a)=>n+Object.values(a.equipamentos??{}).filter(id=>id==="amuleto-orvalho-cristalino"||id==="anel-estrela-cinzenta").length,0));
recursosCena.tela.dataset.arcosAnimados=String([...recursosCena.arcosPorJogador.values()].filter(({arco})=>arco.grupo.visible&&arco.grupo.parent?.visible).length);
recursosCena.tela.dataset.impactosAnimados=String(recursosCena.impactoOndas.count);
recursosCena.tela.dataset.passoVisual=quadroCena.passoVisual.toFixed(2);
recursosCena.dinâmicos.forEach(recursosCena.sync);
try{recursosCena.gl.render(recursosCena.cena,recursosCena.cam);recursosCena.vfxFlecha.render(recursosCena.cam);recursosCena.tela.dataset.effekseerEstado=recursosCena.vfxFlecha.estado;recursosCena.tela.dataset.effekseerAtivos=String(recursosCena.vfxFlecha.ativos);recursosCena.tela.dataset.effekseerImpactos=String(recursosCena.vfxFlecha.emitidos);recursosCena.tela.dataset.effekseerSaques=String(recursosCena.vfxFlecha.saquesAtivos);recursosCena.tela.dataset.effekseerSaquesEmitidos=String(recursosCena.vfxFlecha.saquesEmitidos);recursosCena.tela.dataset.effekseerMeteoros=String(recursosCena.vfxFlecha.meteorosAtivos);recursosCena.tela.dataset.effekseerMeteorosEmitidos=String(recursosCena.vfxFlecha.meteorosEmitidos);recursosCena.tela.dataset.effekseerMeteoroPronto=String(recursosCena.vfxFlecha.meteoroPronto);recursosCena.mobsVisiveis=quadroCena.e.monstros.filter(m=>{
        if(!quadroCena.modelos.vivos.has(m.id))return false;
        recursosCena.proj.set(m.x,-m.y,recursosCena.elevar(m.x,m.y)+.46).project(recursosCena.cam);
        return Math.abs(recursosCena.proj.x)<=1&&Math.abs(recursosCena.proj.y)<=1&&Math.abs(recursosCena.proj.z)<=1;
      }).map(m=>m.id);recursosCena.tela.dataset.drawCalls=String(recursosCena.gl.info.render.calls);recursosCena.tela.dataset.triangulos=String(recursosCena.gl.info.render.triangles);recursosCena.tela.style.visibility="";return true;}catch{recursosCena.esconder();return false;}
}
