export type CategoriaFeedbackWilddraw="dano"|"critico"|"recebido"|"cura"|"perigo"|"objetivo"|"conquista"|"recurso"|"info";
export type IntensidadeFeedbackWilddraw="suave"|"normal"|"intenso";
export type PreferenciasFeedbackWilddraw={intensidade:IntensidadeFeedbackWilddraw;textoGrande:boolean};
export type TextoFeedbackWilddraw={x:number;y:number;texto:string;t:number;categoria?:CategoriaFeedbackWilddraw};
export const FEEDBACK_WILDDRAW_PADRAO:Readonly<PreferenciasFeedbackWilddraw>=Object.freeze({intensidade:"normal",textoGrande:false});
const estilos:Record<CategoriaFeedbackWilddraw,{cor:string;prioridade:number;fundo?:string}>={
 dano:{cor:"#e4f1de",prioridade:1},critico:{cor:"#ffe4a0",prioridade:5},recebido:{cor:"#ffb7a7",prioridade:6},cura:{cor:"#a9f4b9",prioridade:5},
 perigo:{cor:"#ffe8c2",prioridade:8,fundo:"#53272aef"},objetivo:{cor:"#bfefff",prioridade:7,fundo:"#18383eef"},
 conquista:{cor:"#ffe3a3",prioridade:8,fundo:"#44341aef"},recurso:{cor:"#ffdf8a",prioridade:3},info:{cor:"#e0fce7",prioridade:2},
};
export function normalizarFeedbackWilddraw(v:unknown):PreferenciasFeedbackWilddraw{
 const p=v as Partial<PreferenciasFeedbackWilddraw>|null;
 return {intensidade:p?.intensidade==="suave"||p?.intensidade==="intenso"?p.intensidade:"normal",textoGrande:p?.textoGrande===true};
}
export const nivelMinimoFeedbackWilddraw=(p:PreferenciasFeedbackWilddraw)=>p.intensidade==="suave"?1:0;
export function perfilFeedbackWilddraw(p:PreferenciasFeedbackWilddraw,largura:number){
 const telaPequena=largura<640,base=p.intensidade==="suave"?11:p.intensidade==="intenso"?17:14;
 return {limite:Math.min(telaPequena?10:18,p.intensidade==="suave"?6:p.intensidade==="intenso"?18:12),duracao:p.intensidade==="suave"?1.15:p.intensidade==="intenso"?1.65:1.35,
  tamanho:Math.max(12,Math.min(22,base+(p.textoGrande?4:0)-(telaPequena?1:0))),drift:p.intensidade==="suave"?9:p.intensidade==="intenso"?20:15};
}
export function feedbackDoEventoWilddraw(ev:{tipo:string;texto?:string;feedbackV1?:CategoriaFeedbackWilddraw;x:number;y:number;dono?:number},proprio:number):TextoFeedbackWilddraw|undefined{
 if(!Number.isFinite(ev.x)||!Number.isFinite(ev.y))return;
 if(ev.dono!==undefined&&ev.dono!==proprio&&ev.feedbackV1!=="perigo"&&ev.feedbackV1!=="objetivo"&&!(ev.tipo==="abate"&&ev.feedbackV1==="conquista"))return;
 const categoria=ev.feedbackV1&&Object.hasOwn(estilos,ev.feedbackV1)?ev.feedbackV1:ev.tipo==="cura"?"cura":ev.tipo==="nota"&&/^\d+$/.test(ev.texto??"")?"dano":"info";
 if(ev.tipo!=="nota"&&ev.tipo!=="cura"&&!(ev.tipo==="abate"&&categoria==="conquista"))return;
 const base=ev.texto?.slice(0,150)??(categoria==="cura"?"Cura":"");if(!base)return;
 const texto=categoria==="critico"?"CRÍTICO "+base:categoria==="cura"&&/^\d+$/.test(base)?"+"+base+" Vida":categoria==="recebido"?"−"+base:base;
 return {x:ev.x,y:ev.y,texto,t:0,categoria};
}
export function estiloFeedbackWilddraw(a:TextoFeedbackWilddraw){return estilos[a.categoria??"info"];}
/** Fila bounded, preserva alerta/objetivo/critico quando houver muitos acertos pequenos. */
export function adicionarFeedbackWilddraw(fila:TextoFeedbackWilddraw[],a:TextoFeedbackWilddraw){
 if(fila.length>=32){const menor=fila.reduce((m,v,i)=>estiloFeedbackWilddraw(v).prioridade<estiloFeedbackWilddraw(fila[m]).prioridade?i:m,0);if(estiloFeedbackWilddraw(a).prioridade<=estiloFeedbackWilddraw(fila[menor]).prioridade)return false;fila.splice(menor,1);}
 fila.push(a);return true;
}
export function selecionarFeedbackWilddraw(fila:readonly TextoFeedbackWilddraw[],p:PreferenciasFeedbackWilddraw,largura:number){
 const perfil=perfilFeedbackWilddraw(p,largura);
 return fila.filter(a=>a.t<perfil.duracao).sort((a,b)=>estiloFeedbackWilddraw(b).prioridade-estiloFeedbackWilddraw(a).prioridade||a.t-b.t).slice(0,perfil.limite);
}
export function linhaFeedbackWilddraw(texto:string,medir:(t:string)=>number,max:number){
 if(medir(texto)<=max)return texto;
 let s=texto;while(s.length>1&&medir(s+"…")>max)s=s.slice(0,-1);
 return s+"…";
}

export function linhasFeedbackWilddraw(texto:string,medir:(t:string)=>number,max:number){
 if(medir(texto)<=max)return [texto];
 const palavras=texto.split(/\s+/),primeira:string[]=[];
 while(palavras.length>1&&medir([...primeira,palavras[0]].join(" "))<=max)primeira.push(palavras.shift()!);
 return primeira.length?[primeira.join(" "),linhaFeedbackWilddraw(palavras.join(" "),medir,max)]:[linhaFeedbackWilddraw(texto,medir,max)];
}
