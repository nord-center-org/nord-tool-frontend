export interface VagaComIdentidade {controle?:number;idRemoto?:number}
/** Nunca entregar dados de uma partida a pessoa diferente que reaproveitou o índice de rede. */
export function pertenceAVaga(v:VagaComIdentidade,conectados:ReadonlyMap<number,number>){return v.controle!==undefined&&v.idRemoto!==undefined&&conectados.get(v.controle)===v.idRemoto;}
export function entradaDaIdentidade(vaga:number,conectados:ReadonlyMap<number,number>,elenco:ReadonlyMap<number,number>|null){return conectados.has(vaga)&&(!elenco||elenco.get(vaga)===conectados.get(vaga));}
export function mapaElenco(vagas:readonly VagaComIdentidade[]){return new Map(vagas.flatMap(v=>v.controle!==undefined&&v.idRemoto!==undefined?[[v.controle,v.idRemoto] as const]:[]));}
