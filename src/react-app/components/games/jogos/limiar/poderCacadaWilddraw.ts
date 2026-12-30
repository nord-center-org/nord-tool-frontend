/** Dança da Caçada: troféus flamejantes de cada abate real, até quatro.
 * O brilho se apaga com o prazo efetivo do bônus. */
export const PODER_CACADA=16384;
export const CORES_CACADA={trofeu:"#c64c43",aresta:"#f2a461"} as const;
export function poseCacada(t:number,passo:number,bonus:number,ate:number){
 const restante=ate-passo;if(restante<=0||bonus<=0)return [];
 const n=Math.min(4,Math.ceil(bonus/.13)),op=Math.min(1,restante/35);
 return Array.from({length:n},(_,i)=>{const a=t*1.7+i*Math.PI*2/n;return {a,r:.53+.045*n,z:.28+.10*Math.sin(t*6+i),tam:.11*op+.025*op*n};});
}
