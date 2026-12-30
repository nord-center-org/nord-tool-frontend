import { type EstadoLimiar } from "@/react-app/utils/games/limiar";
import { validarImpactoFlechaWilddraw } from "../../../../utils/games/impactoFlechaWilddraw.ts";
import { cueArmaWilddraw, cueElementoWilddraw } from "./audioOriginalWilddraw";
import { feedbackDoEventoWilddraw, adicionarFeedbackWilddraw } from "./feedbackWilddraw";
import { idVisualFamiliarPermanente } from "./modelosFamiliaresPermanentesWilddraw";
import { poseFamiliarWilddraw } from "./familiaresVisuaisWilddraw";
import { tipoMeteoroWilddraw } from "./meteorosWilddraw";
import { tipoLaminaVooWilddraw, alvosDaLaminaWilddraw } from "./laminasVooWilddraw";
import { escalaImpactoArmaWilddraw } from "./ataqueArmaWilddraw";
import { COR_EL } from "@/react-app/utils/games/cartasLimiar";
import { criarInterpoladorCombateWilddraw } from "./animacaoCombateWilddraw";
import { cacheTrajetosSentinelaWilddraw } from "./trajetoSentinelaWilddraw";
import type { ContextoRecursosMotorLimiarWilddraw } from './recursosMotorLimiarWilddraw';
import type { ContextoEconomiaMotorLimiarWilddraw } from './economiaMotorLimiarWilddraw';
export function criarEfeitosMotorLimiarWilddraw(ctxBaseMotor:ContextoRecursosMotorLimiarWilddraw, ctxEconomiaMotor:ContextoEconomiaMotorLimiarWilddraw){
function efeito(ev:EstadoLimiar["eventos"][number],lote:readonly EstadoLimiar["eventos"][number][]=[]){
    const impactoFlechaV1=ctxBaseMotor.e?.impactoFlechaV1&&ev.tipo==="impacto"&&validarImpactoFlechaWilddraw(ev.impactoFlechaV1,ctxBaseMotor.e.passo)?ev.impactoFlechaV1:undefined;
    if(ev.dono===ctxBaseMotor.próprio&&ev.tipo==="impacto"){
      if(impactoFlechaV1?.critico||ev.criticoVisual||ev.impactoCritico)ctxBaseMotor.efeitoSonoro("critico","critico");
      else if(ev.golpeArma)ctxBaseMotor.efeitoSonoro("arma",cueArmaWilddraw(ev.golpeArma));
      else if(impactoFlechaV1)ctxBaseMotor.efeitoSonoro("impacto","impacto");
      else if(ev.el||ev.visual||ev.familiarVisual||ev.familiarPermanente)ctxBaseMotor.efeitoSonoro("habilidade",cueElementoWilddraw(ev.el));
      else ctxBaseMotor.efeitoSonoro("impacto","impacto");
    }
    if(ev.tipo==="abate"&&ev.dono===ctxBaseMotor.próprio)ctxBaseMotor.efeitoSonoro("abate",ev.feedbackV1==="conquista"?"vitoria":ctxBaseMotor.vozesMob.get(ev.derrotaVisual?.id??-1)??"abate");
    ctxBaseMotor.destaques.capturar(ev);ctxBaseMotor.derrotas.capturar(ev,ctxBaseMotor.tempo);if(!ctxBaseMotor.previa&&ev.tipo==="queda"){if(typeof ev.dono==="number")ctxBaseMotor.g.morte(ev.dono);ctxBaseMotor.efeitoSonoro("alerta","queda");}
    if(!ctxBaseMotor.previa&&ev.tipo==="pulso"&&ev.dono===ctxBaseMotor.próprio)ctxBaseMotor.efeitoSonoro("arma",cueArmaWilddraw(ctxBaseMotor.e?.jogadores[ctxBaseMotor.próprio]?.armaV1));
    if(!ctxBaseMotor.previa&&ev.tipo==="cura"&&ev.dono===ctxBaseMotor.próprio)ctxBaseMotor.efeitoSonoro("habilidade","cura");
    if(!ctxBaseMotor.previa&&ev.impactoCritico&&ev.dono===ctxBaseMotor.próprio)ctxBaseMotor.g.vibrarLocal(ctxBaseMotor.próprio,[30,20,35]);
    const feedback=feedbackDoEventoWilddraw(ev,ctxBaseMotor.próprio);if(feedback)adicionarFeedbackWilddraw(ctxEconomiaMotor.textos,feedback);
    if((ev.tipo==="impacto"||ev.tipo==="abate")&&ctxEconomiaMotor.correções.length<105){
      const familiarPermanente=idVisualFamiliarPermanente(ev.familiarPermanente);
      if(familiarPermanente){const fase=ev.familiarPermanenteFase;
        if(fase==="lancamento"||(!fase&&(familiarPermanente==="familiar-raposa-musgo"||familiarPermanente==="familiar-coruja-geada")&&ev.r!==.35))return;
        ctxEconomiaMotor.correções.push({x:ev.x,y:ev.y,r:ev.r??.45,c:"#e1cf9d",t:0,deX:ev.deX,deY:ev.deY,familiarPermanente});return;
      }
      let familiar:{tipo:number;origem:{x:number;y:number;z:number}}|undefined;
      if(Number.isInteger(ev.familiarVisual)&&ev.familiarVisual!>=1&&ev.familiarVisual!<=7&&Number.isInteger(ev.familiarIndice)&&ev.familiarIndice!>=0&&ev.familiarIndice!<7&&Number.isFinite(ev.deX)&&Number.isFinite(ev.deY)){
        const passo=ev.familiarPasso??ctxBaseMotor.e?.passo??0,v=poseFamiliarWilddraw(ev.familiarVisual!,ctxBaseMotor.tempo,passo,passo,ev.familiarIndice!,ev.dono??0);
        familiar={tipo:v.tipo,origem:{x:ev.deX!+v.x,y:ev.deY!+v.y,z:v.z}};
      }
      const tipoLamina=familiar||tipoMeteoroWilddraw(ev.visual,ev.efeitoVisual)?undefined:tipoLaminaVooWilddraw(ev.visual,ev.efeitoVisual,ev.laminaVisual);
      const dono=tipoLamina?ctxBaseMotor.e?.jogadores.find(j=>j.id===ev.dono):undefined;
      const origemLamina=tipoLamina?{x:Number.isFinite(ev.deX)?ev.deX!:dono?.x??ev.x,y:Number.isFinite(ev.deY)?ev.deY!:dono?.y??ev.y}:undefined;
      const impacto={x:ev.x,y:ev.y},danoContatoArma=Number.isFinite(ev.danoContatoArma)&&ev.danoContatoArma!>=0?ev.danoContatoArma:undefined,r=(ev.r??.47)*(!ev.visual&&!ev.efeitoVisual&&!ev.golpeArma?escalaImpactoArmaWilddraw(danoContatoArma):1);
      const alvosExatos=Array.isArray(ev.alvosLamina)?ev.alvosLamina.slice(0,9).filter(a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&Math.hypot(a.x-impacto.x,a.y-impacto.y)<=r+.06):undefined;
      const alvosLamina=origemLamina?(alvosExatos??alvosDaLaminaWilddraw(origemLamina,impacto,r,
        [...(ctxBaseMotor.e?.monstros??[]),...lote.filter(k=>k.tipo==="abate"&&(ev.dono===undefined||k.dono===ev.dono))],
        Math.hypot(impacto.x-origemLamina.x,impacto.y-origemLamina.y)<.05)):undefined;
      ctxEconomiaMotor.correções.push({impactoFlechaV1,x:ev.x,y:ev.y,r,c:ev.el?COR_EL[ev.el]:ev.tipo==="abate"?"#d2f9b9":"#eac987",t:0,golpeArma:ev.golpeArma,danoContatoArma,visual:ev.visual,deX:ev.deX,deY:ev.deY,orbitaVisual:ev.orbitaVisual,laminaVisual:ev.laminaVisual,laminaCores:ev.laminaElementos?.map(el=>COR_EL[el]).filter(Boolean),criticoVisual:ev.criticoVisual,impactoCritico:ev.impactoCritico,efeitoVisual:ev.efeitoVisual,origemLamina,alvosLamina,familiar});
    }
  }
function disco(x:number,y:number,r:number,c:string){ctxBaseMotor.ctx.fillStyle=c;ctxBaseMotor.ctx.beginPath();ctxBaseMotor.ctx.arc(x*ctxBaseMotor.u,y*ctxBaseMotor.u,Math.max(.5,r*ctxBaseMotor.u),0,Math.PI*2);ctxBaseMotor.ctx.fill();}
const baseCampo2d=document.createElement("canvas");
let ultimaBase2d="";
const animacaoFallback=criarInterpoladorCombateWilddraw(),trajetosFallback=cacheTrajetosSentinelaWilddraw();
return {
animacaoFallback,
get ultimaBase2d(){return ultimaBase2d},set ultimaBase2d(v:typeof ultimaBase2d){ultimaBase2d=v},
baseCampo2d,
disco,
trajetosFallback,
efeito
};
}
export type ContextoEfeitosMotorLimiarWilddraw=ReturnType<typeof criarEfeitosMotorLimiarWilddraw>;
