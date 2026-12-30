/** Horário fixado pela semente de terreno. Não consome RNG de combate, não muda nas ondas. */
export const HORARIOS_WILDDRAW=[
 {id:"amanhecer",rotulo:"Amanhecer",sol:"#ffca9e",intensidade:1.85,rim:"#a8cadf",rimI:1.30,ceu:"#d9bfd0",chao:"#735c58",ambiente:1.34,fundo:"#674e54",filtro:"rgba(214,149,99,.12)",pos:[-13,8,7]},
 {id:"dia",rotulo:"Dia",sol:"#fff2d5",intensidade:2.35,rim:"#8cdbdf",rimI:1.50,ceu:"#d0e8fb",chao:"#53474d",ambiente:1.45,fundo:"#466a75",filtro:"rgba(255,246,203,.035)",pos:[-10,9,12]},
 {id:"entardecer",rotulo:"Entardecer",sol:"#f6a367",intensidade:1.75,rim:"#a0a0df",rimI:1.44,ceu:"#d6a3c1",chao:"#654b67",ambiente:1.27,fundo:"#70415e",filtro:"rgba(153,78,111,.16)",pos:[13,9,5.5]},
 {id:"noite",rotulo:"Noite",sol:"#a7c5f5",intensidade:1.30,rim:"#8cd7e5",rimI:1.65,ceu:"#849bc7",chao:"#524664",ambiente:1.20,fundo:"#172642",filtro:"rgba(30,49,96,.25)",pos:[4,-9,10]},
] as const;
function dispersar(n:number){n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;n=Math.imul(n,0x846ca68b);return (n^(n>>>16))>>>0;}
export function horarioCapituloWilddraw(semente:number){return HORARIOS_WILDDRAW[dispersar((semente>>>0)^0x55afc013)%HORARIOS_WILDDRAW.length];}