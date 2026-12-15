import binario from './bytes.mjs';

let compilado;
async function modulo() {
  const bytes=Uint8Array.from(atob(binario),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return WebAssembly.compile(await new Response(stream).arrayBuffer());
}

// Reutiliza a compilação no mesmo player e permite tentá-la de novo se falhar.
export function precompilarMotor() {
  compilado ??= modulo().catch(erro => { compilado = undefined; throw erro; });
  return compilado;
}

export async function criarMotor(dados, { multitap = false } = {}) {
  const m=(await WebAssembly.instantiate(await precompilarMotor(), {})).exports;
  m._initialize();
  const ptr=m.malloc(dados.length);
  if (!ptr) throw Error('O aparelho não tem memória suficiente para este cartucho.');
  try {
    new Uint8Array(m.memory.buffer,ptr,dados.length).set(dados);
    if(!m.nord_load(ptr,dados.length)) throw Error('O emulador não aceitou este cartucho.');
  } finally {m.free(ptr);}
  m.nord_multitap(multitap ? 1 : 0);
  const jogadores = multitap ? 5 : 2;
  const view=()=>new Uint8Array(m.memory.buffer,m.nord_battery(),m.nord_battery_size());
  const botao=(pad,i,pressed)=>{
    if (Number.isInteger(pad) && pad>=1 && pad<=jogadores && Number.isInteger(i) && i>=0 && i<12) {
      m.nord_button((pad-1)*12+i,pressed);
    }
  };
  function comBufferDeEstado(operacao) {
    const size=m.nord_state_size();
    if (size<64 || size>1048576) throw Error('Tamanho de estado SNES incompatível.');
    const ptr=m.malloc(size);
    if (!ptr) throw Error('O aparelho não tem memória suficiente para este save.');
    try { return operacao(ptr,size); } finally {m.free(ptr);}
  }
  return {
    capturarEstado:()=>comBufferDeEstado((ptr,size)=>{
      if (!m.nord_state_save(ptr,size)) throw Error('Não foi possível capturar o estado SNES.');
      return new Uint8Array(m.memory.buffer,ptr,size).slice();
    }),
    restaurarEstado:(bytes)=>comBufferDeEstado((ptr,size)=>{
      if (!(bytes instanceof Uint8Array)||bytes.length!==size) throw Error('Tamanho de estado SNES incompatível.');
      new Uint8Array(m.memory.buffer,ptr,size).set(bytes);
      if (!m.nord_state_load(ptr,size)) throw Error('Estado incompatível com este núcleo ou cartucho.');
    }),
    pal:Boolean(m.nord_pal()),
    jogadores,
    cart:{hasSram:m.nord_battery_size()>0,get sram(){return view();}},
    close:()=>m.nord_close(),
    runFrame:()=>m.nord_tick(),
    setPixels:(destino)=>destino.set(new Uint8Array(m.memory.buffer,m.nord_frame(),destino.length)),
    setPadButtonPressed:(pad,i)=>botao(pad,i,1),
    setPadButtonReleased:(pad,i)=>botao(pad,i,0),
    setPad1ButtonPressed:(i)=>botao(1,i,1),
    setPad1ButtonReleased:(i)=>botao(1,i,0),
    setSamples:(esq,dir,n)=>{
      const qtd=Math.floor(n);
      if(qtd<=0||qtd>1024)return;
      const origem=new Int16Array(m.memory.buffer,m.nord_samples(qtd),2*qtd);
      for(let i=0;i<qtd;i++){esq[i]=origem[2*i]/32768;dir[i]=origem[2*i+1]/32768;}
    },
  };
}
