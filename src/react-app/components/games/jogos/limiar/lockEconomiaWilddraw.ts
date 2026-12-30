/** Mesmo nome de trava usado por reforços e loja v1; nenhuma migração de chaves. */
export const chaveEconomiaWilddraw=(id:number)=>"nord:wilddraw:reforcos:v1:"+id;
export type LockEconomiaWilddraw=<T>(chave:string,fn:()=>T|Promise<T>)=>Promise<T>;
export function lockEconomiaPadraoWilddraw():LockEconomiaWilddraw|undefined{
 try{const locks=globalThis.navigator?.locks;return locks?(nome,fn)=>locks.request(nome,{mode:"exclusive"},()=>fn()):undefined;}catch{return undefined;}
}
