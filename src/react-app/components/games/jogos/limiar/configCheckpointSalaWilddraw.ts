import type {VagaJogo} from "../../comum/MolduraPartida";
import {decodificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
import type {BiomaLimiar,ModoLimiar} from "@/react-app/utils/games/limiar";
import type {Dificuldade} from "@/react-app/utils/games/bombas";
import {lerAvatar} from "../../../../utils/avatar.ts";
import {BIOMAS_JOGAVEIS} from "./catalogoBiomasWilddraw.ts";
import {CERCO_WILDDRAW,SENTINELA_WILDDRAW,type RegraEventoWilddraw} from "./eventosWilddraw.ts";
import {ehTierReliquia,type TierReliquiaWilddraw} from "./reliquiasWilddraw.ts";
import {avatarComBiotipoWilddraw,biotipoDeAvatarSerializadoWilddraw} from "./perfilAvatarWilddraw.ts";
import {avatarComEquipamentosWilddraw,equipamentosDeAvatarSerializadoWilddraw,aprimoramentosDeAvatarSerializadoWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import {avatarComCosmeticoCristalinoWilddraw,cosmeticoDeAvatarSerializadoWilddraw} from "./cosmeticosVisuaisWilddraw.ts";

type JogadorSalaCheck={vaga:number;idUsuario:number};
export type PartidaSalaWilddraw={jogo:"limiar";vagas:VagaJogo[];modo:ModoLimiar;cenario:BiomaLimiar;vitorias:number;dificuldade:Dificuldade;inicio:number;numero:number;sementeWilddraw?:number;capituloWilddraw?:number;qualidadeCampoV2?:true;eventoWilddraw?:RegraEventoWilddraw;reliquiaWilddraw?:TierReliquiaWilddraw};
type Payload={versao:1;codigo:string;conta:number;modoTela:boolean;partida:PartidaSalaWilddraw;elenco:{vaga:number;conta:number}[];checkpoint:unknown};
const modos:readonly ModoLimiar[]=["expedicao","surto","selo","arena","objetivos"];
const difs:readonly Dificuldade[]=["facil","medio","dificil"];
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const bioma=(v:unknown):v is BiomaLimiar=>BIOMAS_JOGAVEIS.includes(v as BiomaLimiar);
const modo=(v:unknown):v is ModoLimiar=>modos.includes(v as ModoLimiar);
const dif=(v:unknown):v is Dificuldade=>difs.includes(v as Dificuldade);
function evento(v:unknown):RegraEventoWilddraw|undefined{
 if(obj(v)&&!v.edicao&&!v.treinoEvento&&!v.desafioEspecial){if(v.id===CERCO_WILDDRAW.id)return CERCO_WILDDRAW;if(v.id===SENTINELA_WILDDRAW.id)return SENTINELA_WILDDRAW;}
 return undefined;
}
export function pacoteCheckpointSalaWilddraw(codigo:string,conta:number,modoTela:boolean,partida:unknown,elenco:readonly JogadorSalaCheck[],checkpoint:unknown):Payload|undefined{
 if(!obj(partida)||partida.jogo!=="limiar"||partida.localOfflineWilddraw||partida.tentativaWilddraw||partida.capituloReplayWilddraw||!Array.isArray(partida.vagas)||!partida.vagas.every(v=>obj(v)&&typeof v.nome==="string"&&(v.bot===null||dif(v.bot))&&obj(v.avatar))||!modo(partida.modo)||!bioma(partida.cenario)||!dif(partida.dificuldade))return;
 const e=evento(partida.eventoWilddraw);if(partida.eventoWilddraw!==undefined&&!e)return;
 if(!inteiro(partida.vitorias,1,100)||!inteiro(partida.inicio,0,Number.MAX_SAFE_INTEGER)||!inteiro(partida.numero,1,10000))return;
 const p={jogo:"limiar" as const,vagas:partida.vagas as unknown as VagaJogo[],modo:partida.modo,cenario:partida.cenario,vitorias:partida.vitorias,dificuldade:partida.dificuldade,inicio:partida.inicio,numero:partida.numero,sementeWilddraw:inteiro(partida.sementeWilddraw,0,0xffffffff)?partida.sementeWilddraw:undefined,capituloWilddraw:inteiro(partida.capituloWilddraw,1,100000000)?partida.capituloWilddraw:undefined,qualidadeCampoV2:partida.qualidadeCampoV2===true?true as const:undefined,eventoWilddraw:e,reliquiaWilddraw:ehTierReliquia(partida.reliquiaWilddraw)?partida.reliquiaWilddraw:undefined};
 const membros=p.vagas.flatMap(v=>v.controle===undefined?[]:elenco.filter(j=>j.vaga===v.controle).map(j=>({vaga:j.vaga,conta:j.idUsuario})));
 if(membros.length!==p.vagas.filter(v=>v.controle!==undefined).length)return;
 return {versao:1,codigo,conta,modoTela,partida:p,elenco:membros,checkpoint};
}
export function validarCheckpointSalaWilddraw(raw:unknown,codigo:string,conta:number,elenco:readonly JogadorSalaCheck[]):Payload|undefined{
 if(!obj(raw)||raw.versao!==1||raw.codigo!==codigo||raw.conta!==conta||typeof raw.modoTela!=="boolean"||!obj(raw.partida)||!Array.isArray(raw.elenco)||!obj(raw.checkpoint))return;
 const p=raw.partida,cp=raw.checkpoint,elencoSalvo=raw.elenco;
 const pacote=pacoteCheckpointSalaWilddraw(codigo,conta,raw.modoTela,p,elenco,cp);if(!pacote)return;
 if(elencoSalvo.length!==pacote.elenco.length||pacote.elenco.some(v=>!elencoSalvo.some(x=>obj(x)&&x.vaga===v.vaga&&x.conta===v.conta)))return;
 if(pacote.partida.vagas.length<1||pacote.partida.vagas.length>8)return;
 const controles=new Set<number>(),gamepads=new Set<number>(),vagas:VagaJogo[]=[];
 for(const [i,v] of pacote.partida.vagas.entries()){
  if(!obj(v)||typeof v.nome!=="string"||v.nome.length<1||v.nome.length>120||v.bot!==null&&!dif(v.bot)||!obj(v.avatar)||v.privada)return;
  if(v.controle!==undefined&&(!inteiro(v.controle,1,7)||controles.has(v.controle)||v.bot!==null))return;
  if(v.gamepad!==undefined&&(!inteiro(v.gamepad,0,7)||gamepads.has(v.gamepad)||v.controle!==undefined||v.bot!==null))return;
  if(v.controle!==undefined)controles.add(v.controle);if(v.gamepad!==undefined)gamepads.add(v.gamepad);
  const serial=JSON.stringify(v.avatar);if(serial.length>16000)return;
  const a=avatarComCosmeticoCristalinoWilddraw(avatarComEquipamentosWilddraw(avatarComBiotipoWilddraw(lerAvatar(serial,pacote.elenco.find(x=>x.vaga===v.controle)?.conta??(i===0?conta:i+1)),biotipoDeAvatarSerializadoWilddraw(serial)),equipamentosDeAvatarSerializadoWilddraw(serial),aprimoramentosDeAvatarSerializadoWilddraw(serial)),cosmeticoDeAvatarSerializadoWilddraw(serial));
  vagas.push({nome:v.nome,bot:v.bot,avatar:a,controle:v.controle,gamepad:v.gamepad,reserva:v.reserva===true?true:undefined});
 }
 if(cp.versao!==1||!inteiro(cp.rodada,1,10000)||!Array.isArray(cp.vitorias)||cp.vitorias.length!==vagas.length||!cp.vitorias.every(v=>inteiro(v,0,100))||cp.pontos!==null&&(!Array.isArray(cp.pontos)||cp.pontos.length!==vagas.length||!cp.pontos.every(v=>typeof v==="number"&&Number.isFinite(v)&&Math.abs(v)<1e9))||!obj(cp.estado)||cp.estado.id!=="limiar"||cp.estado.versao!==1||typeof cp.estado.corpo!=="string"||typeof cp.estado.config!=="string"||cp.estado.corpo.length>750000)return;
 try{
  const d=decodificarEstadoNativo(cp.estado.corpo);
  if(!obj(d)||typeof d.tempo!=="number"||!Number.isFinite(d.tempo)||d.tempo<0||!obj(d.estado))return;
  const e=d.estado;if(e.modo!==pacote.partida.modo||!bioma(e.bioma)||!inteiro(e.passo,0,1e8)||!Array.isArray(e.jogadores)||e.jogadores.length!==vagas.length||!Array.isArray(e.monstros)||e.monstros.length>1000)return;
  if(!e.jogadores.every((j,i)=>obj(j)&&j.id===i&&typeof j.hp==="number"&&Number.isFinite(j.hp)&&typeof j.x==="number"&&Number.isFinite(j.x)&&typeof j.y==="number"&&Number.isFinite(j.y)))return;
 }catch{return;}
 return {...pacote,partida:{...pacote.partida,vagas}};
}
