/** Contra o Colosso: uma insígnia de ferro aparece ao mirar guardião, e uma coroa de bronze na cura inicial. */
export const CORES_COLOSSO={ferro:"#987b6a",bronze:"#d7b068",luz:"#f7dd9a"} as const;
export function poseContraColosso(passo:number,cura?:number,tiro?:number){const f=Math.max(0,1-(passo-(tiro??-999))/12),u=Math.min(1,Math.max(0,(passo-(cura??-999))/60)),op=1-u;return {f,op,marcas:f>0?[0,1,2].map(i=>({d:.48+i*.15,l:(i-1)*.085,tam:.095*f})):[],coroa:op>0?Array.from({length:6},(_,i)=>({a:i*Math.PI/3+u*.7,r:.43+.21*u,z:.48+.6*u,tam:.12*op})):[]};}
