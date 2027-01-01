import {classificacao,RODADAS_COPA,type Copa,type LinhaClassificacao,type RodadasCopa} from "./copa.ts";
import type {GameCopa} from "../../services/GamesService.ts";

export interface DetalheCopa {jogo:string;rodadas:RodadasCopa;jogos:readonly string[];partidas:readonly number[][];classificacao:readonly LinhaClassificacao[]}
/** O histórico legado é recebido do servidor; detalhes inválidos não viram pódio fictício. */
export function lerDetalheCopa(registro:GameCopa):DetalheCopa|null{
  try{
    if(typeof registro.txResultado!=="string"||registro.txResultado.length>32000)return null;
    const d=JSON.parse(registro.txResultado) as Record<string,unknown>;
    if(!d||typeof d!=="object"||typeof d.jogo!=="string"||!/^[a-z0-9-]{1,48}$/.test(d.jogo))return null;
    const rodadas=RODADAS_COPA.find(r=>r===d.rodadas);
    if(!rodadas||rodadas!==registro.nrRodadas||!Array.isArray(d.classificacao)||!Array.isArray(d.partidas)||d.partidas.length!==rodadas)return null;
    const linhas=d.classificacao;
    if(linhas.length<1||linhas.length>8||!Number.isInteger(registro.nrColocacao)||registro.nrColocacao<1||registro.nrColocacao>linhas.length)return null;
    const nomes:string[]=[],porVaga=new Map<number,{nome:string;pontos:number;posicao:number}>();
    for(const l of linhas){
      if(!l||typeof l!=="object"||!Number.isInteger(l.vaga)||l.vaga<0||l.vaga>=linhas.length||porVaga.has(l.vaga)||typeof l.nome!=="string"||!l.nome.trim()||l.nome.length>160||!Number.isSafeInteger(l.pontos)||l.pontos<0||!Number.isInteger(l.posicao)||l.posicao<1||l.posicao>linhas.length)return null;
      nomes[l.vaga]=l.nome;porVaga.set(l.vaga,{nome:l.nome,pontos:l.pontos,posicao:l.posicao});
    }
    const partidas:number[][]=[];
    for(const p of d.partidas){
      if(!Array.isArray(p)||p.length!==linhas.length||p.some(v=>!Number.isInteger(v)||v<1||v>linhas.length))return null;
      // Empates usam ranking de competição (1,2,2,4), não lacunas arbitrárias.
      if(p.some(v=>1+p.filter(outro=>outro<v).length!==v))return null;
      partidas.push([...p]);
    }
    const copa:Copa={nomes,rodadas,partidas};
    const tabela=classificacao(copa);
    if(tabela.some(l=>{const salvo=porVaga.get(l.vaga);return !salvo||salvo.pontos!==l.pontos||salvo.posicao!==l.posicao;}))return null;
    const jogos:string[]=[];
    if(d.jogo==="mista"&&d.jogos!==undefined){
      if(!Array.isArray(d.jogos)||d.jogos.length!==rodadas||d.jogos.some(j=>typeof j!=="string"||!/^[a-z0-9-]{1,48}$/.test(j)))return null;
      jogos.push(...d.jogos);
    }else if(d.jogo!=="mista")jogos.push(...Array.from({length:rodadas},()=>d.jogo as string));
    return {jogo:d.jogo,rodadas,jogos,partidas,classificacao:tabela};
  }catch{return null;}
}
export function dataCopaLocal(data:string):string{
  // LocalDateTime do servidor é exibido conforme salvo, sem inventar fuso.
  const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?$/.exec(data);
  if(!m)return "Data indisponível";
  const [ano,mes,dia,hora,minuto,segundo]=m.slice(1).map(v=>Number(v??0));
  const bissexto=ano%4===0&&(ano%100!==0||ano%400===0);
  const dias=[31,bissexto?29:28,31,30,31,30,31,31,30,31,30,31];
  if(ano<1||mes<1||mes>12||dia<1||dia>dias[mes-1]||hora>23||minuto>59||segundo>59)return "Data indisponível";
  return m[3]+"/"+m[2]+"/"+m[1]+" às "+m[4]+":"+m[5];
}
/** Valida o envelope da lista sem descartar silenciosamente um registro inconsistente. */
export function lerRegistrosCopa(valor:unknown):GameCopa[]|null{
  if(!Array.isArray(valor)||valor.length>200)return null;
  const ids=new Set<number>(),lista:GameCopa[]=[];
  for(const r of valor){
    if(!r||typeof r!=="object"||!Number.isSafeInteger(r.id)||r.id<1||ids.has(r.id)||!Number.isInteger(r.nrRodadas)||r.nrRodadas<1||r.nrRodadas>100||!Number.isInteger(r.nrColocacao)||r.nrColocacao<1||r.nrColocacao>8||typeof r.dhCriacao!=="string"||typeof r.txResultado!=="string")return null;
    ids.add(r.id);lista.push({id:r.id,nrRodadas:r.nrRodadas,nrColocacao:r.nrColocacao,dhCriacao:r.dhCriacao,txResultado:r.txResultado});
  }
  return lista;
}