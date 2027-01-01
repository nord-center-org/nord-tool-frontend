import { criarRuido } from "../../../../utils/games/ruido.ts";
import { CAI_APOS } from "../../../../utils/games/hexagonos.ts";

type RGB=readonly [number,number,number];
type Clima={nome:string;ambiente:string;terra:string;sol:string;recorte:string;forca:number;preenchimento:number;exposicao:number;nevoa:string;centro:RGB;borda:RGB;seed:number;alerta:string};
export const CLIMAS_SPLEF={
 neon:{nome:"Abóbada de ametista",ambiente:"#e1ddff",terra:"#6371a4",sol:"#f4dcff",recorte:"#4bdcf4",forca:2.3,preenchimento:1.45,exposicao:1.05,nevoa:"#242645",centro:[45,46,86],borda:[10,12,32],seed:1945,alerta:"#ffdf80"},
 lava:{nome:"Caldeira de obsidiana",ambiente:"#f4c8ac",terra:"#69414f",sol:"#ffd2a3",recorte:"#ef8764",forca:2.15,preenchimento:1.4,exposicao:1.03,nevoa:"#44252d",centro:[89,38,31],borda:[23,9,16],seed:713,alerta:"#fff0ad"},
 gelo:{nome:"Catedral de aurora",ambiente:"#dcf6ff",terra:"#517999",sol:"#d5efff",recorte:"#aec2ff",forca:2.05,preenchimento:1.55,exposicao:1.05,nevoa:"#18374b",centro:[37,88,113],borda:[9,25,43],seed:2026,alerta:"#ffd58a"},
} as const satisfies Record<string,Clima>;
export type ClimaSplef=keyof typeof CLIMAS_SPLEF;
export const TAM_FUNDO_SPLEF=96;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
/** Atmosfera procedural independente do RNG da partida. */
export function pixelsClimaSplef(tipo:ClimaSplef){
 const c=CLIMAS_SPLEF[tipo],ruido=criarRuido(c.seed,.065,3),n=TAM_FUNDO_SPLEF,px=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/(n-1),v=y/(n-1),faixa=Math.exp(-((v-.58-Math.sin(u*6.2)*.08)**2*7+(u-.5)**2*1.9));
  const f=clamp(faixa*.94+ruido(x,y)*.13),i=(y*n+x)*4;
  for(let k=0;k<3;k++)px[i+k]=Math.round(c.borda[k]+(c.centro[k]-c.borda[k])*f);px[i+3]=255;
 }
 return px;
}
/** Perigo sempre visível; pulso lento opcional, sem estrobo nem alteração de tempo. */
export function contrastePisoSplef(idade:number,tempo:number,animar:boolean){
 const progresso=clamp((Number.isFinite(idade)?Math.max(0,idade):0)/CAI_APOS);
 const pulso=animar&&Number.isFinite(tempo)?(.5+.5*Math.sin(tempo*Math.PI*4))*.13:0;
 return Math.min(.96,.48+progresso*.35+pulso);
}
