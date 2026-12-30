import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {criarLimiar} from "../../../../utils/games/limiar.ts";
import {fixarDificuldadeCapituloWilddraw} from "../../../../utils/games/dificuldadeCapituloWilddraw.ts";
import {registrarClasseDaCampanhaWilddraw} from "./classesHibridasWilddraw.ts";
import {aplicarCargaOficialV3Wilddraw} from "./atributosPermanentesWilddraw.ts";
import {validarCargaOficialV3Wilddraw,type CargaOficialV3Wilddraw} from "./cargaEconomiaV3Wilddraw.ts";
import {LIMITE_TICKS_ECONOMIA_WILDDRAW,LIMITE_QUADROS_ECONOMIA_WILDDRAW,type QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
import {regrasCampanhaEconomiaV2Validas,passoCampanhaEconomiaV2,receitaCampanhaEconomiaV2,terminouCampanhaEconomiaV2,type RegrasCampanhaEconomiaV2,type ReceitaCampanhaEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw.ts";
export const VERSAO_CAMPANHA_ECONOMIA_V3="campanha-aprimorada-v3" as const;
export type RegrasCampanhaEconomiaV3=Omit<RegrasCampanhaEconomiaV2,"versao"|"carga">&{versao:typeof VERSAO_CAMPANHA_ECONOMIA_V3;carga:CargaOficialV3Wilddraw};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const inte=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const invalido=()=>Error("Replay economico V3 invalido.");
const contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,defesaTipadaV1:true,equilibrioLivreV1:true};
function baseV2(v:unknown):RegrasCampanhaEconomiaV2|undefined{
 if(!obj(v)||Object.keys(v).length!==9||v.versao!==VERSAO_CAMPANHA_ECONOMIA_V3)return;
 const carga=validarCargaOficialV3Wilddraw(v.carga);if(!carga)return;
 const base={...v,versao:"campanha-loot-v2",carga:Object.fromEntries(Object.entries(carga).map(([s,p])=>[s,p.ficha]))};
 return regrasCampanhaEconomiaV2Validas(base)?base:undefined;
}
export function regrasCampanhaEconomiaV3Validas(v:unknown):v is RegrasCampanhaEconomiaV3{return !!baseV2(v);}
/** Nova versão: não modifica a lógica nem o pin do verificador V2. O servidor
 * verifica a posse e congela a carga V3; o cliente só transmite entradas legais.
 * Resultado usa o contrato V2 de capítulos/loot; novos comandos vêm depois. */
export function criarCampanhaEconomiaV3(regras:RegrasCampanhaEconomiaV3){
 const base=baseV2(regras);if(!base)throw invalido();
 const e=criarLimiar({modo:"expedicao",bioma:base.bioma,semente:base.raiz,sementeCombate:base.sementeCombate,capituloInicial:base.capitulo,
  bots:[null],terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,fluxoV2:true,combateV3:true,impactoFlechaV1:true,subchefesV1:true,chefesFinaisV1:true,
  balanceamentoModoV1:true,defesaTipadaV1:true,raridadePoderV1:true,sinergiasPoderV1:true,classesHibridasV1:true,equilibrioLivreV1:true,elementosCombateV1:true,
  desafioOndaV1:true,limiteAtivosV1:true,especialEquipamentoV1:true,evolucaoPoderV1:true,objetivosCapituloV1:true,objetivosBiomaV1:true,
  ondasTaticasV1:true,objetivosBiomaAposAvancoV1:true,ondasTaticasAposAvancoV1:true,perigosCapituloV1:true,
  recompensaConclusaoV1:true,capituloReplay:base.repeticao?true:undefined});
 e.idPartidaSaldo=base.idPartida;e.arcoNarrativoV1=true;e.lootConta=1;e.lootVaga=0;e.lootModo="expedicao";
 const j=e.jogadores[0];if(!aplicarCargaOficialV3Wilddraw(j,regras.carga,contexto))throw invalido();
 registrarClasseDaCampanhaWilddraw(e,j,{graus:{}},true);fixarDificuldadeCapituloWilddraw(e);
 const exec:Parameters<typeof passoCampanhaEconomiaV2>[0]={estado:e,regras:structuredClone(base),loot:[]};
 return {exec,regras:structuredClone(regras)};
}
export const terminouCampanhaEconomiaV3=(x:ReturnType<typeof criarCampanhaEconomiaV3>)=>terminouCampanhaEconomiaV2(x.exec);
export const passoCampanhaEconomiaV3=(x:ReturnType<typeof criarCampanhaEconomiaV3>,q:QuadroCampanhaEconomiaWilddraw)=>passoCampanhaEconomiaV2(x.exec,q);
export const receitaCampanhaEconomiaV3=(x:ReturnType<typeof criarCampanhaEconomiaV3>,ticks:number)=>receitaCampanhaEconomiaV2(x.exec,ticks);
export function verificarReplayCampanhaEconomiaV3(regras:RegrasCampanhaEconomiaV3,quadros:unknown):ReceitaCampanhaEconomiaV2{
 if(!Array.isArray(quadros)||quadros.length<1||quadros.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)throw invalido();
 const x=criarCampanhaEconomiaV3(regras);let ticks=0;
 for(const q of quadros){
  if(!Array.isArray(q)||q.length!==6)throw invalido();
  const [n,a,b,btn,c,esp]=q;
  if(!inte(n,1,LIMITE_TICKS_ECONOMIA_WILDDRAW-ticks)||!inte(a,-127,127)||!inte(b,-127,127)||!inte(btn,0,3)||
   !(c===null||typeof c==="string"&&n===1&&c.length<=80&&Object.hasOwn(CARTA_LIMIAR,c))||typeof esp!=="boolean"||esp&&n!==1)throw invalido();
  ticks+=n;for(let i=0;i<n;i++)passoCampanhaEconomiaV3(x,[n,a,b,btn,c,esp]);
 }
 return receitaCampanhaEconomiaV3(x,ticks);
}
