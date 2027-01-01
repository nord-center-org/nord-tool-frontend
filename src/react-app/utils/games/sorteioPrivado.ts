/** Fonte imprevisível para distribuição de informações privadas online. Não grava nem transmite semente. */
export function sorteioPrivado(){const a=new Uint32Array(1);return ()=>{globalThis.crypto.getRandomValues(a);return a[0]/0x1_0000_0000;};}

