import type {ClasseCombateWilddraw} from "./combateWilddraw.ts";

export const PROVAS_RELICARIO_WILDDRAW={
 ecos:{nome:"Selo dos Ecos",tempo:50,classes:["simples","simples","distancia","forte"]},
 elite:{nome:"Caçada à Elite",tempo:65,classes:["elite","simples","suporte","forte","simples"]},
 resistencia:{nome:"Vigília do Véu",tempo:55,classes:["simples","distancia","simples","distancia","forte"]},
 guardiao:{nome:"Guardião do Relicário",tempo:100,classes:["simples","forte","distancia","suporte"]},
} as const satisfies Record<string,{nome:string;tempo:number;classes:readonly ClasseCombateWilddraw[]}>;
export type TipoProvaRelicario=keyof typeof PROVAS_RELICARIO_WILDDRAW;
export type ProvaRelicarioWilddraw={raiz:number;andar:number;tipo:TipoProvaRelicario;meta:number;abates:number;elite:number;guardiao:boolean;vencidas:number;gerados:number;alvo?:number};
const inteiro=(v:unknown,min:number,max:number):v is number=>Number.isSafeInteger(v)&&Number(v)>=min&&Number(v)<=max;
export function tipoProvaRelicarioWilddraw(raiz:number,andar:number):TipoProvaRelicario{
 if(andar===10)return "guardiao";
 if(andar%3!==0)return "ecos";
 return ((Math.floor(andar/3)+(raiz>>>0)%2)%2===0)?"elite":"resistencia";
}
export function criarProvaRelicarioWilddraw(raiz:number,andar:number,n:number,vencidas=0):ProvaRelicarioWilddraw{
 const tipo=tipoProvaRelicarioWilddraw(raiz,andar);
 return {raiz:raiz>>>0,andar,tipo,meta:tipo==="resistencia"?2+n:2+2*n,abates:0,elite:0,guardiao:false,vencidas,gerados:0};
}
export function classeProvaRelicarioWilddraw(p:ProvaRelicarioWilddraw):ClasseCombateWilddraw{
 const lista=PROVAS_RELICARIO_WILDDRAW[p.tipo].classes;
 // Only the first elite is the marked objective. Reinforcements are its escort.
 const classe=lista[p.gerados%lista.length];
 return classe==="elite"&&p.gerados>0?"forte":classe;
}
export function registrarAbateRelicarioWilddraw(p:ProvaRelicarioWilddraw,m:{id:number;classe?:ClasseCombateWilddraw}){
 p.abates=Math.min(p.meta,p.abates+1);
 if(m.id===p.alvo&&m.classe==="elite"&&p.tipo==="elite")p.elite=1;
 if(m.id===p.alvo&&m.classe==="chefe"&&p.tipo==="guardiao")p.guardiao=true;
}
export const provaRelicarioCumpridaWilddraw=(p:ProvaRelicarioWilddraw,ticks:number)=>
 p.abates>=p.meta&&(p.tipo!=="elite"||p.elite===1)&&(p.tipo!=="guardiao"||p.guardiao)&&(p.tipo!=="resistencia"||ticks>=15*60);
export function textoProvaRelicarioWilddraw(p:ProvaRelicarioWilddraw,ticks:number){
 const extra=p.tipo==="elite"?" · Elite "+p.elite+"/1":p.tipo==="guardiao"?" · Guardião "+Number(p.guardiao)+"/1":p.tipo==="resistencia"?" · Vigília "+Math.min(15,Math.floor(ticks/60))+"/15s":"";
 return PROVAS_RELICARIO_WILDDRAW[p.tipo].nome+" · "+p.andar+"/10\nEcos "+p.abates+"/"+p.meta+extra;
}
export function validarProvaRelicarioWilddraw(v:unknown,andar:number,n:number):v is ProvaRelicarioWilddraw|undefined{
 if(v===undefined)return true;
 if(!v||typeof v!=="object"||!inteiro(andar,1,10)||!inteiro(n,1,8))return false;
 const p=v as ProvaRelicarioWilddraw;
 if(!inteiro(p.raiz,0,0xffffffff)||p.andar!==andar||p.tipo!==tipoProvaRelicarioWilddraw(p.raiz,andar))return false;
 return p.meta===(p.tipo==="resistencia"?2+n:2+2*n)&&inteiro(p.abates,0,p.meta)&&inteiro(p.elite,0,p.tipo==="elite"?1:0)&&typeof p.guardiao==="boolean"&&(!p.guardiao||p.tipo==="guardiao")&&inteiro(p.vencidas,andar-1,andar)&&inteiro(p.gerados,0,300)&&
 (p.alvo===undefined?(!p.elite&&!p.guardiao):((p.tipo==="elite"||p.tipo==="guardiao")&&inteiro(p.alvo,0,1e7)));
}

export function fatoresRelicarioWilddraw(p:ProvaRelicarioWilddraw|undefined,chefe=false){
 const n=p?Math.min(9,p.andar-1):0;
 return p?{vida:chefe?.80:.74+.014*n,movimento:.70+.018*n,dano:chefe?.35:.24+.018*n}:{vida:1,movimento:1,dano:1};
}