/** Canal casual de retomada Wilddraw: dados compactados e limitados,
 * nunca um recibo oficial. A sala autentica o anfitriao e substitui o bilhete antigo. */
const MAX_JSON=1_050_000,MAX_BASE64=1_050_000,PARTE=24_000,MAX_PARTES=44;
type Mensagem={t:string;[k:string]:unknown};
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v);
function bytesBase64(bytes:Uint8Array){let bin="";for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(bin);}
async function limitado(stream:ReadableStream<Uint8Array>,limite:number){
  const leitor=stream.getReader(),blocos:Uint8Array[]=[];let n=0;
  try{for(;;){const {done,value}=await leitor.read();if(done)break;n+=value.byteLength;if(n>limite){await leitor.cancel();throw Error("Checkpoint grande demais.");}blocos.push(value);}}
  finally{leitor.releaseLock();}
  const r=new Uint8Array(n);let pos=0;for(const b of blocos){r.set(b,pos);pos+=b.byteLength;}return r;
}
export async function mensagensCheckpointSalaWilddraw(payload:unknown):Promise<Mensagem[]>{
  const bruto=new TextEncoder().encode(JSON.stringify(payload));if(bruto.length>MAX_JSON)throw Error("Checkpoint grande demais.");
  let bytes=bruto,formato=0;
  if(typeof CompressionStream!=="undefined"){
    const comprimido=await limitado(new Blob([new Uint8Array(bruto).buffer]).stream().pipeThrough(new CompressionStream("gzip")),MAX_JSON);
    if(comprimido.length<bruto.length){bytes=comprimido;formato=1;}
  }
  const pacote=new Uint8Array(bytes.length+1);pacote[0]=formato;pacote.set(bytes,1);
  const base=bytesBase64(pacote);if(base.length>MAX_BASE64)throw Error("Checkpoint grande demais para envio.");
  const id=crypto.randomUUID(),partes=Math.ceil(base.length/PARTE);
  const msgs:Mensagem[]=[{t:"wd-checkpoint-inicio",id,partes,tamanho:base.length}];
  for(let i=0;i<partes;i++)msgs.push({t:"wd-checkpoint-parte",id,i,d:base.slice(i*PARTE,(i+1)*PARTE)});
  msgs.push({t:"wd-checkpoint-fim",id});return msgs;
}
export function criarRecebedorCheckpointSalaWilddraw(){
  let id="",partes=0,tamanho=0,blocos:string[]=[];
  function limpar(){id="";partes=tamanho=0;blocos=[];}
  async function receber(m:Mensagem):Promise<unknown|undefined>{
    if(m.t==="wd-retomar-inicio"){
      limpar();if(!uuid(m.id)||typeof m.partes!=="number"||!Number.isSafeInteger(m.partes)||m.partes<1||m.partes>MAX_PARTES||typeof m.tamanho!=="number"||!Number.isSafeInteger(m.tamanho)||m.tamanho<1||m.tamanho>MAX_BASE64||Math.ceil(m.tamanho/PARTE)!==m.partes)throw Error("Checkpoint invalido.");
      id=m.id;partes=m.partes;tamanho=m.tamanho;return;
    }
    if(m.t==="wd-retomar-parte"){
      if(!id||m.id!==id||m.i!==blocos.length||typeof m.d!=="string"||m.d.length!==Math.min(PARTE,tamanho-blocos.length*PARTE)||!/^[A-Za-z0-9+/]*={0,2}$/.test(m.d)){limpar();throw Error("Checkpoint incompleto.");}
      blocos.push(m.d);return;
    }
    if(m.t!=="wd-retomar-fim")return;
    if(!id||m.id!==id||blocos.length!==partes){limpar();throw Error("Checkpoint incompleto.");}
    const base=blocos.join("");limpar();const bin=atob(base);const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
    if(bytes[0]!==0&&bytes[0]!==1)throw Error("Formato de checkpoint invalido.");
    const bruto=bytes[0]===1?await limitado(new Blob([new Uint8Array(bytes.slice(1)).buffer]).stream().pipeThrough(new DecompressionStream("gzip")),MAX_JSON):bytes.slice(1);
    if(bruto.length>MAX_JSON)throw Error("Checkpoint grande demais.");
    return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bruto)) as unknown;
  }
  return {receber,limpar};
}
