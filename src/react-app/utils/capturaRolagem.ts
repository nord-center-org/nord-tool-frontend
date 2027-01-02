/**
 * Captura com rolagem juntando capturas (SPEC-40 E040, parte 2): a pessoa captura, rola a página e captura de novo,
 * e a próxima imagem entra embaixo da anterior sem repetir o trecho que aparece nas duas. Só conta com os pixels.
 */
export interface Linhas { hash: Int32Array; variada: Uint8Array }

/** Uma assinatura por linha (pixels amostrados e arredondados) e se a linha tem desenho ou é lisa. */
export function assinaturas(px: Uint8ClampedArray, largura: number, altura: number, passo = 3): Linhas {
  const hash = new Int32Array(altura), variada = new Uint8Array(altura);
  for (let y = 0; y < altura; y++) {
    let h = 17, min = 255, max = 0;
    for (let x = 0; x < largura; x += passo) {
      const i = (y * largura + x) * 4;
      const cinza = (px[i] * 3 + px[i + 1] * 6 + px[i + 2]) / 10;
      const q = cinza >> 3;
      h = (Math.imul(h, 31) + q) | 0;
      if (cinza < min) min = cinza;
      if (cinza > max) max = cinza;
    }
    hash[y] = h;
    variada[y] = max - min > 24 ? 1 : 0;
  }
  return { hash, variada };
}

/**
 * Quantas linhas do fim de `a` se repetem no começo de `b`. Pega a maior sobreposição em que quase todas as linhas
 * batem e que tem desenho de verdade (linhas lisas batem em qualquer lugar). 0 quando não acha.
 */
export function sobreposicao(a: Linhas, b: Linhas, minimo = 16, tolerancia = 0.97): number {
  const limite = Math.min(a.hash.length, b.hash.length) - 1;
  for (let k = limite; k >= minimo; k--) {
    const inicio = a.hash.length - k;
    let iguais = 0, comDesenho = 0, falhas = 0;
    const maxFalhas = Math.floor(k * (1 - tolerancia));
    for (let j = 0; j < k; j++) {
      if (a.hash[inicio + j] === b.hash[j]) { iguais++; if (b.variada[j]) comDesenho++; }
      else if (++falhas > maxFalhas) break;
    }
    if (falhas <= maxFalhas && iguais >= k * tolerancia && comDesenho >= Math.min(8, Math.ceil(k / 10))) return k;
  }
  return 0;
}

/** Altura máxima da imagem juntada; acima disso o navegador pode não conseguir desenhar. */
export const ALTURA_MAXIMA = 16_000;

/** Onde a próxima entra e a altura final; null quando passa da altura máxima. */
export function planoDaJuncao(alturaA: number, alturaB: number, k: number): { y: number; corte: number; altura: number } | null {
  const altura = alturaA + alturaB - k;
  return altura > ALTURA_MAXIMA ? null : { y: alturaA, corte: k, altura };
}

// Rolagem automática no Exe (parte 3): quando parar e como dizer.
export const MAX_PASSOS = 40;
export type Fim = "fim-da-pagina" | "limite" | "parado" | "alto-demais" | "erro";

/** Para quando a imagem juntada não cresceu quase nada (a página chegou ao fim) ou no limite de passos. */
export function deveParar(alturaAntes: number, alturaDepois: number, passo: number, max = MAX_PASSOS): Fim | null {
  if (alturaDepois - alturaAntes < 8) return "fim-da-pagina";
  if (passo >= max) return "limite";
  return null;
}

export function fraseDoFim(fim: Fim, passos: number): string {
  const p = passos === 1 ? "1 passo" : `${passos} passos`;
  if (fim === "fim-da-pagina") return `Pronto: a página chegou ao fim em ${p}.`;
  if (fim === "limite") return `Parei no limite de ${MAX_PASSOS} passos. Para seguir, role até a próxima parte e capture de novo com Juntar a próxima embaixo.`;
  if (fim === "parado") return `Rolagem parada em ${p}. O que já tinha rolado ficou na imagem.`;
  if (fim === "alto-demais") return `A imagem ficaria alta demais, então parei em ${p}.`;
  return `A rolagem parou em ${p}: o Windows não deixou rolar agora.`;
}
