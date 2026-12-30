export type SaqueVfxWilddraw={id:number;x:number;y:number;z:number;cor:string};
export type PontoVfxWilddraw={x:number;y:number};
const valido=(s:SaqueVfxWilddraw)=>Number.isSafeInteger(s.id)&&s.id>=0&&[s.x,s.y,s.z].every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(s.cor);
/** Nao reinicia emissores visiveis ao cruzar a distancia; mantem os que ainda
 * existem e preenche apenas vagas com o saque mais proximo. Sem mutacao do motor. */
export function selecionarSaqueVfxWilddraw(itens:readonly SaqueVfxWilddraw[],jogadores:readonly PontoVfxWilddraw[],ativos:ReadonlySet<number>,cota:number){
 const max=Math.max(0,Math.min(2,Math.floor(cota)||0));if(!max)return [];
 const vistos=new Set<number>();
 const opcoes=itens.filter(s=>{if(!valido(s)||vistos.has(s.id))return false;vistos.add(s.id);return true;});
 const distancia=(s:SaqueVfxWilddraw)=>jogadores.reduce((d,j)=>Math.min(d,Math.hypot(j.x-s.x,j.y-s.y)),Infinity);
 return opcoes.map(s=>({s,d:distancia(s)})).sort((a,b)=>Number(ativos.has(b.s.id))-Number(ativos.has(a.s.id))||a.d-b.d||a.s.id-b.s.id).slice(0,max).map(o=>o.s);
}
