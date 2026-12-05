// Coordenadas medidas na arte oficial da Lívia. Não arredonde a proporção
// para 16:9: a exportação é 2048 × 1143 e todos os pontos usam esse quadro.
export const ESCRITORIO = {
  largura: 2048,
  altura: 1143,
  arquivo: "assets/team/escritorio-livia.jpeg",
} as const;

export const REGUA = { emPe: 1, tampo: .55, assento: .32, encosto: .62, corredor: 1.20 } as const;

// Partes que ficam na frente dos personagens, copiadas da própria imagem.
// Apenas a segunda camada é mascarada: o fundo continua inteiro e intacto.
export const OCLUSOES = [
  // Monitores, borda e parte do tampo na bancada da janela.
  [[438, 634], [469, 610], [469, 596], [561, 546], [563, 575], [597, 560], [598, 674], [487, 717], [421, 697], [419, 665]],
] as const;

export function mascaraOficial(pontos: readonly (readonly [number, number])[]) {
  return `polygon(${pontos.map(([x, y]) => `${100 * x / ESCRITORIO.largura}% ${100 * y / ESCRITORIO.altura}%`).join(", ")})`;
}

type Mesa = {
  x: number; assentoY: number; tampoPx: number; espelhar?: boolean;
};

/**
 * x é o centro visual do sprite; assentoY é a linha do assento.
 * tampoPx é a altura projetada do piso ao tampo na estação.
 * O sprite quadrado ocupa .85 H. A origem usa o assento para manter
 * o contato com a cadeira; os pontos de apoio vêm da imagem projetada.
 */
const mesas = new Map<string, Mesa>([
  ["rodolfo",       { x: 1035, assentoY: 899, tampoPx: 131.5, espelhar: true }],
  ["livia-guedes",  { x: 488, assentoY: 608, tampoPx: 114 }],
  ["helena-cifra",  { x: 798, assentoY: 704, tampoPx: 122 }],
  ["bento-vilar",   { x: 1498, assentoY: 554, tampoPx: 114 }],
  ["tomas-nogueira",{ x: 1216, assentoY: 664, tampoPx: 126 }],
  ["clara-sampaio", { x: 1402, assentoY: 746, tampoPx: 133, espelhar: true }],
]);

export function postoOficial(slug: string) {
  const mesa = mesas.get(slug);
  if (!mesa) return null;
  const H = mesa.tampoPx / REGUA.tampo;
  const pisoY = mesa.assentoY + REGUA.assento * H;
  const topo = pisoY - REGUA.emPe * H;
  return {
    left: 100 * mesa.x / ESCRITORIO.largura,
    top: 100 * topo / ESCRITORIO.altura,
    width: 100 * .85 * H / ESCRITORIO.largura,
    espelhar: mesa.espelhar ?? false,
  };
}
