import {armaFantasiaValida,perfilArmaWilddraw,TEMPO_TROCA_ARMA_WILDDRAW,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
export type TrocaArmaWilddraw={inicio:number;fim:number;paraReserva:boolean};
export type PortadorDuasArmasWilddraw={armaV1?:ArmaFantasiaWilddraw;armaPrincipalV1?:ArmaFantasiaWilddraw;armaReservaV1?:ArmaFantasiaWilddraw;armaAlternadaV1?:true;armaTrocaV1?:TrocaArmaWilddraw};
export const disponivelTrocaWilddraw=(j:PortadorDuasArmasWilddraw)=>armaFantasiaValida(j.armaPrincipalV1)&&armaFantasiaValida(j.armaReservaV1);
export function validarTrocaArmaWilddraw(j:PortadorDuasArmasWilddraw){
 if(j.armaPrincipalV1===undefined&&j.armaReservaV1===undefined)return j.armaAlternadaV1===undefined&&j.armaTrocaV1===undefined;
 if(!disponivelTrocaWilddraw(j)||j.armaAlternadaV1!==undefined&&j.armaAlternadaV1!==true)return false;
 const atual=j.armaAlternadaV1?j.armaReservaV1:j.armaPrincipalV1;
 if((j.armaV1??"arco")!==atual)return false;
 const a=j.armaTrocaV1;
 return a===undefined||!!a&&Number.isSafeInteger(a.inicio)&&a.inicio>=0&&Number.isSafeInteger(a.fim)&&a.fim>a.inicio&&a.fim-a.inicio<=120&&typeof a.paraReserva==="boolean"&&a.paraReserva===!j.armaAlternadaV1;
}
export function iniciarTrocaArmaWilddraw(j:PortadorDuasArmasWilddraw,passo:number):TrocaArmaWilddraw|undefined{
 if(!disponivelTrocaWilddraw(j)||j.armaTrocaV1)return;
 const lento=perfilArmaWilddraw(j.armaPrincipalV1).intervalo>1.4||perfilArmaWilddraw(j.armaReservaV1).intervalo>1.4;
 return {inicio:passo,fim:passo+Math.round(60*TEMPO_TROCA_ARMA_WILDDRAW*(lento?1.20:1)),paraReserva:!j.armaAlternadaV1};
}
export function amostrarTrocaArmaWilddraw(j:PortadorDuasArmasWilddraw,passo:number){
 const a=j.armaTrocaV1;if(!a||!disponivelTrocaWilddraw(j))return {arma:j.armaV1??"arco" as ArmaFantasiaWilddraw,reserva:!!j.armaAlternadaV1,abaixar:0,ativa:false};
 const f=Math.max(0,Math.min(1,(passo-a.inicio)/(a.fim-a.inicio))),reserva=f<.5?!a.paraReserva:a.paraReserva;
 const t=f<.5?f*2:(1-f)*2,abaixar=t*t*(3-2*t);
 return {arma:(reserva?j.armaReservaV1:j.armaPrincipalV1)??"arco",reserva,abaixar,ativa:f<1};
}
