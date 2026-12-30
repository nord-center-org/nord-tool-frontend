import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
const BASE="/games-player/wilddraw/";
const ARQUIVOS=new Set([...BIOMAS_WILDDRAW.flatMap(b=>[`${b.asset}.glb`,`${b.asset}.webp`]),"parede-castelo-pedra-pequena.webp","abertura-paisagem.svg"]);
/** Só arte pública do jogo, na memória da aba. Nenhuma API, credencial, saldo ou cache global. */
export function criarCacheArteOfflineWilddraw(buscar:typeof fetch){
 const bytes=new Map<string,Promise<ArrayBuffer>>(),imagens=new Map<string,string>();
 let total=0;
 function carregar(arquivo:string){
  if(!ARQUIVOS.has(arquivo))return Promise.reject(Error("Recurso fora do catálogo."));
  const anterior=bytes.get(arquivo);if(anterior)return anterior;
  const atual=buscar(BASE+arquivo,{credentials:"omit"}).then(async r=>{
   if(!r.ok)throw Error("Arte indisponível.");const b=await r.arrayBuffer();
   if(!b.byteLength||b.byteLength>4*1024*1024||total+b.byteLength>24*1024*1024)throw Error("Limite de arte offline.");
   total+=b.byteLength;return b;
  }).catch(e=>{bytes.delete(arquivo);throw e;});
  bytes.set(arquivo,atual);return atual;
 }
 async function imagem(arquivo:string){
  if(!arquivo.endsWith(".webp")&&arquivo!=="abertura-paisagem.svg")throw Error("Imagem fora do catálogo.");
  const b=await carregar(arquivo);let url=imagens.get(arquivo);
  if(!url){url=URL.createObjectURL(new Blob([b],{type:arquivo.endsWith(".svg")?"image/svg+xml":"image/webp"}));imagens.set(arquivo,url);}return url;
 }
 return {carregar,imagem,urlImagem:(arquivo:string)=>imagens.get(arquivo),total:()=>total};
}
export const arteOfflineWilddraw=criarCacheArteOfflineWilddraw((...a)=>fetch(...a));
export const arquivosBiomasOfflineWilddraw=BIOMAS_WILDDRAW.map(b=>b.asset);