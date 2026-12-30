import { type VagaJogo, type GanchosMotor, type MotorJogo } from "../../comum/MolduraPartida";
import { type ModoLimiar, type BiomaLimiar } from "@/react-app/utils/games/limiar";
import { type CapituloWilddraw } from "./campanhaWilddraw";
import { type RegraEventoWilddraw } from "./eventosWilddraw";
import { type QuadroEvento } from "./replayEventoWilddraw";
import { type TierReliquiaWilddraw } from "./reliquiasWilddraw";
import { type SessaoMotorEconomiaWilddraw, type SessaoMotorCompeticaoV2Wilddraw } from "./contratosMotorVisualWilddraw";
export type {SessaoMotorCompeticaoV2Wilddraw,SessaoMotorEconomiaWilddraw} from './contratosMotorVisualWilddraw';
import {criarRecursosMotorLimiarWilddraw} from './recursosMotorLimiarWilddraw';
import {criarEconomiaMotorLimiarWilddraw} from './economiaMotorLimiarWilddraw';
import {criarEfeitosMotorLimiarWilddraw} from './efeitosMotorLimiarWilddraw';
import {criarFallbackMotorLimiarWilddraw} from './fallbackMotorLimiarWilddraw';
import {criarHudMotorLimiarWilddraw} from './hudMotorLimiarWilddraw';
import {criarCicloMotorLimiarWilddraw} from './cicloMotorLimiarWilddraw';
export function criarMotorLimiar(caixa:HTMLDivElement, vagas:VagaJogo[], modo:ModoLimiar, bioma:BiomaLimiar, g:GanchosMotor, sementeInicial?:number, capituloInicial=1, aoLiberarCapitulo?:(p:CapituloWilddraw)=>void, eventoRecebido?:RegraEventoWilddraw, enviarReplay?:(quadros:QuadroEvento[])=>void, reliquia?:TierReliquiaWilddraw, capituloReplay?:true, idUsuario?:number, previa=false, qualidadeCampoV2?:true, sessaoEconomia?:SessaoMotorEconomiaWilddraw, sessaoCompeticao?:SessaoMotorCompeticaoV2Wilddraw):MotorJogo&{ajustarPrevia?:(zoom:number,x:number,y:number)=>void;repetirCheckpointEconomia?:()=>void;flushCheckpointEconomia?:()=>Promise<boolean>}{
const ctxBaseMotor=criarRecursosMotorLimiarWilddraw(caixa, vagas, modo, bioma, g, sementeInicial, capituloInicial, aoLiberarCapitulo, eventoRecebido, enviarReplay, reliquia, capituloReplay, idUsuario, previa, qualidadeCampoV2, sessaoEconomia, sessaoCompeticao);
const ctxEconomiaMotor=criarEconomiaMotorLimiarWilddraw(ctxBaseMotor);
const ctxEfeitosMotor=criarEfeitosMotorLimiarWilddraw(ctxBaseMotor, ctxEconomiaMotor);
const ctxFallbackMotor=criarFallbackMotorLimiarWilddraw(ctxBaseMotor, ctxEconomiaMotor, ctxEfeitosMotor);
const ctxHudMotor=criarHudMotorLimiarWilddraw(ctxBaseMotor, ctxEconomiaMotor);
return criarCicloMotorLimiarWilddraw(ctxBaseMotor, ctxEconomiaMotor, ctxEfeitosMotor, ctxFallbackMotor, ctxHudMotor);
}
