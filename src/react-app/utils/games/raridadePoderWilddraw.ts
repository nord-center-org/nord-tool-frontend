import type {CartaLimiar,RaridadeLimiar} from "./cartasLimiar.ts";
export type ContextoRaridadePoderWilddraw={
  nivel:number;capitulo:number;onda:number;sorte:number;fonte:string;
};
const base=[9,4,1.6,.6] as const;
const clamp=(v:number,min:number,max:number)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):min;
/** Começa na distribuição original. Progressão pequena e limitada: raros
 * continuam raros, mesmo com capítulo/nivel altos. Sem chamadas extras ao RNG. */
export function pesoRaridadePoderWilddraw(raro:RaridadeLimiar,c:ContextoRaridadePoderWilddraw):number{
  const p=clamp((clamp(c.nivel,1,100)-1)/30+(clamp(c.capitulo,1,1000)-1)/50+(clamp(c.onda,1,100)-1)/20,0,1);
  const sorte=clamp(c.sorte,0,1.5);
  const multiplicador=[1,1+.30*p,1+.75*p,1+1.35*p][raro];
  const fonte=c.fonte==="guardiao"?1+raro*.95:["vigia","roleta","ônus"].includes(c.fonte)?1+raro*.7:1;
  return Math.max(.02,base[raro]*(1+sorte*raro)*multiplicador*fonte);
}
/** O prêmio do guardião oferece pelo menos uma épica ou lendária se o pool
 * elegível contiver alguma; senão, garante rara quando disponível. Não repete poderes bloqueados e não cria cartas.
 * As outras opções são sorteadas do mesmo pool, até três distintas. */
export function sortearRaridadePoderWilddraw(pool:readonly CartaLimiar[],c:ContextoRaridadePoderWilddraw,rng:()=>number):string[]{
  const restantes=[...new Map(pool.map(p=>[p.id,p])).values()],resultado:string[]=[];
  for(let i=0;i<3&&restantes.length;i++){
    const premio=c.fonte==="guardiao"&&i===0;
    const altas=premio?restantes.filter(p=>p.raro>=2):[];
    const raras=premio&&!altas.length?restantes.filter(p=>p.raro===1):[];
    const tabela=altas.length?altas:raras.length?raras:restantes;
    const pesos=tabela.map(p=>pesoRaridadePoderWilddraw(p.raro,c));
    let n=clamp(rng(),0,1)*pesos.reduce((a,b)=>a+b,0),k=0;
    while(k<pesos.length-1&&n>=pesos[k])n-=pesos[k++];
    const escolhido=tabela[k];resultado.push(escolhido.id);
    restantes.splice(restantes.findIndex(p=>p.id===escolhido.id),1);
  }
  return resultado;
}
