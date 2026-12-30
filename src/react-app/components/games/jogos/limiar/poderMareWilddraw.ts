/** Maré Nascente: tornozeleiras de água se desenrolam quando se move;
 * sobre a água os anéis ondulam e os respingos ficam maiores. */
export const PODER_MARE=512;
export const CORES_MARE={agua:"#4baddb",espuma:"#d4faff",fundo:"#32769b"} as const;
export function poseMare(t:number,andando:boolean,molhado:boolean){
 const f=(t*4)%1;
 return {ondas:andando?Array.from({length:3},(_,i)=>{const p=(f+i/3)%1;return {dist:.16+.64*p,r:(.10+.24*p)*(molhado?1.45:1),op:1-p};}):[],pingos:andando?Array.from({length:4},(_,i)=>{const p=(f+i/4)%1;return {l:i%2?1:-1,dist:.15+.50*p,z:.08+(molhado?.35:.16)*Math.sin(Math.PI*p),tam:.068*(1-p)};}):[]};
}
