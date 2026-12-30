/** Névoa básica: uma nuvem de vapor violeta deixa claro o dano persistente. */
export const CORES_SELO_NEVOA={vapores:"#9b6faa",sombra:"#6e557f",luz:"#d0a8df"} as const;
export function poseSeloNevoa(t:number,id:number,rest:number){const op=Math.min(1,Math.max(0,rest)/32);return Array.from({length:6},(_,i)=>{const u=(t*.64+i/6+id*.09)%1;return{a:i*Math.PI*2/6+t*.72,r:.23+.22*u,z:.20+.40*u,tam:(.11+.06*Math.sin(u*Math.PI))*op,cor:i%2?CORES_SELO_NEVOA.vapores:CORES_SELO_NEVOA.sombra};});}
