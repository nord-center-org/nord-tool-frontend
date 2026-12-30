import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
/** Coruja de Eco: modelo alado de bronze e penas ocres, círculos concêntricos nas salvas reais. */
export const EFEITO_CORUJA=2;
export const CORES_CORUJA={pena:"#a57b54",asa:"#6d4a3d",peito:"#ecd7b0",olho:"#ffdf86",bico:"#e1ab60"} as const;
export function indicesCoruja(cartas:readonly string[],limite:number){const out:number[]=[];let n=0;for(const id of cartas){const e=CARTA_LIMIAR[id]?.efeito;if(!e)continue;if(e.familiar&&n<limite){if(id==="peteco")out.push(n);n++;}if(e.a?.familiarRei&&n<limite)n++;}return out;}
export function poseCoruja(t:number,passo:number,sinal:number|undefined,i:number){const batida=Math.sin(t*16+i*.5),f=sinal===undefined?0:Math.max(0,1-(passo-sinal)/20);return {a:t*.61+i*2.399,r:.91+.10*f,z:.68+.10*Math.sin(t*3+i)+.12*f,asas:[-1,1].map(l=>({l,larg:.19+.04*batida,z:.08*batida,giro:l*(.25+.15*batida)})),f};}
export function impactoCoruja(t:number,r:number){const u=Math.min(1,Math.max(0,t/.38));return {op:1-u,aros:[.33,.65,1].map((k,i)=>({r:r*(.2+.8*u)*k,tam:.035*(1-u),z:.12+i*.10}))};}
