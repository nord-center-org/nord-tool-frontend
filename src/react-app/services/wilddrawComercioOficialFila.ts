import {ErroComercioWilddraw,uuidComercio,type PublicarComercioWilddraw,type AceitarComercioWilddraw,type OfertaComercioWilddraw,type ReciboComercioWilddraw,type CotacaoComercioWilddraw,type criarTransporteComercioWilddraw} from "./wilddrawComercioOficialTransporte.ts";
type Api=ReturnType<typeof criarTransporteComercioWilddraw>;
type Base={v:1;conta:number;idOperacao:string};
export type PedidoComercioPendente=Base&(
 {tipo:"PUBLICAR";pedido:PublicarComercioWilddraw;ficha:string}
 |{tipo:"ACEITAR";oferta:string;pedido:AceitarComercioWilddraw;fichaRecebida:string;fichaEntregue:string|null;preco:number;taxa:number;moedas:number});
type Repo={ler:(conta:number)=>Promise<unknown>;reservar:(p:PedidoComercioPendente)=>Promise<boolean>;limpar:(conta:number,id:string)=>Promise<boolean>};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const item=(v:unknown)=>typeof v==="string"&&/^[a-z0-9:-]{1,160}$/.test(v);
const ficha=(v:unknown)=>typeof v==="string"&&/^[a-z0-9-]{1,100}$/.test(v);
export function pedidoComercioValido(v:unknown,c:number):v is PedidoComercioPendente{
 if(!obj(v)||v.v!==1||v.conta!==c||!int(c,1)||!uuidComercio(v.idOperacao)||!obj(v.pedido)||v.pedido.idOperacao!==v.idOperacao)return false;
 const p=v.pedido;
 if(v.tipo==="PUBLICAR")return Object.keys(v).length===6&&Object.keys(p).length===5&&item(p.item)&&ficha(v.ficha)&&(p.modalidade==="MERCADO"||p.modalidade==="DIRETO")&&int(p.preco,0,1e6)&&(p.preco>0?p.desejada===null:p.modalidade==="DIRETO"&&ficha(p.desejada)&&p.desejada!==v.ficha);
 return v.tipo==="ACEITAR"&&Object.keys(v).length===11&&Object.keys(p).length===3&&uuidComercio(v.oferta)&&int(p.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)&&(p.itemPermuta===null||item(p.itemPermuta))&&ficha(v.fichaRecebida)&&(v.fichaEntregue===null||ficha(v.fichaEntregue))&&int(v.preco,0,1e6)&&int(v.taxa,0,1e6)&&int(v.moedas)&&(v.preco>0?p.itemPermuta===null&&v.fichaEntregue===null&&v.taxa===0:item(p.itemPermuta)&&ficha(v.fichaEntregue)&&v.taxa>0);
}
const BANCO="nord-wilddraw-comercio-oficial-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});r.onblocked=()=>{bloqueado=true;reject(Error("Comércio bloqueado."));};r.onerror=()=>reject(r.error);r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(c:number,f:(r:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(c);let ok=false;q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Pedido não gravado."));
});}finally{db.close();}}
export const repositorioComercioWilddraw:Repo={
 async ler(c){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(TABELA),q=t.objectStore(TABELA).get(c);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(p){if(!pedidoComercioValido(p,p.conta))return Promise.resolve(false);return alterar(p.conta,(r,s)=>{if(r!==undefined)return false;s.add(p);return true;});},
 limpar(c,id){return alterar(c,(r,s)=>{if(!pedidoComercioValido(r,c)||r.idOperacao!==id)return false;s.delete(c);return true;});},
};
export type ResultadoComercio={situacao:"oferta";oferta:OfertaComercioWilddraw}|{situacao:"recibo";recibo:ReciboComercioWilddraw}|{situacao:"pendente"|"vazia"|"sessao"|"falha_local"|"rejeitado"};
export function criarFilaComercioWilddraw(o:{conta:number;repo:Repo;api:Api;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 const novoId=o.novoId??(()=>crypto.randomUUID());let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>)=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const v=await o.repo.ler(o.conta);if(v===null||v===undefined)return null;if(!pedidoComercioValido(v,o.conta))throw Error("Pedido corrompido; preservado.");return v;}
 async function executar(p:PedidoComercioPendente):Promise<ResultadoComercio>{
  if(!o.sessaoAtiva())return {situacao:"sessao"};
  try{
   if(p.tipo==="PUBLICAR"){
    const r=await o.api.publicar(p.pedido);if(!o.sessaoAtiva())return {situacao:"sessao"};
    if(!r.minha||r.item!==p.pedido.item||r.ficha!==p.ficha||r.modalidade!==p.pedido.modalidade||r.preco!==p.pedido.preco||r.desejada!==p.pedido.desejada)return {situacao:"pendente"};
    await o.repo.limpar(o.conta,p.idOperacao);return {situacao:"oferta",oferta:r};
   }
   const r=await o.api.aceitar(p.oferta,p.pedido);if(!o.sessaoAtiva())return {situacao:"sessao"};
   if(r.papel!=="COMPRADOR"||r.oferta!==p.oferta||r.operacao!==p.idOperacao||r.fichaRecebida!==p.fichaRecebida||r.itemEntregue!==p.pedido.itemPermuta||r.fichaEntregue!==p.fichaEntregue||r.preco!==p.preco||r.taxa!==p.taxa||r.revisaoCarteira!==p.pedido.revisaoBase+1||r.moedas!==p.moedas)return {situacao:"pendente"};
   await o.repo.limpar(o.conta,p.idOperacao);return {situacao:"recibo",recibo:r};
  }catch(e){
   if(!o.sessaoAtiva())return {situacao:"sessao"};
   // A API consulta o mesmo UUID antes de rejeitar a revisão; 400/409
   // são definitivos do servidor. Rede/JSON falho mantém o pedido original.
   if(e instanceof ErroComercioWilddraw&&(e.status===400||e.status===409)){
    if(await o.repo.limpar(o.conta,p.idOperacao))return {situacao:"rejeitado"};
   }
   return {situacao:"pendente"};
  }
 }
 async function pedir(p:PedidoComercioPendente):Promise<ResultadoComercio>{
  if(!o.sessaoAtiva())return {situacao:"sessao"};
  try{if(await ler())return {situacao:"pendente"};if(!pedidoComercioValido(p,o.conta)||!await o.repo.reservar(p))return {situacao:"falha_local"};return executar(p);}catch{return {situacao:"falha_local"};}
 }
 return {ler:()=>serial(ler),retomar:()=>serial(async()=>{try{const p=await ler();return p?executar(p):{situacao:"vazia"} as ResultadoComercio;}catch{return {situacao:"falha_local"} as ResultadoComercio;}}),
  publicar:(cot:CotacaoComercioWilddraw,p:Omit<PublicarComercioWilddraw,"idOperacao">)=>serial(async()=>{
   const i=cot.itens.find(x=>x.item===p.item);if(!cot.liberada||!i||p.preco>0&&(p.preco<i.minimo||p.preco>i.maximo)||p.preco===0&&p.modalidade!=="DIRETO")return {situacao:"rejeitado"} as ResultadoComercio;
   const idOperacao=novoId();return pedir({v:1,tipo:"PUBLICAR",conta:o.conta,idOperacao,pedido:{...p,idOperacao},ficha:i.ficha});
  }),
  aceitar:(cot:CotacaoComercioWilddraw,oferta:OfertaComercioWilddraw,itemPermuta:string|null)=>serial(async()=>{
   const i=cot.itens.find(x=>x.item===itemPermuta);if(!cot.liberada||oferta.minha||oferta.estado!=="ABERTA"||cot.moedas<oferta.preco+oferta.taxaComprador||(oferta.preco>0?itemPermuta!==null:!i||i.ficha!==oferta.desejada))return {situacao:"rejeitado"} as ResultadoComercio;
   const idOperacao=novoId();return pedir({v:1,tipo:"ACEITAR",conta:o.conta,idOperacao,oferta:oferta.id,pedido:{idOperacao,revisaoBase:cot.revisaoCarteira,itemPermuta},fichaRecebida:oferta.ficha,fichaEntregue:i?.ficha??null,preco:oferta.preco,taxa:oferta.taxaComprador,moedas:cot.moedas-oferta.preco-oferta.taxaComprador});
  })
 };
}
