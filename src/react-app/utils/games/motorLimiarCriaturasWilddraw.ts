import { type EstadoLimiar, type MonstroLimiar, type Ponto, type JogadorLimiar, type FonteLimiar } from "./tiposEstadoLimiarWilddraw.ts";
import { sortearInimigoWilddraw, TICKS_ONDA, dificuldadeOndaWilddraw, perfilClasseWilddraw, type ClasseCombateWilddraw, fatoresModificadorWilddraw, sortearSaqueWilddraw } from "./combateWilddraw.ts";
import { clamp, seguroEmboscada, LARGURA_LIMIAR, ALTURA_LIMIAR, viva, perto, soma, curar, nota, permitePoderLimiar } from "./motorLimiarBaseWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { entradaSentinela, inimigoSentinela } from "../../components/games/jogos/limiar/inimigosSentinela.ts";
import { pontoSeguroPerigosWilddraw } from "./perigosCapituloWilddraw.ts";
import { obstaculosDestrutiveisWilddraw, danoMaterialWilddraw, type EstruturaDestrutivelWilddraw, ferirEstruturaWilddraw, nomesEstruturasWilddraw } from "./destruicaoWilddraw.ts";
import { fatoresBalanceamentoModoWilddraw, classeBalanceadaWilddraw } from "./balanceamentoModoWilddraw.ts";
import { fatoresArenaPveWilddraw, pontuarArenaPveWilddraw } from "./arenaPveWilddraw.ts";
import { fatoresRelicarioWilddraw, classeProvaRelicarioWilddraw, registrarAbateRelicarioWilddraw } from "./provasRelicarioWilddraw.ts";
import { fatoresDificuldadeCapituloWilddraw } from "./dificuldadeCapituloWilddraw.ts";
import { ecossistemaSubBiomaWilddraw, varianteEcossistemaWilddraw } from "../../components/games/jogos/limiar/ecossistemasSubBiomasWilddraw.ts";
import { prepararChefeFinalWilddraw, perfilChefeFinalWilddraw, fatorDefesaChefeFinalWilddraw, limiarProximaFaseChefeWilddraw, avancarFaseChefeFinalWilddraw } from "./chefesFinaisWilddraw.ts";
import { sortearInimigoTemaCapituloWilddraw } from "./objetivoCapituloWilddraw.ts";
import { type ObjetoBiomaWilddraw, perfisObjetosWilddraw, ferirUrnaWilddraw } from "./objetosBiomaWilddraw.ts";
import { type ArmaFantasiaWilddraw, perfilArmaWilddraw } from "../../components/games/jogos/limiar/catalogoArmasFantasiaWilddraw.ts";
import { type Elemento, CARTAS_LIMIAR } from "./cartasLimiar.ts";
import { poolEvolucaoPoderWilddraw } from "./evolucaoPoderWilddraw.ts";
import { poolCartasElegiveisWilddraw } from "./regrasRepeticaoCartasWilddraw.ts";
import { sortearRaridadePoderWilddraw } from "./raridadePoderWilddraw.ts";
import { type OrigemLootWilddraw, itemDeLootWilddraw, idLootWilddraw } from "../../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import { MAX_DROP_EQUIPAMENTO_WILDDRAW, ATRASO_DROP_EQUIPAMENTO_WILDDRAW } from "../../components/games/jogos/limiar/lootFisicoWilddraw.ts";
import { type OrigemFusaoWilddraw, escolherSinergiaWilddraw, COOLDOWN_FUSAO_WILDDRAW } from "./sinergiasWilddraw.ts";
import { type MotivoDerrotaWilddraw, criarDerrotaVisualWilddraw } from "../../components/games/jogos/limiar/derrotaVisualWilddraw.ts";
import { reacaoElementoWilddraw, fatorImpactoElementalWilddraw, memorizarElementoWilddraw, fatorElementoCriaturaWilddraw } from "./elementosCombateWilddraw.ts";
import { taticasAtivasWilddraw, fatoresReforcoInimigoWilddraw, protecaoEsquadraoWilddraw } from "./taticaInimigoWilddraw.ts";
import { fatoresClimaWilddraw } from "./climaWilddraw.ts";
import { VISUAL_TORMENTA } from "../../components/games/jogos/limiar/poderTormentaWilddraw.ts";
import { EFEITO_SELO_FAISCA } from "../../components/games/jogos/limiar/poderSeloFaiscaWilddraw.ts";
import { registrarVitoriaCriaturaWilddraw } from "../../components/games/jogos/limiar/registroDiarioCombateWilddraw.ts";
import { registrarGuardiaoConquistaWilddraw } from "../../components/games/jogos/limiar/conquistasCombateWilddraw.ts";
import { criarDestaqueVfxWilddraw, chaveMapaDestaqueVfxWilddraw } from "../../components/games/jogos/limiar/destaquesVfxWilddraw.ts";
import { visualPulsoWilddraw } from "../../components/games/jogos/limiar/poderQuartzoWilddraw.ts";

export const próximoNível=(j:Pick<JogadorLimiar,"nível">,progressiva=false)=>{const n=Math.max(0,Math.floor(j.nível));return progressiva?4+2*Math.min(5,n)+Math.max(0,n-5):4+Math.min(10,n*2);};

export function potênciaLimiar(p:JogadorLimiar,passo:number,daArma:boolean,alvo:"comum"|"colosso"="comum",dist=0) {
  const força=1+soma(p,"força")+(p.hp<p.teto*.5?soma(p,"ferido"):0)+(p.golpeAté>passo?soma(p,"breve")*.10:0)+(p.bônusAté>passo?p.bônusAbate:0)+Math.min(.42,p.passoParado/320*soma(p,"firme"));
  const arma=daArma?Math.max(.24,1+soma(p,"arma")):1;
  const situação=1+(alvo==="colosso"?soma(p,"chefe"):0)+soma(p,"longe")*clamp(dist/13,0,1)+(dist<4?soma(p,"perto"):0);
  return Math.max(1,12*força*arma*situação);
}

export const evolucaoPoderAtiva=(e:EstadoLimiar,j:JogadorLimiar)=>e.evolucaoPoderV1===true&&e.combateV3===true&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot;

export const raridadePoderAtiva=(e:EstadoLimiar,j:JogadorLimiar)=>e.raridadePoderV1===true&&e.combateV3===true&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot;

export function sorteio(e:EstadoLimiar,p:JogadorLimiar,fonte:FonteLimiar){
  const mínimo=fonte==="vigia"?1:0;
  const max=fonte==="orvalho"?1:3;
  const possíveis=CARTAS_LIMIAR.filter(c=>c.raro>=mínimo&&c.raro<=max&&(!p.cartas.includes(c.id)||[0,1].includes(c.raro)&&p.cartas.filter(k=>k===c.id).length<2));
  const pool=evolucaoPoderAtiva(e,p)?poolEvolucaoPoderWilddraw(p,mínimo,max,id=>permitePoderLimiar(e,p,id)):e.combateV3?poolCartasElegiveisWilddraw(p,mínimo,max,id=>permitePoderLimiar(e,p,id)):possíveis.length<3?CARTAS_LIMIAR.filter(c=>c.raro<=max):possíveis;
  if(raridadePoderAtiva(e,p))return sortearRaridadePoderWilddraw(pool,{nivel:p.nível,capitulo:e.andar,onda:e.onda??1,sorte:soma(p,"sorte"),fonte},e.rng);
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

export function oferecer(e:EstadoLimiar,j:JogadorLimiar,f:FonteLimiar){
  if(!viva(j)||e.ofertas[j.id])return;
  if(e.combateV3){const cartas=sorteio(e,j,f);if(!cartas.length)return;e.ofertas[j.id]={id:e.sequência++,fonte:f,cartas};}else{e.ofertas[j.id]={id:e.sequência++,fonte:f,cartas:sorteio(e,j,f)};}j.índice=0;
}

export function drenarPremioGuardiao(e:EstadoLimiar,j:JogadorLimiar){
  if(!raridadePoderAtiva(e,j)||!viva(j)){delete j.filaGuardiaoV1;return;}
  while(j.filaGuardiaoV1&&!e.ofertas[j.id]){
    if(--j.filaGuardiaoV1===0)delete j.filaGuardiaoV1;
    oferecer(e,j,"guardiao");
  }
}

export function premiarGuardiao(e:EstadoLimiar,classe:"subchefe"|"chefe"){
  if(!e.raridadePoderV1||e.modo!=="expedicao"||!e.combateV3||e.tituloEvento)return;
  const premiados=e.guardioesPremiadosV1??={};
  if(premiados[classe])return;
  premiados[classe]=true;
  for(const j of e.jogadores)if(raridadePoderAtiva(e,j)&&viva(j)){
    j.filaGuardiaoV1=Math.min(2,(j.filaGuardiaoV1??0)+1);
    drenarPremioGuardiao(e,j);
  }
}

export function varianteFauna(e:EstadoLimiar,classe:ClasseCombateWilddraw,original:number){const campo=e.combateV3&&(!e.tituloEvento||e.cercoInfinito)?mapaDaPartidaWilddraw(e)?.campo:undefined,eco=campo?ecossistemaSubBiomaWilddraw(campo,e.bioma):undefined;return varianteEcossistemaWilddraw(classe,original,eco,e.rng);}

export function nascerAleatorio(e:EstadoLimiar,entrada?:Ponto){const b=e.balanceamentoModoV1;if(b&&b.modo!=="relicario"){const classe=classeBalanceadaWilddraw(b,e.rng),perfil=perfilClasseWilddraw(classe);nascer(e,perfil.tipo,{classe,tipo:perfil.tipo,variante:varianteFauna(e,classe,Math.floor(e.rng()*perfil.variantes))});return;}const sorteio=e.objetivoCapitulo?sortearInimigoTemaCapituloWilddraw(e.onda??e.andar,e.rng,e.objetivoCapitulo.tema):sortearInimigoWilddraw(e.onda??e.andar,e.rng);nascer(e,sorteio.tipo,{...sorteio,variante:varianteFauna(e,sorteio.classe,sorteio.variante)},entrada);}

export function nascerChefe(e:EstadoLimiar,classe:"subchefe"|"chefe"){
  const sorteio=sortearInimigoWilddraw(e.onda??e.andar,e.rng,classe),antes=e.monstros.length;nascer(e,sorteio.tipo,sorteio);
  if(classe==="chefe"&&e.chefesFinaisV1&&e.monstros.length>antes){
    const chefe=e.monstros[e.monstros.length-1];chefe.chefeFinalV1=prepararChefeFinalWilddraw();
    if(perfilChefeFinalWilddraw(e.bioma).estrategia==="escolta")for(let i=0;i<Math.min(3,e.jogadores.length+1);i++){
      const n=e.monstros.length;nascer(e,i===0?"vigia":"vesper",i===0?{classe:"suporte",tipo:"vigia",variante:0}:{classe:"forte",tipo:"vesper",variante:varianteFauna(e,"forte",i%3)});
      if(e.monstros.length>n)chefe.chefeFinalV1.escolta.push(e.monstros[e.monstros.length-1].id);
    }
  }
  if(e.modo==="expedicao")for(const j of e.jogadores)if(viva(j)&&soma(j,"curaChefe")){const hp=j.hp;curar(e,j,j.teto);if(j.hp>hp&&j.cartas.includes("sentinela"))j.sinalCuraColosso=e.passo;}
}

export const raioM=(m:MonstroLimiar)=>m.tipo==="colosso"?.83:m.tipo==="vigia"?.48:.31;

export function nascer(e:EstadoLimiar,tipo:MonstroLimiar["tipo"],identidade?:ReturnType<typeof sortearInimigoWilddraw>,entrada?:Ponto){
  if(e.monstros.length>=(e.combateV3&&tipo!=="colosso"?36:38))return;
  const k=e.rng()*Math.PI*2;
  let x=clamp(14+Math.cos(k)*12,.8,27.2),y=clamp(8.6+Math.sin(k)*7.8,.8,17.2);
  const mapa=mapaDaPartidaWilddraw(e);
  if(entrada){if(!seguroEmboscada(e,entrada))return;x=entrada.x;y=entrada.y;}else if(e.sentinela){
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
  const n=e.jogadores.length,b=e.balanceamentoModoV1,fator=fatoresBalanceamentoModoWilddraw(b,n), escala=1+(.15*n-.15)+(e.combateV3?.08:.12)*(fator.escala?Math.min(e.andar,36):e.andar);
  const dificuldade=fator.escala??(e.combateV3?dificuldadeOndaWilddraw(e.onda??1,e.modo==="expedicao"?e.andar:1):undefined);
  const classe=identidade?perfilClasseWilddraw(identidade.classe):undefined;
  const defesa=e.sentinela?inimigoSentinela(tipo,e.andar,n):undefined;
  const vida=defesa?defesa.vida:
    Math.round((tipo==="colosso"?150:tipo==="vigia"?61:tipo==="vesper"?26:34)*escala);
  const inicioCampanha=e.combateV3&&e.modo==="expedicao"&&tipo!=="colosso"?Math.min(1,.78+((e.onda??1)-1)*.11):1; const hp=Math.round(vida*(classe?.vida??1)*(e.sentinela?1:dificuldade?.vida??1)*inicioCampanha*fatoresArenaPveWilddraw(e.arenaPveV1,tipo==="colosso").vida*fatoresRelicarioWilddraw(e.provaRelicarioV1,tipo==="colosso").vida*fator.vida*fatoresDificuldadeCapituloWilddraw(e.dificuldadeCapituloV1).vida);
  if(b)b.gerados++;
  e.monstros.push({x,y,tipo,...(identidade?{classe:identidade.classe,variante:identidade.variante}:{}),id:e.sequência++,vida:hp,max:hp,fase:0,frio:0,marca:0,proximo:e.passo+(defesa?defesa.primeiroAtaque+(66*e.rng()|0):30+(24*e.rng()|0)),dot:{x:0,y:0},últimoFrio:-999});
}

export function nascerProvaRelicario(e:EstadoLimiar){
 const p=e.provaRelicarioV1;if(!p)return;
 const classe=classeProvaRelicarioWilddraw(p),perfil=perfilClasseWilddraw(classe),antes=e.monstros.length;
 nascer(e,perfil.tipo,{classe,tipo:perfil.tipo,variante:varianteFauna(e,classe,Math.floor(e.rng()*perfil.variantes))});
 if(e.monstros.length>antes){if(classe==="elite"&&p.alvo===undefined)p.alvo=e.monstros[e.monstros.length-1].id;p.gerados++;}
}

export function atingir(e:EstadoLimiar,j:JogadorLimiar,m:MonstroLimiar,quantia:number,els:Elemento[],crit:boolean,origem:OrigemFusaoWilddraw="outro",motivoVisual?:MotivoDerrotaWilddraw){
  if(m.vida<=0)return;const vidaAntesArena=m.vida;
  const chefe=e.chefesFinaisV1&&m.classe==="chefe"?m.chefeFinalV1:undefined;
  const fatorChefe=chefe?fatorDefesaChefeFinalWilddraw(e.bioma,chefe,m,j,m.ataqueV1,e.passo,e.monstros.some(o=>o.vida>0&&chefe.escolta.includes(o.id))):1;
  if(fatorChefe===0)return;
  const fusao=e.sinergiasPoderV1&&e.combateV3&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&e.passo>=(j.proximaFusaoV1??0)?escolherSinergiaWilddraw(j.cartas,els,origem,j.fusoesV1??[],e.passo-m.últimoFrio>=150):undefined;
  const elemental=!!e.elementosCombateV1&&e.combateV3===true&&e.modo==="expedicao"&&!e.tituloEvento&&!j.bot&&els.length>0;
  const campo=elemental?mapaDaPartidaWilddraw(e)?.campo:undefined;
  const molhado=elemental&&(!!campo&&[[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([x,y])=>campo.classe(m.x+x,m.y+y)==="agua")||e.barreiras.some(b=>b.tipo==="lago"&&perto(m,b)<=b.r));
  const reacao=elemental?reacaoElementoWilddraw(m.memoriaElementoV1,els,e.passo,m.proximaReacaoV1??0,molhado,!!fusao):undefined;
  const fatorElemento=elemental?fatorImpactoElementalWilddraw(e.bioma,m,els,molhado):1;
  if(elemental){const memoria=memorizarElementoWilddraw(els,e.passo);if(memoria)m.memoriaElementoV1=memoria;}
  if(reacao){m.proximaReacaoV1=e.passo+90;if(e.eventos.length<18)nota(e,{x:m.x,y:Math.max(.1,m.y-1)},reacao.nome,j.id);}
  const modificador=fatoresModificadorWilddraw(e.modificadorOnda,e.passo);
  const tatico=taticasAtivasWilddraw(e)?fatoresReforcoInimigoWilddraw(m,e.passo).recebido*protecaoEsquadraoWilddraw(e,m,j):1;const danoCalculado=quantia*fatorChefe*modificador.dano*fatoresClimaWilddraw(e,j,els).dano*(m.marca>e.passo?1.23:1)*(crit?1.65:1)*tatico*(fusao?.dano??1)*fatorElemento*(1+(reacao?.dano??0)*(m.tipo==="colosso"?.5:1));const limiar=chefe?limiarProximaFaseChefeWilddraw(e.bioma,chefe,m.max):0,n=limiar?Math.min(danoCalculado,Math.max(0,m.vida-limiar)):danoCalculado;m.vida-=n;
  if(e.eventos.length<18)nota(e,m,String(Math.max(1,Math.round(e.arenaPveV1?Math.min(n,vidaAntesArena):n))),j.id,crit?"critico":"dano");
  for(const el of els){
    const forte=j.aumentos.includes(el),afinidade=elemental?fatorElementoCriaturaWilddraw(e.bioma,m,el,molhado):1;
    if(el==="gelo"&&e.passo-m.últimoFrio>=150){m.últimoFrio=e.passo;m.frio=e.passo+Math.round((m.tipo==="colosso"?25:forte?108:64)*afinidade*(molhado&&elemental?1.12:1));if(!forte&&j.cartas.includes("gelo"))m.seloGeloAte=m.frio;if(forte&&j.cartas.includes("inverno"))m.invernoAte=m.frio;m.vida-=n*(forte?.31:.14)*afinidade;}
    if(el==="brasa"||el==="névoa"){const danoDot=n*(forte?.48:.25)*afinidade,prazo=e.passo+(el==="brasa"?170:280);if(e.arenaPveV1){if(m.dot.y<=e.passo||m.donoDotArenaV1===undefined||danoDot>m.dot.x){m.donoDotArenaV1=j.id;m.dot.x=danoDot;m.dot.y=prazo;}else if(m.donoDotArenaV1===j.id)m.dot.y=Math.max(m.dot.y,prazo);}else{m.dot.x=Math.max(m.dot.x,danoDot);m.dot.y=Math.max(m.dot.y,prazo);}if(el==="brasa"&&j.cartas.includes("brasa")&&!forte)m.seloBrasaAte=e.passo+170;if(el==="brasa"&&forte&&j.cartas.includes("solalto"))m.brasaSolarAte=e.passo+170;if(el==="névoa"&&!forte&&j.cartas.includes("veneno"))m.seloNevoaAte=e.passo+280;if(el==="névoa"&&forte&&j.cartas.includes("fungo"))m.esporosAte=e.passo+280;}
    if(el==="faísca")for(const o of e.monstros.filter(o=>o!==m&&o.vida>0&&perto(o,m)<(forte?4.4:2.7)).slice(0,forte?6:2)){
      // Mantém crédito de abate e impede recursão de corrente.
      atingir(e,j,o,n*(forte?.31:.18)*afinidade,[],false,"outro","faísca");if(forte&&j.cartas.includes("tormenta")&&e.eventos.length<80)e.eventos.push({tipo:"impacto",x:o.x,y:o.y,deX:m.x,deY:m.y,el:"faísca",r:.25,visual:VISUAL_TORMENTA});else if(!forte&&j.cartas.includes("raio")&&e.eventos.length<80)e.eventos.push({tipo:"impacto",x:o.x,y:o.y,deX:m.x,deY:m.y,el:"faísca",r:.25,efeitoVisual:EFEITO_SELO_FAISCA});
    }
  }
  if(fusao){
    if(fusao.dotExtra)m.dot.y=Math.max(m.dot.y,e.passo+280+fusao.dotExtra);
    if(fusao.geloExtra&&m.últimoFrio===e.passo){m.frio+=m.tipo==="colosso"?6:fusao.geloExtra;if(m.seloGeloAte===m.frio-(m.tipo==="colosso"?6:fusao.geloExtra))m.seloGeloAte=m.frio;if(m.invernoAte===m.frio-(m.tipo==="colosso"?6:fusao.geloExtra))m.invernoAte=m.frio;}
    if(fusao.marca)m.marca=Math.max(m.marca,e.passo+fusao.marca);
    j.proximaFusaoV1=e.passo+COOLDOWN_FUSAO_WILDDRAW;
    const conhecidas=j.fusoesV1??=[];
    if(!conhecidas.includes(fusao.id)){conhecidas.push(fusao.id);nota(e,m,fusao.nome,j.id);}
  }
  if(chefe){
    const piso=avancarFaseChefeFinalWilddraw(e.bioma,chefe,m.vida,m.max,e.passo);
    if(piso!==undefined){m.vida=piso;delete m.ataqueV1;m.proximo=Math.max(m.proximo,chefe.transicaoAte+18);nota(e,m,perfilChefeFinalWilddraw(e.bioma).fases[chefe.fase],j.id);}
  }
  if(e.arenaPveV1)pontuarArenaPveWilddraw(e.arenaPveV1,j,vidaAntesArena,m.vida);m.fase=j.id;
  if(m.vida>0)return;
  if(e.acontecimentoV1?.fase==="ativo"&&e.acontecimentoV1.alvo===m.id)e.acontecimentoV1.alvoVencido=true;
  registrarVitoriaCriaturaWilddraw(e,j,m);j.abates++;if(!e.arenaPveV1)j.pontos+=m.tipo==="colosso"?410:40;
  e.favor+=m.tipo==="colosso"?6:1;
  if(e.provaRelicarioV1)registrarAbateRelicarioWilddraw(e.provaRelicarioV1,m);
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
    if(m.classe==="subchefe"||m.classe==="chefe"){premiarGuardiao(e,m.classe);registrarGuardiaoConquistaWilddraw(e,j,m.classe);}
    const saque=sortearSaqueWilddraw(m.classe,e.onda??e.andar,e.rng);
    if(coopSaqueIndividual(e)){
      // Um sorteio por vaga humana elegível, inclusive quem prestou apoio. Bots não recebem.
      const elegiveis=e.jogadores.filter(a=>viva(a)&&!a.bot&&!a.controleTemporarioV1);
      for(let i=0;i<elegiveis.length;i++){
        const a=elegiveis[i],premio=i===0?saque:sortearSaqueWilddraw(m.classe,e.onda??e.andar,e.rng);
        largarSaque(e,m,"moeda",premio.moedas,a.id,true);largarSaque(e,m,"diamante",premio.diamantes,a.id,true);
      }
    }else{largarSaque(e,m,"moeda",saque.moedas,j.id);largarSaque(e,m,"diamante",saque.diamantes,j.id);}
  }
  if(j.bônusAté<e.passo)j.bônusAbate=0;
  j.bônusAbate=Math.min(.49,j.bônusAbate+soma(j,"abateDano"));j.bônusAté=e.passo+190;
  if(soma(j,"abateCura")>e.rng()){const hp=j.hp;curar(e,j,j.teto*.065);if(j.hp>hp&&j.cartas.includes("recolhe")){j.sinalNectarCacada=e.passo;j.nectarCacadaX=m.x;j.nectarCacadaY=m.y;}}
  const nItens=e.combateV3?e.itens.filter(i=>i.tipo==="coração"||i.tipo==="elixir").length:e.itens.length;
  const rolagem=nItens<13?e.rng():1;if(nItens<13&&rolagem<.15+soma(j,"potênciaPoção")*.10){
    e.itens.push({id:e.sequência++,x:m.x,y:m.y,tipo:e.rng()<.52?"coração":"elixir",até:e.passo+780,...(e.sentinela&&e.combateV3?{imantadoPara:j.id}:{}),colheita:rolagem>=.15&&j.cartas.includes("pomos")?true:undefined});
  }
  largarEquipamentoLimiar(e,j,m);
  const destaqueVfx=e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)&&(m.classe==="chefe"||m.classe==="subchefe"||m.classe==="elite")?criarDestaqueVfxWilddraw(m.max,0,els[0],m.classe):undefined;
  e.eventos.push({tipo:"abate",x:m.x,y:m.y,dono:j.id,el:els[0],r:raioM(m),...((m.classe==="chefe"||m.classe==="subchefe")?{feedbackV1:"conquista" as const,texto:m.classe==="chefe"?"Chefe vencido":"Subchefe vencido"}:{}),...(destaqueVfx?{destaqueVfx,destaqueVfxMapa:chaveMapaDestaqueVfxWilddraw(e)}:{}),visual:visualPulsoWilddraw(j.cartas),...(e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)?{derrotaVisual:criarDerrotaVisualWilddraw(m.id,motivoVisual??els[0]??"impacto",m.x-j.x,m.y-j.y)}:{})});
  // Guarda a animação sem disparar cascatas de habilidade por abates de área.
  if(els.length&&soma(j,"lâminaAbate")>e.rng())e.eventos.push({tipo:"impacto",x:m.x,y:m.y,el:els[0],r:1.05});
}

export const modoLootLimiar=(e:EstadoLimiar)=>e.combateV3&&(e.lootModo==="expedicao"&&e.modo==="expedicao"&&!e.tituloEvento||e.lootModo==="sentinela"&&e.modo==="surto"&&e.sentinela===true);

export function largarEquipamentoLimiar(e:EstadoLimiar,j:JogadorLimiar,m:MonstroLimiar){
  if(!modoLootLimiar(e)||j.bot||e.lootVaga!==j.id||!e.lootConta||!e.idPartidaSaldo||!(m.classe==="elite"||m.classe==="chefe"))return;
  const origem:OrigemLootWilddraw={partida:e.idPartidaSaldo,vaga:j.id,capitulo:e.andar,evento:m.id,bioma:e.bioma,fonte:m.classe};
  const ficha=itemDeLootWilddraw(origem);if(!ficha||e.itens.some(i=>i.tipo==="equipamento"&&i.origemLoot&&idLootWilddraw(i.origemLoot)===idLootWilddraw(origem)))return;
  const itens=e.itens.filter(i=>i.tipo==="equipamento");
  if(itens.length>=MAX_DROP_EQUIPAMENTO_WILDDRAW){if(m.classe!=="chefe")return;const maisAntigo=itens.find(i=>i.origemLoot?.fonte==="elite");if(!maisAntigo)return;e.itens=e.itens.filter(i=>i.id!==maisAntigo.id);}
  const mapa=mapaDaPartidaWilddraw(e);
  const origemChao=mapa&&!mapa.anda(m.x,m.y,.29)?mapa.pontos.reduce<{x:number;y:number}|undefined>((a,p)=>!a||perto(p,m)<perto(a,m)?p:a,undefined)??j:m;
  e.itens.push({id:e.sequência++,x:origemChao.x,y:origemChao.y,tipo:"equipamento",até:e.passo+3600,coletarApos:e.passo+ATRASO_DROP_EQUIPAMENTO_WILDDRAW,donoSaque:j.id,origemLoot:origem,fichaLoot:ficha.id,...(e.sentinela?{imantadoPara:j.id}:{})});
}

export function coopSaqueIndividual(e:EstadoLimiar){return e.recompensasCoopV1===true&&e.jogadores.length>1;}

export function largarSaque(e:EstadoLimiar,p:Ponto,tipo:"moeda"|"diamante",quantidade:number,dono?:number,individual=false){
  if(quantidade<=0)return;
  const donoSaque=individual||e.sentinela&&e.combateV3?dono:undefined;
  const existentes=e.itens.filter(i=>i.tipo===tipo&&i.donoSaque===donoSaque);
  // Limite de objetos e de tamanho do quadro de rede; pilhas acumulam valor, sem perder recompensas.
  const maisPerto=existentes.sort((a,b)=>perto(a,p)-perto(b,p))[0];
  if(maisPerto&&(perto(maisPerto,p)<.75||existentes.length>=(donoSaque!==undefined?(tipo==="moeda"?2:1):(tipo==="moeda"?12:4)))){maisPerto.quantidade=(maisPerto.quantidade??1)+quantidade;maisPerto.até=e.passo+30*60;return;}
  e.itens.push({id:e.sequência++,x:p.x,y:p.y,tipo,quantidade,até:e.passo+30*60,...(donoSaque!==undefined?{donoSaque,imantadoPara:donoSaque}:{})});
}

export function danificarUrna(e:EstadoLimiar,o:ObjetoBiomaWilddraw,dano:number,dono:number,arma?:ArmaFantasiaWilddraw,elementos:Elemento[]=[]){const p=perfisObjetosWilddraw[e.bioma];if(!p)return;const n=e.destruicaoV1?danoMaterialWilddraw(p.forma,dano,arma,elementos):dano;if(!ferirUrnaWilddraw(o,n))return;largarSaque(e,o,"moeda",p.ouro,dono);nota(e,o,p.urna+" — destruído",dono);e.eventos.push({tipo:"impacto",x:o.x,y:o.y,r:.62});}

export function danificarEstrutura(e:EstadoLimiar,o:EstruturaDestrutivelWilddraw,dano:number,dono:number,arma?:ArmaFantasiaWilddraw,elementos:Elemento[]=[]){
 const p=perfisObjetosWilddraw[e.bioma];if(!p||!e.destruicaoV1)return;
 const n=danoMaterialWilddraw(p.forma,dano,arma,elementos);if(n<=0)return;
 const caiu=ferirEstruturaWilddraw(o,n,e.passo);
 if(e.eventos.length<55)e.eventos.push({tipo:"impacto",x:o.x,y:o.y,r:caiu?.94:.36,el:elementos[0],dono,golpeArma:arma&&perfilArmaWilddraw(arma).classe==="corpo a corpo"?arma:undefined,deX:e.jogadores[dono]?.x,deY:e.jogadores[dono]?.y});
 if(caiu)nota(e,o,nomesEstruturasWilddraw[e.bioma]+" - passagem aberta",dono);
}
