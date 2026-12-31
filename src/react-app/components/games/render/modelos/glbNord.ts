/** GLB interno, com limite de arquivo e de descompressao antes do parser. Nenhuma URI de terceiros. */
export const MAX_GLB_BYTES=2_000_000, MAX_MODELO_DECODIFICADO=24*1024*1024;
export type NivelModelo=0|1|2|3;
export interface RefModelo {url:string;sha256:string;bytes:number;tri:number;decoded:number}
export function escolherModelo(n:NivelModelo,refs:readonly [RefModelo,RefModelo,RefModelo]){return n===3||n===2?refs[0]:n===1?refs[1]:refs[2];}
const natural=(x:unknown,lim:number)=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0&&x<=lim;
interface Declaracao {asset?:{version?:string};buffers?:{byteLength:number;uri?:string;extensions?:{EXT_meshopt_compression?:{fallback?:boolean}}}[];bufferViews?:{buffer:number;byteOffset?:number;byteLength:number;extensions?:{EXT_meshopt_compression?:{buffer:number;byteOffset:number;byteLength:number;count:number;byteStride:number}}}[];images?:{uri?:string;bufferView?:number;mimeType?:string}[];nodes?:unknown[];accessors?:{count:number}[]}
export function validarGlbNord(b:ArrayBuffer,limiteDecodificado=MAX_MODELO_DECODIFICADO){
  if(b.byteLength<28||b.byteLength>MAX_GLB_BYTES||!natural(limiteDecodificado,MAX_MODELO_DECODIFICADO)||limiteDecodificado===0)throw RangeError("GLB fora do limite");
  const v=new DataView(b);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==b.byteLength)throw Error("Cabecalho GLB invalido");
  const n=v.getUint32(12,true),fim=20+n;if(n%4||fim+8>b.byteLength||v.getUint32(16,true)!==0x4e4f534a||v.getUint32(fim+4,true)!==0x004e4942||fim+8+v.getUint32(fim,true)!==b.byteLength)throw Error("Chunks GLB invalidos");
  const j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n)).trim()) as Declaracao;
  if(j.asset?.version!=="2.0"||!Array.isArray(j.buffers)||!j.buffers.length||j.buffers.length>8||!Array.isArray(j.bufferViews)||j.bufferViews.length>2048||(j.nodes?.length??0)>1024||(j.accessors?.length??0)>2048)throw Error("Declaracao GLB invalida");
  let total=0;for(const [i,x] of j.buffers.entries()){if(!x||x.uri!==undefined||!natural(x.byteLength,MAX_MODELO_DECODIFICADO)||i>0&&!x.extensions?.EXT_meshopt_compression?.fallback)throw Error("Buffer externo ou invalido");total+=x.byteLength;}
  if(total>limiteDecodificado||j.buffers[0].byteLength>v.getUint32(fim,true))throw RangeError("GLB decodificado fora do limite");
  for(const x of j.bufferViews){if(!x||!natural(x.buffer,j.buffers.length-1)||!natural(x.byteOffset??0,limiteDecodificado)||!natural(x.byteLength,limiteDecodificado)||(x.byteOffset??0)+x.byteLength>j.buffers[x.buffer].byteLength)throw Error("View fora do buffer");const e=x.extensions?.EXT_meshopt_compression;if(e&&(!natural(e.buffer,j.buffers.length-1)||!natural(e.byteOffset,MAX_GLB_BYTES)||!natural(e.byteLength,MAX_GLB_BYTES)||e.byteOffset+e.byteLength>j.buffers[e.buffer].byteLength||!natural(e.count,limiteDecodificado)||!natural(e.byteStride,256)||e.count*e.byteStride!==x.byteLength))throw Error("Meshopt fora do limite");}
  if((j.images??[]).some(i=>!i||i.uri!==undefined||!natural(i.bufferView,j.bufferViews!.length-1)))throw Error("Imagem externa ou invalida");
  if((j.accessors??[]).some(a=>!a||!natural(a.count,1_000_000)))throw Error("Accessor fora do limite");
  return {bytes:b.byteLength,decoded:total,ktx:(j.images??[]).some(i=>i.mimeType==="image/ktx2")};
}
export async function baixarModeloNord(ref:RefModelo,signal:AbortSignal,limiteDecodificado=MAX_MODELO_DECODIFICADO){
  if(!natural(ref.bytes,MAX_GLB_BYTES)||ref.bytes===0||!/^[a-f0-9]{64}$/.test(ref.sha256))throw Error("Manifesto de modelo invalido");
  const url=new URL(ref.url,location.href);if(url.origin!==location.origin||!/^https?:$/.test(url.protocol))throw Error("Modelo deve ser local");
  const resp=await fetch(url,{signal,credentials:"same-origin"});if(!resp.ok||!resp.body)throw Error("Modelo indisponivel");
  const rd=resp.body.getReader();let tam=0;const b=new Uint8Array(ref.bytes);try{for(;;){const {done,value}=await rd.read();if(done)break;if(tam+value.byteLength>ref.bytes)throw RangeError("Download maior que manifesto");b.set(value,tam);tam+=value.byteLength;}}finally{await rd.cancel().catch(()=>{});rd.releaseLock();}
  if(tam!==ref.bytes)throw Error("Download incompleto");const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");if(hash!==ref.sha256)throw Error("SHA do modelo divergente");
  validarGlbNord(b.buffer,limiteDecodificado);return b.buffer;
}