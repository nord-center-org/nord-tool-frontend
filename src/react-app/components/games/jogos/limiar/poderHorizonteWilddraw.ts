/** Luz do Horizonte: sinais alinhados ao disparo aumentam proporcionalmente à distância real do alvo. */
export function intensidadeHorizonte(cartas:readonly string[],dist:number){return cartas.includes("longa")?Math.max(0,Math.min(1,dist/13)):0;}
export const CORES_HORIZONTE={ouro:"#efd695",luz:"#e7f6f3",azul:"#91b7cb"} as const;
export function poseHorizonte(passo:number,sinal?:number,intensidade=0){const op=Math.max(0,1-(passo-(sinal??-999))/14)*intensidade;return {op,marcas:op>0?Array.from({length:4},(_,i)=>({d:.51+i*.16,larg:(.08+i*.012)*op,tam:.15*op})):[]};}
