import {capturarSnapshotSaveWilddrawV2,type SnapshotSaveWilddrawV2} from "./snapshotSaveWilddrawV2.ts";
import {canonizarSnapshotWilddraw} from "../../../../services/wilddrawSaveFila.ts";
import {chaveSomWilddraw} from "./preferenciasSomWilddraw.ts";
import {chaveHudWilddraw} from "./preferenciasHudWilddraw.ts";
import {chaveFeedbackWilddraw} from "./preferenciasFeedbackWilddraw.ts";
import {chaveDesempenhoWilddraw} from "./preferenciasDesempenhoWilddraw.ts";
import {chaveTutorialWilddraw} from "./estadoTutorialWilddraw.ts";
import {chaveDescobertaWilddraw} from "./descobertasWilddraw.ts";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
export type MetadadosPortateisWilddraw=Omit<SnapshotSaveWilddrawV2,"checkpointLocal">&{checkpointLocal:null};
type Loja=Pick<Storage,"getItem"|"setItem"|"removeItem">;
const igual=(a:unknown,b:unknown)=>canonizarSnapshotWilddraw({v:a??null})===canonizarSnapshotWilddraw({v:b??null});
const novoMapa=()=>new Map<string,string>();
const contaValida=(c:number)=>Number.isSafeInteger(c)&&c>0;
const objeto=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
/** Metadados não recebem checkpoint nativo, carteira ou equipamento. O save da
 * campanha oficial continua vindo do servidor pelo ticket/replay, sem lease novo. */
export async function capturarMetadadosPortateisWilddraw(conta:number,loja:Pick<Storage,"getItem">):Promise<MetadadosPortateisWilddraw>{
 const p=await capturarSnapshotSaveWilddrawV2(conta,loja,{ler:async()=>null});return {...p,checkpointLocal:null};
}
function campos(v:unknown,ks:readonly string[]){if(!objeto(v)||Object.keys(v).length!==ks.length||ks.some(k=>!Object.hasOwn(v,k)))throw Error("Metadados inválidos.");return v;}
const lista=(x:unknown,max:number)=>{if(!Array.isArray(x)||x.length>max)throw Error("Lista de metadados inválida.");return x;};
const idSeguro=(x:unknown)=>{if(typeof x!=="string"||!/[\p{L}\p{N}]/u.test(x[0]??"")||!/^[\p{L}\p{N}_-]{1,80}$/u.test(x))throw Error("Identidade de metadados inválida.");return x;};
const num=(x:unknown)=>{if(typeof x!=="number"||!Number.isSafeInteger(x)||x<1)throw Error("Número de metadados inválido.");return x;};
const biomas=new Set<string>(BIOMAS_WILDDRAW.map(b=>b.id));
const bioma=(x:unknown)=>{if(typeof x!=="string"||!biomas.has(x))throw Error("Bioma inválido.");return x;};
const json=(m:Map<string,string>,k:string,v:unknown)=>m.set(k,JSON.stringify(v));
const chaveCampanha=(c:number)=>"@NordGames:wilddraw:campanha-v1:"+c;
const chaveAvisos=(c:number)=>"nord:wilddraw:avisos-diario:v1:"+c;
const chaveDiario=(c:number,raiz:number)=>`@NordGames:wilddraw:diario-v1:${c}:${raiz}`;
const flags=["qualidadeCampoV2","objetivosBiomaV1","ondasTaticasV1","arcoNarrativoV1"] as const;
function capitulo(v:unknown){
 const c=campos(v,["raiz","capitulo","bioma",...flags]);const raiz=c.raiz;
 if(typeof raiz!=="number"||!Number.isInteger(raiz)||raiz<0||raiz>0xffffffff)throw Error("Raiz inválida.");
 const r:Record<string,unknown>={raiz,capitulo:num(c.capitulo),bioma:bioma(c.bioma)};
 for(const k of flags){if(typeof c[k]!=="boolean")throw Error("Versão de capítulo inválida.");if(c[k])r[k]=true;}
 return r as Record<string,unknown>&{raiz:number;capitulo:number;bioma:string};
}
/** Converte exclusivamente valores reconhecidos em chaves da própria conta,
 * valida com os leitores reais em uma loja temporária ANTES de tocar o aparelho. */
export async function projetarChavesMetadadosWilddraw(conta:number,snapshot:unknown){
 if(!contaValida(conta))throw Error("Conta inválida.");
 const o=campos(snapshot,["preferencias","campanhaLocal","descobertas","diario","checkpointLocal"]);
 if(o.checkpointLocal!==null)throw Error("Checkpoint local não é metadado oficial.");
 const p=campos(o.preferencias,["biotipo","camera","som","avisos","hud","feedback","desempenho","tutorial"]);
 const m=novoMapa();m.set("nordtool:wilddraw:biotipo:v1:"+conta,idSeguro(p.biotipo));
 json(m,"nord:wilddraw:camera:v1:"+conta,p.camera);json(m,chaveSomWilddraw(conta),p.som);json(m,chaveHudWilddraw(conta),p.hud);json(m,chaveFeedbackWilddraw(conta),p.feedback);json(m,chaveDesempenhoWilddraw(conta),p.desempenho);
 json(m,chaveAvisos(conta),{v:1,habilitados:p.avisos,base:{capitulos:0,biomas:0,mobs:0,poderes:0,titulos:[],contratos:[]},pendentes:{progresso:0,conquistas:0,contratos:0}});
 if(p.tutorial!=="novo")json(m,chaveTutorialWilddraw(conta),{v:1,status:p.tutorial});
 if(o.campanhaLocal!==null){
  const c=campos(o.campanhaLocal,["raiz","capitulo","bioma","historico",...flags]);const {historico,...resto}=c;const atual=capitulo(resto),itens=lista(historico,10000).map(capitulo);
  if(!itens.length||itens.at(-1)?.capitulo!==atual.capitulo||itens.some((v,i)=>v.raiz!==atual.raiz||(i>0&&v.capitulo<=itens[i-1].capitulo)))throw Error("Histórico inválido.");
  json(m,chaveCampanha(conta),{...atual,historico:itens});if(o.diario!==null)json(m,chaveDiario(conta,atual.raiz),o.diario);
 }else if(o.diario!==null)throw Error("Diário sem capítulo.");
 const d=campos(o.descobertas,["biomas","mobs","poderes","sinergias","segredos"]);
 for(const v of lista(d.biomas,20))m.set(chaveDescobertaWilddraw(conta,"biomas",bioma(v)),"1");
 for(const v of lista(d.mobs,220)){if(typeof v!=="string")throw Error("Criatura inválida.");const partes=v.split(":");if(partes.length!==2)throw Error("Criatura inválida.");m.set(chaveDescobertaWilddraw(conta,"mobs",bioma(partes[0])+":"+idSeguro(partes[1])),"1");}
 for(const v of lista(d.poderes,100))m.set(chaveDescobertaWilddraw(conta,"poderes",idSeguro(v)),"1");
 for(const v of lista(d.sinergias,100))m.set("nord:wilddraw:fusao:v1:"+conta+":"+idSeguro(v),"1");
 for(const v of lista(d.segredos,60)){const s=campos(v,["bioma","tipo","capitulo"]);if(!["bau","pista","passagem"].includes(String(s.tipo)))throw Error("Segredo inválido.");json(m,`nord:wilddraw:segredo:v1:${conta}:${bioma(s.bioma)}:${s.tipo}`,num(s.capitulo));}
 const recaptura=await capturarMetadadosPortateisWilddraw(conta,{getItem:k=>m.get(k)??null});
 if(!igual(recaptura,snapshot))throw Error("Metadados não correspondem ao catálogo e versão local.");
 return {snapshot:recaptura,chaves:m};
}
/** Aplica apenas projeção validada. Se houver erro parcial de armazenamento,
 * restaura cada valor anterior; em hipótese alguma grava inventário/saldo. */
export async function aplicarMetadadosPortateisWilddraw(conta:number,loja:Loja,remoto:unknown,esperado:MetadadosPortateisWilddraw,aindaAtivo:()=>boolean=()=>true){
 const {snapshot,chaves}=await projetarChavesMetadadosWilddraw(conta,remoto);
 const antes=await capturarMetadadosPortateisWilddraw(conta,loja);if(!aindaAtivo()||!igual(antes,esperado))return false;
 // Não apagar descobertas ou progresso local em segundo plano. O coordenador
 // combina as listas monotônicas e só aplica um ramo explicitamente resolvido.
 if(antes.descobertas.biomas.some(x=>!snapshot.descobertas.biomas.includes(x))||antes.descobertas.mobs.some(x=>!snapshot.descobertas.mobs.includes(x))||antes.descobertas.poderes.some(x=>!snapshot.descobertas.poderes.includes(x))||antes.descobertas.sinergias.some(x=>!snapshot.descobertas.sinergias.includes(x))||antes.descobertas.segredos.some(x=>!snapshot.descobertas.segredos.some(y=>x.bioma===y.bioma&&x.tipo===y.tipo)))return false;
 if(antes.campanhaLocal&&!snapshot.campanhaLocal)return false;
  const av=chaveAvisos(conta);try{
  const raw=JSON.parse(loja.getItem(av)??"null"),novo=JSON.parse(chaves.get(av)!);
  // Marcadores restaurados não devem disparar notificações de descobertas antigas.
  const b=raw?.v===1?raw.base:novo.base,contagens={capitulos:Math.max(0,(snapshot.campanhaLocal?.capitulo??1)-1),biomas:snapshot.descobertas.biomas.length,mobs:snapshot.descobertas.mobs.length,poderes:snapshot.descobertas.poderes.length};
  const base={...novo.base,...b};for(const [k,v] of Object.entries(contagens))base[k]=Math.max(Number.isSafeInteger(base[k])?base[k]:0,v);
  chaves.set(av,JSON.stringify({...novo,...(raw?.v===1?raw:{}),base,habilitados:novo.habilitados}));
 }catch{/* preserva validação da projeção */}
 const tutorial=chaveTutorialWilddraw(conta);const antigos=new Map<string,string|null>(),escritos=new Set<string>();
 for(const k of chaves.keys())antigos.set(k,loja.getItem(k));if(!chaves.has(tutorial))antigos.set(tutorial,loja.getItem(tutorial));
 try{
  if(!aindaAtivo())return false;for(const [k,v] of chaves){if(loja.getItem(k)!==antigos.get(k))throw Error("Outra aba editou a preferência.");loja.setItem(k,v);escritos.add(k);}if(!chaves.has(tutorial)){if(loja.getItem(tutorial)!==antigos.get(tutorial))throw Error("Outra aba editou o tutorial.");loja.removeItem(tutorial);escritos.add(tutorial);}
  const depois=await capturarMetadadosPortateisWilddraw(conta,loja);if(!aindaAtivo()||!igual(depois,snapshot))throw Error("Restauração parcial.");
 }catch{for(const [k,v] of antigos)try{if(!escritos.has(k)||loja.getItem(k)!==(chaves.get(k)??null))continue;if(v===null)loja.removeItem(k);else loja.setItem(k,v);}catch{/* storage pode ter ficado indisponível */}return false;}
 return true;
}
export const metadadosIguaisWilddraw=igual;