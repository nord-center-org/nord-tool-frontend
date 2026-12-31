import type {ModeloArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
export type VetorArmaWilddraw=[number,number,number];
export type PoseArmaFantasiaWilddraw={pegada:VetorArmaWilddraw;apoio?:VetorArmaWilddraw;posicao:VetorArmaWilddraw;rotacao:VetorArmaWilddraw;preparo:number;impulso:number;recuperacao:number;efeito:number};
export const ANCORAS_ARMAS_WILDDRAW:Readonly<Record<ModeloArmaFantasiaWilddraw,Readonly<{pegada:VetorArmaWilddraw;apoio?:VetorArmaWilddraw;emissao:VetorArmaWilddraw}>>>={
 besta:{pegada:[0,0,0],apoio:[.22,0,-.036],emissao:[.37,0,.033]},
 cajado:{pegada:[0,0,0],apoio:[0,0,-.19],emissao:[0,0,.64]},
 "espada-curta":{pegada:[0,0,0],emissao:[0,0,.46]},
};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const suave=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
/** t=0 começo do ataque visual; t=1 retorno. Não provoca dano, projétil ou cooldown. */
export function poseArmaFantasiaWilddraw(tipo:ModeloArmaFantasiaWilddraw,t:number):PoseArmaFantasiaWilddraw{
 const f=clamp(Number.isFinite(t)?t:0),a=ANCORAS_ARMAS_WILDDRAW[tipo];
 const base={pegada:[...a.pegada] as VetorArmaWilddraw,apoio:a.apoio?[...a.apoio] as VetorArmaWilddraw:undefined};
 if(tipo==="besta"){
  const preparo=suave(f/.24),impulso=Math.sin(Math.PI*clamp((f-.24)/.13)),recuperacao=suave((f-.40)/.60);
  return {...base,posicao:[-.035*impulso,0,.012*Math.sin(f*Math.PI)],rotacao:[0,-.075*impulso+.08*preparo*(1-recuperacao),0],preparo,impulso,recuperacao,efeito:impulso};
 }
 if(tipo==="cajado"){
  const preparo=suave(f/.37),impulso=Math.sin(Math.PI*clamp((f-.37)/.31)),recuperacao=suave((f-.68)/.32);
  return {...base,posicao:[.07*impulso,0,.04*preparo*(1-recuperacao)],rotacao:[-.10*preparo*(1-recuperacao),.26*impulso-.12*preparo*(1-recuperacao),.08*impulso],preparo,impulso,recuperacao,efeito:preparo*(1-recuperacao)};
 }
 const preparo=suave(f/.24),avanço=suave((f-.24)/.29),recuperacao=suave((f-.53)/.47);
 const arco=(-1.04*preparo+2.06*avanço)*(1-recuperacao),impulso=Math.sin(Math.PI*clamp((f-.24)/.29));
 return {...base,posicao:[.08*impulso,0,.02*preparo*(1-recuperacao)],rotacao:[arco,.30*impulso,-.4*arco],preparo,impulso,recuperacao,efeito:impulso};
}
