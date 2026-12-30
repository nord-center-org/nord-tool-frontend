import {validarEspecialChefeFinalWilddraw,type EspecialChefeFinalWilddraw} from "./chefesFinaisWilddraw.ts";
import {validarEspecialSubchefeWilddraw,type EspecialSubchefeWilddraw} from "./subchefesWilddraw.ts";
import type {EstadoLimiar,MonstroLimiar,Ponto} from "./limiar.ts";
import {fichaDaPartida} from "../../components/games/jogos/limiar/identidadeMobWilddraw.ts";
export type AtaqueInimigoWilddraw={inicio:number;impacto:number;fim:number;alvo:number;dx:number;dy:number;corpo:boolean;projetil:boolean;executado:boolean;especialSubchefeV1?:EspecialSubchefeWilddraw;especialChefeV1?:EspecialChefeFinalWilddraw};
export const antecipacaoAtivaWilddraw=(e:EstadoLimiar)=>!!e.combateV3&&!e.tituloEvento&&(e.modo!=="arena"||!!e.arenaPveV1)&&e.jogadores.some(j=>!j.bot);
export function temposAtaqueInimigoWilddraw(bioma:EstadoLimiar["bioma"],m:Pick<MonstroLimiar,"id"|"tipo"|"classe"|"variante">){
 const f=fichaDaPartida(bioma,m.tipo,m.id,m.classe,m.variante),c=f.classe,porte=f.porte??1;
 const preparoBase=c==="simples"?10:c==="forte"?17:c==="elite"?20:c==="distancia"?21:c==="suporte"?23:c==="subchefe"?28:34;
 const recBase=c==="simples"?9:c==="forte"?13:c==="elite"?14:c==="distancia"?15:c==="suporte"?16:c==="subchefe"?20:24;
 const v=Math.max(0,m.variante??0)%3,preparo=Math.max(9,Math.min(44,Math.round(preparoBase+(porte-1)*3+v+(f.flutua?2:0)))),recuperacao=Math.max(9,Math.min(32,Math.round(recBase+(porte-1)*2+v)));
 return {id:f.id,preparo,recuperacao};
}
export function iniciarAtaqueInimigoWilddraw(e:EstadoLimiar,m:MonstroLimiar,alvo:{id:number;x:number;y:number},corpo:boolean,projetil:boolean):AtaqueInimigoWilddraw{
 const t=temposAtaqueInimigoWilddraw(e.bioma,m),dx=alvo.x-m.x,dy=alvo.y-m.y,r=Math.hypot(dx,dy);
 return {inicio:e.passo,impacto:e.passo+t.preparo,fim:e.passo+t.preparo+t.recuperacao,alvo:alvo.id,dx:r>.0001?dx/r:1,dy:r>.0001?dy/r:0,corpo,projetil,executado:false};
}
export function validarAtaqueInimigoWilddraw(v:unknown):boolean{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;
 const a=v as AtaqueInimigoWilddraw,int=(n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0&&n<=0x7fffffff,d=Math.hypot(a.dx,a.dy);
 return int(a.inicio)&&int(a.impacto)&&int(a.fim)&&a.impacto>a.inicio&&a.fim>a.impacto&&a.fim-a.inicio<=90&&int(a.alvo)&&a.alvo<=7&&Math.abs(d-1)<.001&&typeof a.corpo==="boolean"&&typeof a.projetil==="boolean"&&(a.corpo||a.projetil)&&typeof a.executado==="boolean"&&validarEspecialSubchefeWilddraw(a.especialSubchefeV1)&&validarEspecialChefeFinalWilddraw(a.especialChefeV1)&&!(a.especialSubchefeV1&&a.especialChefeV1);
}
export function amostrarAtaqueInimigoWilddraw(a:AtaqueInimigoWilddraw|undefined,passo:number){
 if(!a||passo<a.inicio||passo>=a.fim)return undefined;
 const preparo=passo<a.impacto,fr=preparo?(passo-a.inicio)/(a.impacto-a.inicio):(passo-a.impacto)/(a.fim-a.impacto);
 return {fase:preparo?.45*fr:.45+.55*fr,preparo,fr,dx:a.dx,dy:a.dy,corpo:a.corpo,projetil:a.projetil};
}
export function alvoNoGolpeInimigoWilddraw(a:AtaqueInimigoWilddraw,m:Ponto,j:Ponto,alcance:number){
 const x=j.x-m.x,y=j.y-m.y,r=Math.hypot(x,y);
 return r<=alcance&&(r<.06||(x*a.dx+y*a.dy)/r>=.56);
}
