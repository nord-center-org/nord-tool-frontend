/** Último Suspiro: batimento rubro intensifica-se abaixo da metade da vida, respondendo ao disparo real. */
export const PODER_SUSPIRO=1048576;
export const CORES_SUSPIRO={brasa:"#b6423d",pulso:"#f28565",luz:"#ffc2a1"} as const;
export function poseSuspiro(t:number,hp:number,teto:number,estalo:number){if(hp<=0||hp>=teto*.5)return{raio:0,ondas:[],fagulhas:[]};const x=Math.max(0,1-hp/(teto*.5)),pulso=.5+.5*Math.sin(t*(8+x*7));return {raio:.46+.1*pulso,ondas:[0,1].map(i=>({r:.38+i*.18+.10*pulso,z:.10+i*.40})),fagulhas:estalo>.05?Array.from({length:4},(_,i)=>({d:.27+i*.08,l:(i%2?1:-1)*.095*(1-estalo),tam:.095*estalo})) :[]};}
