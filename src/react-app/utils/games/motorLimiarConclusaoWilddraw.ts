import { type EstadoLimiar, type JogadorLimiar } from "./tiposEstadoLimiarWilddraw.ts";
import { concluirTreinoFichasWilddraw } from "../../components/games/jogos/limiar/treinoFichasMotorWilddraw.ts";
import { concluirRecorrentesWilddraw } from "../../components/games/jogos/limiar/recompensasRecorrentesWilddraw.ts";
import { type ReciboCapituloWilddraw, premioConclusaoWilddraw } from "../../components/games/jogos/limiar/recompensasCapituloWilddraw.ts";
import { viva } from "./motorLimiarBaseWilddraw.ts";
import { TICKS_CHEFE } from "./combateWilddraw.ts";
import { próximoNível } from "./motorLimiarCriaturasWilddraw.ts";

export function premiarXPConclusaoCapitulo(e:EstadoLimiar):[JogadorLimiar,number][]{
  if(!e.recompensaConclusaoV1||e.capituloReplay||e.tituloEvento||e.modo!=="expedicao"||!e.combateV3)return [];
  const {xp}=premioConclusaoWilddraw(e.andar),niveis:[JogadorLimiar,number][]=[];
  for(const j of e.jogadores)if(viva(j)&&!j.bot){j.xp+=xp;let n=0;while(j.nível<100&&j.xp>=próximoNível(j,true)){j.xp-=próximoNível(j,true);j.nível++;n++;}if(n)niveis.push([j,n]);}
  return niveis;
}

export const conclusoesPendentesWilddraw=new WeakMap<EstadoLimiar,ReciboCapituloWilddraw[]>();

export function registrarConclusaoCapituloLimiar(e:EstadoLimiar){
  const j=e.jogadores[e.lootVaga??-1];
  if(e.capituloReplay||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||e.lootModo!=="expedicao"||!j||j.bot||!viva(j)||
    !e.lootConta||!e.idPartidaSaldo||!/^[0-9a-f]{32}$/.test(e.idPartidaSaldo)||!e.subchefeInvocado||!e.chefeInvocado||!e.chefeVencido||
    (e.tempoCapitulo??0)<TICKS_CHEFE||e.monstros.some(m=>m.classe==="chefe"||m.classe==="subchefe")||
    (e.objetivoCapitulo&&!e.objetivoCapitulo.concluido))return;
  const pendentes=conclusoesPendentesWilddraw.get(e)??[];
  const r={conta:e.lootConta,capitulo:e.andar,partida:e.idPartidaSaldo,vaga:j.id,bioma:e.bioma,tempo:e.tempoCapitulo!,passo:e.passo,...(e.recompensaConclusaoV1?{premio:premioConclusaoWilddraw(e.andar)}:{})};
  pendentes.push(r);conclusoesPendentesWilddraw.set(e,pendentes);
}

export function terminar(e:EstadoLimiar,v:boolean){
  e.fase="fim";e.vitória=v;
  e.resultado=v?e.jogadores.reduce((a,b)=>b.pontos>a.pontos?b:a).id:null;concluirTreinoFichasWilddraw(e);concluirRecorrentesWilddraw(e);
}
