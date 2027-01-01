/**
 * Gravação curta da tela (SPEC-40 E041): limites, formato e tamanho do GIF, puros e testados.
 * A tela fica em pages/FerramentaGravacaoTela.tsx; o GIF é montado em utils/gif.ts.
 */
export type Formato = "video" | "gif";

/** Vídeo curto: até 5 minutos. GIF: até 20 segundos, para o arquivo não ficar enorme. */
export const LIMITE_SEGUNDOS: Record<Formato, number> = { video: 300, gif: 20 };
export const QUADROS_POR_SEGUNDO_GIF = 8;
export const LARGURA_MAX_GIF = 480;

/** Tamanho do GIF mantendo a proporção, com no máximo 480 de largura e números pares. */
export function tamanhoDoGif(largura: number, altura: number): { w: number; h: number } {
  if (!largura || !altura) return { w: 0, h: 0 };
  const escala = Math.min(1, LARGURA_MAX_GIF / largura);
  const par = (v: number) => Math.max(2, Math.round((v * escala) / 2) * 2);
  return { w: par(largura), h: par(altura) };
}

/** Atraso de cada quadro do GIF em centésimos de segundo. */
export function atrasoDoGif(qps = QUADROS_POR_SEGUNDO_GIF): number {
  return Math.max(2, Math.round(100 / qps));
}

/** Segundos que faltam para o limite, nunca negativo. */
export function restante(formato: Formato, decorridos: number): number {
  return Math.max(0, LIMITE_SEGUNDOS[formato] - Math.floor(decorridos));
}

/** Nome do arquivo: "gravacao-2027-01-01-09-05-07.mp4" no horário local. */
export function nomeDaGravacao(data: Date, ext: string): string {
  const d = (n: number) => String(n).padStart(2, "0");
  return `gravacao-${data.getFullYear()}-${d(data.getMonth() + 1)}-${d(data.getDate())}-${d(data.getHours())}-${d(data.getMinutes())}-${d(data.getSeconds())}.${ext}`;
}

/** 75 → "1:15". */
export function relogio(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
