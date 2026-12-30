export { type RelogioClimaWilddraw } from "./contratosClimaWilddraw.ts";
import { type RelogioClimaWilddraw } from "./contratosClimaWilddraw.ts";
import type {EstadoLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {ecossistemaSubBiomaWilddraw} from "../../components/games/jogos/limiar/ecossistemasSubBiomasWilddraw.ts";
import {ehBiomaWilddraw} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";

type Fase="normal"|"aviso"|"frente";
type Regra={zona:"terra"|"trilha"|"ponte"|"todos";mov:number;cadencia:number;elemento?:string;bonus:number;efeito:string};
// Efeitos leves e simetricos no movimento. Frente rara intensifica sem bloquear o mapa.
const regras={
 bruma:{zona:"terra",mov:.97,cadencia:1.03,elemento:"névoa",bonus:.05,efeito:"solo húmido; disparo mais lento"},
 poeira:{zona:"terra",mov:.95,cadencia:1.06,bonus:0,efeito:"solo solto; cadência menor"},
 neve:{zona:"trilha",mov:.92,cadencia:1.03,elemento:"gelo",bonus:.08,efeito:"trilhas escorregadias; gelo mais forte"},
 esporos:{zona:"terra",mov:.96,cadencia:1.02,elemento:"névoa",bonus:.07,efeito:"terreno carregado; névoa mais forte"},
 embers:{zona:"terra",mov:.97,cadencia:1.04,elemento:"brasa",bonus:.08,efeito:"solo aquecido; brasa mais forte"},
 polen:{zona:"terra",mov:.98,cadencia:.98,elemento:"névoa",bonus:.04,efeito:"pólen no solo; cadência favorecida"},
 mare:{zona:"ponte",mov:.93,cadencia:1.02,elemento:"faísca",bonus:.07,efeito:"pontes húmidas; faísca mais forte"},
 cristal:{zona:"trilha",mov:.94,cadencia:1.03,elemento:"faísca",bonus:.06,efeito:"lajes lisas; faísca mais forte"},
} satisfies Record<string,Regra>;
const nomesFrente:Record<string,string>={jardim:"Bruma das Heras",geada:"Frente Glacial",eclipse:"Véu Astral","brejo-sinos":"Garoa dos Sinos","costa-afundada":"Maré de Vento","mina-ambar":"Nuvem de Âmbar","desfiladeiro-sal":"Rajada Salina","forja-submersa":"Vapor das Caldeiras","picos-vidro":"Neve de Cristal","deserto-cinza":"Rajada de Cinzas","falesias-cobre":"Poeira de Cobre","biblioteca-viva":"Nuvem de Pergaminho","campo-esporos":"Pulso de Esporos","bosque-invertido":"Bruma Invertida","bastilha-trovao":"Frente da Tormenta","recife-madreperola":"Brisa de Nácar","salao-espelhos":"Véu dos Espelhos","pomar-celeste":"Chuva de Pólen","vale-ossadas":"Vento Fossilífero","cratera-rubra":"Sopro da Fumarola"};
export function validarClimaQuadroWilddraw(v:unknown):boolean{if(v===undefined)return true;if(!v||typeof v!=="object"||Object.keys(v).length!==2)return false;const p=v as RelogioClimaWilddraw;if(typeof p.chave!=="string"||!Number.isSafeInteger(p.tempo)||p.tempo<0||p.tempo>0x7fffffff)return false;const [bioma,seed,...resto]=p.chave.split(":");return !resto.length&&ehBiomaWilddraw(bioma)&&/^\d+$/.test(seed)&&Number(seed)<=0xffffffff;}
function contexto(e:EstadoLimiar){if(!e.combateV3||e.tituloEvento&&!e.cercoInfinito)return;const m=mapaDaPartidaWilddraw(e),campo=m?.campo;if(!campo)return;const eco=ecossistemaSubBiomaWilddraw(campo,e.bioma);if(!eco)return;return {campo,eco,chave:e.bioma+":"+campo.semente};}
/** Relogio pertence ao mapa, nao a onda. Pausa em ofertas e preparacao. */
export function avancarClimaWilddraw(e:EstadoLimiar){if(e.fase==="fim")return;const c=contexto(e);if(!c)return;if(!validarClimaQuadroWilddraw(e.climaV1)||e.climaV1?.chave!==c.chave)e.climaV1={chave:c.chave,tempo:0};if(e.fase==="batalha"&&!Object.keys(e.ofertas).length)e.climaV1!.tempo=Math.min(0x7fffffff,e.climaV1!.tempo+1);}
export function faseFrenteClimaticaWilddraw(acaso:(n:number)=>number,tempo:number){const rara=acaso(98101)<.12,inicio=60*(70+Math.floor(acaso(98102)*95)),aviso=6*60,duracao=60*(18+Math.floor(acaso(98103)*12));const fase:Fase=!rara||tempo<inicio-aviso||tempo>=inicio+duracao?"normal":tempo<inicio?"aviso":"frente";return {rara,inicio,aviso,duracao,fase,restante:fase==="aviso"?Math.ceil((inicio-tempo)/60):fase==="frente"?Math.ceil((inicio+duracao-tempo)/60):0};}
export function climaDaPartidaWilddraw(e:EstadoLimiar){const c=contexto(e);if(!c)return;const tempo=e.climaV1?.chave===c.chave?e.climaV1.tempo:0,frente=faseFrenteClimaticaWilddraw(c.campo.acaso,tempo),original:Regra=regras[c.eco.clima.tipo],regra:Regra=c.campo.aberto&&original.zona==="ponte"?{...original,zona:"terra",efeito:"piso húmido; faísca favorecida"}:original;return {...c,...frente,regra,nome:c.eco.clima.nome,nomeFrente:nomesFrente[e.bioma],cor:c.eco.clima.cor,tipo:c.eco.clima.tipo,intensidade:frente.fase==="frente"?1.8:frente.fase==="aviso"?1.25:1};}
type Clima=NonNullable<ReturnType<typeof climaDaPartidaWilddraw>>;
const memo=new WeakMap<EstadoLimiar,{passo:number;chave?:string;tempo?:number;clima?:Clima}>();
function climaCache(e:EstadoLimiar){const m=memo.get(e);if(m&&m.passo===e.passo&&m.chave===e.climaV1?.chave&&m.tempo===e.climaV1?.tempo)return m.clima;const clima=climaDaPartidaWilddraw(e);memo.set(e,{passo:e.passo,chave:e.climaV1?.chave,tempo:e.climaV1?.tempo,clima});return clima;}
const neutro={movimento:1,cadencia:1,dano:1};
export function fatoresClimaWilddraw(e:EstadoLimiar,p?:Ponto,elementos:readonly string[]=[]){const c=climaCache(e);if(!c)return neutro;const r=c.regra,forte=c.fase==="frente"?1.8:1,zona=!p||r.zona==="todos"||c.campo.classe(p.x,p.y)===r.zona;return {movimento:zona?Math.max(.80,1+(r.mov-1)*forte):1,cadencia:Math.max(.86,1+(r.cadencia-1)*forte),dano:r.elemento&&elementos.includes(r.elemento)?1+r.bonus*forte:1};}
export function textoClimaWilddraw(e:EstadoLimiar){const c=climaCache(e);if(!c)return;return {nome:c.nome,efeito:c.regra.efeito,cor:c.cor,fase:c.fase,tipo:c.tipo,intensidade:c.intensidade,alerta:c.fase==="aviso"?`${c.nomeFrente} em ${c.restante}s · ${c.regra.efeito}`:c.fase==="frente"?`${c.nomeFrente} ${c.restante}s · ${c.regra.efeito}`:""};}
