/** Néctar da Caçada mostra transferência real de vida do abate ao jogador. */
export const CORES_CACADA_NECTAR={seiva:"#92d99d",ouro:"#d6c478",luz:"#e4f9ba"} as const;
export function poseNectarCacada(passo:number,sinal?:number,dx=0,dy=0){const u=sinal===undefined?1:Math.min(1,Math.max(0,(passo-sinal)/45)),op=1-u;return {op,gotas:op>0?Array.from({length:5},(_,i)=>{const f=Math.min(1,u+i*.075),a=i*Math.PI*2/5;return {x:dx*(1-f)+Math.cos(a)*.16*(1-f),y:dy*(1-f)+Math.sin(a)*.16*(1-f),z:.4+.36*Math.sin(f*Math.PI),tam:.086*op};}):[]};}
