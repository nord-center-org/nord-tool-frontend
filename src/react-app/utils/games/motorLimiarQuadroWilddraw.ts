import { type EstadoLimiar } from "./tiposEstadoLimiarWilddraw.ts";
import { type Entrada } from "./bombas.ts";
import { garantirObjetosWilddraw, avancarInteracoesObjetosWilddraw, perfisObjetosWilddraw, bencaosObjetosWilddraw, textoBencaoObjetoWilddraw, validarObjetosQuadroWilddraw } from "./objetosBiomaWilddraw.ts";
import { garantirSegredoCapituloWilddraw, avancarSegredoCapituloWilddraw, validarSegredoCapituloWilddraw, validarChaveSegredoWilddraw } from "./segredoCapituloWilddraw.ts";
import { garantirAcontecimentoWilddraw, chaveAcontecimentoValidaWilddraw, validarAcontecimentoWilddraw } from "./acontecimentoWilddraw.ts";
import { garantirDestruicaoWilddraw, validarDestruicaoQuadroWilddraw } from "./destruicaoWilddraw.ts";
import { avancarClimaWilddraw, validarClimaQuadroWilddraw } from "./climaWilddraw.ts";
import { passoLimiarInterno } from "./motorLimiarPassoWilddraw.ts";
import { nota, curar, modoBalanceadoLimiar } from "./motorLimiarBaseWilddraw.ts";
import { largarSaque, coopSaqueIndividual } from "./motorLimiarCriaturasWilddraw.ts";
import { aplicarAcontecimentoWilddraw, ehSaque, armaAtivaLimiar, alcanceArmaLimiar } from "./motorLimiarCombateWilddraw.ts";
import { avancarConsequenciaArcoWilddraw, validarConsequenciaArcoWilddraw } from "./consequenciaArcoWilddraw.ts";
import { atualizarRecorrentesWilddraw } from "../../components/games/jogos/limiar/recompensasRecorrentesWilddraw.ts";
import { type ReciboCapituloWilddraw } from "../../components/games/jogos/limiar/recompensasCapituloWilddraw.ts";
import { conclusoesPendentesWilddraw } from "./motorLimiarConclusaoWilddraw.ts";
import { serializar } from "./espelho.ts";
import { segredoPublicoRotaWilddraw, validarRotaObjetivosQuadroWilddraw, validarSegredoRotaQuadroWilddraw } from "./rotaObjetivosWilddraw.ts";
import { especialEquipadoLimiar } from "./motorLimiarPreparacaoWilddraw.ts";
import { disponivelTrocaWilddraw, validarTrocaArmaWilddraw } from "../../components/games/jogos/limiar/trocaArmaWilddraw.ts";
import { visualFamiliarPermanenteWilddraw } from "../../components/games/jogos/limiar/familiarPermanentePartidaWilddraw.ts";
import { visualPassivoWilddraw } from "../../components/games/jogos/limiar/poderTrindadeWilddraw.ts";
import { indicesRegente } from "../../components/games/jogos/limiar/poderRegenteWilddraw.ts";
import { indicesFaroleiro } from "../../components/games/jogos/limiar/poderFaroleiroWilddraw.ts";
import { indicesCoruja } from "../../components/games/jogos/limiar/poderCorujaWilddraw.ts";
import { estilosFamiliaresWilddraw } from "../../components/games/jogos/limiar/familiaresVisuaisWilddraw.ts";
import { estilosMariposas } from "../../components/games/jogos/limiar/poderMariposaRubraWilddraw.ts";
import { estilosOrbitasWilddraw } from "../../components/games/jogos/limiar/visuaisOrbitasWilddraw.ts";
import { ELEMENTOS } from "./cartasLimiar.ts";
import { codigoArmaWilddraw, armaFantasiaValida, armaDoCodigoWilddraw } from "../../components/games/jogos/limiar/catalogoArmasFantasiaWilddraw.ts";
import { quadroVisualPulsoWilddraw } from "../../components/games/jogos/limiar/poderQuartzoWilddraw.ts";
import { validarProvaRelicarioWilddraw } from "./provasRelicarioWilddraw.ts";
import { validarArenaPveWilddraw } from "./arenaPveWilddraw.ts";
import { validarMissaoCercoWilddraw } from "./missaoCercoWilddraw.ts";
import { MAX_DROP_EQUIPAMENTO_WILDDRAW } from "../../components/games/jogos/limiar/lootFisicoWilddraw.ts";
import { classeHibridaValidaWilddraw } from "../../components/games/jogos/limiar/classesHibridasWilddraw.ts";
import { validarEspecialPublicoWilddraw } from "./especialEquipamentoWilddraw.ts";
import { validarEvolucoesPoderWilddraw, validarOfertaEvolucaoWilddraw } from "./evolucaoPoderWilddraw.ts";
import { descobertasSinergiasValidasWilddraw } from "./sinergiasWilddraw.ts";
import { ataqueArmaValidoWilddraw } from "../../components/games/jogos/limiar/ataqueArmaWilddraw.ts";
import { validarTaticaQuadroWilddraw } from "./taticaInimigoWilddraw.ts";
import { validarAtaqueInimigoWilddraw } from "./ataquesInimigosWilddraw.ts";
import { validarPerigosQuadroWilddraw } from "./perigosCapituloWilddraw.ts";
import { validarDefesaSentinelaQuadroWilddraw } from "./defesaSentinelaWilddraw.ts";
import { validarImpactoFlechaWilddraw } from "./impactoFlechaWilddraw.ts";
import { validarObjetivoBiomaWilddraw } from "./objetivoCapituloWilddraw.ts";
import { validarEmboscadaWilddraw } from "./emboscadaWilddraw.ts";
import { validarBalanceamentoModoWilddraw } from "./balanceamentoModoWilddraw.ts";
import { validarDificuldadeCapituloWilddraw } from "./dificuldadeCapituloWilddraw.ts";
import { validarEstadoChefeFinalWilddraw } from "./chefesFinaisWilddraw.ts";
import { familiasAtivasWilddraw, LIMITE_FAMILIAS_ATIVAS_WILDDRAW, permitePoderNoLimiteWilddraw } from "./limitePoderesWilddraw.ts";
import { lerCodigoProjetilMobWilddraw } from "../../components/games/jogos/limiar/projeteisMobWilddraw.ts";
import { type FamiliarIdWilddraw } from "../../components/games/jogos/limiar/catalogoFamiliaresPermanentesWilddraw.ts";

export function passoLimiar(e:EstadoLimiar,entradas:Entrada[],especialLocal?:number){garantirObjetosWilddraw(e);garantirSegredoCapituloWilddraw(e);garantirAcontecimentoWilddraw(e);garantirDestruicaoWilddraw(e);avancarClimaWilddraw(e);const antes=e.passo,capituloArco=e.andar,chave=e.objetosBiomaV1?.chave,chaveSegredo=e.segredoCapituloV1?.chave,chaveAcontecimento=e.acontecimentoV1?.chave;passoLimiarInterno(e,entradas,especialLocal);garantirObjetosWilddraw(e);garantirSegredoCapituloWilddraw(e);garantirAcontecimentoWilddraw(e);garantirDestruicaoWilddraw(e);if(e.passo>antes&&chave===e.objetosBiomaV1?.chave)for(const r of avancarInteracoesObjetosWilddraw(e)){const j=e.jogadores.find(j=>j.id===r.ator);if(!j)continue;const p=perfisObjetosWilddraw[e.bioma];if(r.destino){j.x=r.destino.x;j.y=r.destino.y;j.invulnerável=Math.max(j.invulnerável,e.passo+45);nota(e,j,p.porta,j.id);}else if(r.efeito){const b=bencaosObjetosWilddraw[e.bioma];if(b.cura)curar(e,j,j.teto*b.cura);if(b.escudo)j.escudo=Math.max(j.escudo,b.escudo);if(b.frenesi)j.frenesi=Math.max(j.frenesi,e.passo+b.frenesi);nota(e,j,p.altar+" · "+textoBencaoObjetoWilddraw(b),j.id);}}if(e.passo>antes&&chaveSegredo===e.segredoCapituloV1?.chave){const r=avancarSegredoCapituloWilddraw(e);if(r){const j=e.jogadores.find(k=>k.id===r.ator);if(j){if(r.segredo.destino){j.x=r.segredo.destino.x;j.y=r.segredo.destino.y;j.invulnerável=Math.max(j.invulnerável,e.passo+45);}if(r.premio)largarSaque(e,j,"moeda",r.premio,j.id);nota(e,j,r.perfil.nome+" · Diário",j.id,"conquista");}}}if(e.passo>antes&&chaveAcontecimento===e.acontecimentoV1?.chave)aplicarAcontecimentoWilddraw(e);if(e.passo>antes&&capituloArco===e.andar)avancarConsequenciaArcoWilddraw(e);atualizarRecorrentesWilddraw(e);}

export function conclusoesCapituloLimiar(e:EstadoLimiar):readonly ReciboCapituloWilddraw[]{return conclusoesPendentesWilddraw.get(e)??[];}

export function confirmarConclusaoCapituloLimiar(e:EstadoLimiar,r:ReciboCapituloWilddraw){
  const pendentes=conclusoesPendentesWilddraw.get(e);if(pendentes)conclusoesPendentesWilddraw.set(e,pendentes.filter(p=>p!==r));
}

export function itensVisiveisCoopWilddraw(e:EstadoLimiar,para:number){
  return coopSaqueIndividual(e)?e.itens.filter(i=>!ehSaque(i)||i.donoSaque===undefined||i.donoSaque===para):e.itens;
}

export function quadroLimiar(e:EstadoLimiar,para:number){
  return serializar({
    ...e,rng:undefined,lootVaga:undefined,lootConta:undefined,lootModo:undefined,itens:itensVisiveisCoopWilddraw(e,para).map(i=>i.tipo==="equipamento"?{id:i.id,x:i.x,y:i.y,tipo:i.tipo,até:i.até,fichaLoot:i.fichaLoot,donoSaque:i.donoSaque}:i),segredoRota:segredoPublicoRotaWilddraw(e.segredoRota),
    jogadores:e.jogadores.map(j=>({id:j.id,...(j.controleTemporarioV1?{controleTemporarioV1:true as const}:{}),...(j.id===para&&e.classesHibridasV1&&j.classePerfilV1?{classePerfilV1:j.classePerfilV1}:{}),...(j.id===para&&especialEquipadoLimiar(e,j)?{especialPublicoV1:especialEquipadoLimiar(e,j)}:{}),...(j.id===para&&e.evolucaoPoderV1&&j.evolucoesPoderV1?{evolucoesPoderV1:j.evolucoesPoderV1}:{}),...(j.id===para&&e.sinergiasPoderV1&&j.fusoesV1?{fusoesV1:j.fusoesV1}:{}),...(j.id===para&&j.filaGuardiaoV1?{filaGuardiaoV1:j.filaGuardiaoV1}:{}),...(armaAtivaLimiar(e,j)!=="arco"?{armaV1:armaAtivaLimiar(e,j),...(j.armaAtaqueV1?{armaAtaqueV1:{...j.armaAtaqueV1}}:{})}:{}),...(e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&disponivelTrocaWilddraw(j)?{armaPrincipalV1:j.armaPrincipalV1,armaReservaV1:j.armaReservaV1,...(j.armaAlternadaV1?{armaAlternadaV1:true}:{}),...(j.armaTrocaV1?{armaTrocaV1:{...j.armaTrocaV1}}:{})}:{}),...(j.familiarPermanenteV1?{familiarPermanenteV1:visualFamiliarPermanenteWilddraw(j.familiarPermanenteV1)}:{}),x:j.x,y:j.y,hp:j.hp,teto:j.teto,nível:j.nível,xp:j.xp,pontos:j.pontos,abates:j.abates,moedas:j.moedas,diamantes:j.diamantes,escudo:j.escudo,sinalEscudo:j.sinalEscudo,estáAndando:j.estáAndando,sinal:j.sinal,miraX:j.miraX,miraY:j.miraY,visualAlcance:alcanceArmaLimiar(e,j),dashAte:j.dashAte,cargasEsquiva:j.cargasEsquiva,órbitas:j.órbitas,visualPassivo:visualPassivoWilddraw(j.cartas),visualRegentes:indicesRegente(j.cartas,j.familiares.length).length||undefined,sinalRegente:j.sinalRegente,visualFaroleiros:indicesFaroleiro(j.cartas,j.familiares.length).length||undefined,sinalFaroleiro:j.sinalFaroleiro,sinalCoruja:j.sinalCoruja,visualCorujas:indicesCoruja(j.cartas,j.familiares.length).length||undefined,visualFamiliares:estilosFamiliaresWilddraw(j.cartas,j.familiares.length),sinaisFamiliares:j.sinaisFamiliares?.slice(0,7),visualMariposas:estilosMariposas(j.cartas,j.familiares.length),sinaisMariposas:j.sinaisMariposas,sinalCoro:j.sinalCoro,visualOrbitas:estilosOrbitasWilddraw(j.cartas,j.órbitas.length),bônusAbate:j.bônusAbate||undefined,bônusAté:j.bônusAbate?j.bônusAté:undefined,sinalAmbar:j.sinalAmbar,cargasAmbar:j.cargasAmbar,passoParado:j.cartas.includes("imóvel")?j.passoParado:undefined,movX:j.movX,movY:j.movY,sinalEsquiva:j.sinalEsquiva,sinalFortuna:j.sinalFortuna,sinalNutre:j.sinalNutre,sinalOrvalho:j.sinalOrvalho,sinalVaso:j.sinalVaso,sedaAte:j.sedaAte,estaseAte:j.estaseAte,sinalNectarVida:j.sinalNectarVida,sinalGotaCura:j.sinalGotaCura,sinalCuraColosso:j.sinalCuraColosso,sinalTiroColosso:j.sinalTiroColosso,sinalHorizonte:j.sinalHorizonte,sinalPulmao:j.sinalPulmao,sinalNectarCacada:j.sinalNectarCacada,nectarCacadaX:j.nectarCacadaX,nectarCacadaY:j.nectarCacadaY,forcaHorizonte:j.forcaHorizonte,golpeAté:j.cartas.includes("fechadura")?j.golpeAté:undefined,frenesi:j.cartas.includes("frascofuria")?j.frenesi:undefined,sinalRetorno:j.sinalRetorno,revives:j.revives||undefined,cartas:j.id===para?j.cartas:[],índice:j.id===para?j.índice:0,resgate:j.resgate,quedouEm:j.quedouEm})),
    monstros:e.monstros.map(m=>({id:m.id,tipo:m.tipo,...(e.impactoFlechaV1&&m.impactoFlechaV1&&e.passo-m.impactoFlechaV1.inicio<=22?{impactoFlechaV1:m.impactoFlechaV1}:{}),classe:m.classe,variante:m.variante,...(m.taticaV1?{taticaV1:{...m.taticaV1}}:{}),...(m.ataqueV1?{ataqueV1:{...m.ataqueV1}}:{}),...(m.chefeFinalV1?{chefeFinalV1:{...m.chefeFinalV1,escolta:[...m.chefeFinalV1.escolta]}}:{}),x:m.x,y:m.y,vida:m.vida,max:m.max,frio:m.frio,proximo:m.proximo,sinalAtaque:m.sinalAtaque,brasaSolarAte:m.brasaSolarAte,seloBrasaAte:m.seloBrasaAte,seloNevoaAte:m.seloNevoaAte,seloGeloAte:m.seloGeloAte,esporosAte:m.esporosAte,invernoAte:m.invernoAte})),
    ofertas:e.ofertas[para]?{[para]:e.ofertas[para]}:{},ofertasPendentes:Object.keys(e.ofertas).length,
    pulsos:undefined,
    pulsosCompactos:e.pulsos.map(p=>[Math.round(p.x*100),Math.round(p.y*100),Math.round(p.vx*100),Math.round(p.vy*100),Math.round(p.r*100),p.inimigo?1:0,p.elementos[0]?ELEMENTOS.indexOf(p.elementos[0])+1:0,...(p.inimigo?(p.projetilMob?[p.projetilMob]:[]):p.familiarPermanente?[0,p.familiarPermanente==="familiar-raposa-musgo"?1:2]:p.armaV1&&codigoArmaWilddraw(p.armaV1)>0?[quadroVisualPulsoWilddraw(p.visual),0,codigoArmaWilddraw(p.armaV1)]:p.visual?[quadroVisualPulsoWilddraw(p.visual)]:[])]),
    eventos:[],
  });
}

export type QuadroParcial = EstadoLimiar & { pulsosCompactos?: unknown };

export function expandirQuadroLimiar(d:unknown):EstadoLimiar|null{
  const s=d as QuadroParcial|null;
  if(!s||!validarProvaRelicarioWilddraw(s.provaRelicarioV1,s.andar,s.jogadores?.length??0)||s.provaRelicarioV1!==undefined&&(s.modo!=="selo"||!s.combateV3||!s.fluxoV2||!!s.tituloEvento)||!validarArenaPveWilddraw(s.arenaPveV1,s.andar,s.jogadores?.length??0)||s.arenaPveV1!==undefined&&(s.modo!=="arena"||!s.combateV3||!s.fluxoV2||!!s.tituloEvento)||!validarMissaoCercoWilddraw(s.missaoCercoV1,s.andar)||s.missaoCercoV1!==undefined&&(!s.cercoCenariosV1||!s.combateV3||s.modo!=="surto"||s.sentinela||s.tituloEvento!=="Cerco")||s.classesHibridasV1!==undefined&&(s.classesHibridasV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.equilibrioLivreV1!==undefined&&(s.equilibrioLivreV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.elementosCombateV1!==undefined&&(s.elementosCombateV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.desafioOndaV1!==undefined&&(s.desafioOndaV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.acontecimentoOndaV1!==undefined&&(!s.desafioOndaV1||!chaveAcontecimentoValidaWilddraw(s.acontecimentoOndaV1))||s.acontecimentoV1?.onda!==undefined&&(!s.desafioOndaV1||s.acontecimentoOndaV1!==s.acontecimentoV1.chave)||s.limiteAtivosV1!==undefined&&(s.limiteAtivosV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.especialEquipamentoV1!==undefined&&(s.especialEquipamentoV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.evolucaoPoderV1!==undefined&&(s.evolucaoPoderV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.sinergiasPoderV1!==undefined&&(s.sinergiasPoderV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.raridadePoderV1!==undefined&&(s.raridadePoderV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.guardioesPremiadosV1!==undefined&&(!s.raridadePoderV1||!s.guardioesPremiadosV1||typeof s.guardioesPremiadosV1!=="object"||Array.isArray(s.guardioesPremiadosV1)||Object.entries(s.guardioesPremiadosV1).some(([k,v])=>!["subchefe","chefe"].includes(k)||v!==true))||s.defesaTipadaV1!==undefined&&(s.defesaTipadaV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.antecipacaoMobV1!==undefined&&s.antecipacaoMobV1!==true||s.qualidadeCampoV2!==undefined&&s.qualidadeCampoV2!==true||!Array.isArray(s.itens)||s.itens.filter(i=>i?.tipo==="equipamento").length>MAX_DROP_EQUIPAMENTO_WILDDRAW||!Array.isArray(s.jogadores)||s.jogadores.length>8||s.jogadores.some(j=>!j||j.classePerfilV1!==undefined&&(!s.classesHibridasV1||!classeHibridaValidaWilddraw(j.classePerfilV1))||j.equilibrioLivreV1!==undefined||j.especialRecargaV1!==undefined||j.especialPublicoV1!==undefined&&(!s.especialEquipamentoV1||!validarEspecialPublicoWilddraw(j.especialPublicoV1,s.passo))||j.evolucoesPoderV1!==undefined&&(!s.evolucaoPoderV1||!validarEvolucoesPoderWilddraw(j.evolucoesPoderV1,j.cartas))||j.fusoesV1!==undefined&&(!s.sinergiasPoderV1||!descobertasSinergiasValidasWilddraw(j.fusoesV1))||j.proximaFusaoV1!==undefined||j.filaGuardiaoV1!==undefined&&(!s.raridadePoderV1||!Number.isInteger(j.filaGuardiaoV1)||j.filaGuardiaoV1<1||j.filaGuardiaoV1>2)||j.armaV1!==undefined&&!armaFantasiaValida(j.armaV1)||!ataqueArmaValidoWilddraw(j.armaAtaqueV1)||!validarTrocaArmaWilddraw(j)||j.armaAtaqueV1!==undefined&&j.armaAtaqueV1.arma!==j.armaV1)||!Array.isArray(s.monstros)||s.monstros.some(m=>!m||m.memoriaElementoV1!==undefined||m.proximaReacaoV1!==undefined||!validarTaticaQuadroWilddraw(m.taticaV1)||!validarAtaqueInimigoWilddraw(m.ataqueV1))||!validarClimaQuadroWilddraw(s.climaV1)||!validarObjetosQuadroWilddraw(s.objetosBiomaV1)||!validarDestruicaoQuadroWilddraw(s.destruicaoV1)||!validarSegredoCapituloWilddraw(s.segredoCapituloV1)||!validarChaveSegredoWilddraw(s.segredoSemPontoV1)||!validarAcontecimentoWilddraw(s.acontecimentoV1)||!chaveAcontecimentoValidaWilddraw(s.acontecimentoSemPontoV1)||!validarPerigosQuadroWilddraw(s.perigosCapitulo)||!validarDefesaSentinelaQuadroWilddraw(s.defesaSentinela)||!validarRotaObjetivosQuadroWilddraw(s.rotaObjetivos)||!validarSegredoRotaQuadroWilddraw(s.segredoRota)||!s.ofertas||!Array.isArray(s.pulsosCompactos)||s.pulsosCompactos.length>315)return null;
  if(s.impactoFlechaV1!==undefined&&(s.impactoFlechaV1!==true||!s.combateV3||s.modo==="arena"||!!s.tituloEvento&&(!s.cercoInfinito||!["Cerco","Sentinela"].includes(s.tituloEvento)))||s.monstros.some(m=>m.impactoFlechaV1!==undefined&&(!s.impactoFlechaV1||!validarImpactoFlechaWilddraw(m.impactoFlechaV1,s.passo))))return null;
  if(s.objetivosBiomaV1!==undefined&&(s.objetivosBiomaV1!==true||!s.objetivosCapituloV1||!s.combateV3||s.modo!=="expedicao"||!!s.tituloEvento||!validarObjetivoBiomaWilddraw(s.objetivoCapitulo,s.bioma,s.andar))||s.objetivoCapitulo?.formatoBiomaV1!==undefined&&!s.objetivosBiomaV1||s.objetivosBiomaAposAvancoV1!==undefined&&(s.objetivosBiomaAposAvancoV1!==true||!s.objetivosCapituloV1||!s.combateV3||s.modo!=="expedicao"||!!s.tituloEvento||!!s.capituloReplay))return null;
  if(s.arcoNarrativoV1!==undefined&&(s.arcoNarrativoV1!==true||!s.combateV3||s.modo!=="expedicao"||!!s.tituloEvento||!!s.capituloReplay)||s.arcoNarrativoFixadoV1!==undefined&&(s.arcoNarrativoFixadoV1!==true||!s.arcoNarrativoV1)||s.consequenciaArcoV1!==undefined&&(!s.arcoNarrativoFixadoV1||!validarConsequenciaArcoWilddraw(s.consequenciaArcoV1,s.andar)))return null;
  if(s.ondasTaticasV1!==undefined&&(s.ondasTaticasV1!==true||!s.objetivosCapituloV1||!s.combateV3||s.modo!=="expedicao"||!!s.tituloEvento)||s.ondasTaticasAposAvancoV1!==undefined&&(s.ondasTaticasAposAvancoV1!==true||!s.objetivosCapituloV1||!s.combateV3||s.modo!=="expedicao"||!!s.tituloEvento||!!s.capituloReplay)||s.ultimaEmboscadaV1!==undefined&&(!s.ondasTaticasV1||!Number.isSafeInteger(s.ultimaEmboscadaV1)||s.ultimaEmboscadaV1<3||s.ultimaEmboscadaV1>(s.onda??1))||s.emboscadaV1!==undefined&&(!s.ondasTaticasV1||s.chefeInvocado||s.objetivoCapitulo?.tema!=="emboscada"||s.ultimaEmboscadaV1!==s.onda||!validarEmboscadaWilddraw(s.emboscadaV1,s.onda??1,s.tempoCapitulo??0)))return null;
  if(s.recompensaConclusaoV1!==undefined&&(s.recompensaConclusaoV1!==true||s.modo!=="expedicao"||!s.combateV3||s.capituloReplay||s.tituloEvento))return null;
  if(!validarBalanceamentoModoWilddraw(s.balanceamentoModoV1,s.andar,modoBalanceadoLimiar(s)))return null;
  if(!validarDificuldadeCapituloWilddraw(s.dificuldadeCapituloV1,s.sementeTerreno,s.andar)||s.dificuldadeCapituloV1!==undefined&&(!s.combateV3||s.modo!=="expedicao"||!!s.tituloEvento||!!s.dificuldadeCapituloV1.desafio&&!s.capituloReplay))return null;
  if(s.chefesFinaisV1!==undefined&&(s.chefesFinaisV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.monstros.some(m=>!validarEstadoChefeFinalWilddraw(m.chefeFinalV1,s.bioma)||m.chefeFinalV1!==undefined&&(!s.chefesFinaisV1||m.classe!=="chefe")||m.ataqueV1?.especialChefeV1!==undefined&&!m.chefeFinalV1))return null;
  if(s.subchefesV1!==undefined&&(s.subchefesV1!==true||s.modo!=="expedicao"||!s.combateV3||!!s.tituloEvento)||s.monstros.some(m=>m.cicloSubchefeV1!==undefined||m.ataqueV1?.especialSubchefeV1!==undefined&&(!s.subchefesV1||m.classe!=="subchefe")))return null;
  if(s.evolucaoPoderV1&&Object.entries(s.ofertas).some(([id,o])=>{const j=s.jogadores[Number(id)];return !j||String(j.id)!==id||!o||!validarOfertaEvolucaoWilddraw(j,o.cartas);}))return null;
  if(s.limiteAtivosV1&&(s.jogadores.some(j=>!Array.isArray(j.cartas)||familiasAtivasWilddraw(j.cartas).length>LIMITE_FAMILIAS_ATIVAS_WILDDRAW)||Object.entries(s.ofertas).some(([id,o])=>{const j=s.jogadores[Number(id)];return !j||String(j.id)!==id||!o||!Array.isArray(o.cartas)||o.cartas.some(c=>!permitePoderNoLimiteWilddraw(j.cartas,c));})))return null;
  const compactos=s.pulsosCompactos;
  if(compactos.some(a=>!Array.isArray(a)||(a.length!==7&&a.length!==8&&a.length!==9&&a.length!==10)||a.length===9&&(a[5]!==0||![1,2].includes(a[8]))||a.length===10&&(a[5]!==0||a[8]!==0||!armaDoCodigoWilddraw(a[9]))||!a.every((v,i)=>Number.isInteger(v)&&(i===7?v>=0&&v<2147483648:Math.abs(v)<10000))))return null;
  const pulsos=compactos.map((a,id)=>({
    id, x:a[0]/100,y:a[1]/100,vx:a[2]/100,vy:a[3]/100,r:a[4]/100,inimigo:a[5]===1,elementos:a[6]>=1&&a[6]<=4?[ELEMENTOS[a[6]-1]]:[],visual:a[5]===1?0:quadroVisualPulsoWilddraw(a[7]),projetilMob:a[5]===1?lerCodigoProjetilMobWilddraw(a[7]):undefined,...(a.length===9?{familiarPermanente:(a[8]===1?"familiar-raposa-musgo":"familiar-coruja-geada") as FamiliarIdWilddraw}:{}),...(a.length===10?{armaV1:armaDoCodigoWilddraw(a[9])}:{}),
    sx:0,sy:0,dono:-1,dano:0,t:0,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],
  }));
  if(s.recompensasCoopV1!==undefined&&(s.recompensasCoopV1!==true||!s.combateV3||!s.fluxoV2||s.capituloReplay||s.tituloEvento&&!s.cercoInfinito||s.modo==="arena"&&!s.arenaPveV1))return null;
  if(s.jogadores.some(j=>j.controleTemporarioV1!==undefined&&(j.controleTemporarioV1!==true||s.modo==="arena"||!s.combateV3||!s.fluxoV2||!!s.tituloEvento||s.jogadores.length<2)))return null;
  const jogadores=s.jogadores.map(j=>{
    if(!j.familiarPermanenteV1)return j;
    const visual=visualFamiliarPermanenteWilddraw(j.familiarPermanenteV1);
    return {...j,familiarPermanenteV1:visual?{...visual,forca:0,proximo:Number.MAX_SAFE_INTEGER}:undefined};
  });
  return {...s,jogadores,pulsos};
}
