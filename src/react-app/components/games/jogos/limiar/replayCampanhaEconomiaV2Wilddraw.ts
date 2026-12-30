import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {aplicarCartaLimiar,criarLimiar,passoLimiar,especialEquipadoLimiar,equipamentosColetaveisLimiar,confirmarColetaEquipamentoLimiar,conclusoesCapituloLimiar,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {fixarDificuldadeCapituloWilddraw} from "../../../../utils/games/dificuldadeCapituloWilddraw.ts";
import {prepararConsequenciaArcoWilddraw} from "../../../../utils/games/consequenciaArcoWilddraw.ts";
import {BIOMAS_WILDDRAW,type BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
import {EQUIPAMENTOS_INICIAIS,SLOTS_EQUIPAMENTO,idLootWilddraw,itemDeLootWilddraw,type OrigemLootWilddraw,type EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import {aplicarSnapshotEquipamentoWilddraw,snapshotDaAparenciaWilddraw} from "./atributosPermanentesWilddraw.ts";
import {registrarClasseDaCampanhaWilddraw} from "./classesHibridasWilddraw.ts";
import {fichaRecompensaWilddraw,idRecompensaWilddraw,reciboCapituloValido,type PremioConclusaoWilddraw} from "./recompensasCapituloWilddraw.ts";
import {LIMITE_TICKS_ECONOMIA_WILDDRAW,LIMITE_QUADROS_ECONOMIA_WILDDRAW,type QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";

/** Versão separada. Nenhuma alteração no V1/pin de tickets já emitidos.
 * Carga e capítulo DEVEM ser congelados pelo servidor com posse e progresso oficiais.
 * Este verificador puro só aceita as regras internas de um ticket, nunca o corpo do jogador.
 * Nesta etapa não aplica reforços, familiares/evolução comprados, loja/forja ou modos competitivos. */
export const VERSAO_CAMPANHA_ECONOMIA_V2="campanha-loot-v2" as const;
export type RegrasCampanhaEconomiaV2={versao:typeof VERSAO_CAMPANHA_ECONOMIA_V2;idPartida:string;raiz:number;sementeCombate:number;bioma:BiomaLimiar;capitulo:number;repeticao:boolean;carga:EquipamentoVisualWilddraw;vagasLoot:number};
export type LootVerificadoV2={id:string;ficha:string;origem:OrigemLootWilddraw};
export type ConclusaoVerificadaV2={capitulo:number;bioma:BiomaLimiar;passo:number;tempo:number;premio:PremioConclusaoWilddraw;item:{id:string;ficha:string}};
export type ReceitaCampanhaEconomiaV2={terminou:boolean;capituloConcluido:boolean;ticks:number;moedas:number;diamantes:number;abates:number;loot:LootVerificadoV2[];conclusao:ConclusaoVerificadaV2|null};
const inte=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const biomas=new Set<string>(BIOMAS_WILDDRAW.map(b=>b.id));
const slots=new Set<string>(SLOTS_EQUIPAMENTO.map(s=>s[0]).filter(s=>s!=="familiar"&&s!=="familiarEquip"));
const invalido=()=>Error("Replay econômico V2 inválido.");
const contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,defesaTipadaV1:true,equilibrioLivreV1:true};
export const cargaInicialEconomiaV2=():EquipamentoVisualWilddraw=>Object.fromEntries(EQUIPAMENTOS_INICIAIS.map(f=>[f.tipo,f.id]));
export function regrasCampanhaEconomiaV2Validas(v:unknown):v is RegrasCampanhaEconomiaV2{
 if(!obj(v)||Object.keys(v).length!==9||v.versao!==VERSAO_CAMPANHA_ECONOMIA_V2||typeof v.idPartida!=="string"||!/^[0-9a-f]{32}$/.test(v.idPartida)||
  !inte(v.raiz,0,0xffffffff)||!inte(v.sementeCombate,0,0xffffffff)||typeof v.bioma!=="string"||!biomas.has(v.bioma)||!inte(v.capitulo,1,1_000_000)||
  typeof v.repeticao!=="boolean"||!inte(v.vagasLoot,0,480)||!obj(v.carga)||Object.keys(v.carga).some(k=>!slots.has(k)))return false;
 const carga=v.carga;
 const snap=snapshotDaAparenciaWilddraw(0,carga,contexto);
 return !!snap&&Object.keys(carga).every(k=>snap.aparencia[k as keyof EquipamentoVisualWilddraw]===carga[k])&&typeof snap.aparencia.arco==="string";
}
type ExecucaoV2={estado:EstadoLimiar;regras:RegrasCampanhaEconomiaV2;loot:LootVerificadoV2[]};
export function criarCampanhaEconomiaV2(regras:RegrasCampanhaEconomiaV2):ExecucaoV2{
 if(!regrasCampanhaEconomiaV2Validas(regras))throw invalido();
 const e=criarLimiar({modo:"expedicao",bioma:regras.bioma,semente:regras.raiz,sementeCombate:regras.sementeCombate,capituloInicial:regras.capitulo,
  bots:[null],terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,fluxoV2:true,combateV3:true,impactoFlechaV1:true,subchefesV1:true,chefesFinaisV1:true,
  balanceamentoModoV1:true,defesaTipadaV1:true,raridadePoderV1:true,sinergiasPoderV1:true,classesHibridasV1:true,equilibrioLivreV1:true,elementosCombateV1:true,
  desafioOndaV1:true,limiteAtivosV1:true,especialEquipamentoV1:true,evolucaoPoderV1:true,objetivosCapituloV1:true,objetivosBiomaV1:true,
  ondasTaticasV1:true,objetivosBiomaAposAvancoV1:true,ondasTaticasAposAvancoV1:true,perigosCapituloV1:true,
  recompensaConclusaoV1:true,capituloReplay:regras.repeticao?true:undefined});
 e.idPartidaSaldo=regras.idPartida;e.arcoNarrativoV1=true;
 // Sentinela interna fixa: não é id de usuário nem entra no recibo exposto.
 e.lootConta=1;e.lootVaga=0;e.lootModo="expedicao";
 const j=e.jogadores[0],carga=snapshotDaAparenciaWilddraw(0,regras.carga,contexto);
 if(!carga||!aplicarSnapshotEquipamentoWilddraw(j,carga,contexto))throw invalido();
 registrarClasseDaCampanhaWilddraw(e,j,{graus:{}},true);fixarDificuldadeCapituloWilddraw(e);
 return {estado:e,regras:structuredClone(regras),loot:[]};
}
export function terminouCampanhaEconomiaV2(x:ExecucaoV2){return x.estado.fase==="fim"||x.estado.andar>x.regras.capitulo;}
export function passoCampanhaEconomiaV2(x:ExecucaoV2,[,a,b,botoes,carta,especial]:QuadroCampanhaEconomiaWilddraw){
 if(terminouCampanhaEconomiaV2(x))throw invalido();
 const e=x.estado,j=e.jogadores[0];
 if(carta!==null){if(!e.ofertas[0]?.cartas.includes(carta))throw invalido();aplicarCartaLimiar(e,j,carta);}
 if(e.arcoNarrativoV1&&!e.arcoNarrativoFixadoV1&&e.fase==="batalha"&&(e.tempoCapitulo??0)===0)prepararConsequenciaArcoWilddraw(e,"nenhum");
 if(especial&&!especialEquipadoLimiar(e,j))throw invalido();
 passoLimiar(e,[{direcao:null,eixoX:a/127,eixoY:b/127,a:!!(botoes&1),b:!!(botoes&2)}],especial?0:undefined);
 if(e.andar!==x.regras.capitulo)return;
 // Coleta pela MESMA distância, dono, atraso e regras do motor ao invés de alegação do cliente.
 for(const i of equipamentosColetaveisLimiar(e,0,1)){
  if(x.loot.length>=x.regras.vagasLoot)break;
  const o=i.origemLoot,id=idLootWilddraw(o),f=itemDeLootWilddraw(o);
  if(!f||f.id!==i.fichaLoot||x.loot.some(l=>l.id===id)||!confirmarColetaEquipamentoLimiar(e,i.id,0,1))continue;
  x.loot.push({id,ficha:f.id,origem:structuredClone(o)});
 }
}
export function receitaCampanhaEconomiaV2(x:ExecucaoV2,ticks:number):ReceitaCampanhaEconomiaV2{
 const e=x.estado,j=e.jogadores[0],terminou=terminouCampanhaEconomiaV2(x);
 if(!inte(ticks,1,LIMITE_TICKS_ECONOMIA_WILDDRAW)||!inte(j.moedas,0,1_000_000)||!inte(j.diamantes,0,1_000_000)||!inte(j.abates,0,1_000_000))throw invalido();
 const capituloConcluido=terminou&&(e.andar>x.regras.capitulo||x.regras.repeticao&&e.vitória);
 let conclusao:ConclusaoVerificadaV2|null=null;
 if(capituloConcluido&&!x.regras.repeticao){
  const r=conclusoesCapituloLimiar(e).filter(r=>r.partida===x.regras.idPartida&&r.capitulo===x.regras.capitulo&&r.bioma===x.regras.bioma&&r.vaga===0&&r.conta===1);
  if(r.length!==1||!reciboCapituloValido(r[0])||!r[0].premio)throw invalido();
  const c=r[0];conclusao={capitulo:c.capitulo,bioma:x.regras.bioma,passo:c.passo,tempo:c.tempo,premio:{...c.premio!},item:{id:idRecompensaWilddraw(c),ficha:fichaRecompensaWilddraw(c).id}};
 }
 return {terminou,capituloConcluido,ticks,moedas:terminou?j.moedas:0,diamantes:terminou?j.diamantes:0,abates:terminou?j.abates:0,loot:terminou?structuredClone(x.loot):[],conclusao};
}
export function verificarReplayCampanhaEconomiaV2(regras:RegrasCampanhaEconomiaV2,quadros:unknown):ReceitaCampanhaEconomiaV2{
 if(!Array.isArray(quadros)||quadros.length<1||quadros.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)throw invalido();
 const x=criarCampanhaEconomiaV2(regras);let ticks=0;
 for(const q of quadros){
  if(!Array.isArray(q)||q.length!==6)throw invalido();
  const [n,a,b,btn,c,esp]=q;
  if(!inte(n,1,LIMITE_TICKS_ECONOMIA_WILDDRAW-ticks)||!inte(a,-127,127)||!inte(b,-127,127)||!inte(btn,0,3)||
   !(c===null||typeof c==="string"&&n===1&&c.length<=80&&Object.hasOwn(CARTA_LIMIAR,c))||typeof esp!=="boolean"||esp&&n!==1)throw invalido();
  ticks+=n;for(let i=0;i<n;i++)passoCampanhaEconomiaV2(x,[n,a,b,btn,c,esp]);
 }
 return receitaCampanhaEconomiaV2(x,ticks);
}
