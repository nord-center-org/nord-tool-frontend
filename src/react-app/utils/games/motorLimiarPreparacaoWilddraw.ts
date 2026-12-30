import { type EstadoLimiar, type JogadorLimiar, type Ponto, type FonteLimiar, type ModoLimiar } from "./tiposEstadoLimiarWilddraw.ts";
import { type Elemento, type Atributos, CARTA_LIMIAR, CARTAS_LIMIAR } from "./cartasLimiar.ts";
import { urnasAtivasWilddraw } from "./objetosBiomaWilddraw.ts";
import { perto, seráChefe, soma, viva, curar, nota, permitePoderLimiar, atualizarModificadorOnda, clamp, LARGURA_LIMIAR, ALTURA_LIMIAR, criarJogadorBaseLimiar, modoBalanceadoLimiar, seguroEmboscada, chanceEsquivaLimiar } from "./motorLimiarBaseWilddraw.ts";
import { danificarUrna, potênciaLimiar, danificarEstrutura, atingir, nascerChefe, nascer, nascerProvaRelicario, varianteFauna, nascerAleatorio, evolucaoPoderAtiva, drenarPremioGuardiao, oferecer, sorteio } from "./motorLimiarCriaturasWilddraw.ts";
import { estruturaAtivaWilddraw, obstaculosDestrutiveisWilddraw } from "./destruicaoWilddraw.ts";
import { tipoLaminaVooWilddraw } from "../../components/games/jogos/limiar/laminasVooWilddraw.ts";
import { criarDestaqueVfxWilddraw, raridadeFonteVfxWilddraw, chaveMapaDestaqueVfxWilddraw } from "../../components/games/jogos/limiar/destaquesVfxWilddraw.ts";
import { visualPulsoWilddraw } from "../../components/games/jogos/limiar/poderQuartzoWilddraw.ts";
import { perfilArenaWilddraw, prepararArenaPveWilddraw, diaArenaValidoWilddraw, criarArenaPveWilddraw } from "./arenaPveWilddraw.ts";
import { tamanhoOndaBalanceadaWilddraw, prepararBalanceamentoModoWilddraw } from "./balanceamentoModoWilddraw.ts";
import { fatoresDefesaSentinelaWilddraw, criarDefesaSentinelaWilddraw, avancarDefesaSentinelaWilddraw } from "./defesaSentinelaWilddraw.ts";
import { perfilClasseWilddraw, TICKS_ONDA, TICKS_SUBCHEFE, TICKS_CHEFE } from "./combateWilddraw.ts";
import { comecarMissaoCercoWilddraw, criarMissaoCercoWilddraw } from "./missaoCercoWilddraw.ts";
import { EFEITO_GUARDA_ENTRADA } from "../../components/games/jogos/limiar/poderGuardaEntradaWilddraw.ts";
import { baseRamoPoderWilddraw, cartaEvolucaoPoderWilddraw, idEvolucaoElegivelWilddraw, registrarRamoPoderWilddraw } from "./evolucaoPoderWilddraw.ts";
import { idCartaElegivelWilddraw, poolCartasElegiveisWilddraw } from "./regrasRepeticaoCartasWilddraw.ts";
import { calcularDificuldadeCapituloWilddraw } from "./dificuldadeCapituloWilddraw.ts";
import { criarProvaRelicarioWilddraw, PROVAS_RELICARIO_WILDDRAW } from "./provasRelicarioWilddraw.ts";
import { proximoBiomaWilddraw } from "../../components/games/jogos/limiar/campanhaWilddraw.ts";
import { objetivoLimiar, TEMPO_OBJETIVO_LIMIAR, OBJETIVOS_LIMIAR } from "./objetivosLimiar.ts";
import { rng, type Dificuldade } from "./bombas.ts";
import { sementeDoAndarWilddraw, mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { criarObjetivoCapituloWilddraw, temaOndaCapituloWilddraw } from "./objetivoCapituloWilddraw.ts";
import { criarPerigosCapituloWilddraw } from "./perigosCapituloWilddraw.ts";
import { criarSegredoRotaWilddraw, criarRotaObjetivosWilddraw } from "./rotaObjetivosWilddraw.ts";
import { type BiomaLimiar } from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import { type RegraEventoWilddraw } from "../../components/games/jogos/limiar/eventosWilddraw.ts";
import { AVISO_EMBOSCADA_TICKS, planejarEmboscadaWilddraw } from "./emboscadaWilddraw.ts";
import { type EspecialPublicoWilddraw, especialDoAmuletoWilddraw, ESPECIAIS_EQUIPAMENTO_WILDDRAW } from "./especialEquipamentoWilddraw.ts";
import { type JogadorComEquipamentoWilddraw, danoAposEquipamentoWilddraw } from "../../components/games/jogos/limiar/atributosPermanentesWilddraw.ts";
import { type GolpeTipadoWilddraw } from "../../components/games/jogos/limiar/defesaTipadaWilddraw.ts";
import { type MotivoDerrotaWilddraw, criarDerrotaVisualWilddraw, motivoGolpeDerrotaWilddraw } from "../../components/games/jogos/limiar/derrotaVisualWilddraw.ts";
import { EFEITO_LAMINA_RESPOSTA } from "../../components/games/jogos/limiar/poderLaminaRespostaWilddraw.ts";

export function criarLimiar(op:{modo:ModoLimiar;bioma:BiomaLimiar;semente:number;sementeCombate?:number;terrenoProcedural?:boolean;campoNovo?:true;qualidadeCampoV2?:true;fluxoV2?:true;combateV3?:true;impactoFlechaV1?:true;recompensaConclusaoV1?:true;subchefesV1?:true;chefesFinaisV1?:true;defesaTipadaV1?:true;raridadePoderV1?:true;sinergiasPoderV1?:true;evolucaoPoderV1?:true; especialEquipamentoV1?:true; limiteAtivosV1?:true; desafioOndaV1?:true; elementosCombateV1?:true; equilibrioLivreV1?:true;classesHibridasV1?:true;rotaObjetivosV2?:true;sentinelaDefesaV1?:true;cercoCenariosV1?:true;arenaDiaV1?:number;relicarioProvasV1?:true;balanceamentoModoV1?:true;recompensasCoopV1?:true;cercoMissoesV1?:true;objetivosCapituloV1?:true;objetivosBiomaV1?:true;objetivosBiomaAposAvancoV1?:true;ondasTaticasV1?:true;ondasTaticasAposAvancoV1?:true;perigosCapituloV1?:true;capituloReplay?:true;capituloInicial?:number;evento?:RegraEventoWilddraw;bots:(Dificuldade|null)[]}):EstadoLimiar {
  const n=clamp(op.bots.length,1,8), arenaPve=op.combateV3&&op.fluxoV2&&op.modo==="arena"&&!op.evento&&diaArenaValidoWilddraw(op.arenaDiaV1),modo=op.modo==="arena"&&n===1&&!arenaPve?"expedicao":op.modo;
  const cercoInfinito=modo==="surto"&&op.evento?.cercoInfinito;
  const e:EstadoLimiar={...(op.impactoFlechaV1&&op.combateV3&&(!op.evento||cercoInfinito&&!op.evento.edicao&&!op.evento.treinoEvento)&&modo!=="arena"&&op.bots.some(b=>!b)?{impactoFlechaV1:true as const}:{}),...(op.recompensaConclusaoV1&&op.combateV3&&op.modo==="expedicao"&&!op.capituloReplay&&!op.evento&&op.bots.some(b=>!b)?{recompensaConclusaoV1:true as const}:{}),...(op.classesHibridasV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{classesHibridasV1:true as const}:{}),...(op.equilibrioLivreV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{equilibrioLivreV1:true as const}:{}),...(op.elementosCombateV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{elementosCombateV1:true as const}:{}),...(op.desafioOndaV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{desafioOndaV1:true as const}:{}),...(op.limiteAtivosV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{limiteAtivosV1:true as const}:{}),...(op.especialEquipamentoV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{especialEquipamentoV1:true as const}:{}),...(op.evolucaoPoderV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{evolucaoPoderV1:true as const}:{}),...(op.sinergiasPoderV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{sinergiasPoderV1:true as const}:{}),...(op.raridadePoderV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{raridadePoderV1:true as const}:{}),...(op.defesaTipadaV1&&op.combateV3&&op.modo==="expedicao"&&!op.evento&&op.bots.some(b=>!b)?{defesaTipadaV1:true as const}:{}),...(op.combateV3&&!op.evento?.nome&&(modo!=="arena"||arenaPve)&&op.bots.some(b=>!b)?{antecipacaoMobV1:true as const}:{}),...(op.combateV3&&op.rotaObjetivosV2&&modo==="objetivos"?{rotaObjetivos:criarRotaObjetivosWilddraw(op.semente)}:{}),...(op.combateV3&&op.cercoCenariosV1&&cercoInfinito&&!op.evento?.sentinela?{cercoCenariosV1:true as const}:{}),...(op.combateV3&&op.sentinelaDefesaV1&&cercoInfinito&&op.evento?.sentinela?{sentinelaDefesaV1:true as const}:{}),...(op.combateV3&&op.perigosCapituloV1&&modo==="expedicao"?{perigosCapituloV1:true as const}:{}),...(op.combateV3&&op.objetivosCapituloV1&&modo==="expedicao"?{objetivosCapituloV1:true as const}:{}),...(op.combateV3?{combateV3:true as const,onda:1,tempoCapitulo:0}:{}),...(op.capituloReplay?{capituloReplay:true as const}:{}),...(op.fluxoV2||modo==="objetivos"?{fluxoV2:true as const}:{}),...(cercoInfinito?{cercoInfinito:true as const}:{}),...(cercoInfinito&&op.evento?.sentinela?{sentinela:true as const}:{}),...(op.evento?.nome?{tituloEvento:op.evento.nome}:{}),...(op.terrenoProcedural?{sementeTerreno:op.semente>>>0,...(op.campoNovo?{campoWilddraw:true as const}:{}),...(op.campoNovo&&op.qualidadeCampoV2?{qualidadeCampoV2:true as const}:{})}:{}),passo:0,fase:"preparo",modo,bioma:op.bioma,andar:modo==="expedicao"?Math.max(0,(op.capituloInicial??1)-1):0,limite:modo==="objetivos"?OBJETIVOS_LIMIAR.length:modo==="expedicao"||cercoInfinito?0:op.evento?.limite??(modo==="selo"?10:modo==="surto"?8:3),fimEm:0,relógio:0,chefes:0,
    jogadores:Array.from({length:n},(_,i)=>criarJogadorBaseLimiar(i,op.bots[i]??null)),monstros:[],pulsos:[],itens:[],barreiras:[],ofertas:{},eventos:[],
    stageTimer:0,timeLimit:0,sequência:0,rng:rng(op.combateV3?op.sementeCombate??op.semente:op.semente),resultado:null,vitória:false,favor:0,golpesNoAndar:0};
  if(e.combateV3)for(const j of e.jogadores){j.moedas=0;j.diamantes=0;if(e.equilibrioLivreV1&&!j.bot)j.equilibrioLivreV1=true;}
  if(op.cercoMissoesV1&&e.cercoCenariosV1&&op.evento?.id==="cerco-infinito"&&!op.evento.edicao&&!op.evento.treinoEvento)e.missaoCercoV1=criarMissaoCercoWilddraw(1,op.semente,e);
  if(arenaPve)e.arenaPveV1=criarArenaPveWilddraw(op.arenaDiaV1!,n);
  // Recompensas individuais de partida casual. Replays oficiais e treino nunca ativam esta versão.
  if(op.recompensasCoopV1&&e.combateV3&&e.fluxoV2&&!op.capituloReplay&&!op.evento?.edicao&&!op.evento?.treinoEvento&&
     (!op.evento||op.evento.id==="sentinela"||op.evento.id==="cerco-infinito")&&(modo!=="arena"||arenaPve))e.recompensasCoopV1=true;
  if(op.relicarioProvasV1&&op.combateV3&&op.fluxoV2&&modo==="selo"&&!op.evento)e.provaRelicarioV1=criarProvaRelicarioWilddraw(op.semente,1,n);
  if(op.balanceamentoModoV1&&e.combateV3&&e.fluxoV2&&!op.evento?.edicao&&!op.evento?.treinoEvento&&(!op.evento||op.evento.id==="cerco-infinito"||op.evento.id==="sentinela")){
    const modoBalanceado=modoBalanceadoLimiar(e);
    if(modoBalanceado)e.balanceamentoModoV1=prepararBalanceamentoModoWilddraw(modoBalanceado,1,e.jogadores);
  }
  if(op.subchefesV1&&e.combateV3&&e.modo==="expedicao"&&!op.evento&&e.jogadores.some(j=>!j.bot))e.subchefesV1=true;
  if(op.chefesFinaisV1&&e.combateV3&&e.modo==="expedicao"&&!op.evento&&e.jogadores.some(j=>!j.bot))e.chefesFinaisV1=true;
  if(e.objetivosCapituloV1&&e.combateV3&&e.modo==="expedicao"&&!op.evento&&e.jogadores.some(j=>!j.bot)){if(op.objetivosBiomaV1)e.objetivosBiomaV1=true;if(op.ondasTaticasV1)e.ondasTaticasV1=true;if(op.ondasTaticasAposAvancoV1&&!op.capituloReplay)e.ondasTaticasAposAvancoV1=true;if(op.objetivosBiomaAposAvancoV1&&!op.capituloReplay)e.objetivosBiomaAposAvancoV1=true;}
  iniciarAndar(e,true);
  return e;
}

export function cadênciaLimiar(p:JogadorLimiar,step:number){
  const nível=Math.floor((soma(p,"cadência")+(p.frenesi>step?.42:0)+Math.min(.9,p.passoParado/220*soma(p,"firme")))/.12);
  return Math.max(8,Math.round(32/Math.max(.38,1+nível*.12)));
}

export function aliadoApoioWilddraw(e:EstadoLimiar,j:JogadorLimiar,tipo:"cura"|"guarda"){
  if(!e.combateV3||!viva(j)||e.fase!=="batalha"||e.modo==="arena"||e.tituloEvento&&!(e.cercoInfinito&&["Cerco","Sentinela"].includes(e.tituloEvento)))return;
  return e.jogadores.filter(k=>k!==j&&viva(k)&&perto(k,j)<=3.2&&(tipo==="cura"?k.hp<k.teto:k.escudo===0))
    .sort((a,b)=>tipo==="cura"?a.hp/a.teto-b.hp/b.teto||perto(a,j)-perto(b,j)||a.id-b.id:perto(a,j)-perto(b,j)||a.id-b.id)[0];
}

export function curarApoioWilddraw(e:EstadoLimiar,j:JogadorLimiar,n:number){
  const aliado=aliadoApoioWilddraw(e,j,"cura");if(!aliado||n<=0)return false;
  curar(e,aliado,Math.min(n*.45,aliado.teto*.12));nota(e,aliado,"Cura aliada",aliado.id,"cura");return true;
}

export function protegerApoioWilddraw(e:EstadoLimiar,j:JogadorLimiar){
  const aliado=aliadoApoioWilddraw(e,j,"guarda");if(!aliado)return false;
  aliado.escudo=1;aliado.sinalEscudo=e.passo;nota(e,aliado,"Guarda aliada",aliado.id);return true;
}

export function aplicarCartaLimiar(e:EstadoLimiar,j:JogadorLimiar,id:string){
  const evolucao=evolucaoPoderAtiva(e,j),ramo=baseRamoPoderWilddraw(id);
  const c=evolucao?cartaEvolucaoPoderWilddraw(j,id):CARTA_LIMIAR[id];
  if(!c||!permitePoderLimiar(e,j,id)||ramo&&(!evolucao||!e.ofertas[j.id])||evolucao&&!idEvolucaoElegivelWilddraw(j,id)||e.combateV3&&e.ofertas[j.id]&&(!e.ofertas[j.id].cartas.includes(id)||!(evolucao?idEvolucaoElegivelWilddraw(j,id):idCartaElegivelWilddraw(j,id))))return false;
  const f=e.ofertas[j.id]?.fonte;
  if(f==="ônus"){
    const taxa=[6,10,16,23][c.raro];
    j.teto=Math.max(32,j.teto-taxa);j.hp=Math.max(1,Math.min(j.teto,j.hp-taxa));
  }
  const a=c.efeito.a??{};
  for(const [k,v] of Object.entries(a)) { const chave=k as keyof Atributos; j.a[chave]=soma(j,chave)+v; }
  if(a.vida){const qt=Math.round(100*a.vida);j.teto+=qt;j.hp+=qt;if(c.id==="sangue")j.sinalNectarVida=e.passo;}
  if(a.cura){const hp=j.hp;const n=Math.round(j.teto*a.cura);curar(e,j,n);curarApoioWilddraw(e,j,n);if(c.id==="orvalho"&&j.hp>hp)j.sinalGotaCura=e.passo;}if(c.id==="fonte")j.sinalOrvalho=e.passo;
  if(a.segunda)j.revives=Math.min(2,j.revives+1);
  if(a.guarda){j.escudo=Math.min(3,j.escudo+1);protegerApoioWilddraw(e,j);}
  if(c.efeito.infunde&&!j.infusões.includes(c.efeito.infunde))j.infusões.push(c.efeito.infunde);
  if(c.efeito.aprimora){if(!j.aumentos.includes(c.efeito.aprimora))j.aumentos.push(c.efeito.aprimora);if(!j.infusões.includes(c.efeito.aprimora))j.infusões.push(c.efeito.aprimora);}
  if(c.efeito.familiar&&j.familiares.length<7)j.familiares.push(c.efeito.familiar);
  if(c.efeito.órbita&&j.órbitas.length<12)j.órbitas.push(c.efeito.órbita,c.efeito.órbita);
  if(c.efeito.poção&&!j.elixires.includes(c.efeito.poção))j.elixires.push(c.efeito.poção);
  if(a.lua)for(let i=0;i<a.lua&&j.órbitas.length<12;i++)j.órbitas.push("prisma");
  if(a.familiarRei&&j.familiares.length<7)j.familiares.push("prisma");
  if(evolucao&&ramo)registrarRamoPoderWilddraw(j,id);
  j.cartas.push(c.id); delete e.ofertas[j.id];
  if(e.raridadePoderV1){drenarPremioGuardiao(e,j);if(e.ofertas[j.id])return true;}
  if(j.nível<100&&j.fila>0){j.fila--;oferecer(e,j,"nível");}
  return true;
}

export function prepararOfertas(e:EstadoLimiar,f:FonteLimiar,por=480){
  e.fase="ofertas";e.fimEm=e.fluxoV2?0:e.passo+por;e.ofertas={};
  for(const j of e.jogadores) {
    oferecer(e,j,f);
    if(f==="arena"&&!e.fluxoV2&&viva(j))for(let i=0;i<3;i++)aplicarCartaLimiar(e,j,sorteio(e,j,f)[0]);
  }
}

export function iniciarAndar(e:EstadoLimiar,primeiro=false){
  if(e.balanceamentoModoV1&&!primeiro)e.balanceamentoModoV1=prepararBalanceamentoModoWilddraw(e.balanceamentoModoV1.modo,e.andar+1,e.jogadores,e.balanceamentoModoV1,e.stageTimer,e.golpesNoAndar,e.defesaSentinela);
  const terminouGuardião=!primeiro&&e.andar>0&&(e.combateV3&&e.modo==="expedicao"?e.chefeVencido:seráChefe(e));
  const limpo=e.golpesNoAndar===0;
  e.golpesNoAndar=0;
  e.andar++;
  if(e.dificuldadeCapituloV1&&e.modo==="expedicao")e.dificuldadeCapituloV1=calcularDificuldadeCapituloWilddraw(e);
  if(e.provaRelicarioV1)e.provaRelicarioV1=criarProvaRelicarioWilddraw(e.provaRelicarioV1.raiz,e.andar,e.jogadores.length,e.provaRelicarioV1.vencidas);
  if(e.arenaPveV1)prepararArenaPveWilddraw(e.arenaPveV1,e.andar,e.jogadores,e.chefes);
  if(e.missaoCercoV1)e.missaoCercoV1=criarMissaoCercoWilddraw(e.andar,e.sementeTerreno??0,e,e.missaoCercoV1);
  if(e.combateV3){
    if(e.modo==="expedicao"){e.onda=1;e.tempoCapitulo=0;delete e.emboscadaV1;delete e.ultimaEmboscadaV1;delete e.arcoNarrativoFixadoV1;delete e.consequenciaArcoV1;e.subchefeInvocado=undefined;e.chefeInvocado=undefined;e.chefeVencido=undefined;delete e.guardioesPremiadosV1;e.modificadorOnda=undefined;e.ultimaOndaModificada=0;}
    else {e.onda=e.andar;atualizarModificadorOnda(e);}
  }
  const travessiaCerco=Boolean(e.cercoCenariosV1&&!e.sentinela&&terminouGuardião);
  const trocaCenario=!e.fluxoV2||primeiro||e.modo==="expedicao"||e.modo==="objetivos"||travessiaCerco;
  if(e.fluxoV2&&trocaCenario)e.andarCenario=e.andar;
  if(!primeiro&&trocaCenario&&e.combateV3&&!e.tituloEvento&&e.modo==="expedicao"&&e.campoWilddraw)e.qualidadeCampoV2=true;
  if(!primeiro&&(e.modo==="expedicao"||e.modo==="objetivos"||travessiaCerco)&&e.sementeTerreno!==undefined)
    e.bioma=proximoBiomaWilddraw(e.sementeTerreno,e.andar,e.bioma,!e.campoWilddraw);
  e.pulsos=[];e.itens=[];e.monstros=[];e.ofertas={};e.favor=0;
  e.relógio=e.modo==="objetivos"?(objetivoLimiar(e.andar,e.rotaObjetivos?.atual).id==="resistir"?TEMPO_OBJETIVO_LIMIAR:0):e.cercoInfinito?0:e.modo==="surto"?26*60:e.modo==="selo"?(e.provaRelicarioV1?PROVAS_RELICARIO_WILDDRAW[e.provaRelicarioV1.tipo].tempo:19)*60:e.modo==="arena"?(e.arenaPveV1?perfilArenaWilddraw(e.arenaPveV1.dia).tempo:35)*60:0;
  e.timeLimit=e.relógio; e.stageTimer=0;
  if(trocaCenario)e.barreiras=e.andar%3===1?[{x:9,y:6,r:1.18,tipo:"pedra"},{x:19,y:11,r:1.18,tipo:"pedra"}]
    :e.andar%3===2?[{x:19,y:6,r:1.34,tipo:"lago"},{x:9,y:11,r:1.34,tipo:"lago"}]
    :[{x:10,y:7,r:.92,tipo:"pedra"},{x:18,y:7,r:.92,tipo:"pedra"},{x:14,y:12,r:1.18,tipo:"lago"}];
  for(const j of e.jogadores) {
    if(trocaCenario){j.x=14+Math.cos(j.id*Math.PI/4)*3;j.y=12+Math.sin(j.id*Math.PI/4)*1.8;}
    if(j.hp<=0)j.hp=Math.round(j.teto*.46);else if(e.arenaPveV1&&!primeiro)j.hp=Math.min(j.teto,j.hp+j.teto*.65);else if(e.provaRelicarioV1&&!primeiro)j.hp=Math.min(j.teto,j.hp+j.teto*.38);
    j.escudo=Math.min(3,soma(j,"guarda"));if(j.familiarPermanenteV1)j.familiarPermanenteV1.escudoAte=undefined;j.invulnerável=e.passo+75;j.bônusAbate=0;
    j.resgate=0;j.quedouEm=0;j.passoParado=0;j.fila=0;delete j.filaGuardiaoV1;j.estáAndando=false;if(j.armaAtaqueV1)delete j.armaAtaqueV1;if(j.armaTrocaV1)delete j.armaTrocaV1;
    if(seráChefe(e)&&soma(j,"curaChefe")){const hp=j.hp;curar(e,j,j.teto);if(j.hp>hp&&j.cartas.includes("sentinela"))j.sinalCuraColosso=e.passo;}
  }
  if(e.modo==="expedicao"&&e.limite===0&&e.andar>1) {
    // Varia as duas metades da arena sem bloquear as posições iniciais.
    // O sorteio de combate muda a cada tentativa; as posições do terreno não.
    const terreno=e.combateV3&&e.campoWilddraw&&!e.tituloEvento&&e.sementeTerreno!==undefined?rng(sementeDoAndarWilddraw(e.sementeTerreno,e.andar)^0x65fd73b1):undefined;
    e.barreiras=e.barreiras.map(b=>{const x=e.rng(),y=e.rng();return {...b,x:b.x+((terreno?.()??x)-.5)*3,y:clamp(b.y+((terreno?.()??y)-.5)*1.4,4,11)};});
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
  if(!primeiro&&e.ondasTaticasAposAvancoV1&&e.objetivosCapituloV1&&e.modo==="expedicao"&&!e.tituloEvento&&!e.capituloReplay)e.ondasTaticasV1=true;
  if(!primeiro&&e.objetivosBiomaAposAvancoV1&&e.objetivosCapituloV1&&e.modo==="expedicao"&&!e.tituloEvento&&!e.capituloReplay)e.objetivosBiomaV1=true;
  if(e.objetivosCapituloV1&&e.modo==="expedicao"){
    const centro=mapa?.centro??{x:14,y:9};
    const pontos=mapa?.pontos??Array.from({length:240},(_,i)=>({x:2+(i%20)*1.23,y:2+Math.floor(i/20)*1.24}));
    e.objetivoCapitulo=criarObjetivoCapituloWilddraw(e.andar,e.sementeTerreno??0,e.bioma,{centro,pontos,livre:p=>(!mapa||mapa.anda(p.x,p.y,.50))&&!e.barreiras.some(b=>b.tipo==="pedra"&&perto(b,p)<b.r+.50)},e.objetivosBiomaV1);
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
  if(e.arenaPveV1){
    e.fase="ofertas";e.fimEm=0;e.ofertas={};
    const vivos=e.jogadores.filter(viva),permitidos=vivos.map(j=>new Set(poolCartasElegiveisWilddraw(j,0,3,id=>permitePoderLimiar(e,j,id)).map(c=>c.id)));
    const pool=CARTAS_LIMIAR.filter(c=>c.raro<=2&&permitidos.every(p=>p.has(c.id)));
    const r=rng((e.arenaPveV1.dia*104729+e.andar*9176)>>>0),cartas:string[]=[];
    while(pool.length&&cartas.length<3)cartas.push(pool.splice(Math.floor(r()*pool.length),1)[0].id);
    for(const j of vivos){if(cartas.length){e.ofertas[j.id]={id:e.sequência++,fonte:"arena",cartas:[...cartas]};j.índice=0;}}
    if(!cartas.length)entrar(e);
    return;
  }
  if(e.modo==="arena"){prepararOfertas(e,"arena",55);return;}
  const f:FonteLimiar=primeiro||e.andar===1?"abertura":terminouGuardião&&(limpo||e.jogadores.some(j=>soma(j,"chamaGuia")))?"ônus":e.andar%4===1?"vigia":e.andar%4===0?"orvalho":"roleta";
  prepararOfertas(e,f, primeiro||e.andar===1?690:470);
}

export function reforcarCapitulo(e:EstadoLimiar){
  const tempo=e.tempoCapitulo??0,onda=1+Math.floor(tempo/TICKS_ONDA);
  if(onda!==(e.onda??1)&&!e.chefeInvocado){e.onda=onda;delete e.emboscadaV1;if(e.objetivoCapitulo)e.objetivoCapitulo.tema=temaOndaCapituloWilddraw(e.sementeTerreno??0,e.andar,e.bioma,onda);atualizarModificadorOnda(e);for(const j of e.jogadores)if(viva(j))curar(e,j,j.teto*.12); }
  if(!e.subchefeInvocado&&tempo>=TICKS_SUBCHEFE){nascerChefe(e,"subchefe");e.subchefeInvocado=true;}
  if(!e.chefeInvocado&&tempo>=TICKS_CHEFE){nascerChefe(e,"chefe");e.chefeInvocado=true;}
  if(e.chefeInvocado){delete e.emboscadaV1;return;}
  const limite=Math.min(30,4+e.jogadores.length*2+Math.floor(onda*1.2));
  const vivos=e.monstros.filter(m=>m.vida>0).length;
  const emboscada=e.objetivoCapitulo?.tema==="emboscada";
  const intervalo=Math.max(300,Math.floor(((onda<=2?540:750)-onda*32)*(emboscada?.85:1)));
  // Reforços leves quando o campo esvazia, sem exceder o teto da onda.
  const lote=tempo%intervalo===0?2+Math.floor(onda/3)+(emboscada?1:0):
    onda<=2&&tempo%240===0&&vivos<Math.min(limite,1+e.jogadores.length)?1:0;
  if(e.ondasTaticasV1){
    const aviso=e.emboscadaV1;
    if(aviso){
      if(tempo<aviso.chega)return;
      delete e.emboscadaV1;
      // O jogador pode atravessar o aviso: nunca materializar um inimigo junto dele.
      if(limite-vivos>=2&&e.monstros.length<=34&&aviso.pontos.every(p=>seguroEmboscada(e,p))){
        for(const p of aviso.pontos)nascerAleatorio(e,p);
        for(let i=2;i<Math.min(3+Math.floor(onda/3),limite-vivos);i++)nascerAleatorio(e);
      }
      return;
    }
    if(emboscada&&e.ultimaEmboscadaV1!==onda&&lote>=2&&limite-vivos>=2&&tempo+AVISO_EMBOSCADA_TICKS<Math.min(onda*TICKS_ONDA,TICKS_CHEFE)){
      const mapa=mapaDaPartidaWilddraw(e),pontos=mapa?.pontos??Array.from({length:240},(_,i)=>({x:1+(i%20)*26/19,y:1+Math.floor(i/20)*16/11}));
      const plano=planejarEmboscadaWilddraw(onda,tempo,e.sementeTerreno??0,pontos,e.jogadores.filter(viva),p=>seguroEmboscada(e,p));
      if(plano){e.emboscadaV1=plano;e.ultimaEmboscadaV1=onda;return;}
    }
  }
  for(let i=0;i<Math.min(lote,limite-vivos);i++)nascerAleatorio(e);
}

export function entrar(e:EstadoLimiar){
  e.fase="batalha";e.stageTimer=0;
  if(!e.arenaPveV1&&seráChefe(e)){if(e.combateV3)nascerChefe(e,"chefe");else nascer(e,"colosso");}
  if(e.provaRelicarioV1?.tipo==="guardiao"){const guardiao=e.monstros.find(m=>m.classe==="chefe");if(guardiao)e.provaRelicarioV1.alvo=guardiao.id;}
  const n=e.provaRelicarioV1?Math.min(22,e.provaRelicarioV1.meta+1+Math.floor(e.andar/4)):e.arenaPveV1?Math.min(28,3+2*e.jogadores.length+e.andar+perfilArenaWilddraw(e.arenaPveV1.dia).extra):e.balanceamentoModoV1&&e.balanceamentoModoV1.modo!=="relicario"?tamanhoOndaBalanceadaWilddraw(e.balanceamentoModoV1,e.jogadores.length,e.sentinela?fatoresDefesaSentinelaWilddraw(e.defesaSentinela).extraMobs:0):e.sentinela?Math.min(34,4+e.jogadores.length*2+Math.floor(e.andar*1.1)+fatoresDefesaSentinelaWilddraw(e.defesaSentinela).extraMobs):
    e.combateV3&&e.modo==="expedicao"?Math.min(20,3+e.jogadores.length*2):Math.min(28,2+e.jogadores.length*2+e.andar);
  for(let i=0;i<n;i++){
    if(e.provaRelicarioV1)nascerProvaRelicario(e);else if(e.arenaPveV1){
      const classes=perfilArenaWilddraw(e.arenaPveV1.dia).classes,classe=classes[(i+e.andar-1)%classes.length],perfil=perfilClasseWilddraw(classe);
      nascer(e,perfil.tipo,{classe,tipo:perfil.tipo,variante:Math.floor(e.rng()*perfil.variantes)});
    }else if(e.combateV3&&e.modo==="expedicao"&&i>=2+e.jogadores.length)nascer(e,"muda",{classe:"simples",tipo:"muda",variante:varianteFauna(e,"simples",Math.floor(e.rng()*3))});
    else if(e.combateV3)nascerAleatorio(e);else nascer(e,i%5===0?"vigia":i%3===0?"vesper":"muda");
  }
  if(e.arenaPveV1)e.arenaPveV1.entrada=e.monstros.length;
  if(e.missaoCercoV1)comecarMissaoCercoWilddraw(e.missaoCercoV1,e.monstros.length);
  for(const j of e.jogadores)if(soma(j,"lâminaInicial"))campo(e,j,2.25,.73,[],j,0,0,0,j.cartas.includes("triagem")?EFEITO_GUARDA_ENTRADA:0,undefined,["lâminaInicial"]);
}

export function mover(e:EstadoLimiar,p:Ponto,dx:number,dy:number,r=.31){
  const x=clamp(p.x+dx,r,LARGURA_LIMIAR-r),y=clamp(p.y+dy,r,ALTURA_LIMIAR-r);
  const mapa=mapaDaPartidaWilddraw(e);
  const toca=(a:number,b:number)=>(mapa&&!mapa.anda(a,b,Math.min(r,.26)))||obstaculosDestrutiveisWilddraw(e).some(o=>o.tipo==="pedra"&&perto(o,{x:a,y:b})<o.r+r);
  if(!toca(x,p.y))p.x=x;
  if(!toca(p.x,y))p.y=y;
}

export function campo(e:EstadoLimiar,j:JogadorLimiar,r:number,f:number,el:Elemento[],p:Ponto=j,visualExtra=0,orbitaVisual=0,laminaVisual=0,efeitoVisual=0,familiar?:{tipo:number;indice:number},fonteVfx:readonly (keyof Atributos)[]=[]){
  if(!j.bot)for(const o of urnasAtivasWilddraw(e))if(perto(o,p)<=r)danificarUrna(e,o,potênciaLimiar(j,e.passo,false)*f,j.id,undefined,el);
  const estrutura=estruturaAtivaWilddraw(e);if(!j.bot&&estrutura&&perto(estrutura,p)<=r+estrutura.r)danificarEstrutura(e,estrutura,potênciaLimiar(j,e.passo,false)*f,j.id,undefined,el);
  const lamina=tipoLaminaVooWilddraw(visualExtra,efeitoVisual,laminaVisual),alvosLamina:Ponto[]=[];let danoCampo=0;
  for(const m of e.monstros)if(m.vida>0&&perto(m,p)<=r){
    const antes=m.vida;
    atingir(e,j,m,potênciaLimiar(j,e.passo,false)*f,el,false,lamina&&!familiar?"lamina":"outro");
    danoCampo+=Math.max(0,antes-Math.max(0,m.vida));
    // Pontos registrados apenas para alvos realmente atingidos pelo laço de área.
    if(lamina&&m.vida<antes&&alvosLamina.length<9)alvosLamina.push({x:Math.round(m.x*100)/100,y:Math.round(m.y*100)/100});
  }
  const destaqueVfx=e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)&&!j.bot?criarDestaqueVfxWilddraw(danoCampo,raridadeFonteVfxWilddraw(j.cartas,fonteVfx),el[0]):undefined;
  e.eventos.push({tipo:"impacto",x:p.x,y:p.y,el:el[0],r,...(destaqueVfx?{destaqueVfx,destaqueVfxMapa:chaveMapaDestaqueVfxWilddraw(e)}:{}),visual:visualPulsoWilddraw(j.cartas)|visualExtra,orbitaVisual:orbitaVisual||undefined,laminaVisual:laminaVisual||undefined,laminaElementos:laminaVisual?el:undefined,efeitoVisual:efeitoVisual||undefined,
    ...(lamina?{dono:j.id,deX:j.x,deY:j.y,alvosLamina}:{}),...(familiar?{dono:j.id,deX:j.x,deY:j.y,familiarVisual:familiar.tipo,familiarIndice:familiar.indice,familiarPasso:e.passo}:{})});
}

export function especialEquipadoLimiar(e:EstadoLimiar,j:JogadorLimiar):EspecialPublicoWilddraw|undefined{
  if(!e.especialEquipamentoV1||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||j.bot)return;
  const eq=(j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1;
  const id=eq?.vaga===j.id?especialDoAmuletoWilddraw(eq.aparencia.amuleto):undefined;
  if(id)return {id,prontoEm:j.especialRecargaV1??0};
}

export function usarEspecialEquipamento(e:EstadoLimiar,j:JogadorLimiar){
  const p=especialEquipadoLimiar(e,j);if(!p||e.passo<p.prontoEm||!viva(j)||e.fase!=="batalha"||e.ofertas[j.id])return;
  const perfil=ESPECIAIS_EQUIPAMENTO_WILDDRAW[p.id];
  if(perfil.tipo==="cura"){const apoiou=curarApoioWilddraw(e,j,j.teto*.20);if(j.hp>=j.teto&&!apoiou)return;curar(e,j,j.teto*.20);}
  else if(perfil.tipo==="guarda"){const apoiou=protegerApoioWilddraw(e,j);if(j.escudo>0&&!apoiou)return;if(j.escudo===0){j.escudo=1;j.sinalEscudo=e.passo;}}
  else {if(!e.monstros.some(m=>m.vida>0&&perto(m,j)<=2.7))return;campo(e,j,2.7,1.65,["gelo"],j);}
  j.especialRecargaV1=e.passo+perfil.recarga;nota(e,j,perfil.nome,j.id);
}

export function ferir(e:EstadoLimiar,j:JogadorLimiar,valor:number,dono?:JogadorLimiar,elementalOuAmbiente=false,golpe?:GolpeTipadoWilddraw,fonte?:Ponto,motivoVisual?:MotivoDerrotaWilddraw){
  if(!viva(j)||j.invulnerável>e.passo)return;
  if(e.rng()<chanceEsquivaLimiar(j)){if(j.cartas.includes("colibri"))j.sinalEsquiva=e.passo;if(j.cartas.includes("dado"))j.sinalFortuna=e.passo;return;}
  if(j.escudo>0){j.escudo--;if(j.familiarPermanenteV1?.escudoAte)j.familiarPermanenteV1.escudoAte=undefined;j.sinalEscudo=e.passo;j.invulnerável=e.passo+22;nota(e,j,"Escudo",j.id);return;}
  valor=danoAposEquipamentoWilddraw(j,valor,elementalOuAmbiente,{modo:e.modo,ranqueado:!e.combateV3,evento:!!e.tituloEvento,combateV3:!!e.combateV3,defesaTipadaV1:e.defesaTipadaV1,equilibrioLivreV1:e.equilibrioLivreV1},golpe);e.golpesNoAndar++;const antes=j.hp;j.hp=Math.max(0,j.hp-valor);j.golpeAté=e.passo+250;if(antes>j.hp&&e.eventos.length<80)nota(e,j,String(Math.max(1,Math.round(antes-j.hp))),j.id,"recebido");
  j.invulnerável=e.passo+Math.min(130,37+soma(j,"breve")*39);if(j.cartas.includes("refúgio"))j.sedaAte=j.invulnerável;
  if(viva(j)&&soma(j,"lâminaResposta"))campo(e,j,2.7,1.7,[],j,0,0,0,j.cartas.includes("lferido")?EFEITO_LAMINA_RESPOSTA:0,undefined,["lâminaResposta"]);
  if(j.hp===0&&j.revives>0){j.revives--;if(j.cartas.includes("retorno"))j.sinalRetorno=e.passo;j.hp=j.teto;j.invulnerável=e.passo+150;nota(e,j,"De volta ao Limiar",j.id,"cura");}
  else if(j.hp===0){j.quedouEm=e.passo;j.resgate=0;e.eventos.push({tipo:"queda",x:j.x,y:j.y,dono:j.id,...(e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)?{derrotaVisual:criarDerrotaVisualWilddraw(j.id,motivoVisual??motivoGolpeDerrotaWilddraw(golpe,elementalOuAmbiente),j.x-(fonte??dono??j).x,j.y-(fonte??dono??j).y)}:{})});if(dono){dono.pontos+=175;dono.abates++;}}
}
