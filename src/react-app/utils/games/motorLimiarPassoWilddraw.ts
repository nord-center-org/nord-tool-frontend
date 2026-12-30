import { type EstadoLimiar, type JogadorLimiar, type MonstroLimiar, type Ponto } from "./tiposEstadoLimiarWilddraw.ts";
import { type Entrada, DIRECOES } from "./bombas.ts";
import { viva, permitePoderLimiar, perto, nota, clamp, LARGURA_LIMIAR, ALTURA_LIMIAR, soma, multiplicadorPassoLimiar, curar, seráChefe } from "./motorLimiarBaseWilddraw.ts";
import { evolucaoPoderAtiva, oferecer, drenarPremioGuardiao, atingir, potênciaLimiar, raioM, modoLootLimiar, coopSaqueIndividual, nascerChefe, nascerAleatorio, nascer, nascerProvaRelicario } from "./motorLimiarCriaturasWilddraw.ts";
import { sanitizarEvolucaoPoderWilddraw } from "./evolucaoPoderWilddraw.ts";
import { sanitizarOfertaCartasWilddraw } from "./regrasRepeticaoCartasWilddraw.ts";
import { autorRotaObjetivosWilddraw, revelarSegredoRotaWilddraw, prepararProximaRotaObjetivosWilddraw } from "./rotaObjetivosWilddraw.ts";
import { terminar, registrarConclusaoCapituloLimiar, premiarXPConclusaoCapitulo } from "./motorLimiarConclusaoWilddraw.ts";
import { escolherRotaLimiar, cartaDoBotLimiar, armaAtivaLimiar, alcanceArmaLimiar, alcanceCorpoJogadorLivre, ataque, intervaloArmaLimiar, agirFamiliarPermanente, executarGolpeEspecialLimiar, pulso, danoEstruturaSentinela, simularPulsos, ehSaque, donoSaqueElegivel, recolherSaque, consome, recolherRestante } from "./motorLimiarCombateWilddraw.ts";
import { aplicarCartaLimiar, entrar, reforcarCapitulo, especialEquipadoLimiar, usarEspecialEquipamento, mover, campo, ferir, iniciarAndar } from "./motorLimiarPreparacaoWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { alvoPendenteObjetivoWilddraw, atualizarObjetivoCapituloWilddraw } from "./objetivoCapituloWilddraw.ts";
import { fatoresModificadorWilddraw, perfilClasseWilddraw, dificuldadeOndaWilddraw } from "./combateWilddraw.ts";
import { fatorMovimentoPerigoWilddraw, PERFIL_PERIGO_WILDDRAW, atualizarDesarmePerigoWilddraw, fasePerigoWilddraw } from "./perigosCapituloWilddraw.ts";
import { fatoresClimaWilddraw } from "./climaWilddraw.ts";
import { fatorAcontecimentoWilddraw } from "./acontecimentoWilddraw.ts";
import { disponivelTrocaWilddraw, iniciarTrocaArmaWilddraw } from "../../components/games/jogos/limiar/trocaArmaWilddraw.ts";
import { concluirTrocaEquipamentoWilddraw } from "../../components/games/jogos/limiar/atributosPermanentesWilddraw.ts";
import { perfilArmaWilddraw } from "../../components/games/jogos/limiar/catalogoArmasFantasiaWilddraw.ts";
import { estruturaAtivaWilddraw, obstaculosDestrutiveisWilddraw } from "./destruicaoWilddraw.ts";
import { urnasAtivasWilddraw } from "./objetosBiomaWilddraw.ts";
import { iniciarAtaqueArmaWilddraw } from "../../components/games/jogos/limiar/ataqueArmaWilddraw.ts";
import { EFEITO_PASSOS_BRASA } from "../../components/games/jogos/limiar/poderPassosBrasaWilddraw.ts";
import { VISUAL_VENDAVAL } from "../../components/games/jogos/limiar/poderVendavalWilddraw.ts";
import { ELEMENTOS, type Elemento } from "./cartasLimiar.ts";
import { VISUAL_CONSTELACAO } from "../../components/games/jogos/limiar/poderConstelacaoWilddraw.ts";
import { VISUAL_LANTERNA } from "../../components/games/jogos/limiar/poderLanternaWilddraw.ts";
import { visualLaminaWilddraw } from "../../components/games/jogos/limiar/visuaisLaminaWilddraw.ts";
import { EFEITO_PONTE_LAMINAS } from "../../components/games/jogos/limiar/poderPonteLaminasWilddraw.ts";
import { indicesRegente, VISUAL_REGENTE } from "../../components/games/jogos/limiar/poderRegenteWilddraw.ts";
import { indicesFaroleiro, VISUAL_FAROLEIRO } from "../../components/games/jogos/limiar/poderFaroleiroWilddraw.ts";
import { indicesCoruja, EFEITO_CORUJA } from "../../components/games/jogos/limiar/poderCorujaWilddraw.ts";
import { estilosMariposas, MARIPOSA_RUBRA, EFEITO_MARIPOSA_RUBRA } from "../../components/games/jogos/limiar/poderMariposaRubraWilddraw.ts";
import { estilosFamiliaresWilddraw } from "../../components/games/jogos/limiar/familiaresVisuaisWilddraw.ts";
import { VISUAL_CORO } from "../../components/games/jogos/limiar/poderCoroWilddraw.ts";
import { EFEITO_ORDEM_GUARDIAO } from "../../components/games/jogos/limiar/poderOrdemGuardiaoWilddraw.ts";
import { MARIPOSA_DOURADA, EFEITO_MARIPOSA_DOURADA } from "../../components/games/jogos/limiar/poderMariposaDouradaWilddraw.ts";
import { MARIPOSA_VIOLETA, EFEITO_MARIPOSA_VIOLETA } from "../../components/games/jogos/limiar/poderMariposaVioletaWilddraw.ts";
import { MARIPOSA_POLAR, EFEITO_MARIPOSA_POLAR } from "../../components/games/jogos/limiar/poderMariposaPolarWilddraw.ts";
import { estilosOrbitasWilddraw } from "../../components/games/jogos/limiar/visuaisOrbitasWilddraw.ts";
import { posicaoOrbitaDoJogadorWilddraw } from "../../components/games/jogos/limiar/posicaoOrbitaWilddraw.ts";
import { VISUAL_TRAMA } from "../../components/games/jogos/limiar/poderTramaWilddraw.ts";
import { EFEITO_LUA_VERAO } from "../../components/games/jogos/limiar/poderLuaVeraoWilddraw.ts";
import { planejarEsquadraoWilddraw, taticasAtivasWilddraw, fatoresReforcoInimigoWilddraw } from "./taticaInimigoWilddraw.ts";
import { antecipacaoAtivaWilddraw, iniciarAtaqueInimigoWilddraw, alvoNoGolpeInimigoWilddraw } from "./ataquesInimigosWilddraw.ts";
import { inimigoSentinela } from "../../components/games/jogos/limiar/inimigosSentinela.ts";
import { fatoresDificuldadeCapituloWilddraw } from "./dificuldadeCapituloWilddraw.ts";
import { fatoresBalanceamentoModoWilddraw, intervaloReforcoBalanceadoWilddraw } from "./balanceamentoModoWilddraw.ts";
import { fatoresArenaPveWilddraw, concluirArenaPveWilddraw } from "./arenaPveWilddraw.ts";
import { fatoresRelicarioWilddraw, provaRelicarioCumpridaWilddraw } from "./provasRelicarioWilddraw.ts";
import { fatoresDefesaSentinelaWilddraw, atingeEstruturaSentinelaWilddraw } from "./defesaSentinelaWilddraw.ts";
import { alcanceCorporalWilddraw, caminhoCorporalLivre } from "../../components/games/jogos/limiar/alcanceCorporalWilddraw.ts";
import { golpeChefeFinalWilddraw, proximoGolpeChefeFinalWilddraw } from "./chefesFinaisWilddraw.ts";
import { alcanceEspecialSubchefeWilddraw, golpeSubchefeWilddraw } from "./subchefesWilddraw.ts";
import { golpeCorporalWilddraw, golpePerigoWilddraw } from "../../components/games/jogos/limiar/defesaTipadaWilddraw.ts";
import { motivoGolpeDerrotaWilddraw } from "../../components/games/jogos/limiar/derrotaVisualWilddraw.ts";
import { codigoProjetilMobWilddraw } from "../../components/games/jogos/limiar/projeteisMobWilddraw.ts";
import { avancarItemSentinelaWilddraw, alvoImantadoSentinelaWilddraw } from "./atracaoSentinelaWilddraw.ts";
import { marcarVitoriaRecorrenteWilddraw } from "../../components/games/jogos/limiar/recompensasRecorrentesWilddraw.ts";
import { objetivoLimiar, resumoObjetivoLimiar } from "./objetivosLimiar.ts";
import { concluirMissaoCercoWilddraw } from "./missaoCercoWilddraw.ts";

export function passoLimiarInterno(e:EstadoLimiar,entradas:Entrada[],especialLocal?:number){
  e.eventos=[];if(e.fase==="fim")return;if(e.combateV3){for(const [id,o] of Object.entries(e.ofertas)){const j=e.jogadores[Number(id)];if(!j||!viva(j)){delete e.ofertas[Number(id)];continue;}const limpa=evolucaoPoderAtiva(e,j)?sanitizarEvolucaoPoderWilddraw(j,o.cartas,j.índice,id=>permitePoderLimiar(e,j,id)):sanitizarOfertaCartasWilddraw(j,o.cartas,j.índice,id=>permitePoderLimiar(e,j,id));if(!limpa.alterada)continue;j.aAntes=!!entradas[j.id]?.a;j.bAntes=!!entradas[j.id]?.b;if(limpa.cartas.length){o.cartas=limpa.cartas;j.índice=limpa.indice;}else{delete e.ofertas[j.id];oferecer(e,j,o.fonte);}}}
  // Só coop casual: manter a vaga humana e desligar o piloto no primeiro comando real.
  const coop=e.combateV3&&e.fluxoV2&&e.modo!=="arena"&&!e.tituloEvento&&e.jogadores.filter(j=>!j.bot).length>1;
  for(const j of e.jogadores){if(coop&&!j.bot&&entradas[j.id]?.desconectado===true)j.controleTemporarioV1=true;else delete j.controleTemporarioV1;}
  const piloto=(j:JogadorLimiar)=>!!j.bot||j.controleTemporarioV1===true;
  if(e.raridadePoderV1)for(const j of e.jogadores)drenarPremioGuardiao(e,j);
  const rota=e.rotaObjetivos?.escolha;
  if(rota){
    const autorId=autorRotaObjetivosWilddraw(coop?e.jogadores.filter(j=>!j.bot&&!j.controleTemporarioV1):e.jogadores)?.id,autor=e.jogadores.find(j=>j.id===autorId);
    if(!autor){if(!e.jogadores.some(viva))terminar(e,false);return;}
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
        if((a&&!j.aAntes)||piloto(j))aplicarCartaLimiar(e,j,piloto(j)?cartaDoBotLimiar(e,j,o.cartas):o.cartas[j.índice]);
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
      if((e.modo!=="arena"||e.arenaPveV1)&&e.jogadores.some(k=>viva(k)&&perto(k,j)<1.16)){
        j.resgate++;if(j.resgate>=110){j.hp=Math.round(j.teto*.36);j.invulnerável=e.passo+135;nota(e,j,"De pé!",j.id);}
      }else j.resgate=Math.max(0,j.resgate-2);
      continue;
    }
    const t=entradas[j.id],a=!!t?.a,b=!!t?.b,tinhaOferta=!!e.ofertas[j.id],especial=!!especialEquipadoLimiar(e,j)&&a&&b,novaTroca=a&&!j.aAntes&&!tinhaOferta&&!especial;
    const próximo=e.monstros.reduce<MonstroLimiar|undefined>((melhor,m)=>
      m.vida>0&&(!melhor||perto(j,m)<perto(j,melhor))?m:melhor,undefined);
    if(e.ofertas[j.id]){
      const o=e.ofertas[j.id];
      if(b&&!j.bAntes)j.índice=(j.índice+1)%o.cartas.length;
      if((a&&!j.aAntes)||piloto(j))aplicarCartaLimiar(e,j,piloto(j)?cartaDoBotLimiar(e,j,o.cartas):o.cartas[j.índice]);
    }
    const d=t?.direcao?DIRECOES[t.direcao]:[0,0];
    let dx=clamp(t?.eixoX??d[0],-1,1),dy=clamp(t?.eixoY??d[1],-1,1);
    if(piloto(j)&&próximo){
      const dist=perto(j,próximo);
      const aliado=e.modo==="arena"&&!e.arenaPveV1?undefined:e.jogadores.find(o=>!viva(o)&&perto(j,o)<4.5);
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
    if(piloto(j)&&e.combateV3&&e.modo==="expedicao"&&próximo&&!e.jogadores.some(o=>!viva(o)&&perto(j,o)<4.5)){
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
    if(piloto(j)&&e.objetivoCapitulo&&!e.jogadores.some(o=>!viva(o)&&perto(j,o)<4.5)){
      const meta=alvoPendenteObjetivoWilddraw(e.objetivoCapitulo,j);
      if(meta){
        const alvo=mapaDaPartidaWilddraw(e)?.rumo(j,meta)??meta,d=Math.max(.01,perto(alvo,j));
        if(perto(j,meta)>meta.raio*.7){dx=(alvo.x-j.x)*.78/d;dy=(alvo.y-j.y)*.78/d;}else{dx=0;dy=0;}
      }
    }
    const den=Math.max(1,Math.hypot(dx,dy));dx/=den;dy/=den;
    j.estáAndando=!e.sentinela&&Math.abs(dx)+Math.abs(dy)>.11;
    if(!tinhaOferta&&(especial&&(!j.aAntes||!j.bAntes)||especialLocal===j.id))usarEspecialEquipamento(e,j);
    j.cargasEsquiva??=2;
    if(j.cargasEsquiva<2&&e.passo>=j.dashCd){j.cargasEsquiva++;j.dashCd=e.passo+150;}
    if(!especial&&b&&!j.bAntes&&!e.ofertas[j.id]&&j.estáAndando&&j.cargasEsquiva>0&&e.passo>=j.dashAte){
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
    const v=.089*Math.max(.4,lento*multiplicadorPassoLimiar(j))*fatoresModificadorWilddraw(e.modificadorOnda,e.passo).movimento*fatorMovimentoPerigoWilddraw(e.perigosCapitulo,j,e.tempoCapitulo??0)*fatoresClimaWilddraw(e,j).movimento*fatorAcontecimentoWilddraw(e,j);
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
    if(j.estáAndando&&soma(j,"trilha")&&(e.passo+j.id*3)%19===0)campo(e,j,.95,.22,["brasa"],j,0,0,0,j.cartas.includes("trilha")?EFEITO_PASSOS_BRASA:0,undefined,["trilha"]);
    if(soma(j,"vento")&&(e.passo+j.id*9)%142===0)campo(e,j,2.5,.56,[],j,j.cartas.includes("ventania")?VISUAL_VENDAVAL:0,0,0,0,undefined,["vento"]);
    if(soma(j,"meteoro")&&próximo&&(e.passo+j.id*17)%171===0)campo(e,j,soma(j,"meteoroChoque")?2.72:1.8,1.78,[ELEMENTOS[e.rng()*4|0]],próximo,j.cartas.includes("constelacao")?VISUAL_CONSTELACAO:0,0,0,0,undefined,["meteoro","meteoroChoque"]);
    if(soma(j,"lâmina")&&próximo&&(e.passo+j.id*9)%95===0)campo(e,j,1.2,.71*(1+soma(j,"lâminaForte"))*(1+soma(j,"lâminaDobro")),soma(j,"lâminaElemento")?j.infusões:[],próximo,j.cartas.includes("espectro")?VISUAL_LANTERNA:0,0,visualLaminaWilddraw(j.cartas,soma(j,"lâminaElemento")?j.infusões:[],true),j.cartas.includes("dança")?EFEITO_PONTE_LAMINAS:0,undefined,["lâmina","lâminaForte","lâminaDobro"]);
    if(soma(j,"recupera")&&j.hp<j.teto*.33&&e.passo%98===0){const hp=j.hp;curar(e,j,j.teto*.053);if(j.hp>hp&&j.cartas.includes("respira"))j.sinalPulmao=e.passo;}
    const regentes=indicesRegente(j.cartas,j.familiares.length),faroleiros=indicesFaroleiro(j.cartas,j.familiares.length),corujas=indicesCoruja(j.cartas,j.familiares.length),mariposas=estilosMariposas(j.cartas,j.familiares.length);
    const estilosFamiliares=estilosFamiliaresWilddraw(j.cartas,j.familiares.length);
    j.familiares.forEach((f,i)=>{
      if(!próximo||(e.passo+j.id*27+i*21)%Math.max(25,56-Math.round(soma(j,"familiarRápido")*30))!==0)return;
      const el=ELEMENTOS.includes(f as Elemento)?[f as Elemento]:[];
      campo(e,j,.9+(f==="prisma"?.47:0),.54*(1+soma(j,"familiarForte"))*(f==="eco"?1+.20*soma(j,"familiarMulti"):1),el,próximo,(regentes.includes(i)?VISUAL_REGENTE:faroleiros.includes(i)?VISUAL_FAROLEIRO:0)|(j.cartas.includes("coro")?VISUAL_CORO:0),0,0,(corujas.includes(i)?EFEITO_CORUJA:0)|(j.cartas.includes("raçafam")?EFEITO_ORDEM_GUARDIAO:0)|(mariposas?.[i]===MARIPOSA_RUBRA?EFEITO_MARIPOSA_RUBRA:mariposas?.[i]===MARIPOSA_DOURADA?EFEITO_MARIPOSA_DOURADA:mariposas?.[i]===MARIPOSA_VIOLETA?EFEITO_MARIPOSA_VIOLETA:mariposas?.[i]===MARIPOSA_POLAR?EFEITO_MARIPOSA_POLAR:0),{tipo:estilosFamiliares[i]??5,indice:i},regentes.includes(i)?["familiarRei","familiarForte"]:["familiarForte"]);j.sinaisFamiliares??=[];j.sinaisFamiliares[i]=e.passo;if(mariposas?.[i]){j.sinaisMariposas??=[];j.sinaisMariposas[i]=e.passo;}if(corujas.includes(i))j.sinalCoruja=e.passo;if(j.cartas.includes("coro"))j.sinalCoro=e.passo;if(regentes.includes(i))j.sinalRegente=e.passo;if(faroleiros.includes(i))j.sinalFaroleiro=e.passo;
    });
    agirFamiliarPermanente(e,j,próximo);
    const estilosOrb=estilosOrbitasWilddraw(j.cartas,j.órbitas.length);
    j.órbitas.forEach((f,i)=>{
      if((e.passo+i*2+j.id)%14!==0)return;
      const p=posicaoOrbitaDoJogadorWilddraw(e.passo,i,j,e.jogadores,e.defesaSentinela);
      const el=ELEMENTOS.includes(f as Elemento)?[f as Elemento]:[];
      if(f==="cura"&&e.monstros.some(m=>m.vida>0&&perto(p,m)<.6))curar(e,j,j.teto*.018);
      campo(e,j,soma(j,"teia")?.74:.57,.43*(1+soma(j,"luaForte")),el,p,j.cartas.includes("trama")?VISUAL_TRAMA:0,estilosOrb?.[i]??0,0,j.cartas.includes("luaalta")?EFEITO_LUA_VERAO:0,undefined,["lua","luaForte","teia"]);
    });
  }
  const esquadra=planejarEsquadraoWilddraw(e),taticas=taticasAtivasWilddraw(e),antecipacao=antecipacaoAtivaWilddraw(e);if(antecipacao)e.antecipacaoMobV1=true;else if(e.antecipacaoMobV1){delete e.antecipacaoMobV1;for(const m of e.monstros)delete m.ataqueV1;}
  for(const m of e.monstros)if(m.vida>0){
    const alvo=e.jogadores.filter(viva).sort((a,b)=>perto(a,m)-perto(b,m))[0];if(!alvo)break;const plano=esquadra.get(m.id),reforco=taticas?fatoresReforcoInimigoWilddraw(m,e.passo):{movimento:1,dano:1,recebido:1};
    if(m.dot.y>e.passo&&e.passo%24===0)atingir(e,e.jogadores[e.arenaPveV1?m.donoDotArenaV1??m.fase:m.fase]??alvo,m,m.dot.x,[],false,"outro","persistente");
    if(m.vida<=0||m.frio>e.passo){if(m.ataqueV1){delete m.ataqueV1;m.proximo=Math.max(m.proximo,e.passo+12);}continue;}
    const chefeFinal=e.chefesFinaisV1&&m.classe==="chefe"?m.chefeFinalV1:undefined;
    if(chefeFinal&&chefeFinal.transicaoAte>e.passo)continue;
    if(m.ataqueV1&&e.passo>=m.ataqueV1.fim)delete m.ataqueV1;
    const ficha=e.sentinela?inimigoSentinela(m.tipo,e.andar,e.jogadores.length):undefined;
    const dist=Math.max(.02,perto(alvo,m));let v=ficha?.velocidade??(m.tipo==="vesper"?.069:m.tipo==="colosso"?.039:.044)*(1+Math.min(.28,e.andar*.022));
    const classe=m.classe?perfilClasseWilddraw(m.classe):undefined;
    const curvaCapitulo=fatoresDificuldadeCapituloWilddraw(e.dificuldadeCapituloV1),fator=fatoresBalanceamentoModoWilddraw(e.balanceamentoModoV1,e.jogadores.length),escala=fator.escala??(e.combateV3?dificuldadeOndaWilddraw(e.onda??1,e.modo==="expedicao"?e.andar:1):undefined);
    const apoio=!taticas&&e.combateV3&&e.monstros.some(o=>o!==m&&o.classe==="suporte"&&o.vida>0&&perto(o,m)<3.4)?1.12:1;
    const campanha=e.combateV3&&e.modo==="expedicao",onda=e.onda??1;
    const ritmoCampanha=campanha?(m.tipo==="colosso"?.88:Math.min(.94,.63+.024*(onda-1))):1;
    const arenaFatores=fatoresArenaPveWilddraw(e.arenaPveV1,m.tipo==="colosso"),relicarioFatores=fatoresRelicarioWilddraw(e.provaRelicarioV1,m.tipo==="colosso");const danoCampanha=campanha?(m.classe==="chefe"?.62:m.classe==="subchefe"?.55:Math.min(.68,.28+.028*(onda-1))*Math.min(1,.68+.16*(onda-1))):1;
    v*=(classe?.velocidade??1)*(ficha?1:escala?.movimento??1)*apoio*reforco.movimento*(plano?.velocidade??1)*ritmoCampanha*arenaFatores.movimento*relicarioFatores.movimento*fatorMovimentoPerigoWilddraw(e.perigosCapitulo,m,e.tempoCapitulo??0)*fatoresDefesaSentinelaWilddraw(e.defesaSentinela).movimento*fatoresClimaWilddraw(e,m).movimento*fatorAcontecimentoWilddraw(e,m)*fator.movimento*curvaCapitulo.movimento;
    const escalaDano=(classe?.dano??1)*(ficha?1:escala?.dano??1)*apoio*reforco.dano*danoCampanha*arenaFatores.dano*relicarioFatores.dano*fator.dano*curvaCapitulo.dano;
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
    if(antecipacao&&chefeFinal){
      const a=m.ataqueV1;
      if(a?.especialChefeV1&&!a.executado&&e.passo>=a.impacto){
        a.executado=true;m.sinalAtaque=e.passo;
        const especial=a.especialChefeV1,g=golpeChefeFinalWilddraw(e.bioma,especial.indice);
        executarGolpeEspecialLimiar(e,m,a,g,especial,escalaDano);
      }else if(!a&&e.passo>=m.proximo){
        const indice=proximoGolpeChefeFinalWilddraw(e.bioma,chefeFinal),g=golpeChefeFinalWilddraw(e.bioma,indice);
        if(dist<=alcanceEspecialSubchefeWilddraw(g)){
          const ataque=iniciarAtaqueInimigoWilddraw(e,m,alvo,g.forma!=="rajada",g.forma==="rajada");
          ataque.impacto=e.passo+g.preparo;ataque.fim=ataque.impacto+g.recuperacao;
          ataque.especialChefeV1={indice,origem:{x:m.x,y:m.y},alvo:{x:alvo.x,y:alvo.y},reforco:false};
          m.ataqueV1=ataque;chefeFinal.ciclo=(chefeFinal.ciclo+1)%999999;m.proximo=e.passo+Math.max(g.preparo+g.recuperacao+8,g.intervalo-8*chefeFinal.fase);
        }
      }
      continue;
    }
    if(antecipacao&&e.subchefesV1&&m.classe==="subchefe"){
      const a=m.ataqueV1;
      if(a?.especialSubchefeV1&&!a.executado&&e.passo>=a.impacto){
        a.executado=true;m.sinalAtaque=e.passo;
        const especial=a.especialSubchefeV1,g=golpeSubchefeWilddraw(e.bioma,especial.indice);
        executarGolpeEspecialLimiar(e,m,a,g,especial,escalaDano);
      }else if(!a&&e.passo>=m.proximo){
        const ciclo=m.cicloSubchefeV1??0,indice=(ciclo%2) as 0|1,g=golpeSubchefeWilddraw(e.bioma,indice);
        if(dist<=alcanceEspecialSubchefeWilddraw(g)){
          const ataque=iniciarAtaqueInimigoWilddraw(e,m,alvo,g.forma!=="rajada",g.forma==="rajada");
          ataque.impacto=e.passo+g.preparo;ataque.fim=ataque.impacto+g.recuperacao;
          ataque.especialSubchefeV1={indice,origem:{x:m.x,y:m.y},alvo:{x:alvo.x,y:alvo.y},reforco:ciclo<2};
          m.ataqueV1=ataque;m.cicloSubchefeV1=ciclo>=1000000?2:ciclo+1;m.proximo=e.passo+g.intervalo;
        }
      }
      continue;
    }
    if(antecipacao){
      const a=m.ataqueV1,furia=m.tipo==="colosso"&&m.vida<m.max*.5;
      const golpe=corporal?.golpe??raioM(m)+.42,alcance=m.tipo==="colosso"?12:m.tipo==="vigia"?12:0;
      if(a&&!a.executado&&e.passo>=a.impacto){
        a.executado=true;m.sinalAtaque=e.passo;const alvoAvisado=e.jogadores.find(j=>j.id===a.alvo&&viva(j));
        if(a.corpo&&alvoAvisado&&alvoNoGolpeInimigoWilddraw(a,m,alvoAvisado,golpe)&&caminhoCorporalLivre(m,alvoAvisado,mapaCorporal?(x,y)=>mapaCorporal.anda(x,y,0):undefined,obstaculosDestrutiveisWilddraw(e)))ferir(e,alvoAvisado,(m.tipo==="colosso"?25:12)*escalaDano,undefined,false,e.defesaTipadaV1?golpeCorporalWilddraw(e.bioma,m):undefined,m,motivoGolpeDerrotaWilddraw(golpeCorporalWilddraw(e.bioma,m)));
        if(a.projetil){const ang=Math.atan2(a.dy,a.dx),espalha=furia?[-.94,-.67,-.33,0,.33,.67,.94]:m.tipo==="colosso"?[-.67,-.33,0,.33,.67]:[0],projetilMob=codigoProjetilMobWilddraw(e.bioma,m);for(const o of espalha)pulso(e,m,-1,ang+o,(m.tipo==="colosso"?19:12)*escalaDano,true,{projetilMob});}
      }else if(!a&&e.passo>=m.proximo){
        const corpo=perto(alvo,m)<=golpe&&livre(),projetil=alcance>0&&perto(alvo,m)<alcance&&(m.tipo==="colosso"||caminhoCorporalLivre(m,alvo,undefined,obstaculosDestrutiveisWilddraw(e)));
        if(corpo||projetil){const ataque=iniciarAtaqueInimigoWilddraw(e,m,alvo,corpo,projetil);m.ataqueV1=ataque;m.proximo=Math.max(ataque.fim+1,e.passo+Math.round((m.tipo==="colosso"?(furia?66:95):m.tipo==="vigia"?125:45)*fator.intervalo));}
      }
    }else if(e.passo>=m.proximo){
      const fúria=m.tipo==="colosso"&&m.vida<m.max*.5;
      m.proximo=e.passo+Math.round((ficha?.intervalo??(m.tipo==="colosso"?(fúria?66:95):m.tipo==="vigia"?125:45))*fator.intervalo);
      const danoCorpo=(ficha?.dano??(m.tipo==="colosso"?25:12))*escalaDano;
      if(corporal?(perto(alvo,m)<=corporal.golpe&&livre()):dist<raioM(m)+.42){m.sinalAtaque=e.passo;ferir(e,alvo,danoCorpo,undefined,false,e.defesaTipadaV1?golpeCorporalWilddraw(e.bioma,m):undefined,m,motivoGolpeDerrotaWilddraw(golpeCorporalWilddraw(e.bioma,m)));}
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
      if(e.eventos.length<80)e.eventos.push({tipo:"nota",x:p.controle.x,y:p.controle.y,texto:"Perigo desarmado",feedbackV1:"objetivo"});
      continue;
    }
    const fase=fasePerigoWilddraw(p,tempo);
    if(!fase.pulso)continue;
    for(const j of e.jogadores)if(viva(j)&&perto(j,p)<=p.raio)ferir(e,j,perfil.dano,undefined,true,e.defesaTipadaV1?golpePerigoWilddraw(p.tipo,e.bioma):undefined,p,motivoGolpeDerrotaWilddraw(golpePerigoWilddraw(p.tipo,e.bioma),true));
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
      const alvo=coopSaqueIndividual(e)&&ehSaque(item)&&item.donoSaque!==undefined?donoSaqueElegivel(e,item,true):alvoImantadoSentinelaWilddraw(item,e.jogadores);if(!alvo)return true;
      if(!avancarItemSentinelaWilddraw(item,alvo))return true;
      if(item.tipo==="moeda"||item.tipo==="diamante")recolherSaque(e,alvo,item);else consome(e,alvo,item.tipo);
      return false;
    }
    if(item.tipo==="moeda"||item.tipo==="diamante"){
      const j=coopSaqueIndividual(e)&&item.donoSaque!==undefined?donoSaqueElegivel(e,item):e.jogadores.filter(viva).sort((a,b)=>perto(item,a)-perto(item,b))[0];if(!j)return true;
      const d=perto(item,j);if(d<.67){recolherSaque(e,j,item);return false;}
      if(e.sentinela||d<1.8){const v=Math.min(d,e.sentinela?.18:.09);item.x+=(j.x-item.x)/d*v;item.y+=(j.y-item.y)/d*v;}
      return true;
    }
    const j=e.jogadores.find(p=>viva(p)&&perto(item,p)<.67);if(!j)return true;consome(e,j,item.tipo);return false;
  });
  if(e.arenaPveV1){
    if(!e.jogadores.some(viva)){terminar(e,false);return;}
    if(!e.monstros.length){
      const a=e.arenaPveV1;
      if(e.andar===3&&!a.guardiaoInvocado){
        if(!a.entrada||e.jogadores.reduce((s,j)=>s+j.abates,0)-a.abatesBase<a.entrada){terminar(e,false);return;}
        e.pulsos=[];nascerChefe(e,"chefe");
        if(e.monstros.length!==1){terminar(e,false);return;}
        a.guardiaoInvocado=true;a.entrada++;e.relógio=Math.max(e.relógio,55*60);
        for(const j of e.jogadores)if(viva(j)){curar(e,j,j.teto*.25);nota(e,j,"Guardião final!",j.id);}
        return;
      }
      if(!concluirArenaPveWilddraw(e.arenaPveV1,e.jogadores,e.chefes)){terminar(e,false);return;}
      if(e.andar===3)terminar(e,true);else iniciarAndar(e);
    }else if(e.relógio<=0)terminar(e,false);
    return;
  }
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
    if(e.chefeVencido&&(!e.objetivoCapitulo||e.objetivoCapitulo.concluido)&&!e.monstros.some(m=>m.classe==="subchefe")&&!Object.keys(e.ofertas).length&&!e.itens.some(i=>i.tipo==="equipamento"&&e.jogadores.some(j=>j.id===i.donoSaque&&viva(j)))){marcarVitoriaRecorrenteWilddraw(e);registrarConclusaoCapituloLimiar(e);recolherRestante(e);if(e.capituloReplay)terminar(e,true);else{const niveis=premiarXPConclusaoCapitulo(e);iniciarAndar(e);for(const [j,n] of niveis){if(e.ofertas[j.id])j.fila+=n;else if(n){oferecer(e,j,"nível");j.fila+=n-1;}}}}
    return;
  }
  if(e.modo==="objetivos"){
    if(objetivoLimiar(e.andar,e.rotaObjetivos?.atual).id==="resistir"&&e.relógio>0&&e.stageTimer%(e.balanceamentoModoV1?intervaloReforcoBalanceadoWilddraw(e.balanceamentoModoV1):130)===0&&e.monstros.length<20)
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
  if(e.provaRelicarioV1){
    const p=e.provaRelicarioV1;
    if(provaRelicarioCumpridaWilddraw(p,e.stageTimer)){
      if(Object.keys(e.ofertas).length)return;
      p.vencidas++;recolherRestante(e);
      if(e.andar===10)terminar(e,true);else iniciarAndar(e);
    }else if(e.relógio<=0||((p.tipo==="elite"&&!p.elite||p.tipo==="guardiao"&&!p.guardiao)&&!e.monstros.some(m=>m.id===p.alvo)))terminar(e,false);
    else if(e.stageTimer%(e.balanceamentoModoV1?intervaloReforcoBalanceadoWilddraw(e.balanceamentoModoV1):300)===0&&e.monstros.length<Math.min(16,2+2*e.jogadores.length))nascerProvaRelicario(e);
    return;
  }
  if((e.modo==="surto"||e.modo==="selo")&&e.relógio>0&&e.stageTimer%130===0&&e.monstros.length<20){if(e.combateV3)nascerAleatorio(e);else nascer(e,e.andar%3===0?"vigia":"vesper");}
  const fim=e.cercoInfinito?!e.monstros.length&&(!(e.sentinela&&e.combateV3)||!e.itens.length)&&(!e.missaoCercoV1||e.missaoCercoV1.tipo!=="guardiao"||e.chefes>e.missaoCercoV1.chefesBase):e.modo==="surto"?e.relógio<=0&&(!seráChefe(e)||!e.monstros.some(m=>m.tipo==="colosso")):
    e.modo==="selo"?e.favor>=2+e.jogadores.length*2&&(!seráChefe(e)||!e.monstros.some(m=>m.tipo==="colosso")):!e.monstros.length;
  if((fim||e.modo==="selo"&&!e.monstros.length&&e.relógio<=0)&&(!e.fluxoV2||!Object.keys(e.ofertas).length)){if(e.missaoCercoV1)concluirMissaoCercoWilddraw(e.missaoCercoV1,e);if(e.combateV3)recolherRestante(e);if(e.limite>0&&e.andar>=e.limite)terminar(e,true);else iniciarAndar(e);}
}
