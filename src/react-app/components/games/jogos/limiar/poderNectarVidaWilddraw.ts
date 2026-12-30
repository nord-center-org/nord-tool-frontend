/** Néctar de Vida: rubi vital e quatro gotas ascendem no aumento real do teto. */
export const CORES_NECTAR_VIDA={rubi:"#c54a58",ouro:"#ccaa68",luz:"#ffb5b0"} as const;
export function poseNectarVida(passo:number,sinal?:number){const u=sinal===undefined?1:Math.min(1,Math.max(0,(passo-sinal)/52)),op=1-u;return {op,z:.45+.85*u,tam:.17*op,gotas:op>0?Array.from({length:4},(_,i)=>({a:i*Math.PI/2+u*1.2,r:.26+.22*u,z:.35+.75*u,tam:.085*op})):[]};}
