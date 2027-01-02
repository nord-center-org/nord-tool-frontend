import type {GameConquista} from "../../services/GamesService.ts";
type TotaisPerfilGames={partidas:number;vitorias:number;recorde:number};
const num=(x:unknown):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0;
function totaisPerfilGames(valor:unknown):TotaisPerfilGames|null{
  if(!valor||typeof valor!=="object")return null; const t=valor as Record<string,unknown>;
  return num(t.nrPartidas)&&num(t.nrVitorias)&&num(t.nrRecorde)&&t.nrVitorias<=t.nrPartidas?{partidas:t.nrPartidas,vitorias:t.nrVitorias,recorde:t.nrRecorde}:null;
}

export interface ProgressoVisivelGames {xp:number;nivel:number;xpNoNivel:number;xpProximoNivel:number;totais:TotaisPerfilGames;conquistas:readonly GameConquista[] }
/** Não calcular XP com dados do navegador; só aceitar envelope coerente da conta no servidor. */
export function lerProgressoGames(valor:unknown):ProgressoVisivelGames|null {
  if(!valor||typeof valor!=="object")return null;
  const v=valor as Record<string,unknown>;
  if(!num(v.xp)||!num(v.nivel)||!num(v.xpNoNivel)||!num(v.xpProximoNivel)||v.xpProximoNivel===0||v.nivel!==Math.floor(v.xp/v.xpProximoNivel)+1||v.xpNoNivel!==v.xp%v.xpProximoNivel)return null;
  const totais=totaisPerfilGames(v.totais);
  if(!totais||!Array.isArray(v.conquistas)||v.conquistas.length>200)return null;
  const conquistas:GameConquista[]=[],ids=new Set<string>();
  for(const c of v.conquistas){
    if(!c||typeof c!=="object"||typeof c.cdConquista!=="string"||!c.cdConquista||ids.has(c.cdConquista)||typeof c.nmConquista!=="string"||typeof c.txDescricao!=="string"||(c.dhCriacao!==null&&(typeof c.dhCriacao!=="string"||!c.dhCriacao)))return null;
    ids.add(c.cdConquista);conquistas.push({cdConquista:c.cdConquista,nmConquista:c.nmConquista,txDescricao:c.txDescricao,dhCriacao:c.dhCriacao});
  }
  return {xp:v.xp,nivel:v.nivel,xpNoNivel:v.xpNoNivel,xpProximoNivel:v.xpProximoNivel,totais,conquistas};
}
