export interface DestinoEspectador{vaga:number;ordem:number;conexao:number}
export const vagaEspectadora=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>=8&&Number(v)<20;
export function destinosEspectadores(d:unknown):DestinoEspectador[]{
 if(!Array.isArray(d))return [];
 const vistos=new Set<number>(),duplicados=new Set<number>();const destinos:DestinoEspectador[]=[];
 for(const v of d.slice(0,12)){
  if(!v||typeof v!=="object"||!vagaEspectadora(v.vaga))continue;
  if(vistos.has(v.vaga)){duplicados.add(v.vaga);continue;}vistos.add(v.vaga);
  if(!Number.isSafeInteger(v.ordem)||v.ordem<0||!Number.isSafeInteger(v.conexao)||v.conexao<1)continue;
  destinos.push({vaga:v.vaga,ordem:v.ordem,conexao:v.conexao});
 }
 return destinos.filter(v=>!duplicados.has(v.vaga));
}
export const promocaoValida=(m:{t?:unknown;vaga?:unknown;espectador?:unknown})=>m.t==="vaga"&&m.espectador===false&&Number.isSafeInteger(m.vaga)&&Number(m.vaga)>=1&&Number(m.vaga)<=7;
/** Só os motores pilotos cujo quadro inteiro foi conferido como público. */
export const permiteEspelhoEspectador=(jogo:unknown)=>jogo==="bombas"||jogo==="kart";

/** Envelope exclusivo de visualização, nunca uma entrada ou identidade de jogador. */
export const pacoteEspectador=(v:DestinoEspectador,d:unknown)=>({t:"para",vaga:v.vaga,destinoOrdem:v.ordem,destinoConexao:v.conexao,d});
