/** Raiz Ancestral: raízes curtas brotam aos pés e folhas respiram com a
 * vitalidade restante. Tornam visível o reforço permanente de vida. */
export const PODER_RAIZ_ANCESTRAL=4;
export function poseRaizAncestral(t:number,hp:number,teto:number){
 const vida=Math.max(0,Math.min(1,hp/Math.max(1,teto)));
 return Array.from({length:4},(_,i)=>{const a=i*Math.PI/2+.4,respira=.5+.5*Math.sin(t*3+i*1.5),alcance=.63+.19*vida;return {a,alcance,folha:.10+.10*vida+.03*respira,altura:.18+.10*respira,cor:vida>.35?"#9bd870":"#ab8b49",raizes:[.28,.42,.56].map((r,k)=>({r:r*alcance,ang:a+(k-1)*.17,espessura:.075-.012*k}))};});
}
