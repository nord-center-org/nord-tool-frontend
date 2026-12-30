import { resolucaoDesempenhoWilddraw, type NivelDesempenhoWilddraw } from "./desempenhoWilddraw";
import { mapaDaPartidaWilddraw, TRANSFORMACAO_WILDDRAW } from "./mapaPartidaWilddraw";
import { fracaoTorreVisualWilddraw, elevacaoSentinelaWilddraw } from "./torreSentinelaWilddraw";
import { resumoFestivalWilddraw } from "./replayCompeticaoV23Wilddraw";
import { montarFestivalWilddraw, animarFestivalWilddraw } from "./cenarioFestivalWilddraw";
import { montarObjetosBiomaWilddraw, animarObjetosBiomaWilddraw } from "./cenaObjetosBiomaWilddraw";
import { montarPerigosBiomaWilddraw, animarPerigosBiomaWilddraw } from "./cenaPerigosBiomaWilddraw";
import { montarSegredoBiomaWilddraw, animarSegredoBiomaWilddraw } from "./cenaSegredoBiomaWilddraw";
import { montarAcontecimentoBiomaWilddraw, animarAcontecimentoBiomaWilddraw } from "./cenaAcontecimentoBiomaWilddraw";
import { animarCampoWilddraw } from "./cenaCampoWilddraw";
import { textoClimaWilddraw } from "@/react-app/utils/games/climaWilddraw";
import { sinaisCameraWilddraw, atualizarZoomCameraWilddraw, lerCameraWilddraw } from "./preferenciaCameraWilddraw";
import { visualPassivoWilddraw, PODER_TRINDADE, poseTrindade } from "./poderTrindadeWilddraw";
import { PODER_SILENCIO, alvoSilenciado, CORES_SILENCIO, poseSilencio } from "./poderSilencioWilddraw";
import { avisosAtaqueMobWilddraw, linhasAvisoAtaqueWilddraw } from "./visualAntecipacaoMobWilddraw";
import { sinaisTaticosWilddraw } from "./visualTaticaWilddraw";
import { poseInverno, CORES_INVERNO } from "./poderInvernoWilddraw";
import { poseFungo, CORES_FONGO } from "./poderFungoWilddraw";
import { poseSeloGelo, CORES_SELO_GELO } from "./poderSeloGeloWilddraw";
import { poseSeloNevoa } from "./poderSeloNevoaWilddraw";
import { poseSeloBrasa } from "./poderSeloBrasaWilddraw";
import { poseSolalto, CORES_SOLALTO } from "./poderSolaltoWilddraw";
import { type PecaEfeitoFamiliarPermanente } from "./efeitosFamiliaresPermanentesWilddraw";
import { criarQuedaAvatarWilddraw, direcaoQuedaLocalWilddraw } from "./quedaAvatarWilddraw";
import { biotipoDeAvatarWilddraw } from "./perfilAvatarWilddraw";
import { estilosAuraWilddraw, poseAuraWilddraw } from "./visuaisItensEAurasWilddraw";
import { amostrarTrocaArmaWilddraw } from "./trocaArmaWilddraw";
import { criarLocomocaoPartidaWilddraw } from "./locomocaoPartidaWilddraw";
import { criarReacaoAvatarWilddraw } from "./reacoesAvatarWilddraw";
import { PODER_EROSAO, poseErosao, CORES_EROSAO } from "./poderErosaoWilddraw";
import { PODER_RAIZ_ANCESTRAL, poseRaizAncestral } from "./poderRaizAncestralWilddraw";
import { posicaoFamiliarPermanenteWilddraw } from "./familiarPermanentePartidaWilddraw";
import { estilosFamiliaresWilddraw, poseFamiliarWilddraw } from "./familiaresVisuaisWilddraw";
import { indicesRegente, poseRegente, CORES_REGENTE } from "./poderRegenteWilddraw";
import { estilosMariposas, MARIPOSA_RUBRA, poseMariposaRubra, CORES_RUBRA } from "./poderMariposaRubraWilddraw";
import { MARIPOSA_DOURADA, poseMariposaDourada, CORES_DOURADA } from "./poderMariposaDouradaWilddraw";
import { MARIPOSA_VIOLETA, poseMariposaVioleta, CORES_VIOLETA } from "./poderMariposaVioletaWilddraw";
import { MARIPOSA_POLAR, poseMariposaPolar, CORES_POLAR } from "./poderMariposaPolarWilddraw";
import { indicesCoruja, poseCoruja, CORES_CORUJA } from "./poderCorujaWilddraw";
import { indicesFaroleiro, poseFaroleiro, CORES_FAROLEIRO } from "./poderFaroleiroWilddraw";
import { PODER_CORO, poseCoro, CORES_CORO } from "./poderCoroWilddraw";
import { PODER_ACORDO, poseAcordo, CORES_ACORDO } from "./poderAcordoWilddraw";
import { PODER_CACADA, poseCacada, CORES_CACADA } from "./poderCacadaWilddraw";
import { PODER_QUIETUDE, poseQuietude, CORES_QUIETUDE } from "./poderQuietudeWilddraw";
import { PODER_COLIBRI, ESCALA_COLIBRI, poseColibri, CORES_COLIBRI } from "./poderColibriWilddraw";
import { armaFantasiaValida, type ArmaFantasiaWilddraw } from "./catalogoArmasFantasiaWilddraw";
import { amostrarAtaqueArmaWilddraw } from "./ataqueArmaWilddraw";
import { poseArmaJogavelWilddraw } from "./armaJogavelWilddraw";
import { PODER_FOLEGO_PEDRA, poseFolegoPedra, CORES_PEDRA } from "./poderFolegoPedraWilddraw";
import { PODER_VINCULO, poseVinculo, CORES_VINCULO } from "./poderVinculoWilddraw";
import { PODER_JANELA, poseJanela, CORES_JANELA } from "./poderJanelaWilddraw";
import { PODER_MARE, poseMare, CORES_MARE } from "./poderMareWilddraw";
import { PODER_RETORNO, poseRetorno, CORES_RETORNO } from "./poderRetornoWilddraw";
import { PODER_AMBAR, poseAmbar, CORES_AMBAR } from "./poderAmbarWilddraw";
import { PODER_IMPETO, poseImpeto, CORES_IMPETO } from "./poderImpetoWilddraw";
import { poseNectarCacada, CORES_CACADA_NECTAR } from "./poderNectarCacadaWilddraw";
import { posePulmao, CORES_PULMAO } from "./poderPulmaoMusgoWilddraw";
import { poseHorizonte, CORES_HORIZONTE } from "./poderHorizonteWilddraw";
import { poseContraColosso, CORES_COLOSSO } from "./poderContraColossoWilddraw";
import { PODER_PULSO_DEFESA, posePulsoDefesa, CORES_DEFESA } from "./poderPulsoDefesaWilddraw";
import { PODER_CALCADO_MUSGO, poseCalcado } from "./poderCalcadoMusgoWilddraw";
import { PODER_RITMO_FOLHA, poseRitmoFolha, CORES_RITMO } from "./poderRitmoFolhaWilddraw";
import { PODER_FRAGMENTO_FORCA, poseFragmentoForca, CORES_FORCA } from "./poderFragmentoForcaWilddraw";
import { PODER_SUSPIRO, poseSuspiro, CORES_SUSPIRO } from "./poderSuspiroWilddraw";
import { poseGotaCura, CORES_GOTA_CURA } from "./poderGotaCuraWilddraw";
import { poseNectarVida, CORES_NECTAR_VIDA } from "./poderNectarVidaWilddraw";
import { poseEstase, CORES_ESTASE } from "./poderEstaseWilddraw";
import { poseSeda, CORES_SEDA } from "./poderSedaWilddraw";
import { poseVaso, CORES_VASO } from "./poderVasoWilddraw";
import { poseOrvalho, CORES_ORVALHO } from "./poderOrvalhoWilddraw";
import { poseNutre, CORES_NUTRE } from "./poderNutreWilddraw";
import { PODER_FORTUNA, poseFortuna, CORES_FORTUNA } from "./poderFortunaWilddraw";
import { PODER_BRISA, poseBrisa, CORES_BRISA } from "./poderBrisaWilddraw";
import { PODER_UMBRAL, poseUmbral, CORES_UMBRAL } from "./poderUmbralWilddraw";
import { layoutOrbitaDoJogadorWilddraw, posicaoOrbitaDoJogadorWilddraw, RAIO_ORBITA_WILDDRAW } from "./posicaoOrbitaWilddraw";
import { PODER_LUA_VERAO, poseLuaVerao, CORES_LUA_VERAO } from "./poderLuaVeraoWilddraw";
import { estilosOrbitasWilddraw, ESTILO_QUATRO_LUAS, ESTILO_ORBITA_PRISMA } from "./visuaisOrbitasWilddraw";
import { poseQuatroLuas, CORES_QUATRO_LUAS } from "./poderQuatroLuasWilddraw";
import { ESTILO_AMBAR, poseLuaAmbar } from "./poderLuasAmbarWilddraw";
import { centroLua, ESTILO_FERRUGEM, ferrugem } from "./poderLuasFerrugemWilddraw";
import { ESTILO_JACARANDA, poseLuaJacaranda } from "./poderLuasJacarandaWilddraw";
import { ESTILO_GEADA, poseLuaGeada } from "./poderLuasGeadaWilddraw";
import { ESTILO_SALVIA, poseLuaSalvia } from "./poderLuasSalviaWilddraw";
import { poseOrbPrisma, CORES_ORBPRISMA } from "./poderOrbPrismaWilddraw";
import { PODER_TRAMA, poseTrama, CORES_TRAMA } from "./poderTramaWilddraw";
import { COR_EL } from "@/react-app/utils/games/cartasLimiar";
import { type EstadoLimiar } from "@/react-app/utils/games/limiar";
import { type ImpactoFlechaWilddraw } from "../../../../utils/games/impactoFlechaWilddraw.ts";
import { type FamiliarIdWilddraw } from "./catalogoFamiliaresPermanentesWilddraw";
import { type RegistroDerrotasWilddraw } from "./derrotaVisualWilddraw.ts";
import { type DestaqueAtivoWilddraw } from "./destaquesVfxWilddraw";
import type { ContextoCenaLimiarWilddraw } from './recursosCenaLimiarWilddraw';
export function prepararQuadroCenaLimiarWilddraw(c:ContextoCenaLimiarWilddraw,e:EstadoLimiar, t:number, w:number, h:number, dpr:number, fx:readonly {impactoFlechaV1?:ImpactoFlechaWilddraw;golpeArma?:ArmaFantasiaWilddraw;danoContatoArma?:number;x:number;y:number;r:number;c:string;t:number;visual?:number;deX?:number;deY?:number;orbitaVisual?:number;laminaVisual?:number;laminaCores?:string[];criticoVisual?:boolean;impactoCritico?:number;efeitoVisual?:number;origemLamina?:{x:number;y:number};alvosLamina?:{x:number;y:number}[];familiar?:{tipo:number;origem:{x:number;y:number;z:number}};familiarPermanente?:FamiliarIdWilddraw}[], proprio=0, alfa=1, remota=false, derrotas?:RegistroDerrotasWilddraw, destaques:readonly DestaqueAtivoWilddraw[]=[], nivelMinimoFeedback=0, nivelDesempenho?:NivelDesempenhoWilddraw){
if(c.perdido||c.morto||c.gl.getContext().isContextLost()||w<1||h<1){c.esconder();return false;}
const q=nivelDesempenho===undefined?Math.min(1.45,dpr,Math.sqrt(1_130_000/(w*h))):resolucaoDesempenhoWilddraw(nivelDesempenho,w,h,dpr);
if(c.tela.dataset.resolucaoDpr!==q.toFixed(3))c.tela.dataset.resolucaoDpr=q.toFixed(3);
const mapa=mapaDaPartidaWilddraw(e),mudou=c.terrenoAtivo!==mapa;
c.terrenoAtivo=mapa; c.torreAtiva=Boolean(mapa&&e.sentinela&&(!e.defesaSentinela||e.defesaSentinela.integridade>0));
c.fracaoTorre=mapa&&e.sentinela?fracaoTorreVisualWilddraw(e.defesaSentinela,e.passo+Math.max(0,Math.min(1,alfa))):0;
c.elevarEfeito=()=>0; c.trocarTerreno(Boolean(e.sentinela),e.jogadores.length,nivelDesempenho??1);
const festival=resumoFestivalWilddraw(e);
const chaveF=festival&&mapa?festival.id+":"+mapa.semente:"";
if(c.chaveFestival!==chaveF){if(c.festivalMontado){c.terrenoMontado?.remove(c.festivalMontado);c.liberar(c.festivalMontado);c.festivalMontado=undefined;}c.chaveFestival=chaveF;
        if(festival&&mapa&&c.terrenoMontado){c.festivalMontado=montarFestivalWilddraw(mapa,festival.id);c.terrenoMontado.add(c.festivalMontado);}}
if(c.festivalMontado&&festival)animarFestivalWilddraw(c.festivalMontado,t,festival.progresso.includes("apagada"));
c.tela.dataset.festival=festival?.id??""; c.tela.dataset.marcosFestival=String(c.festivalMontado?.children.length??0);
if(c.torreMontada){c.torreMontada.visible=c.fracaoTorre>.01;c.torreMontada.scale.y=Math.max(.001,c.fracaoTorre);}
if(c.ruinaMontada)c.ruinaMontada.visible=!!e.sentinela&&!c.torreAtiva;
c.tela.dataset.torreSentinela=String(c.torreAtiva); c.tela.dataset.torreColapsada=String(!!e.sentinela&&!c.torreAtiva); c.tela.dataset.alturaTorre=String(c.fracaoTorre*elevacaoSentinelaWilddraw()); c.tela.dataset.orbitasTorre=String(c.torreAtiva?e.jogadores.filter(j=>j.hp>0).reduce((n,j)=>n+(j.órbitas?.length??0),0):0);
if(mudou||c.tempoMovimento!==undefined&&t<c.tempoMovimento){c.filaVfxFlecha.limpar();c.filaVfxMeteoro.limpar();c.vfxFlecha.limpar();c.trajetosSentinela.limpar();c.movimentos.clear();c.reacoes.clear();c.quedas.clear();c.tempoMovimento=undefined;}
const dtMovimento=c.tempoMovimento===undefined?1/60:Math.max(0,Math.min(.1,t-c.tempoMovimento)); c.tempoMovimento=t;
const nivelVfx=c.zoomPrevia>1?0:nivelDesempenho??1; c.vfxFlecha.preparar(nivelVfx); c.vfxFlecha.atualizar(nivelVfx,dtMovimento);
if(mapa?.campo&&c.terrenoMontado&&e.objetosBiomaV1){if(!c.objetosMontados||c.chaveObjetos!==e.objetosBiomaV1.chave+"|"+(e.destruicaoV1?.estrutura?e.destruicaoV1.chave:"")){if(c.objetosMontados){c.terrenoMontado.remove(c.objetosMontados);c.liberar(c.objetosMontados);}c.objetosMontados=montarObjetosBiomaWilddraw(e,mapa);c.chaveObjetos=e.objetosBiomaV1.chave+"|"+(e.destruicaoV1?.estrutura?e.destruicaoV1.chave:"");c.terrenoMontado.add(c.objetosMontados);}animarObjetosBiomaWilddraw(c.objetosMontados,e,t,c.cam);}
if(mapa?.campo&&c.terrenoMontado&&e.perigosCapitulo?.length){const chave=mapa.bioma+":"+mapa.semente+":"+e.perigosCapitulo.map(p=>[p.x,p.y,p.controle.x,p.controle.y].join(",")).join(";");if(!c.perigosMontados||c.chavePerigos!==chave){if(c.perigosMontados){c.terrenoMontado.remove(c.perigosMontados);c.liberar(c.perigosMontados);}c.perigosMontados=montarPerigosBiomaWilddraw(e,mapa);c.chavePerigos=chave;c.terrenoMontado.add(c.perigosMontados);}animarPerigosBiomaWilddraw(c.perigosMontados,e,t);}
if(mapa?.campo&&c.terrenoMontado&&e.segredoCapituloV1){const s=e.segredoCapituloV1;if(!c.segredoMontado||c.chaveSegredo!==s.chave){if(c.segredoMontado){c.terrenoMontado.remove(c.segredoMontado);c.liberar(c.segredoMontado);}c.segredoMontado=montarSegredoBiomaWilddraw(e,mapa);c.chaveSegredo=s.chave;c.terrenoMontado.add(c.segredoMontado);}animarSegredoBiomaWilddraw(c.segredoMontado,s,t,c.cam);}
if(mapa?.campo&&c.terrenoMontado&&e.acontecimentoV1){const a=e.acontecimentoV1,chaveEvento=`${a.chave}:${a.onda??0}`;if(!c.acontecimentoMontado||c.chaveAcontecimento!==chaveEvento){if(c.acontecimentoMontado){c.terrenoMontado.remove(c.acontecimentoMontado);c.liberar(c.acontecimentoMontado);}c.acontecimentoMontado=montarAcontecimentoBiomaWilddraw(e,mapa);c.chaveAcontecimento=chaveEvento;c.terrenoMontado.add(c.acontecimentoMontado);}animarAcontecimentoBiomaWilddraw(c.acontecimentoMontado,a,t);}
if(mapa?.campo)animarCampoWilddraw(c.terrenoMontado,t,textoClimaWilddraw(e)?.intensidade??1);
if(mudou)c.prepararVista();
if(mudou||c.w0!==w||c.h0!==h||c.q0!==q){c.w0=w;c.h0=h;c.q0=q;c.gl.setPixelRatio(q);c.gl.setSize(w,h,false);}
if(!c.fitMapa&&c.zoomPrevia<=1){const {boss,especial}=sinaisCameraWilddraw(e.jogadores[proprio],e.monstros,fx,destaques);c.zoomCamera=atualizarZoomCameraWilddraw(c.zoomCamera,lerCameraWilddraw(),boss,especial,dtMovimento);c.tela.dataset.zoomCamera=c.zoomCamera.toFixed(3);}
c.enquadrar(w,h,e.jogadores[proprio]);
const {passoVisual}=c.animacaoCombate.atualizar(e,t,alfa,remota);
if(c.passoAnterior>e.passo||c.andarAnterior!==e.andar){c.presentes.clear();c.eliminados.clear();}
if(c.passoAnterior!==e.passo){
        const novos=new Map(e.monstros.map(m=>[m.id,{x:m.x,y:m.y,cor:c.corMonstro(m.tipo)}]));
        for(const [id,m] of c.presentes)if(!novos.has(id)&&c.eliminados.size<28)c.eliminados.set(id,{...m,t});
        c.presentes=novos;c.passoAnterior=e.passo;c.andarAnterior=e.andar;
      }
c.dinâmicos.forEach(o=>o.count=0);
for(const b of e.barreiras){
        if(b.tipo==="lago"){
          c.inst(c.lagos,b.x,b.y,-.23,b.r,b.r,1);
          c.inst(c.lagoBorda,b.x,b.y,-.16,b.r,b.r,.14);
          for(let i=0;i<3;i++)c.inst(c.ameacas,b.x,b.y,-.10,b.r*(.25+(t*.21+i/3)%1*.62),b.r*(.25+(t*.21+i/3)%1*.62),.3,c.p.luz);
        }else{
          c.inst(c.sombra,b.x,b.y+.14,-.16,b.r,b.r*.83,1);
          for(let i=0;i<4;i++){
            const a=i*Math.PI/2+.61;
            c.inst(c.pedrasParede,b.x+Math.cos(a)*b.r*.39,b.y+Math.sin(a)*b.r*.39,-.025,b.r*.59,b.r*.53,.47,c.p.escuro,a*.61);
          }
          c.inst(c.brasões,b.x+.04,b.y-.11,.43,b.r*.30,b.r*.29,.31,c.p.luz,t*.31);
        }
      }
const modelos=c.mobCamada.atualizar(e,t,(x,y)=>TRANSFORMACAO_WILDDRAW.piso+c.elevar(x,y),derrotas?.mobs);
c.tela.dataset.mobsPlaceholder="0"; c.tela.dataset.mobsPendentes=String(modelos.pendentes); c.tela.dataset.mobsFalhas=String(modelos.falhas);
if(modelos.falhas>0){c.esconder();return false;}
c.tela.dataset.reacoesMobs=String(modelos.reagindo); c.tela.dataset.mobs3d=String(modelos.vivos.size); c.tela.dataset.mobsMortos=String(modelos.mortos.size); c.tela.dataset.mobsChamadas=String(c.mobCamada.chamadas);
const temSilencio=e.jogadores.some(j=>((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SILENCIO)!==0);
const avisosMob=avisosAtaqueMobWilddraw(e,passoVisual); c.tela.dataset.avisosMob=String(avisosMob.length); for(const v of avisosMob)for(const l of linhasAvisoAtaqueWilddraw(v))c.segmentoLote(c.avisoMobLinhas,l.x,l.y,.055,l.tx,l.ty,.055,(v.linhas?.length ? .046 : .024)*v.op,v.cor,!!v.linhas);
const sinaisTaticos=sinaisTaticosWilddraw(e,passoVisual); c.tela.dataset.esquadrao=String(sinaisTaticos.length);
for(const v of sinaisTaticos){if(v.op<.06)continue;c.inst(c.taticasAros,v.x,v.y,.045,v.r,v.r*.86,.035*v.op,v.cor);
        if(v.destino)c.segmentoLote(c.taticasFios,v.x,v.y,.07,v.destino.x,v.destino.y,.07,.021*v.op,v.cor);
        if(v.reforco)for(let i=0;i<3;i++){const a=i*Math.PI*2/3+t*.65,r=v.r*.8;c.inst(c.taticasMarcas,v.x+Math.cos(a)*r,v.y+Math.sin(a)*r,.10,.035*(v.reforco==="velocidade"?1.3:1),.04,.055*(v.reforco==="forca"?1.4:1),v.cor,a);}
      }
for(const m of e.monstros){
        if((m.invernoAte??0)>e.passo&&m.frio>e.passo){const q=poseInverno(t,m.id,m.invernoAte!-e.passo,m.tipo==="colosso"?.78:.34);c.inst(c.invernoAros,m.x,m.y,.035,q.r,q.r,.49,CORES_INVERNO.base,t);for(const k of q.cristais)c.inst(c.invernoCristais,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.h,k.cor,k.a);}
        if((m.esporosAte??0)>e.passo){const q=poseFungo(t,m.id,m.esporosAte!-e.passo);for(const k of q.esporos)c.inst(c.fungoEsporos,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.tam*1.3,CORES_FONGO.esporo,k.a);}
        if((m.seloGeloAte??0)>e.passo){const v=poseSeloGelo(t,m.id,m.seloGeloAte!-e.passo);c.inst(c.seloGeloAros,m.x,m.y,.06,v.raio,v.raio,.035,CORES_SELO_GELO.base);for(const k of v.cristais)c.inst(c.seloGeloCristais,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.altura,CORES_SELO_GELO.gelo,k.a);}
        if((m.seloNevoaAte??0)>e.passo)for(const k of poseSeloNevoa(t,m.id,m.seloNevoaAte!-e.passo))c.inst(c.seloNevoaNuvens,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam*1.6,k.tam,k.tam*.72,k.cor,k.a);
        if((m.seloBrasaAte??0)>e.passo)for(const k of poseSeloBrasa(t,m.id,m.seloBrasaAte!-e.passo))c.inst(c.seloBrasas,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam*.7,k.tam*.7,k.tam*2,k.cor,k.a);
        if((m.brasaSolarAte??0)>e.passo){const q=poseSolalto(t,m.id,m.brasaSolarAte!-e.passo);for(const k of q.chamas)c.inst(c.solarChamas,m.x+Math.cos(k.a)*k.r,m.y+Math.sin(k.a)*k.r,k.z,k.tam*.9,k.tam*.9,k.tam*2.4,CORES_SOLALTO.vidro,k.a);}
        if(temSilencio&&alvoSilenciado(m,e.jogadores,e.passo))c.inst(c.silencioMobs,m.x,m.y,.07,.31,.31,.55,CORES_SILENCIO.marca,t*.25);
        const col=m.tipo==="colosso"?1.84:m.tipo==="vigia"?1.25:m.tipo==="vesper"?.83:1;
        c.inst(c.sombra,m.x,m.y+.17,-.07,.43*col,.30*col,.8);
        // Um marcador discreto identifica a ameaça durante carregamento, nunca o mob geométrico antigo.
        if(!modelos.vivos.has(m.id)){c.inst(c.ameacas,m.x,m.y,.055,.40*col,.40*col,.38,"#d9b78b");continue;}
        const geloVisivel=m.frio>e.passo&&(c.zoomPrevia<=1||m.frio<90000);
        if(m.tipo==="colosso"||geloVisivel)c.inst(c.ameacas,m.x,m.y,.07,.79*col,.73*col,.65,geloVisivel?"#afe6ff":"#ff7d9d");

      }
for(const [id,m] of c.eliminados){
        if(modelos.mortos.has(id)){c.eliminados.delete(id);continue;}
        const f=(t-m.t)/.43;
        if(f>=1){c.eliminados.delete(id);continue;}
        c.inst(c.efeitos,m.x,m.y,-.20,.31+f*.46,.30+f*.33,.45,c.p.ouro);
      }
const contaFam=new Array<number>(8).fill(0),contaFamAtaque=new Array<number>(8).fill(0);
for(const a of c.arqueiros.values())a.grupo.visible=false;
for(const {arco} of c.arcosPorJogador.values())arco.grupo.visible=false; for(const {modelo} of c.armasPorJogador.values())modelo.grupo.visible=false;
for(const {modelo} of c.permanentes.values())modelo.grupo.visible=false;
const pintarPermanente=(v:PecaEfeitoFamiliarPermanente)=>{if(v.op>.05)c.inst(c.permanenteLotes[v.forma],v.x,v.y,v.z,v.sx*v.op,v.sy*v.op,v.sz*v.op,v.cor,-v.giro);};
for(const j of e.jogadores){
        const x=j.x,y=j.y;c.elevarEfeito=c.elevarTorre;
        c.inst(c.sombra,x,y,-.29,.41,.33,1);c.elevarEfeito=()=>0;
        if(j.hp<=0){c.movimentos.delete(j.id);c.reacoes.delete(j.id);
          const a=c.arqueiro(j.id);a.grupo.visible=true;a.grupo.position.set(x,-y,c.elevar(x,y)+c.elevarTorre(x,y));let controleQueda=c.quedas.get(j.id);if(!controleQueda){controleQueda=criarQuedaAvatarWilddraw(biotipoDeAvatarWilddraw(c.avatares?.[j.id]));c.quedas.set(j.id,controleQueda);}const causa=derrotas?.jogadores.get(j.id),direcao=causa?direcaoQuedaLocalWilddraw(causa.dx,causa.dy,a.grupo.rotation.z):undefined,queda=controleQueda.atualizar({dt:dtMovimento,hp:j.hp,dirX:direcao?.x,dirY:direcao?.y,motivo:causa?.motivo});a.posar({f:0,z:0,andando:false,caido:true,semArco:true,queda,arco:{recuo:0,mao:-.16,nock:1,tensao:0,torso:0}});
          if(j.resgate>0){
            const k=Math.min(1,j.resgate/110),r=.38+Math.sin(t*6)*.06;
            c.inst(c.efeitos,x,y,-.03,r,r,.55,"#9af0bf");
            for(let n=0;n<8;n++){
              if(n/8>k)break;
              const a=n*Math.PI/4+t*2;
              c.inst(c.brasões,x+Math.cos(a)*r,y+Math.sin(a)*r,.2+k*.5,.055,.055,.12,"#ceffcd");
            }
          }
          continue;
        }
        c.quedas.delete(j.id);
        const auraCentro=c.torreAtiva&&e.defesaSentinela?e.defesaSentinela:j;const ax=auraCentro.x,ay=auraCentro.y;
        for(const [i,tipo] of estilosAuraWilddraw(j,passoVisual,e.modificadorOnda).entries()){
          const v=poseAuraWilddraw(tipo,t,j.id,.70+i*.22);
          if(i===0)c.inst(c.auraHalo,ax,ay,.035,v.raio*.84,v.raio*.84,1,v.cor);
          for(const k of v.aneis)c.inst(c.auraAros,ax,ay,k.z,k.raio,k.raio,.5*k.op,k.cor,v.giro);
          for(const k of v.marcas)c.inst(c.auraRunas,ax+k.x,ay+k.y,k.z,k.tam*.62,k.tam*.38,k.tam*1.45,k.cor,k.giro);
        }
        const caindo=(j.dashAte??0)>passoVisual;
        const mira=c.animacaoCombate.mira(j,t,passoVisual),mx=mira.x,my=mira.y,nx=-my,ny=mx,troca=amostrarTrocaArmaWilddraw(j,passoVisual),poseArco=troca.ativa?{...mira.arco,recuo:mira.arco.recuo-.13*troca.abaixar,torso:mira.arco.torso-.48*troca.abaixar,tensao:0,corda:0,nock:0,flash:0}:mira.arco;
        let controleMovimento=c.movimentos.get(j.id);if(!controleMovimento){controleMovimento=criarLocomocaoPartidaWilddraw();c.movimentos.set(j.id,controleMovimento);}
        const amostraMovimento=controleMovimento.atualizar({dt:dtMovimento,passo:e.passo,ator:j,correndo:caindo,fixo:!!e.sentinela,miraX:mx,miraY:my});
        let controleReacao=c.reacoes.get(j.id);if(!controleReacao){controleReacao=criarReacaoAvatarWilddraw();c.reacoes.set(j.id,controleReacao);}const reacao=controleReacao.atualizar({dt:dtMovimento,hp:j.hp,maxHp:j.teto});
        if(j.id===proprio){c.tela.dataset.locomocao=amostraMovimento.intensidade.toFixed(3);c.tela.dataset.passoAvatar=amostraMovimento.fase.toFixed(3);c.tela.dataset.passadaAvatar=amostraMovimento.pes.map(p=>p.elevacao.toFixed(3)).join(",");}
        const f=amostraMovimento.f,z=amostraMovimento.altura+(1-amostraMovimento.intensidade)*.006*Math.sin(t*2.5+j.id);
        const tiro=passoVisual-(j.sinal??0);
        const estalo=j.sinal&&tiro>=0&&tiro<12?Math.max(0,1-tiro/12)**1.6:0;
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_TRINDADE)!==0){
          for(const k of poseTrindade(t+j.id*.2,estalo,j.hp,j.teto)){const x0=x+Math.cos(k.a)*.66,y0=y+Math.sin(k.a)*.66;if(k.forma==="halo")c.inst(c.talismasAro,x0,y0,k.altura,k.size*1.5,k.size*1.5,.75,k.cor,t);else c.inst(c.talismas,x0,y0,k.altura,k.size*.74,k.size*.74,k.size*(k.forma==="lança"?2.3:1.5),k.cor,k.a);}
        }
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_EROSAO)!==0){const p=poseErosao(t+j.id*.2,passoVisual);c.inst(c.erosaoAro,x,y,.045,p.raio,p.raio,.65,CORES_EROSAO.contorno,t*.16);c.inst(c.erosaoAro,x,y,.05,p.pulso,p.pulso,.7,CORES_EROSAO.corrosao,-t*.35);for(const k of p.fragmentos)c.inst(c.erosaoPoeira,x+Math.cos(k.a)*k.raio,y+Math.sin(k.a)*k.raio,k.altura,k.tam,k.tam,k.tam*.7,CORES_EROSAO.centro,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RAIZ_ANCESTRAL)!==0){for(const k of poseRaizAncestral(t+j.id*.2,j.hp,j.teto)){for(const g of k.raizes)c.inst(c.raizesVida,x+Math.cos(g.ang)*g.r,y+Math.sin(g.ang)*g.r,.045,g.espessura*2.2,g.espessura,.055,"#8e6542",-g.ang);c.inst(c.raizesVida,x+Math.cos(k.a)*k.alcance*.75,y+Math.sin(k.a)*k.alcance*.75,k.altura,k.folha*.63,k.folha*.44,k.folha*1.4,k.cor,-k.a);}}
        const familiarPerm=c.familiarPermanente(j),vf=j.familiarPermanenteV1;
        if(familiarPerm&&vf){
          const q=posicaoFamiliarPermanenteWilddraw(j,passoVisual),idade=vf.sinal===undefined?Infinity:Math.max(0,(passoVisual-vf.sinal)/60),at=Math.max(0,1-idade/.58);
          const voa=vf.id==="familiar-coruja-geada"||vf.id==="familiar-raia-mare",dx=at>.01&&vf.alvoX!==undefined?vf.alvoX-q.x:j.movX??mx,dy=at>.01&&vf.alvoY!==undefined?vf.alvoY-q.y:j.movY??my;
          familiarPerm.grupo.visible=true;familiarPerm.grupo.position.set(q.x,-q.y,c.elevar(q.x,q.y)+c.elevarTorre(q.x,q.y)-.32+q.z-.10);
          familiarPerm.grupo.rotation.z=Math.atan2(-dy,dx);familiarPerm.animar({tempo:t+j.id*.17,andar:amostraMovimento.intensidade,ataque:at});
          if(!voa){c.elevarEfeito=c.elevarTorre;c.inst(c.sombra,q.x,q.y,-.29,.25,.19,.8);c.elevarEfeito=()=>0;}
        }
        c.elevarEfeito=c.elevarTorre;const estilosFam=j.visualFamiliares??(j.familiares?.length?estilosFamiliaresWilddraw(j.cartas,j.familiares.length):undefined);
        if(estilosFam)estilosFam.slice(0,7).forEach((tipo,i)=>{
          const v=poseFamiliarWilddraw(tipo,t,passoVisual,j.sinaisFamiliares?.[i],i,j.id);
          contaFam[v.tipo]+=v.partes.length;
          for(const k of v.partes)c.inst(c.familiarLotes[k.forma],x+v.x+k.x,y+v.y+k.y,v.z+k.z,k.sx,k.sy,k.sz,k.cor,-k.giro);
        });
        if(!estilosFam)for(let i=0,n=j.visualRegentes??indicesRegente(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseRegente(t,passoVisual,j.sinalRegente,i),x0=x+Math.cos(k.a)*k.r,y0=y+Math.sin(k.a)*k.r;c.inst(c.regentes3d,x0,y0,k.z,.22,.20,.33,CORES_REGENTE.prisma,t*.8);for(let b=0;b<3;b++){const q=t*.8+b*Math.PI*2/3;c.inst(c.regentes3d,x0+Math.cos(q)*.12,y0+Math.sin(q)*.12,k.z+.28,.055,.055,.14,CORES_REGENTE.coroa,q);}for(const a of k.asas)c.inst(c.regentes3d,x0+Math.cos(k.a+Math.PI/2)*a.lado*a.abertura,y0+Math.sin(k.a+Math.PI/2)*a.lado*a.abertura,k.z,.09,.18,.22,CORES_REGENTE.pulso,k.a);}
        c.elevarEfeito=()=>0;if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SILENCIO)!==0){const v=poseSilencio(t);c.inst(c.silencioAro,x,y,.045,v.raio,v.raio,.65,CORES_SILENCIO.aro,t*.08);for(const k of v.marcas)c.inst(c.silencioMarcas,x+Math.cos(k.a)*v.raio,y+Math.sin(k.a)*v.raio,k.z,k.tam*1.8,k.tam*.6,.045,CORES_SILENCIO.marca,-k.a);for(const k of v.bruma)c.inst(c.silencioMarcas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,.07,k.tam,k.tam,k.tam*.4,CORES_SILENCIO.bruma,t);}
        c.elevarEfeito=c.elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_RUBRA)return;const k=poseMariposaRubra(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;c.inst(c.rubraCorpo,cx,cy,k.z,.06,.12,.08,CORES_RUBRA.corpo,k.a);c.inst(c.rubraCorpo,cx,cy-.10,k.z+.025,.049,.049,.049,CORES_RUBRA.olho,k.a);for(const w of k.asas){c.inst(c.rubraAsas,cx+w.l*.13,cy-.03,k.z+w.z,w.abertura,.14,.035,CORES_RUBRA.asa,w.giro);c.inst(c.rubraAsas,cx+w.l*.11,cy+.09,k.z+w.z*.7,w.abertura*.72,.095,.032,CORES_RUBRA.borda,w.giro);c.inst(c.rubraAsas,cx+w.l*.21,cy+.04,k.z+w.z,.04,.10,.022,CORES_RUBRA.borda,w.giro);}});
        c.elevarEfeito=c.elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_DOURADA)return;const k=poseMariposaDourada(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;c.inst(c.douradaCorpo,cx,cy,k.z,.052,.145,.07,CORES_DOURADA.corpo,k.a);c.inst(c.douradaCorpo,cx,cy-.12,k.z+.04,.046,.046,.046,CORES_DOURADA.luz,k.a);for(const w of k.asas){c.inst(c.douradaAsas,cx+w.l*.16,cy-.06,k.z+w.z,w.abertura,.18,.032,CORES_DOURADA.asa,w.giro);c.inst(c.douradaAsas,cx+w.l*.12,cy+.10,k.z+w.z*.7,w.abertura*.55,.12,.031,CORES_DOURADA.asa,w.giro);c.inst(c.douradaAsas,cx+w.l*.16,cy-.06,k.z+w.z+.025,w.abertura*.82,.018,.012,CORES_DOURADA.nervo,w.giro);}});
        c.elevarEfeito=c.elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_VIOLETA)return;const k=poseMariposaVioleta(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;c.inst(c.violetaCorpo,cx,cy,k.z,.07,.115,.08,CORES_VIOLETA.corpo,k.a);c.inst(c.violetaCorpo,cx,cy-.10,k.z+.025,.05,.05,.05,CORES_VIOLETA.luz,k.a);for(const w of k.asas){c.inst(c.violetaAsas,cx+w.l*.14,cy-.05,k.z+w.z,w.abertura,.135,.038,CORES_VIOLETA.asa,w.giro);c.inst(c.violetaAsas,cx+w.l*.12,cy+.10,k.z+w.z*.6,w.abertura*.72,.11,.04,CORES_VIOLETA.asa,w.giro);c.inst(c.violetaAsas,cx+w.l*.19,cy-.05,k.z+w.z+.03,.05,.063,.02,CORES_VIOLETA.mancha,w.giro);}});
        c.elevarEfeito=c.elevarTorre;if(!estilosFam)(j.visualMariposas??estilosMariposas(j.cartas,j.familiares?.length??0)??[]).forEach((est,i)=>{if(est!==MARIPOSA_POLAR)return;const k=poseMariposaPolar(t,passoVisual,j.sinaisMariposas?.[i],i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;c.inst(c.polarCorpo,cx,cy,k.z,.05,.137,.068,CORES_POLAR.corpo,k.a);c.inst(c.polarCorpo,cx,cy-.11,k.z+.03,.043,.043,.043,CORES_POLAR.luz,k.a);for(const w of k.asas){c.inst(c.polarAsas,cx+w.l*.14,cy-.035,k.z+w.z,w.abertura,.11,.035,CORES_POLAR.asa,w.giro);c.inst(c.polarAsas,cx+w.l*.18,cy+.075,k.z+w.z*.7,w.abertura*.70,.07,.03,CORES_POLAR.nervo,w.giro);c.inst(c.polarAsas,cx+w.l*.22,cy+.015,k.z+w.z+.018,w.abertura*.48,.032,.024,CORES_POLAR.luz,w.giro);}});
        if(!estilosFam)for(let i=0,n=j.visualCorujas??indicesCoruja(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseCoruja(t,passoVisual,j.sinalCoruja,i),cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;c.inst(c.corujasCorpo,cx,cy,k.z,.135,.13,.19,CORES_CORUJA.pena,k.a);c.inst(c.corujasCorpo,cx,cy-.06,k.z+.16,.14,.12,.14,CORES_CORUJA.peito);c.inst(c.corujasCorpo,cx,cy-.105,k.z-.025,.095,.07,.14,CORES_CORUJA.peito);for(const w of k.asas){c.inst(c.corujasPenas,cx+w.l*.14,cy,k.z+w.z,w.larg,.09,.042,CORES_CORUJA.asa,w.giro);c.inst(c.corujasPenas,cx+w.l*.075,cy-.06,k.z+.28,.051,.045,.084,CORES_CORUJA.pena,w.giro);c.inst(c.corujasOlhos,cx+w.l*.064,cy-.14,k.z+.18,.044,.025,.045,CORES_CORUJA.olho);}c.inst(c.corujasPenas,cx,cy-.18,k.z+.115,.034,.059,.06,CORES_CORUJA.bico);}
        if(!estilosFam)for(let i=0,n=j.visualFaroleiros??indicesFaroleiro(j.cartas,j.familiares?.length??0).length;i<n;i++){const k=poseFaroleiro(t,passoVisual,j.sinalFaroleiro,i),x0=x+Math.cos(k.a)*k.r,y0=y+Math.sin(k.a)*k.r;c.inst(c.faroleiroLuz,x0,y0,k.z,k.brilho,k.brilho,.22,CORES_FAROLEIRO.vidro,t);c.inst(c.faroleiroMetal,x0,y0,k.z+.21,.16,.16,.067,CORES_FAROLEIRO.metal,t);c.inst(c.faroleiroMetal,x0,y0,k.z-.2,.15,.15,.064,CORES_FAROLEIRO.metal,t);for(let b=0;b<4;b++){const a=t*.6+b*Math.PI/2;c.inst(c.faroleiroMetal,x0+Math.cos(a)*.12,y0+Math.sin(a)*.12,k.z,.03,.03,.19,CORES_FAROLEIRO.metal,a);}}
        c.elevarEfeito=()=>0;if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CORO)!==0){const v=poseCoro(t,passoVisual,j.sinalCoro);for(const k of v.marcas)c.inst(c.coroRunas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam*.55,k.tam*1.7,CORES_CORO.runa,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_ACORDO)!==0){const guia=e.ofertas[j.id]?.fonte==="ônus",v=poseAcordo(t,guia,estalo);c.inst(c.acordoAro,x,y,.04,v.raio,v.raio,.6*v.op,guia?CORES_ACORDO.guia:CORES_ACORDO.lacre,t);for(const k of v.marcas)c.inst(c.acordoSelos,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.altura,k.tam,k.tam*.75,k.tam*1.3,guia?CORES_ACORDO.guia:CORES_ACORDO.lacre,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CACADA)!==0){for(const g of poseCacada(t,passoVisual,j.bônusAbate??0,j.bônusAté??0)){const x0=x+Math.cos(g.a)*g.r,y0=y+Math.sin(g.a)*g.r;c.inst(c.cacadaTrofeus,x0,y0,g.z,g.tam*.7,g.tam*.75,g.tam*1.6,CORES_CACADA.trofeu,-g.a);c.inst(c.cacadaTrofeus,x0,y0,g.z+.07,g.tam*.45,g.tam*.42,g.tam,CORES_CACADA.aresta,-g.a);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_QUIETUDE)!==0&&!j.estáAndando){const q=poseQuietude(t,j.passoParado??0);c.inst(c.quietudeAro,x,y,.045,q.raio,q.raio,.6,CORES_QUIETUDE.fundo,t*.2);for(const g of q.marcas)c.inst(c.quietudeMarcas,x+Math.cos(g.a)*q.raio,y+Math.sin(g.a)*q.raio,g.z,g.tam*1.65,g.tam*.55,.045,CORES_QUIETUDE.luz,-g.a);}

        const frente=(d:number,l:number)=>({x:x+mx*d+nx*l,y:y+my*d+ny*l});
        const colibri=((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_COLIBRI)!==0,escalaCorpo=colibri?ESCALA_COLIBRI:1;const instCorpo=(...a:Parameters<typeof c.inst>)=>{a[1]=x+(a[1]-x)*escalaCorpo;a[2]=y+(a[2]-y)*escalaCorpo;a[3]=-.23+(a[3]+.23)*escalaCorpo;for(const i of [4,5,6] as const)a[i]*=escalaCorpo;const ant=c.elevarEfeito;c.elevarEfeito=c.elevarTorre;c.inst(...a);c.elevarEfeito=ant;};
        const dxMov=j.movX??mx,dyMov=j.movY??my;const trilha=(d:number,l:number)=>({x:x+dxMov*d-dyMov*l,y:y+dyMov*d+dxMov*l});
        const a=c.arqueiro(j.id);a.grupo.visible=true;a.grupo.position.set(x,-y,c.elevar(x,y)+c.elevarTorre(x,y)+.23*(escalaCorpo-1));a.grupo.rotation.z=Math.atan2(-my,mx);const tipoArma=armaFantasiaValida(troca.arma)&&troca.arma!=="arco"&&!e.tituloEvento?troca.arma:undefined,poseBase={f,z,andando:amostraMovimento.intensidade>.002,arco:poseArco,escala:escalaCorpo,movimento:amostraMovimento,reacao};const faseArma=tipoArma?amostrarAtaqueArmaWilddraw(tipoArma,j.armaAtaqueV1,passoVisual):undefined,armaPose=tipoArma&&faseArma?poseArmaJogavelWilddraw(tipoArma,poseBase,faseArma.fase,faseArma.impacto,troca.abaixar):undefined;a.posar(armaPose?{...poseBase,semArco:true,armaMaos:armaPose.maos}:poseBase);if(tipoArma&&armaPose){const modelo=c.armaDoJogador(j.id,tipoArma,a);modelo.grupo.visible=true;modelo.posar(armaPose);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FOLEGO_PEDRA)!==0){const v=poseFolegoPedra(t+j.id*.2,j.estáAndando,j.hp,j.teto,estalo);for(const lado of [-1,1]){const p=frente(-.035,lado*.25);instCorpo(c.folegoPedra,p.x,p.y,.56+z,v.largura,v.largura*.85,v.altura,CORES_PEDRA.placa,Math.atan2(-my,mx));instCorpo(c.folegoPedra,p.x,p.y,.64+z,v.largura*.76,v.largura*.78,v.altura*.42,CORES_PEDRA.borda,t*.08);}for(const g of v.poeira){const p=trilha(-g.dist,g.lado*.19);c.inst(c.folegoPoeira,p.x,p.y,g.z,g.tam,g.tam,g.tam*.7,CORES_PEDRA.poeira,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_VINCULO)!==0){const v=poseVinculo(t,j.estáAndando,estalo);for(const k of v.elos){const p=trilha(-k.atrás,k.l*.29);c.inst(c.vinculoElos,p.x,p.y,k.z,k.tam*.7,k.tam*1.15,.85,CORES_VINCULO.elo,k.giro);c.inst(c.vinculoElos,p.x-dxMov*.13,p.y-dyMov*.13,k.z-.05,k.tam*.58,k.tam,.65,CORES_VINCULO.quebra,k.giro+Math.PI/2);}for(const k of v.fragmentos){const p=trilha(-k.atrás,k.l*.34);c.inst(c.vinculoFragmentos,p.x,p.y,.28,k.tam,k.tam,k.tam*1.4,CORES_VINCULO.sopro,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_JANELA)!==0){const v=poseJanela(t,j.estáAndando,estalo);for(const k of v.vento){const p=trilha(-k.dist,k.lado*.26);c.inst(c.janelaVento,p.x,p.y,k.alt,k.larg,k.tam,k.tam*.8,CORES_JANELA.ar,Math.atan2(-dyMov,dxMov));}const arco=frente(.42,0);for(const k of v.clarão)c.inst(c.janelaClara,arco.x+Math.cos(k.a)*k.dist,arco.y+Math.sin(k.a)*k.dist,.52+z,k.tam,k.tam,k.tam*1.6,CORES_JANELA.cadencia,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_MARE)!==0){const molhado=e.barreiras.some(o=>o.tipo==="lago"&&Math.hypot(o.x-x,o.y-y)<o.r),v=poseMare(t,j.estáAndando,molhado);for(const k of v.ondas){const p=trilha(-k.dist,0);c.inst(c.mareOndas,p.x,p.y,.04,k.r,k.r,.65*k.op,CORES_MARE.agua,t);}for(const k of v.pingos){const p=trilha(-k.dist,k.l*.18);c.inst(c.marePingos,p.x,p.y,k.z,k.tam,k.tam,k.tam*1.7,CORES_MARE.espuma,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RETORNO)!==0){const v=poseRetorno(t,passoVisual,j.sinalRetorno,j.revives??0);if(v.reserva){const p=frente(-.30,.28);c.inst(c.retornoCarvao,p.x,p.y,.58+z,.115,.10,.14,CORES_RETORNO.carvao,t);c.inst(c.retornoBrasas,p.x,p.y,.65+z,.075,.068,.10,CORES_RETORNO.brasa,t);}if(v.ativo){c.inst(c.retornoSelo,x,y,.065,v.raio,v.raio,.6*v.op,CORES_RETORNO.brasa,t);for(const k of v.brasas)c.inst(c.retornoBrasas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.tam*1.8,CORES_RETORNO.luz,k.a);for(const k of v.asas){const p=frente(-.1,k.l*k.dist);c.inst(c.retornoBrasas,p.x,p.y,k.z,k.tam*.7,k.tam*2.2,k.tam*.6,CORES_RETORNO.brasa,k.l*.7+Math.atan2(-my,mx));}}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_AMBAR)!==0){const v=poseAmbar(t,passoVisual,j.sinalAmbar,j.cargasAmbar??0);if(v.joia>0){const p=frente(.205,0);instCorpo(c.ambarGemas,p.x,p.y,.44+z,v.joia*.65,v.joia*.65,v.joia*1.15,CORES_AMBAR.mel,t);}for(const g of v.gemas)c.inst(c.ambarGemas,x+Math.cos(g.a)*g.r,y+Math.sin(g.a)*g.r,g.z,g.tam,g.tam,g.tam*1.5,CORES_AMBAR.reflexo,g.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_IMPETO)!==0){const v=poseImpeto(t,passoVisual,j.frenesi,estalo);for(const k of v.fitas)c.inst(c.impetoFitas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*2,k.tam*.55,k.tam*.5,CORES_IMPETO.fita,-k.a+Math.PI/2);for(const k of v.fagulhas){const p=frente(k.d,k.l);c.inst(c.impetoFagulhas,p.x,p.y,.68,k.tam*1.7,k.tam,k.tam,CORES_IMPETO.ouro,t);}}
        {const v=poseNectarCacada(passoVisual,j.sinalNectarCacada,(j.nectarCacadaX??x)-x,(j.nectarCacadaY??y)-y);for(const k of v.gotas)c.inst(c.nectarCacadaGotas,x+k.x,y+k.y,k.z,k.tam*.8,k.tam*.8,k.tam*1.55,CORES_CACADA_NECTAR.seiva,t);}
        {const v=posePulmao(passoVisual,j.sinalPulmao);if(v.op>0){c.inst(c.pulmaoAro,x,y,.08,v.raio,v.raio,.035,CORES_PULMAO.seiva);for(const k of v.folhas)c.inst(c.pulmaoFolhas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*1.5,k.tam*.65,k.tam*.6,CORES_PULMAO.musgo,k.a);}}
        {const v=poseHorizonte(passoVisual,j.sinalHorizonte,j.forcaHorizonte);for(const k of v.marcas){const p=frente(k.d,0);c.inst(c.horizonteMarcas,p.x,p.y,.69,k.tam,k.larg,.025,CORES_HORIZONTE.ouro,t);}}
        {const v=poseContraColosso(passoVisual,j.sinalCuraColosso,j.sinalTiroColosso);for(const g of v.coroa)c.inst(c.contraColossoCoroa,x+Math.cos(g.a)*g.r,y+Math.sin(g.a)*g.r,g.z,g.tam*.6,g.tam*.6,g.tam*1.6,CORES_COLOSSO.bronze,g.a);for(const k of v.marcas){const p=frente(k.d,k.l);c.inst(c.contraColossoTiros,p.x,p.y,.68,k.tam*1.5,k.tam*.7,k.tam,CORES_COLOSSO.ferro,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_PULSO_DEFESA)!==0){const v=posePulsoDefesa(t,passoVisual,j.golpeAté,estalo);for(const k of v.placas){const cx=x+Math.cos(k.a)*k.r,cy=y+Math.sin(k.a)*k.r;c.inst(c.defesaPlacas,cx,cy,k.z,k.tam*.8,k.tam*.6,k.tam*1.35,CORES_DEFESA.bronze,k.a);c.inst(c.defesaPlacas,cx,cy,k.z+.06,k.tam*.52,k.tam*.5,k.tam*.55,CORES_DEFESA.borda,k.a);}for(const k of v.fagulhas){const p=frente(k.d,k.l);c.inst(c.defesaFagulhas,p.x,p.y,.66,k.tam,k.tam,k.tam*1.6,CORES_DEFESA.brasa,t);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_CALCADO_MUSGO)!==0)for(const k of poseCalcado(t,j.estáAndando)){const p=trilha(-k.d,k.l);c.inst(c.calcadoMusgo,p.x,p.y,.04,k.tam*1.6,k.tam*.8,k.tam*.4,k.cor,k.giro);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_RITMO_FOLHA)!==0){const v=poseRitmoFolha(t,estalo),p=frente(v.d,v.l);c.inst(c.ritmoFolhas,p.x,p.y,v.z,v.comp,v.larg,.035,CORES_RITMO.folha,v.a);c.inst(c.ritmoFolhas,p.x,p.y,v.z+.025,v.comp*.8,.014,.013,CORES_RITMO.nervo,v.a);for(const k of v.marcas){const q=frente(k.d,k.l);c.inst(c.ritmoMarcas,q.x,q.y,v.z,k.tam,k.tam*.55,k.tam,CORES_RITMO.pulso,v.a);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FRAGMENTO_FORCA)!==0){const v=poseFragmentoForca(t,estalo),p=frente(v.d,0);c.inst(c.forcaRocha,p.x,p.y,v.z,v.r,v.r,v.r*1.3,CORES_FORCA.ferro,v.giro);for(const k of v.fragmentos){const q=frente(k.d,k.l);c.inst(c.forcaFragmentos,q.x,q.y,v.z,k.tam*1.6,k.tam,k.tam,CORES_FORCA.faísca,v.giro);}}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_SUSPIRO)!==0){const v=poseSuspiro(t,j.hp,j.teto,estalo);for(const k of v.ondas)c.inst(c.suspiroAros,x,y,k.z,k.r,k.r,.035,CORES_SUSPIRO.brasa);for(const k of v.fagulhas){const p=frente(k.d,k.l);c.inst(c.suspiroFagulhas,p.x,p.y,.68,k.tam*1.8,k.tam,k.tam,CORES_SUSPIRO.luz,t);}}
        {const v=poseGotaCura(passoVisual,j.sinalGotaCura);if(v.op>0){c.inst(c.gotaCura,x,y,v.z,v.tam*.78,v.tam*.78,v.tam*1.6,CORES_GOTA_CURA.gota,t);for(const k of v.aros)c.inst(c.gotaCuraAros,x,y,k.z,k.r,k.r,.035,CORES_GOTA_CURA.aro);}}
        {const v=poseNectarVida(passoVisual,j.sinalNectarVida);if(v.op>0){c.inst(c.nectarVidaRubi,x,y,v.z,v.tam,v.tam,v.tam*1.35,CORES_NECTAR_VIDA.rubi,t*3);for(const k of v.gotas)c.inst(c.nectarVidaGotas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*.7,k.tam*.7,k.tam*1.7,CORES_NECTAR_VIDA.luz,k.a);}}
        {const v=poseEstase(t,passoVisual,j.estaseAte);for(const k of v.ampulhetas){const x=j.x+Math.cos(k.a)*k.r,y=j.y+Math.sin(k.a)*k.r;c.inst(c.estaseVidro,x,y,k.z+k.tam,k.tam,k.tam,k.tam*1.1,CORES_ESTASE.vidro,k.a);c.inst(c.estaseVidro,x,y,k.z-k.tam,k.tam,k.tam,k.tam*1.1,CORES_ESTASE.vidro,k.a);c.inst(c.estaseAreia,x,y,k.z+k.tam,k.tam*.63,k.tam*.63,k.tam*v.areia,CORES_ESTASE.areia);c.inst(c.estaseAreia,x,y,k.z-k.tam,k.tam*.63,k.tam*.63,k.tam*(1-v.areia),CORES_ESTASE.areia);c.inst(c.estaseAro,x,y,k.z,k.tam*1.1,k.tam*1.1,.035,CORES_ESTASE.aro);}}
        {const v=poseSeda(t,passoVisual,j.sedaAte);if(v.op>0){c.inst(c.sedaAros,j.x,j.y,.1,v.aro,v.aro,.035,CORES_SEDA.trama);c.inst(c.sedaAros,j.x,j.y,.78,v.aro*.82,v.aro*.82,.035,CORES_SEDA.fio);for(const k of v.faixas)c.inst(c.sedaFios,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,.14*v.op,k.tam*.46,.36*v.op,CORES_SEDA.luz,-k.a+Math.PI/2);}}
        {const v=poseVaso(passoVisual,j.sinalVaso);if(v.op>0){const x=j.x+.55,y=j.y-.18;c.inst(c.vasoCorpo,x,y,v.z,v.corpo,v.corpo,v.corpo*1.45,CORES_VASO.barro,t);c.inst(c.vasoTampa,x,y,v.z+.15,v.tampa,v.tampa,.047,CORES_VASO.borda);c.inst(c.vasoTampa,x,y,v.z+.15+v.separacao,v.tampa,v.tampa,.05,CORES_VASO.borda,t);for(const k of v.essencia)c.inst(c.vasoEssencia,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,k.tam,k.tam,k.tam*1.5,CORES_VASO.essencia,k.a);}}
        {const v=poseOrvalho(passoVisual,j.sinalOrvalho);if(v.op>0){c.inst(c.orvalhoBase,j.x,j.y,.09,v.base,v.base,.07,CORES_ORVALHO.bronze);c.inst(c.orvalhoBase,j.x,j.y,.12,v.base*.74,v.base*.74,.04,CORES_ORVALHO.vidro);for(const k of v.gotas)c.inst(c.orvalhoGotas,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,k.tam*.8,k.tam*.8,k.tam*1.7,CORES_ORVALHO.agua,k.a);}}
        {const v=poseNutre(passoVisual,j.sinalNutre);for(const k of v.folhas)c.inst(c.nutreFolhas,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,k.z,k.tam*1.9,k.tam*.57,k.tam*.55,CORES_NUTRE.folha,-k.a);if(v.semente)c.inst(c.nutreSemente,j.x,j.y,v.semente.z,v.semente.tam,v.semente.tam,v.semente.tam*.8,CORES_NUTRE.semente,t);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_FORTUNA)!==0){const v=poseFortuna(t,passoVisual,j.sinalFortuna),x=j.x+Math.cos(v.a)*v.r,y=j.y+Math.sin(v.a)*v.r;c.inst(c.fortunaFicha,x,y,v.z,v.largura,.14,.055,CORES_FORTUNA.latão,t*2.1);c.inst(c.fortunaEstrelas,x,y,v.z+.048,v.largura*.55,.055,.035,CORES_FORTUNA.relevo,t*2.1);for(const k of v.estrelas)c.inst(c.fortunaEstrelas,j.x+Math.cos(k.a)*k.r,j.y+Math.sin(k.a)*k.r,.45,k.tam,k.tam,k.tam*1.5,CORES_FORTUNA.luz,k.a);}
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_BRISA)!==0){const v=poseBrisa(t,j.estáAndando,estalo);for(const k of v.folhas){const p=trilha(-k.d,k.l*.22);c.inst(c.brisaFolhas,p.x,p.y,k.z,k.tam*1.8,k.tam*.58,k.tam*.5,CORES_BRISA.folha,k.giro);}for(const k of v.notas){const p=frente(.40+k.d,Math.sin(k.a)*.27);c.inst(c.brisaNotas,p.x,p.y,.48+z,k.tam,k.tam,k.tam*1.8,CORES_BRISA.compasso,k.a);}}
        // A fase de largada libera a corda, a mão acompanha o disparo e recupera a pegada.
        // Todas as amostras são contínuas; o sinal da simulação continua sendo o instante do disparo.
        c.elevarEfeito=c.elevarTorre;const pegada=.46+poseArco.recuo,alturaA=.58+z+poseArco.torso*.32;
        if(!tipoArma)c.arcoDoJogador(j.id,a,troca.reserva).atualizar({pegada,altura:alturaA,tensao:poseArco.tensao,corda:poseArco.corda,nock:poseArco.nock});
        if(!tipoArma&&poseArco.flash>.025){
          const aa=Math.atan2(j.miraY??0,j.miraX??1),ux=Math.cos(aa),uy=Math.sin(aa),s=poseArco.flash;
          c.inst(c.arcoBrilho,x+ux*.54,y+uy*.54,.67,.14*s,.095*s,.095*s,"#fff1b4",-aa);
          for(const lado of [-1,1])c.inst(c.arcoBrilho,x+ux*(.54+.20*(1-s))-uy*lado*.11*(1-s),y+uy*(.54+.20*(1-s))+ux*lado*.11*(1-s),.66,.075*s,.035*s,.035*s,"#ffe09e",-aa);
        }
        if(colibri){const v=poseColibri(t,j.estáAndando,((j.dashAte??0)>0&&passoVisual-j.dashAte<14)||(j.sinalEsquiva!==undefined&&passoVisual-j.sinalEsquiva<16));for(const k of v.asas){const p=frente(-k.atrás,k.l*k.dist);instCorpo(c.colibriAsas,p.x,p.y,k.z+z,k.tam*.7,k.tam*1.7,k.tam*.5,k.l===1?CORES_COLIBRI.asa:CORES_COLIBRI.pena,k.giro+Math.atan2(-my,mx));}for(const k of v.rastro){const p=trilha(-k.dist,0);c.inst(c.colibriRastro,p.x,p.y,.36,k.tam*1.6,k.tam,k.tam,CORES_COLIBRI.brilho,t);}}
        c.elevarEfeito=()=>0;if(caindo)c.inst(c.efeitos,x,y,-.19,.55,.49,.24,"#c8f5e2");
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_UMBRAL)!==0){const fs=poseUmbral(t,j.escudo,passoVisual,j.sinalEscudo);for(const k of fs)c.inst(c.umbralFacetas,x+Math.cos(k.a)*k.r,y+Math.sin(k.a)*k.r,k.z,k.tam*.8,k.tam*.57,k.tam*1.9,k.cor,-k.a);if(j.escudo>0)c.inst(c.umbralSelos,x,y,.03,.72,.72,.45,CORES_UMBRAL.selo,t);}
        c.elevarEfeito=()=>0;
        const layoutOrb=layoutOrbitaDoJogadorWilddraw({...j,órbitas:j.órbitas??[]},e.jogadores,e.defesaSentinela),
          centroLocal=(i:number)=>{const q=posicaoOrbitaDoJogadorWilddraw(passoVisual,i,j,e.jogadores,e.defesaSentinela);return {...q,x:q.x-x,y:q.y-y};};
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_LUA_VERAO)!==0)(j.órbitas??[]).forEach((_,i)=>{const v={...poseLuaVerao(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};c.inst(c.luaVeraoAros,x+v.x,y+v.y,v.z,v.aro,v.aro,.035,CORES_LUA_VERAO.ouro,t);for(const g of v.raios)c.inst(c.luaVeraoRaios,x+v.x+Math.cos(g.a)*g.r,y+v.y+Math.sin(g.a)*g.r,v.z,g.tam*1.8,g.tam,g.tam,CORES_LUA_VERAO.solar,g.a);});
        const estilosOrb=j.visualOrbitas??estilosOrbitasWilddraw(j.cartas,j.órbitas?.length??0);if(estilosOrb)estilosOrb.forEach((est,i)=>{if(est===ESTILO_QUATRO_LUAS){const q={...poseQuatroLuas(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};c.inst(c.quatroLuas,x+q.x,y+q.y,q.z,q.contorno,q.contorno,.17,CORES_QUATRO_LUAS.prata,q.fase);c.inst(c.quatroSombras,x+q.x+q.marca.x,y+q.y+q.marca.y,q.z+.105,.12,.115,.07,CORES_QUATRO_LUAS.sombra,q.fase);return;}if(est===ESTILO_AMBAR){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaAmbar(t+i))c.inst(g.forma==="rocha"?c.luasRocha:g.forma==="aro"?c.luasAro:c.luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_JACARANDA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaJacaranda(t+i))c.inst(g.forma==="rocha"?c.luasRocha:g.forma==="aro"?c.luasAro:c.luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_GEADA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaGeada(t+i))c.inst(g.forma==="rocha"?c.luasRocha:g.forma==="aro"?c.luasAro:c.luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_SALVIA){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of poseLuaSalvia(t+i))c.inst(g.forma==="rocha"?c.luasRocha:g.forma==="aro"?c.luasAro:c.luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est===ESTILO_FERRUGEM){const p={...centroLua(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};for(const g of ferrugem(t+i))c.inst(g.forma==="rocha"?c.luasRocha:g.forma==="aro"?c.luasAro:c.luasCristal,x+p.x+g.x,y+p.y+g.y,p.z+g.z,g.sx,g.sy,g.sz,g.cor,g.giro);return;}if(est!==ESTILO_ORBITA_PRISMA)return;const p={...poseOrbPrisma(passoVisual,layoutOrb.indiceBase+i,layoutOrb.total,t),...centroLocal(i)};c.inst(c.orbPrismaPedras,x+p.x,y+p.y,p.z,.16,.15,.22,CORES_ORBPRISMA.cristal,p.giro);for(let a=0;a<3;a++)c.inst(c.orbPrismaArma,x+p.x,y+p.y,p.z+.045*a,p.aro*.96,p.aro*.65,.48,CORES_ORBPRISMA.metal,p.giro+a*Math.PI/3);});
        if(((j.visualPassivo??visualPassivoWilddraw(j.cartas))&PODER_TRAMA)!==0){const v=poseTrama(passoVisual,layoutOrb.total,t),escalaOrb=layoutOrb.raio/RAIO_ORBITA_WILDDRAW;for(const [n,g] of v.fios.entries())if(layoutOrb.total<=2||n>=layoutOrb.indiceBase&&n<layoutOrb.indiceBase+j.órbitas.length)c.inst(c.tramaFios,layoutOrb.x+g.x*escalaOrb,layoutOrb.y+g.y*escalaOrb,layoutOrb.altura,g.len*.53*escalaOrb,g.g,g.g,CORES_TRAMA.fio,-g.a);j.órbitas.forEach((f,i)=>{if(estilosOrb?.[i])return;const p=centroLocal(i);c.inst(c.tramaLuas,x+p.x,y+p.y,p.z,v.pulso,v.pulso,.14,f==="prisma"?CORES_TRAMA.nucleo:f==="cura"?"#94f1b4":COR_EL[f],t);});}
        else (j.órbitas??[]).forEach((f,i)=>{if(estilosOrb?.[i])return;
          const centro=centroLocal(i);
          c.inst(c.brasões,x+centro.x,y+centro.y,centro.z,.145,.145,.135,f==="prisma"?"#ffe5a3":f==="cura"?"#94f1b4":COR_EL[f],t*1.5);
        });
      }
return { e, fx, nivelMinimoFeedback, t, pintarPermanente, nivelVfx, contaFamAtaque, destaques, contaFam, passoVisual, modelos };
}
