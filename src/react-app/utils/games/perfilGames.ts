export interface AvatarContaGames { idUsuario:number; dsConfig:string|null }
export interface TotaisPerfilGames { partidas:number; vitorias:number; recorde:number }
/** No primeiro render de outra conta, jamais reutiliza o JSON do avatar anterior. */
export function avatarContaGames(idUsuario:number|undefined,recebido:AvatarContaGames|null):AvatarContaGames|null{
  if(!Number.isSafeInteger(idUsuario)||!idUsuario||idUsuario<1)return null;
  return recebido?.idUsuario===idUsuario?{idUsuario,dsConfig:typeof recebido.dsConfig==="string"?recebido.dsConfig:null}:{idUsuario,dsConfig:null};
}
/** Os números são totais do endpoint filtrado, não contagem de histórico recente. */
export function totaisPerfilGames(resumo:unknown):TotaisPerfilGames|null{
  if(!resumo||typeof resumo!=="object")return null;
  const m=(resumo as {meus?:unknown}).meus;
  if(!m||typeof m!=="object")return null;
  const v=m as {nrPartidas?:unknown;nrVitorias?:unknown;nrRecorde?:unknown};
  const n=(x:unknown):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0;
  if(!n(v.nrPartidas)||!n(v.nrVitorias)||!n(v.nrRecorde)||v.nrVitorias>v.nrPartidas)return null;
  return {partidas:v.nrPartidas,vitorias:v.nrVitorias,recorde:v.nrRecorde};
}