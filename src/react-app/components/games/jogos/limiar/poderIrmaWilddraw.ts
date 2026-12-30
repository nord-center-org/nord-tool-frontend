/** Lâmina Irmã: segunda lâmina em contra-rotação, cruza o corte principal
 * no mesmo evento real de impacto dobrado. */
export const CORES_IRMA={aco:"#7aafc2",punho:"#b5a2d5",rastro:"#c6efff"} as const;
export function poseIrma(t:number,r:number){const f=Math.max(0,Math.min(1,t/.34)),a=Math.PI-.45-f*Math.PI*2.2,op=1-f;return {a,op,dist:r*(.18+.4*Math.sin(Math.PI*f)),z:.49+.30*Math.sin(Math.PI*f),arcos:[0,1,2,3,4].map(i=>({a:a+i*.29,r:r*(.45+.45*f),tam:.095*op*(1-i*.12)}))};}
