/** As pontas estreitas de prata são disparos extras reais, não decoração da seta central. */
export const PODER_PAR_PONTAS=8388608;
export const CORES_PAR_PONTAS={prata:"#d7e5e5",bronze:"#ac6739",luz:"#fff0cc"} as const;
export function frenteDaRajada(cartas:readonly string[],o:number){const n=Math.round(Math.abs(o)/.12);return cartas.includes("frente")&&n>=1&&n<=3&&Math.abs(Math.abs(o)-n*.12)<.001?PODER_PAR_PONTAS:0;}
export function poseParPontas(t:number,id:number){const f=Math.sin(t*20+id*.4);return {pontas:[{d:.17,l:0,comp:.22,larg:.06,cor:CORES_PAR_PONTAS.prata,giro:0},{d:-.11,l:.045+f*.009,comp:.13,larg:.035,cor:CORES_PAR_PONTAS.bronze,giro:.07},{d:-.11,l:-.045-f*.009,comp:.13,larg:.035,cor:CORES_PAR_PONTAS.bronze,giro:-.07},{d:-.28,l:0,comp:.09,larg:.028,cor:CORES_PAR_PONTAS.luz,giro:0}]};}
