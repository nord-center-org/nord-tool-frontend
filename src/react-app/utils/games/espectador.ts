export interface DestinoEspectador{vaga:number;ordem:number;conexao:number}
export function destinosEspectadores(d:unknown):DestinoEspectador[]{if(!Array.isArray(d))return [];const vistos=new Set<number>();return d.slice(0,12).flatMap(v=>{if(!v||typeof v!=='object'||!Number.isSafeInteger(v.vaga)||v.vaga<8||v.vaga>=20||!Number.isSafeInteger(v.ordem)||v.ordem<0||!Number.isSafeInteger(v.conexao)||v.conexao<1||vistos.has(v.vaga))return [];vistos.add(v.vaga);return [{vaga:v.vaga,ordem:v.ordem,conexao:v.conexao}];});}
/** Somente pilotos cujo quadro inteiro já é público. Jogos com mãos/frotas aguardam projeção privada validada. */
export const permiteEspelhoEspectador=(jogo:string)=>jogo==='bombas'||jogo==='kart';
