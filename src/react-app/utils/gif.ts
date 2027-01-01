/**
 * GIF animado sem biblioteca (SPEC-40 E041): paleta fixa de 252 cores (6 de vermelho, 7 de verde e 6 de azul),
 * cada quadro já reduzido para essa paleta e compressão LZW do formato GIF89a, repetindo sem fim.
 */
export const PALETA_R = 6, PALETA_G = 7, PALETA_B = 6;

/** A paleta em RGB, com 256 entradas (as 4 últimas ficam pretas). */
export function paletaFixa(): Uint8Array<ArrayBuffer> {
  const p = new Uint8Array(256 * 3);
  let i = 0;
  for (let r = 0; r < PALETA_R; r++) for (let g = 0; g < PALETA_G; g++) for (let b = 0; b < PALETA_B; b++) {
    p[i++] = Math.round((r * 255) / (PALETA_R - 1)); p[i++] = Math.round((g * 255) / (PALETA_G - 1)); p[i++] = Math.round((b * 255) / (PALETA_B - 1));
  }
  return p;
}

/** Pixels RGBA → índices da paleta fixa. */
export function indexar(rgba: Uint8ClampedArray | Uint8Array): Uint8Array {
  const n = rgba.length >> 2, saida = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const r = Math.round((rgba[j] * (PALETA_R - 1)) / 255), g = Math.round((rgba[j + 1] * (PALETA_G - 1)) / 255), b = Math.round((rgba[j + 2] * (PALETA_B - 1)) / 255);
    saida[i] = (r * PALETA_G + g) * PALETA_B + b;
  }
  return saida;
}

/** Compressão LZW do GIF com código mínimo de 8 bits, já em sub-blocos de até 255 bytes. */
export function lzw(indices: Uint8Array): Uint8Array<ArrayBuffer> {
  const LIMPAR = 256, FIM = 257;
  const saida: number[] = [];
  let acumulado = 0, bits = 0, largura = 9, proximo = 258;
  let tabela = new Map<number, number>();
  const escrever = (codigo: number) => {
    acumulado |= codigo << bits; bits += largura;
    while (bits >= 8) { saida.push(acumulado & 255); acumulado >>>= 8; bits -= 8; }
  };
  escrever(LIMPAR);
  let atual = indices.length ? indices[0] : -1;
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i], chave = atual * 256 + k, achado = tabela.get(chave);
    if (achado !== undefined) { atual = achado; continue; }
    escrever(atual);
    if (proximo < 4096) {
      tabela.set(chave, proximo++);
      if (proximo > 1 << largura && largura < 12) largura++;
    } else { escrever(LIMPAR); tabela = new Map(); proximo = 258; largura = 9; }
    atual = k;
  }
  if (atual >= 0) escrever(atual);
  escrever(FIM);
  if (bits > 0) saida.push(acumulado & 255);
  const blocos: number[] = [8];
  for (let i = 0; i < saida.length; i += 255) { const parte = saida.slice(i, i + 255); blocos.push(parte.length, ...parte); }
  blocos.push(0);
  return Uint8Array.from(blocos);
}

/** Monta o GIF. `quadros` são índices da paleta fixa, `atraso` em centésimos de segundo. */
export function montarGif(largura: number, altura: number, quadros: Uint8Array[], atraso: number): Blob {
  const partes: BlobPart[] = [];
  const u16 = (v: number) => [v & 255, (v >> 8) & 255];
  partes.push(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, ...u16(largura), ...u16(altura), 0xf7, 0, 0]));
  partes.push(paletaFixa());
  partes.push(new Uint8Array([0x21, 0xff, 11, ...Array.from("NETSCAPE2.0", c => c.charCodeAt(0)), 3, 1, 0, 0, 0]));
  for (const q of quadros) {
    partes.push(new Uint8Array([0x21, 0xf9, 4, 0x04, ...u16(atraso), 0, 0, 0x2c, 0, 0, 0, 0, ...u16(largura), ...u16(altura), 0]));
    partes.push(lzw(q));
  }
  partes.push(new Uint8Array([0x3b]));
  return new Blob(partes, { type: "image/gif" });
}
