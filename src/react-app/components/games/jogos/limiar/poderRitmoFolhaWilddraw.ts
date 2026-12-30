/** Ritmo de Folha: folha de jade que se dobra como metrônomo a cada tiro real. */
export const PODER_RITMO_FOLHA=4194304;
export const CORES_RITMO={folha:"#4b9d62",nervo:"#b9d99a",pulso:"#e1f6b7"} as const;
export function poseRitmoFolha(t:number,estalo:number){return {a:Math.sin(t*8)*.4+estalo*.65,d:.40,l:-.30,z:.68+.08*estalo,comp:.145+.06*estalo,larg:.05,marcas:estalo>.05?[0,1].map(i=>({d:.48+i*.15,l:-.30*(1-estalo),tam:.073*estalo*(1-i*.23)})):[]};}
