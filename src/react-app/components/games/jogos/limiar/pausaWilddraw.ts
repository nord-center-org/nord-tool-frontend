import {ENTRADA_VAZIA,type Entrada} from "../../../../utils/games/bombas.ts";
/** A pausa global é exclusiva do solo. A tela do anfitrião não interrompe a simulação online. */
export const permitePausaGlobalWilddraw=(wilddraw:boolean,redeProtegida:boolean)=>!wilddraw||!redeProtegida;
export function entradaMenuWilddraw(entradas:Entrada[],local:number,menuPessoal:boolean){return menuPessoal&&local>=0&&local<entradas.length?entradas.map((e,i)=>i===local?{...ENTRADA_VAZIA}:e):entradas;}
export const pausaLocalSolicitadaWilddraw=(inicios:readonly number[],local:number)=>local>=0&&inicios.includes(local);
export type ResumoPausaWilddraw={nome:string;nivel:number;vida:number;teto:number;xp:number;xpMax:number;onda:number;abates:number;pontos:number;moedas:number;diamantes:number;arma:string;classe:string;poderes:{nome:string;quantidade:number}[]};
