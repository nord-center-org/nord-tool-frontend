import { elevacaoSentinelaWilddraw, fracaoTorreVisualWilddraw } from "./torreSentinelaWilddraw";
import { type EstadoLimiar, type JogadorLimiar, especialEquipadoLimiar, próximoNível } from "@/react-app/utils/games/limiar";
import { poseDropEquipamentoWilddraw } from "./lootFisicoWilddraw";
import { PERFIL_PERIGO_WILDDRAW, perfilPerigoVisualWilddraw, fasePerigoWilddraw, TICKS_DESARME_WILDDRAW, perigoProximoWilddraw } from "@/react-app/utils/games/perigosCapituloWilddraw";
import { textoAcontecimentoWilddraw, RAIO_ACONTECIMENTO_WILDDRAW } from "../../../../utils/games/acontecimentoWilddraw";
import { resumoConsequenciaArcoWilddraw } from "@/react-app/utils/games/consequenciaArcoWilddraw";
import { alvoPendenteObjetivoWilddraw, resumoCapituloObjetivoWilddraw } from "@/react-app/utils/games/objetivoCapituloWilddraw";
import { classeHibridaValidaWilddraw, CLASSES_HIBRIDAS_WILDDRAW } from "./classesHibridasWilddraw";
import { familiasAtivasWilddraw, LIMITE_FAMILIAS_ATIVAS_WILDDRAW, NOMES_FAMILIAS_ATIVAS_WILDDRAW } from "@/react-app/utils/games/limitePoderesWilddraw";
import { ESPECIAIS_EQUIPAMENTO_WILDDRAW } from "@/react-app/utils/games/especialEquipamentoWilddraw";
import { disponivelTrocaWilddraw } from "./trocaArmaWilddraw";
import { resumoObjetivoLimiar } from "@/react-app/utils/games/objetivosLimiar";
import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw";
import { nomeCapituloWilddraw, formatarCapituloWilddraw } from "./capitulosWilddraw";
import { sementeDoAndarWilddraw, mapaDaPartidaWilddraw } from "./mapaPartidaWilddraw";
import { NOMES_ARQUEIROS } from "@/react-app/utils/games/nomesArqueiros";
import { ecossistemaSubBiomaWilddraw } from "./ecossistemasSubBiomasWilddraw";
import { fatoresDificuldadeCapituloWilddraw } from "../../../../utils/games/dificuldadeCapituloWilddraw.ts";
import { resumoEsquivaHudWilddraw } from "./preferenciasHudWilddraw";
import { MOTOR_COMPETICAO_V22 } from "./replayCompeticaoV22Wilddraw";
import { resumoDefesaSentinelaWilddraw } from "@/react-app/utils/games/defesaSentinelaWilddraw";
import { textoClimaWilddraw } from "@/react-app/utils/games/climaWilddraw";
import { instrucaoSegredoCapituloWilddraw } from "../../../../utils/games/segredoCapituloWilddraw";
import { instrucaoDestruicaoWilddraw } from "../../../../utils/games/destruicaoWilddraw";
import { instrucaoObjetoWilddraw } from "../../../../utils/games/objetosBiomaWilddraw";
import { textoMissaoCercoWilddraw } from "../../../../utils/games/missaoCercoWilddraw";
import { textoArenaPveWilddraw } from "@/react-app/utils/games/arenaPveWilddraw";
import { textoProvaRelicarioWilddraw } from "@/react-app/utils/games/provasRelicarioWilddraw";
import { resumoFestivalWilddraw } from "./replayCompeticaoV23Wilddraw";
import { fichaDaPartida } from "./mobsPartidaWilddraw";
import { golpeChefeFinalWilddraw, dicaChefeFinalWilddraw } from "../../../../utils/games/chefesFinaisWilddraw.ts";
import { golpeSubchefeWilddraw } from "../../../../utils/games/subchefesWilddraw.ts";
import { CORES_JOGADORES } from "../../central/sprites";
import { pintarEtiquetaPartidaWilddraw } from "./etiquetaPartidaWilddraw";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { perfilFeedbackWilddraw, selecionarFeedbackWilddraw, estiloFeedbackWilddraw, linhasFeedbackWilddraw } from "./feedbackWilddraw";
import type { ContextoRecursosMotorLimiarWilddraw } from './recursosMotorLimiarWilddraw';
import type { ContextoEconomiaMotorLimiarWilddraw } from './economiaMotorLimiarWilddraw';
export function criarHudMotorLimiarWilddraw(ctxBaseMotor:ContextoRecursosMotorLimiarWilddraw, ctxEconomiaMotor:ContextoEconomiaMotorLimiarWilddraw){
function ponto(x:number,y:number,z:number){return ctxBaseMotor.visual&&ctxBaseMotor.cena?ctxBaseMotor.cena.ponto(x,y,z,ctxBaseMotor.w,ctxBaseMotor.h):{x:x*ctxBaseMotor.u+ctxBaseMotor.dx,y:(y-z*.78)*ctxBaseMotor.u+ctxBaseMotor.dy};} function pontoJogador(x:number,y:number,z:number){return ctxBaseMotor.visual&&ctxBaseMotor.cena?ctxBaseMotor.cena.pontoJogador(x,y,z,ctxBaseMotor.w,ctxBaseMotor.h):ponto(x,y,z+(ctxBaseMotor.e?.sentinela?elevacaoSentinelaWilddraw()*fracaoTorreVisualWilddraw(ctxBaseMotor.e.defesaSentinela,ctxBaseMotor.e.passo):0));}
function desenharSaqueEquipamento(s:EstadoLimiar){
    const raridades={comum:"Comum",incomum:"Incomum",rara:"Raro",epica:"Épico"} as const;
    const eu=s.jogadores[ctxBaseMotor.próprio],itens=s.itens.filter(i=>i.tipo==="equipamento"&&i.fichaLoot&&i.donoSaque===ctxBaseMotor.próprio);
    ctxBaseMotor.cv.dataset.equipamentosChao=String(itens.length);
    // Identifica explicitamente o equipamento, sem confundir com moedas e números de dano.
    for(const i of itens.sort((a,b)=>eu?Math.hypot(a.x-eu.x,a.y-eu.y)-Math.hypot(b.x-eu.x,b.y-eu.y):a.id-b.id).slice(0,4)){
      const p=ponto(i.x,i.y,1.50),v=poseDropEquipamentoWilddraw(i.fichaLoot,ctxBaseMotor.tempo,i.id);
      if(p.x<20||p.x>ctxBaseMotor.w-20||p.y<42||p.y>ctxBaseMotor.h-12)continue;
      ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.font="700 "+Math.max(10,Math.min(13,ctxBaseMotor.u*.46))+"px Alegreya Wilddraw, Georgia, serif";
      const titulo="Saque • "+raridades[v.raridade],larg=Math.min(132,Math.max(78,ctxBaseMotor.ctx.measureText(titulo).width+16)),x=Math.max(larg/2+4,Math.min(ctxBaseMotor.w-larg/2-4,p.x)),y=p.y-12;
      ctxBaseMotor.ctx.fillStyle="#13211eea";ctxBaseMotor.ctx.strokeStyle=v.cor;ctxBaseMotor.ctx.lineWidth=1.2;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.roundRect(x-larg/2,y-15,larg,20,5);ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
      ctxBaseMotor.ctx.fillStyle=v.luz;ctxBaseMotor.ctx.textAlign="center";ctxBaseMotor.ctx.textBaseline="middle";ctxBaseMotor.ctx.fillText(titulo,x,y-5,larg-8);
      ctxBaseMotor.ctx.fillStyle=v.luz;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(x-4,y+5);ctxBaseMotor.ctx.lineTo(x+4,y+5);ctxBaseMotor.ctx.lineTo(x,y+10);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.restore();
    }
  }
function desenharDefesaSentinela(s:EstadoLimiar){
    const d=s.defesaSentinela;if(!d)return;
    const atingido=s.passo-d.sinalDano<18,cor=d.integridade<=0?"#7d7771":atingido?"#ff9b8b":d.escudo?"#9edcff":"#e9ca81";
    ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.strokeStyle=cor;ctxBaseMotor.ctx.lineWidth=2;const p=d.integridade>0?pontoJogador(d.x,d.y,1.72):ponto(d.x,d.y,.32);
    ctxBaseMotor.ctx.translate(p.x,p.y);ctxBaseMotor.ctx.fillStyle="#15231de9";ctxBaseMotor.ctx.strokeStyle=cor;ctxBaseMotor.ctx.lineJoin="round";
    ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(0,-14);ctxBaseMotor.ctx.lineTo(12,-10);ctxBaseMotor.ctx.lineTo(10,2);ctxBaseMotor.ctx.quadraticCurveTo(7,10,0,14);ctxBaseMotor.ctx.quadraticCurveTo(-7,10,-10,2);ctxBaseMotor.ctx.lineTo(-12,-10);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
    ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(-5,0);ctxBaseMotor.ctx.lineTo(-1,4);ctxBaseMotor.ctx.lineTo(6,-5);ctxBaseMotor.ctx.stroke();
    ctxBaseMotor.ctx.fillStyle="#17241ee6";ctxBaseMotor.ctx.fillRect(-28,18,56,6);ctxBaseMotor.ctx.fillStyle=cor;ctxBaseMotor.ctx.fillRect(-28,18,56*Math.max(0,d.integridade/d.max),6);
    ctxBaseMotor.ctx.restore();
  }
function desenharPerigos(s:EstadoLimiar){
    if(!s.perigosCapitulo?.length||s.fase!=="batalha")return;
    ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.lineJoin="round";ctxBaseMotor.ctx.lineCap="round";
    for(const p of s.perigosCapitulo){
      if(p.desarmado)continue;
      const c=PERFIL_PERIGO_WILDDRAW[p.tipo],perfil=perfilPerigoVisualWilddraw(s.bioma),f=fasePerigoWilddraw(p,s.tempoCapitulo??0),at=f.fase==="ativo",av=f.fase==="aviso";
      const centro=ponto(p.x,p.y,.08);
      if(centro.x>=-120&&centro.x<=ctxBaseMotor.w+120&&centro.y>=-120&&centro.y<=ctxBaseMotor.h+120){
        ctxBaseMotor.ctx.strokeStyle=av?"#ffdf8a":at?c.cor:c.cor+"89";
        ctxBaseMotor.ctx.fillStyle=at?c.cor+(ctxBaseMotor.visual?"25":"58"):av?"#ffd87838":c.cor+"12";ctxBaseMotor.ctx.lineWidth=av||at?2.6:1.3;
        ctxBaseMotor.ctx.setLineDash(av?[6,4]:[]);
        ctxBaseMotor.ctx.beginPath();
        for(let i=0;i<=32;i++){const ag=i*Math.PI/16,q=ponto(p.x+Math.cos(ag)*p.raio,p.y+Math.sin(ag)*p.raio,.07);if(!i)ctxBaseMotor.ctx.moveTo(q.x,q.y);else ctxBaseMotor.ctx.lineTo(q.x,q.y);}
        ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.setLineDash([]);
        if(!ctxBaseMotor.visual)for(let i=0;i<8;i++){
          const ag=i*Math.PI/4+ctxBaseMotor.tempo*.34,q=ponto(p.x+Math.cos(ag)*p.raio*.62,p.y+Math.sin(ag)*p.raio*.62,.10),r=at?5+Math.sin(ctxBaseMotor.tempo*8+i)*1.4:3;
          ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.translate(q.x,q.y);ctxBaseMotor.ctx.strokeStyle=c.cor;ctxBaseMotor.ctx.fillStyle=c.cor;ctxBaseMotor.ctx.globalAlpha=at?.94:av?.72:.34;
          if(p.tipo==="espinhos"){ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(-r,3);ctxBaseMotor.ctx.lineTo(0,-r*1.7);ctxBaseMotor.ctx.lineTo(r,3);ctxBaseMotor.ctx.closePath();if(at)ctxBaseMotor.ctx.fill();else ctxBaseMotor.ctx.stroke();}
          else if(p.tipo==="gelo"){for(let k=0;k<3;k++){const a=k*Math.PI/3;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctxBaseMotor.ctx.lineTo(-Math.cos(a)*r,-Math.sin(a)*r);ctxBaseMotor.ctx.stroke();}}
          else if(p.tipo==="brasas"){ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(-r,3);ctxBaseMotor.ctx.quadraticCurveTo(-r*1.2,-r/2,0,-r*1.8);ctxBaseMotor.ctx.quadraticCurveTo(r*1.2,-r/2,r,3);ctxBaseMotor.ctx.closePath();if(at)ctxBaseMotor.ctx.fill();else ctxBaseMotor.ctx.stroke();}
          else {ctxBaseMotor.ctx.rotate(Math.PI/4+ag);ctxBaseMotor.ctx.strokeRect(-r*.65,-r*.65,r*1.3,r*1.3);}
          ctxBaseMotor.ctx.restore();
        }
        if(av||at){const q=ponto(p.x,p.y,.55);ctxBaseMotor.ctx.font="bold 11px system-ui";ctxBaseMotor.ctx.textAlign="center";ctxBaseMotor.ctx.textBaseline="middle";ctxBaseMotor.ctx.strokeStyle="#101a15";ctxBaseMotor.ctx.lineWidth=4;ctxBaseMotor.ctx.strokeText(av?"CUIDADO":perfil.nome,q.x,q.y-18);ctxBaseMotor.ctx.fillStyle=av?"#ffdf8a":c.cor;ctxBaseMotor.ctx.fillText(av?"CUIDADO":perfil.nome,q.x,q.y-18);}
      }
      const q=ponto(p.controle.x,p.controle.y,.35);
      if(q.x>=-14&&q.x<=ctxBaseMotor.w+14&&q.y>=-18&&q.y<=ctxBaseMotor.h+18){
        ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.translate(q.x,q.y);ctxBaseMotor.ctx.fillStyle="#213129e8";ctxBaseMotor.ctx.strokeStyle="#b9f4db";ctxBaseMotor.ctx.lineWidth=1.7;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(0,-8,12,0,Math.PI*2);ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
        ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(-6,-3);ctxBaseMotor.ctx.lineTo(6,-3);ctxBaseMotor.ctx.moveTo(-2,-3);ctxBaseMotor.ctx.lineTo(3,-14);ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(3,-14,2.6,0,Math.PI*2);ctxBaseMotor.ctx.fillStyle="#b9f4db";ctxBaseMotor.ctx.fill();
        if(p.desarme){ctxBaseMotor.ctx.fillStyle="#17231c";ctxBaseMotor.ctx.fillRect(-15,7,30,4);ctxBaseMotor.ctx.fillStyle="#b9f4db";ctxBaseMotor.ctx.fillRect(-15,7,30*p.desarme/TICKS_DESARME_WILDDRAW,4);}
        ctxBaseMotor.ctx.restore();
      }
    }
    ctxBaseMotor.ctx.restore();
  }
function desenharAcontecimento(s:EstadoLimiar){
    const a=s.acontecimentoV1,j=s.jogadores[ctxBaseMotor.próprio],info=textoAcontecimentoWilddraw(s,j);if(!a||!info||!j||s.fase!=="batalha")return;
    const alvo=a.tipo==="cacada"&&a.fase==="ativo"?s.monstros.find(m=>m.id===a.alvo&&m.vida>0):undefined,centro=alvo??a,q=ponto(centro.x,centro.y,.10),raio=alvo?(alvo.tipo==="vigia"?.74:.68):RAIO_ACONTECIMENTO_WILDDRAW;
    ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.lineWidth=2;ctxBaseMotor.ctx.strokeStyle=info.cor;ctxBaseMotor.ctx.fillStyle=info.cor+"28";ctxBaseMotor.ctx.setLineDash([5,5]);ctxBaseMotor.ctx.beginPath();for(let i=0;i<=40;i++){const t=i*Math.PI/20,g=ponto(centro.x+Math.cos(t)*raio,centro.y+Math.sin(t)*raio,.045);if(!i)ctxBaseMotor.ctx.moveTo(g.x,g.y);else ctxBaseMotor.ctx.lineTo(g.x,g.y);}ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.setLineDash([]);
    if(q.x>=12&&q.x<=ctxBaseMotor.w-12&&q.y>=12&&q.y<=ctxBaseMotor.h-12){
      const h0=alvo?1.2:a.tipo==="mercador"?.84:.65,rot=ponto(centro.x,centro.y,h0);ctxBaseMotor.ctx.translate(rot.x,rot.y);ctxBaseMotor.ctx.fillStyle="#17261fef";ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(0,-10,12,0,Math.PI*2);ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.strokeStyle=info.cor;ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.fillStyle=info.cor;ctxBaseMotor.ctx.font="bold 14px system-ui";ctxBaseMotor.ctx.textAlign="center";ctxBaseMotor.ctx.textBaseline="middle";ctxBaseMotor.ctx.fillText(a.tipo==="cacada"?"◆":a.tipo==="mercador"?"✦":"✧",0,-10);
      if(!ctxBaseMotor.visual&&!alvo){ctxBaseMotor.ctx.fillStyle=info.cor+"88";ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.ellipse(0,12,10,6,0,0,Math.PI*2);ctxBaseMotor.ctx.fill();}
      ctxBaseMotor.ctx.font="bold 10px system-ui";ctxBaseMotor.ctx.strokeStyle="#101a15";ctxBaseMotor.ctx.lineWidth=4;const txt=a.fase==="oferta"?(a.aceite?"ACEITAR "+Math.floor(a.aceite/45*100)+"%":"OPCIONAL"):a.tipo==="cacada"?"ALVO ESPECIAL":Math.floor(a.progresso/180*100)+"%";
      ctxBaseMotor.ctx.strokeText(txt,0,-27);ctxBaseMotor.ctx.fillStyle=info.cor;ctxBaseMotor.ctx.fillText(txt,0,-27);
    }else{
      const x=Math.max(22,Math.min(ctxBaseMotor.w-22,q.x)),y=Math.max(124,Math.min(ctxBaseMotor.h-85,q.y)),ang=Math.atan2(q.y-ctxBaseMotor.h*.5,q.x-ctxBaseMotor.w*.5);
      ctxBaseMotor.ctx.translate(x,y);ctxBaseMotor.ctx.rotate(ang);ctxBaseMotor.ctx.fillStyle="#15251eea";ctxBaseMotor.ctx.strokeStyle=info.cor;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(11,0);ctxBaseMotor.ctx.lineTo(-7,-8);ctxBaseMotor.ctx.lineTo(-3,0);ctxBaseMotor.ctx.lineTo(-7,8);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
    }
    ctxBaseMotor.ctx.restore();
  }
function desenharConsequenciaArco(s:EstadoLimiar){
    const m=s.consequenciaArcoV1;if(!m||m.concluida||s.fase!=="batalha")return;
    const a=m.alvos.find(a=>a.progresso<a.meta);if(!a)return;
    const p=resumoConsequenciaArcoWilddraw(m),q=ponto(a.x,a.y,.08);
    ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.lineWidth=2;ctxBaseMotor.ctx.strokeStyle=p.cor;ctxBaseMotor.ctx.fillStyle=p.cor+"25";
    if(q.x<20||q.x>ctxBaseMotor.w-20||q.y<80||q.y>ctxBaseMotor.h-60){const x=Math.max(28,Math.min(ctxBaseMotor.w-28,q.x)),y=Math.max(135,Math.min(ctxBaseMotor.h-95,q.y));ctxBaseMotor.ctx.translate(x,y);ctxBaseMotor.ctx.rotate(Math.atan2(q.y-ctxBaseMotor.h/2,q.x-ctxBaseMotor.w/2));ctxBaseMotor.ctx.fillStyle="#1b2b24ed";ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(13,0);ctxBaseMotor.ctx.lineTo(-7,-8);ctxBaseMotor.ctx.lineTo(-3,0);ctxBaseMotor.ctx.lineTo(-7,8);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.restore();return;}
    ctxBaseMotor.ctx.beginPath();for(let i=0;i<=32;i++){const t=i*Math.PI/16,g=ponto(a.x+Math.cos(t)*p.raio,a.y+Math.sin(t)*p.raio,.055);if(!i)ctxBaseMotor.ctx.moveTo(g.x,g.y);else ctxBaseMotor.ctx.lineTo(g.x,g.y);}ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
    const h0=ponto(a.x,a.y,.72);ctxBaseMotor.ctx.translate(h0.x,h0.y-12);ctxBaseMotor.ctx.fillStyle="#1c302aee";ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(0,0,15,0,Math.PI*2);ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
    ctxBaseMotor.ctx.beginPath();if(m.rota==="investigar"){ctxBaseMotor.ctx.moveTo(-7,-3);ctxBaseMotor.ctx.lineTo(0,-7);ctxBaseMotor.ctx.lineTo(7,-3);ctxBaseMotor.ctx.lineTo(0,7);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.moveTo(-3,-1);ctxBaseMotor.ctx.lineTo(3,-1);}else{ctxBaseMotor.ctx.moveTo(0,-8);ctxBaseMotor.ctx.lineTo(7,-5);ctxBaseMotor.ctx.lineTo(6,2);ctxBaseMotor.ctx.quadraticCurveTo(3,6,0,8);ctxBaseMotor.ctx.quadraticCurveTo(-3,6,-6,2);ctxBaseMotor.ctx.lineTo(-7,-5);ctxBaseMotor.ctx.closePath();}ctxBaseMotor.ctx.stroke();
    ctxBaseMotor.ctx.fillStyle="#14221adb";ctxBaseMotor.ctx.fillRect(-17,19,34,4);ctxBaseMotor.ctx.fillStyle=p.cor;ctxBaseMotor.ctx.fillRect(-17,19,34*a.progresso/a.meta,4);ctxBaseMotor.ctx.restore();
  }
function desenharEmboscada(s:EstadoLimiar){
    const a=s.emboscadaV1;if(!a||s.fase!=="batalha")return;
    const progresso=Math.max(0,Math.min(1,((s.tempoCapitulo??0)-a.inicio)/(a.chega-a.inicio)));
    ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.lineJoin="round";ctxBaseMotor.ctx.lineWidth=2.5;ctxBaseMotor.ctx.strokeStyle="#ffb86a";ctxBaseMotor.ctx.fillStyle="#ff7b492b";
    for(const p of a.pontos){
      const q=ponto(p.x,p.y,.08),visivel=q.x>=24&&q.x<=ctxBaseMotor.w-24&&q.y>=76&&q.y<=ctxBaseMotor.h-45;
      if(!visivel){const x=Math.max(24,Math.min(ctxBaseMotor.w-24,q.x)),y=Math.max(100,Math.min(ctxBaseMotor.h-75,q.y));ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.translate(x,y);ctxBaseMotor.ctx.rotate(Math.atan2(q.y-ctxBaseMotor.h/2,q.x-ctxBaseMotor.w/2));ctxBaseMotor.ctx.fillStyle="#351e18ee";ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(15,0);ctxBaseMotor.ctx.lineTo(-8,-9);ctxBaseMotor.ctx.lineTo(-5,0);ctxBaseMotor.ctx.lineTo(-8,9);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.restore();continue;}
      ctxBaseMotor.ctx.beginPath();for(let i=0;i<=28;i++){const t=i*Math.PI/14,g=ponto(p.x+Math.cos(t)*.85,p.y+Math.sin(t)*.85,.06);if(!i)ctxBaseMotor.ctx.moveTo(g.x,g.y);else ctxBaseMotor.ctx.lineTo(g.x,g.y);}ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.setLineDash([6,4]);ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.setLineDash([]);
      const h0=ponto(p.x,p.y,.75);ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.translate(h0.x,h0.y);ctxBaseMotor.ctx.fillStyle="#331b16f2";ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(0,-12,15,0,Math.PI*2);ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
      ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(0,-12,11,-Math.PI/2,-Math.PI/2+Math.PI*2*progresso);ctxBaseMotor.ctx.stroke();
      ctxBaseMotor.ctx.fillStyle="#ffe1a6";ctxBaseMotor.ctx.font="bold 17px system-ui";ctxBaseMotor.ctx.textAlign="center";ctxBaseMotor.ctx.textBaseline="middle";ctxBaseMotor.ctx.fillText("!",0,-12);ctxBaseMotor.ctx.restore();
    }ctxBaseMotor.ctx.restore();
  }
function desenharObjetivo(s:EstadoLimiar){
    const obj=s.objetivoCapitulo,j=s.jogadores[ctxBaseMotor.próprio];
    if(!obj||obj.concluido||s.fase!=="batalha"||!j)return;
    const alvo=alvoPendenteObjetivoWilddraw(obj,j);
    const cor=obj.tipo==="resgate"?"#ffe4a6":obj.tipo==="defesa"?"#92e9d9":"#c1befc";
    ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.lineWidth=2;ctxBaseMotor.ctx.textAlign="center";ctxBaseMotor.ctx.textBaseline="middle";ctxBaseMotor.ctx.font="bold 12px system-ui";
    for(const [i,a] of obj.alvos.entries()){
      if(a.progresso>=a.meta)continue;
      const p=ponto(a.x,a.y,.7);
      if(p.x<12||p.x>ctxBaseMotor.w-12||p.y<12||p.y>ctxBaseMotor.h-12){
        if(a!==alvo)continue;
        const cx=ctxBaseMotor.w/2,cy=ctxBaseMotor.h/2,dx=p.x-cx,dy=p.y-cy,k=Math.min((cx-30)/Math.max(1,Math.abs(dx)),(cy-70)/Math.max(1,Math.abs(dy)));
        const x=cx+dx*Math.max(0,k),y=cy+dy*Math.max(0,k),ag=Math.atan2(dy,dx);
        ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.translate(x,y);ctxBaseMotor.ctx.rotate(ag);ctxBaseMotor.ctx.fillStyle="#171d18ee";ctxBaseMotor.ctx.strokeStyle=cor;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(16,0);ctxBaseMotor.ctx.lineTo(-7,-10);ctxBaseMotor.ctx.lineTo(-4,0);ctxBaseMotor.ctx.lineTo(-7,10);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();ctxBaseMotor.ctx.restore();continue;
      }
      ctxBaseMotor.ctx.strokeStyle=cor;ctxBaseMotor.ctx.fillStyle="#26363032";ctxBaseMotor.ctx.beginPath();
      for(let n=0;n<=24;n++){const ang=n*Math.PI*2/24,q=ponto(a.x+Math.cos(ang)*a.raio,a.y+Math.sin(ang)*a.raio,.05);if(n===0)ctxBaseMotor.ctx.moveTo(q.x,q.y);else ctxBaseMotor.ctx.lineTo(q.x,q.y);}
      ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
      const oscilacao=Math.sin(ctxBaseMotor.tempo*3+i)*3,py=p.y-14+oscilacao;
      ctxBaseMotor.ctx.fillStyle="#18231bea";ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(p.x,py,14,0,Math.PI*2);ctxBaseMotor.ctx.fill();ctxBaseMotor.ctx.stroke();
      ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.translate(p.x,py);ctxBaseMotor.ctx.strokeStyle=cor;ctxBaseMotor.ctx.fillStyle=cor;ctxBaseMotor.ctx.lineWidth=1.5;ctxBaseMotor.ctx.lineJoin="round";ctxBaseMotor.ctx.lineCap="round";
      if(obj.tipo==="resgate"){
        ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(0,-5,3,0,Math.PI*2);ctxBaseMotor.ctx.fill();
        ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(-6,3);ctxBaseMotor.ctx.lineTo(-6,0);ctxBaseMotor.ctx.quadraticCurveTo(0,-2,6,0);ctxBaseMotor.ctx.lineTo(6,3);ctxBaseMotor.ctx.lineTo(3,3);ctxBaseMotor.ctx.lineTo(2,8);ctxBaseMotor.ctx.lineTo(-2,8);ctxBaseMotor.ctx.lineTo(-3,3);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.stroke();
      }else if(obj.tipo==="defesa"){
        ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(0,-8);ctxBaseMotor.ctx.lineTo(7,-5);ctxBaseMotor.ctx.lineTo(6,2);ctxBaseMotor.ctx.quadraticCurveTo(3,6,0,9);ctxBaseMotor.ctx.quadraticCurveTo(-3,6,-6,2);ctxBaseMotor.ctx.lineTo(-7,-5);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.stroke();
        ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(-3,0);ctxBaseMotor.ctx.lineTo(-.5,3);ctxBaseMotor.ctx.lineTo(4,-3);ctxBaseMotor.ctx.stroke();
      }else{
        ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(6,-7);ctxBaseMotor.ctx.lineTo(2,3);ctxBaseMotor.ctx.lineTo(-7,7);ctxBaseMotor.ctx.lineTo(-3,-2);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.stroke();
        ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.moveTo(6,-7);ctxBaseMotor.ctx.lineTo(-3,-2);ctxBaseMotor.ctx.lineTo(2,3);ctxBaseMotor.ctx.closePath();ctxBaseMotor.ctx.fill();
      }
      ctxBaseMotor.ctx.restore();
      ctxBaseMotor.ctx.fillStyle="#14211ad9";ctxBaseMotor.ctx.fillRect(p.x-18,py+18,36,5);ctxBaseMotor.ctx.fillStyle=cor;ctxBaseMotor.ctx.fillRect(p.x-18,py+18,36*Math.min(1,a.progresso/a.meta),5);
    }
    ctxBaseMotor.ctx.restore();
  }
function hud(s:EstadoLimiar,j:JogadorLimiar){
    const classe=s.classesHibridasV1&&classeHibridaValidaWilddraw(j.classePerfilV1)&&j.classePerfilV1!=="viajante"?CLASSES_HIBRIDAS_WILDDRAW[j.classePerfilV1]:undefined;ctxBaseMotor.classeHud.hidden=!classe;
    if(classe){if(ctxBaseMotor.classeHud.textContent!==classe.curto)ctxBaseMotor.classeHud.textContent=classe.curto;ctxBaseMotor.classeHud.title=classe.nome;}
    ctxBaseMotor.ativosHud.hidden=!s.limiteAtivosV1;
    if(s.limiteAtivosV1){const familias=familiasAtivasWilddraw(j.cartas),txt=`Ativos ${familias.length}/${LIMITE_FAMILIAS_ATIVAS_WILDDRAW}`;if(ctxBaseMotor.ativosHud.textContent!==txt)ctxBaseMotor.ativosHud.textContent=txt;ctxBaseMotor.ativosHud.title=`${familias.map(f=>NOMES_FAMILIAS_ATIVAS_WILDDRAW[f]).join(", ")||"Nenhuma família ativa"}. Passivos livres.`;}
    const especial=ctxBaseMotor.recebendo?j.especialPublicoV1:especialEquipadoLimiar(s,j);
    ctxBaseMotor.especialBtn.hidden=!especial;
    if(especial){const p=ESPECIAIS_EQUIPAMENTO_WILDDRAW[especial.id],seg=Math.max(0,Math.ceil((especial.prontoEm-s.passo)/60));
      const txt=seg?`Especial · ${seg}s`:`Especial · ${p.nome}`;if(ctxBaseMotor.especialBtn.textContent!==txt)ctxBaseMotor.especialBtn.textContent=txt;
      ctxBaseMotor.especialBtn.title=`${p.nome}: ${p.descricao}. A+B / toque para usar.`;
      ctxBaseMotor.especialBtn.setAttribute("aria-label",`${p.nome}: ${seg?`${seg} segundos de recarga`:"pronto"}. A+B.`);
      ctxBaseMotor.especialBtn.disabled=ctxBaseMotor.recebendo||ctxBaseMotor.privada>=0||ctxBaseMotor.local<0||seg>0||s.fase!=="batalha"||Object.keys(s.ofertas).length>0||j.hp<=0;
    }
    ctxBaseMotor.armasHud.hidden=!disponivelTrocaWilddraw(j);
    if(!ctxBaseMotor.armasHud.hidden){const nomes:Record<string,string>={arco:"Arco",besta:"Besta",cajado:"Cajado","espada-curta":"Espada",varinha:"Varinha",funda:"Funda",arremesso:"Arremesso",adaga:"Adaga","espada-pesada":"Espadão",machado:"Machado","machado-pesado":"Machado grande",martelo:"Martelo","martelo-pesado":"Malho",lanca:"Lança"};
      const i="I · "+(nomes[j.armaPrincipalV1??"arco"]??"Arco"),ii="II · "+(nomes[j.armaReservaV1??"arco"]??"Arco");if(ctxBaseMotor.armaI.textContent!==i)ctxBaseMotor.armaI.textContent=i;if(ctxBaseMotor.armaII.textContent!==ii)ctxBaseMotor.armaII.textContent=ii;ctxBaseMotor.armaI.dataset.ativa=String(!j.armaAlternadaV1);ctxBaseMotor.armaII.dataset.ativa=String(!!j.armaAlternadaV1);ctxBaseMotor.armasHud.dataset.ativa=j.armaAlternadaV1?"2":"1";ctxBaseMotor.armasHud.dataset.troca=String(!!j.armaTrocaV1);ctxBaseMotor.trocaBar.hidden=!j.armaTrocaV1;ctxBaseMotor.trocaBar.value=j.armaTrocaV1?Math.max(0,Math.min(1,(s.passo-j.armaTrocaV1.inicio)/(j.armaTrocaV1.fim-j.armaTrocaV1.inicio))):0;}

    const objetivo=s.modo==="objetivos"?resumoObjetivoLimiar(s):null;
    const campanha=s.objetivoCapitulo?resumoCapituloObjetivoWilddraw(s.objetivoCapitulo,s.tempoCapitulo??0):null;
    const biomaCerco=s.cercoCenariosV1?BIOMAS_WILDDRAW.find(b=>b.id===s.bioma)?.nome:undefined;
    const travessiaCerco=Boolean(s.cercoCenariosV1&&s.andar>1&&s.andarCenario===s.andar&&(s.fase==="ofertas"||s.fase==="preparo"));
    const rot=s.provaRelicarioV1?"Relicário · "+(BIOMAS_WILDDRAW.find(b=>b.id===s.bioma)?.nome??s.bioma):s.arenaPveV1?"Páreo · "+(BIOMAS_WILDDRAW.find(b=>b.id===s.bioma)?.nome??s.bioma):biomaCerco?"Cerco · "+biomaCerco:objetivo?.titulo??s.tituloEvento??(Number.isInteger(s.sementeTerreno)
      ?nomeCapituloWilddraw(s.bioma,sementeDoAndarWilddraw(s.sementeTerreno!,s.andarCenario??s.andar)):NOMES_ARQUEIROS[s.modo]);
    const c=formatarCapituloWilddraw(s.andar);
    const etapa=s.provaRelicarioV1?"Selo":s.arenaPveV1?"Rodada":objetivo?"Missão":s.modo==="expedicao"?"Capítulo":"Onda";
    if(ctxBaseMotor.rotulo.textContent!==etapa)ctxBaseMotor.rotulo.textContent=etapa;
    if(ctxBaseMotor.nCap.textContent!==c){ctxBaseMotor.nCap.textContent=c;ctxBaseMotor.nCap.setAttribute("aria-label",etapa+" "+s.andar);}
    if(ctxBaseMotor.nomeCap.textContent!==rot){ctxBaseMotor.nomeCap.textContent=rot;const campo=mapaDaPartidaWilddraw(s)?.campo,eco=campo?ecossistemaSubBiomaWilddraw(campo,s.bioma):undefined;ctxBaseMotor.nomeCap.title=eco?`${eco.visual.titulo} · ${eco.clima.nome} · ${eco.flora}`:rot;ctxBaseMotor.nomeCap.setAttribute("aria-label",eco?rot+" · "+ctxBaseMotor.nomeCap.title:rot);}
    const status=`Nv. ${j.nível} · Vida ${Math.ceil(j.hp)}/${j.teto}`;
    if(ctxBaseMotor.nivelFicha.textContent!==status)ctxBaseMotor.nivelFicha.textContent=status;
    if(ctxBaseMotor.vida.max!==j.teto)ctxBaseMotor.vida.max=j.teto;
    if(ctxBaseMotor.vida.value!==Math.max(0,j.hp))ctxBaseMotor.vida.value=Math.max(0,j.hp);
    const atualizar=(el:HTMLElement,v:string)=>{if(el.textContent!==v)el.textContent=v;};
    const segundos=s.provaRelicarioV1||s.arenaPveV1?Math.ceil(s.relógio/60):Math.floor((s.tempoCapitulo??s.passo)/60);
    const semFim=!!(s.cercoCenariosV1||s.defesaSentinela);
    atualizar(ctxBaseMotor.relogio,semFim?"∞":Math.floor(segundos/60)+":"+String(segundos%60).padStart(2,"0"));ctxBaseMotor.relogio.title=semFim?"Sem limite de tempo":s.provaRelicarioV1?"Tempo restante do selo":s.arenaPveV1?"Tempo restante da rodada":"";
    atualizar(ctxBaseMotor.onda,String(s.onda??s.andar));
    const curva=s.dificuldadeCapituloV1;
    if(curva){const f=fatoresDificuldadeCapituloWilddraw(curva);ctxBaseMotor.onda.title=(curva.desafio?"Desafio especial · Dificuldade recalculada · Nível ":"Dificuldade fixada no capítulo · Nível ")+curva.nivel+" · Equipamento "+curva.equipamento+"/100 · Vida inimiga +"+Math.round((f.vida-1)*100)+"%";ctxBaseMotor.onda.dataset.dificuldadeCapitulo=String(curva.capitulo);if(curva.desafio)ctxBaseMotor.onda.dataset.desafioEspecial="true";else delete ctxBaseMotor.onda.dataset.desafioEspecial;}
    else{ctxBaseMotor.onda.title="";delete ctxBaseMotor.onda.dataset.dificuldadeCapitulo;delete ctxBaseMotor.onda.dataset.desafioEspecial;}
    atualizar(ctxBaseMotor.mobs,String(s.monstros.length));
    atualizar(ctxBaseMotor.moedas,String((j.moedas??0)+(j.id===ctxBaseMotor.local?ctxEconomiaMotor.moedasConclusaoConfirmadas:0)));atualizar(ctxBaseMotor.diamantes,String(j.diamantes??0));
    const maxXP=próximoNível(j,!!s.combateV3);
    if(ctxBaseMotor.xp.max!==maxXP)ctxBaseMotor.xp.max=maxXP;
    if(ctxBaseMotor.xp.value!==j.xp)ctxBaseMotor.xp.value=j.xp;
    const esquiva=resumoEsquivaHudWilddraw(j,s.passo,!!s.defesaSentinela,ctxBaseMotor.recebendo);
    atualizar(ctxBaseMotor.esquivaHud,esquiva.curto);ctxBaseMotor.esquivaHud.title=esquiva.detalhe;
    if(!ctxBaseMotor.previa&&!ctxBaseMotor.detalhesHud.hidden){
      atualizar(ctxBaseMotor.detalhesLinhas[0],classe?"Classe: "+classe.nome:"Classe: Viajante");
      atualizar(ctxBaseMotor.detalhesLinhas[1],"XP: "+Math.floor(j.xp)+"/"+maxXP);
      atualizar(ctxBaseMotor.detalhesLinhas[2],esquiva.detalhe);
      atualizar(ctxBaseMotor.detalhesLinhas[3],"Abates: "+(j.abates??0)+" · Pontos: "+j.pontos);
      atualizar(ctxBaseMotor.detalhesLinhas[4],s.limiteAtivosV1?(ctxBaseMotor.ativosHud.title||"Passivos livres."):"Talentos escolhidos: "+j.cartas.length);
    }
    const menuRota=!!s.rotaObjetivos?.escolha;
    const meta=menuRota?"Escolha o próximo caminho":(s.fase==="ofertas"||s.fluxoV2&&(s.ofertasPendentes??Object.keys(s.ofertas).length)>0)?(travessiaCerco?"Novo bioma · "+biomaCerco:"Escolha de upgrade"):
      campanha?.contador??objetivo?.contador??(s.cercoInfinito?"Sem limite":
      s.modo==="selo"?"Ecos "+s.favor+"/"+(2+s.jogadores.length*2):
      s.modo==="surto"||s.modo==="arena"?Math.ceil(s.relógio/60)+" s":"Esquiva "+(j.cargasEsquiva??2)+"/2");
    const mod=s.modificadorOnda;
    const modAtivo=mod&&mod.ate>s.passo;
    const temaMensal=ctxBaseMotor.sessaoCompeticao?.regras.versaoMotor===MOTOR_COMPETICAO_V22;
    ctxBaseMotor.limite.dataset.modificador=modAtivo?mod.tipo:"";
    const fortaleza=s.defesaSentinela?resumoDefesaSentinelaWilddraw(s.defesaSentinela):null;
    ctxBaseMotor.limite.dataset.santuario=fortaleza?String(s.defesaSentinela!.integridade):"";
    const segredo=s.rotaObjetivos&&!menuRota?(s.segredoRota?.revelado?s.segredoRota.titulo+" · Segredos "+s.rotaObjetivos.segredos+"/4":"Segredos "+s.rotaObjetivos.segredos+"/4"):"";
    const metaCompleta=(curva?.desafio?"Desafio especial · ":"")+(segredo?meta+" · "+segredo:meta);
    ctxBaseMotor.limite.dataset.missaoCerco=s.missaoCercoV1?.tipo??"";
    ctxBaseMotor.limite.dataset.rota=menuRota?"escolha":s.rotaObjetivos?.atual??"";
    const perigo=perigoProximoWilddraw(s.perigosCapitulo,j,s.tempoCapitulo??0);
    ctxBaseMotor.limite.dataset.perigo=perigo?.tipo??"";
    const clima=textoClimaWilddraw(s);ctxBaseMotor.limite.dataset.clima=clima?.fase??"";const acontecimento=textoAcontecimentoWilddraw(s,j);ctxBaseMotor.limite.dataset.acontecimento=s.acontecimentoV1?.fase??"";const instrucaoObjeto=instrucaoSegredoCapituloWilddraw(s,j)||instrucaoDestruicaoWilddraw(s,j)||instrucaoObjetoWilddraw(s,j);
    const metaBase=fortaleza?fortaleza.texto+" · "+((s.fase==="ofertas"||s.ofertasPendentes)?fortaleza.melhoria:fortaleza.evento):perigo?metaCompleta+" · "+perigo.texto:campanha?metaCompleta+(modAtivo?" · "+mod.nome+" "+Math.ceil((mod.ate-s.passo)/60)+"s":campanha.onda!=="Horda mista"?" · "+campanha.onda:""):modAtivo?(temaMensal?metaCompleta+" · "+mod.nome+" (regra da etapa)":mod.nome+" · "+Math.ceil((mod.ate-s.passo)/60)+"s"):metaCompleta;let textoMeta=acontecimento&&!instrucaoObjeto&&!clima?.alerta?(s.acontecimentoV1?.fase==="ativo"||s.acontecimentoV1&&Math.hypot(j.x-s.acontecimentoV1.x,j.y-s.acontecimentoV1.y)<1.45?acontecimento.texto:metaBase+" · "+acontecimento.nome+" "+acontecimento.restante+"s"):metaBase+(clima?.alerta?" · "+clima.alerta:"")+(instrucaoObjeto?" · "+instrucaoObjeto:"");
    if(s.missaoCercoV1){const m=s.missaoCercoV1,ult=m.ultimo;const linha=(s.fase==="ofertas"&&ult?.onda===s.andar-1?(ult.sucesso?"Selo da onda conquistado":"Onda vencida")+" · ":"")+textoMissaoCercoWilddraw(m,s);textoMeta+="\n"+linha;}
    ctxBaseMotor.limite.dataset.arenaPve=s.arenaPveV1?String(s.arenaPveV1.dia):"";
    if(s.arenaPveV1)textoMeta=(s.fase==="ofertas"?"Escolha de upgrade\n":"")+textoArenaPveWilddraw(s.arenaPveV1,ctxBaseMotor.próprio);
    ctxBaseMotor.limite.dataset.provaRelicario=s.provaRelicarioV1?.tipo??"";
    if(s.provaRelicarioV1)textoMeta=(s.fase==="ofertas"?"Escolha de upgrade\n":"")+textoProvaRelicarioWilddraw(s.provaRelicarioV1,s.stageTimer)+(modAtivo?"\n"+mod.nome:"");
    const festival=resumoFestivalWilddraw(s);if(festival)textoMeta=metaCompleta+" · "+festival.progresso+"\n"+festival.nome;
    atualizar(ctxBaseMotor.limite,textoMeta);
    if(s.acontecimentoV1?.onda!==undefined&&acontecimento&&modAtivo){ctxBaseMotor.limite.dataset.desafioOnda="sim";atualizar(ctxBaseMotor.limite,`${mod.nome} · ${Math.ceil((mod.ate-s.passo)/60)}s\n${acontecimento.texto}`);}else delete ctxBaseMotor.limite.dataset.desafioOnda;
    const instrucao=fortaleza?"Proteja o santuário e sobreviva às hordas infinitas. "+fortaleza.melhoria:campanha?.tarefa??objetivo?.tarefa??"";const tituloMeta=instrucao+(acontecimento?" · "+acontecimento.texto:"")+(clima?" · Clima: "+clima.nome+" · "+clima.efeito:"");if(ctxBaseMotor.limite.title!==tituloMeta)ctxBaseMotor.limite.title=tituloMeta;
    const arcoCampo=s.consequenciaArcoV1?resumoConsequenciaArcoWilddraw(s.consequenciaArcoV1):undefined;ctxBaseMotor.limite.dataset.rotaArco=s.consequenciaArcoV1?.rota??"";ctxBaseMotor.limite.dataset.rotaArcoConcluida=s.consequenciaArcoV1?.concluida?"true":"";if(arcoCampo&&s.fase==="batalha"){textoMeta+=" · "+arcoCampo.texto;atualizar(ctxBaseMotor.limite,textoMeta);ctxBaseMotor.limite.title+=" · "+arcoCampo.acao;}
    ctxBaseMotor.limite.dataset.emboscada=s.emboscadaV1?"aviso":"";if(s.emboscadaV1&&s.fase==="batalha")atualizar(ctxBaseMotor.limite,"Emboscada: dois flancos!\n"+textoMeta);
    ctxBaseMotor.limite.dataset.objetivo=s.objetivoCapitulo?.tipo??"";ctxBaseMotor.limite.dataset.formatoObjetivo=campanha?.formato??"";
    ctxBaseMotor.limite.dataset.travessiaCerco=travessiaCerco?"true":"";
    ctxBaseMotor.ctx.textBaseline="middle";
    const colosso=s.monstros.find(m=>m.tipo==="colosso"||m.classe==="subchefe"||m.classe==="chefe")??(s.provaRelicarioV1?.tipo==="elite"&&!s.provaRelicarioV1.elite?s.monstros.find(m=>m.id===s.provaRelicarioV1?.alvo):undefined);
    ctxBaseMotor.bossBox.hidden=!colosso;
    if(colosso){
      atualizar(ctxBaseMotor.bossNome,(colosso.classe==="elite"?"Alvo · ":"")+fichaDaPartida(s.bioma,colosso.tipo,colosso.id,colosso.classe,colosso.variante).nome);
      const estadoChefe=s.chefesFinaisV1&&colosso.classe==="chefe"?colosso.chefeFinalV1:undefined;
      const especial=s.subchefesV1&&colosso.classe==="subchefe"?colosso.ataqueV1?.especialSubchefeV1:undefined,especialFinal=estadoChefe?colosso.ataqueV1?.especialChefeV1:undefined;
      const nomeGolpe=especialFinal?golpeChefeFinalWilddraw(s.bioma,especialFinal.indice).nome:especial?golpeSubchefeWilddraw(s.bioma,especial.indice).nome:undefined;
      ctxBaseMotor.bossGolpe.hidden=!nomeGolpe;if(nomeGolpe)atualizar(ctxBaseMotor.bossGolpe,(colosso.ataqueV1!.executado?"Recuperando · ":"Prepare-se · ")+nomeGolpe);
      ctxBaseMotor.bossDica.hidden=!estadoChefe;if(estadoChefe)atualizar(ctxBaseMotor.bossDica,dicaChefeFinalWilddraw(s.bioma,estadoChefe,s.passo,!!colosso.ataqueV1?.executado,s.monstros.some(m=>m.vida>0&&estadoChefe.escolta.includes(m.id))));
      if(ctxBaseMotor.bossVida.max!==colosso.max)ctxBaseMotor.bossVida.max=colosso.max;
      if(ctxBaseMotor.bossVida.value!==Math.max(0,colosso.vida))ctxBaseMotor.bossVida.value=Math.max(0,colosso.vida);
    }
    for(const a of s.jogadores){
      const comp=.82*ctxBaseMotor.u,{x,y}=pontoJogador(a.x,a.y,.85);
      ctxBaseMotor.ctx.fillStyle="#121e29bb";ctxBaseMotor.ctx.fillRect(x-comp*.5,y,comp,3);
      ctxBaseMotor.ctx.fillStyle=a.hp>0?CORES_JOGADORES[a.id%8]:"#f5a3b2";
      ctxBaseMotor.ctx.fillRect(x-comp*.5,y,comp*(a.hp>0?Math.max(0,a.hp/a.teto):Math.min(1,a.resgate/110)),3);
      if(a.id===ctxBaseMotor.próprio||a.hp<=0||a.controleTemporarioV1){
        pintarEtiquetaPartidaWilddraw(ctxBaseMotor.ctx,a.hp>0?nomeDaVagaJogo(ctxBaseMotor.vagas,a.id)+(a.controleTemporarioV1?" · Bot":""):"+",x,y-12,ctxBaseMotor.w,ctxBaseMotor.h);
      }
    }
    for(const m of s.monstros)if(m.tipo!=="colosso"&&m.vida<m.max){
      const {x,y}=ponto(m.x,m.y,.72);ctxBaseMotor.ctx.fillStyle="#231727aa";ctxBaseMotor.ctx.fillRect(x-.36*ctxBaseMotor.u,y,ctxBaseMotor.u*.72,2);ctxBaseMotor.ctx.fillStyle="#ed93a6";ctxBaseMotor.ctx.fillRect(x-.36*ctxBaseMotor.u,y,ctxBaseMotor.u*.72*Math.max(0,m.vida/m.max),2);
    }
    const perfil=perfilFeedbackWilddraw(ctxEconomiaMotor.preferenciaFeedback,ctxBaseMotor.w),visiveis=selecionarFeedbackWilddraw(ctxEconomiaMotor.textos,ctxEconomiaMotor.preferenciaFeedback,ctxBaseMotor.w),ocupados:{x:number;y:number;larg:number;alt:number}[]=[];
    // Evita cobrir os avisos essenciais do HUD, sobretudo em paisagem no celular.
    if(visiveis.length&&!ctxBaseMotor.previa){const tela=ctxBaseMotor.palco.getBoundingClientRect();for(const el of [ctxBaseMotor.ficha,ctxBaseMotor.capitulos,ctxBaseMotor.stats,ctxBaseMotor.limite,ctxBaseMotor.bossBox]){
      if(el.hidden)continue;const r=el.getBoundingClientRect();if(r.width&&r.height)ocupados.push({x:r.left-tela.left+r.width/2,y:r.top-tela.top+r.height/2,larg:r.width+6,alt:r.height+6});}}
    const limiteHud=ocupados.length,categorias=new Set<string>();ctxBaseMotor.ctx.save();ctxBaseMotor.ctx.textAlign="center";ctxBaseMotor.ctx.textBaseline="middle";ctxBaseMotor.ctx.lineJoin="round";
    for(const a of visiveis){const estilo=estiloFeedbackWilddraw(a),tam=perfil.tamanho+(a.categoria==="critico"?2:0),p=ponto(a.x,a.y,.85);
      if(p.x<0||p.x>ctxBaseMotor.w||p.y<0||p.y>ctxBaseMotor.h)continue;
      ctxBaseMotor.ctx.font=`800 ${tam}px system-ui, sans-serif`;
      const linhas=linhasFeedbackWilddraw(a.texto,v=>ctxBaseMotor.ctx.measureText(v).width,Math.min(300,ctxBaseMotor.w*.66)),larg=Math.max(...linhas.map(v=>ctxBaseMotor.ctx.measureText(v).width))+12,alt=linhas.length*(tam+3)+5;
      const x=Math.max(larg/2+3,Math.min(ctxBaseMotor.w-larg/2-3,p.x)),base=Math.max(alt/2+5,Math.min(ctxBaseMotor.h-alt/2-5,p.y-14-a.t*perfil.drift));
      const livre=(y:number)=>y>=alt/2+5&&y<=ctxBaseMotor.h-alt/2-5&&!ocupados.some(o=>Math.abs(o.x-x)<(o.larg+larg)/2&&Math.abs(o.y-y)<(o.alt+alt)/2);
      const y=[base,base-alt,base+alt,base-2*alt,base+2*alt,base+3*alt].find(livre);
      if(y===undefined)continue;
      ocupados.push({x,y,larg,alt});categorias.add(a.categoria??"info");
      ctxBaseMotor.ctx.globalAlpha=Math.max(.2,Math.min(1,(perfil.duracao-a.t)*2.5));if(estilo.fundo){ctxBaseMotor.ctx.fillStyle=estilo.fundo;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.roundRect(x-larg/2,y-alt/2,larg,alt,6);ctxBaseMotor.ctx.fill();}
      ctxBaseMotor.ctx.strokeStyle="#111916";ctxBaseMotor.ctx.lineWidth=3.5;ctxBaseMotor.ctx.fillStyle=estilo.cor;for(let i=0;i<linhas.length;i++){const ly=y+(i-(linhas.length-1)/2)*(tam+3);ctxBaseMotor.ctx.strokeText(linhas[i],x,ly);ctxBaseMotor.ctx.fillText(linhas[i],x,ly);}
    }
    ctxBaseMotor.ctx.restore();ctxBaseMotor.cv.dataset.feedbackCategorias=[...categorias].join(",");ctxBaseMotor.cv.dataset.feedbackVisiveis=String(ocupados.length-limiteHud);ctxBaseMotor.cv.dataset.feedbackFonte=String(perfil.tamanho);
    ctxBaseMotor.ctx.globalAlpha=1;
  }
return {
desenharSaqueEquipamento,
desenharDefesaSentinela,
desenharPerigos,
desenharObjetivo,
desenharAcontecimento,
desenharConsequenciaArco,
desenharEmboscada,
hud
};
}
export type ContextoHudMotorLimiarWilddraw=ReturnType<typeof criarHudMotorLimiarWilddraw>;
