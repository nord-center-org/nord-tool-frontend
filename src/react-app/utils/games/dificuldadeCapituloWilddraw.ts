export { type DificuldadeCapituloWilddraw } from "./contratosDificuldadeCapituloWilddraw.ts";
import { type DificuldadeCapituloWilddraw } from "./contratosDificuldadeCapituloWilddraw.ts";
import type {EstadoLimiar,JogadorLimiar} from "./tiposEstadoLimiarWilddraw.ts";
import type {JogadorComEquipamentoWilddraw} from "../../components/games/jogos/limiar/atributosPermanentesWilddraw.ts";

type Armazenamento=Pick<Storage,"getItem"|"setItem">|undefined|null;
const limitar=(n:unknown,max:number)=>typeof n==="number"&&Number.isFinite(n)?Math.max(0,Math.min(max,n)):0;
const int=(n:unknown,min:number,max:number)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=min&&n<=max;
const chave=(conta:number,raiz:number,capitulo:number)=>`nord:wilddraw:dificuldade-capitulo:v1:${conta}:${raiz}:${capitulo}`;
/** Usa somente os bônus permanentes efetivamente equipados, não cartas da partida nem saldo. */
export function pontuacaoEquipamentoDificuldadeWilddraw(j:JogadorLimiar){
 const b=(j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.bonus;if(!b)return 0;
 return 100*(.30*limitar(b.arma,1.2)/1.2+.23*limitar(b.vida,120)/120+.17*limitar(b.reducao,.65)/.65+.08*limitar(b.resistencia,.65)/.65+
 .07*limitar(b.critico,.50)/.50+.06*limitar(b.esquiva,.40)/.40+.04*limitar(b.passo,.6)/.6+.05*limitar(b.familiar,1));
}
export function calcularDificuldadeCapituloWilddraw(e:EstadoLimiar,legado=false):DificuldadeCapituloWilddraw|undefined{
 if(!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||e.sementeTerreno===undefined)return;
 const j=e.jogadores.filter(j=>!j.bot);if(!j.length)return;
 return {v:1,raiz:e.sementeTerreno>>>0,capitulo:e.andar,nivel:legado?1:Math.round(j.reduce((s,p)=>s+Math.max(1,limitar(p.nível,100)),0)/j.length),equipamento:legado?0:Math.round(j.reduce((s,p)=>s+pontuacaoEquipamentoDificuldadeWilddraw(p),0)/j.length),legado};
}
export function fatoresDificuldadeCapituloWilddraw(d?:DificuldadeCapituloWilddraw){
 if(!d||d.legado)return {vida:1,dano:1,movimento:1};
 // Escala moderada: o equipamento continua sendo uma vantagem, não uma punição equivalente ao ganho.
 const nivel=Math.min(1,Math.max(0,d.nivel-1)/32),equip=Math.min(1,Math.max(0,d.equipamento)/100),extra=nivel*.22+equip*.30;
 return {vida:1+extra,dano:1+extra*.44,movimento:1+extra*.18};
}
export function validarDificuldadeCapituloWilddraw(v:unknown,raiz:number|undefined,capitulo:number):v is DificuldadeCapituloWilddraw|undefined{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;
 const d=v as DificuldadeCapituloWilddraw;
 return d.v===1&&int(d.raiz,0,0xffffffff)&&d.raiz===raiz&&int(d.capitulo,1,Number.MAX_SAFE_INTEGER)&&d.capitulo===capitulo&&int(d.nivel,1,100)&&int(d.equipamento,0,100)&&typeof d.legado==="boolean"&&(d.desafio===undefined||d.desafio===true&&!d.legado)&&(!d.legado||d.nivel===1&&d.equipamento===0);
}
export function lerDificuldadeCapituloWilddraw(conta:number|undefined,raiz:number|undefined,capitulo:number,s:Armazenamento){
 if(!int(conta,1,Number.MAX_SAFE_INTEGER)||raiz===undefined||!s)return undefined;
 try{const raw=s.getItem(chave(conta!,raiz,capitulo));if(!raw)return undefined;const v=JSON.parse(raw);return validarDificuldadeCapituloWilddraw(v,raiz,capitulo)&&!v?.desafio?v:undefined;}catch{return undefined;}
}
/** A primeira entrada normal fixa a referência. Um replay antigo sem ficha conserva a curva legada. */
export function guardarDificuldadeCapituloWilddraw(conta:number|undefined,d:DificuldadeCapituloWilddraw,s:Armazenamento){
 if(d.desafio||!int(conta,1,Number.MAX_SAFE_INTEGER)||!s)return d;
 const existente=lerDificuldadeCapituloWilddraw(conta,d.raiz,d.capitulo,s);if(existente)return existente;
 if(!validarDificuldadeCapituloWilddraw(d,d.raiz,d.capitulo))return d;
 try{const k=chave(conta!,d.raiz,d.capitulo);if(s.getItem(k)!==null)return d;s.setItem(k,JSON.stringify(d));return lerDificuldadeCapituloWilddraw(conta,d.raiz,d.capitulo,s)??d;}catch{return d;}
}
export function fixarDificuldadeCapituloWilddraw(e:EstadoLimiar,conta?:number,s?:Armazenamento,desafio=false,referencia?:DificuldadeCapituloWilddraw){
 if(e.stageTimer>0||(e.tempoCapitulo??0)>0||desafio&&!e.capituloReplay)return;
 const atual=e.dificuldadeCapituloV1?.capitulo===e.andar?e.dificuldadeCapituloV1:undefined;
 const anterior=referencia&&!referencia.desafio&&validarDificuldadeCapituloWilddraw(referencia,e.sementeTerreno,e.andar)?referencia:undefined;
 const novo=desafio?(atual?.desafio?atual:calcularDificuldadeCapituloWilddraw(e)):anterior??atual??calcularDificuldadeCapituloWilddraw(e,!!e.capituloReplay);
 if(!novo)return;
 const fixo=desafio?{...novo,desafio:true as const}:guardarDificuldadeCapituloWilddraw(conta,novo,s);
 // Somente na entrada, antes de qualquer combate, é possível corrigir as vidas recém-criadas.
 if(e.stageTimer===0){const antigo=fatoresDificuldadeCapituloWilddraw(atual).vida,alvo=fatoresDificuldadeCapituloWilddraw(fixo).vida;for(const m of e.monstros)if(m.vida===m.max){m.max=Math.max(1,Math.round(m.max/antigo*alvo));m.vida=m.max;}}
 e.dificuldadeCapituloV1=fixo;
}
