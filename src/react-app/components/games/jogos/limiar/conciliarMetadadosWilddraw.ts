import {metadadosIguaisWilddraw as igual,type MetadadosPortateisWilddraw as M} from "./metadadosPortateisWilddraw.ts";
import {BIOMAS_BESTIARIO,FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {SINERGIAS_WILDDRAW} from "../../../../utils/games/sinergiasWilddraw.ts";
import {PERFIS_SEGREDO_WILDDRAW} from "../../../../utils/games/segredoCapituloWilddraw.ts";
const conflito=Symbol("conflito");
const objeto=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
function combinar(a:unknown,b:unknown,base:unknown):unknown{
 if(igual(a,b))return a;if(igual(a,base))return b;if(igual(b,base))return a;
 if(objeto(a)&&objeto(b)&&objeto(base)){
  const saida:Record<string,unknown>={};
  for(const k of new Set([...Object.keys(a),...Object.keys(b),...Object.keys(base)])){
   if(["__proto__","prototype","constructor"].includes(k))throw conflito;
   const r=combinar(a[k],b[k],base[k]);if(r!==undefined)saida[k]=r;
  }return saida;
 }throw conflito;
}
const ordemBiomas=BIOMAS_BESTIARIO.map(b=>b.id);
const ordemMobs=BIOMAS_BESTIARIO.flatMap(b=>FICHAS_BESTIARIO[b.id].map(f=>b.id+":"+f.id));
const ordemPoderes=CARTAS_LIMIAR.map(c=>c.id),ordemFusoes=SINERGIAS_WILDDRAW.map(c=>c.id);
function uniao<T>(a:readonly T[],b:readonly T[],ordem:readonly T[]):T[]{const u=new Set([...a,...b]);const lista=ordem.filter(v=>u.has(v));if(lista.length!==u.size)throw conflito;return lista;}
function descobertas(a:M["descobertas"],b:M["descobertas"]):M["descobertas"]{
 const segredos:M["descobertas"]["segredos"]=[];
 for(const bioma of Object.keys(PERFIS_SEGREDO_WILDDRAW))for(const tipo of ["bau","pista","passagem"] as const){
  const x=a.segredos.find(s=>s.bioma===bioma&&s.tipo===tipo),y=b.segredos.find(s=>s.bioma===bioma&&s.tipo===tipo);
  if(x||y)segredos.push(x&&y?(x.capitulo<=y.capitulo?x:y):(x??y)!);
 }
 return {biomas:uniao(a.biomas,b.biomas,ordemBiomas),mobs:uniao(a.mobs,b.mobs,ordemMobs),poderes:uniao(a.poderes,b.poderes,ordemPoderes),sinergias:uniao(a.sinergias,b.sinergias,ordemFusoes),segredos};
}
function campanha(a:M["campanhaLocal"],b:M["campanhaLocal"],base:M["campanhaLocal"]){
 if(igual(a,b))return a;if(igual(a,base))return b;if(igual(b,base))return a;
 if(a&&b&&a.raiz===b.raiz){const menor=a.capitulo<=b.capitulo?a:b,maior=menor===a?b:a;
  const h=new Map(maior.historico.map(c=>[c.capitulo,c]));if(menor.historico.every(c=>igual(c,h.get(c.capitulo))))return maior;
 }throw conflito;
}
const numeros=(a:number[],b:number[])=>[...new Set([...a,...b])].sort((x,y)=>x-y);
function diario(a:M["diario"],b:M["diario"],base:M["diario"]):M["diario"]{
 if(igual(a,b))return a;if(igual(a,base))return b;if(igual(b,base))return a;
 if(a&&b){const vazio={origem:null,decisoes:{}};const inicial=base??vazio;
  return {origem:combinar(a.origem,b.origem,inicial.origem) as NonNullable<M["diario"]>["origem"],
   arcosLidos:numeros(a.arcosLidos,b.arcosLidos),capitulosLidos:numeros(a.capitulosLidos,b.capitulosLidos),capitulosPulados:numeros(a.capitulosPulados,b.capitulosPulados),fechosLidos:numeros(a.fechosLidos,b.fechosLidos),pistas:numeros(a.pistas,b.pistas),
   decisoes:combinar(a.decisoes,b.decisoes,inicial.decisoes) as NonNullable<M["diario"]>["decisoes"]};
 }throw conflito;
}
/** Um aparelho novo sem progresso pode receber a conta. Mudanças concorrentes
 * disjuntas convergem; uma escolha de história ou preferência conflitante exige
 * decisão, nunca perda silenciosa. Coleção é uma união monotônica. */
export function conciliarMetadadosWilddraw(base:M|null,local:M,remoto:M,novoAparelho=false):M|null{
 try{
  if(igual(local,remoto))return local;
  if(!base)return novoAparelho?{...remoto,descobertas:descobertas(local.descobertas,remoto.descobertas)}:null;
  const c=campanha(local.campanhaLocal,remoto.campanhaLocal,base.campanhaLocal);
  if(!c&&(local.campanhaLocal||remoto.campanhaLocal))return null;
  // Não combinar decisões de histórias de sementes diferentes.
  let d:M["diario"]=null;
  if(c){const l=local.campanhaLocal?.raiz===c.raiz?local.diario:null, r=remoto.campanhaLocal?.raiz===c.raiz?remoto.diario:null, b=base.campanhaLocal?.raiz===c.raiz?base.diario:null;d=diario(l,r,b);}
  const p=combinar(local.preferencias,remoto.preferencias,base.preferencias) as M["preferencias"];
  return {preferencias:p,campanhaLocal:c,diario:d,descobertas:descobertas(local.descobertas,remoto.descobertas),checkpointLocal:null};
 }catch{return null;}
}
export function resolverMetadadosWilddraw(local:M,remoto:M,escolha:"local"|"remoto"):M|null{
 try{const alvo=escolha==="local"?local:remoto;return {...alvo,campanhaLocal:alvo.campanhaLocal??local.campanhaLocal,diario:alvo.campanhaLocal?alvo.diario:local.diario,descobertas:descobertas(local.descobertas,remoto.descobertas)};}catch{return null;}
}