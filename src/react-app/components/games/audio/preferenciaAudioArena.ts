/** A ausência de uma preferencia específica permite desligar o áudio apenas no jogo em revisão. */
export function chaveMudoArena(jogo?:string){return "@NordGames:arena:mudo"+(jogo?":"+jogo:"");}
export function lerMudoArena(jogo?:string,armazenamento?:Pick<Storage,"getItem">,padraoGlobal=false){
  try{const salvo=(armazenamento??globalThis.localStorage).getItem(chaveMudoArena(jogo));return salvo===null?(jogo==="limiar"):salvo==="true";}
  catch{return jogo==="limiar"||padraoGlobal;}
}