import type {ClasseCombateWilddraw} from "./combateWilddraw.ts";
export type ModoBalanceadoWilddraw="cerco"|"sentinela"|"objetivos"|"relicario";
export type BalanceamentoModoWilddraw={modo:ModoBalanceadoWilddraw;andar:number;pressao:-1|0|1;gerados:number};
type Grupo=readonly {hp:number;teto:number}[];
const perfis={
 cerco:{vida:.82,movimento:.78,dano:.43,intervalo:1.25,crescimento:.055,cap:36,inicio:4,porGrupo:2,max:28,reforco:0,classes:["simples","forte","simples","distancia","simples","suporte","forte","elite"]},
 sentinela:{vida:1,movimento:1,dano:1,intervalo:1,crescimento:0,cap:36,inicio:5,porGrupo:2,max:30,reforco:0,classes:["simples","simples","forte","simples","distancia","simples","suporte","forte","elite"]},
 objetivos:{vida:.82,movimento:.88,dano:.48,intervalo:1.15,crescimento:.06,cap:4,inicio:4,porGrupo:2,max:24,reforco:175,classes:["simples","distancia","simples","forte","suporte","simples","elite"]},
 relicario:{vida:1,movimento:1,dano:1,intervalo:1,crescimento:0,cap:10,inicio:0,porGrupo:0,max:22,reforco:300,classes:["simples"]},
} as const satisfies Record<ModoBalanceadoWilddraw,{vida:number;movimento:number;dano:number;intervalo:number;crescimento:number;cap:number;inicio:number;porGrupo:number;max:number;reforco:number;classes:readonly ClasseCombateWilddraw[]}>;
export function prepararBalanceamentoModoWilddraw(modo:ModoBalanceadoWilddraw,andar:number,grupo:Grupo,anterior?:BalanceamentoModoWilddraw,tempo=0,golpes=0,estrutura?:{integridade:number;max:number}):BalanceamentoModoWilddraw{
 const vivos=grupo.filter(j=>j.hp>0).length;
 const saude=grupo.reduce((s,j)=>s+Math.max(0,Math.min(1,j.hp/Math.max(1,j.teto))),0)/Math.max(1,grupo.length);
 // Reavalia somente entre ondas. Não modifica inimigos já gerados, metas ou recompensas.
 const torre=estrutura?Math.max(0,Math.min(1,estrutura.integridade/Math.max(1,estrutura.max))):1;
 const pressao=!anterior?0:vivos<grupo.length||saude<.55||torre<.4?-1:saude>.83&&torre>.7&&golpes<=grupo.length&&tempo>0&&tempo<25*60?1:0;
 return {modo,andar,pressao,gerados:0};
}
export function fatoresBalanceamentoModoWilddraw(b?:BalanceamentoModoWilddraw,grupo=1){
 if(!b)return {vida:1,movimento:1,dano:1,intervalo:1,escala:undefined};
 const p=perfis[b.modo],n=Math.max(0,Math.min(p.cap,b.andar-1)),ajuste=b.pressao;
 // Relicário preserva a curva específica calibrada da prova; Sentinela preserva seu perfil lento.
 const intensidade=b.modo==="relicario"?.035:.07; const solo=(b.modo==="cerco"||b.modo==="objetivos")&&grupo===1;
 return {vida:p.vida*(solo?.92:1)*(1+intensidade*ajuste),movimento:p.movimento*(1+intensidade*.4*ajuste),
  dano:p.dano*(solo?.78:1)*(1+intensidade*ajuste),intervalo:p.intervalo*(1-intensidade*.5*ajuste),
  escala:b.modo==="objetivos"||b.modo==="cerco"?{vida:1+n*p.crescimento,dano:1+n*p.crescimento*.42,movimento:1+Math.min(.22,n*.014)}:undefined};
}
export function tamanhoOndaBalanceadaWilddraw(b:BalanceamentoModoWilddraw,n:number,extra=0){
 const p=perfis[b.modo],andar=Math.min(p.cap,b.andar);
 return Math.min(p.max,Math.max(4,2+2*n,p.inicio+p.porGrupo*(n-1)+andar+b.pressao+extra));
}
export function classeBalanceadaWilddraw(b:BalanceamentoModoWilddraw,rng:()=>number):ClasseCombateWilddraw{
 const lista=perfis[b.modo].classes;
 // Sorteio com teto de elites e suportes no início; posições embaralhadas por RNG salvo.
 const sorte=Math.floor(rng()*lista.length);
 const classe=lista[(sorte+b.gerados)%lista.length];
 if(classe==="elite"&&(b.andar<3||b.gerados%5!==4))return "forte";
 if(classe==="suporte"&&b.andar===1)return "simples";
 return classe;
}
export const intervaloReforcoBalanceadoWilddraw=(b:BalanceamentoModoWilddraw)=>Math.round(perfis[b.modo].reforco*(1-b.pressao*.08));
export function validarBalanceamentoModoWilddraw(v:unknown,andar:number,modo?:ModoBalanceadoWilddraw):v is BalanceamentoModoWilddraw|undefined{
 if(v===undefined)return true;
 if(!v||typeof v!=="object"||!modo)return false;
 const b=v as BalanceamentoModoWilddraw;
 return b.modo===modo&&b.andar===andar&&Number.isSafeInteger(andar)&&andar>=1&&[-1,0,1].includes(b.pressao)&&Number.isSafeInteger(b.gerados)&&b.gerados>=0&&b.gerados<=300;
}
