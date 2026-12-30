import { type EstadoLimiar, type JogadorLimiar, type Ponto, type Pulso, type MonstroLimiar } from "./tiposEstadoLimiarWilddraw.ts";
import { type OrigemLootWilddraw, itemDeLootWilddraw } from "../../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import { modoLootLimiar, coopSaqueIndividual, potênciaLimiar, raioM, atingir, danificarUrna, danificarEstrutura, nascer, varianteFauna } from "./motorLimiarCriaturasWilddraw.ts";
import { viva, perto, nota, curar, soma, chanceCriticoLimiar, LARGURA_LIMIAR, ALTURA_LIMIAR, clamp } from "./motorLimiarBaseWilddraw.ts";
import { visualPulsoWilddraw } from "../../components/games/jogos/limiar/poderQuartzoWilddraw.ts";
import { familiarPermanenteWilddraw } from "../../components/games/jogos/limiar/catalogoFamiliaresPermanentesWilddraw.ts";
import { posicaoFamiliarPermanenteWilddraw, fatorFamiliarPermanenteWilddraw, intervaloFamiliarPermanenteWilddraw } from "../../components/games/jogos/limiar/familiarPermanentePartidaWilddraw.ts";
import { mover, cadênciaLimiar, campo, ferir, curarApoioWilddraw, protegerApoioWilddraw, iniciarAndar } from "./motorLimiarPreparacaoWilddraw.ts";
import { type ArmaFantasiaWilddraw, armaFantasiaValida, perfilArmaWilddraw } from "../../components/games/jogos/limiar/catalogoArmasFantasiaWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { caminhoCorporalLivre } from "../../components/games/jogos/limiar/alcanceCorporalWilddraw.ts";
import { obstaculosDestrutiveisWilddraw, estruturaAtivaWilddraw } from "./destruicaoWilddraw.ts";
import { fatoresClimaWilddraw } from "./climaWilddraw.ts";
import { intensidadeHorizonte } from "../../components/games/jogos/limiar/poderHorizonteWilddraw.ts";
import { VISUAL_HALO } from "../../components/games/jogos/limiar/poderHaloWilddraw.ts";
import { motivoArmaDerrotaWilddraw, motivoGolpeDerrotaWilddraw } from "../../components/games/jogos/limiar/derrotaVisualWilddraw.ts";
import { criarDestaqueVfxWilddraw, chaveMapaDestaqueVfxWilddraw } from "../../components/games/jogos/limiar/destaquesVfxWilddraw.ts";
import { registrarArmaConquistaWilddraw, registrarDesafioConquistaWilddraw } from "../../components/games/jogos/limiar/conquistasCombateWilddraw.ts";
import { urnasAtivasWilddraw } from "./objetosBiomaWilddraw.ts";
import { ecoDaRajada } from "../../components/games/jogos/limiar/poderEcoWilddraw.ts";
import { lequeDaRajada } from "../../components/games/jogos/limiar/poderLequeWilddraw.ts";
import { frenteDaRajada } from "../../components/games/jogos/limiar/poderParPontasWilddraw.ts";
import { costasDaRajada } from "../../components/games/jogos/limiar/poderReflexoCostasWilddraw.ts";
import { cometaDaRajada } from "../../components/games/jogos/limiar/poderCometaWilddraw.ts";
import { perfuranteDaRajada } from "../../components/games/jogos/limiar/poderPerfuranteWilddraw.ts";
import { espiralDaDistancia } from "../../components/games/jogos/limiar/poderEspiralCurtaWilddraw.ts";
import { ELEMENTOS, CARTA_LIMIAR } from "./cartasLimiar.ts";
import { VISUAL_PEDRAS } from "../../components/games/jogos/limiar/poderPedrasWilddraw.ts";
import { VISUAL_CHUVA } from "../../components/games/jogos/limiar/poderChuvaWilddraw.ts";
import { visualLaminaWilddraw } from "../../components/games/jogos/limiar/visuaisLaminaWilddraw.ts";
import { EFEITO_LAMINA_FENDA } from "../../components/games/jogos/limiar/poderLaminaFendaWilddraw.ts";
import { ferirEstruturaSentinelaWilddraw, atingeEstruturaSentinelaWilddraw } from "./defesaSentinelaWilddraw.ts";
import { EFEITO_PAREDES_VIVAS } from "../../components/games/jogos/limiar/poderParedesVivasWilddraw.ts";
import { PODER_FENDA, VISUAL_FENDA_PEDRA } from "../../components/games/jogos/limiar/poderFendaWilddraw.ts";
import { golpeProjetilWilddraw, golpeCorporalWilddraw } from "../../components/games/jogos/limiar/defesaTipadaWilddraw.ts";
import { type ImpactoFlechaWilddraw, criarImpactoFlechaWilddraw, recuoFlechaWilddraw } from "./impactoFlechaWilddraw.ts";
import { EFEITO_FRAGMENTO_CADENTE } from "../../components/games/jogos/limiar/poderFragmentoCadenteWilddraw.ts";
import { EFEITO_LAMINA_COLHEITA } from "../../components/games/jogos/limiar/poderLaminaColheitaWilddraw.ts";
import { ramoDoContato } from "../../components/games/jogos/limiar/poderRamoWilddraw.ts";
import { VISUAL_FIOS } from "../../components/games/jogos/limiar/poderFiosWilddraw.ts";
import { VISUAL_ANISTIA } from "../../components/games/jogos/limiar/poderAnistiaWilddraw.ts";
import { EFEITO_ELIXIR_ESTILHACOS } from "../../components/games/jogos/limiar/poderElixirEstilhacosWilddraw.ts";
import { EFEITO_ELIXIR_RUBRO } from "../../components/games/jogos/limiar/poderElixirRubroWilddraw.ts";
import { EFEITO_ELIXIR_DOURADO } from "../../components/games/jogos/limiar/poderElixirDouradoWilddraw.ts";
import { EFEITO_ELIXIR_VIOLETA } from "../../components/games/jogos/limiar/poderElixirVioletaWilddraw.ts";
import { EFEITO_ELIXIR_POLAR } from "../../components/games/jogos/limiar/poderElixirPolarWilddraw.ts";
import { type IdRotaObjetivoWilddraw, confirmarRotaObjetivosWilddraw } from "./rotaObjetivosWilddraw.ts";
import { avancarAcontecimentoWilddraw, PERFIS_ACONTECIMENTO_WILDDRAW } from "./acontecimentoWilddraw.ts";
import { perfilClasseWilddraw } from "./combateWilddraw.ts";
import { type AtaqueInimigoWilddraw } from "./ataquesInimigosWilddraw.ts";
import { type GolpeSubchefeWilddraw, type EspecialSubchefeWilddraw, areasEspecialSubchefeWilddraw, direcoesRajadaSubchefeWilddraw, acertouEspecialSubchefeWilddraw } from "./subchefesWilddraw.ts";
import { codigoProjetilMobWilddraw } from "../../components/games/jogos/limiar/projeteisMobWilddraw.ts";

export type EquipamentoNoChaoLimiar=EstadoLimiar["itens"][number] & {tipo:"equipamento";origemLoot:OrigemLootWilddraw;fichaLoot:string;donoSaque:number};

export function equipamentosColetaveisLimiar(e:EstadoLimiar,dono:number,conta:number):EquipamentoNoChaoLimiar[]{
  const j=e.jogadores.find(j=>j.id===dono);
  if(!modoLootLimiar(e)||e.lootVaga!==dono||e.lootConta!==conta||!j||!viva(j)||j.bot||e.fase!=="batalha"||Object.keys(e.ofertas).length)return [];
  return e.itens.filter((i):i is EquipamentoNoChaoLimiar=>i.tipo==="equipamento"&&i.donoSaque===dono&&!!i.origemLoot&&i.origemLoot.partida===e.idPartidaSaldo&&i.origemLoot.vaga===dono&&i.origemLoot.capitulo===e.andar&&i.origemLoot.bioma===e.bioma&&i.fichaLoot===itemDeLootWilddraw(i.origemLoot)?.id&&!!i.fichaLoot&&e.passo>= (i.coletarApos??Infinity)&&i.até>e.passo&&perto(i,j)<=.80);
}

export function confirmarColetaEquipamentoLimiar(e:EstadoLimiar,id:number,dono:number,conta:number){
  if(!equipamentosColetaveisLimiar(e,dono,conta).some(i=>i.id===id))return false;
  e.itens=e.itens.filter(i=>i.id!==id);return true;
}

export const ehSaque=(item:EstadoLimiar["itens"][number])=>item.tipo==="moeda"||item.tipo==="diamante";

export function donoSaqueElegivel(e:EstadoLimiar,i:EstadoLimiar["itens"][number],liquidar=false){
  return e.jogadores.find(j=>j.id===i.donoSaque&&!j.bot&&(liquidar||viva(j)&&!j.controleTemporarioV1));
}

export function recolherSaque(e:EstadoLimiar,j:JogadorLimiar,i:EstadoLimiar["itens"][number]){
  const quantidade=i.quantidade??1;
  if(i.tipo==="moeda")j.moedas=(j.moedas??0)+quantidade;else j.diamantes=(j.diamantes??0)+quantidade;
  nota(e,j,"+"+quantidade+(i.tipo==="moeda"?" ouro":" diamantes"),j.id,"recurso");
}

export function recolherRestante(e:EstadoLimiar){
  for(const i of e.itens.filter(ehSaque)){const j=coopSaqueIndividual(e)&&i.donoSaque!==undefined?donoSaqueElegivel(e,i,true):e.jogadores.filter(viva).sort((a,b)=>perto(a,i)-perto(b,i))[0];if(j)recolherSaque(e,j,i);}
  e.itens=e.itens.filter(i=>!ehSaque(i));
}

export function pulso(e:EstadoLimiar,p:Ponto,dono:number,ang:number,dano:number,í=false,opt:Partial<Pulso>={}){
  if(e.pulsos.length>=315)return;
  const v=í?.115:.33;
  e.pulsos.push({id:e.sequência++,x:p.x,y:p.y,sx:p.x,sy:p.y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,dono,dano,t:í?150:95,inimigo:í,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],visual:dono>=0?visualPulsoWilddraw(e.jogadores[dono]?.cartas??[]):0,r:í?.14:.105,...opt});
}

export function agirFamiliarPermanente(e:EstadoLimiar,j:JogadorLimiar,alvo?:MonstroLimiar){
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

export function alcanceCorpoJogadorLivre(e:EstadoLimiar,j:JogadorLimiar,p:Ponto){const m=mapaDaPartidaWilddraw(e);return caminhoCorporalLivre(j,p,m?(x,y)=>m.anda(x,y,.12):undefined,obstaculosDestrutiveisWilddraw(e,p));}

export function intervaloArmaLimiar(e:EstadoLimiar,j:JogadorLimiar){
 const arma=armaAtivaLimiar(e,j),p=perfilArmaWilddraw(arma),carregou=soma(j,"carregar")||soma(j,"feixe")||soma(j,"anel");
 return Math.max(arma==="arco"?0:6,Math.round((cadênciaLimiar(j,e.passo)+(carregou?9:0)+(j.estáAndando&&!soma(j,"autônomo")?6:0))*fatoresClimaWilddraw(e,j).cadencia*p.intervalo));
}

export function ataque(e:EstadoLimiar,j:JogadorLimiar,alvo:Ponto){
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
  if(soma(j,"anel"))campo(e,j,2.7+soma(j,"feixe")*.36,.42,j.infusões,j,j.cartas.includes("eclipse")?VISUAL_HALO:0,0,0,0,undefined,["anel"]);
  if(perfil.classe==="corpo a corpo"){
    const direcao=(P:Ponto)=>Math.cos(ângulo)*(P.x-j.x)+Math.sin(ângulo)*(P.y-j.y);
    const frente=e.monstros.filter(m=>m.vida>0&&perto(j,m)<=alcance&&direcao(m)>=perto(j,m)*.32&&alcanceCorpoJogadorLivre(e,j,m)).sort((a,b)=>perto(a,j)-perto(b,j));
    const limite=perfil.duasMaos?3:arma==="adaga"?1:2;
    for(const m of frente.slice(0,limite+Math.min(3,soma(j,"frente")))){const crit=e.rng()<chanceCriticoLimiar(j,e.passo),antes=m.vida;atingir(e,j,m,base*(carregou?1.45:1),j.infusões,crit,"outro",motivoArmaDerrotaWilddraw(arma,j.infusões));const efetivo=Math.max(0,antes-Math.max(0,m.vida)),visualNovo=e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)&&!j.bot,destaqueVfx=visualNovo&&m.vida>0&&(m.classe==="chefe"||m.classe==="subchefe")&&(crit||efetivo>=45)?criarDestaqueVfxWilddraw(efetivo,2,j.infusões[0]):undefined;registrarArmaConquistaWilddraw(e,j,arma,efetivo);e.eventos.push({tipo:"impacto",x:m.x,y:m.y,r:.62,el:j.infusões[0],dono:j.id,golpeArma:arma,deX:j.x,deY:j.y,...(visualNovo?{danoContatoArma:efetivo}:{}),...(destaqueVfx?{destaqueVfx,destaqueVfxMapa:chaveMapaDestaqueVfxWilddraw(e)}:{}),...(crit?{criticoVisual:true,impactoCritico:visualNovo?efetivo:base}:{} )});}
    for(const o of urnasAtivasWilddraw(e))if(perto(j,o)<=alcance&&direcao(o)>=perto(j,o)*.32&&alcanceCorpoJogadorLivre(e,j,o))danificarUrna(e,o,base,j.id,arma,j.infusões);
    const estrutura=estruturaAtivaWilddraw(e);if(estrutura&&!j.bot&&perto(j,estrutura)<=alcance&&direcao(estrutura)>=perto(j,estrutura)*.32&&alcanceCorpoJogadorLivre(e,j,estrutura))danificarEstrutura(e,estrutura,base,j.id,arma,j.infusões);
  }else for(const o of opções) pulso(e,j,j.id,ângulo+o,base*(carregou?1.45:1),false,{
    ...(e.impactoFlechaV1&&!j.bot&&(arma==="arco"||arma==="besta")?{flechaContatoV1:true as const}:{}),
    ...(arma!=="arco"?{armaV1:arma,vx:Math.cos(ângulo+o)*.33*perfil.velocidade,vy:Math.sin(ângulo+o)*.33*perfil.velocidade,t:Math.ceil(alcance/(.33*perfil.velocidade))+3}:{}),

    visual:visualPulsoWilddraw(j.cartas)|ecoDaRajada(soma(j,"rajada"),o)|lequeDaRajada(j.cartas,o)|frenteDaRajada(j.cartas,o)|costasDaRajada(j.cartas,o)|cometaDaRajada(j.cartas,!!carregou)|perfuranteDaRajada(j.cartas)|espiralDaDistancia(j.cartas,d),fura:Math.min(9,soma(j,"perfurar")+soma(j,"feixe")),paredes:Math.min(50,soma(j,"parede")),saltos:Math.min(5,soma(j,"ricochete")),dividir:!!soma(j,"dividir"),quer:!!soma(j,"guiada"),elementos:[...j.infusões],r:carregou?.19:.11,
  });
  if(soma(j,"meteoroAcerto")>e.rng())campo(e,j,soma(j,"meteoroDuplo")?2.2:1.72,.69,[ELEMENTOS[e.rng()*4|0]],alvo,(j.cartas.includes("tresceu")?VISUAL_PEDRAS:0)|(j.cartas.includes("chuva")?VISUAL_CHUVA:0),0,0,0,undefined,["meteoroAcerto","meteoroDuplo"]);
  if(soma(j,"lâminaAcerto")>e.rng())campo(e,j,1.85,.42,soma(j,"lâminaElemento")?j.infusões:[],alvo,0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],false),j.cartas.includes("lacerto")?EFEITO_LAMINA_FENDA:0,undefined,["lâminaAcerto"]);
  j.cdPulso=arma!=="arco"&&j.armaAtaqueV1?.arma===arma?Math.max(e.passo+1,j.armaAtaqueV1.fim):e.passo+intervaloArmaLimiar(e,j);j.sinal=e.passo;
  e.eventos.push({tipo:"pulso",x:j.x,y:j.y,dono:j.id});
}

export function danoEstruturaSentinela(e:EstadoLimiar,valor:number){
  const d=e.defesaSentinela;if(!d)return;const estavaDePe=d.integridade>0,dano=ferirEstruturaSentinelaWilddraw(d,valor,e.passo);if(estavaDePe&&d.integridade<=0){d.evento="regular";d.escudo=0;for(const j of e.jogadores)if(viva(j))j.invulnerável=Math.max(j.invulnerável,e.passo+48);nota(e,d,"Torre caída - defenda no chão",undefined,"perigo");}
  if(dano&&e.eventos.length<80)nota(e,d,"Torre -"+dano,undefined,"perigo");
}

export function simularPulsos(e:EstadoLimiar){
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
      if(h){ferir(e,h,b.dano,undefined,b.elementos.length>0,e.defesaTipadaV1?golpeProjetilWilddraw(b.projetilMob):undefined,{x:h.x-b.vx,y:h.y-b.vy},b.elementos[0]??motivoGolpeDerrotaWilddraw(golpeProjetilWilddraw(b.projetilMob)));b.t=0;}
    }
    if(b.inimigo)continue;
    const m=e.monstros.find(x=>x.vida>0&&!b.acertou.includes(x.id)&&perto(x,b)<raioM(x)+b.r);
    if(!m){const o=e.jogadores[b.dono]&&!e.jogadores[b.dono].bot?urnasAtivasWilddraw(e).find(o=>perto(o,b)<.41+b.r):undefined;if(o){danificarUrna(e,o,b.dano,b.dono,b.armaV1??(b.familiarPermanente?undefined:"arco"),b.elementos);b.t=0;}continue;}
    b.acertou.push(m.id);
    const contatoX=m.x,contatoY=m.y;let contatoFlecha:ImpactoFlechaWilddraw|undefined;
    const j=e.jogadores[b.dono];let criticoVisual=false,impactoCritico:number|undefined,danoContatoArma:number|undefined;
    if(b.familiarPermanente){
      if(j&&e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&j.familiarPermanenteV1?.id===b.familiarPermanente)atingir(e,j,m,b.dano,b.elementos,false);
      e.eventos.push({tipo:"impacto",x:m.x,y:m.y,el:b.elementos[0],r:.35,dono:b.dono,familiarPermanente:b.familiarPermanente,familiarPermanenteFase:"impacto",deX:b.sx,deY:b.sy});
      b.t=0;continue;
    }
    if(j){const antes=m.vida,crit=e.rng()<chanceCriticoLimiar(j,e.passo);criticoVisual=crit&&j.cartas.includes("asa");atingir(e,j,m,b.dano,b.elementos,crit,"projetil",motivoArmaDerrotaWilddraw(b.armaV1??"arco",b.elementos));if(e.combateV3&&crit)impactoCritico=Math.max(0,antes-Math.max(0,m.vida))||undefined;if(e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)&&!j.bot)danoContatoArma=Math.max(0,antes-Math.max(0,m.vida));
      if(b.armaV1||b.flechaContatoV1)registrarArmaConquistaWilddraw(e,j,b.armaV1??"arco",Math.max(0,antes-Math.max(0,m.vida)));
      if(e.impactoFlechaV1&&b.flechaContatoV1&&!j.bot){contatoFlecha=criarImpactoFlechaWilddraw(e.passo,b.vx,b.vy,Math.max(0,antes-Math.max(0,m.vida)),m.max,crit);if(contatoFlecha&&m.vida>0){const anterior=m.impactoFlechaV1; if(!anterior||e.passo-anterior.inicio>=6){const r=recuoFlechaWilddraw(contatoFlecha,m.classe,m.tipo);if(r>0)mover(e,m,contatoFlecha.dx*r,contatoFlecha.dy*r,raioM(m));m.impactoFlechaV1=contatoFlecha;}}}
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
          if(alvo)campo(e,j,1.85,.80,[elemento],alvo,0,0,0,j.cartas.includes("quedaabate")?EFEITO_FRAGMENTO_CADENTE:0,undefined,["meteoroAbate"]);
        }
        if(soma(j,"lâminaAbate")>e.rng())campo(e,j,1.35,.55,soma(j,"lâminaElemento")?j.infusões:[],m,0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],false),j.cartas.includes("labate")?EFEITO_LAMINA_COLHEITA:0,undefined,["lâminaAbate"]);
      }
    }
    const destaqueVfx=danoContatoArma!==undefined&&m.vida>0&&(m.classe==="chefe"||m.classe==="subchefe")&&(!!impactoCritico||danoContatoArma>=45)?criarDestaqueVfxWilddraw(danoContatoArma,2,b.elementos[0]):undefined;
    e.eventos.push({tipo:"impacto",x:contatoX,y:contatoY,el:b.elementos[0],r:.40,...(contatoFlecha?{impactoFlechaV1:contatoFlecha,dono:b.dono}:{}),...(destaqueVfx?{destaqueVfx,destaqueVfxMapa:chaveMapaDestaqueVfxWilddraw(e)}:{}),visual:b.visual,criticoVisual:criticoVisual||undefined,...(danoContatoArma!==undefined?{danoContatoArma}:{}),...(impactoCritico?{impactoCritico,dono:b.dono}:{})});
    if(b.dividir){b.dividir=false;const a=Math.atan2(b.vy,b.vx);for(const q of [-.52,.52])pulso(e,b,b.dono,a+q,b.dano*.33,false,{acertou:[...b.acertou],elementos:[...b.elementos],t:21,visual:visualPulsoWilddraw(j?.cartas??[])|ramoDoContato(j?.cartas??[])});}
    const s=b.saltos>0?e.monstros.find(q=>q.vida>0&&!b.acertou.includes(q.id)&&perto(q,m)<4):undefined;
    if(s){if(j?.cartas.includes("reflete")&&e.eventos.length<80)e.eventos.push({tipo:"impacto",x:s.x,y:s.y,deX:m.x,deY:m.y,r:.25,visual:VISUAL_FIOS});b.saltos--;const d=Math.max(.01,perto(s,b));b.vx=(s.x-b.x)/d*.34;b.vy=(s.y-b.y)/d*.34;b.dano*=.7;}
    else if(b.fura>0)b.fura--;
    else b.t=0;
  }
  e.pulsos=e.pulsos.filter(b=>b.t>0);
}

export function consome(e:EstadoLimiar,j:JogadorLimiar,item:"coração"|"elixir"){
  if(item==="coração"){
    const antesCura=j.hp;const n=j.teto*(.22+soma(j,"coraçãoCura"));curar(e,j,n);curarApoioWilddraw(e,j,n);if(j.cartas.includes("recipiente")&&j.hp-antesCura>j.teto*.22+.001)j.sinalVaso=e.passo;
    if(soma(j,"coraçãoVida")){const n=Math.round(100*soma(j,"coraçãoVida")),antes=j.teto;j.teto=e.equilibrioLivreV1&&!j.bot?j.teto+n:Math.min(850,j.teto+n);curar(e,j,n);if(j.teto>antes&&j.cartas.includes("nutre"))j.sinalNutre=e.passo;}
    if(soma(j,"coraçãoDano")){const antes=soma(j,"força");j.a.força=e.equilibrioLivreV1&&!j.bot?antes+soma(j,"coraçãoDano"):Math.min(3,antes+soma(j,"coraçãoDano"));if(j.a.força>antes&&j.cartas.includes("coleciona")){j.sinalAmbar=e.passo;j.cargasAmbar=(j.cargasAmbar??0)+1;}}
    return;
  }
  curar(e,j,j.teto*.08);curarApoioWilddraw(e,j,j.teto*.08);
  if(soma(j,"poçãoEscudo")){protegerApoioWilddraw(e,j);j.invulnerável=e.passo+120;if(j.cartas.includes("frascos"))j.estaseAte=j.invulnerável;}
  if(soma(j,"poçãoFrenesi"))j.frenesi=e.passo+360;
  if(soma(j,"poçãoLimpa")){e.pulsos=e.pulsos.filter(p=>!p.inimigo);campo(e,j,4,1.2,[],j,j.cartas.includes("limpa")?VISUAL_ANISTIA:0,0,0,0,undefined,["poçãoLimpa"]);}
  if(soma(j,"poçãoLâmina"))campo(e,j,3.2,1.25,soma(j,"lâminaElemento")?j.infusões:[],j,0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],false),j.cartas.includes("lpoção")?EFEITO_ELIXIR_ESTILHACOS:0,undefined,["poçãoLâmina"]);
  for(const el of j.elixires)campo(e,j,2.45,1.15,[el],j,0,0,0,el==="brasa"&&j.cartas.includes("tbrasa")?EFEITO_ELIXIR_RUBRO:el==="faísca"&&j.cartas.includes("traio")?EFEITO_ELIXIR_DOURADO:el==="névoa"&&j.cartas.includes("tveneno")?EFEITO_ELIXIR_VIOLETA:el==="gelo"&&j.cartas.includes("tgelo")?EFEITO_ELIXIR_POLAR:0);
}

export function escolherRotaLimiar(e:EstadoLimiar,id:IdRotaObjetivoWilddraw,autor:number){
  if(e.fase!=="ofertas"||!e.rotaObjetivos||!e.jogadores.some(j=>j.id===autor&&viva(j))||!confirmarRotaObjetivosWilddraw(e.rotaObjetivos,id,autor))return false;
  iniciarAndar(e);return true;
}

export function cartaDoBotLimiar(e:EstadoLimiar,j:JogadorLimiar,cartas:string[]){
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

export function aplicarAcontecimentoWilddraw(e:EstadoLimiar){
  const acao=avancarAcontecimentoWilddraw(e);if(!acao)return;const a=acao.evento,p=PERFIS_ACONTECIMENTO_WILDDRAW[e.bioma],j=e.jogadores.find(j=>j.id===a.ator&&!j.bot);if(!p)return;
  if(acao.tipo==="aviso"){for(const k of e.jogadores)if(viva(k)&&!k.bot)nota(e,k,"Opcional: "+p[a.tipo],k.id);return;}
  if(acao.tipo==="expirou"){if(j)nota(e,j,"Acontecimento encerrado · sem penalidade",j.id);return;}
  if(acao.tipo==="invocar"){const antes=e.monstros.length,perfil=perfilClasseWilddraw("elite");nascer(e,perfil.tipo,{classe:"elite",tipo:perfil.tipo,variante:0});const m=e.monstros[antes];if(m){a.alvo=m.id;nota(e,m,p.cacada,j?.id);}else{a.fase="expirado";if(j)nota(e,j,"Caçada indisponível · sem penalidade",j.id);}return;}
  if(acao.tipo==="aceito"){if(j)nota(e,j,a.tipo==="mercador"?"Proteja o viajante por 3s":"Fique na área durante 3s",j.id);return;}
  if(acao.tipo==="premio"&&j){registrarDesafioConquistaWilddraw(e,j,a.tipo,a.onda!==undefined);if(a.premio){j.moedas=(j.moedas??0)+a.premio;nota(e,j,"Evento concluído · +"+a.premio+" ouro",j.id,"objetivo");if(e.itens.filter(i=>i.tipo==="coração"||i.tipo==="elixir").length<13)e.itens.push({id:e.sequência++,x:j.x,y:j.y,tipo:a.tipo==="mercador"?"elixir":"coração",até:e.passo+780});}else nota(e,j,"Evento concluído",j.id,"objetivo");}
}

export function executarGolpeEspecialLimiar(e:EstadoLimiar,m:MonstroLimiar,a:AtaqueInimigoWilddraw,g:GolpeSubchefeWilddraw,especial:Pick<EspecialSubchefeWilddraw,"origem"|"alvo"|"reforco">,escalaDano:number){
  const areas=areasEspecialSubchefeWilddraw(g,especial,a.dx,a.dy);
        if(g.forma==="rajada"){
          const projetilMob=codigoProjetilMobWilddraw(e.bioma,m);
          for(const ang of direcoesRajadaSubchefeWilddraw(g,Math.atan2(a.dy,a.dx)))pulso(e,m,-1,ang,g.dano*escalaDano,true,{projetilMob,t:Math.ceil(g.r/.115),r:.14});
        }else{
          const fonte=g.forma==="anel"||g.forma==="corte"||g.forma==="trilho"?especial.origem:especial.alvo;
          const tipado=g.elemento?{elemento:g.elemento}:golpeCorporalWilddraw(e.bioma,m);
          for(const j of e.jogadores)if(viva(j)&&acertouEspecialSubchefeWilddraw(areas,j)){
            const hp=j.hp;ferir(e,j,g.dano*escalaDano,undefined,!!g.elemento,e.defesaTipadaV1?tipado:undefined,fonte,motivoGolpeDerrotaWilddraw(tipado,!!g.elemento));
            if(j.hp<hp&&viva(j)&&(g.efeito==="repelir"||g.efeito==="atrair")){
              const d=Math.max(.05,perto(j,fonte)),f=g.efeito==="repelir"?1:-1;
              for(let k=0;k<4;k++)mover(e,j,(j.x-fonte.x)/d*f*.21,(j.y-fonte.y)/d*f*.21);
            }
          }
          e.eventos.push({tipo:"impacto",x:fonte.x,y:fonte.y,r:Math.min(2.3,g.r),el:g.elemento});
        }
        if(g.efeito==="reforco"&&especial.reforco&&e.monstros.length<=20){
          for(let k=0;k<Math.min(2,e.jogadores.length);k++)nascer(e,"muda",{classe:"simples",tipo:"muda",variante:varianteFauna(e,"simples",Math.floor(e.rng()*3))});
        }
}
