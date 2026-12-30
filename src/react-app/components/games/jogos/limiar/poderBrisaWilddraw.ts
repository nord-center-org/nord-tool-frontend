/** Compasso da Brisa: fitas de vento em cadência alternada nos passos,
 * e marcas de compasso ao soltar a flecha. */
export const PODER_BRISA=131072;
export const CORES_BRISA={folha:"#84c58d",vento:"#d4eab2",compasso:"#e3cc7f"} as const;
export function poseBrisa(t:number,andando:boolean,tiro:number){
 const f=(t*6)%1;return {folhas:andando?Array.from({length:4},(_,i)=>{const p=(f+i*.25)%1;return {l:i%2?1:-1,d:.19+.55*p,z:.12+.09*Math.sin(Math.PI*p),tam:.095*(1-p),giro:p*Math.PI};}):[],notas:tiro>0?[0,1,2].map(i=>({a:-.45+i*.45,d:.17+.28*(1-tiro),tam:.07*tiro})):[]};
}
