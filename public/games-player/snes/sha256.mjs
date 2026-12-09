
// SHA-256 (FIPS 180-4) para verificação do conteúdo do cartucho.
// Em HTTPS/localhost usa WebCrypto; em HTTP na rede local mantém a mesma verificação.
const K = Uint32Array.of(
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
);
const girar = (n,s) => (n >>> s) | (n << (32-s));

export function sha256Local(entrada) {
  const dados = ArrayBuffer.isView(entrada)
    ? new Uint8Array(entrada.buffer, entrada.byteOffset, entrada.byteLength) : new Uint8Array(entrada);
  const buffer = new Uint8Array(Math.ceil((dados.length + 9) / 64) * 64);
  buffer.set(dados); buffer[dados.length] = 128;
  const palavras = new DataView(buffer.buffer);
  const bits = 8*dados.length;
  palavras.setUint32(buffer.length-8, Math.floor(bits / 0x100000000));
  palavras.setUint32(buffer.length-4, bits >>> 0);
  const estado = Uint32Array.of(0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19);
  const w = new Uint32Array(64);
  for(let i=0;i<buffer.length;i+=64){
    for(let j=0;j<16;j++)w[j]=palavras.getUint32(i+j*4);
    for(let j=16;j<64;j++){
      const u=w[j-15],v=w[j-2];
      w[j]=w[j-16]+(girar(u,7)^girar(u,18)^(u>>>3))+w[j-7]+(girar(v,17)^girar(v,19)^(v>>>10));
    }
    let [a,b,c,d,e,f,g,h]=estado;
    for(let j=0;j<64;j++){
      const t=(h+(girar(e,6)^girar(e,11)^girar(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0;
      const u=((girar(a,2)^girar(a,13)^girar(a,22))+((a&b)^(a&c)^(b&c)))|0;
      h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0;
    }
    [a,b,c,d,e,f,g,h].forEach((n,j)=>{estado[j]+=n;});
  }
  return Array.from(estado, n=>n.toString(16).padStart(8,'0')).join('');
}

export async function shaDosBytes(bytes) {
  if (!globalThis.crypto?.subtle) return sha256Local(bytes);
  const digest = await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('');
}
